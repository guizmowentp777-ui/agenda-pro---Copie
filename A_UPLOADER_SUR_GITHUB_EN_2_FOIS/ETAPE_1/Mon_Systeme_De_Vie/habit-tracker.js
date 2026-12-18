// ==========================================================================
// MY REALITY · HABIT TRACKER PRO (NOTION DARK MODE — EXACT REPRODUCTION)
// - Grille mensuelle complète (1st..31st) avec cases #2383e2 & anneaux verts
// - Calcul 100 % dynamique sur N habitudes (10 habitudes & 3 cochées = 30 %,
//   30 habitudes & 3 cochées = 10 %, etc.)
// - Courbe spline monotone 0 % → 100 % + vues Chart / Calendar / Table
// - Panneau latéral "OPEN" par habitude (nom, emoji, stats, calendrier, notes)
// ==========================================================================
(function () {
    'use strict';

    const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const DOW_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

    const MODEL_HABITS = [
        { name: 'Faire du sport', emoji: '🏋️' },
        { name: 'Réveil matinal discipliné', emoji: '⏰' },
        { name: 'Lire 30 minutes', emoji: '📚' },
        { name: "Boire 2L d'eau", emoji: '💧' },
        { name: 'Zéro scroll inutile', emoji: '📵' },
        { name: 'Session Deep Work (90 min)', emoji: '🎯' },
        { name: 'Alimentation saine', emoji: '🥗' },
        { name: 'Douche froide & récupération', emoji: '🚿' },
        { name: 'Coucher avant 22h30', emoji: '🌙' }
    ];

    const EMOJI_PRESETS = ['⏰', '🛏️', '🍺', '📵', '🌕', '🚿', '🍔', '🏋️', '📚', '🧘', '💧', '✍️', '🏃', '🎯', '🔥', '🧠', '🌿', '💻', '☀️', '🛡️'];

    // État UI local (non bloquant)
    const ui = {
        year: new Date().getFullYear(),
        month: new Date().getMonth(), // 0..11
        habitsCollapsed: false,
        searchOpen: false,
        searchQuery: '',
        filter: 'all', // 'all' | 'done_today' | 'todo_today' | 'goal_hit'
        sort: 'manual', // 'manual' | 'progress_desc' | 'progress_asc' | 'name_asc'
        openMenu: null, // 'month' | 'filter' | 'sort' | 'bolt' | 'settings' | 'new' | 'chart_new' | null
        addingInline: false,
        editingGoal: false,
        focusedCell: null, // { habitId, iso }
        highlightedDay: null, // 1..31
        peekHabitId: null,
        scrollLeft: 0,
        scrollTop: 0
    };

    let _ctx = null; // { data, save, refreshAll }
    let _resizeTimer = null;

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', () => {
            if (!_ctx) return;
            const root = document.getElementById('nhtRoot');
            if (!root) return;
            if (_resizeTimer) clearTimeout(_resizeTimer);
            _resizeTimer = setTimeout(() => {
                if (_ctx && document.getElementById('nhtRoot')) {
                    const scroller = document.getElementById('nhtTableScroll');
                    if (scroller) ui.scrollTop = scroller.scrollTop;
                    _ctx.refreshAll();
                }
            }, 140);
        });
    }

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

    function todayParts() {
        const d = new Date();
        return {
            year: d.getFullYear(),
            month: d.getMonth(),
            day: d.getDate(),
            iso: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
        };
    }

    function isoFor(year, month, day) {
        return `${year}-${pad2(month + 1)}-${pad2(day)}`;
    }

    function daysInMonth(year, month) {
        return new Date(year, month + 1, 0).getDate();
    }

    function ordinalDay(d) {
        const mod100 = d % 100;
        if (mod100 >= 11 && mod100 <= 13) return `${d}th`;
        const mod10 = d % 10;
        if (mod10 === 1) return `${d}st`;
        if (mod10 === 2) return `${d}nd`;
        if (mod10 === 3) return `${d}rd`;
        return `${d}th`;
    }

    function formatRelativeEdited(isoStr) {
        if (!isoStr) return 'Edited just now';
        const diffMs = Math.max(0, Date.now() - new Date(isoStr).getTime());
        if (isNaN(diffMs)) return 'Edited just now';
        const mins = Math.floor(diffMs / 60000);
        if (mins < 1) return 'Edited just now';
        if (mins < 60) return `Edited ${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `Edited ${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        return `Edited ${days}d ago`;
    }

    function computeHabitStreak(checks) {
        if (!checks || typeof checks !== 'object') return 0;
        const d = new Date();
        const todayStr = isoFor(d.getFullYear(), d.getMonth(), d.getDate());
        let cursor = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        if (!checks[todayStr]) {
            cursor.setDate(cursor.getDate() - 1);
            const yStr = isoFor(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
            if (!checks[yStr]) return 0;
        }
        let streak = 0;
        for (let guard = 0; guard < 1500; guard++) {
            const key = isoFor(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
            if (checks[key]) {
                streak++;
                cursor.setDate(cursor.getDate() - 1);
            } else {
                break;
            }
        }
        return streak;
    }

    function computeHabitBestStreak(checks) {
        if (!checks || typeof checks !== 'object') return 0;
        const keys = Object.keys(checks).filter(k => checks[k]).sort();
        if (!keys.length) return 0;
        let best = 1;
        let cur = 1;
        for (let i = 1; i < keys.length; i++) {
            const prev = new Date(keys[i - 1] + 'T00:00:00');
            const curr = new Date(keys[i] + 'T00:00:00');
            const diffDays = Math.round((curr - prev) / 86400000);
            if (diffDays === 1) {
                cur++;
                if (cur > best) best = cur;
            } else if (diffDays > 1) {
                cur = 1;
            }
        }
        return best;
    }

    function inferDefaultEmoji(name) {
        const s = String(name || '').toLowerCase();
        if (s.includes('wake') || s.includes('réveil') || s.includes('lever')) return '⏰';
        if (s.includes('bed') || s.includes('lit') || s.includes('dorm')) return '🛏️';
        if (s.includes('alcohol') || s.includes('alcool')) return '🍺';
        if (s.includes('scroll') || s.includes('écran') || s.includes('téléphone')) return '📵';
        if (s.includes('shower') || s.includes('douche')) return '🚿';
        if (s.includes('junk') || s.includes('sucre') || s.includes('aliment')) return '🍔';
        if (s.includes('workout') || s.includes('sport') || s.includes('mouvement') || s.includes('muscu')) return '🏋️';
        if (s.includes('read') || s.includes('lectur') || s.includes('livre')) return '📚';
        if (s.includes('médit') || s.includes('medit') || s.includes('silence')) return '🧘';
        if (s.includes('eau') || s.includes('water') || s.includes('hydrat')) return '💧';
        return '';
    }

    function ensureDataModel(data, saveFn) {
        if (!data) return;
        if (!Array.isArray(data.habits)) data.habits = [];
        if (!data.habitTrackerMeta || typeof data.habitTrackerMeta !== 'object') {
            data.habitTrackerMeta = {
                goalPct: 80,
                monthlyProgressOpen: true,
                chartView: 'chart',
                expanded: false,
                compactDays: false,
                showGoalLine: true,
                editedAt: new Date().toISOString()
            };
        }
        const meta = data.habitTrackerMeta;
        if (typeof meta.goalPct !== 'number' || isNaN(meta.goalPct)) meta.goalPct = 80;
        if (meta.monthlyProgressOpen === undefined) meta.monthlyProgressOpen = true;
        if (!['chart', 'calendar', 'table'].includes(meta.chartView)) meta.chartView = 'chart';
        if (meta.showGoalLine === undefined) meta.showGoalLine = true;

        // Ajout unique des 9 exemples d'habitudes en français dans My Habits (sans doublon)
        let didSeed = false;
        if (!meta.seededFr9Examples_v1) {
            const existingNames = new Set(data.habits.map(h => String(h && h.name || '').trim().toLowerCase()));
            const stamp = Date.now().toString(36);
            MODEL_HABITS.forEach((m, idx) => {
                if (!existingNames.has(m.name.trim().toLowerCase())) {
                    data.habits.push({
                        id: `h_ex_${idx + 1}_${stamp}`,
                        name: m.name,
                        emoji: m.emoji,
                        checks: {},
                        note: '',
                        streak: 0,
                        lastDone: ''
                    });
                    existingNames.add(m.name.trim().toLowerCase());
                }
            });
            meta.seededFr9Examples_v1 = true;
            meta.editedAt = new Date().toISOString();
            didSeed = true;
        }

        const today = todayParts().iso;
        data.habits.forEach(h => {
            if (!h.checks || typeof h.checks !== 'object') h.checks = {};
            if (h.lastDone && /^\d{4}-\d{2}-\d{2}$/.test(h.lastDone) && !h.checks[h.lastDone]) {
                h.checks[h.lastDone] = true;
            }
            if (h.emoji === undefined) {
                h.emoji = inferDefaultEmoji(h.name);
            }
            if (typeof h.note !== 'string') h.note = '';
            // Garder lastDone et streak synchronisés avec le reste de DevPerso
            h.lastDone = h.checks[today] ? today : '';
            h.streak = computeHabitStreak(h.checks);
        });
    }

    function markEdited() {
        if (!_ctx || !_ctx.data) return;
        ensureDataModel(_ctx.data);
        _ctx.data.habitTrackerMeta.editedAt = new Date().toISOString();
    }

    function saveAndRerender(preserveScroll = true) {
        if (!_ctx) return;
        if (preserveScroll) {
            const scroller = document.getElementById('nhtTableScroll');
            if (scroller) {
                ui.scrollLeft = scroller.scrollLeft;
                ui.scrollTop = scroller.scrollTop;
            }
        }
        ensureDataModel(_ctx.data);
        _ctx.save();
        _ctx.refreshAll();
    }

    function getHabitMonthStats(habit, year, month) {
        const totalDays = daysInMonth(year, month);
        const checks = (habit && habit.checks) || {};
        let done = 0;
        for (let d = 1; d <= totalDays; d++) {
            if (checks[isoFor(year, month, d)]) done++;
        }
        const pct = totalDays > 0 ? Math.round((done / totalDays) * 100) : 0;
        return { done, totalDays, pct };
    }

    // Calcul dynamique sur N habitudes pour chaque jour du mois (0 % → 100 %)
    function getMonthDailySeries(habits, year, month) {
        const totalDays = daysInMonth(year, month);
        const totalHabits = habits.length;
        const series = [];
        let lastCheckedDay = 0;
        for (let d = 1; d <= totalDays; d++) {
            const iso = isoFor(year, month, d);
            let doneCount = 0;
            for (let i = 0; i < totalHabits; i++) {
                if (habits[i].checks && habits[i].checks[iso]) doneCount++;
            }
            if (doneCount > 0) lastCheckedDay = d;
            const pct = totalHabits > 0 ? Math.round((doneCount / totalHabits) * 100) : 0;
            series.push({
                day: d,
                iso,
                label: `${MONTHS_SHORT[month]} ${d}`,
                frLabel: `${d} ${MONTHS_FR[month]} ${year}`,
                doneCount,
                totalHabits,
                pct
            });
        }
        return { series, totalDays, totalHabits, lastCheckedDay };
    }

    // Fritsch-Carlson Monotone Cubic Hermite Spline (courbe fluide garantie dans [0, 100])
    function buildMonotoneSplinePath(points, yMinPx, yMaxPx) {
        const n = points.length;
        if (n === 0) return '';
        if (n === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

        const dx = new Array(n - 1);
        const dy = new Array(n - 1);
        const m = new Array(n - 1);
        for (let i = 0; i < n - 1; i++) {
            dx[i] = points[i + 1].x - points[i].x;
            dy[i] = points[i + 1].y - points[i].y;
            m[i] = dx[i] !== 0 ? dy[i] / dx[i] : 0;
        }

        const tangents = new Array(n);
        tangents[0] = m[0];
        tangents[n - 1] = m[n - 2];
        for (let i = 1; i < n - 1; i++) {
            if (m[i - 1] * m[i] <= 0) {
                tangents[i] = 0;
            } else {
                const w1 = 2 * dx[i] + dx[i - 1];
                const w2 = dx[i] + 2 * dx[i - 1];
                tangents[i] = (w1 + w2) / (w1 / m[i - 1] + w2 / m[i]);
            }
        }

        // Clamping Fritsch-Carlson
        for (let i = 0; i < n - 1; i++) {
            if (m[i] === 0) {
                tangents[i] = 0;
                tangents[i + 1] = 0;
            } else {
                const a = tangents[i] / m[i];
                const b = tangents[i + 1] / m[i];
                const s = a * a + b * b;
                if (s > 9) {
                    const tau = 3 / Math.sqrt(s);
                    tangents[i] = tau * a * m[i];
                    tangents[i + 1] = tau * b * m[i];
                }
            }
        }

        const clampY = (val) => Math.max(yMinPx, Math.min(yMaxPx, val));
        let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
        for (let i = 0; i < n - 1; i++) {
            const p0 = points[i];
            const p1 = points[i + 1];
            const h = dx[i] / 3;
            const c1x = p0.x + h;
            const c1y = clampY(p0.y + tangents[i] * h);
            const c2x = p1.x - h;
            const c2y = clampY(p1.y - tangents[i + 1] * h);
            path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
        }
        return path;
    }

    function buildProgressRingSvg(pct, goalPct) {
        const r = 7;
        const c = 2 * Math.PI * r;
        const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
        const offset = c * (1 - clamped / 100);
        const hit = clamped >= goalPct;
        return `
            <svg class="nht-ring" viewBox="0 0 18 18" aria-hidden="true">
                <circle class="nht-ring-track" cx="9" cy="9" r="${r}" />
                <circle class="nht-ring-fill ${hit ? 'is-goal-hit' : ''}" cx="9" cy="9" r="${r}"
                    stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
            </svg>
        `;
    }

    // Icônes SVG exactes Notion
    const ICONS = {
        calMini: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2"/><line x1="2" y1="6.5" x2="14" y2="6.5"/><line x1="5.5" y1="1.6" x2="5.5" y2="4"/><line x1="10.5" y1="1.6" x2="10.5" y2="4"/></svg>',
        check: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="2.2 6.3 4.8 9 9.8 3.2"/></svg>',
        chevDown: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 6 8 10 12 6"/></svg>',
        filter: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="2" y1="4" x2="14" y2="4"/><line x1="4.5" y1="8" x2="11.5" y2="8"/><line x1="7" y1="12" x2="9" y2="12"/></svg>',
        sort: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v10M2.8 5.2L5 3l2.2 2.2"/><path d="M11 13V3M8.8 10.8L11 13l2.2-2.2"/></svg>',
        bolt: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="9 1.5 3 9 8 9 7 14.5 13 7 8 7 9 1.5"/></svg>',
        search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><line x1="10.5" y1="10.5" x2="14" y2="14"/></svg>',
        expand: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="10 2 14 2 14 6"/><polyline points="6 14 2 14 2 10"/><line x1="14" y1="2" x2="9.5" y2="6.5"/><line x1="2" y1="14" x2="6.5" y2="9.5"/></svg>',
        sliders: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="2" y1="5" x2="14" y2="5"/><circle cx="5.5" cy="5" r="1.5" fill="#191919"/><line x1="2" y1="11" x2="14" y2="11"/><circle cx="10.5" cy="11" r="1.5" fill="#191919"/></svg>',
        plusCircle: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><line x1="8" y1="5.2" x2="8" y2="10.8"/><line x1="5.2" y1="8" x2="10.8" y2="8"/></svg>',
        chart: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 12 6 7 9.5 9.5 14 4"/><line x1="2" y1="14" x2="14" y2="14"/></svg>',
        lock: '<svg class="nht-lock-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7.5" width="9" height="6.5" rx="1.5"/><path d="M5.5 7.5V5.5a2.5 2.5 0 0 1 5 0v2"/></svg>',
        table: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="12" height="10" rx="1.5"/><line x1="2" y1="6.5" x2="14" y2="6.5"/><line x1="6.5" y1="6.5" x2="6.5" y2="13"/></svg>',
        textAa: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12.5L6.5 3.5L10 12.5"/><line x1="4.2" y1="9.5" x2="8.8" y2="9.5"/><path d="M11.5 12.5v-5"/></svg>'
    };

    function getFilteredSortedHabits(data) {
        const today = todayParts().iso;
        const goalPct = data.habitTrackerMeta.goalPct;
        let list = data.habits.slice();

        if (ui.searchQuery.trim()) {
            const q = ui.searchQuery.trim().toLowerCase();
            list = list.filter(h => (h.name || '').toLowerCase().includes(q));
        }

        if (ui.filter === 'done_today') {
            list = list.filter(h => h.checks && h.checks[today]);
        } else if (ui.filter === 'todo_today') {
            list = list.filter(h => !(h.checks && h.checks[today]));
        } else if (ui.filter === 'goal_hit') {
            list = list.filter(h => getHabitMonthStats(h, ui.year, ui.month).pct >= goalPct);
        }

        if (ui.sort === 'progress_desc') {
            list.sort((a, b) => getHabitMonthStats(b, ui.year, ui.month).pct - getHabitMonthStats(a, ui.year, ui.month).pct);
        } else if (ui.sort === 'progress_asc') {
            list.sort((a, b) => getHabitMonthStats(a, ui.year, ui.month).pct - getHabitMonthStats(b, ui.year, ui.month).pct);
        } else if (ui.sort === 'name_asc') {
            list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'fr'));
        }
        return list;
    }

    function renderChartSvgHtml(seriesObj, meta, colGeom) {
        const { series, totalDays, totalHabits, lastCheckedDay } = seriesObj;
        const tp = todayParts();
        const isCurrentMonth = (ui.year === tp.year && ui.month === tp.month);
        const isPastMonth = (ui.year < tp.year) || (ui.year === tp.year && ui.month < tp.month);

        // Nombre de jours tracés sur la courbe (dynamique jusqu'au dernier jour actif ou aujourd'hui)
        let plotCount = 0;
        if (isPastMonth) {
            plotCount = totalDays;
        } else if (isCurrentMonth) {
            plotCount = Math.max(tp.day, lastCheckedDay);
        } else {
            plotCount = lastCheckedDay;
        }

        const hostEl = document.getElementById('devPersoMount');
        const measuredW = hostEl && hostEl.clientWidth ? hostEl.clientWidth - 28 : 1120;
        const hasExactCols = !!(colGeom && colGeom.W > 200 && Array.isArray(colGeom.dayCenters) && colGeom.dayCenters.length >= totalDays);

        const W = hasExactCols ? Math.round(colGeom.W) : Math.max(740, Math.min(1560, measuredW));
        const H = hasExactCols && colGeom.H >= 140 ? Math.round(colGeom.H) : (meta.expanded ? 190 : 210);

        // Alignement exact sous les colonnes de cases (My Habits à gauche, Pr... à droite)
        const fallbackHabitW = W <= 1180 ? 195 : (W <= 1380 ? 215 : 245);
        const fallbackProgW = W <= 1180 ? 60 : (W <= 1380 ? 64 : 72);
        const plotLeft = hasExactCols ? colGeom.plotLeft : fallbackHabitW;
        const plotRight = hasExactCols ? colGeom.plotRight : Math.max(plotLeft + 260, W - fallbackProgW);
        const padT = 24;
        const padB = 30;
        const plotW = Math.max(120, plotRight - plotLeft);
        const plotH = Math.max(60, H - padT - padB);

        const xForDay = (d) => {
            if (hasExactCols && typeof colGeom.dayCenters[d - 1] === 'number') {
                return colGeom.dayCenters[d - 1];
            }
            const colW = plotW / Math.max(1, totalDays);
            return plotLeft + (d - 0.5) * colW;
        };
        const yForPct = (pct) => padT + plotH * (1 - Math.max(0, Math.min(100, pct)) / 100);

        // Lignes de grille horizontales (0 %, 30 %, 60 %, 90 %, 100 % — exactement alignées sur la zone des cases)
        const yTicks = [0, 30, 60, 90, 100];
        const gridLinesHtml = yTicks.map(t => {
            const y = yForPct(t);
            const isBase = t === 0;
            return `
                <line class="${isBase ? 'nht-chart-axis-line' : 'nht-chart-gridline'}" x1="${plotLeft.toFixed(1)}" y1="${y.toFixed(1)}" x2="${plotRight.toFixed(1)}" y2="${y.toFixed(1)}" />
                ${t <= 90 ? `<text class="nht-chart-ylabel" x="${Math.max(26, plotLeft - 10).toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="end">${t}%</text>` : ''}
            `;
        }).join('');

        // Ligne d'objectif (Goal : 80 %)
        const goalY = yForPct(meta.goalPct);
        const goalLineHtml = meta.showGoalLine ? `
            <line class="nht-chart-goal-line" x1="${plotLeft.toFixed(1)}" y1="${goalY.toFixed(1)}" x2="${plotRight.toFixed(1)}" y2="${goalY.toFixed(1)}" />
            <text class="nht-chart-goal-tag" x="${plotRight.toFixed(1)}" y="${(goalY - 5).toFixed(1)}" text-anchor="end">Goal ${meta.goalPct}%</text>
        ` : '';

        // Labels axe X alignés directement sous les colonnes de jours
        const xLabelsHtml = series.filter(s => s.day === 1 || s.day % 2 === 1 || s.day === totalDays).map(s => {
            if (s.day === totalDays && totalDays % 2 === 0 && (totalDays - 1) % 2 === 1) return '';
            const x = xForDay(s.day);
            return `<text class="nht-chart-xlabel" x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle">${esc(s.label)}</text>`;
        }).join('');

        // Courbe et remplissage bleu dégradé (chaque pic monte exactement sous sa colonne de cases)
        let curveHtml = '';
        let areaHtml = '';
        let pointsHtml = '';
        let labelsHtml = '';

        const activePoints = [];
        for (let i = 0; i < plotCount; i++) {
            const s = series[i];
            activePoints.push({
                x: xForDay(s.day),
                y: yForPct(s.pct),
                data: s
            });
        }

        if (activePoints.length > 0) {
            const linePath = buildMonotoneSplinePath(activePoints, padT, padT + plotH);
            const firstPt = activePoints[0];
            const lastPt = activePoints[activePoints.length - 1];
            const baseY = yForPct(0);
            const areaPath = `${linePath} L ${lastPt.x.toFixed(2)} ${baseY.toFixed(2)} L ${firstPt.x.toFixed(2)} ${baseY.toFixed(2)} Z`;

            areaHtml = `<path d="${areaPath}" fill="url(#nhtBlueAreaGrad)" />`;
            curveHtml = `<path class="nht-chart-line" d="${linePath}" />`;

            const hasAnyCheck = lastCheckedDay > 0;
            activePoints.forEach((pt, idx) => {
                const s = pt.data;
                const prev = idx > 0 ? activePoints[idx - 1].data.pct : null;
                const next = idx < activePoints.length - 1 ? activePoints[idx + 1].data.pct : null;
                const isPeakOrValley = (prev !== null && next !== null && ((s.pct >= prev && s.pct > next) || (s.pct <= prev && s.pct < next)));
                const isZeroTransition = (s.pct === 0 && ((prev !== null && prev > 0) || (next !== null && next > 0)));
                const showLabel = hasAnyCheck && (
                    s.pct > 0 ||
                    isPeakOrValley ||
                    isZeroTransition ||
                    (idx === activePoints.length - 1)
                );

                if (showLabel) {
                    let ly = pt.y - 9;
                    if (ly < 13) ly = 13;
                    if (s.pct === 0) ly = pt.y - 8;
                    labelsHtml += `<text class="nht-chart-point-label" x="${pt.x.toFixed(1)}" y="${ly.toFixed(1)}">${s.pct}%</text>`;
                }
            });
        }

        // Zones de survol interactives alignées exactement sur chaque colonne de jour
        const colStep = plotW / Math.max(1, totalDays);
        series.forEach(s => {
            const cx = xForDay(s.day);
            const cy = yForPct(s.pct);
            const hitX = cx - colStep / 2;
            const hitW = colStep;
            const isHi = ui.highlightedDay === s.day;
            pointsHtml += `
                <rect class="nht-chart-hit" x="${hitX.toFixed(1)}" y="${padT - 8}" width="${Math.max(10, hitW).toFixed(1)}" height="${plotH + 16}"
                    onmouseenter="HabitTrackerPro.showChartTip(event, ${s.day})"
                    onmousemove="HabitTrackerPro.moveChartTip(event)"
                    onmouseleave="HabitTrackerPro.hideChartTip()"
                    onclick="HabitTrackerPro.focusDayColumn(${s.day})" />
                <circle class="nht-chart-dot ${isHi ? 'is-visible' : ''}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.2" />
            `;
        });

        const emptyNote = totalHabits === 0
            ? `<text x="${(plotLeft + plotW / 2).toFixed(1)}" y="${(H / 2 - 4).toFixed(1)}" text-anchor="middle" fill="#777777" font-size="13">Ajoutez des habitudes dans « My Habits » ci-dessus pour calculer votre progression sur 100 %.</text>`
            : '';

        const svgInner = `
            <svg class="nht-chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Graphique de progression quotidienne des habitudes aligné sous chaque jour">
                <defs>
                    <linearGradient id="nhtBlueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#529cca" stop-opacity="0.24" />
                        <stop offset="75%" stop-color="#529cca" stop-opacity="0.06" />
                        <stop offset="100%" stop-color="#529cca" stop-opacity="0.0" />
                    </linearGradient>
                </defs>
                ${gridLinesHtml}
                ${goalLineHtml}
                ${areaHtml}
                ${curveHtml}
                ${labelsHtml}
                ${xLabelsHtml}
                ${pointsHtml}
                ${emptyNote}
            </svg>
            <div class="nht-chart-tooltip" id="nhtChartTooltip"></div>
        `;

        if (colGeom && colGeom.innerOnly) return svgInner;
        return `<div class="nht-chart-wrap" id="nhtChartWrap">${svgInner}</div>`;
    }

    let _resizeAlignBound = false;
    let _chartResizeObserver = null;
    let _lastChartSizeKey = '';
    function alignChartToColumns() {
        if (!_ctx || !_ctx.data) return;
        const meta = _ctx.data.habitTrackerMeta;
        if (!meta || !meta.monthlyProgressOpen || (meta.chartView && meta.chartView !== 'chart')) return;
        const wrap = document.getElementById('nhtChartWrap');
        if (!wrap) return;

        const wrapRect = wrap.getBoundingClientRect();
        if (!wrapRect || wrapRect.width < 200) return;

        const table = document.querySelector('#nhtTableScroll table.nht-table');
        const dayThs = table ? table.querySelectorAll('thead th[data-day-col]') : null;

        let dayCenters = null;
        let plotLeft = null;
        let plotRight = null;

        if (dayThs && dayThs.length) {
            dayCenters = [];
            plotLeft = Infinity;
            plotRight = -Infinity;
            for (let i = 0; i < dayThs.length; i++) {
                const r = dayThs[i].getBoundingClientRect();
                const relLeft = r.left - wrapRect.left;
                const relRight = r.right - wrapRect.left;
                if (relLeft < plotLeft) plotLeft = relLeft;
                if (relRight > plotRight) plotRight = relRight;
                dayCenters.push((relLeft + relRight) / 2);
            }
            if (!isFinite(plotLeft) || !isFinite(plotRight) || plotRight <= plotLeft) {
                dayCenters = null;
                plotLeft = null;
                plotRight = null;
            }
        }

        const targetW = Math.round(wrapRect.width);
        const targetH = Math.max(145, Math.round(wrapRect.height || 205));
        const dailySeriesObj = getMonthDailySeries(_ctx.data.habits, ui.year, ui.month);

        if (!dayCenters) {
            const totalDays = dailySeriesObj.totalDays;
            const fbLeft = targetW <= 1180 ? 195 : (targetW <= 1380 ? 215 : 245);
            const fbProg = targetW <= 1180 ? 60 : (targetW <= 1380 ? 64 : 72);
            plotLeft = fbLeft;
            plotRight = Math.max(plotLeft + 260, targetW - fbProg);
            const colW = (plotRight - plotLeft) / Math.max(1, totalDays);
            dayCenters = Array.from({ length: totalDays }, (_, i) => plotLeft + colW * (i + 0.5));
        }

        wrap.innerHTML = renderChartSvgHtml(dailySeriesObj, meta, {
            W: targetW,
            H: targetH,
            plotLeft,
            plotRight,
            dayCenters,
            innerOnly: true
        });
    }

    function renderCalendarSubViewHtml(seriesObj, meta) {
        const { series, totalDays } = seriesObj;
        const tp = todayParts();
        const firstDow = (new Date(ui.year, ui.month, 1).getDay() + 6) % 7; // 0 = Lun .. 6 = Dim
        const totalSlots = firstDow + totalDays;
        const weekRows = Math.ceil(totalSlots / 7);
        const trailingEmpty = (weekRows * 7) - totalSlots;
        const goalHits = series.filter(s => s.pct >= meta.goalPct).length;

        let cells = DOW_FR.map(d => `<div class="nht-cal-dow">${d}</div>`).join('');
        for (let i = 0; i < firstDow; i++) {
            cells += '<div class="nht-cal-cell is-empty"></div>';
        }
        series.forEach(s => {
            const isToday = (s.iso === tp.iso);
            const isHi = ui.highlightedDay === s.day;
            const hit = s.pct >= meta.goalPct;
            const pctColor = hit ? '#6ee097' : (s.pct > 0 ? '#6ab0f3' : '#636363');
            cells += `
                <div class="nht-cal-cell ${isToday ? 'is-today' : ''} ${isHi ? 'is-highlighted' : ''} ${hit ? 'is-goal-hit' : ''}"
                    onclick="HabitTrackerPro.focusDayColumn(${s.day})"
                    title="${esc(s.frLabel)} : ${s.doneCount}/${s.totalHabits} (${s.pct}%)">
                    <div class="nht-cal-cell-top">
                        <span class="nht-cal-daynum">${s.day}</span>
                        <span class="nht-cal-pct" style="color:${pctColor};">${s.pct}%</span>
                    </div>
                    <div class="nht-cal-cell-foot">
                        <div class="nht-cal-meta-row">
                            <span>${s.doneCount}/${s.totalHabits} hab.</span>
                            <span>${hit ? '✓' : ''}</span>
                        </div>
                        <div class="nht-cal-bar"><div class="nht-cal-bar-fill ${hit ? 'is-hit' : ''}" style="width:${s.pct}%;"></div></div>
                    </div>
                </div>
            `;
        });
        for (let i = 0; i < trailingEmpty; i++) {
            cells += '<div class="nht-cal-cell is-empty"></div>';
        }

        return `
            <div class="nht-cal-shell">
                <div class="nht-cal-legend-bar">
                    <span>Vue mensuelle · <strong>${MONTHS_FR[ui.month]} ${ui.year}</strong> — cliquez un jour pour le mettre en évidence dans le tableau</span>
                    <div class="nht-cal-legend-items">
                        <span class="nht-cal-legend-dot"><i style="background:#4ea86d;"></i> ≥ Goal ${meta.goalPct}% (${goalHits} j)</span>
                        <span class="nht-cal-legend-dot"><i style="background:#529cca;"></i> En cours</span>
                        <span class="nht-cal-legend-dot"><i style="background:#383838;"></i> 0%</span>
                    </div>
                </div>
                <div class="nht-cal-grid" style="grid-template-rows: 20px repeat(${weekRows}, minmax(0, 1fr));">
                    ${cells}
                </div>
            </div>
        `;
    }

    function renderTableSubViewHtml(seriesObj, meta) {
        const { series, totalHabits } = seriesObj;
        const tp = todayParts();

        const goalHits = series.filter(s => s.pct >= meta.goalPct).length;
        const totalDoneAll = series.reduce((a, s) => a + s.doneCount, 0);
        const totalPossible = series.length * totalHabits;
        const bestDay = series.reduce((best, s) => (!best || s.pct > best.pct ? s : best), null);
        const activeDays = series.filter(s => s.doneCount > 0);
        const avgPct = activeDays.length
            ? Math.round(activeDays.reduce((a, s) => a + s.pct, 0) / activeDays.length)
            : 0;

        const rows = series.map(s => {
            const isToday = (s.iso === tp.iso);
            const hit = s.pct >= meta.goalPct;
            const badgeCls = hit ? 'is-hit' : (s.pct > 0 ? 'is-mid' : 'is-zero');
            const badgeTxt = hit ? `✓ Goal ${meta.goalPct}% atteint` : (s.pct > 0 ? 'En cours' : 'Aucune case');
            return `
                <tr class="${isToday ? 'is-today-row' : ''}" onclick="HabitTrackerPro.focusDayColumn(${s.day})" style="cursor:pointer;">
                    <td>
                        <strong>${esc(s.label)}</strong>
                        <span style="color:#7c7c7c;font-size:0.73rem;margin-left:8px;">${esc(s.frLabel)}</span>
                        ${isToday ? '<span style="margin-left:6px;font-size:0.64rem;font-weight:700;color:#6ab0f3;background:rgba(35,131,226,0.18);padding:1px 6px;border-radius:4px;">AUJOURD’HUI</span>' : ''}
                    </td>
                    <td style="font-variant-numeric:tabular-nums;"><strong>${s.doneCount}</strong> <span style="color:#7c7c7c;">/ ${s.totalHabits}</span></td>
                    <td>
                        <div class="nht-tv-bar-wrap">
                            <div class="nht-tv-bar-track">
                                <div class="nht-tv-bar-fill ${hit ? 'is-hit' : ''}" style="width:${s.pct}%;"></div>
                                <span class="nht-tv-goal-tick" style="left:${meta.goalPct}%;" title="Goal ${meta.goalPct}%"></span>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div style="display:inline-flex;align-items:center;gap:8px;">
                            <span class="nht-pct-val" style="text-align:right;">${s.pct}%</span>
                            ${buildProgressRingSvg(s.pct, meta.goalPct)}
                        </div>
                    </td>
                    <td><span class="nht-status-badge ${badgeCls}">${badgeTxt}</span></td>
                </tr>
            `;
        }).join('');

        return `
            <div class="nht-tableview-shell">
                <div class="nht-tv-kpis">
                    <div class="nht-tv-kpi">
                        <span class="nht-tv-kpi-lbl">Moyenne (jours actifs)</span>
                        <span class="nht-tv-kpi-val is-blue">${avgPct}%</span>
                    </div>
                    <div class="nht-tv-kpi">
                        <span class="nht-tv-kpi-lbl">Jours ≥ Goal (${meta.goalPct}%)</span>
                        <span class="nht-tv-kpi-val is-green">${goalHits} / ${series.length}</span>
                    </div>
                    <div class="nht-tv-kpi">
                        <span class="nht-tv-kpi-lbl">Meilleur jour</span>
                        <span class="nht-tv-kpi-val">${bestDay && bestDay.pct > 0 ? `${esc(bestDay.label)} · ${bestDay.pct}%` : '—'}</span>
                    </div>
                    <div class="nht-tv-kpi">
                        <span class="nht-tv-kpi-lbl">Cases validées</span>
                        <span class="nht-tv-kpi-val">${totalDoneAll} / ${totalPossible}</span>
                    </div>
                </div>
                <div class="nht-daily-table-wrap">
                    <table class="nht-daily-table">
                        <thead>
                            <tr>
                                <th style="width:28%;">Jour</th>
                                <th style="width:14%;">Validées</th>
                                <th style="width:26%;">Progression (repère Goal ${meta.goalPct}%)</th>
                                <th style="width:14%;">Score</th>
                                <th style="width:18%;">Statut</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderPopoversHtml(data) {
        const meta = data.habitTrackerMeta;
        if (ui.openMenu === 'filter') {
            const opts = [
                { id: 'all', label: 'Toutes les habitudes' },
                { id: 'done_today', label: 'Validées aujourd’hui' },
                { id: 'todo_today', label: 'Restantes aujourd’hui' },
                { id: 'goal_hit', label: `Objectif atteint (≥ ${meta.goalPct}%)` }
            ];
            return `
                <div class="nht-popover" onclick="event.stopPropagation()">
                    <div class="nht-pop-head">Filtrer les habitudes</div>
                    ${opts.map(o => `<button type="button" class="nht-pop-item ${ui.filter === o.id ? 'is-selected' : ''}" onclick="HabitTrackerPro.setFilter('${o.id}')"><span>${o.label}</span>${ui.filter === o.id ? '<span>✓</span>' : ''}</button>`).join('')}
                </div>
            `;
        }
        if (ui.openMenu === 'sort') {
            const opts = [
                { id: 'manual', label: 'Ordre manuel' },
                { id: 'progress_desc', label: 'Progression (% décroissant)' },
                { id: 'progress_asc', label: 'Progression (% croissant)' },
                { id: 'name_asc', label: 'Nom (A → Z)' }
            ];
            return `
                <div class="nht-popover" onclick="event.stopPropagation()">
                    <div class="nht-pop-head">Trier par</div>
                    ${opts.map(o => `<button type="button" class="nht-pop-item ${ui.sort === o.id ? 'is-selected' : ''}" onclick="HabitTrackerPro.setSort('${o.id}')"><span>${o.label}</span>${ui.sort === o.id ? '<span>✓</span>' : ''}</button>`).join('')}
                </div>
            `;
        }
        if (ui.openMenu === 'bolt') {
            return `
                <div class="nht-popover" onclick="event.stopPropagation()">
                    <div class="nht-pop-head">Actions rapides</div>
                    <button type="button" class="nht-pop-item" onclick="HabitTrackerPro.checkAllToday(true)"><span>✓ Tout cocher aujourd’hui</span></button>
                    <button type="button" class="nht-pop-item" onclick="HabitTrackerPro.checkAllToday(false)"><span>↺ Tout décocher aujourd’hui</span></button>
                    <div class="nht-pop-sep"></div>
                    <button type="button" class="nht-pop-item" onclick="HabitTrackerPro.loadModelHabits()"><span>🔥 Charger les 9 habitudes du modèle</span></button>
                    <div class="nht-pop-sep"></div>
                    <button type="button" class="nht-pop-item is-danger" onclick="HabitTrackerPro.clearCurrentMonth()"><span>Effacer les coches de ${MONTHS_FR[ui.month]}</span></button>
                </div>
            `;
        }
        if (ui.openMenu === 'settings') {
            return `
                <div class="nht-popover" onclick="event.stopPropagation()">
                    <div class="nht-pop-head">Réglages du tracker</div>
                    <button type="button" class="nht-pop-item" onclick="HabitTrackerPro.toggleGoalLine()"><span>Ligne Goal (${meta.goalPct}%) sur le graphe</span><span>${meta.showGoalLine ? 'ON' : 'OFF'}</span></button>
                    <button type="button" class="nht-pop-item" onclick="HabitTrackerPro.toggleCompactDays()"><span>Colonnes de jours compactes</span><span>${meta.compactDays ? 'ON' : 'OFF'}</span></button>
                    <button type="button" class="nht-pop-item" onclick="HabitTrackerPro.startEditGoal()"><span>Modifier l’objectif (Goal : ${meta.goalPct} %)</span></button>
                </div>
            `;
        }
        if (ui.openMenu === 'new') {
            return `
                <div class="nht-popover" onclick="event.stopPropagation()">
                    <div class="nht-pop-head">Ajouter une habitude</div>
                    <button type="button" class="nht-pop-item" onclick="HabitTrackerPro.startInlineAdd()"><span>+ Nouvelle habitude personnalisée</span></button>
                    <div class="nht-pop-sep"></div>
                    <div class="nht-pop-head">Ajout rapide (Modèle Pro)</div>
                    ${MODEL_HABITS.map((m, idx) => `<button type="button" class="nht-pop-item" onclick="HabitTrackerPro.quickAddModel(${idx})"><span>${m.name} ${m.emoji}</span><span>+</span></button>`).join('')}
                    <div class="nht-pop-sep"></div>
                    <button type="button" class="nht-pop-item is-selected" onclick="HabitTrackerPro.loadModelHabits()"><span>🔥 Charger les 9 habitudes du modèle</span></button>
                </div>
            `;
        }
        return '';
    }

    function renderMonthPopoverHtml() {
        if (ui.openMenu !== 'month') return '';
        return `
            <div class="nht-popover is-left" onclick="event.stopPropagation()" style="min-width:220px;">
                <div class="nht-year-bar">
                    <button type="button" class="nht-month-nav-btn" onclick="HabitTrackerPro.shiftYear(-1)">‹</button>
                    <span>${ui.year}</span>
                    <button type="button" class="nht-month-nav-btn" onclick="HabitTrackerPro.shiftYear(1)">›</button>
                </div>
                <div class="nht-month-grid-pop">
                    ${MONTHS_EN.map((m, idx) => `
                        <button type="button" class="nht-month-cell-btn ${idx === ui.month ? 'is-active' : ''}" onclick="HabitTrackerPro.setMonth(${idx})">${m.slice(0, 3)}</button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function renderPeekDrawerHtml(data) {
        if (!ui.peekHabitId) return '';
        const habit = data.habits.find(h => h.id === ui.peekHabitId);
        if (!habit) return '';
        const stats = getHabitMonthStats(habit, ui.year, ui.month);
        const bestStreak = computeHabitBestStreak(habit.checks);
        const totalDays = daysInMonth(ui.year, ui.month);

        let miniDays = '';
        for (let d = 1; d <= totalDays; d++) {
            const iso = isoFor(ui.year, ui.month, d);
            const checked = !!(habit.checks && habit.checks[iso]);
            miniDays += `<button type="button" class="nht-peek-day-btn ${checked ? 'is-checked' : ''}" onclick="HabitTrackerPro.toggleCell('${esc(habit.id)}', '${iso}')">${d}</button>`;
        }

        return `
            <div class="nht-peek-backdrop" onclick="HabitTrackerPro.closePeek()">
                <div class="nht-peek-panel" onclick="event.stopPropagation()">
                    <div class="nht-peek-top">
                        <span>🔥 Habit Tracker ${ui.year} / ${MONTHS_EN[ui.month]}</span>
                        <button type="button" class="nht-peek-close" onclick="HabitTrackerPro.closePeek()" title="Fermer">✕</button>
                    </div>
                    <div class="nht-peek-body">
                        <div class="nht-peek-title-row">
                            <input type="text" class="nht-peek-emoji-inp" value="${esc(habit.emoji || '')}" maxlength="4" placeholder="🔥"
                                oninput="HabitTrackerPro.updateHabitField('${esc(habit.id)}', 'emoji', this.value)" title="Emoji">
                            <input type="text" class="nht-peek-name-inp" value="${esc(habit.name || '')}" placeholder="Nom de l'habitude"
                                oninput="HabitTrackerPro.updateHabitField('${esc(habit.id)}', 'name', this.value)">
                        </div>
                        <div class="nht-emoji-presets">
                            ${EMOJI_PRESETS.map(em => `<button type="button" class="nht-emoji-chip" onclick="HabitTrackerPro.pickHabitEmoji('${esc(habit.id)}', '${em}')">${em}</button>`).join('')}
                        </div>
                        <div class="nht-peek-stats">
                            <div class="nht-peek-stat"><span>${MONTHS_EN[ui.month]}</span><strong>${stats.done} / ${stats.totalDays} (${stats.pct}%)</strong></div>
                            <div class="nht-peek-stat"><span>Série active</span><strong>🔥 ${habit.streak || 0} j</strong></div>
                            <div class="nht-peek-stat"><span>Record</span><strong>🏆 ${bestStreak} j</strong></div>
                        </div>
                        <div>
                            <span class="nht-peek-label">Calendrier rapide · ${MONTHS_FR[ui.month]} ${ui.year}</span>
                            <div class="nht-peek-mini-days">${miniDays}</div>
                        </div>
                        <div>
                            <label class="nht-peek-label" for="nhtPeekNotes">Notes, déclencheur & protocole</label>
                            <textarea id="nhtPeekNotes" class="nht-peek-notes" placeholder="Ex : Déclencheur (après le réveil), règle minimale, récompense…"
                                oninput="HabitTrackerPro.updateHabitField('${esc(habit.id)}', 'note', this.value)">${esc(habit.note || '')}</textarea>
                        </div>
                    </div>
                    <div class="nht-peek-footer">
                        <button type="button" class="nht-peek-del-btn" onclick="HabitTrackerPro.deleteHabit('${esc(habit.id)}')">Supprimer l'habitude</button>
                        <button type="button" class="nht-peek-done-btn" onclick="HabitTrackerPro.closePeek()">Terminer</button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderSectionHtml(data, saveFn, refreshAllFn) {
        _ctx = { data, save: saveFn, refreshAll: refreshAllFn };
        const seededNow = !data?.habitTrackerMeta?.seededFr9Examples_v1;
        ensureDataModel(data, saveFn);
        if (seededNow && typeof saveFn === 'function') {
            try { saveFn(); } catch (e) { }
        }

        const meta = data.habitTrackerMeta;
        const tp = todayParts();
        const totalDays = daysInMonth(ui.year, ui.month);
        const visibleHabits = getFilteredSortedHabits(data);
        const dailySeriesObj = getMonthDailySeries(data.habits, ui.year, ui.month);

        // Statistiques résumé (Aujourd'hui & Moyenne du mois)
        const todayEntry = dailySeriesObj.series.find(s => s.iso === tp.iso);
        const elapsedDays = (ui.year === tp.year && ui.month === tp.month)
            ? Math.max(tp.day, dailySeriesObj.lastCheckedDay)
            : (dailySeriesObj.lastCheckedDay || totalDays);
        const avgSlice = dailySeriesObj.series.slice(0, Math.max(1, elapsedDays));
        const monthAvgPct = avgSlice.length
            ? Math.round(avgSlice.reduce((acc, s) => acc + s.pct, 0) / avgSlice.length)
            : 0;

        // Colonnes des jours 1st .. 31st
        let dayHeadersHtml = '';
        for (let d = 1; d <= totalDays; d++) {
            const iso = isoFor(ui.year, ui.month, d);
            const isToday = iso === tp.iso;
            const isHi = ui.highlightedDay === d;
            dayHeadersHtml += `
                <th class="nht-col-day ${isToday ? 'is-today' : ''} ${isHi ? 'is-highlighted-day' : ''}" data-day-col="${d}">
                    <div class="nht-day-head-inner" onclick="HabitTrackerPro.focusDayColumn(${d})" title="${d} ${MONTHS_FR[ui.month]} ${ui.year}">
                        ${ICONS.calMini}
                        <span>${ordinalDay(d)}</span>
                    </div>
                </th>
            `;
        }

        // Lignes d'habitudes
        let rowsHtml = '';
        if (visibleHabits.length === 0) {
            rowsHtml = `
                <tr>
                    <td colspan="${totalDays + 2}" class="nht-empty-row">
                        ${data.habits.length === 0
                    ? 'Aucune habitude encore. Cliquez sur <strong>+ New page</strong> ou <strong>New ▾</strong> pour commencer (ou charger les 9 habitudes du modèle).'
                    : 'Aucune habitude ne correspond à votre filtre ou recherche.'}
                    </td>
                </tr>
            `;
        } else {
            rowsHtml = visibleHabits.map(h => {
                const rowStats = getHabitMonthStats(h, ui.year, ui.month);
                let dayCells = '';
                for (let d = 1; d <= totalDays; d++) {
                    const iso = isoFor(ui.year, ui.month, d);
                    const checked = !!(h.checks && h.checks[iso]);
                    const isToday = iso === tp.iso;
                    const isHi = ui.highlightedDay === d;
                    const isFocused = ui.focusedCell && ui.focusedCell.habitId === h.id && ui.focusedCell.iso === iso;
                    dayCells += `
                        <td class="nht-col-day ${isToday ? 'is-today' : ''} ${isHi ? 'is-highlighted-day' : ''} ${isFocused ? 'is-focused' : ''}" data-day-col="${d}">
                            <button type="button" class="nht-chk-cell-btn"
                                onclick="HabitTrackerPro.toggleCell('${esc(h.id)}', '${iso}')"
                                aria-label="${esc(h.name)} — ${ordinalDay(d)}" aria-pressed="${checked ? 'true' : 'false'}">
                                <span class="nht-chk-box ${checked ? 'is-checked' : ''}">
                                    ${checked ? ICONS.check : ''}
                                </span>
                            </button>
                        </td>
                    `;
                }
                return `
                    <tr class="nht-row" data-habit-id="${esc(h.id)}">
                        <td class="nht-col-habit">
                            <div class="nht-habit-cell-inner">
                                <div class="nht-habit-name-wrap" onclick="HabitTrackerPro.openPeek('${esc(h.id)}')" title="${esc(h.name)}">
                                    <span class="nht-habit-name">${esc(h.name)}</span>
                                    ${h.emoji ? `<span class="nht-habit-emoji">${esc(h.emoji)}</span>` : ''}
                                </div>
                                <button type="button" class="nht-open-btn" onclick="HabitTrackerPro.openPeek('${esc(h.id)}')">OPEN</button>
                            </div>
                        </td>
                        ${dayCells}
                        <td class="nht-col-progress">
                            <div class="nht-prog-cell-inner" title="${rowStats.done} / ${rowStats.totalDays} jours en ${MONTHS_FR[ui.month]}">
                                <span class="nht-pct-val">${rowStats.pct}%</span>
                                ${buildProgressRingSvg(rowStats.pct, meta.goalPct)}
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        // Pills de filtre/tri actifs
        const activePills = [];
        if (ui.filter !== 'all') {
            const lbl = ui.filter === 'done_today' ? 'Validées aujourd’hui' : (ui.filter === 'todo_today' ? 'Restantes aujourd’hui' : `≥ ${meta.goalPct}%`);
            activePills.push(`<span class="nht-pill">Filtre : ${lbl} <button type="button" onclick="HabitTrackerPro.setFilter('all')">×</button></span>`);
        }
        if (ui.sort !== 'manual') {
            const lbl = ui.sort === 'progress_desc' ? '% décroissant' : (ui.sort === 'progress_asc' ? '% croissant' : 'A → Z');
            activePills.push(`<span class="nht-pill">Tri : ${lbl} <button type="button" onclick="HabitTrackerPro.setSort('manual')">×</button></span>`);
        }

        // Corps de la vue Monthly Progress (Chart / Calendar / Table)
        let subViewHtml = '';
        if (meta.chartView === 'calendar') {
            subViewHtml = renderCalendarSubViewHtml(dailySeriesObj, meta);
        } else if (meta.chartView === 'table') {
            subViewHtml = renderTableSubViewHtml(dailySeriesObj, meta);
        } else {
            subViewHtml = renderChartSvgHtml(dailySeriesObj, meta);
        }

        // Hauteur de ligne confortable : My Habits grandit naturellement vers le bas et pousse Monthly Progress quand il le rejoint
        const densityCls = visibleHabits.length > 22 ? 'is-dense-md' : '';

        const rootClasses = [
            'nht-root',
            `is-view-${meta.chartView || 'chart'}`,
            meta.monthlyProgressOpen ? '' : 'is-progress-collapsed',
            meta.expanded ? 'is-table-focus' : ''
        ].filter(Boolean).join(' ');

        return `
            <div class="${rootClasses}" id="nhtRoot" onclick="HabitTrackerPro.closeMenus()">
                <!-- 1. FIL D'ARIANE NOTION (Image 1 & 3) -->
                <div class="nht-topbar">
                    <div class="nht-breadcrumbs">
                        <span class="nht-crumb-item"><span>🔥</span><span>Habit Tracker ${ui.year}</span></span>
                        <span class="nht-crumb-sep">/</span>
                        <span class="nht-crumb-item">Monthly Habit Tracker</span>
                        <span class="nht-crumb-sep">/</span>
                        <div class="nht-month-picker-wrap" onclick="event.stopPropagation()">
                            <button type="button" class="nht-month-nav-btn" onclick="HabitTrackerPro.shiftMonth(-1)" title="Mois précédent">‹</button>
                            <button type="button" class="nht-month-btn" onclick="HabitTrackerPro.toggleMenu('month')">
                                <span>${MONTHS_EN[ui.month]}</span>
                                <span style="opacity:0.6;font-size:0.7rem;">▾</span>
                            </button>
                            <button type="button" class="nht-month-nav-btn" onclick="HabitTrackerPro.shiftMonth(1)" title="Mois suivant">›</button>
                            ${renderMonthPopoverHtml()}
                        </div>
                    </div>
                    <div class="nht-topbar-right">
                        <span class="nht-edited-label">${esc(formatRelativeEdited(meta.editedAt))}</span>
                    </div>
                </div>

                <!-- 2. EN-TÊTE "MY HABITS" & BARRE D'OUTILS (Image 1 & 3) -->
                <div class="nht-section-bar">
                    <button type="button" class="nht-title-btn ${ui.habitsCollapsed ? 'is-collapsed' : ''}" onclick="HabitTrackerPro.toggleHabitsCollapse()">
                        <span>My Habits</span>
                        <span class="nht-title-chevron">${ICONS.chevDown}</span>
                    </button>

                    <div class="nht-toolbar" onclick="event.stopPropagation()">
                        <button type="button" class="nht-icon-btn ${ui.filter !== 'all' || ui.openMenu === 'filter' ? 'is-active' : ''}" onclick="HabitTrackerPro.toggleMenu('filter')" title="Filtrer">${ICONS.filter}</button>
                        <button type="button" class="nht-icon-btn ${ui.sort !== 'manual' || ui.openMenu === 'sort' ? 'is-active' : ''}" onclick="HabitTrackerPro.toggleMenu('sort')" title="Trier">${ICONS.sort}</button>
                        <button type="button" class="nht-icon-btn ${ui.openMenu === 'bolt' ? 'is-active' : ''}" onclick="HabitTrackerPro.toggleMenu('bolt')" title="Actions rapides">${ICONS.bolt}</button>
                        ${ui.searchOpen
                ? `<div class="nht-search-inline">${ICONS.search}<input type="text" id="nhtSearchInput" value="${esc(ui.searchQuery)}" placeholder="Rechercher…" oninput="HabitTrackerPro.setSearch(this.value)"><button type="button" class="nht-search-clear" onclick="HabitTrackerPro.toggleSearch(false)">×</button></div>`
                : `<button type="button" class="nht-icon-btn" onclick="HabitTrackerPro.toggleSearch(true)" title="Rechercher">${ICONS.search}</button>`}
                        <button type="button" class="nht-icon-btn ${meta.expanded ? 'is-active' : ''}" onclick="HabitTrackerPro.toggleExpand()" title="Étendre en pleine largeur">${ICONS.expand}</button>
                        <button type="button" class="nht-icon-btn ${ui.openMenu === 'settings' ? 'is-active' : ''}" onclick="HabitTrackerPro.toggleMenu('settings')" title="Paramètres du tracker">${ICONS.sliders}</button>

                        <div class="nht-new-split">
                            <button type="button" class="nht-new-main" onclick="HabitTrackerPro.startInlineAdd()">New</button>
                            <button type="button" class="nht-new-caret" onclick="HabitTrackerPro.toggleMenu('new')" title="Modèles d'habitudes">${ICONS.chevDown}</button>
                        </div>
                        ${renderPopoversHtml(data)}
                    </div>
                </div>

                ${activePills.length ? `<div class="nht-active-pills">${activePills.join('')}</div>` : ''}

                <!-- 3. GRILLE DES HABITUDES (1st..31st + OPEN + ANNEAUX VERTS) -->
                ${!ui.habitsCollapsed ? `
                    <div class="nht-table-wrap">
                        <div class="nht-table-scroll" id="nhtTableScroll">
                            <table class="nht-table ${densityCls} ${meta.compactDays ? 'is-compact' : ''}">
                                <colgroup>
                                    <col class="nht-cg-habit">
                                    ${Array.from({ length: totalDays }, () => '<col class="nht-cg-day">').join('')}
                                    <col class="nht-cg-progress">
                                </colgroup>
                                <thead>
                                    <tr>
                                        <th class="nht-col-habit">
                                            <div class="nht-habit-head-inner">
                                                <span style="display:inline-flex;width:13px;height:13px;opacity:0.75;">${ICONS.textAa}</span>
                                                <span>Habits</span>
                                            </div>
                                        </th>
                                        ${dayHeadersHtml}
                                        <th class="nht-col-progress" title="Progression mensuelle (%)">
                                            <div class="nht-prog-head-inner" onclick="HabitTrackerPro.cycleProgressSort()">
                                                ${ICONS.plusCircle}
                                                <span>Pr...</span>
                                            </div>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rowsHtml}
                                </tbody>
                            </table>
                        </div>

                        ${ui.addingInline
                    ? `
                                <div class="nht-inline-add-bar" onclick="event.stopPropagation()">
                                    <input type="text" id="nhtInlineEmoji" class="nht-inline-emoji-inp" value="🔥" maxlength="4" title="Emoji">
                                    <input type="text" id="nhtInlineName" class="nht-inline-name-inp" placeholder="Nouvelle habitude (ex. Wake up at 5, Lecture 20 min…)"
                                        onkeydown="if(event.key==='Enter'){event.preventDefault();HabitTrackerPro.commitInlineAdd();}else if(event.key==='Escape'){HabitTrackerPro.cancelInlineAdd();}">
                                    <button type="button" class="nht-inline-save-btn" onclick="HabitTrackerPro.commitInlineAdd()">Ajouter</button>
                                    <button type="button" class="nht-inline-cancel-btn" onclick="HabitTrackerPro.cancelInlineAdd()">Annuler</button>
                                </div>
                            `
                    : `
                                <div class="nht-new-page-row" onclick="HabitTrackerPro.startInlineAdd()">
                                    <span class="nht-new-page-plus">+</span>
                                    <span>New page</span>
                                </div>
                            `}
                    </div>
                ` : ''}

                <!-- 4. MONTHLY PROGRESS & GOAL : 80 % + GRAPHIQUE 0%→100% (Image 1, 2 & 3) -->
                <div class="nht-progress-section">
                    <div class="nht-progress-top-row">
                        <div class="nht-progress-titles">
                            <button type="button" class="nht-toggle-heading ${meta.monthlyProgressOpen ? '' : 'is-collapsed'}" onclick="HabitTrackerPro.toggleMonthlyProgress()">
                                <span class="nht-toggle-tri">▼</span>
                                <span class="nht-underline-text">Monthly Progress</span>
                            </button>
                            ${meta.monthlyProgressOpen ? `
                                <div class="nht-goal-heading" onclick="${ui.editingGoal ? '' : 'HabitTrackerPro.startEditGoal()'}" title="Cliquer pour modifier votre objectif mensuel (%)">
                                    ${ui.editingGoal
                    ? `<span class="nht-underline-text">Goal :</span> <input type="number" id="nhtGoalInput" class="nht-goal-edit-inp" min="1" max="100" value="${meta.goalPct}" onkeydown="if(event.key==='Enter'){HabitTrackerPro.commitEditGoal(this.value);}else if(event.key==='Escape'){HabitTrackerPro.cancelEditGoal();}" onblur="HabitTrackerPro.commitEditGoal(this.value)"> <span class="nht-underline-text">%</span>`
                    : `<span class="nht-underline-text">Goal : ${meta.goalPct} %</span>`}
                                </div>
                            ` : ''}
                        </div>
                        <div class="nht-live-summary">
                            ${todayEntry ? `<span class="nht-live-chip ${todayEntry.pct >= meta.goalPct ? 'is-hit' : ''}">Aujourd’hui : <strong>${todayEntry.doneCount}/${todayEntry.totalHabits} (${todayEntry.pct}%)</strong></span>` : ''}
                            <span class="nht-live-chip ${monthAvgPct >= meta.goalPct ? 'is-hit' : ''}">Moyenne ${MONTHS_SHORT[ui.month]} : <strong>${monthAvgPct}%</strong></span>
                            <span class="nht-live-chip">Habitudes : <strong>${data.habits.length}</strong></span>
                        </div>
                    </div>

                    ${meta.monthlyProgressOpen ? `
                        <div class="nht-progress-body">
                            <div class="nht-view-bar">
                                <div class="nht-view-tabs" role="tablist">
                                    <button type="button" class="nht-view-tab ${meta.chartView === 'chart' ? 'is-active' : ''}" onclick="HabitTrackerPro.setChartView('chart')">
                                        ${ICONS.chart}
                                        <span>Chart</span>
                                        ${ICONS.lock}
                                    </button>
                                    <button type="button" class="nht-view-tab ${meta.chartView === 'calendar' ? 'is-active' : ''}" onclick="HabitTrackerPro.setChartView('calendar')">
                                        ${ICONS.calMini}
                                        <span>Calendar</span>
                                    </button>
                                    <button type="button" class="nht-view-tab ${meta.chartView === 'table' ? 'is-active' : ''}" onclick="HabitTrackerPro.setChartView('table')">
                                        ${ICONS.table}
                                        <span>Table</span>
                                    </button>
                                </div>
                                <div class="nht-toolbar" onclick="event.stopPropagation()">
                                    <button type="button" class="nht-icon-btn ${meta.showGoalLine ? 'is-active' : ''}" onclick="HabitTrackerPro.toggleGoalLine()" title="Afficher/masquer la ligne Goal (${meta.goalPct}%)">${ICONS.sliders}</button>
                                    <button type="button" class="nht-icon-btn ${meta.expanded ? 'is-active' : ''}" onclick="HabitTrackerPro.toggleExpand()" title="Agrandir le tableau My Habits">${ICONS.expand}</button>
                                    <div class="nht-new-split">
                                        <button type="button" class="nht-new-main" onclick="HabitTrackerPro.startInlineAdd()">New</button>
                                        <button type="button" class="nht-new-caret" onclick="HabitTrackerPro.toggleMenu('new')" title="Options">${ICONS.chevDown}</button>
                                    </div>
                                </div>
                            </div>

                            ${subViewHtml}
                        </div>
                    ` : ''}
                </div>

                ${renderPeekDrawerHtml(data)}
            </div>
        `;
    }

    function afterMount() {
        const scroller = document.getElementById('nhtTableScroll');
        if (scroller) {
            if (ui.scrollLeft > 0) scroller.scrollLeft = ui.scrollLeft;
            if (ui.scrollTop > 0) scroller.scrollTop = ui.scrollTop;
            if (!scroller.dataset.alignBound) {
                scroller.dataset.alignBound = '1';
                scroller.addEventListener('scroll', alignChartToColumns, { passive: true });
            }
        }
        if (!_resizeAlignBound && typeof window !== 'undefined' && window.addEventListener) {
            _resizeAlignBound = true;
            let rTimer = 0;
            window.addEventListener('resize', () => {
                clearTimeout(rTimer);
                rTimer = setTimeout(alignChartToColumns, 40);
            });
        }
        if (typeof ResizeObserver === 'function') {
            if (_chartResizeObserver) {
                try { _chartResizeObserver.disconnect(); } catch (e) { }
            }
            const wrapEl = document.getElementById('nhtChartWrap');
            if (wrapEl) {
                _lastChartSizeKey = '';
                _chartResizeObserver = new ResizeObserver((entries) => {
                    const ent = entries && entries[0];
                    if (!ent) return;
                    const key = Math.round(ent.contentRect.width) + 'x' + Math.round(ent.contentRect.height);
                    if (key === _lastChartSizeKey) return;
                    _lastChartSizeKey = key;
                    alignChartToColumns();
                });
                _chartResizeObserver.observe(wrapEl);
            }
        }
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(alignChartToColumns);
        } else {
            alignChartToColumns();
        }
        if (ui.addingInline) {
            const inp = document.getElementById('nhtInlineName');
            if (inp) setTimeout(() => inp.focus(), 10);
        }
        if (ui.editingGoal) {
            const gInp = document.getElementById('nhtGoalInput');
            if (gInp) setTimeout(() => { gInp.focus(); gInp.select(); }, 10);
        }
        if (ui.searchOpen) {
            const sInp = document.getElementById('nhtSearchInput');
            if (sInp) {
                sInp.focus();
                try { sInp.setSelectionRange(sInp.value.length, sInp.value.length); } catch (e) { }
            }
        }
    }

    window.HabitTrackerPro = {
        MODEL_HABITS,
        ensureDataModel,
        renderSectionHtml,
        afterMount,
        alignChartToColumns,

        isExpanded: function (data) {
            return !!(data && data.habitTrackerMeta && data.habitTrackerMeta.expanded);
        },

        closeMenus: function () {
            if (!ui.openMenu) return;
            ui.openMenu = null;
            if (_ctx) _ctx.refreshAll();
        },

        toggleMenu: function (name) {
            ui.openMenu = (ui.openMenu === name) ? null : name;
            if (_ctx) _ctx.refreshAll();
        },

        shiftMonth: function (delta) {
            const d = new Date(ui.year, ui.month + delta, 1);
            ui.year = d.getFullYear();
            ui.month = d.getMonth();
            ui.highlightedDay = null;
            ui.openMenu = null;
            ui.scrollLeft = 0;
            if (_ctx) _ctx.refreshAll();
        },

        shiftYear: function (delta) {
            ui.year += delta;
            if (_ctx) _ctx.refreshAll();
        },

        setMonth: function (mIdx) {
            ui.month = mIdx;
            ui.highlightedDay = null;
            ui.openMenu = null;
            ui.scrollLeft = 0;
            if (_ctx) _ctx.refreshAll();
        },

        toggleHabitsCollapse: function () {
            ui.habitsCollapsed = !ui.habitsCollapsed;
            if (_ctx) _ctx.refreshAll();
        },

        toggleMonthlyProgress: function () {
            if (!_ctx) return;
            ensureDataModel(_ctx.data);
            _ctx.data.habitTrackerMeta.monthlyProgressOpen = !_ctx.data.habitTrackerMeta.monthlyProgressOpen;
            saveAndRerender(true);
        },

        setChartView: function (view) {
            if (!_ctx) return;
            ensureDataModel(_ctx.data);
            _ctx.data.habitTrackerMeta.chartView = view;
            saveAndRerender(true);
        },

        toggleExpand: function () {
            if (!_ctx) return;
            ensureDataModel(_ctx.data);
            _ctx.data.habitTrackerMeta.expanded = !_ctx.data.habitTrackerMeta.expanded;
            saveAndRerender(true);
        },

        toggleGoalLine: function () {
            if (!_ctx) return;
            ensureDataModel(_ctx.data);
            _ctx.data.habitTrackerMeta.showGoalLine = !_ctx.data.habitTrackerMeta.showGoalLine;
            ui.openMenu = null;
            saveAndRerender(true);
        },

        toggleCompactDays: function () {
            if (!_ctx) return;
            ensureDataModel(_ctx.data);
            _ctx.data.habitTrackerMeta.compactDays = !_ctx.data.habitTrackerMeta.compactDays;
            ui.openMenu = null;
            saveAndRerender(true);
        },

        setFilter: function (flt) {
            ui.filter = flt || 'all';
            ui.openMenu = null;
            if (_ctx) _ctx.refreshAll();
        },

        setSort: function (srt) {
            ui.sort = srt || 'manual';
            ui.openMenu = null;
            if (_ctx) _ctx.refreshAll();
        },

        cycleProgressSort: function () {
            ui.sort = ui.sort === 'progress_desc' ? 'progress_asc' : (ui.sort === 'progress_asc' ? 'manual' : 'progress_desc');
            if (_ctx) _ctx.refreshAll();
        },

        toggleSearch: function (open) {
            ui.searchOpen = !!open;
            if (!ui.searchOpen) ui.searchQuery = '';
            ui.openMenu = null;
            if (_ctx) _ctx.refreshAll();
        },

        setSearch: function (val) {
            ui.searchQuery = String(val || '');
            if (_ctx) _ctx.refreshAll();
        },

        toggleCell: function (habitId, iso) {
            if (!_ctx) return;
            const h = _ctx.data.habits.find(x => x.id === habitId);
            if (!h) return;
            if (!h.checks || typeof h.checks !== 'object') h.checks = {};
            if (h.checks[iso]) {
                delete h.checks[iso];
            } else {
                h.checks[iso] = true;
            }
            ui.focusedCell = { habitId, iso };
            markEdited();
            saveAndRerender(true);
        },

        focusDayColumn: function (dayNum) {
            ui.highlightedDay = (ui.highlightedDay === dayNum) ? null : dayNum;
            if (_ctx) _ctx.refreshAll();
            setTimeout(() => {
                const scroller = document.getElementById('nhtTableScroll');
                const col = document.querySelector(`th[data-day-col="${dayNum}"]`);
                if (scroller && col) {
                    const targetLeft = Math.max(0, col.offsetLeft - 280);
                    scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
                    ui.scrollLeft = targetLeft;
                }
            }, 30);
        },

        startInlineAdd: function () {
            ui.habitsCollapsed = false;
            ui.addingInline = true;
            ui.openMenu = null;
            if (_ctx) _ctx.refreshAll();
        },

        cancelInlineAdd: function () {
            ui.addingInline = false;
            if (_ctx) _ctx.refreshAll();
        },

        commitInlineAdd: function () {
            if (!_ctx) return;
            const nameInp = document.getElementById('nhtInlineName');
            const emojiInp = document.getElementById('nhtInlineEmoji');
            const name = nameInp ? nameInp.value.trim() : '';
            if (!name) {
                if (nameInp) nameInp.focus();
                return;
            }
            const emoji = (emojiInp && emojiInp.value.trim()) || inferDefaultEmoji(name);
            _ctx.data.habits.push({
                id: 'h_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                name,
                emoji,
                checks: {},
                note: '',
                streak: 0,
                lastDone: '',
                createdAt: new Date().toISOString()
            });
            ui.addingInline = false;
            markEdited();
            saveAndRerender(true);
            setTimeout(() => {
                const scroller = document.getElementById('nhtTableScroll');
                if (scroller) {
                    scroller.scrollTop = scroller.scrollHeight;
                    ui.scrollTop = scroller.scrollTop;
                }
            }, 20);
        },

        quickAddModel: function (idx) {
            if (!_ctx) return;
            const m = MODEL_HABITS[idx];
            if (!m) return;
            _ctx.data.habits.push({
                id: 'h_' + Date.now() + '_' + idx,
                name: m.name,
                emoji: m.emoji,
                checks: {},
                note: '',
                streak: 0,
                lastDone: '',
                createdAt: new Date().toISOString()
            });
            ui.openMenu = null;
            markEdited();
            saveAndRerender(true);
        },

        loadModelHabits: function () {
            if (!_ctx) return;
            const existingNames = new Set(_ctx.data.habits.map(h => String(h.name || '').trim().toLowerCase()));
            let added = 0;
            MODEL_HABITS.forEach((m, idx) => {
                if (!existingNames.has(m.name.toLowerCase())) {
                    _ctx.data.habits.push({
                        id: 'hm_' + Date.now() + '_' + idx,
                        name: m.name,
                        emoji: m.emoji,
                        checks: {},
                        note: '',
                        streak: 0,
                        lastDone: '',
                        createdAt: new Date().toISOString()
                    });
                    added++;
                }
            });
            ui.openMenu = null;
            if (added > 0) {
                markEdited();
                saveAndRerender(true);
            } else {
                if (_ctx) _ctx.refreshAll();
            }
        },

        checkAllToday: function (state) {
            if (!_ctx) return;
            const today = todayParts().iso;
            _ctx.data.habits.forEach(h => {
                if (!h.checks) h.checks = {};
                if (state) h.checks[today] = true;
                else delete h.checks[today];
            });
            ui.openMenu = null;
            markEdited();
            saveAndRerender(true);
        },

        clearCurrentMonth: function () {
            if (!_ctx) return;
            if (!confirm(`Effacer toutes les cases cochées de ${MONTHS_FR[ui.month]} ${ui.year} ?`)) return;
            const totalDays = daysInMonth(ui.year, ui.month);
            _ctx.data.habits.forEach(h => {
                if (!h.checks) return;
                for (let d = 1; d <= totalDays; d++) {
                    delete h.checks[isoFor(ui.year, ui.month, d)];
                }
            });
            ui.openMenu = null;
            markEdited();
            saveAndRerender(true);
        },

        startEditGoal: function () {
            ui.editingGoal = true;
            ui.openMenu = null;
            if (_ctx) _ctx.refreshAll();
        },

        cancelEditGoal: function () {
            ui.editingGoal = false;
            if (_ctx) _ctx.refreshAll();
        },

        commitEditGoal: function (val) {
            if (!_ctx) return;
            const num = Math.max(1, Math.min(100, parseInt(val, 10) || 80));
            ensureDataModel(_ctx.data);
            _ctx.data.habitTrackerMeta.goalPct = num;
            ui.editingGoal = false;
            markEdited();
            saveAndRerender(true);
        },

        openPeek: function (habitId) {
            ui.peekHabitId = habitId;
            ui.openMenu = null;
            if (_ctx) _ctx.refreshAll();
        },

        closePeek: function () {
            ui.peekHabitId = null;
            if (_ctx) _ctx.refreshAll();
        },

        updateHabitField: function (habitId, field, value) {
            if (!_ctx) return;
            const h = _ctx.data.habits.find(x => x.id === habitId);
            if (!h) return;
            h[field] = String(value == null ? '' : value);
            markEdited();
            _ctx.save();
            // Mettre à jour visuellement la ligne dans le tableau en direct sans fermer le tiroir
            const row = document.querySelector(`tr[data-habit-id="${CSS.escape(habitId)}"]`);
            if (row) {
                const nameEl = row.querySelector('.nht-habit-name');
                if (nameEl && field === 'name') nameEl.textContent = h.name;
                if (field === 'emoji') {
                    let emojiEl = row.querySelector('.nht-habit-emoji');
                    if (h.emoji) {
                        if (!emojiEl) {
                            emojiEl = document.createElement('span');
                            emojiEl.className = 'nht-habit-emoji';
                            const wrap = row.querySelector('.nht-habit-name-wrap');
                            if (wrap) wrap.appendChild(emojiEl);
                        }
                        emojiEl.textContent = h.emoji;
                    } else if (emojiEl) {
                        emojiEl.remove();
                    }
                }
            }
        },

        pickHabitEmoji: function (habitId, emoji) {
            if (!_ctx) return;
            const h = _ctx.data.habits.find(x => x.id === habitId);
            if (!h) return;
            h.emoji = emoji;
            markEdited();
            saveAndRerender(true);
        },

        deleteHabit: function (habitId) {
            if (!_ctx) return;
            const h = _ctx.data.habits.find(x => x.id === habitId);
            if (!h) return;
            if (!confirm(`Supprimer l'habitude « ${h.name} » et son historique ?`)) return;
            _ctx.data.habits = _ctx.data.habits.filter(x => x.id !== habitId);
            if (ui.peekHabitId === habitId) ui.peekHabitId = null;
            markEdited();
            saveAndRerender(true);
        },

        showChartTip: function (evt, dayNum) {
            if (!_ctx) return;
            const tip = document.getElementById('nhtChartTooltip');
            const wrap = document.getElementById('nhtChartWrap');
            if (!tip || !wrap) return;
            const daily = getMonthDailySeries(_ctx.data.habits, ui.year, ui.month);
            const s = daily.series[dayNum - 1];
            if (!s) return;
            const goal = _ctx.data.habitTrackerMeta.goalPct;
            const statusTxt = s.pct >= goal ? `✓ Objectif ${goal}% atteint` : `Objectif : ${goal}%`;
            tip.innerHTML = `
                <div><strong>${esc(s.frLabel)}</strong></div>
                <div>${s.doneCount} / ${s.totalHabits} habitudes · <strong>${s.pct}%</strong></div>
                <div style="color:${s.pct >= goal ? '#6ee097' : '#9b9b9b'};font-size:0.71rem;">${statusTxt}</div>
            `;
            tip.classList.add('is-show');
            this.moveChartTip(evt);
        },

        moveChartTip: function (evt) {
            const tip = document.getElementById('nhtChartTooltip');
            const wrap = document.getElementById('nhtChartWrap');
            if (!tip || !wrap || !evt) return;
            const rect = wrap.getBoundingClientRect();
            const x = Math.max(70, Math.min(rect.width - 70, evt.clientX - rect.left));
            const y = Math.max(54, evt.clientY - rect.top - 12);
            tip.style.left = `${x}px`;
            tip.style.top = `${y}px`;
        },

        hideChartTip: function () {
            const tip = document.getElementById('nhtChartTooltip');
            if (tip) tip.classList.remove('is-show');
        }
    };
})();
