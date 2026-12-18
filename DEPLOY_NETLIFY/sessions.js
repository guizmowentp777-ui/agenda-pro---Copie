/* ==========================================================================
   MY REALITY · MODULE SUIVI DES SÉANCES (PLEIN ÉCRAN · 5 PASTILLES PRIORITÉ)
   · Ajout instantané via "+ New" · 5 Pastilles de couleurs d'intensité/priorité
   · Carnet d'exercices intégré (Séries × Reps × Charge kg) · Chrono repos live
   · Synchronisation Agenda & Bilan sportif Notes · Export CSV
   ========================================================================== */
(function () {
    'use strict';

    const STORAGE_KEY = 'my_reality_sessions_v1';

    const PRIORITIES = [
        { level: 1, label: 'Intense',   full: 'P1 · Intense / Force Max',    color: '#ef4444', soft: 'rgba(239, 68, 68, 0.15)' },
        { level: 2, label: 'Muscu',     full: 'P2 · Hypertrophie / Volume',  color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.15)' },
        { level: 3, label: 'Cardio',    full: 'P3 · Cardio / Endurance',     color: '#3b82f6', soft: 'rgba(59, 130, 246, 0.15)' },
        { level: 4, label: 'Mobilité',  full: 'P4 · Mobilité / Récupération',color: '#10b981', soft: 'rgba(16, 185, 129, 0.15)' },
        { level: 5, label: 'Mental',    full: 'P5 · Mental / Souffle / Tech',color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.15)' }
    ];

    const CATEGORIES = [
        'Push',
        'Pull',
        'Jambes',
        'Full Body',
        'Cardio',
        'Boxe / Combat',
        'Mobilité',
        'Mental / Souffle',
        'Autre'
    ];

    const MONTHS_FR = [
        'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
        'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
    ];
    const MONTHS_SHORT = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];

    let state = null;
    let expandedId = null;

    // Chrono de repos intégré
    let timerPreset = 90;
    let timerSec = 90;
    let timerRunning = false;
    let timerInterval = null;

    function todayIso() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function currentMonthKey() {
        return todayIso().slice(0, 7);
    }

    function getPrio(level) {
        const n = Number(level);
        return PRIORITIES.find(p => p.level === n) || PRIORITIES[1];
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtDur(min) {
        const m = Math.max(0, Math.round(Number(min) || 0));
        if (m < 60) return `${m} min`;
        const h = Math.floor(m / 60);
        const r = m % 60;
        return r ? `${h}h ${String(r).padStart(2, '0')}m` : `${h}h 00`;
    }

    function fmtClock(sec) {
        const s = Math.max(0, Math.round(Number(sec) || 0));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function toast(msg, type) {
        if (typeof window.showToast === 'function') window.showToast(msg, type || 'success');
    }

    function buildStarterItems(monthKey) {
        return [
            {
                id: 'ses_1', date: `${monthKey}-02`, title: 'Jambes & Force Athlétique', category: 'Jambes',
                duration: 65, priority: 1, done: true, note: 'Belle progression au squat, bonne énergie.',
                exercises: [
                    { name: 'Squat Barre', sets: '4', reps: '6', weight: '100 kg' },
                    { name: 'Soulevé de terre Roumain', sets: '4', reps: '8', weight: '80 kg' },
                    { name: 'Fentes Bulgares', sets: '3', reps: '10', weight: '20 kg' }
                ]
            },
            {
                id: 'ses_2', date: `${monthKey}-04`, title: 'Push · Pecs / Épaules / Triceps', category: 'Push',
                duration: 60, priority: 2, done: true, note: 'Congestion propre, repos 90s respectés.',
                exercises: [
                    { name: 'Développé Incliné Haltères', sets: '4', reps: '10', weight: '32 kg' },
                    { name: 'Dips Lestés', sets: '4', reps: '8', weight: '15 kg' },
                    { name: 'Élévations Latérales', sets: '4', reps: '15', weight: '12 kg' }
                ]
            },
            {
                id: 'ses_3', date: `${monthKey}-06`, title: 'Course Zone 2 · 8 km', category: 'Cardio',
                duration: 48, priority: 3, done: true, note: 'Rythme fluide, FC moyenne 142 bpm.',
                exercises: [
                    { name: 'Footing continu Zone 2', sets: '1', reps: '8 km', weight: '5:55/km' }
                ]
            },
            {
                id: 'ses_4', date: `${monthKey}-07`, title: 'Mobilité Hanches & Récupération', category: 'Mobilité',
                duration: 30, priority: 4, done: true, note: 'Ouverture hanches + colonne thoracique.',
                exercises: [
                    { name: 'Routine Mobilité Complète', sets: '1', reps: '30 min', weight: 'Poids corps' }
                ]
            },
            {
                id: 'ses_5', date: `${monthKey}-08`, title: 'Pull · Dos / Arrière Épaules / Biceps', category: 'Pull',
                duration: 60, priority: 2, done: false, note: 'Objectif : 4×8 tractions propres.',
                exercises: [
                    { name: 'Tractions Pronation', sets: '4', reps: '8', weight: '10 kg' },
                    { name: 'Rowing Barre', sets: '4', reps: '10', weight: '70 kg' },
                    { name: 'Curl Incliné', sets: '3', reps: '12', weight: '14 kg' }
                ]
            },
            {
                id: 'ses_6', date: `${monthKey}-09`, title: 'Respiration Cohérence & Bain Froid', category: 'Mental / Souffle',
                duration: 25, priority: 5, done: false, note: 'Calibrage mental avant journée clé.',
                exercises: [
                    { name: 'Respiration 3 cycles', sets: '3', reps: '30', weight: 'Focus' }
                ]
            }
        ];
    }

    function ensureState() {
        if (state) return state;
        const curM = currentMonthKey();
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    state = {
                        activeMonth: parsed.activeMonth || curM,
                        allMonths: !!parsed.allMonths,
                        monthlyGoal: Number(parsed.monthlyGoal) > 0 ? Number(parsed.monthlyGoal) : 16,
                        priorityFilter: Number(parsed.priorityFilter) || 0,
                        statusFilter: parsed.statusFilter || 'all', // all | done | todo
                        sortBy: parsed.sortBy || 'date', // date | priority | duration
                        search: '',
                        items: Array.isArray(parsed.items) ? parsed.items : buildStarterItems(curM)
                    };
                    return state;
                }
            }
        } catch (e) {}

        state = {
            activeMonth: curM,
            allMonths: false,
            monthlyGoal: 16,
            priorityFilter: 0,
            statusFilter: 'all',
            sortBy: 'date',
            search: '',
            items: buildStarterItems(curM)
        };
        saveState();
        return state;
    }

    function saveState() {
        if (!state) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                activeMonth: state.activeMonth,
                allMonths: state.allMonths,
                monthlyGoal: state.monthlyGoal,
                priorityFilter: state.priorityFilter,
                statusFilter: state.statusFilter,
                sortBy: state.sortBy,
                items: state.items
            }));
        } catch (e) {}
    }

    function shiftMonth(monthKey, delta) {
        const parts = String(monthKey || currentMonthKey()).split('-');
        const y = parseInt(parts[0], 10) || new Date().getFullYear();
        const m = (parseInt(parts[1], 10) || 1) - 1;
        const d = new Date(y, m + delta, 1);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    }

    function getScopedItems() {
        ensureState();
        return state.items.filter(it => state.allMonths || String(it.date || '').slice(0, 7) === state.activeMonth);
    }

    function getFilteredSortedItems() {
        const scoped = getScopedItems();
        const q = (state.search || '').trim().toLowerCase();
        const list = scoped.filter(it => {
            if (state.priorityFilter && (Number(it.priority) || 2) !== state.priorityFilter) return false;
            if (state.statusFilter === 'done' && !it.done) return false;
            if (state.statusFilter === 'todo' && it.done) return false;
            if (q) {
                const exTxt = (it.exercises || []).map(e => e.name || '').join(' ');
                const hay = `${it.title || ''} ${it.category || ''} ${it.note || ''} ${exTxt}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        list.sort((a, b) => {
            if (state.sortBy === 'priority') {
                const pa = Number(a.priority) || 2;
                const pb = Number(b.priority) || 2;
                if (pa !== pb) return pa - pb;
                return String(b.date || '').localeCompare(String(a.date || ''));
            }
            if (state.sortBy === 'duration') {
                return (Number(b.duration) || 0) - (Number(a.duration) || 0);
            }
            return String(b.date || '').localeCompare(String(a.date || ''));
        });
        return list;
    }

    function buildActivityChartSvg(scopedItems) {
        const [yStr, mStr] = state.activeMonth.split('-');
        const year = parseInt(yStr, 10) || 2026;
        const month = parseInt(mStr, 10) || 1;
        const daysInMonth = new Date(year, month, 0).getDate();
        const buckets = new Array(daysInMonth).fill(null).map(() => ({ mins: 0, color: '#3b82f6' }));

        scopedItems.forEach(it => {
            const dPart = parseInt(String(it.date || '').slice(8, 10), 10);
            if (dPart >= 1 && dPart <= daysInMonth) {
                buckets[dPart - 1].mins += Number(it.duration) || 30;
                buckets[dPart - 1].color = getPrio(it.priority).color;
            }
        });

        const maxVal = Math.max(60, ...buckets.map(b => b.mins));
        const w = 320;
        const h = 96;
        const padL = 8;
        const padR = 8;
        const padT = 10;
        const padB = 20;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const step = plotW / daysInMonth;
        const barW = Math.max(4, step - 2.4);

        const bars = buckets.map((b, idx) => {
            const bh = b.mins > 0 ? Math.max(6, Math.round((b.mins / maxVal) * plotH)) : 2;
            const x = (padL + idx * step + (step - barW) / 2).toFixed(1);
            const y = (padT + plotH - bh).toFixed(1);
            const fill = b.mins > 0 ? b.color : 'rgba(148,163,184,0.14)';
            return `<rect x="${x}" y="${y}" width="${barW.toFixed(1)}" height="${bh}" rx="2" fill="${fill}"><title>Jour ${idx + 1} : ${b.mins} min</title></rect>`;
        }).join('');

        return `
            <svg class="ses-chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Activité sportive par jour">
                <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.2)" stroke-width="1"/>
                ${bars}
                <text x="${padL}" y="${h - 4}" fill="#64748b" font-size="9" font-family="sans-serif">01</text>
                <text x="${(w / 2).toFixed(0)}" y="${h - 4}" text-anchor="middle" fill="#64748b" font-size="9" font-family="sans-serif">15</text>
                <text x="${w - padR}" y="${h - 4}" text-anchor="end" fill="#64748b" font-size="9" font-family="sans-serif">${daysInMonth}</text>
            </svg>
        `;
    }

    function stopTimer() {
        timerRunning = false;
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function render(focusId) {
        ensureState();
        const mount = document.getElementById('sessionsMount');
        if (!mount) return;

        const [yStr, mStr] = state.activeMonth.split('-');
        const mIdx = Math.max(0, Math.min(11, (parseInt(mStr, 10) || 1) - 1));
        const monthFullLabel = `${MONTHS_FR[mIdx]} ${yStr}`;

        const scoped = getScopedItems();
        const visible = getFilteredSortedItems();

        const doneItems = scoped.filter(x => x.done);
        const goal = Math.max(1, Number(state.monthlyGoal) || 16);
        const goalPct = Math.min(100, Math.round((doneItems.length / goal) * 100));
        const goalColor = goalPct >= 80 ? '#10b981' : (goalPct >= 40 ? '#3b82f6' : '#f59e0b');

        const totalMins = doneItems.reduce((s, x) => s + (Number(x.duration) || 0), 0);
        const avgMins = doneItems.length ? Math.round(totalMins / doneItems.length) : 0;

        const intenseCount = scoped.filter(x => (Number(x.priority) || 2) <= 2).length;
        const totalExos = scoped.reduce((s, x) => s + ((x.exercises || []).length), 0);
        const plannedLeft = scoped.length - doneItems.length;

        const prioStats = PRIORITIES.map(p => {
            const sub = scoped.filter(it => (Number(it.priority) || 2) === p.level);
            const mins = sub.reduce((acc, it) => acc + (Number(it.duration) || 0), 0);
            const pct = scoped.length > 0 ? Math.round((sub.length / scoped.length) * 100) : 0;
            return { ...p, count: sub.length, mins, pct };
        });

        const meterSegsHtml = prioStats
            .filter(p => p.count > 0)
            .map(p => `<div class="ses-meter-seg" style="width:${Math.min(100, (p.count / goal) * 100).toFixed(2)}%; background:${p.color};" title="${p.label} : ${p.count} séance(s)"></div>`)
            .join('');

        const prioPillsHtml = `
            <button type="button" class="ses-prio-pill ${state.priorityFilter === 0 ? 'is-active' : ''}" onclick="MyRealitySessions.setPriorityFilter(0)">
                <span>Tous</span>
                <span class="ses-prio-cnt">${scoped.length}</span>
            </button>
            ${prioStats.map(p => `
                <button type="button" class="ses-prio-pill ${state.priorityFilter === p.level ? 'is-active' : ''}" style="--p-color:${p.color}; --p-soft:${p.soft};" onclick="MyRealitySessions.setPriorityFilter(${p.level})" title="${p.full}">
                    <span class="ses-prio-dot" style="background:${p.color};"></span>
                    <span>${p.label}</span>
                    <span class="ses-prio-cnt">${p.count}</span>
                </button>
            `).join('')}
        `;

        const rowsHtml = visible.length === 0 ? `
            <div class="ses-empty">
                <span>Aucune séance trouvée pour ce filtre.</span>
                <button type="button" class="ses-btn-new" onclick="MyRealitySessions.addNew()">+ New</button>
            </div>
        ` : visible.map(it => {
            const meta = getPrio(it.priority);
            const isOpen = expandedId === it.id;
            const exos = Array.isArray(it.exercises) ? it.exercises : [];

            const dotsHtml = PRIORITIES.map(p => `
                <button type="button"
                    class="ses-dot-btn ${(Number(it.priority) || 2) === p.level ? 'is-selected' : ''}"
                    style="--dot-color:${p.color};"
                    title="${p.full}"
                    aria-label="${p.full}"
                    onclick="MyRealitySessions.setItemPriority('${esc(it.id)}', ${p.level})"></button>
            `).join('');

            const catOpts = CATEGORIES.map(c => `<option value="${esc(c)}" ${it.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('');

            const drawerHtml = isOpen ? `
                <div class="ses-exos-drawer">
                    <div class="ses-exos-head">
                        <span class="ses-exos-title">Carnet d’exercices · Séries × Reps × Charge</span>
                        <div class="ses-exos-btns">
                            <button type="button" class="ses-mini-btn" onclick="MyRealitySessions.addExercise('${esc(it.id)}')">+ Exo</button>
                            <button type="button" class="ses-mini-btn" onclick="MyRealitySessions.sendToAgenda('${esc(it.id)}')">📅 Agenda</button>
                        </div>
                    </div>
                    ${exos.map((ex, ei) => `
                        <div class="ses-exo-row">
                            <input type="text" class="ses-exo-input" value="${esc(ex.name || '')}" placeholder="Nom de l'exercice…"
                                oninput="MyRealitySessions.updateExercise('${esc(it.id)}', ${ei}, 'name', this.value)">
                            <input type="text" class="ses-exo-input" value="${esc(ex.sets || '')}" placeholder="Séries"
                                oninput="MyRealitySessions.updateExercise('${esc(it.id)}', ${ei}, 'sets', this.value)">
                            <input type="text" class="ses-exo-input" value="${esc(ex.reps || '')}" placeholder="Reps"
                                oninput="MyRealitySessions.updateExercise('${esc(it.id)}', ${ei}, 'reps', this.value)">
                            <input type="text" class="ses-exo-input" value="${esc(ex.weight || '')}" placeholder="Charge"
                                oninput="MyRealitySessions.updateExercise('${esc(it.id)}', ${ei}, 'weight', this.value)">
                            <button type="button" class="ses-del-btn" onclick="MyRealitySessions.removeExercise('${esc(it.id)}', ${ei})" title="Supprimer l'exercice">✕</button>
                        </div>
                    `).join('')}
                    <input type="text" class="ses-note-input" value="${esc(it.note || '')}" placeholder="Note / ressenti / PR du jour…"
                        oninput="MyRealitySessions.updateFieldSilent('${esc(it.id)}', 'note', this.value)">
                </div>
            ` : '';

            return `
                <div class="ses-card-item ${it.done ? 'is-done' : ''}" data-ses-id="${esc(it.id)}" style="--prio-color:${meta.color}; --prio-soft:${meta.soft};">
                    <span class="ses-row-rail" style="background:${meta.color};"></span>
                    <div class="ses-row">
                        <button type="button" class="ses-check-btn ${it.done ? 'is-checked' : ''}" onclick="MyRealitySessions.toggleDone('${esc(it.id)}')" title="${it.done ? 'Séance terminée' : 'Marquer comme terminée'}">✓</button>
                        <span class="ses-p-tag" style="border-color:${meta.color}; color:${meta.color};" title="${meta.full}">P${meta.level}</span>
                        <input type="date" class="ses-date-input" value="${esc(it.date || todayIso())}" onchange="MyRealitySessions.updateField('${esc(it.id)}', 'date', this.value)">
                        <input type="text" class="ses-row-title" value="${esc(it.title || '')}"
                            placeholder="Nom de la séance (ex : Push, Jambes, Course 10 km)…"
                            oninput="MyRealitySessions.updateFieldSilent('${esc(it.id)}', 'title', this.value)"
                            onkeydown="if(event.key==='Enter'){ event.preventDefault(); MyRealitySessions.addNew(); }">
                        <select class="ses-cat-select" onchange="MyRealitySessions.updateField('${esc(it.id)}', 'category', this.value)">${catOpts}</select>
                        <div class="ses-dur-wrap">
                            <input type="number" min="0" step="5" class="ses-dur-input" value="${Number(it.duration || 0)}"
                                onchange="MyRealitySessions.updateDuration('${esc(it.id)}', this.value)">
                            <span class="ses-min-unit">min</span>
                        </div>
                        <div class="ses-dots" role="group" aria-label="Choisir la priorité intensité">${dotsHtml}</div>
                        <button type="button" class="ses-exo-toggle ${isOpen ? 'is-open' : ''}" onclick="MyRealitySessions.toggleExpand('${esc(it.id)}')" title="Ouvrir le carnet d'exercices">
                            ${exos.length} exo${exos.length > 1 ? 's' : ''} ${isOpen ? '▴' : '▾'}
                        </button>
                        <button type="button" class="ses-del-btn" onclick="MyRealitySessions.removeItem('${esc(it.id)}')" title="Supprimer cette séance" aria-label="Supprimer">✕</button>
                    </div>
                    ${drawerHtml}
                </div>
            `;
        }).join('');

        mount.innerHTML = `
            <div class="ses-shell">
                <div class="ses-top-rail" aria-hidden="true"></div>

                <!-- EN-TÊTE STATUAIRE -->
                <div class="ses-topbar">
                    <div class="ses-topbar-left">
                        <div class="ses-cal-badge" aria-hidden="true">
                            <span class="ses-cal-m">${state.allMonths ? 'TOUS' : MONTHS_SHORT[mIdx]}</span>
                            <span class="ses-cal-y">${yStr}</span>
                        </div>
                        <div class="ses-brand-wrap">
                            <span class="ses-kicker">ENTRAÎNEMENT &amp; PERFORMANCE · 5 PASTILLES INTENSITÉ</span>
                            <h2 class="ses-title">Suivi des Séances</h2>
                        </div>

                        <div class="ses-month-nav" role="group" aria-label="Navigation mensuelle">
                            <button type="button" class="ses-month-btn" onclick="MyRealitySessions.prevMonth()" title="Mois précédent">◀</button>
                            <span class="ses-month-label">${state.allMonths ? 'Tous les mois' : esc(monthFullLabel)}</span>
                            <button type="button" class="ses-month-btn" onclick="MyRealitySessions.nextMonth()" title="Mois suivant">▶</button>
                            <button type="button" class="ses-all-btn ${state.allMonths ? 'is-active' : ''}" onclick="MyRealitySessions.toggleAllMonths()">Tous</button>
                        </div>
                    </div>

                    <div class="ses-topbar-right">
                        <div class="ses-search-wrap">
                            <span class="ses-search-ico">🔍</span>
                            <input type="text" id="sesSearchInput" class="ses-search-input" value="${esc(state.search)}"
                                placeholder="Rechercher séance / exo…"
                                oninput="MyRealitySessions.setSearch(this.value)">
                        </div>
                        <button type="button" class="ses-tool-btn ${state.sortBy === 'priority' ? 'is-active' : ''}" onclick="MyRealitySessions.setSort('priority')" title="Trier par pastille d'intensité (P1 → P5)">⇅ Priorité</button>
                        <button type="button" class="ses-tool-btn ${state.sortBy === 'duration' ? 'is-active' : ''}" onclick="MyRealitySessions.setSort('duration')" title="Trier par durée">⇅ Durée</button>
                        <button type="button" class="ses-tool-btn ${state.sortBy === 'date' ? 'is-active' : ''}" onclick="MyRealitySessions.setSort('date')" title="Trier par date">⇅ Date</button>
                        <button type="button" class="ses-tool-btn" onclick="MyRealitySessions.exportCsv()" title="Exporter en CSV / Excel">↓ CSV</button>
                        <button type="button" class="ses-btn-new" onclick="MyRealitySessions.addNew()">+ New</button>
                    </div>
                </div>

                <!-- CORPS : 4 KPIS + WORKSPACE 2 COLONNES -->
                <div class="ses-body">
                    <div class="ses-kpi-grid">
                        <div class="ses-kpi-card" style="--kpi-accent:${goalColor}; --kpi-soft:rgba(16,185,129,0.16);">
                            <div class="ses-kpi-head">
                                <span class="ses-kpi-label">Séances Réalisées</span>
                                <span class="ses-kpi-pill">Obj. ${goal}/mois</span>
                            </div>
                            <div class="ses-kpi-val">${doneItems.length} / ${scoped.length}</div>
                            <div class="ses-kpi-bar"><div class="ses-kpi-bar-fill" style="width:${goalPct}%;"></div></div>
                        </div>

                        <div class="ses-kpi-card" style="--kpi-accent:#3b82f6; --kpi-soft:rgba(59,130,246,0.16);">
                            <div class="ses-kpi-head">
                                <span class="ses-kpi-label">Temps Cumulé</span>
                                <span class="ses-kpi-pill">Moy. ${avgMins} min</span>
                            </div>
                            <div class="ses-kpi-val">${fmtDur(totalMins)}</div>
                            <div class="ses-kpi-sub">
                                <span>Volume effectif terminé</span>
                                <span>${plannedLeft} à venir</span>
                            </div>
                        </div>

                        <div class="ses-kpi-card" style="--kpi-accent:#ef4444; --kpi-soft:rgba(239,68,68,0.16);">
                            <div class="ses-kpi-head">
                                <span class="ses-kpi-label">Haute Intensité</span>
                                <span class="ses-kpi-pill">P1 + P2</span>
                            </div>
                            <div class="ses-kpi-val">${intenseCount} séance${intenseCount > 1 ? 's' : ''}</div>
                            <div class="ses-kpi-sub">
                                <span>${totalExos} exercices tracés</span>
                                <span>Force &amp; Hypertrophie</span>
                            </div>
                        </div>

                        <div class="ses-kpi-card" style="--kpi-accent:#8b5cf6; --kpi-soft:rgba(139,92,246,0.16);">
                            <div class="ses-kpi-head">
                                <span class="ses-kpi-label">Objectif du Mois</span>
                                <span class="ses-kpi-pill">${goalPct} %</span>
                            </div>
                            <div class="ses-kpi-val">${Math.max(0, goal - doneItems.length)} restante${Math.max(0, goal - doneItems.length) > 1 ? 's' : ''}</div>
                            <div class="ses-kpi-sub">
                                <span>Discipline &amp; Régularité</span>
                                <span style="color:#c4b5fd;">Cap ${goal}</span>
                            </div>
                        </div>
                    </div>

                    <div class="ses-workspace">
                        <!-- COLONNE GAUCHE : JOURNAL INTERACTIF DES SÉANCES -->
                        <section class="ses-ledger-card">
                            <div class="ses-ledger-head">
                                <div class="ses-ledger-title-group">
                                    <span class="ses-step-badge">01</span>
                                    <h3 class="ses-section-title">Journal des Séances (${visible.length})</h3>
                                </div>
                                <div class="ses-type-tabs" role="tablist">
                                    <button type="button" class="ses-type-tab ${state.statusFilter === 'all' ? 'is-active' : ''}" onclick="MyRealitySessions.setStatusFilter('all')">Toutes</button>
                                    <button type="button" class="ses-type-tab ${state.statusFilter === 'done' ? 'is-active' : ''}" onclick="MyRealitySessions.setStatusFilter('done')">✓ Faites</button>
                                    <button type="button" class="ses-type-tab ${state.statusFilter === 'todo' ? 'is-active' : ''}" onclick="MyRealitySessions.setStatusFilter('todo')">À faire</button>
                                </div>
                            </div>

                            <div class="ses-prio-strip">${prioPillsHtml}</div>

                            <div class="ses-cols-bar" aria-hidden="true">
                                <span>OK</span>
                                <span>P</span>
                                <span>Date</span>
                                <span>Séance</span>
                                <span>Type</span>
                                <span>Durée</span>
                                <span style="text-align:center;">5 Intensités</span>
                                <span>Carnet</span>
                                <span></span>
                            </div>

                            <div class="ses-list" id="sesRowsContainer">${rowsHtml}</div>
                        </section>

                        <!-- COLONNE DROITE : OBJECTIF, CHRONO REPOS LIVE, 5 COULEURS & GRAPHE -->
                        <div class="ses-side-col">
                            <section class="ses-side-card">
                                <div class="ses-side-head">
                                    <h4 class="ses-side-title">Objectif Mensuel</h4>
                                    <span style="font-size:0.72rem; font-weight:800; color:${goalColor};">${goalPct} %</span>
                                </div>
                                <div class="ses-goal-row">
                                    <label for="sesGoalInput">Séances cibles / mois</label>
                                    <input type="number" id="sesGoalInput" class="ses-goal-input" min="1" max="60" value="${goal}"
                                        onchange="MyRealitySessions.setGoal(this.value)">
                                </div>
                                <div class="ses-meter-track">${meterSegsHtml}</div>
                            </section>

                            <section class="ses-side-card">
                                <div class="ses-side-head">
                                    <h4 class="ses-side-title">Chrono Repos Live</h4>
                                    <span style="font-size:0.68rem; color:#64748b;">Entre séries</span>
                                </div>
                                <div class="ses-timer-box">
                                    <span id="sesTimerClock" class="ses-timer-clock ${timerRunning ? 'is-running' : ''}">${fmtClock(timerSec)}</span>
                                    <div class="ses-timer-ctrl">
                                        <button type="button" class="ses-mini-btn" onclick="MyRealitySessions.toggleTimer()">${timerRunning ? '⏸ Pause' : '▶ Start'}</button>
                                        <button type="button" class="ses-mini-btn" onclick="MyRealitySessions.resetTimer()">↺</button>
                                    </div>
                                </div>
                                <div class="ses-timer-presets">
                                    ${[45, 60, 90, 120, 180].map(s => `
                                        <button type="button" class="ses-preset-btn ${timerPreset === s ? 'is-active' : ''}" onclick="MyRealitySessions.setTimerPreset(${s})">${s >= 60 ? (Math.floor(s / 60) + 'm' + (s % 60 ? s % 60 : '')) : (s + 's')}</button>
                                    `).join('')}
                                </div>
                            </section>

                            <section class="ses-side-card">
                                <div class="ses-side-head">
                                    <h4 class="ses-side-title">Répartition par 5 Couleurs</h4>
                                    <span style="font-size:0.68rem; color:#64748b;">Cliquer pour filtrer</span>
                                </div>
                                <div class="ses-bars-list">
                                    ${prioStats.map(p => `
                                        <div class="ses-bar-item" onclick="MyRealitySessions.setPriorityFilter(${p.level})">
                                            <div class="ses-bar-top">
                                                <span class="ses-bar-name"><span class="ses-prio-dot" style="background:${p.color};"></span>${p.label}</span>
                                                <span class="ses-bar-amt">${p.count} · ${p.mins}m</span>
                                            </div>
                                            <div class="ses-bar-track">
                                                <div class="ses-bar-fill" style="width:${p.pct}%; background:${p.color};"></div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </section>

                            <section class="ses-side-card">
                                <div class="ses-side-head">
                                    <h4 class="ses-side-title">Rythme du Mois (${MONTHS_SHORT[mIdx]})</h4>
                                    <span style="font-size:0.68rem; color:#64748b;">Minutes / jour</span>
                                </div>
                                ${buildActivityChartSvg(scoped)}
                                <div class="ses-side-actions">
                                    <button type="button" class="ses-side-btn" onclick="MyRealitySessions.exportToNotes()">📝 Enregistrer le bilan sportif dans Notes</button>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (focusId) {
            const targetRow = mount.querySelector(`.ses-card-item[data-ses-id="${focusId}"]`);
            if (targetRow) {
                targetRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                const inp = targetRow.querySelector('.ses-row-title');
                if (inp) inp.focus();
            }
        }
    }

    window.MyRealitySessions = {
        render: render,

        addNew: function () {
            ensureState();
            const prio = state.priorityFilter || 2;
            const today = todayIso();
            const dateInMonth = state.allMonths
                ? today
                : (today.startsWith(state.activeMonth) ? today : `${state.activeMonth}-01`);

            const defaultCat = { 1: 'Jambes', 2: 'Push', 3: 'Cardio', 4: 'Mobilité', 5: 'Mental / Souffle' };
            const newId = 'ses_' + Date.now() + '_' + Math.floor(Math.random() * 999);
            state.items.unshift({
                id: newId,
                date: dateInMonth,
                title: '',
                category: defaultCat[prio] || 'Full Body',
                duration: 60,
                priority: prio,
                done: false,
                note: '',
                exercises: [{ name: '', sets: '4', reps: '10', weight: '' }]
            });
            expandedId = newId;
            saveState();
            render(newId);
        },

        updateFieldSilent: function (id, field, val) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it[field] = val;
            saveState();
        },

        updateField: function (id, field, val) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it[field] = val;
            saveState();
            render();
        },

        updateDuration: function (id, val) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            const n = parseInt(val, 10);
            it.duration = isNaN(n) || n < 0 ? 0 : n;
            saveState();
            render();
        },

        setItemPriority: function (id, level) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it.priority = level;
            saveState();
            render();
        },

        toggleDone: function (id) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it.done = !it.done;
            saveState();
            render();
        },

        toggleExpand: function (id) {
            expandedId = (expandedId === id) ? null : id;
            render();
        },

        addExercise: function (id) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            if (!Array.isArray(it.exercises)) it.exercises = [];
            it.exercises.push({ name: '', sets: '4', reps: '10', weight: '' });
            expandedId = id;
            saveState();
            render();
        },

        updateExercise: function (id, idx, field, val) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it || !it.exercises || !it.exercises[idx]) return;
            it.exercises[idx][field] = val;
            saveState();
        },

        removeExercise: function (id, idx) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it || !it.exercises) return;
            it.exercises.splice(idx, 1);
            saveState();
            render();
        },

        removeItem: function (id) {
            ensureState();
            state.items = state.items.filter(x => x.id !== id);
            if (expandedId === id) expandedId = null;
            saveState();
            render();
        },

        setPriorityFilter: function (level) {
            ensureState();
            state.priorityFilter = (state.priorityFilter === level) ? 0 : level;
            saveState();
            render();
        },

        setStatusFilter: function (mode) {
            ensureState();
            state.statusFilter = mode;
            saveState();
            render();
        },

        setSort: function (mode) {
            ensureState();
            state.sortBy = mode;
            saveState();
            render();
            const names = { priority: 'intensité (P1 → P5)', duration: 'durée décroissante', date: 'date la plus récente' };
            toast(`⇅ Séances triées par ${names[mode] || mode}`, 'info');
        },

        setSearch: function (val) {
            ensureState();
            state.search = String(val || '');
            render();
            const inp = document.getElementById('sesSearchInput');
            if (inp) {
                inp.focus();
                inp.setSelectionRange(inp.value.length, inp.value.length);
            }
        },

        setGoal: function (val) {
            ensureState();
            const n = parseInt(val, 10);
            if (!isNaN(n) && n > 0) {
                state.monthlyGoal = n;
                saveState();
                render();
                toast(`✓ Objectif mensuel fixé à ${n} séances`, 'success');
            }
        },

        prevMonth: function () {
            ensureState();
            state.allMonths = false;
            state.activeMonth = shiftMonth(state.activeMonth, -1);
            saveState();
            render();
        },

        nextMonth: function () {
            ensureState();
            state.allMonths = false;
            state.activeMonth = shiftMonth(state.activeMonth, 1);
            saveState();
            render();
        },

        toggleAllMonths: function () {
            ensureState();
            state.allMonths = !state.allMonths;
            saveState();
            render();
        },

        setTimerPreset: function (sec) {
            stopTimer();
            timerPreset = sec;
            timerSec = sec;
            render();
        },

        resetTimer: function () {
            stopTimer();
            timerSec = timerPreset;
            render();
        },

        toggleTimer: function () {
            if (timerRunning) {
                stopTimer();
                render();
                return;
            }
            if (timerSec <= 0) timerSec = timerPreset;
            timerRunning = true;
            render();
            timerInterval = setInterval(() => {
                timerSec = Math.max(0, timerSec - 1);
                const c = document.getElementById('sesTimerClock');
                if (c) c.textContent = fmtClock(timerSec);
                if (timerSec === 0) {
                    stopTimer();
                    render();
                    toast('🔔 Temps de repos terminé — série suivante !', 'success');
                }
            }, 1000);
        },

        sendToAgenda: function (id) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) {}
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const targetDate = it.date || todayIso();
            const meta = getPrio(it.priority);
            const block = {
                id: Date.now() + Math.floor(Math.random() * 900),
                time: '18h00 - 19h00',
                title: `🏋️ ${it.title || it.category || 'Séance Sport'}`,
                desc: `${it.duration || 60} min · P${meta.level} ${meta.label}`,
                priority: meta.level,
                color: meta.color,
                done: !!it.done
            };
            if (typeof window.getDayData === 'function') {
                const dayData = window.getDayData(targetDate);
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
            }
            if (!liveApp.currentDate || liveApp.currentDate === targetDate) {
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) {}
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (e) {}
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (e) {}
            toast(`📅 Séance ajoutée dans ton Agenda (${targetDate}) !`, 'success');
        },

        exportCsv: function () {
            ensureState();
            const items = getFilteredSortedItems();
            const header = ['Date', 'Séance', 'Catégorie', 'Intensité', 'Durée (min)', 'Statut', 'Exercices', 'Note'];
            const rows = items.map(it => {
                const p = getPrio(it.priority);
                const exStr = (it.exercises || []).filter(e => e.name).map(e => `${e.name} (${e.sets}x${e.reps} ${e.weight})`).join(' | ');
                return [
                    it.date || '',
                    `"${String(it.title || '').replace(/"/g, '""')}"`,
                    `"${String(it.category || '').replace(/"/g, '""')}"`,
                    `"P${p.level} - ${p.label}"`,
                    Number(it.duration) || 0,
                    it.done ? 'Faite' : 'Planifiée',
                    `"${exStr.replace(/"/g, '""')}"`,
                    `"${String(it.note || '').replace(/"/g, '""')}"`
                ].join(';');
            });
            const csv = '\uFEFF' + [header.join(';'), ...rows].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `MyReality_Seances_${state.allMonths ? 'Complet' : state.activeMonth}.csv`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast('↓ Export CSV des séances téléchargé !', 'success');
        },

        exportToNotes: function () {
            ensureState();
            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) {}
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) { toast('Module Notes indisponible.', 'info'); return; }

            const scoped = getScopedItems();
            const done = scoped.filter(x => x.done);
            const mins = done.reduce((s, x) => s + (Number(x.duration) || 0), 0);
            const [yStr, mStr] = state.activeMonth.split('-');
            const mIdx = Math.max(0, Math.min(11, (parseInt(mStr, 10) || 1) - 1));
            const label = state.allMonths ? 'Tous les mois' : `${MONTHS_FR[mIdx]} ${yStr}`;

            const parts = [
                `<h1>🏋️ Bilan des Séances — ${esc(label)}</h1>`,
                `<p><strong>Séances réalisées :</strong> ${done.length}/${scoped.length} (Objectif : ${state.monthlyGoal}) · <strong>Temps total :</strong> ${fmtDur(mins)}</p>`,
                `<h2>Détail des Séances</h2><ul>`
            ];
            scoped.forEach(it => {
                const p = getPrio(it.priority);
                const exos = (it.exercises || []).filter(e => e.name).map(e => `${esc(e.name)} ${esc(e.sets)}×${esc(e.reps)} ${esc(e.weight)}`).join(', ');
                parts.push(`<li>[${esc(it.date)}] <strong>${esc(it.title || 'Séance')}</strong> (${esc(it.category)} · P${p.level} ${esc(p.label)} · ${Number(it.duration) || 0} min · ${it.done ? '✓' : 'À faire'})${exos ? `<br><em>${exos}</em>` : ''}</li>`);
            });
            parts.push(`</ul>`);

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📋 Projets'], activePageId: null });
            const now = new Date();
            const page = {
                id: Date.now() + 99,
                title: `🏋️ Bilan Séances (${label})`,
                content: parts.join('\n'),
                folder: '📋 Projets',
                tags: 'séances, sport, entraînement',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) {}
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) {}
            toast('📝 Bilan des séances enregistré dans Notes !', 'success');
        }
    };
})();
