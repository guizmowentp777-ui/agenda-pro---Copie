// ==========================================================================
// MY REALITY · COCKPIT DIRECTION DU JOUR (RÉACTEUR D'EXÉCUTION, ÉVITEMENT & ALCHIMIE)
// - Colonne 1 : Le Seul Levier du Jour + Le Mur d'Évitement (compteur J+N & Preuves de Courage)
// - Colonne 2 : Chambre de Verrouillage (branchée en direct aux créneaux de l'Agenda + Débloqueur 30s)
// - Colonne 3 : Gratitude & Alchimie du Jour (synchronisé en temps réel avec my_reality_gratitude_journal_v1)
// ==========================================================================
(function (global) {
    'use strict';

    const GRATITUDE_STORAGE_KEY = 'my_reality_gratitude_journal_v1';

    const MENTAL_STATES = {
        aligned: {
            label: '⚡ Aligné',
            directive: 'État optimal détecté : attaque directement ton Seul Levier du Jour avant toute tâche secondaire.',
            cta: 'Verrouiller 45 min',
            action: 'preset45'
        },
        fog: {
            label: '🌫️ Brouillard',
            directive: 'Coupe le bruit : ne regarde pas toute la journée. Choisis 1 micro-action de 5 minutes pour relancer la clarté.',
            cta: 'Ouvrir le Débloqueur 30s',
            action: 'unblock'
        },
        pressure: {
            label: '🔥 Sous pression',
            directive: 'La pression vient de ce que tu repousses. Tranche 1 élément du Mur d’Évitement pour libérer ton énergie.',
            cta: 'Sprint 15 min',
            action: 'preset15'
        },
        scattered: {
            label: '🌀 Dispersé',
            directive: 'Ferme les onglets ouverts. Active le chrono et utilise « +1 Distraction repoussée » à chaque impulsion.',
            cta: 'Verrouiller 25 min',
            action: 'preset25'
        }
    };

    const UNBLOCK_REASONS = {
        unclear: {
            label: 'Flou par où commencer',
            advice: 'Ne cherche pas le plan parfait : écris juste la toute première sous-étape visible en 120 secondes.'
        },
        perfection: {
            label: 'Peur de mal faire',
            advice: 'Autorise-toi à produire un brouillon volontairement imparfait en 5 minutes. Tu corrigeras après.'
        },
        tooBig: {
            label: 'Tâche trop massive',
            advice: 'Interdiction de finir la tâche maintenant : ton seul objectif est d’ouvrir le fichier et poser 3 lignes.'
        },
        lowEnergy: {
            label: 'Batterie basse',
            advice: 'Bois un grand verre d’eau, respire profondément 3 fois, et engage seulement 5 minutes sans pression.'
        }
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
        return String(n).padStart(2, '0');
    }

    function isoOf(d) {
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }

    function getRealTodayIso() {
        if (global.appData && typeof global.appData.currentDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(global.appData.currentDate)) {
            return global.appData.currentDate;
        }
        return isoOf(new Date());
    }

    function shiftIso(iso, deltaDays) {
        const p = String(iso || getRealTodayIso()).split('-').map(Number);
        const d = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
        d.setDate(d.getDate() + deltaDays);
        return isoOf(d);
    }

    function daysBetweenIso(fromIso, toIso) {
        const p1 = String(fromIso || toIso).split('-').map(Number);
        const p2 = String(toIso).split('-').map(Number);
        const d1 = new Date(p1[0], (p1[1] || 1) - 1, p1[2] || 1);
        const d2 = new Date(p2[0], (p2[1] || 1) - 1, p2[2] || 1);
        return Math.max(0, Math.round((d2 - d1) / 86400000));
    }

    function formatDateFr(iso) {
        try {
            const p = String(iso).split('-').map(Number);
            const d = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
            return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
        } catch (e) {
            return iso;
        }
    }

    function ensureCockpitStore() {
        if (!global.appData) return { days: {}, avoidanceWall: [], courageProofs: [] };
        if (!global.appData.cockpitDirection || typeof global.appData.cockpitDirection !== 'object') {
            global.appData.cockpitDirection = {
                days: {},
                avoidanceWall: [],
                courageProofs: []
            };
        }
        const st = global.appData.cockpitDirection;
        if (!st.days || typeof st.days !== 'object') st.days = {};
        if (!Array.isArray(st.avoidanceWall)) st.avoidanceWall = [];
        if (!Array.isArray(st.courageProofs)) st.courageProofs = [];
        return st;
    }

    function readGratitudeStore() {
        try {
            const raw = global.localStorage && global.localStorage.getItem(GRATITUDE_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && parsed.entries) return parsed;
            }
        } catch (e) { }
        return { collapsed: false, entries: {} };
    }

    function syncToGratitudeStore(dateIso, fields) {
        try {
            const gStore = readGratitudeStore();
            if (!gStore.entries[dateIso]) gStore.entries[dateIso] = {};
            const target = gStore.entries[dateIso];
            if (fields.g1 !== undefined) target.g1 = fields.g1;
            if (fields.g2 !== undefined) target.g2 = fields.g2;
            if (fields.g3 !== undefined) target.g3 = fields.g3;
            if (fields.doBetter !== undefined) target.doBetter = fields.doBetter;
            if (fields.friction !== undefined) target.problemsChallenges = fields.friction;
            if (fields.identityProof !== undefined) target.writingBenefit = fields.identityProof;
            target.updatedAt = new Date().toISOString();
            if (global.localStorage) {
                global.localStorage.setItem(GRATITUDE_STORAGE_KEY, JSON.stringify(gStore));
            }
        } catch (e) { }
    }

    function ensureDayEntry(dateIso) {
        const st = ensureCockpitStore();
        if (!st.days[dateIso]) {
            st.days[dateIso] = {
                oneThing: '',
                oneThingDone: false,
                refuseToday: '',
                mentalState: 'aligned',
                distractionsResisted: 0,
                focusMinutesLogged: 0,
                g1: '',
                g2: '',
                g3: '',
                friction: '',
                doBetter: '',
                identityProof: '',
                microStep: ''
            };
        }
        const day = st.days[dateIso];
        // Synchronisation entrante depuis my_reality_gratitude_journal_v1 si déjà rempli ailleurs
        const gStore = readGratitudeStore();
        const gEntry = gStore.entries && gStore.entries[dateIso];
        if (gEntry) {
            if (!day.g1 && gEntry.g1) day.g1 = gEntry.g1;
            if (!day.g2 && gEntry.g2) day.g2 = gEntry.g2;
            if (!day.g3 && gEntry.g3) day.g3 = gEntry.g3;
            if (!day.doBetter && gEntry.doBetter) day.doBetter = gEntry.doBetter;
            if (!day.friction && gEntry.problemsChallenges) day.friction = gEntry.problemsChallenges;
            if (!day.identityProof && gEntry.writingBenefit) day.identityProof = gEntry.writingBenefit;
        }
        return day;
    }

    function persistQuietly() {
        if (typeof global.saveToStorage === 'function') {
            global.saveToStorage(true);
        }
    }

    const runtime = {
        selectedDate: null,
        selectedTargetKey: null,
        selectedTargetLabel: '',
        selectedTargetTime: '',
        presetMinutes: 25,
        remainingSeconds: 25 * 60,
        totalSeconds: 25 * 60,
        running: false,
        timerId: null,
        unblockerOpen: false,
        unblockReason: 'unclear',
        historyOpen: false
    };

    function getActiveDate() {
        if (!runtime.selectedDate) runtime.selectedDate = getRealTodayIso();
        return runtime.selectedDate;
    }

    function getAgendaSlotsForDate(dateIso) {
        if (typeof global.peekDayData === 'function') {
            const dd = global.peekDayData(dateIso) || {};
            const list = Array.isArray(dd.schedule) ? dd.schedule : [];
            return list.map((item, idx) => ({
                idx: idx,
                key: `sched_${idx}`,
                time: item.time || 'Créneau',
                title: item.title || 'Sans titre',
                desc: item.desc || '',
                done: !!item.done
            }));
        }
        return [];
    }

    function resolveFocusTarget(dateIso, day, slots) {
        if (runtime.selectedTargetKey === 'oneThing' && day.oneThing) {
            return { key: 'oneThing', label: day.oneThing, time: 'LEVIER N°1' };
        }
        if (runtime.selectedTargetKey && runtime.selectedTargetKey.startsWith('avoid_')) {
            const id = runtime.selectedTargetKey.slice(6);
            const st = ensureCockpitStore();
            const found = st.avoidanceWall.find(a => String(a.id) === id);
            if (found) return { key: runtime.selectedTargetKey, label: found.text, time: 'MUR D’ÉVITEMENT' };
        }
        if (runtime.selectedTargetKey && runtime.selectedTargetKey.startsWith('sched_')) {
            const foundSlot = slots.find(s => s.key === runtime.selectedTargetKey);
            if (foundSlot) return { key: foundSlot.key, label: foundSlot.title, time: foundSlot.time };
        }
        const firstUndone = slots.find(s => !s.done) || slots[0];
        if (firstUndone) {
            runtime.selectedTargetKey = firstUndone.key;
            return { key: firstUndone.key, label: firstUndone.title, time: firstUndone.time };
        }
        if (day.oneThing) {
            runtime.selectedTargetKey = 'oneThing';
            return { key: 'oneThing', label: day.oneThing, time: 'LEVIER N°1' };
        }
        return { key: 'free', label: 'Session Focus Libre', time: 'FOCUS DIRECT' };
    }

    function computeAlignmentScore(dateIso, day, slots) {
        let earned = 0;
        let total = 0;

        // 1. Levier du jour (35 pts)
        total += 35;
        if (day.oneThing && day.oneThing.trim()) earned += 10;
        if (day.oneThingDone) earned += 25;

        // 2. Créneaux Agenda (40 pts)
        if (slots.length > 0) {
            total += 40;
            const doneCount = slots.filter(s => s.done).length;
            earned += Math.round((doneCount / slots.length) * 40);
        }

        // 3. Gratitude & Alchimie (25 pts)
        total += 25;
        const gratFilled = [day.g1, day.g2, day.g3].filter(v => v && v.trim()).length;
        earned += Math.round((gratFilled / 3) * 15);
        if ((day.doBetter && day.doBetter.trim()) || (day.identityProof && day.identityProof.trim())) {
            earned += 10;
        }

        return total > 0 ? Math.min(100, Math.round((earned / total) * 100)) : 0;
    }

    function computeGratitudeStreak() {
        const st = ensureCockpitStore();
        const gStore = readGratitudeStore();
        let streak = 0;
        let cursor = getRealTodayIso();
        for (let i = 0; i < 365; i++) {
            const d1 = st.days[cursor];
            const d2 = gStore.entries && gStore.entries[cursor];
            const has = (d1 && ((d1.g1 && d1.g1.trim()) || (d1.doBetter && d1.doBetter.trim()) || (d1.identityProof && d1.identityProof.trim())))
                || (d2 && ((d2.g1 && d2.g1.trim()) || (d2.doBetter && d2.doBetter.trim())));
            if (has) {
                streak++;
                cursor = shiftIso(cursor, -1);
            } else {
                if (i === 0) {
                    cursor = shiftIso(cursor, -1);
                    continue;
                }
                break;
            }
        }
        return streak;
    }

    function formatClock(sec) {
        const s = Math.max(0, Math.floor(sec));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${pad2(m)}:${pad2(r)}`;
    }

    function updateTimerDomOnly() {
        const clockEl = document.getElementById('cdTimerClock');
        const fillEl = document.getElementById('cdTimerBarFill');
        if (clockEl) clockEl.textContent = formatClock(runtime.remainingSeconds);
        if (fillEl) {
            const pct = runtime.totalSeconds > 0
                ? Math.min(100, Math.max(0, ((runtime.totalSeconds - runtime.remainingSeconds) / runtime.totalSeconds) * 100))
                : 0;
            fillEl.style.width = `${pct.toFixed(1)}%`;
        }
    }

    function stopTimer() {
        runtime.running = false;
        if (runtime.timerId) {
            clearInterval(runtime.timerId);
            runtime.timerId = null;
        }
    }

    function toggleTimer() {
        if (runtime.running) {
            stopTimer();
            render();
            return;
        }
        if (runtime.remainingSeconds <= 0) {
            runtime.remainingSeconds = runtime.presetMinutes * 60;
            runtime.totalSeconds = runtime.remainingSeconds;
        }
        runtime.running = true;
        let elapsedTicks = 0;
        runtime.timerId = setInterval(() => {
            runtime.remainingSeconds = Math.max(0, runtime.remainingSeconds - 1);
            elapsedTicks++;
            if (elapsedTicks % 60 === 0) {
                const day = ensureDayEntry(getActiveDate());
                day.focusMinutesLogged = (Number(day.focusMinutesLogged) || 0) + 1;
                persistQuietly();
            }
            updateTimerDomOnly();
            if (runtime.remainingSeconds <= 0) {
                stopTimer();
                if (typeof global.showToast === 'function') {
                    global.showToast('⚡ Session Focus verrouillée accomplie !', 'success');
                }
                render();
            }
        }, 1000);
        render();
    }

    function setPreset(mins) {
        stopTimer();
        runtime.presetMinutes = mins;
        runtime.totalSeconds = mins * 60;
        runtime.remainingSeconds = mins * 60;
        render();
    }

    function resetTimer() {
        stopTimer();
        runtime.remainingSeconds = runtime.presetMinutes * 60;
        runtime.totalSeconds = runtime.remainingSeconds;
        render();
    }

    function toggleAgendaSlotDone(dateIso, idx) {
        const realToday = getRealTodayIso();
        if (dateIso === realToday && global.appData && Array.isArray(global.appData.schedule) && global.appData.schedule[idx]) {
            global.appData.schedule[idx].done = !global.appData.schedule[idx].done;
            persistQuietly();
            if (typeof global.renderRealityAgenda === 'function') global.renderRealityAgenda();
        } else if (typeof global.ensureDayData === 'function') {
            const dd = global.ensureDayData(dateIso);
            if (dd && Array.isArray(dd.schedule) && dd.schedule[idx]) {
                dd.schedule[idx].done = !dd.schedule[idx].done;
                persistQuietly();
                if (typeof global.renderRealityAgenda === 'function') global.renderRealityAgenda();
            }
        }
        render();
    }

    function collectHistoryEntries() {
        const st = ensureCockpitStore();
        const gStore = readGratitudeStore();
        const dates = new Set([
            ...Object.keys(st.days || {}),
            ...Object.keys((gStore && gStore.entries) || {})
        ]);
        const items = [];
        Array.from(dates).sort().reverse().forEach(iso => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
            const d = st.days[iso] || {};
            const g = (gStore.entries && gStore.entries[iso]) || {};
            const preview = d.g1 || g.g1 || d.oneThing || d.identityProof || d.doBetter || g.doBetter || '';
            if (preview && preview.trim()) {
                items.push({ iso, preview: preview.trim() });
            }
        });
        return items.slice(0, 25);
    }

    function updateTopTelemetryLive() {
        const dateIso = getActiveDate();
        const day = ensureDayEntry(dateIso);
        const slots = getAgendaSlotsForDate(dateIso);
        const score = computeAlignmentScore(dateIso, day, slots);
        const fill = document.getElementById('cdTruthFill');
        const pct = document.getElementById('cdTruthPct');
        if (fill) fill.style.width = `${score}%`;
        if (pct) pct.textContent = `${score}%`;
    }

    function render() {
        const host = document.getElementById('cockpitDirectionRoot');
        if (!host) return;

        const st = ensureCockpitStore();
        const realToday = getRealTodayIso();
        const dateIso = getActiveDate();
        const day = ensureDayEntry(dateIso);
        const slots = getAgendaSlotsForDate(dateIso);
        const target = resolveFocusTarget(dateIso, day, slots);
        const score = computeAlignmentScore(dateIso, day, slots);
        const doneSlots = slots.filter(s => s.done).length;
        const streak = computeGratitudeStreak();
        const stateKey = MENTAL_STATES[day.mentalState] ? day.mentalState : 'aligned';
        const stateObj = MENTAL_STATES[stateKey];
        const pctTimer = runtime.totalSeconds > 0
            ? Math.min(100, Math.max(0, ((runtime.totalSeconds - runtime.remainingSeconds) / runtime.totalSeconds) * 100))
            : 0;

        const avoidanceHtml = st.avoidanceWall.length === 0
            ? `<div class="cd-avoid-empty">Aucune décision évitée en attente. Note ici l’action inconfortable que tu repousses.</div>`
            : st.avoidanceWall.map(item => {
                const age = daysBetweenIso(item.createdDate || realToday, realToday);
                const heatClass = age >= 3 ? 'is-critical' : (age >= 1 ? 'is-hot' : '');
                const ageLabel = age === 0 ? "Aujourd'hui (J0)" : `Évité J+${age}`;
                return `
                    <div class="cd-avoid-item ${heatClass}">
                        <div class="cd-avoid-top">
                            <span class="cd-avoid-txt">${esc(item.text)}</span>
                            <span class="cd-age-tag ${heatClass}">${ageLabel}</span>
                        </div>
                        <div class="cd-avoid-actions">
                            <div class="cd-avoid-btns">
                                <button type="button" class="cd-mini-btn is-resolve" data-cd-act="resolve-avoid" data-id="${esc(item.id)}" title="Marquer comme tranché et gagner une Preuve de Courage">⚡ Trancher</button>
                                <button type="button" class="cd-mini-btn is-focus" data-cd-act="focus-avoid" data-id="${esc(item.id)}" title="Verrouiller immédiatement dans le chrono central">🎯 Verrouiller</button>
                            </div>
                            <button type="button" class="cd-mini-del" data-cd-act="del-avoid" data-id="${esc(item.id)}" title="Supprimer">✕</button>
                        </div>
                    </div>
                `;
            }).join('');

        const recentCourage = st.courageProofs.slice(0, 3);
        const courageHtml = recentCourage.length > 0 ? `
            <div class="cd-courage-strip">
                <div class="cd-field-lbl"><span>🏆 Preuves de Courage récentes</span><span>${st.courageProofs.length} au total</span></div>
                ${recentCourage.map(c => `
                    <div class="cd-courage-item">
                        <span>✓ ${esc(c.text)}</span>
                        <span style="color:#34d399; font-weight:700; white-space:nowrap;">Tranché (J+${Number(c.daysAvoided) || 0})</span>
                    </div>
                `).join('')}
            </div>
        ` : '';

        const slotsHtml = slots.length === 0
            ? `<div class="cd-avoid-empty">Aucun créneau dans l’Agenda pour ce jour. Planifie tes blocs dans <strong>01 | Agenda</strong>, ils apparaîtront ici automatiquement.</div>`
            : slots.map(s => `
                <div class="cd-slot-row ${s.done ? 'is-done' : ''} ${target.key === s.key ? 'is-selected' : ''}" data-cd-act="select-slot" data-key="${esc(s.key)}">
                    <button type="button" class="cd-slot-chk ${s.done ? 'is-done' : ''}" data-cd-act="toggle-slot" data-idx="${s.idx}" title="Cocher / Décocher dans l'Agenda">${s.done ? '✓' : ''}</button>
                    <span class="cd-slot-time">${esc(s.time)}</span>
                    <span class="cd-slot-title">${esc(s.title)}</span>
                </div>
            `).join('');

        const unblockerHtml = runtime.unblockerOpen ? `
            <div class="cd-unblocker-box">
                <div class="cd-field-lbl" style="color:#fcd34d;">
                    <span>⚡ DÉBLOQUEUR D’HÉSITATION (30 SECONDES)</span>
                    <button type="button" class="cd-mini-del" data-cd-act="close-unblock" style="color:#fcd34d;">✕</button>
                </div>
                <div class="cd-unblock-reasons">
                    ${Object.keys(UNBLOCK_REASONS).map(rk => `
                        <button type="button" class="cd-reason-chip ${runtime.unblockReason === rk ? 'is-active' : ''}" data-cd-act="pick-reason" data-reason="${rk}">
                            ${esc(UNBLOCK_REASONS[rk].label)}
                        </button>
                    `).join('')}
                </div>
                <div class="cd-unblock-advice">${esc(UNBLOCK_REASONS[runtime.unblockReason].advice)}</div>
                <div style="display:flex; gap:6px;">
                    <input type="text" class="cd-input" id="cdMicroStepInput" data-cd-field="microStep" value="${esc(day.microStep || '')}" placeholder="1er geste ridicule de 2 min (ex: ouvrir le doc et écrire le titre)...">
                    <button type="button" class="cd-btn-primary" data-cd-act="launch-micro-sprint">Lancer 5 min →</button>
                </div>
            </div>
        ` : '';

        const rightBodyHtml = runtime.historyOpen ? `
            <div class="cd-field-lbl">
                <span>📜 Historique d’Ancrage & Gratitude</span>
                <button type="button" class="cd-btn-ghost" data-cd-act="toggle-history">← Retour au jour</button>
            </div>
            <div class="cd-history-list">
                ${collectHistoryEntries().map(h => `
                    <div class="cd-hist-card" data-cd-act="jump-date" data-iso="${esc(h.iso)}">
                        <span class="cd-hist-date">${esc(formatDateFr(h.iso))}</span>
                        <span class="cd-hist-preview">${esc(h.preview)}</span>
                    </div>
                `).join('') || `<div class="cd-avoid-empty">Aucune archive enregistrée pour le moment.</div>`}
            </div>
        ` : `
            <div class="cd-grat-list">
                <div class="cd-field-lbl"><span>Gratitude & Ce que j’honore aujourd’hui</span><span>🔥 ${streak} j</span></div>
                <div class="cd-grat-row">
                    <span class="cd-grat-num">01</span>
                    <input type="text" class="cd-input" data-cd-field="g1" value="${esc(day.g1)}" placeholder="Reconnaissant aujourd’hui pour...">
                </div>
                <div class="cd-grat-row">
                    <span class="cd-grat-num">02</span>
                    <input type="text" class="cd-input" data-cd-field="g2" value="${esc(day.g2)}" placeholder="Une opportunité, personne ou victoire réelle...">
                </div>
                <div class="cd-grat-row">
                    <span class="cd-grat-num">03</span>
                    <input type="text" class="cd-input" data-cd-field="g3" value="${esc(day.g3)}" placeholder="Ce que j’ai déjà entre les mains...">
                </div>
            </div>

            <div class="cd-alchemy-grid">
                <div>
                    <div class="cd-field-lbl" style="margin-bottom:4px;"><span>Friction observée (ce qui m’a freiné)</span></div>
                    <textarea class="cd-textarea" rows="2" data-cd-field="friction" placeholder="Où ai-je perdu de l’énergie, hésité ou dévié aujourd’hui ?">${esc(day.friction)}</textarea>
                </div>
                <div>
                    <div class="cd-field-lbl" style="margin-bottom:4px;"><span>Loi d’Ajustement (+1 % mieux demain)</span></div>
                    <textarea class="cd-textarea" rows="2" data-cd-field="doBetter" placeholder="La correction précise que j’applique dès demain...">${esc(day.doBetter)}</textarea>
                </div>
                <div>
                    <div class="cd-field-lbl" style="margin-bottom:4px;"><span>Preuve d’Identité (Nouvelle Version)</span></div>
                    <input type="text" class="cd-input" data-cd-field="identityProof" value="${esc(day.identityProof)}" placeholder="Aujourd’hui j’ai agi à mon vrai niveau quand j’ai...">
                </div>
            </div>

            <div class="cd-sync-foot">
                <span>✓ Sauvegarde & synchro auto</span>
                <span>${dateIso === realToday ? 'Aujourd’hui' : esc(dateIso)}</span>
            </div>
        `;

        host.innerHTML = `
            <div class="cd-topbar">
                <div class="cd-tb-left">
                    <span class="cd-brand-pill"><span class="cd-brand-dot"></span>Direction du Jour</span>
                    <div class="cd-date-nav">
                        <button type="button" class="cd-nav-btn" data-cd-act="prev-day" title="Jour précédent">◀</button>
                        <span class="cd-date-label">${esc(formatDateFr(dateIso))}</span>
                        <button type="button" class="cd-nav-btn" data-cd-act="next-day" title="Jour suivant">▶</button>
                        ${dateIso !== realToday ? `<button type="button" class="cd-nav-btn is-today" data-cd-act="go-today">Aujourd’hui</button>` : ''}
                    </div>
                </div>

                <div class="cd-tb-center">
                    <div class="cd-truth-meter" title="Calculé en direct : Levier du jour + Créneaux Agenda accomplis + Ancrage & Alchimie">
                        <span class="cd-truth-lbl">Alignement</span>
                        <div class="cd-truth-track"><div class="cd-truth-fill" id="cdTruthFill" style="width:${score}%"></div></div>
                        <span class="cd-truth-pct" id="cdTruthPct">${score}%</span>
                    </div>
                    <div class="cd-kpi-strip">
                        <span class="cd-kpi-chip">Agenda <strong>${doneSlots}/${slots.length}</strong></span>
                        <span class="cd-kpi-chip">Résistance <strong>🛡️ ${Number(day.distractionsResisted) || 0}</strong></span>
                        <span class="cd-kpi-chip">Focus <strong>${Number(day.focusMinutesLogged) || 0}m</strong></span>
                    </div>
                </div>

                <div class="cd-tb-right">
                    ${Object.keys(MENTAL_STATES).map(sk => `
                        <button type="button" class="cd-state-pill ${stateKey === sk ? 'is-active' : ''}" data-cd-act="set-state" data-state="${sk}">
                            ${esc(MENTAL_STATES[sk].label)}
                        </button>
                    `).join('')}
                </div>
            </div>

            <div class="cd-state-directive">
                <span><strong>Protocole actif :</strong> ${esc(stateObj.directive)}</span>
                <button type="button" class="cd-state-action-link" data-cd-act="state-cta" data-cta="${esc(stateObj.action)}">${esc(stateObj.cta)} →</button>
            </div>

            <div class="cd-grid">
                <!-- COLONNE 1 : LE SEUL LEVIER + MUR D'ÉVITEMENT -->
                <div class="cd-col">
                    <div class="cd-card">
                        <div class="cd-card-head">
                            <div class="cd-card-title-wrap">
                                <span class="cd-step-tag">01</span>
                                <h3 class="cd-card-title">Le Seul Levier du Jour</h3>
                            </div>
                            <span class="cd-badge ${day.oneThingDone ? 'is-ok' : ''}">${day.oneThingDone ? 'ACCOMPLI ✓' : 'CAP PRIORITAIRE'}</span>
                        </div>
                        <div class="cd-lever-box">
                            <div class="cd-field-lbl">
                                <span>L’unique action qui rend la journée gagnée</span>
                                ${day.oneThing ? `<button type="button" class="cd-mini-btn is-focus" data-cd-act="focus-onething">🎯 Focus</button>` : ''}
                            </div>
                            <div class="cd-lever-row">
                                <button type="button" class="cd-lever-check ${day.oneThingDone ? 'is-done' : ''}" data-cd-act="toggle-onething" title="Marquer le levier majeur comme accompli">${day.oneThingDone ? '✓' : '○'}</button>
                                <input type="text" class="cd-input ${day.oneThingDone ? 'is-done-text' : ''}" data-cd-field="oneThing" value="${esc(day.oneThing)}" placeholder="Ex: Boucler et publier la nouvelle offre...">
                            </div>
                            <div class="cd-field-lbl" style="margin-top:2px;"><span>Anti-Sabotage · Ce que je refuse aujourd’hui</span></div>
                            <input type="text" class="cd-input" data-cd-field="refuseToday" value="${esc(day.refuseToday)}" placeholder="Ex: Aucun scroll avant 14h / Zéro dispersion sur des détails...">
                        </div>
                    </div>

                    <div class="cd-card is-flex">
                        <div class="cd-card-head">
                            <div class="cd-card-title-wrap">
                                <span class="cd-step-tag">02</span>
                                <h3 class="cd-card-title">Mur d’Évitement</h3>
                            </div>
                            <span class="cd-badge ${st.avoidanceWall.length > 0 ? 'is-warn' : 'is-ok'}">${st.avoidanceWall.length} à trancher</span>
                        </div>
                        <form class="cd-avoid-form" id="cdAvoidForm">
                            <input type="text" class="cd-input" id="cdAvoidInput" placeholder="Décision ou action inconfortable repoussée..." maxlength="160" autocomplete="off">
                            <button type="submit" class="cd-btn-primary">+ Cibler</button>
                        </form>
                        <div class="cd-avoid-list">
                            ${avoidanceHtml}
                        </div>
                        ${courageHtml}
                    </div>
                </div>

                <!-- COLONNE 2 : CHAMBRE DE VERROUILLAGE LIVE (AGENDA) -->
                <div class="cd-col">
                    <div class="cd-card is-flex">
                        <div class="cd-card-head">
                            <div class="cd-card-title-wrap">
                                <span class="cd-step-tag">03</span>
                                <h3 class="cd-card-title">Chambre de Verrouillage</h3>
                            </div>
                            <button type="button" class="cd-btn-ghost" data-cd-act="goto-agenda">Agenda ↗</button>
                        </div>

                        <div class="cd-focus-stage ${runtime.running ? 'is-running' : ''}">
                            <div class="cd-focus-target-pill">
                                <span class="cd-focus-target-name" title="${esc(target.label)}">🎯 ${esc(target.label)}</span>
                                <span class="cd-focus-target-time">${esc(target.time)}</span>
                            </div>

                            <div class="cd-timer-display" id="cdTimerClock">${formatClock(runtime.remainingSeconds)}</div>
                            <div class="cd-timer-bar"><div class="cd-timer-bar-fill" id="cdTimerBarFill" style="width:${pctTimer.toFixed(1)}%"></div></div>

                            <div class="cd-presets-row">
                                ${[5, 15, 25, 45, 60, 90].map(m => `
                                    <button type="button" class="cd-preset-btn ${runtime.presetMinutes === m ? 'is-active' : ''}" data-cd-act="preset" data-mins="${m}">${m}m</button>
                                `).join('')}
                            </div>

                            <div class="cd-focus-controls">
                                <button type="button" class="cd-btn-primary" data-cd-act="toggle-timer">
                                    ${runtime.running ? '⏸ Mettre en pause' : '▶ Verrouiller le Focus'}
                                </button>
                                <button type="button" class="cd-btn-ghost" style="height:32px;" data-cd-act="reset-timer" title="Réinitialiser le minuteur">↺</button>
                            </div>

                            <div class="cd-resist-row">
                                <button type="button" class="cd-resist-btn" data-cd-act="resist-distraction" title="Clique chaque fois que tu repousses une envie de distraction">
                                    🛡️ +1 Distraction repoussée (${Number(day.distractionsResisted) || 0})
                                </button>
                                <button type="button" class="cd-unblock-btn" data-cd-act="toggle-unblock">
                                    ⚡ Je bloque
                                </button>
                            </div>
                        </div>

                        ${unblockerHtml}

                        <div class="cd-field-lbl" style="margin-top:2px;">
                            <span>Créneaux de l’Agenda (${doneSlots}/${slots.length} exécutés)</span>
                            <span>Clic = Verrouiller</span>
                        </div>
                        <div class="cd-agenda-feed">
                            ${slotsHtml}
                        </div>
                    </div>
                </div>

                <!-- COLONNE 3 : GRATITUDE & ALCHIMIE DU JOUR -->
                <div class="cd-col">
                    <div class="cd-card is-flex">
                        <div class="cd-card-head">
                            <div class="cd-card-title-wrap">
                                <span class="cd-step-tag">04</span>
                                <h3 class="cd-card-title">Gratitude & Alchimie</h3>
                            </div>
                            <button type="button" class="cd-btn-ghost" data-cd-act="toggle-history">
                                ${runtime.historyOpen ? '← Jour actif' : '📜 Historique'}
                            </button>
                        </div>
                        ${rightBodyHtml}
                    </div>
                </div>
            </div>
        `;
    }

    function bindDelegatedEvents() {
        const host = document.getElementById('cockpitDirectionRoot');
        if (!host || host.dataset.cdBound === '1') return;
        host.dataset.cdBound = '1';

        host.addEventListener('input', (ev) => {
            const el = ev.target;
            if (!el || !el.dataset || !el.dataset.cdField) return;
            const field = el.dataset.cdField;
            const dateIso = getActiveDate();
            const day = ensureDayEntry(dateIso);
            day[field] = el.value;

            if (field === 'g1' || field === 'g2' || field === 'g3' || field === 'doBetter' || field === 'friction' || field === 'identityProof') {
                syncToGratitudeStore(dateIso, { [field]: el.value });
            }
            persistQuietly();
            updateTopTelemetryLive();
        });

        host.addEventListener('submit', (ev) => {
            if (ev.target && ev.target.id === 'cdAvoidForm') {
                ev.preventDefault();
                const inp = document.getElementById('cdAvoidInput');
                const txt = inp ? inp.value.trim() : '';
                if (!txt) return;
                const st = ensureCockpitStore();
                st.avoidanceWall.unshift({
                    id: 'av_' + Date.now() + '_' + Math.floor(Math.random() * 999),
                    text: txt,
                    createdDate: getRealTodayIso()
                });
                persistQuietly();
                render();
            }
        });

        host.addEventListener('click', (ev) => {
            const btn = ev.target.closest('[data-cd-act]');
            if (!btn) return;
            const act = btn.getAttribute('data-cd-act');
            const dateIso = getActiveDate();
            const day = ensureDayEntry(dateIso);
            const st = ensureCockpitStore();

            if (act === 'prev-day') {
                runtime.selectedDate = shiftIso(dateIso, -1);
                render();
            } else if (act === 'next-day') {
                runtime.selectedDate = shiftIso(dateIso, 1);
                render();
            } else if (act === 'go-today') {
                runtime.selectedDate = getRealTodayIso();
                render();
            } else if (act === 'set-state') {
                day.mentalState = btn.getAttribute('data-state') || 'aligned';
                persistQuietly();
                render();
            } else if (act === 'state-cta') {
                const cta = btn.getAttribute('data-cta');
                if (cta === 'unblock') {
                    runtime.unblockerOpen = true;
                    render();
                } else if (cta === 'preset15') {
                    setPreset(15);
                    toggleTimer();
                } else if (cta === 'preset25') {
                    setPreset(25);
                    toggleTimer();
                } else if (cta === 'preset45') {
                    setPreset(45);
                    toggleTimer();
                }
            } else if (act === 'toggle-onething') {
                day.oneThingDone = !day.oneThingDone;
                persistQuietly();
                render();
            } else if (act === 'focus-onething') {
                runtime.selectedTargetKey = 'oneThing';
                render();
            } else if (act === 'resolve-avoid') {
                const id = btn.getAttribute('data-id');
                const idx = st.avoidanceWall.findIndex(a => String(a.id) === String(id));
                if (idx !== -1) {
                    const item = st.avoidanceWall.splice(idx, 1)[0];
                    const daysAvoided = daysBetweenIso(item.createdDate || getRealTodayIso(), getRealTodayIso());
                    st.courageProofs.unshift({
                        id: item.id,
                        text: item.text,
                        resolvedDate: getRealTodayIso(),
                        daysAvoided: daysAvoided
                    });
                    persistQuietly();
                    if (typeof global.showToast === 'function') {
                        global.showToast('⚡ Décision tranchée — ajoutée à tes Preuves de Courage !', 'success');
                    }
                    render();
                }
            } else if (act === 'focus-avoid') {
                const id = btn.getAttribute('data-id');
                runtime.selectedTargetKey = 'avoid_' + id;
                render();
            } else if (act === 'del-avoid') {
                const id = btn.getAttribute('data-id');
                st.avoidanceWall = st.avoidanceWall.filter(a => String(a.id) !== String(id));
                persistQuietly();
                render();
            } else if (act === 'goto-agenda') {
                if (typeof global.switchTab === 'function') global.switchTab('tab-agenda');
            } else if (act === 'preset') {
                const mins = Number(btn.getAttribute('data-mins')) || 25;
                setPreset(mins);
            } else if (act === 'toggle-timer') {
                toggleTimer();
            } else if (act === 'reset-timer') {
                resetTimer();
            } else if (act === 'resist-distraction') {
                day.distractionsResisted = (Number(day.distractionsResisted) || 0) + 1;
                persistQuietly();
                render();
            } else if (act === 'toggle-unblock') {
                runtime.unblockerOpen = !runtime.unblockerOpen;
                render();
            } else if (act === 'close-unblock') {
                runtime.unblockerOpen = false;
                render();
            } else if (act === 'pick-reason') {
                runtime.unblockReason = btn.getAttribute('data-reason') || 'unclear';
                render();
            } else if (act === 'launch-micro-sprint') {
                const inp = document.getElementById('cdMicroStepInput');
                if (inp && inp.value.trim()) {
                    day.microStep = inp.value.trim();
                    persistQuietly();
                }
                runtime.unblockerOpen = false;
                setPreset(5);
                toggleTimer();
            } else if (act === 'toggle-slot') {
                ev.stopPropagation();
                const idx = Number(btn.getAttribute('data-idx'));
                if (!Number.isNaN(idx)) toggleAgendaSlotDone(dateIso, idx);
            } else if (act === 'select-slot') {
                runtime.selectedTargetKey = btn.getAttribute('data-key');
                render();
            } else if (act === 'toggle-history') {
                runtime.historyOpen = !runtime.historyOpen;
                render();
            } else if (act === 'jump-date') {
                const iso = btn.getAttribute('data-iso');
                if (iso) {
                    runtime.selectedDate = iso;
                    runtime.historyOpen = false;
                    render();
                }
            }
        });
    }

    function mountAndRender() {
        bindDelegatedEvents();
        render();
    }

    global.CockpitDirection = {
        render: mountAndRender
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountAndRender, { once: true });
    } else {
        setTimeout(mountAndRender, 0);
    }
})(typeof window !== 'undefined' ? window : this);
