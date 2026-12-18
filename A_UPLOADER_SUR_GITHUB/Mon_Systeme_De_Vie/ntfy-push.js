/* ==========================================================================
   NTFY AGENDA PUSH — DOUBLE MOTEUR HYBRIDE (SERVEUR NODE.JS + CLOUD DIRECT NTFY.SH)
   - Fonctionne aussi bien avec le serveur local Node.js (http://localhost:3456)
     que directement depuis Netlify HTTPS / PWA / fichier local via https://ntfy.sh !
   - Génération automatique d'un canal (topic) privé unique et non devinable
   - Gestion exacte du fuseau horaire + Zéro doublon garanti
   - Enregistrement et modification fiables sur toutes les cases (avec ID auto-réparés)
   - Alerte sonore & visuelle dans l'agenda à l'heure prévue en complément de ntfy
   ========================================================================== */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'mr_ntfy_user_config_v1';
    const CLOUD_SENT_KEY = 'mr_ntfy_cloud_sent_v1';
    const DEFAULT_LOCAL_SERVER = 'http://127.0.0.1:3456';
    const NTFY_CLOUD_ROOT = 'https://ntfy.sh';
    const NTFY_MAX_CLOUD_DELAY_MS = 71 * 3600 * 1000; // ntfy.sh accepte la programmation cloud jusqu'à 3 jours

    const state = {
        topic: '',
        activated: false,
        bannerHidden: false,
        serverOnline: false,
        apiBase: '',
        syncTimer: null,
        healthTimer: null,
        inAppTimer: null,
        inAppFired: new Set(),
        cloudSentMap: {},
        cloudInFlight: new Set(),
        syncRunning: false,
        syncQueued: false,
        ringInterval: null,
        audioCtx: null,
        cellModalDate: '',
        editingEventId: null
    };

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function pad2(n) {
        return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0');
    }

    function generateSecureTopic() {
        const bytes = new Uint8Array(10);
        if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
            global.crypto.getRandomValues(bytes);
        } else {
            for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
        }
        const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
        return 'agenda-' + hex;
    }

    function loadCloudSentMap() {
        try {
            const raw = global.localStorage.getItem(CLOUD_SENT_KEY);
            if (raw) {
                const obj = JSON.parse(raw);
                if (obj && typeof obj === 'object') state.cloudSentMap = obj;
            }
        } catch (e) { }
    }

    function saveCloudSentMap() {
        try {
            // Nettoyage des entrées expirées depuis plus de 4 jours
            const cutoff = Date.now() - 4 * 86400 * 1000;
            for (const k of Object.keys(state.cloudSentMap)) {
                if (Number(state.cloudSentMap[k]) < cutoff) delete state.cloudSentMap[k];
            }
            global.localStorage.setItem(CLOUD_SENT_KEY, JSON.stringify(state.cloudSentMap));
        } catch (e) { }
    }

    function getAppDataSafe() {
        if (typeof global.getAppData === 'function') {
            try {
                const d = global.getAppData();
                if (d) return d;
            } catch (e) { }
        }
        return global.appData || null;
    }

    function loadOrCreateConfig() {
        loadCloudSentMap();
        let parsed = null;
        try {
            const raw = global.localStorage.getItem(STORAGE_KEY);
            if (raw) parsed = JSON.parse(raw);
        } catch (e) { }

        const data = getAppDataSafe();
        const appSettingsTopic = (data && data.settings && data.settings.ntfyTopic) || '';
        let topic = (parsed && parsed.topic) || appSettingsTopic || '';
        if (!/^agenda-[a-zA-Z0-9_-]{8,64}$/.test(topic)) {
            topic = generateSecureTopic();
        }

        state.topic = topic;
        state.activated = Boolean(parsed && parsed.activated);
        state.bannerHidden = Boolean(parsed && parsed.bannerHidden);

        saveConfig();
        return state;
    }

    function saveConfig() {
        try {
            global.localStorage.setItem(STORAGE_KEY, JSON.stringify({
                topic: state.topic,
                activated: state.activated,
                bannerHidden: state.bannerHidden
            }));
        } catch (e) { }
        const data = getAppDataSafe();
        if (data && data.settings) {
            data.settings.ntfyTopic = state.topic;
        }
    }

    /* ==========================================================================
       1. DÉTECTION DU SERVEUR LOCAL NODE.JS + REPLI AUTOMATIQUE CLOUD NTFY.SH
       ========================================================================== */
    function candidateBases() {
        const list = [];
        try {
            const loc = global.location;
            if (loc && (loc.protocol === 'http:' || loc.protocol === 'https:')) {
                // Si la page est en HTTPS (ex: Netlify), le navigateur interdit d'appeler http://127.0.0.1
                if (loc.protocol === 'https:') {
                    list.push(loc.origin);
                    return list;
                }
                list.push(loc.origin);
            }
        } catch (e) { }
        if (list.indexOf(DEFAULT_LOCAL_SERVER) === -1) list.push(DEFAULT_LOCAL_SERVER);
        if (list.indexOf('http://localhost:3456') === -1) list.push('http://localhost:3456');
        return list;
    }

    async function checkServerHealth() {
        const bases = state.apiBase ? [state.apiBase, ...candidateBases()] : candidateBases();
        const seen = new Set();
        for (const base of bases) {
            if (!base || seen.has(base)) continue;
            seen.add(base);
            try {
                const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
                const tid = ctrl ? setTimeout(() => ctrl.abort(), 1800) : null;
                const res = await fetch(`${base}/api/ntfy/health?topic=${encodeURIComponent(state.topic)}`, {
                    method: 'GET',
                    signal: ctrl ? ctrl.signal : undefined
                });
                if (tid) clearTimeout(tid);
                if (res.ok) {
                    const ct = res.headers.get('content-type') || '';
                    if (!ct.includes('application/json')) continue;
                    const data = await res.json();
                    if (data && data.ok) {
                        const becameOnline = !state.serverOnline;
                        state.apiBase = base;
                        state.serverOnline = true;
                        updateBannerAndTopbarUI();
                        if (becameOnline) syncAllAlarmsNow();
                        return true;
                    }
                }
            } catch (e) { }
        }
        state.serverOnline = false;
        updateBannerAndTopbarUI();
        return false;
    }

    /**
     * Envoi Cloud Direct vers https://ntfy.sh en JSON (sans en-tête custom -> zéro blocage CORS sur Netlify/PWA !)
     * Supporte l'envoi immédiat ET la programmation différée côté serveur ntfy.sh via `delay` (timestamp Unix secondes) !
     */
    async function publishDirectToNtfyCloud({ topic, title, message, delayUnixSec, priority, tags }) {
        const prioNum = priority === 'normal' || priority === 'default' ? 3 : (priority === 'high' ? 4 : 5);
        const tagList = Array.isArray(tags) && tags.length
            ? tags
            : (typeof tags === 'string' && tags.trim() ? tags.split(',').map((s) => s.trim()).filter(Boolean) : ['alarm_clock']);
        const payload = {
            topic: String(topic || state.topic).trim(),
            title: String(title || 'Rappel Agenda').trim() || 'Rappel Agenda',
            message: String(message || title || 'Rappel Agenda').trim() || 'Rappel Agenda',
            priority: prioNum,
            tags: tagList
        };
        if (delayUnixSec && Number.isFinite(delayUnixSec)) {
            payload.delay = String(Math.floor(delayUnixSec));
        }
        const res = await fetch(NTFY_CLOUD_ROOT, {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const errTxt = await res.text().catch(() => '');
            throw new Error(`ntfy.sh HTTP ${res.status}: ${errTxt.slice(0, 140)}`);
        }
        return res.json();
    }

    /* ==========================================================================
       2. AUTO-RÉPARATION DES IDs + COLLECTE EXACTE DES ALARMES & SYNCHRONISATION
       ========================================================================== */
    function ensureScheduleListIds(list) {
        if (!Array.isArray(list)) return list;
        const used = new Set();
        list.forEach((ev, i) => {
            if (!ev || typeof ev !== 'object') return;
            if (ev.id == null || ev.id === '' || ev.id === 'undefined' || used.has(String(ev.id))) {
                ev.id = Date.now() + i * 7 + Math.floor(Math.random() * 10000);
            }
            used.add(String(ev.id));
        });
        return list;
    }

    function getUserTimezone() {
        try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        } catch (e) {
            return 'UTC';
        }
    }

    function normalizeHHMM(str) {
        if (!str) return null;
        const part = String(str).split('-')[0].trim();
        const m = part.match(/^(\d{1,2})\s*[h:]\s*(\d{2})?$/i);
        if (!m) return null;
        const hh = parseInt(m[1], 10);
        const mm = m[2] != null ? parseInt(m[2], 10) : 0;
        if (isNaN(hh) || hh < 0 || hh > 23 || isNaN(mm) || mm < 0 || mm > 59) return null;
        return pad2(hh) + ':' + pad2(mm);
    }

    function computeExactTimestampMs(dateStr, hhmm) {
        if (!dateStr || !hhmm) return null;
        const dp = String(dateStr).split('-').map(Number);
        const tp = String(hhmm).split(':').map(Number);
        if (dp.length !== 3 || tp.length < 2) return null;
        const [year, month, day] = dp;
        const [hour, minute] = tp;
        const dt = new Date(year, month - 1, day, hour, minute, 0, 0);
        const ms = dt.getTime();
        return Number.isFinite(ms) ? ms : null;
    }

    function resolveEventAlarmHHMM(ev) {
        if (!ev || ev.done) return null;
        if (ev.ntfyAlarm && ev.ntfyAlarm.enabled) {
            const exact = normalizeHHMM(ev.ntfyAlarm.time) || normalizeHHMM(ev.time);
            if (exact) return exact;
        }
        if (ev.alarm && ev.alarm.enabled) {
            const baseHHMM = normalizeHHMM(ev.time);
            if (!baseHHMM) return null;
            const [h, m] = baseHHMM.split(':').map(Number);
            const before = Math.max(0, Number(ev.alarm.beforeMin) || 0);
            const total = Math.max(0, h * 60 + m - before);
            return pad2(Math.floor(total / 60)) + ':' + pad2(total % 60);
        }
        return null;
    }

    function reminderMatchesDayOfWeek(rem, dow) {
        if (!rem) return false;
        const freq = rem.frequency || 'daily';
        if (freq === 'daily') return true;
        if (freq === 'weekdays') return dow >= 1 && dow <= 5;
        if (freq === 'weekends') return dow === 0 || dow === 6;
        if (freq === 'custom') {
            return Array.isArray(rem.days) && rem.days.map(Number).includes(dow);
        }
        return false;
    }

    function computeNextReminderOccurrenceMs(rem, fromMs) {
        if (!rem || !rem.enabled) return null;
        const hhmm = normalizeHHMM(rem.time);
        if (!hhmm) return null;
        const now = Number.isFinite(fromMs) ? fromMs : Date.now();
        const freq = rem.frequency || 'daily';
        if (freq === 'once') {
            if (!rem.dateStr) return null;
            return computeExactTimestampMs(rem.dateStr, hhmm);
        }
        const baseDate = new Date(now);
        for (let offset = 0; offset <= 7; offset++) {
            const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offset, 0, 0, 0, 0);
            if (!reminderMatchesDayOfWeek(rem, d.getDay())) continue;
            const dStr = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
            const ts = computeExactTimestampMs(dStr, hhmm);
            if (ts && ts >= now - 60000) return ts;
        }
        return null;
    }

    function collectReminderAlarms() {
        const data = getAppDataSafe();
        if (!data || !Array.isArray(data.customReminders)) return [];
        const tz = getUserTimezone();
        const out = [];
        const now = new Date();
        const nowMs = now.getTime();

        data.customReminders.forEach((rem) => {
            if (!rem || !rem.enabled) return;
            const hhmm = normalizeHHMM(rem.time);
            if (!hhmm) return;
            const title = String(rem.title || 'Rappel').trim() || 'Rappel';
            const msg = String(rem.message || title).trim() || title;
            const prio = rem.priority === 'urgent' ? 'urgent' : (rem.priority === 'high' ? 'high' : 'normal');
            const tags = prio === 'urgent' ? 'alarm_clock' : 'bell';
            const freq = rem.frequency || 'daily';

            if (freq === 'once') {
                if (!rem.dateStr) return;
                const ts = computeExactTimestampMs(rem.dateStr, hhmm);
                if (!ts) return;
                out.push({
                    eventId: `rem_${String(rem.id)}_${rem.dateStr}`,
                    rawId: rem.id,
                    source: 'reminder',
                    reminderId: rem.id,
                    dateStr: rem.dateStr,
                    alarmTime: hhmm,
                    timezone: tz,
                    triggerAtMs: ts,
                    title,
                    taskText: msg,
                    priority: prio,
                    tags,
                    category: rem.category || 'Rituels',
                    actionTarget: rem.actionTarget || ''
                });
                return;
            }

            // Rappels récurrents : projeter les 7 prochains jours pour la base serveur locale
            // (et le moteur Cloud ntfy.sh prendra automatiquement les occurrences < 71h sans doublon)
            for (let offset = 0; offset < 7; offset++) {
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 0, 0, 0, 0);
                if (!reminderMatchesDayOfWeek(rem, d.getDay())) continue;
                const dStr = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
                const ts = computeExactTimestampMs(dStr, hhmm);
                if (!ts || ts < nowMs - 90000) continue;
                out.push({
                    eventId: `rem_${String(rem.id)}_${dStr}`,
                    rawId: rem.id,
                    source: 'reminder',
                    reminderId: rem.id,
                    dateStr: dStr,
                    alarmTime: hhmm,
                    timezone: tz,
                    triggerAtMs: ts,
                    title,
                    taskText: msg,
                    priority: prio,
                    tags,
                    category: rem.category || 'Rituels',
                    actionTarget: rem.actionTarget || ''
                });
            }
        });
        return out;
    }

    function collectAgendaOnlyAlarms() {
        const data = getAppDataSafe();
        if (!data) return [];
        const tz = getUserTimezone();
        const byDateAndId = new Map();

        function scanDayList(dateStr, list) {
            if (!dateStr || !Array.isArray(list)) return;
            ensureScheduleListIds(list);
            list.forEach((ev) => {
                if (!ev || ev.done) return;
                const cleanTitle = String(ev.title || 'Rappel Agenda').trim() || 'Rappel Agenda';
                const cleanDesc = String(ev.desc || '').trim();
                const fullTaskText = cleanDesc ? `${cleanTitle}\n${cleanDesc}` : cleanTitle;

                // 1. Alarme du jour à l'heure exacte
                const hhmm = resolveEventAlarmHHMM(ev);
                if (hhmm) {
                    const triggerAtMs = computeExactTimestampMs(dateStr, hhmm);
                    if (triggerAtMs) {
                        const uniqueEventId = `${dateStr}_${String(ev.id)}`;
                        byDateAndId.set(uniqueEventId, {
                            eventId: uniqueEventId,
                            rawId: ev.id,
                            source: 'agenda',
                            dateStr,
                            alarmTime: hhmm,
                            timezone: tz,
                            triggerAtMs,
                            title: cleanTitle,
                            taskText: fullTaskText,
                            priority: 'urgent',
                            tags: 'alarm_clock'
                        });
                    }
                }

                // 2. Rappel la veille (J-1) si activé sur le créneau
                if (ev.notificationEve && ev.notificationEve.enabled) {
                    const eveHHMM = normalizeHHMM(ev.notificationEve.time) || '20:00';
                    const dp = String(dateStr).split('-').map(Number);
                    const tp = eveHHMM.split(':').map(Number);
                    if (dp.length === 3 && tp.length >= 2) {
                        const eveDt = new Date(dp[0], dp[1] - 1, dp[2] - 1, tp[0], tp[1], 0, 0);
                        const eveMs = eveDt.getTime();
                        if (Number.isFinite(eveMs)) {
                            const eveDateStr = `${eveDt.getFullYear()}-${pad2(eveDt.getMonth() + 1)}-${pad2(eveDt.getDate())}`;
                            const eveId = `${dateStr}_${String(ev.id)}_eve`;
                            byDateAndId.set(eveId, {
                                eventId: eveId,
                                rawId: ev.id,
                                source: 'agenda',
                                dateStr: eveDateStr,
                                alarmTime: eveHHMM,
                                timezone: tz,
                                triggerAtMs: eveMs,
                                title: `Demain : ${cleanTitle}`,
                                taskText: `Rappel pour demain (${dateStr}) : ${fullTaskText}`,
                                priority: 'high',
                                tags: 'alarm_clock'
                            });
                        }
                    }
                }
            });
        }

        const realTodayStr = data.currentDate || new Date().toISOString().slice(0, 10);
        const tomorrowStr = typeof global.getNextDateString === 'function' ? global.getNextDateString(realTodayStr) : '';

        if (data.days && typeof data.days === 'object') {
            Object.keys(data.days).forEach((dStr) => {
                if (dStr === realTodayStr || dStr === tomorrowStr) return;
                const dObj = data.days[dStr];
                if (dObj && Array.isArray(dObj.schedule)) {
                    scanDayList(dStr, dObj.schedule);
                }
            });
        }
        scanDayList(realTodayStr, data.schedule || (data.days && data.days[realTodayStr] && data.days[realTodayStr].schedule) || []);
        if (tomorrowStr) {
            scanDayList(tomorrowStr, data.tomorrowSchedule || (data.days && data.days[tomorrowStr] && data.days[tomorrowStr].schedule) || []);
        }

        return Array.from(byDateAndId.values());
    }

    function collectAllActiveAlarms() {
        return [...collectAgendaOnlyAlarms(), ...collectReminderAlarms()];
    }

    async function syncAllAlarmsNow() {
        if (state.syncRunning) {
            state.syncQueued = true;
            return true;
        }
        state.syncRunning = true;
        try {
            return await _doSyncAllAlarms();
        } finally {
            state.syncRunning = false;
            if (state.syncQueued) {
                state.syncQueued = false;
                syncAllAlarmsNow();
            }
        }
    }

    async function _doSyncAllAlarms() {
        if (!state.topic) loadOrCreateConfig();
        const alarms = collectAllActiveAlarms();

        // 1. Si le serveur Node.js local est en ligne, il prend en charge toute la persistance, les modifs et les suppressions !
        if (state.serverOnline && state.apiBase) {
            try {
                const res = await fetch(`${state.apiBase}/api/ntfy/alarms/sync`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic: state.topic, alarms })
                });
                if (res.ok) {
                    updateBannerAndTopbarUI();
                    return true;
                }
            } catch (e) {
                state.serverOnline = false;
            }
        }

        // 2. Sinon, on retente une détection rapide du serveur local
        const serverUp = await checkServerHealth();
        if (serverUp && state.apiBase) {
            try {
                const res = await fetch(`${state.apiBase}/api/ntfy/alarms/sync`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic: state.topic, alarms })
                });
                if (res.ok) return true;
            } catch (e) { }
        }

        // 3. REPLI AUTOMATIQUE CLOUD NTFY.SH (pour Netlify HTTPS / PWA / Sans serveur local !)
        // Programme directement l'alarme sur les serveurs cloud de ntfy.sh (qui la délivreront à l'heure exacte même onglet/PC fermé !)
        const now = Date.now();
        let changed = false;
        for (const a of alarms) {
            const sig = `${a.eventId}|${a.triggerAtMs}|${a.taskText}`;
            if (state.cloudSentMap[sig] || state.cloudInFlight.has(sig)) continue; // Déjà programmée ou en cours d'envoi (zéro doublon)

            const diffMs = a.triggerAtMs - now;
            if (diffMs < -90000) continue; // Déjà passée depuis plus d'1m30
            if (diffMs > NTFY_MAX_CLOUD_DELAY_MS) continue; // Au-delà de 71h, sera programmée dès qu'on s'en rapproche

            state.cloudInFlight.add(sig);
            try {
                // ntfy.sh exige au moins +10s pour le paramètre delay, sinon envoi direct
                const delayUnixSec = diffMs >= 12000 ? Math.floor(a.triggerAtMs / 1000) : null;
                await publishDirectToNtfyCloud({
                    topic: state.topic,
                    title: a.title,
                    message: a.taskText,
                    delayUnixSec,
                    priority: a.priority || 'urgent',
                    tags: a.tags || 'alarm_clock'
                });
                state.cloudSentMap[sig] = a.triggerAtMs;
                changed = true;
            } catch (err) {
                console.warn('[NtfyAgendaPush] Erreur programmation cloud ntfy.sh:', err.message);
            } finally {
                state.cloudInFlight.delete(sig);
            }
        }
        if (changed) saveCloudSentMap();
        return true;
    }

    function scheduleSync() {
        if (state.syncTimer) clearTimeout(state.syncTimer);
        state.syncTimer = setTimeout(() => {
            state.syncTimer = null;
            syncAllAlarmsNow();
        }, 180);
    }

    /* ==========================================================================
       3. ALERTE VISUELLE & SONORE DANS L'AGENDA À L'HEURE EXACTE
       ========================================================================== */
    function playGentleAlarmSound() {
        try {
            const AC = global.AudioContext || global.webkitAudioContext;
            if (!AC) return;
            if (!state.audioCtx) state.audioCtx = new AC();
            if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(() => {});
            const now = state.audioCtx.currentTime;
            [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
                const osc = state.audioCtx.createOscillator();
                const gain = state.audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + i * 0.13);
                gain.gain.setValueAtTime(0.0001, now + i * 0.13);
                gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.13 + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.13 + 0.5);
                osc.connect(gain);
                gain.connect(state.audioCtx.destination);
                osc.start(now + i * 0.13);
                osc.stop(now + i * 0.13 + 0.55);
            });
        } catch (e) { }
    }

    function stopInAppRing() {
        if (state.ringInterval) {
            clearInterval(state.ringInterval);
            state.ringInterval = null;
        }
        const el = document.getElementById('ntfyInAppAlertBox');
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function showInAppAlarmPopup(alarm) {
        stopInAppRing();
        playGentleAlarmSound();
        state.ringInterval = setInterval(playGentleAlarmSound, 3200);

        const box = document.createElement('div');
        box.id = 'ntfyInAppAlertBox';
        box.className = 'ntfy-inapp-alert';
        const isReminder = alarm.source === 'reminder';
        const badgeTitle = isReminder
            ? `RAPPEL PROGRAMMÉ · ${esc(alarm.alarmTime)}`
            : `ALARME AGENDA · ${esc(alarm.alarmTime)}`;
        const openBtnHtml = (isReminder && alarm.actionTarget)
            ? `<button type="button" class="ntfy-btn is-primary" id="ntfyInAppOpenTargetBtn">Ouvrir le module →</button>`
            : '';
        box.innerHTML = `
            <div class="ntfy-inapp-head">
                <span>${badgeTitle}</span>
                <span>Envoyée sur ntfy</span>
            </div>
            <div class="ntfy-inapp-title"><strong>${esc(alarm.title)}</strong>${alarm.taskText && alarm.taskText !== alarm.title ? `<div style="margin-top:4px;font-weight:400;opacity:0.86;font-size:0.84rem;">${esc(alarm.taskText).replace(/\n/g, '<br>')}</div>` : ''}</div>
            <div class="ntfy-inapp-acts">
                ${openBtnHtml}
                <button type="button" class="ntfy-btn ${openBtnHtml ? '' : 'is-primary'}" id="ntfyInAppStopBtn">Marquer vu</button>
                ${!isReminder ? `<button type="button" class="ntfy-btn" id="ntfyInAppSnoozeBtn">+5 min</button>` : ''}
            </div>
        `;
        document.body.appendChild(box);

        box.querySelector('#ntfyInAppStopBtn').addEventListener('click', stopInAppRing);
        const openTargetBtn = box.querySelector('#ntfyInAppOpenTargetBtn');
        if (openTargetBtn) {
            openTargetBtn.addEventListener('click', () => {
                stopInAppRing();
                if (global.AlertsRemindersHub && typeof global.AlertsRemindersHub.navigateToAction === 'function') {
                    global.AlertsRemindersHub.navigateToAction(alarm.actionTarget);
                }
            });
        }
        const snoozeBtn = box.querySelector('#ntfyInAppSnoozeBtn');
        if (snoozeBtn) {
            snoozeBtn.addEventListener('click', () => {
                stopInAppRing();
                snoozeAlarmBy5Min(alarm);
            });
        }
    }

    function snoozeAlarmBy5Min(alarm) {
        if (!alarm || !alarm.dateStr || typeof global.getDayData !== 'function') return;
        const dayData = global.getDayData(alarm.dateStr);
        if (!dayData || !Array.isArray(dayData.schedule)) return;
        const target = dayData.schedule.find((s) => String(s.id) === String(alarm.rawId));
        if (!target) return;
        const now = new Date(Date.now() + 5 * 60 * 1000);
        const newHHMM = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
        target.ntfyAlarm = { enabled: true, time: newHHMM };
        if (typeof global.saveToStorage === 'function') global.saveToStorage(true);
        syncAllAlarmsNow();
        showToast(`Alarme reprogrammée à ${newHHMM} (Agenda + Téléphone ntfy)`, 'ok');
    }

    function checkInAppDueAlarms() {
        const nowMs = Date.now();
        const alarms = collectAllActiveAlarms();
        for (const a of alarms) {
            if (nowMs >= a.triggerAtMs && nowMs - a.triggerAtMs < 60000) {
                const fireKey = `${a.eventId}@${a.triggerAtMs}`;
                if (!state.inAppFired.has(fireKey)) {
                    state.inAppFired.add(fireKey);
                    // Si mode Cloud sans serveur local et que l'alarme a été créée à moins de 12s de l'échéance :
                    const sig = `${a.eventId}|${a.triggerAtMs}|${a.taskText}`;
                    if (!state.serverOnline && !state.cloudSentMap[sig]) {
                        state.cloudSentMap[sig] = a.triggerAtMs;
                        saveCloudSentMap();
                        publishDirectToNtfyCloud({
                            topic: state.topic,
                            title: a.title,
                            message: a.taskText,
                            priority: a.priority || 'urgent',
                            tags: a.tags || 'alarm_clock'
                        }).catch(() => {});
                    }
                    showInAppAlarmPopup(a);
                    break;
                }
            }
        }
    }

    /* ==========================================================================
       4. UI DÉBUTANT : TOAST, BANDEAU D'ACTIVATION, TEST 1 CLIC & AIDE 4 ÉTAPES
       ========================================================================== */
    let toastTimer = null;
    function showToast(msg, kind) {
        let t = document.getElementById('ntfyQuickToast');
        if (!t) {
            t = document.createElement('div');
            t.id = 'ntfyQuickToast';
            document.body.appendChild(t);
        }
        t.className = 'ntfy-toast' + (kind === 'ok' ? ' is-ok' : kind === 'err' ? ' is-err' : '');
        t.textContent = msg;
        t.style.opacity = '1';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            if (t && t.parentNode) t.parentNode.removeChild(t);
        }, 4500);
    }

    async function copyTopicToClipboard() {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(state.topic);
            } else {
                const inp = document.createElement('input');
                inp.value = state.topic;
                document.body.appendChild(inp);
                inp.select();
                document.execCommand('copy');
                document.body.removeChild(inp);
            }
            showToast(`✓ Code canal copié : ${state.topic}`, 'ok');
        } catch (e) {
            showToast(`Votre code canal : ${state.topic}`, 'ok');
        }
    }

    async function sendTestNotification(btnEl) {
        const prevText = btnEl ? btnEl.innerHTML : '';
        if (btnEl) {
            btnEl.disabled = true;
            btnEl.textContent = '⏳ Envoi du test...';
        }
        try {
            if (!state.topic) loadOrCreateConfig();
            let sentOk = false;

            // 1. Essai via le serveur Node.js local s'il est démarré
            if (state.serverOnline && state.apiBase) {
                try {
                    const res = await fetch(`${state.apiBase}/api/ntfy/test`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            topic: state.topic,
                            title: 'Test Agenda réussi !',
                            message: 'Votre téléphone est bien connecté à votre Agenda ! Vos tâches sonneront ici à l’heure exacte.'
                        })
                    });
                    const data = await res.json();
                    if (res.ok && data.ok) sentOk = true;
                } catch (e) { }
            }

            // 2. Sinon envoi direct vers https://ntfy.sh Cloud (marche sur Netlify HTTPS, PWA et local !)
            if (!sentOk) {
                await publishDirectToNtfyCloud({
                    topic: state.topic,
                    title: 'Test Agenda réussi !',
                    message: 'Votre téléphone est bien connecté à votre Agenda ! Vos tâches sonneront ici à l’heure exacte.'
                });
                sentOk = true;
            }

            if (sentOk) {
                state.activated = true;
                saveConfig();
                updateBannerAndTopbarUI();
                showToast(`🔔 Test envoyé sur « ${state.topic} » ! Vérifiez l’application ntfy sur votre téléphone.`, 'ok');
            }
        } catch (err) {
            showToast('❌ Impossible de joindre ntfy.sh (vérifiez votre connexion Internet) : ' + err.message, 'err');
        } finally {
            if (btnEl) {
                btnEl.disabled = false;
                btnEl.innerHTML = prevText;
            }
        }
    }

    function mountTopbarAndBanner() {
        const gcalWin = document.getElementById('gcalWindow');
        const topbar = gcalWin && gcalWin.querySelector('.gcal-topbar');
        const ctaGroup = gcalWin && gcalWin.querySelector('.gcal-cta-group');
        if (!gcalWin || !topbar) return;

        if (ctaGroup && !document.getElementById('btnGcalNtfySetup')) {
            const btnSetup = document.createElement('button');
            btnSetup.type = 'button';
            btnSetup.id = 'btnGcalNtfySetup';
            btnSetup.className = 'gcal-ntfy-topbtn';
            btnSetup.title = 'Configurer ou tester les alertes sur mon téléphone (ntfy)';
            btnSetup.innerHTML = '<span class="gcal-ntfy-dot" id="gcalNtfyDot"></span><span>🔔 Alertes Téléphone</span>';
            btnSetup.addEventListener('click', () => {
                state.bannerHidden = !state.bannerHidden;
                if (!state.bannerHidden) {
                    const b = document.getElementById('ntfyBeginnerBanner');
                    const w = document.getElementById('ntfyBeginnerBannerWrap');
                    if (b) b.hidden = false;
                    if (w) w.hidden = false;
                }
                saveConfig();
                updateBannerAndTopbarUI();
            });

            const btnHelp = document.createElement('button');
            btnHelp.type = 'button';
            btnHelp.id = 'btnGcalNtfyHelp';
            btnHelp.className = 'gcal-ntfy-topbtn is-help';
            btnHelp.title = 'Guide simple en 4 étapes pour recevoir vos tâches sur votre téléphone';
            btnHelp.innerHTML = '<span>❓ Comment ça marche ?</span>';
            btnHelp.addEventListener('click', openHowItWorksModal);

            ctaGroup.insertBefore(btnHelp, ctaGroup.firstChild);
            ctaGroup.insertBefore(btnSetup, btnHelp);
        }

        if (!document.getElementById('ntfyBeginnerBanner')) {
            const wrap = document.createElement('div');
            wrap.id = 'ntfyBeginnerBannerWrap';
            wrap.className = 'ntfy-onb-banner-wrap';

            const banner = document.createElement('div');
            banner.id = 'ntfyBeginnerBanner';
            banner.className = 'ntfy-onb-banner';
            wrap.appendChild(banner);
            topbar.insertAdjacentElement('afterend', wrap);

            banner.addEventListener('click', (e) => {
                const actBtn = e.target.closest('[data-ntfy-act]');
                if (!actBtn) return;
                const act = actBtn.getAttribute('data-ntfy-act');
                if (act === 'copy') copyTopicToClipboard();
                else if (act === 'test') sendTestNotification(actBtn);
                else if (act === 'help') openHowItWorksModal();
                else if (act === 'confirm-ready') {
                    state.activated = true;
                    state.bannerHidden = true;
                    saveConfig();
                    updateBannerAndTopbarUI();
                    showToast('✓ Alertes téléphone activées ! Cliquez sur n’importe quelle case pour créer une alarme.', 'ok');
                }
            });
        }

        updateBannerAndTopbarUI();
    }

    function updateBannerAndTopbarUI() {
        const dot = document.getElementById('gcalNtfyDot');
        if (dot) {
            dot.classList.toggle('is-ready', state.activated);
        }

        const banner = document.getElementById('ntfyBeginnerBanner');
        if (!banner) return;

        const shouldHide = state.activated && state.bannerHidden;
        banner.hidden = shouldHide;
        const wrap = document.getElementById('ntfyBeginnerBannerWrap');
        if (wrap) wrap.hidden = shouldHide;
        if (shouldHide) return;

        const ntfyUrl = `https://ntfy.sh/${encodeURIComponent(state.topic)}`;
        const srvBadge = state.serverOnline
            ? '<span class="ntfy-srv-pill">● Serveur local Node.js + ntfy.sh actifs 24h/24</span>'
            : '<span class="ntfy-srv-pill">● Connecté en direct à ntfy.sh Cloud (actif même onglet fermé)</span>';

        banner.innerHTML = `
            <div class="ntfy-onb-left">
                <div class="ntfy-onb-ico" aria-hidden="true">📱</div>
                <div class="ntfy-onb-copy">
                    <h4>
                        <span>Activez vos alertes téléphone gratuites (ntfy)</span>
                        ${srvBadge}
                    </h4>
                    <p>
                        1. Sur l’application mobile <b>ntfy</b>, appuyez sur <b>« + »</b> et collez votre canal ci-dessous · 2. Cliquez sur <b>Tester maintenant</b> pour faire sonner votre téléphone !
                    </p>
                    <div class="ntfy-topic-chip">
                        <span>Mon canal privé : <b>${esc(state.topic)}</b></span>
                    </div>
                </div>
            </div>
            <div class="ntfy-onb-actions">
                <a class="ntfy-btn is-primary" href="${ntfyUrl}" target="_blank" rel="noopener noreferrer">📲 Ouvrir mon canal dans ntfy</a>
                <button type="button" class="ntfy-btn" data-ntfy-act="copy">📋 Copier le nom du canal</button>
                <button type="button" class="ntfy-btn is-test" data-ntfy-act="test">🔔 Envoyer une notification test maintenant</button>
                <button type="button" class="ntfy-btn" data-ntfy-act="help">❓ Comment ça marche ?</button>
                <button type="button" class="ntfy-btn is-done" data-ntfy-act="confirm-ready">${state.activated ? 'Masquer' : '✓ C’est activé'}</button>
            </div>
        `;
    }

    /* ==========================================================================
       5. PAGE / FENÊTRE DÉDIÉE "COMMENT ÇA MARCHE ?" EN 4 ÉTAPES VISUELLES
       ========================================================================== */
    function ensureHowItWorksModal() {
        let modal = document.getElementById('ntfyHelpModal');
        if (modal) return modal;
        modal = document.createElement('div');
        modal.id = 'ntfyHelpModal';
        modal.className = 'ntfy-modal-backdrop';
        modal.hidden = true;
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.closest('[data-ntfy-help-close]')) {
                modal.hidden = true;
                return;
            }
            if (e.target.closest('[data-ntfy-help-copy]')) {
                copyTopicToClipboard();
            } else if (e.target.closest('[data-ntfy-help-test]')) {
                sendTestNotification(e.target.closest('[data-ntfy-help-test]'));
            }
        });
        return modal;
    }

    function openHowItWorksModal() {
        const modal = ensureHowItWorksModal();
        const ntfyUrl = `https://ntfy.sh/${encodeURIComponent(state.topic)}`;
        modal.innerHTML = `
            <div class="ntfy-modal-card is-wide" role="dialog" aria-modal="true" aria-label="Comment ça marche ?">
                <div class="ntfy-modal-head">
                    <div>
                        <h3>📱 Comment recevoir mes alarmes sur mon téléphone ?</h3>
                        <div class="ntfy-modal-sub">4 étapes très simples, gratuites et sans inscription</div>
                    </div>
                    <button type="button" class="ntfy-mini-btn" data-ntfy-help-close="1">✕ Fermer</button>
                </div>
                <div class="ntfy-modal-body">
                    <div class="ntfy-steps-grid">
                        <div class="ntfy-step-card">
                            <div class="ntfy-step-top">
                                <span class="ntfy-step-num">1</span>
                                <h4>Télécharger l’application gratuite ntfy</h4>
                            </div>
                            <p>Installez l’application gratuite <b>ntfy</b> sur votre téléphone (et acceptez l’autorisation des notifications).</p>
                            <div class="ntfy-store-links">
                                <a class="ntfy-store-tag" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">📱 Google Play (Android)</a>
                                <a class="ntfy-store-tag" href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener">🍎 App Store (iPhone)</a>
                            </div>
                        </div>

                        <div class="ntfy-step-card">
                            <div class="ntfy-step-top">
                                <span class="ntfy-step-num">2</span>
                                <h4>S’abonner à votre canal personnel</h4>
                            </div>
                            <p>Dans l’application <b>ntfy</b> sur votre téléphone, appuyez sur <b>« + »</b> et collez exactement ce nom de canal :</p>
                            <div class="ntfy-topic-chip" style="justify-content:space-between;">
                                <b>${esc(state.topic)}</b>
                                <button type="button" class="ntfy-mini-btn" data-ntfy-help-copy="1">📋 Copier</button>
                            </div>
                        </div>

                        <div class="ntfy-step-card">
                            <div class="ntfy-step-top">
                                <span class="ntfy-step-num">3</span>
                                <h4>Entrer dans une case &amp; planifier un créneau</h4>
                            </div>
                            <p>Cliquez sur une case de l’agenda pour ouvrir ses heures (00:00 à 23:00), puis déposez une tâche ou cliquez sur une heure pour ouvrir <b>« Planifier un créneau »</b>, régler l’alarme NTFY et enregistrer.</p>
                        </div>

                        <div class="ntfy-step-card">
                            <div class="ntfy-step-top">
                                <span class="ntfy-step-num">4</span>
                                <h4>Recevoir l’alerte à l’heure exacte</h4>
                            </div>
                            <p>À l’heure choisie, votre téléphone sonne automatiquement avec le texte exact de votre tâche — <b>même si la page de l’agenda est fermée</b>.</p>
                        </div>
                    </div>
                </div>
                <div class="ntfy-modal-foot">
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <a class="ntfy-btn is-primary" href="${ntfyUrl}" target="_blank" rel="noopener noreferrer">📲 Ouvrir mon canal dans ntfy</a>
                        <button type="button" class="ntfy-btn is-test" data-ntfy-help-test="1">🔔 Envoyer une notification test maintenant</button>
                    </div>
                    <button type="button" class="ntfy-btn" data-ntfy-help-close="1">J’ai compris</button>
                </div>
            </div>
        `;
        modal.hidden = false;
    }

    /* ==========================================================================
       6. OUVERTURE DIRECTE DU STUDIO "PLANIFIER / MODIFIER UN CRÉNEAU"
       ========================================================================== */
    function editAlarmInStudio(dateStr, rawId) {
        if (!dateStr) return;
        if (typeof global.switchTab === 'function') {
            global.switchTab('tab-agenda', true);
        }
        if (typeof global.openGcalDayDetail === 'function') {
            global.openGcalDayDetail(dateStr);
        }
        setTimeout(() => {
            if (typeof global.openEditDayEventModal === 'function') {
                global.openEditDayEventModal(dateStr, rawId);
            }
        }, 60);
    }

    /* ==========================================================================
       7. ONGLET & CARTE INSTRUCTIONS NTFY DANS PARAMÈTRES DU PROJET
       ========================================================================== */
    function regenerateTopic() {
        const ok = typeof global.confirm === 'function'
            ? global.confirm("Générer un nouveau code canal privé ntfy ?\n\nVous devrez vous abonner à ce nouveau code dans l'application ntfy sur votre téléphone.")
            : true;
        if (!ok) return;
        state.topic = generateSecureTopic();
        state.activated = false;
        state.cloudSentMap = {};
        saveCloudSentMap();
        saveConfig();
        updateBannerAndTopbarUI();
        syncAllAlarmsNow();
        if (typeof global.renderProjectSettingsPage === 'function') {
            global.renderProjectSettingsPage();
        }
        showToast(`🔄 Nouveau canal privé créé : ${state.topic}`, 'ok');
    }

    function renderCompactSettingsCardHtml() {
        if (!state.topic) loadOrCreateConfig();
        const topic = state.topic;
        const ntfyUrl = `https://ntfy.sh/${encodeURIComponent(topic)}`;
        const nowMs = Date.now();
        const allAlarms = collectAllActiveAlarms();
        const upcomingCount = allAlarms.filter((a) => a.triggerAtMs >= nowMs - 60000).length;
        const modeBadge = state.serverOnline
            ? '<span class="ntfy-srv-pill">● Serveur local + ntfy.sh Cloud actifs</span>'
            : '<span class="ntfy-srv-pill">● Cloud direct ntfy.sh actif (même onglet fermé)</span>';
        return `
            <div class="ps-section-top">
                <span class="ps-section-label">📱 Notifications Téléphone (ntfy) — Connexion &amp; Instructions</span>
                <button type="button" class="ps-gcloud-btn" onclick="switchProjectSettingsTab('ntfy')">Voir toutes les instructions →</button>
            </div>
            <div class="ps-card">
                <div class="ps-card-block">
                    <div class="ntfy-ps-compact-top">
                        <div>
                            <div class="ntfy-ps-compact-title">
                                <span>Recevez vos alarmes d'agenda sur votre téléphone</span>
                                ${modeBadge}
                            </div>
                            <p class="ntfy-ps-compact-sub">
                                Dans l'application gratuite <strong>ntfy</strong> sur votre téléphone, appuyez sur <strong>« + »</strong> et collez exactement votre code canal privé ci-dessous, puis cliquez sur <strong>Tester maintenant</strong>.
                            </p>
                        </div>
                        <div class="ntfy-ps-stat-pill">
                            <span>Alarmes programmées</span>
                            <strong>${allAlarms.length}</strong>
                            ${allAlarms.length > 0 ? `<small style="font-size:0.66rem;color:#a7f3d0;">${upcomingCount} à venir</small>` : ''}
                        </div>
                    </div>
                    <div class="ntfy-ps-topic-bar">
                        <div class="ntfy-ps-topic-code" onclick="window.NtfyAgendaPush && NtfyAgendaPush.copyTopicToClipboard()" title="Cliquer pour copier le code canal">
                            <span class="ntfy-ps-topic-lbl">MON CANAL PRIVÉ</span>
                            <code>${esc(topic)}</code>
                        </div>
                        <div class="ntfy-ps-btn-row">
                            <button type="button" class="ntfy-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.copyTopicToClipboard()">📋 Copier le code</button>
                            <a class="ntfy-btn is-primary" href="${ntfyUrl}" target="_blank" rel="noopener noreferrer">📲 Ouvrir dans ntfy</a>
                            <button type="button" class="ntfy-btn is-test" onclick="window.NtfyAgendaPush && NtfyAgendaPush.sendTestNotification(this)">🔔 Tester maintenant</button>
                            <button type="button" class="ntfy-btn" onclick="switchProjectSettingsTab('ntfy')">📖 Instructions pas à pas</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderSettingsHtml() {
        if (!state.topic) loadOrCreateConfig();
        const topic = state.topic;
        const ntfyUrl = `https://ntfy.sh/${encodeURIComponent(topic)}`;
        const nowMs = Date.now();
        const allAlarms = collectAllActiveAlarms();
        const upcomingAlarms = allAlarms
            .filter((a) => a.triggerAtMs >= nowMs - 60000)
            .sort((a, b) => a.triggerAtMs - b.triggerAtMs);
        const pastAlarms = allAlarms
            .filter((a) => a.triggerAtMs < nowMs - 60000)
            .sort((a, b) => b.triggerAtMs - a.triggerAtMs);
        const orderedAlarms = [...upcomingAlarms, ...pastAlarms];

        const statusLabel = state.serverOnline
            ? 'Serveur local Node.js + ntfy.sh actifs 24h/24'
            : 'Connecté en direct à ntfy.sh Cloud (actif même onglet fermé)';

        const alarmsListHtml = orderedAlarms.length === 0
            ? `<div class="ntfy-ps-empty-alarms">Aucune alarme programmée pour le moment. Ouvrez l'onglet <strong>Agenda</strong>, cliquez sur une case pour entrer dans les heures (00:00 à 23:00), puis ouvrez <strong>Planifier un créneau</strong> et activez <strong>📱 Alarme Téléphone (ntfy)</strong>.</div>`
            : `<div class="ntfy-ps-alarms-list">
                ${orderedAlarms.slice(0, 20).map((a) => {
                    const isFuture = a.triggerAtMs >= nowMs - 60000;
                    const dLabel = typeof global.formatDateFR === 'function' ? global.formatDateFR(a.dateStr) : a.dateStr;
                    const statePill = isFuture
                        ? `<span class="ntfy-cell-alarm-tag">● Programmée (à venir)</span>`
                        : `<span class="ntfy-cell-alarm-tag" style="background:rgba(245,158,11,0.16);border-color:rgba(251,191,36,0.38);color:#fde68a;">⚠️ Date/heure déjà passée</span>`;
                    return `
                        <div class="ntfy-ps-alarm-item">
                            <div class="ntfy-ps-alarm-left">
                                <span class="ntfy-cell-time-badge">🔔 ${esc(a.alarmTime)}</span>
                                <div class="ntfy-ps-alarm-copy">
                                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                                        <strong>${esc(a.title)}</strong>
                                        ${statePill}
                                    </div>
                                    <span>${esc(dLabel)}</span>
                                </div>
                            </div>
                            <button type="button" class="ntfy-mini-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.editAlarmInStudio('${esc(a.dateStr)}', '${esc(String(a.rawId))}')">✎ Modifier</button>
                        </div>
                    `;
                }).join('')}
               </div>`;

        return `
            <div class="ps-priv-hero ntfy-ps-hero">
                <div class="ps-priv-hero-top">
                    <div class="ps-priv-shield ntfy-ps-shield" aria-hidden="true">📱</div>
                    <div class="ps-priv-hero-heading">
                        <div class="ps-priv-title-row">
                            <h2>Connexion &amp; Instructions Notifications Téléphone (ntfy)</h2>
                            <span class="ps-priv-local-pill">
                                <span class="ps-priv-local-dot"></span>
                                ${esc(statusLabel)}
                            </span>
                        </div>
                        <p class="ps-priv-hero-desc">
                            Recevez automatiquement sur votre smartphone une alerte sonore avec le <strong>texte exact de chaque tâche</strong> à l'heure programmée — <strong>gratuitement, sans inscription et même lorsque l'agenda est fermé</strong>.
                        </p>
                    </div>
                </div>
                <div class="ps-priv-stats-row">
                    <div class="ps-priv-stat">
                        <span class="ps-priv-stat-label">Votre canal privé unique</span>
                        <span class="ps-priv-stat-val" style="color:#93c5fd;cursor:pointer;" onclick="window.NtfyAgendaPush && NtfyAgendaPush.copyTopicToClipboard()" title="Cliquer pour copier">${esc(topic)}</span>
                    </div>
                    <div class="ps-priv-stat">
                        <span class="ps-priv-stat-label">Serveur ntfy par défaut</span>
                        <span class="ps-priv-stat-val">https://ntfy.sh</span>
                    </div>
                    <div class="ps-priv-stat">
                        <span class="ps-priv-stat-label">Alarmes programmées</span>
                        <span class="ps-priv-stat-val" style="color:#6ee7b7;">${allAlarms.length} alarme${allAlarms.length > 1 ? 's' : ''} (${upcomingAlarms.length} à venir)</span>
                    </div>
                </div>
            </div>

            <div class="ps-section-top">
                <span class="ps-section-label">1. Votre canal personnel &amp; test de connexion</span>
                <button type="button" class="ps-gcloud-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.openHowItWorksModal()">❓ Ouvrir la fenêtre d'aide</button>
            </div>
            <div class="ps-card">
                <div class="ps-card-block">
                    <div class="ps-kv-list">
                        <div class="ps-kv-row">
                            <span class="ps-kv-label">Nom du canal (Topic)</span>
                            <div class="ps-kv-value">
                                <span class="ps-copy-val" onclick="window.NtfyAgendaPush && NtfyAgendaPush.copyTopicToClipboard()" title="Cliquer pour copier">${esc(topic)}</span>
                            </div>
                        </div>
                        <div class="ps-kv-row">
                            <span class="ps-kv-label">Lien direct du canal</span>
                            <div class="ps-kv-value">
                                <a href="${ntfyUrl}" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;text-decoration:underline;word-break:break-all;">${esc(ntfyUrl)}</a>
                            </div>
                        </div>
                        <div class="ps-kv-row">
                            <span class="ps-kv-label">Fuseau horaire détecté</span>
                            <div class="ps-kv-value">${esc(getUserTimezone())}</div>
                        </div>
                    </div>

                    <div class="ntfy-ps-btn-row" style="margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.08);">
                        <button type="button" class="ntfy-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.copyTopicToClipboard()">📋 Copier le nom du canal</button>
                        <a class="ntfy-btn is-primary" href="${ntfyUrl}" target="_blank" rel="noopener noreferrer">📲 Ouvrir mon canal dans ntfy</a>
                        <button type="button" class="ntfy-btn is-test" onclick="window.NtfyAgendaPush && NtfyAgendaPush.sendTestNotification(this)">🔔 Envoyer une notification test maintenant</button>
                        <button type="button" class="ntfy-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.regenerateTopic()">🔄 Générer un nouveau canal privé</button>
                    </div>
                </div>
            </div>

            <div class="ps-section-top">
                <span class="ps-section-label">2. Instructions pas à pas pour connecter votre téléphone</span>
            </div>
            <div class="ps-card">
                <div class="ps-card-block">
                    <div class="ntfy-ps-steps-grid">
                        <div class="ntfy-ps-step-card">
                            <div class="ntfy-step-top">
                                <span class="ntfy-step-num">1</span>
                                <h4>Installer l'application gratuite ntfy</h4>
                            </div>
                            <p>Téléchargez l'application officielle <strong>ntfy</strong> sur votre téléphone. À la première ouverture, acceptez impérativement <strong>l'autorisation des notifications</strong>.</p>
                            <div class="ntfy-store-links">
                                <a class="ntfy-store-tag" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener noreferrer">📱 Google Play (Android)</a>
                                <a class="ntfy-store-tag" href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener noreferrer">🍎 App Store (iPhone)</a>
                            </div>
                        </div>

                        <div class="ntfy-ps-step-card">
                            <div class="ntfy-step-top">
                                <span class="ntfy-step-num">2</span>
                                <h4>S'abonner à votre canal privé</h4>
                            </div>
                            <p>Ouvrez <strong>ntfy</strong> sur votre téléphone, appuyez sur le bouton <strong>« + »</strong> (en bas à droite), collez exactement votre code ci-dessous dans <strong>Nom du sujet (Topic)</strong>, laissez le serveur par défaut (<code>https://ntfy.sh</code>), puis validez <strong>S'abonner</strong>.</p>
                            <div class="ntfy-topic-chip" style="justify-content:space-between;margin-top:8px;">
                                <b>${esc(topic)}</b>
                                <button type="button" class="ntfy-mini-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.copyTopicToClipboard()">📋 Copier</button>
                            </div>
                        </div>

                        <div class="ntfy-ps-step-card">
                            <div class="ntfy-step-top">
                                <span class="ntfy-step-num">3</span>
                                <h4>Vérifier en 5 secondes avec le test</h4>
                            </div>
                            <p>Cliquez sur le bouton vert <strong>« 🔔 Envoyer une notification test maintenant »</strong>. Votre téléphone doit vibrer et sonner en quelques secondes.</p>
                            <p class="ntfy-ps-tip">💡 <strong>Astuce Android :</strong> dans l'appli ntfy → Paramètres → activez <em>« Livraison instantanée »</em> et désactivez l'optimisation batterie pour ntfy afin que les alertes arrivent à la seconde près.</p>
                        </div>

                        <div class="ntfy-ps-step-card">
                            <div class="ntfy-step-top">
                                <span class="ntfy-step-num">4</span>
                                <h4>Planifier un créneau avec alarme NTFY</h4>
                            </div>
                            <p>Dans l'<strong>Agenda</strong>, cliquez sur une case pour entrer dans les heures (00:00 à 23:00), puis déposez une tâche ou cliquez sur une ligne horaire pour ouvrir <strong>« Planifier un créneau »</strong>, activez <strong>📱 Alarme Téléphone (ntfy)</strong>, choisissez l'heure exacte et cliquez sur <strong>Enregistrer le créneau</strong>.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="ps-section-top">
                <span class="ps-section-label">3. Vos alarmes enregistrées dans l'agenda (${allAlarms.length})</span>
                <button type="button" class="ps-gcloud-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.syncAllAlarmsNow().then(() => { renderProjectSettingsPage(); NtfyAgendaPush.showToast('✓ Alarmes synchronisées avec ntfy.', 'ok'); })">↻ Actualiser la synchronisation</button>
            </div>
            <div class="ps-card">
                <div class="ps-card-block">
                    ${alarmsListHtml}
                </div>
            </div>
        `;
    }

    function init() {
        // Supprimer l'ancienne modale de case si elle existait en cache DOM
        const legacyModal = document.getElementById('ntfyCellAlarmModal');
        if (legacyModal && legacyModal.parentNode) {
            legacyModal.parentNode.removeChild(legacyModal);
        }

        loadOrCreateConfig();
        mountTopbarAndBanner();
        checkServerHealth().then(() => {
            syncAllAlarmsNow();
        });

        if (!state.healthTimer) {
            state.healthTimer = setInterval(checkServerHealth, 25000);
        }
        if (!state.inAppTimer) {
            state.inAppTimer = setInterval(checkInAppDueAlarms, 3000);
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const helpM = document.getElementById('ntfyHelpModal');
                if (helpM && !helpM.hidden) { helpM.hidden = true; }
            }
        });
    }

    async function sendCustomNotificationNow({ title, message, priority, tags }, btnEl) {
        const prevText = btnEl ? btnEl.innerHTML : '';
        if (btnEl) {
            btnEl.disabled = true;
            btnEl.textContent = 'Envoi...';
        }
        try {
            if (!state.topic) loadOrCreateConfig();
            const cleanTitle = String(title || 'Rappel').trim() || 'Rappel';
            const cleanMsg = String(message || cleanTitle).trim() || cleanTitle;
            const prio = priority === 'urgent' ? 'urgent' : (priority === 'high' ? 'high' : 'normal');
            const tagVal = tags || (prio === 'urgent' ? 'alarm_clock' : 'bell');
            let sentOk = false;

            if (state.serverOnline && state.apiBase) {
                try {
                    const res = await fetch(`${state.apiBase}/api/ntfy/test`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            topic: state.topic,
                            title: cleanTitle,
                            message: cleanMsg,
                            priority: prio === 'normal' ? 'default' : prio,
                            tags: tagVal
                        })
                    });
                    const data = await res.json();
                    if (res.ok && data.ok) sentOk = true;
                } catch (e) { }
            }

            if (!sentOk) {
                await publishDirectToNtfyCloud({
                    topic: state.topic,
                    title: cleanTitle,
                    message: cleanMsg,
                    priority: prio,
                    tags: tagVal
                });
                sentOk = true;
            }

            if (sentOk) {
                state.activated = true;
                saveConfig();
                updateBannerAndTopbarUI();
                showToast(`Notification envoyée sur « ${state.topic} » : ${cleanTitle}`, 'ok');
            }
            return sentOk;
        } catch (err) {
            showToast('Impossible de joindre ntfy.sh : ' + err.message, 'err');
            return false;
        } finally {
            if (btnEl) {
                btnEl.disabled = false;
                btnEl.innerHTML = prevText;
            }
        }
    }

    global.NtfyAgendaPush = {
        init,
        getTopic: () => state.topic || loadOrCreateConfig().topic,
        isServerOnline: () => !!state.serverOnline,
        isActivated: () => !!state.activated,
        editAlarmInStudio,
        openHowItWorksModal,
        sendTestNotification,
        sendCustomNotificationNow,
        copyTopicToClipboard,
        syncAllAlarmsNow,
        scheduleSync,
        resolveEventAlarmHHMM,
        collectAgendaOnlyAlarms,
        collectReminderAlarms,
        collectAllActiveAlarms,
        computeNextReminderOccurrenceMs,
        publishDirectToNtfyCloud,
        showToast,
        renderSettingsHtml,
        renderCompactSettingsCardHtml,
        regenerateTopic
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        setTimeout(init, 60);
    }
})(typeof window !== 'undefined' ? window : this);
