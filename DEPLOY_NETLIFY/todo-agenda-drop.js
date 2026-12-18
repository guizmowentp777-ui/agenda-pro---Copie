/* ==========================================================================
   MY REALITY · TODO → AGENDA TELEPORT DRAG, 2S DWELL OPEN, HOUR MORPH & RÉVEIL
   - Maintenir le clic sur le bouton Agenda d'une carte To-Do ferme le tiroir
     To-Do en gardant uniquement la carte flottante sous le curseur.
   - Survoler une case de l'Agenda lance une barre de progression de 2s dédiée
     à cette case ; à 2s, la journée 24h s'ouvre automatiquement sans relâcher.
   - Glisser sur une ligne horaire (00h–23h) adapte la carte directement dans
     la ligne "xheure" ; relâcher enregistre la donnée dans l'heure placée.
   - Réveil optionnel sonnant X minutes avant la tâche (Web Audio API + alerte).
   ========================================================================== */
(function (global) {
    'use strict';

    const DWELL_MS = 1200;
    const ALARM_PRESETS = [0, 5, 10, 15, 30, 60];

    const state = {
        active: false,
        task: null,
        ghostEl: null,
        // Month cell 2s dwell state
        dwellDate: null,
        dwellCellEl: null,
        dwellBarWrap: null,
        dwellFillEl: null,
        dwellLblEl: null,
        dwellStart: 0,
        dwellRaf: 0,
        dwellArmed: false,
        startButton: 0,
        suppressContextUntil: 0,
        // Day hour row morph state
        hoverDate: null,
        hoverHour: null,
        hoverHalf: 0, // 0 = :00, 30 = :30
        hoverRowEl: null,
        previewSlotEl: null,
        // Auto-scroll day timeline while holding
        autoScrollRaf: 0,
        autoScrollVel: 0,
        lastClientX: 0,
        lastClientY: 0,
        startX: 0,
        startY: 0,
        startedAt: 0,
        moved: false,
        stickyMode: false,
        suppressClickUntil: 0,
        // Alarm audio & ringing state
        audioCtx: null,
        ringInterval: null,
        ringingEvent: null,
        watcherInterval: null,
        popoverEl: null,
        toastEl: null,
        toastTimer: null
    };

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function pad2(n) {
        return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0');
    }

    function formatHourVal(h, m) {
        return pad2(h) + 'h' + pad2(m || 0);
    }

    function parseStartMinutes(timeStr) {
        const m = String(timeStr || '').trim().match(/^(\d{1,2})\s*[h:]\s*(\d{2})?/i);
        if (!m) return null;
        const hh = parseInt(m[1], 10);
        const mm = m[2] ? parseInt(m[2], 10) : 0;
        if (isNaN(hh) || hh < 0 || hh > 23 || isNaN(mm) || mm < 0 || mm > 59) return null;
        return hh * 60 + mm;
    }

    function formatRangeFromMins(startMin, durMin) {
        const s = Math.max(0, Math.min(23 * 60 + 30, startMin));
        const e = Math.min(23 * 60 + 55, s + Math.max(15, durMin || 60));
        return formatHourVal(Math.floor(s / 60), s % 60) + ' - ' + formatHourVal(Math.floor(e / 60), e % 60);
    }

    function getAppDataSafe() {
        if (typeof global.getAppData === 'function') {
            try { return global.getAppData(); } catch (e) { }
        }
        return global.appData || null;
    }

    function todayISO() {
        const data = getAppDataSafe();
        if (data && data.currentDate) return data.currentDate;
        const d = new Date();
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }

    /* ==========================================================================
       1. AUDIO RÉVEIL (WEB AUDIO API SYNTHÉTISÉ, 100% HORS-LIGNE)
       ========================================================================== */
    function unlockAudio() {
        try {
            const AC = global.AudioContext || global.webkitAudioContext;
            if (!AC) return null;
            if (!state.audioCtx) state.audioCtx = new AC();
            if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(() => {});
            return state.audioCtx;
        } catch (e) {
            return null;
        }
    }

    function playChimeOnce() {
        const ctx = unlockAudio();
        if (!ctx) return;
        try {
            const now = ctx.currentTime;
            const notes = [587.33, 739.99, 880.0, 1174.66]; // D5 - F#5 - A5 - D6 chime clair & sérieux
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + i * 0.14);
                gain.gain.setValueAtTime(0.0001, now + i * 0.14);
                gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.14 + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.55);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + i * 0.14);
                osc.stop(now + i * 0.14 + 0.6);
            });
        } catch (e) { }
    }

    function stopAlarmSound() {
        if (state.ringInterval) {
            clearInterval(state.ringInterval);
            state.ringInterval = null;
        }
    }

    function dismissRingingAlarm() {
        stopAlarmSound();
        state.ringingEvent = null;
        const ov = global.document && global.document.getElementById('mrAgendaAlarmOverlay');
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    }

    function snoozeRingingAlarm(extraMin) {
        const info = state.ringingEvent;
        stopAlarmSound();
        if (info && info.event) {
            const now = new Date();
            const snoozeTarget = now.getHours() * 60 + now.getMinutes() + (extraMin || 5);
            info.event.alarm = Object.assign({}, info.event.alarm || {}, {
                enabled: true,
                snoozeUntilMin: snoozeTarget,
                firedKey: ''
            });
            if (typeof global.saveToStorage === 'function') global.saveToStorage();
        }
        dismissRingingAlarm();
    }

    function triggerAlarmAlert(dateStr, evObj) {
        dismissRingingAlarm();
        state.ringingEvent = { dateStr, event: evObj };
        playChimeOnce();
        state.ringInterval = setInterval(playChimeOnce, 2500);

        if (global.Notification && global.Notification.permission === 'granted') {
            try {
                new global.Notification('Réveil My Reality · ' + (evObj.time || ''), {
                    body: evObj.title || 'Tâche planifiée'
                });
            } catch (e) { }
        }

        if (!global.document || !global.document.body) return;
        const before = Number(evObj.alarm && evObj.alarm.beforeMin) || 0;
        const whenTxt = before > 0 ? ('DANS ' + before + ' MIN · ' + (evObj.time || '')) : ('MAINTENANT · ' + (evObj.time || ''));

        const ov = global.document.createElement('div');
        ov.id = 'mrAgendaAlarmOverlay';
        ov.className = 'mr-alarm-ring-banner';
        ov.innerHTML = `
            <div class="mr-alarm-ring-ico" aria-hidden="true">🔔</div>
            <div class="mr-alarm-ring-body">
                <div class="mr-alarm-ring-eyebrow">RÉVEIL AGENDA · ${esc(whenTxt)}</div>
                <div class="mr-alarm-ring-title">${esc(evObj.title || 'Tâche planifiée')}</div>
                ${evObj.desc ? `<div class="mr-alarm-ring-desc">${esc(evObj.desc)}</div>` : ''}
                <div class="mr-alarm-ring-actions">
                    <button type="button" class="mr-alarm-btn is-stop" onclick="TodoAgendaDrop.dismissAlarm()">🔕 Arrêter le réveil</button>
                    <button type="button" class="mr-alarm-btn is-snooze" onclick="TodoAgendaDrop.snoozeAlarm(5)">⏰ +5 min</button>
                    <button type="button" class="mr-alarm-btn is-view" onclick="TodoAgendaDrop.jumpToAlarmEvent()">Voir l'heure →</button>
                </div>
            </div>`;
        global.document.body.appendChild(ov);
    }

    function checkAlarmsTick() {
        const data = getAppDataSafe();
        if (!data || typeof global.peekDayData !== 'function') return;
        const now = new Date();
        const realToday = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
        const nowMin = now.getHours() * 60 + now.getMinutes();

        const datesToCheck = [realToday];
        if (data.currentDate && data.currentDate !== realToday) {
            datesToCheck.push(data.currentDate);
        }

        for (let di = 0; di < datesToCheck.length; di++) {
            const dStr = datesToCheck[di];
            const dayData = global.peekDayData(dStr);
            const list = (dayData && Array.isArray(dayData.schedule)) ? dayData.schedule : [];
            for (let i = 0; i < list.length; i++) {
                const ev = list[i];
                if (!ev || ev.done || !ev.alarm || !ev.alarm.enabled) continue;
                const startMin = parseStartMinutes(ev.time);
                if (startMin === null) continue;
                const beforeMin = Math.max(0, Number(ev.alarm.beforeMin) || 0);
                const triggerMin = Number.isFinite(ev.alarm.snoozeUntilMin)
                    ? ev.alarm.snoozeUntilMin
                    : Math.max(0, startMin - beforeMin);
                const fireKey = dStr + '|' + ev.id + '|' + ev.time + '|' + beforeMin + '|' + (ev.alarm.snoozeUntilMin || 0);

                if (ev.alarm.firedKey === fireKey) continue;
                if (nowMin >= triggerMin && nowMin <= Math.max(startMin + 3, triggerMin + 3)) {
                    ev.alarm.firedKey = fireKey;
                    delete ev.alarm.snoozeUntilMin;
                    if (typeof global.saveToStorage === 'function') global.saveToStorage();
                    triggerAlarmAlert(dStr, ev);
                    return;
                }
            }
        }
    }

    function startAlarmWatcher() {
        if (state.watcherInterval || typeof setInterval !== 'function') return;
        state.watcherInterval = setInterval(checkAlarmsTick, 5000);
        setTimeout(checkAlarmsTick, 1800);
    }

    /* ==========================================================================
       2. CRÉATION / MISE À JOUR D'UN CRÉNEAU AGENDA DEPUIS UNE CARTE TO-DO
       ========================================================================== */
    function findScheduleEvent(dateStr, eventId) {
        if (typeof global.getDayData !== 'function') return null;
        const dayData = global.getDayData(dateStr);
        if (!dayData || !Array.isArray(dayData.schedule)) return null;
        const idKey = String(eventId || '');
        if (idKey.startsWith('idx_')) {
            const idx = parseInt(idKey.slice(4), 10);
            const sorted = typeof global.sortScheduleBlocks === 'function' ? global.sortScheduleBlocks(dayData.schedule) : dayData.schedule;
            return (idx >= 0 && idx < sorted.length) ? sorted[idx] : null;
        }
        return dayData.schedule.find(s => String(s.id) === idKey) || null;
    }

    function syncEventCopies(dateStr, evObj) {
        const data = getAppDataSafe();
        if (!data) return;
        const realTodayStr = data.currentDate || todayISO();
        const tomorrowStr = typeof global.getNextDateString === 'function' ? global.getNextDateString(realTodayStr) : '';

        if (dateStr === realTodayStr) {
            if (!Array.isArray(data.schedule)) data.schedule = [];
            const idx = data.schedule.findIndex(s => String(s.id) === String(evObj.id));
            if (idx === -1) data.schedule.push(evObj);
            else data.schedule[idx] = evObj;
        }
        if (tomorrowStr && dateStr === tomorrowStr) {
            if (!Array.isArray(data.tomorrowSchedule)) data.tomorrowSchedule = [];
            const idx = data.tomorrowSchedule.findIndex(s => String(s.id) === String(evObj.id));
            if (idx === -1) data.tomorrowSchedule.push(evObj);
            else data.tomorrowSchedule[idx] = evObj;
            data.tomorrowPrepared = true;
        }
    }

    function scheduleTodoIntoAgenda(task, dateStr, startMin, durMin) {
        if (!task || !dateStr) return null;

        const timeStr = formatRangeFromMins(startMin, durMin || 60);
        const newEvent = {
            id: Date.now() + Math.floor(Math.random() * 999),
            time: timeStr,
            title: String(task.text || 'Tâche planifiée').trim(),
            desc: String(task.notes || '').trim(),
            todoId: task.id,
            todoCode: task.code || '',
            attachment: null,
            notificationEve: null,
            alarm: { enabled: false, beforeMin: 15, firedKey: '' },
            done: false
        };

        // Mettre à jour l'échéance de la tâche source dans la To-Do générale avant sauvegarde
        try {
            if (typeof global.ensureGeneralTodosArray === 'function') {
                const list = global.ensureGeneralTodosArray();
                const src = list.find(t => String(t.id) === String(task.id));
                if (src) src.dueDate = dateStr;
            }
        } catch (e) { }

        if (typeof global.addAgendaScheduleItem === 'function') {
            global.addAgendaScheduleItem(dateStr, newEvent);
            return newEvent;
        }

        if (typeof global.getDayData !== 'function') return null;
        const dayData = global.getDayData(dateStr);
        if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
        dayData.schedule.push(newEvent);
        syncEventCopies(dateStr, newEvent);

        try {
            if (typeof global.logActivity === 'function') {
                global.logActivity('Exécution', `Tâche To-Do placée (${dateStr} · ${timeStr}) : ${newEvent.title}`);
            }
        } catch (e) { }
        try { if (typeof global.saveToStorage === 'function') global.saveToStorage(true); } catch (e) { }
        try { if (typeof global.renderRealityAgenda === 'function') global.renderRealityAgenda(); } catch (e) { }
        try { if (typeof global.renderExecutionSchedule === 'function') global.renderExecutionSchedule(); } catch (e) { }
        try { if (typeof global.renderCockpit === 'function') global.renderCockpit(); } catch (e) { }

        return newEvent;
    }

    /* ==========================================================================
       3. POPOVER COMPACT POST-DÉPÔT & CONFIGURATION RÉVEIL (X MIN AVANT)
       ========================================================================== */
    function closeAlarmPopover() {
        if (state.popoverEl && state.popoverEl.parentNode) {
            state.popoverEl.parentNode.removeChild(state.popoverEl);
        }
        state.popoverEl = null;
    }

    function openAlarmPopover(dateStr, eventId, isJustDropped) {
        closeAlarmPopover();
        const evObj = findScheduleEvent(dateStr, eventId);
        if (!evObj || !global.document || !global.document.body) return;
        if (evObj.id == null) {
            evObj.id = Date.now() + Math.floor(Math.random() * 1000);
        }

        const alarm = evObj.alarm || { enabled: false, beforeMin: 15, firedKey: '' };
        const startMin = parseStartMinutes(evObj.time);
        const startH = startMin !== null ? Math.floor(startMin / 60) : 9;
        const startM = startMin !== null ? (startMin % 60) : 0;
        const durMin = typeof global.parseBlockDurationMinutes === 'function'
            ? (global.parseBlockDurationMinutes(evObj.time) || 60)
            : 60;

        const wrap = global.document.createElement('div');
        wrap.className = 'mr-drop-alarm-backdrop';
        wrap.innerHTML = `
            <div class="mr-drop-alarm-card" onclick="event.stopPropagation()">
                <div class="mr-dac-head">
                    <div class="mr-dac-htitle">
                        <span class="mr-dac-ico">${isJustDropped ? '✓' : '🔔'}</span>
                        <div>
                            <strong>${isJustDropped ? 'Tâche placée dans l’Agenda' : 'Réveil & Horaire du créneau'}</strong>
                            <span>${esc(typeof global.formatDateFR === 'function' ? global.formatDateFR(dateStr) : dateStr)} · ${esc(evObj.time)}</span>
                        </div>
                    </div>
                    <button type="button" class="mr-dac-x" id="mrDacCloseBtn" title="Fermer">✕</button>
                </div>

                <div class="mr-dac-body">
                    <label class="mr-dac-field">
                        <span>Tâche</span>
                        <input type="text" class="mr-dac-input" id="mrDacTitle" value="${esc(evObj.title)}">
                    </label>

                    <div class="mr-dac-row2">
                        <label class="mr-dac-field">
                            <span>Heure de début</span>
                            <input type="time" class="mr-dac-input" id="mrDacStart" value="${pad2(startH)}:${pad2(startM)}">
                        </label>
                        <label class="mr-dac-field">
                            <span>Durée</span>
                            <select class="mr-dac-input" id="mrDacDur">
                                ${[15, 30, 45, 60, 90, 120, 180].map(m => `<option value="${m}" ${m === durMin ? 'selected' : ''}>${m >= 60 ? (Math.floor(m / 60) + 'h' + (m % 60 ? pad2(m % 60) : '')) : (m + ' min')}</option>`).join('')}
                            </select>
                        </label>
                    </div>

                    <div class="mr-dac-alarm-box ${alarm.enabled ? 'is-on' : ''}" id="mrDacAlarmBox">
                        <div class="mr-dac-alarm-top">
                            <label class="mr-dac-switch-lbl">
                                <input type="checkbox" id="mrDacAlarmCheck" ${alarm.enabled ? 'checked' : ''}>
                                <span>🔔 Activer un réveil avant la tâche</span>
                            </label>
                            <button type="button" class="mr-dac-test-btn" id="mrDacTestSound" title="Écouter la sonnerie">🔊 Tester</button>
                        </div>

                        <div class="mr-dac-alarm-opts" id="mrDacAlarmOpts" style="display:${alarm.enabled ? 'flex' : 'none'};">
                            <div class="mr-dac-pills" id="mrDacPills">
                                ${ALARM_PRESETS.map(p => `
                                    <button type="button" class="mr-dac-pill ${Number(alarm.beforeMin) === p ? 'is-active' : ''}" data-before="${p}">
                                        ${p === 0 ? 'À l’heure' : (p === 60 ? '1h avant' : ('-' + p + ' min'))}
                                    </button>`).join('')}
                            </div>
                            <label class="mr-dac-custom-row">
                                <span>Sonner exactement</span>
                                <input type="number" min="0" max="720" step="1" class="mr-dac-num-in" id="mrDacBeforeMin" value="${Number(alarm.beforeMin) || 0}">
                                <span>min avant le début</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="mr-dac-foot">
                    <button type="button" class="mr-dac-btn-ghost" id="mrDacCancel">Fermer</button>
                    <button type="button" class="mr-dac-btn-primary" id="mrDacSave">Enregistrer</button>
                </div>
            </div>`;

        wrap.addEventListener('click', (e) => {
            if (e.target === wrap) closeAlarmPopover();
        });
        global.document.body.appendChild(wrap);
        state.popoverEl = wrap;

        const chk = wrap.querySelector('#mrDacAlarmCheck');
        const optsBox = wrap.querySelector('#mrDacAlarmOpts');
        const alarmBox = wrap.querySelector('#mrDacAlarmBox');
        const beforeIn = wrap.querySelector('#mrDacBeforeMin');

        chk.addEventListener('change', () => {
            const on = chk.checked;
            optsBox.style.display = on ? 'flex' : 'none';
            alarmBox.classList.toggle('is-on', on);
            if (on) {
                unlockAudio();
                if (global.Notification && global.Notification.permission === 'default') {
                    try { global.Notification.requestPermission(); } catch (e) { }
                }
            }
        });

        wrap.querySelectorAll('#mrDacPills .mr-dac-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                const val = Number(btn.getAttribute('data-before')) || 0;
                beforeIn.value = val;
                wrap.querySelectorAll('#mrDacPills .mr-dac-pill').forEach(b => b.classList.toggle('is-active', b === btn));
            });
        });

        beforeIn.addEventListener('input', () => {
            const val = Number(beforeIn.value);
            wrap.querySelectorAll('#mrDacPills .mr-dac-pill').forEach(b => {
                b.classList.toggle('is-active', Number(b.getAttribute('data-before')) === val);
            });
        });

        wrap.querySelector('#mrDacTestSound').addEventListener('click', () => playChimeOnce());
        wrap.querySelector('#mrDacCloseBtn').addEventListener('click', closeAlarmPopover);
        wrap.querySelector('#mrDacCancel').addEventListener('click', closeAlarmPopover);
        wrap.querySelector('#mrDacSave').addEventListener('click', () => {
            const newTitle = (wrap.querySelector('#mrDacTitle').value || '').trim();
            const startVal = (wrap.querySelector('#mrDacStart').value || '09:00').split(':');
            const sh = parseInt(startVal[0], 10) || 0;
            const sm = parseInt(startVal[1], 10) || 0;
            const dMin = parseInt(wrap.querySelector('#mrDacDur').value, 10) || 60;
            const alarmOn = chk.checked;
            const bMin = Math.max(0, Math.min(720, parseInt(beforeIn.value, 10) || 0));

            const totalStartMin = sh * 60 + sm;
            const exactTriggerMin = Math.max(0, totalStartMin - bMin);
            const exactHHMM = pad2(Math.floor(exactTriggerMin / 60)) + ':' + pad2(exactTriggerMin % 60);

            const patch = {
                title: newTitle || evObj.title,
                time: formatRangeFromMins(totalStartMin, dMin),
                alarm: {
                    enabled: alarmOn,
                    beforeMin: bMin,
                    firedKey: ''
                },
                ntfyAlarm: {
                    enabled: alarmOn,
                    time: exactHHMM
                }
            };
            if (typeof global.updateAgendaScheduleItem === 'function') {
                global.updateAgendaScheduleItem(dateStr, evObj.id, patch);
            } else {
                Object.assign(evObj, patch);
                syncEventCopies(dateStr, evObj);
                try { if (typeof global.saveToStorage === 'function') global.saveToStorage(true); } catch (e) { }
                try { if (typeof global.renderRealityAgenda === 'function') global.renderRealityAgenda(); } catch (e) { }
                try { if (typeof global.renderExecutionSchedule === 'function') global.renderExecutionSchedule(); } catch (e) { }
                try { if (typeof global.renderCockpit === 'function') renderCockpit(); } catch (e) { }
            }
            if (global.NtfyAgendaPush && typeof global.NtfyAgendaPush.syncAllAlarmsNow === 'function') {
                global.NtfyAgendaPush.syncAllAlarmsNow();
            }
            closeAlarmPopover();
        });
    }

    function closeDropToast() {
        if (state.toastTimer) {
            if (typeof clearTimeout === 'function') clearTimeout(state.toastTimer);
            state.toastTimer = null;
        }
        if (state.toastEl && state.toastEl.parentNode) {
            state.toastEl.parentNode.removeChild(state.toastEl);
        }
        state.toastEl = null;
    }

    function showDropToast(dateStr, evObj) {
        closeDropToast();
        if (!evObj || !global.document || !global.document.body) return;
        const evId = esc(String(evObj.id));
        const dIso = esc(dateStr);
        const dateLabel = typeof global.formatDateFR === 'function' ? global.formatDateFR(dateStr) : dateStr;

        const toast = global.document.createElement('div');
        toast.id = 'mrDropConfirmToast';
        toast.className = 'mr-drop-toast';
        toast.innerHTML = `
            <div class="mr-dt-left">
                <span class="mr-dt-check">✓</span>
                <div class="mr-dt-copy">
                    <strong>Collé dans l’Agenda · ${esc(evObj.time)}</strong>
                    <span>${esc(evObj.title)} · ${esc(dateLabel)}</span>
                </div>
            </div>
            <div class="mr-dt-actions">
                <button type="button" class="mr-dt-btn is-alarm" id="mrDtAlarmBtn">🔔 Ajouter un réveil</button>
                <button type="button" class="mr-dt-x" id="mrDtCloseBtn" title="Fermer">✕</button>
            </div>`;
        global.document.body.appendChild(toast);
        state.toastEl = toast;

        const alarmBtn = toast.querySelector('#mrDtAlarmBtn');
        if (alarmBtn) {
            alarmBtn.addEventListener('click', () => {
                closeDropToast();
                openAlarmPopover(dateStr, evObj.id, false);
            });
        }
        const closeBtn = toast.querySelector('#mrDtCloseBtn');
        if (closeBtn) closeBtn.addEventListener('click', closeDropToast);

        state.toastTimer = setTimeout(closeDropToast, 9000);
    }

    function flashPlacedEventCard(eventId, dropHour) {
        if (!global.document) return;
        try {
            if (typeof dropHour === 'number') {
                const sc = global.document.getElementById('gcalDayTimelineScroll');
                const rw = global.document.getElementById('gcal-hour-' + dropHour);
                if (sc && rw) {
                    const top = rw.offsetTop;
                    const bot = top + (rw.offsetHeight || 56);
                    if (top < sc.scrollTop || bot > sc.scrollTop + (sc.clientHeight || 400)) {
                        sc.scrollTop = Math.max(0, top - 80);
                    }
                }
            }
            if (global.document.querySelector) {
                const card = global.document.querySelector('.gcal-timeline-event-card[data-event-id="' + String(eventId) + '"]');
                if (card) {
                    card.classList.add('mr-just-dropped-ev');
                    setTimeout(() => { try { card.classList.remove('mr-just-dropped-ev'); } catch (e) { } }, 1800);
                }
            }
        } catch (e) { }
    }

    /* ==========================================================================
       4. MOTEUR DE GLISSER-DÉPOSER TO-DO → AGENDA (2S DWELL + ADAPTATION HEURE)
       ========================================================================== */
    function clearDwell() {
        if (state.dwellRaf) {
            cancelAnimationFrame(state.dwellRaf);
            state.dwellRaf = 0;
        }
        if (state.dwellCellEl) {
            state.dwellCellEl.classList.remove('mr-agenda-cell-hover');
        }
        if (state.dwellBarWrap && state.dwellBarWrap.parentNode) {
            state.dwellBarWrap.parentNode.removeChild(state.dwellBarWrap);
        }
        if (global.document && global.document.querySelectorAll) {
            global.document.querySelectorAll('.mr-cell-dwell-wrap').forEach(el => {
                if (el.parentNode) el.parentNode.removeChild(el);
            });
            global.document.querySelectorAll('.mr-agenda-cell-hover').forEach(el => {
                el.classList.remove('mr-agenda-cell-hover');
            });
        }
        state.dwellDate = null;
        state.dwellCellEl = null;
        state.dwellBarWrap = null;
        state.dwellFillEl = null;
        state.dwellLblEl = null;
        state.dwellStart = 0;
        state.dwellArmed = false;
    }

    function clearHourPreview() {
        if (state.hoverRowEl) {
            state.hoverRowEl.classList.remove('mr-hour-row-dropover');
        }
        if (state.previewSlotEl && state.previewSlotEl.parentNode) {
            state.previewSlotEl.parentNode.removeChild(state.previewSlotEl);
        }
        state.hoverDate = null;
        state.hoverHour = null;
        state.hoverHalf = 0;
        state.hoverRowEl = null;
        state.previewSlotEl = null;
    }

    function stopAutoScroll() {
        if (state.autoScrollRaf) {
            cancelAnimationFrame(state.autoScrollRaf);
            state.autoScrollRaf = 0;
        }
        state.autoScrollVel = 0;
    }

    function runAutoScroll() {
        if (!state.active || !state.autoScrollVel) {
            state.autoScrollRaf = 0;
            return;
        }
        const sc = global.document && global.document.getElementById('gcalDayTimelineScroll');
        if (sc) {
            sc.scrollTop += state.autoScrollVel;
            updateHoverTarget(state.lastClientX, state.lastClientY);
        }
        state.autoScrollRaf = requestAnimationFrame(runAutoScroll);
    }

    function updateAutoScroll(clientX, clientY) {
        const sc = global.document && global.document.getElementById('gcalDayTimelineScroll');
        if (!sc) { stopAutoScroll(); return; }
        const r = sc.getBoundingClientRect();
        if (clientX < r.left || clientX > r.right || clientY < r.top - 24 || clientY > r.bottom + 24) {
            stopAutoScroll();
            return;
        }
        const edge = 64;
        let vel = 0;
        if (clientY < r.top + edge) vel = -Math.max(4, Math.round(((r.top + edge - clientY) / edge) * 16));
        else if (clientY > r.bottom - edge) vel = Math.max(4, Math.round(((clientY - (r.bottom - edge)) / edge) * 16));

        state.autoScrollVel = vel;
        if (vel && !state.autoScrollRaf) {
            state.autoScrollRaf = requestAnimationFrame(runAutoScroll);
        } else if (!vel) {
            stopAutoScroll();
        }
    }

    function startCellDwell(cellEl, dateStr) {
        clearDwell();
        state.dwellDate = dateStr;
        state.dwellCellEl = cellEl;
        state.dwellArmed = true;
        state.dwellStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
        cellEl.classList.add('mr-agenda-cell-hover');

        const barWrap = global.document.createElement('div');
        barWrap.className = 'mr-cell-dwell-wrap';
        barWrap.innerHTML = `
            <div class="mr-cell-dwell-meta">
                <span class="mr-cell-dwell-lbl">Ouverture 1.2s</span>
            </div>
            <div class="mr-cell-dwell-track"><i class="mr-cell-dwell-fill"></i></div>`;
        cellEl.appendChild(barWrap);
        state.dwellBarWrap = barWrap;
        state.dwellFillEl = barWrap.querySelector('.mr-cell-dwell-fill');
        state.dwellLblEl = barWrap.querySelector('.mr-cell-dwell-lbl');

        function tick(now) {
            if (!state.active || state.dwellDate !== dateStr) return;
            const curTs = (typeof now === 'number' && now > 0) ? now : (typeof performance !== 'undefined' ? performance.now() : Date.now());
            const elapsed = Math.max(0, curTs - state.dwellStart);
            const ratio = Math.min(1, elapsed / DWELL_MS);
            if (state.dwellFillEl) state.dwellFillEl.style.width = (ratio * 100).toFixed(1) + '%';
            if (state.dwellLblEl) {
                const rem = Math.max(0, (DWELL_MS - elapsed) / 1000);
                state.dwellLblEl.textContent = ratio >= 1 ? 'Ouverture…' : ('Ouverture ' + rem.toFixed(1) + 's');
            }
            if (ratio >= 1) {
                const targetDate = dateStr;
                clearDwell();
                if (typeof global.openGcalDayDetail === 'function') {
                    global.openGcalDayDetail(targetDate);
                }
                if (state.ghostEl) {
                    const hint = state.ghostEl.querySelector('.mr-adg-hint');
                    if (hint) hint.textContent = 'Choisissez l’heure et relâchez';
                }
                // Recalculer la cible horaire immédiatement après l'ouverture et le scroll initial de la journée
                requestAnimationFrame(() => {
                    if (state.active) updateHoverTarget(state.lastClientX, state.lastClientY);
                });
                setTimeout(() => {
                    if (state.active) updateHoverTarget(state.lastClientX, state.lastClientY);
                }, 60);
                setTimeout(() => {
                    if (state.active) updateHoverTarget(state.lastClientX, state.lastClientY);
                }, 150);
                return;
            }
            state.dwellRaf = requestAnimationFrame(tick);
        }
        state.dwellRaf = requestAnimationFrame(tick);
    }

    function updateHourPreview(rowEl, dateStr, hour, halfMin) {
        const eventsCol = rowEl.querySelector('.gcal-hour-events-col');
        if (!eventsCol) return;

        const sameSlot = (state.hoverRowEl === rowEl && state.hoverHour === hour && state.hoverHalf === halfMin);
        if (!sameSlot) {
            clearHourPreview();
            state.hoverRowEl = rowEl;
            state.hoverDate = dateStr;
            state.hoverHour = hour;
            state.hoverHalf = halfMin;
            rowEl.classList.add('mr-hour-row-dropover');

            const startMin = hour * 60 + halfMin;
            const rangeTxt = formatRangeFromMins(startMin, 60);
            const preview = global.document.createElement('div');
            preview.className = 'mr-hour-drop-slot';
            preview.innerHTML = `
                <span class="mr-hds-time">${esc(rangeTxt)}</span>
                <span class="mr-hds-title">${esc(state.task ? state.task.text : 'Tâche')}</span>
                <span class="mr-hds-cta">Relâcher pour placer</span>`;
            eventsCol.appendChild(preview);
            state.previewSlotEl = preview;
        }

        if (state.ghostEl) {
            state.ghostEl.classList.add('is-hour-morph');
            const hint = state.ghostEl.querySelector('.mr-adg-hint');
            if (hint) hint.textContent = '⏱ ' + formatRangeFromMins(hour * 60 + halfMin, 60) + ' · Relâcher';
        }
    }

    function updateHoverTarget(clientX, clientY) {
        if (!state.active || !global.document || !global.document.elementsFromPoint) return;
        const hits = global.document.elementsFromPoint(clientX, clientY);

        let foundHourRow = null;
        let foundDayCell = null;

        for (let i = 0; i < hits.length; i++) {
            const el = hits[i];
            if (!el || !el.closest) continue;
            if (!foundHourRow) {
                const hr = el.closest('.gcal-hour-row[data-hour]');
                if (hr) foundHourRow = hr;
            }
            if (!foundDayCell) {
                const dc = el.closest('.gcal-month-cell[data-date], .gcal-wk-col[data-date]');
                if (dc) foundDayCell = dc;
            }
        }

        if (foundHourRow) {
            clearDwell();
            const h = parseInt(foundHourRow.getAttribute('data-hour'), 10);
            const dStr = foundHourRow.getAttribute('data-date') || (typeof global.getActiveRealityDate === 'function' ? global.getActiveRealityDate() : todayISO());
            const r = foundHourRow.getBoundingClientRect();
            const halfMin = (r.height > 0 && (clientY - r.top) > r.height * 0.55) ? 30 : 0;
            updateHourPreview(foundHourRow, dStr, isNaN(h) ? 9 : h, halfMin);
            return;
        }

        clearHourPreview();
        if (state.ghostEl) state.ghostEl.classList.remove('is-hour-morph');

        if (foundDayCell) {
            const dStr = foundDayCell.getAttribute('data-date');
            if (dStr && (dStr !== state.dwellDate || foundDayCell !== state.dwellCellEl)) {
                startCellDwell(foundDayCell, dStr);
            }
            if (state.ghostEl) {
                const hint = state.ghostEl.querySelector('.mr-adg-hint');
                if (hint) hint.textContent = 'Maintenir 1.2s pour ouvrir · ou lâcher sur le jour';
            }
            return;
        }

        clearDwell();
        if (state.ghostEl) {
            const hint = state.ghostEl.querySelector('.mr-adg-hint');
            if (hint) hint.textContent = 'Glissez sur une case de l’Agenda';
        }
    }

    function positionGhost(clientX, clientY) {
        if (!state.ghostEl) return;
        const w = state.ghostEl.offsetWidth || 215;
        const h = state.ghostEl.offsetHeight || 58;
        const vw = global.innerWidth || 1280;
        const vh = global.innerHeight || 800;
        // Positionner la carte AU-DESSUS et légèrement à droite du curseur pour laisser 100% visible la case et sa barre de progression en bas
        let x = clientX + 16;
        if (x + w + 10 > vw) x = Math.max(8, clientX - w - 16);
        let y = clientY - h - 14;
        if (y < 10) y = Math.min(vh - h - 10, clientY + 18);
        state.ghostEl.style.left = Math.round(x) + 'px';
        state.ghostEl.style.top = Math.round(y) + 'px';
    }

    function removeStrayGhosts() {
        if (!global.document || !global.document.querySelectorAll) return;
        global.document.querySelectorAll('#mrAgendaDragGhost, .mr-agenda-drag-ghost, .jra-drag-ghost').forEach(el => {
            if (el.parentNode) el.parentNode.removeChild(el);
        });
    }

    function cleanupDrag() {
        clearDwell();
        clearHourPreview();
        stopAutoScroll();
        if (state.ghostEl && state.ghostEl.parentNode) {
            state.ghostEl.parentNode.removeChild(state.ghostEl);
        }
        removeStrayGhosts();
        state.ghostEl = null;
        state.active = false;
        state.task = null;
        state.moved = false;
        state.stickyMode = false;
        if (global.document && global.document.body) {
            global.document.body.classList.remove('mr-agenda-task-dragging');
            global.document.body.style.userSelect = '';
        }
    }

    function onGlobalMove(ev) {
        if (!state.active) return;
        state.lastClientX = ev.clientX;
        state.lastClientY = ev.clientY;
        if (!state.moved && Math.hypot(ev.clientX - state.startX, ev.clientY - state.startY) >= 6) {
            state.moved = true;
        }
        positionGhost(ev.clientX, ev.clientY);
        updateAutoScroll(ev.clientX, ev.clientY);
        updateHoverTarget(ev.clientX, ev.clientY);
    }

    function onGlobalUp(ev) {
        if (!state.active) return;

        // Si clic bref sans glisser (pas maintenu), garder uniquement cette carte attachée au curseur sans déposer par erreur
        const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - state.startedAt;
        if (!state.stickyMode && !state.moved && elapsed < 260) {
            state.stickyMode = true;
            state.suppressClickUntil = Date.now() + 260;
            if (state.ghostEl) {
                const hint = state.ghostEl.querySelector('.mr-adg-hint');
                if (hint) hint.textContent = 'Restez 1.2s sur une case · cliquez l’heure pour coller';
            }
            return;
        }

        // Re-sonder la cible sous le curseur à l'instant précis du relâchement pour ne jamais rater une ligne horaire
        if (state.hoverHour === null && ev && typeof ev.clientX === 'number' && typeof ev.clientY === 'number') {
            updateHoverTarget(ev.clientX, ev.clientY);
        }

        const task = state.task;
        const dropHourDate = state.hoverDate;
        const dropHour = state.hoverHour;
        const dropHalf = state.hoverHalf;
        const dropMonthDate = state.dwellDate;

        state.suppressClickUntil = Date.now() + 280;
        cleanupDrag();

        if (!task) return;

        function buildTaskPrefillDesc(t) {
            const chunks = [];
            if (t.notes && String(t.notes).trim()) {
                chunks.push(String(t.notes).trim());
            }
            if (Array.isArray(t.subtasks) && t.subtasks.length > 0) {
                const subLines = t.subtasks
                    .filter(st => st && st.text && String(st.text).trim())
                    .map(st => `${st.done ? '[x]' : '[ ]'} ${String(st.text).trim()}`);
                if (subLines.length > 0) chunks.push(subLines.join('\n'));
            }
            return chunks.join('\n\n');
        }

        // 1. Dépôt précis sur une ligne horaire (vue Jour ouverte) -> ouvre le tableau "Planifier un créneau" pré-rempli avec la tâche et l'heure voulue
        if (dropHourDate && dropHour !== null) {
            const startHourToken = formatHourVal(dropHour, dropHalf || 0);
            if (typeof global.openAddDayEventModal === 'function') {
                global.openAddDayEventModal(dropHourDate, startHourToken, {
                    title: String(task.text || 'Tâche planifiée').trim(),
                    desc: buildTaskPrefillDesc(task),
                    durationMins: 60,
                    todoId: task.id,
                    todoCode: task.code || ''
                });
            } else {
                const startMin = dropHour * 60 + (dropHalf || 0);
                const created = scheduleTodoIntoAgenda(task, dropHourDate, startMin, 60);
                if (created) flashPlacedEventCard(created.id, dropHour);
            }
            return;
        }

        // 2. Dépôt rapide directement sur une case Jour (avant les 2 secondes) -> entre dans la case 24h et ouvre "Planifier un créneau" pré-rempli
        if (dropMonthDate) {
            const now = new Date();
            const defaultHour = (dropMonthDate === todayISO()) ? Math.min(22, now.getHours() + 1) : 9;
            const startHourToken = formatHourVal(defaultHour, 0);
            if (typeof global.openGcalDayDetail === 'function') {
                global.openGcalDayDetail(dropMonthDate);
            }
            if (typeof global.openAddDayEventModal === 'function') {
                global.openAddDayEventModal(dropMonthDate, startHourToken, {
                    title: String(task.text || 'Tâche planifiée').trim(),
                    desc: buildTaskPrefillDesc(task),
                    durationMins: 60,
                    todoId: task.id,
                    todoCode: task.code || ''
                });
            } else {
                scheduleTodoIntoAgenda(task, dropMonthDate, defaultHour * 60, 60);
            }
        }
    }

    function onGlobalDragStart(ev) {
        if (state.active) {
            ev.preventDefault();
        }
    }

    function onGlobalClickCapture(ev) {
        if (Date.now() < state.suppressClickUntil) {
            ev.preventDefault();
            ev.stopPropagation();
            ev.stopImmediatePropagation();
        }
    }

    function onGlobalKeyDown(ev) {
        if (state.active && ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            cleanupDrag();
        } else if (state.popoverEl && ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            closeAlarmPopover();
        }
    }

    function start(ev, task) {
        if (!task) return;
        if (ev && ev.button !== undefined && ev.button !== 0) return;
        if (ev) {
            ev.preventDefault();
            ev.stopPropagation();
        }
        unlockAudio();
        closeAlarmPopover();
        closeDropToast();
        cleanupDrag();

        state.active = true;
        state.task = task;
        state.lastClientX = ev ? ev.clientX : 260;
        state.lastClientY = ev ? ev.clientY : 180;
        state.startX = state.lastClientX;
        state.startY = state.lastClientY;
        state.startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
        state.moved = false;
        state.stickyMode = false;

        // Masquer la To-Do en 0ms AVANT sa fermeture logique pour éviter toute duplication visuelle de la carte
        if (global.document && global.document.body) {
            global.document.body.classList.add('mr-agenda-task-dragging');
            global.document.body.style.userSelect = 'none';
        }
        removeStrayGhosts();

        if (typeof global.closeCalendarGeneralTodo === 'function') {
            global.closeCalendarGeneralTodo();
        }
        if (typeof global.closeModal === 'function') {
            global.closeModal('addDayEventModal');
        }
        const agendaTab = global.document && global.document.getElementById('tab-agenda');
        if (agendaTab && !agendaTab.classList.contains('active') && typeof global.switchTab === 'function') {
            global.switchTab('tab-agenda');
        }
        // Toujours revenir directement sur la vue Mois (les cases) dès qu'on prend une tâche To-Do
        if (typeof global.setAgendaViewMode === 'function') {
            global.setAgendaViewMode('month');
        } else if (typeof global.closeGcalDayDetail === 'function') {
            global.closeGcalDayDetail();
        } else if (typeof global.renderRealityAgenda === 'function') {
            global.renderRealityAgenda();
        }

        if (global.document && global.document.body) {
            const ghost = global.document.createElement('div');
            ghost.id = 'mrAgendaDragGhost';
            ghost.className = 'mr-agenda-drag-ghost';
            ghost.innerHTML = `
                <div class="mr-adg-top">
                    <span class="mr-adg-badge">AGENDA</span>
                    ${task.code ? `<span class="mr-adg-code">${esc(task.code)}</span>` : ''}
                </div>
                <div class="mr-adg-title">${esc(task.text || 'Tâche')}</div>
                <div class="mr-adg-hint">Restez 1.2s sur une case pour ouvrir les heures</div>`;
            global.document.body.appendChild(ghost);
            state.ghostEl = ghost;
            positionGhost(state.lastClientX, state.lastClientY);

            // Détecter immédiatement la case déjà sous le curseur dès que la To-Do disparaît
            updateHoverTarget(state.lastClientX, state.lastClientY);
            requestAnimationFrame(() => {
                if (state.active) {
                    positionGhost(state.lastClientX, state.lastClientY);
                    updateHoverTarget(state.lastClientX, state.lastClientY);
                }
            });
        }
    }

    if (typeof global.addEventListener === 'function') {
        global.addEventListener('pointermove', onGlobalMove, true);
        global.addEventListener('pointerup', onGlobalUp, true);
        global.addEventListener('mouseup', onGlobalUp, true);
        global.addEventListener('pointercancel', cleanupDrag, true);
        global.addEventListener('dragstart', onGlobalDragStart, true);
        global.addEventListener('click', onGlobalClickCapture, true);
        global.addEventListener('keydown', onGlobalKeyDown, true);
    }

    startAlarmWatcher();

    global.TodoAgendaDrop = {
        start,
        isActive: () => !!state.active,
        scheduleTodoIntoAgenda,
        flashPlacedCard: flashPlacedEventCard,
        openAlarmPopover,
        closeAlarmPopover,
        showDropToast,
        closeDropToast,
        dismissAlarm: dismissRingingAlarm,
        snoozeAlarm: snoozeRingingAlarm,
        playTestSound: playChimeOnce,
        checkAlarmsTick,
        jumpToAlarmEvent: function () {
            const info = state.ringingEvent;
            dismissRingingAlarm();
            if (info && info.dateStr) {
                if (typeof global.switchTab === 'function') global.switchTab('tab-agenda');
                if (typeof global.openGcalDayDetail === 'function') global.openGcalDayDetail(info.dateStr);
            }
        }
    };
})(typeof window !== 'undefined' ? window : globalThis);
