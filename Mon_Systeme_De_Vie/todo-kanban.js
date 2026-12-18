// ==========================================================================
// MY REALITY · TO-DO HQ — JIRA DARK MODE ENTERPRISE EDITION
// Fidèle à la capture Jira Dark (#1d2125 / #161a1d / #22272b / #579dff)
// - Zéro balise <main>/<header>/<footer>/<nav> (zéro collision CSS globale)
// - 5 colonnes : BONUS · NORMAL · IMPORTANT · URGENT · TERMINÉ ✓
// - Cartes Jira authentiques : titre, badge épique coloré, icône type + clé
//   MR-XXX, drapeau ambre (flag), sous-tâches, chevron priorité, avatar pôle
// - Glisser-Déposer Pointer Events ultra-fluide entre colonnes + réordonnancement
// - Vues : Tableau Kanban · Chronologie · Rapports · Tickets · Corbeille
// ==========================================================================
(function () {
    'use strict';

    const COLUMNS = [
        { id: 'bonus',     label: 'BONUS',     shortLabel: 'Bonus',     color: '#8f7ee7', next: 'normal' },
        { id: 'normal',    label: 'NORMAL',    shortLabel: 'Normal',    color: '#4c9aff', next: 'important' },
        { id: 'important', label: 'IMPORTANT', shortLabel: 'Important', color: '#d9a441', next: 'urgent' },
        { id: 'urgent',    label: 'URGENT',    shortLabel: 'Urgent',    color: '#e05252', next: 'done' },
        { id: 'done',      label: 'TERMINÉ',   shortLabel: 'Terminé',   color: '#38a878', next: null, isDone: true }
    ];
    const COL_MAP = {};
    COLUMNS.forEach(c => { COL_MAP[c.id] = c; });
    const VALID_STATUSES = COLUMNS.map(c => c.id);
    const STATUS_RANK = { bonus: 1, normal: 2, important: 3, urgent: 4, done: 0 };

    const SPACES = [
        { id: 'Siège',      label: 'Direction',  badge: 'DIRECTION',  initials: 'DI', bg: '#579dff', fg: '#1d2125', avBg: '#0c66e4' },
        { id: 'Produit',    label: 'Produit',    badge: 'PRODUIT',    initials: 'PR', bg: '#9f8fef', fg: '#1d2125', avBg: '#6e5dc6' },
        { id: 'Ingénierie', label: 'Opérations', badge: 'OPÉRATIONS', initials: 'OP', bg: '#4bce97', fg: '#1d2125', avBg: '#1f845a' },
        { id: 'Perso',      label: 'Personnel',  badge: 'PERSONNEL',  initials: 'PE', bg: '#e2b203', fg: '#1d2125', avBg: '#b38600' }
    ];
    const SPACE_MAP = {};
    SPACES.forEach(s => { SPACE_MAP[s.id] = s; });

    const TAG_PALETTE = [
        { bg: '#579dff', fg: '#1d2125' }, // Jira Blue (BILLING)
        { bg: '#4bce97', fg: '#1d2125' }, // Jira Green (ACCOUNTS)
        { bg: '#9f8fef', fg: '#1d2125' }, // Jira Purple (FORMS)
        { bg: '#e2b203', fg: '#1d2125' }, // Jira Yellow (FEEDBACK)
        { bg: '#f87168', fg: '#1d2125' }, // Jira Red
        { bg: '#6cc3e0', fg: '#1d2125' }  // Jira Teal
    ];

    const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const WDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

    const now0 = new Date();
    const ui = {
        view: 'board', // 'board' | 'issues' | 'timeline' | 'reports' | 'trash' | 'inspiration'
        space: 'all',
        filter: 'all', // 'all' | 'today' | 'overdue' | 'flagged' | 'undated'
        tagFilter: 'all',
        sort: 'manual', // 'manual' | 'due' | 'priority' | 'name'
        searchQuery: '',
        inspFilter: 'all',
        inspSearch: '',
        openMenu: null,
        creatingCol: null,
        createModalOpen: false,
        editingId: null,
        showInsightsBar: false,
        compactCards: false,
        sidebarCollapsed: false,
        calYear: now0.getFullYear(),
        calMonth: now0.getMonth()
    };

    const drag = {
        active: false, moved: false, taskId: null,
        startX: 0, startY: 0, offsetX: 0, offsetY: 0, cardWidth: 240,
        ghostEl: null, sourceEl: null, hoverKey: null
    };

    let _ctx = null;

    // ---------------------------------------------------------------- Utils
    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function pad2(n) { return String(n).padStart(2, '0'); }
    function isoOf(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
    function todayIso() { return isoOf(new Date()); }
    function parseIso(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
        const p = iso.split('-').map(Number);
        return new Date(p[0], p[1] - 1, p[2]);
    }
    function addDaysIso(iso, n) {
        const d = parseIso(iso) || new Date();
        d.setDate(d.getDate() + n);
        return isoOf(d);
    }
    function shortDate(iso) {
        const d = parseIso(iso);
        if (!d) return '';
        try { return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); } catch (e) { return iso; }
    }
    function relDate(iso) {
        const t = todayIso();
        if (iso === t) return "Aujourd'hui";
        if (iso === addDaysIso(t, 1)) return 'Demain';
        if (iso === addDaysIso(t, -1)) return 'Hier';
        return shortDate(iso);
    }
    function tagStyle(label) {
        let h = 0;
        const s = String(label || '');
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
        return TAG_PALETTE[h % TAG_PALETTE.length];
    }
    function spaceOf(t) { return SPACE_MAP[t.space] || SPACE_MAP['Siège']; }
    function findTask(idStr) {
        if (!_ctx) return null;
        return _ctx.getList().find(t => String(t.id) === String(idStr)) || null;
    }

    // --------------------------------------------------- Carnet d'Inspiration
    const INSP_STORAGE_KEY = 'my_reality_inspiration_sparks_v1';
    const INSP_TAGS = ['Idée', 'Pensée', 'Passion', 'Principe'];
    const INSP_TAG_STYLE = {
        'Idée':     { bg: 'rgba(87, 157, 255, 0.16)', fg: '#8ab8ff', bd: 'rgba(87, 157, 255, 0.38)' },
        'Pensée':   { bg: 'rgba(159, 143, 239, 0.16)', fg: '#c4b8ff', bd: 'rgba(159, 143, 239, 0.38)' },
        'Passion':  { bg: 'rgba(216, 190, 138, 0.16)', fg: '#f0d7a2', bd: 'rgba(216, 190, 138, 0.44)' },
        'Principe': { bg: 'rgba(75, 206, 151, 0.16)', fg: '#7ee2b8', bd: 'rgba(75, 206, 151, 0.38)' }
    };

    function readInspirations() {
        try {
            const raw = localStorage.getItem(INSP_STORAGE_KEY);
            if (raw != null) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed.filter(x => x && typeof x === 'object');
            }
        } catch (e) { }
        // Migration transparente depuis l'ancien stockage Nutrition Mentale (devperso)
        let migrated = null;
        try {
            const dpRaw = localStorage.getItem('my_reality_devperso_v1');
            if (dpRaw) {
                const dp = JSON.parse(dpRaw);
                const legacy = dp && dp.proStudio && dp.proStudio.nutrition && dp.proStudio.nutrition.sparks;
                if (Array.isArray(legacy) && legacy.length) {
                    migrated = legacy.map(s => ({
                        id: String(s.id || ('sp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))),
                        tag: INSP_TAGS.includes(s.tag) ? s.tag : 'Idée',
                        text: String(s.text || ''),
                        date: String(s.date || todayIso()),
                        converted: !!s.converted
                    }));
                }
            }
        } catch (e) { }
        const seeded = migrated || [
            {
                id: 'sp_1',
                tag: 'Principe',
                text: 'Nourrir son esprit chaque matin avant d’absorber le bruit extérieur.',
                date: todayIso(),
                converted: false
            }
        ];
        writeInspirations(seeded);
        return seeded;
    }

    function writeInspirations(list) {
        try {
            localStorage.setItem(INSP_STORAGE_KEY, JSON.stringify(Array.isArray(list) ? list : []));
        } catch (e) { }
    }

    function normalizeList(list) {
        if (!Array.isArray(list)) return [];
        let maxNum = 100;
        list.forEach(item => {
            if (item && typeof item.code === 'string') {
                const m = item.code.match(/(\d+)$/);
                if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
            }
        });
        list.forEach((item, idx) => {
            if (!item || typeof item !== 'object') return;
            if (!['normal', 'high', 'critical'].includes(item.priority)) item.priority = 'normal';
            if (!VALID_STATUSES.includes(item.status)) {
                if (item.done || item.status === 'done') item.status = 'done';
                else if (item.status === 'review') item.status = 'urgent';
                else if (item.status === 'in_progress') item.status = 'important';
                else if (item.priority === 'critical') item.status = 'urgent';
                else if (item.priority === 'high') item.status = 'important';
                else item.status = 'normal';
            }
            item.done = (item.status === 'done');
            if (typeof item.text !== 'string') item.text = String(item.text || '');
            if (typeof item.tag !== 'string') item.tag = '';
            if (typeof item.space !== 'string' || !SPACE_MAP[item.space]) item.space = 'Siège';
            if (typeof item.dueDate !== 'string') item.dueDate = '';
            if (typeof item.notes !== 'string') item.notes = '';
            if (!Array.isArray(item.subtasks)) item.subtasks = [];
            if (typeof item.starred !== 'boolean') item.starred = false;
            if (typeof item.trashed !== 'boolean') item.trashed = false;
            if (!item.createdAt) item.createdAt = new Date().toISOString();
            if (!item.code || typeof item.code !== 'string') {
                maxNum += 1;
                item.code = `MR-${maxNum}`;
            }
        });
        return list;
    }

    // ---------------------------------------------------------------- Icons (Atlassian style)
    const ICO = {
        grid9: '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3" cy="3" r="1.3"/><circle cx="8" cy="3" r="1.3"/><circle cx="13" cy="3" r="1.3"/><circle cx="3" cy="8" r="1.3"/><circle cx="8" cy="8" r="1.3"/><circle cx="13" cy="8" r="1.3"/><circle cx="3" cy="13" r="1.3"/><circle cx="8" cy="13" r="1.3"/><circle cx="13" cy="13" r="1.3"/></svg>',
        jiraMark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84a.84.84 0 0 0-.84-.84h-9.63zM6.77 6.8a4.362 4.362 0 0 0 4.34 4.34h1.8v1.72a4.362 4.362 0 0 0 4.34 4.34V7.63a.84.84 0 0 0-.83-.83H6.77zM2 11.6c0 2.4 1.95 4.34 4.35 4.35h1.78v1.71c.01 2.39 1.95 4.34 4.35 4.34v-9.57a.84.84 0 0 0-.84-.83H2z"/></svg>',
        chevDown: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 6 8 10 12 6"/></svg>',
        chevL: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="10 3.5 5.5 8 10 12.5"/></svg>',
        chevR: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 3.5 10.5 8 6 12.5"/></svg>',
        search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><line x1="10.5" y1="10.5" x2="14" y2="14"/></svg>',
        bell: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 6.5a3.8 3.8 0 0 1 7.6 0c0 3 1.2 4.2 1.7 4.7H2.5c.5-.5 1.7-1.7 1.7-4.7z"/><path d="M6.6 13.2a1.5 1.5 0 0 0 2.8 0"/></svg>',
        gear: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="2.4"/><path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1"/></svg>',
        timeline: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="2" y1="4" x2="9" y2="4"/><line x1="5" y1="8" x2="14" y2="8"/><line x1="3" y1="12" x2="11" y2="12"/></svg>',
        board: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2" y="2.2" width="3.5" height="11.6" rx="0.8"/><rect x="6.3" y="2.2" width="3.4" height="8" rx="0.8"/><rect x="10.5" y="2.2" width="3.5" height="5.4" rx="0.8"/></svg>',
        reports: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 13.5V2.5"/><path d="M2.2 13.5h11.6"/><path d="M5 10.5l2.5-3 2.5 1.8 3.2-4.3"/></svg>',
        issues: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="2.2" y="2.5" width="11.6" height="11" rx="1.6"/><line x1="5" y1="6" x2="11" y2="6"/><line x1="5" y1="9" x2="11" y2="9"/><line x1="5" y1="11.5" x2="8.5" y2="11.5"/></svg>',
        layers: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="8 2 14 5.5 8 9 2 5.5 8 2"/><polyline points="2 8.8 8 12.2 14 8.8"/></svg>',
        clock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="5.6"/><path d="M8 4.8V8l2.2 1.3"/></svg>',
        alert: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2l6 11H2l6-11z"/><line x1="8" y1="6.4" x2="8" y2="9.4"/><circle cx="8" cy="11.4" r="0.6" fill="currentColor"/></svg>',
        flag: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 2v12h1.4V9.3h7.8l-1.5-3.1 1.5-3.1H4.4V2H3z"/></svg>',
        trash: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5h11"/><path d="M6 4.5V3h4v1.5"/><path d="M4 4.5l.7 9h6.6l.7-9"/></svg>',
        bolt: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="9 1.6 3.3 9 8 9 7 14.4 12.7 7 8 7 9 1.6"/></svg>',
        star: '<svg viewBox="0 0 16 16" fill="currentColor"><polygon points="8 1.8 9.9 5.7 14.2 6.3 11.1 9.3 11.8 13.6 8 11.6 4.2 13.6 4.9 9.3 1.8 6.3 6.1 5.7 8 1.8"/></svg>',
        starO: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><polygon points="8 1.8 9.9 5.7 14.2 6.3 11.1 9.3 11.8 13.6 8 11.6 4.2 13.6 4.9 9.3 1.8 6.3 6.1 5.7 8 1.8"/></svg>',
        expand: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="10 2.5 13.5 2.5 13.5 6"/><polyline points="6 13.5 2.5 13.5 2.5 10"/><line x1="13.5" y1="2.5" x2="9.2" y2="6.8"/><line x1="2.5" y1="13.5" x2="6.8" y2="9.2"/></svg>',
        more: '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3.5" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12.5" cy="8" r="1.2"/></svg>',
        sliders: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="2.5" y1="5" x2="13.5" y2="5"/><circle cx="6" cy="5" r="1.4" fill="#1d2125"/><line x1="2.5" y1="11" x2="13.5" y2="11"/><circle cx="10.2" cy="11" r="1.4" fill="#1d2125"/></svg>',
        check: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 6.2 4.8 9 10 3"/></svg>',
        plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="8" y1="3" x2="8" y2="13"/><line x1="3" y1="8" x2="13" y2="8"/></svg>',
        close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><line x1="4" y1="4" x2="12" y2="12"/><line x1="12" y1="4" x2="4" y2="12"/></svg>',
        subtask: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="4.2" height="4.2" rx="0.8"/><rect x="9.8" y="9.3" width="4.2" height="4.2" rx="0.8"/><path d="M4.1 6.7v4.7h5.7"/></svg>',
        arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="8" x2="13" y2="8"/><polyline points="9 4 13 8 9 12"/></svg>',
        spark: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 1.6l1.55 4.25L13.8 7.4l-4.25 1.55L8 13.2l-1.55-4.25L2.2 7.4l4.25-1.55L8 1.6z"/></svg>'
    };

    function issueTypeIconHtml(status) {
        if (status === 'urgent') {
            return '<span class="jra-type-ico is-bug" title="Urgent"><svg viewBox="0 0 12 12" fill="currentColor"><circle cx="6" cy="6" r="2.6"/></svg></span>';
        }
        if (status === 'important') {
            return '<span class="jra-type-ico is-task" title="Important"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="2.5 6.3 5 8.8 9.5 3.4"/></svg></span>';
        }
        if (status === 'done') {
            return '<span class="jra-type-ico is-story" title="Terminé"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="2.5 6.3 5 8.8 9.5 3.4"/></svg></span>';
        }
        return '<span class="jra-type-ico is-story" title="Tâche"><svg viewBox="0 0 12 12" fill="currentColor"><path d="M3.2 2h5.6a.7.7 0 0 1 .7.7v7.5L6 8.3 2.5 10.2V2.7a.7.7 0 0 1 .7-.7z"/></svg></span>';
    }

    function priorityGlyphHtml(status) {
        if (status === 'urgent') {
            return '<span class="jra-prio-ico is-urgent" title="Priorité : Urgent"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 8 8 4 12 8"/><polyline points="4 12.5 8 8.5 12 12.5"/></svg></span>';
        }
        if (status === 'important') {
            return '<span class="jra-prio-ico is-important" title="Priorité : Important"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 10 8 5.5 12 10"/></svg></span>';
        }
        if (status === 'bonus') {
            return '<span class="jra-prio-ico is-bonus" title="Priorité : Bonus"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 6 8 10.5 12 6"/></svg></span>';
        }
        if (status === 'done') {
            return '<span class="jra-prio-ico is-done" title="Terminé"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3.5 8.5 6.7 11.5 12.5 4.8"/></svg></span>';
        }
        return '<span class="jra-prio-ico is-normal" title="Priorité : Normal"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3.5" y1="6" x2="12.5" y2="6"/><line x1="3.5" y1="10" x2="12.5" y2="10"/></svg></span>';
    }

    // --------------------------------------------------------- Drag & Drop
    function cleanupDragVisuals() {
        if (drag.ghostEl) { try { drag.ghostEl.remove(); } catch (e) { } drag.ghostEl = null; }
        if (drag.sourceEl) { drag.sourceEl.classList.remove('is-drag-source'); drag.sourceEl = null; }
        if (typeof document !== 'undefined' && document.querySelectorAll) {
            document.querySelectorAll('.jra-col.is-dragover, .jra-cal-cell.is-dragover').forEach(el => el.classList.remove('is-dragover'));
            if (document.body && document.body.style) document.body.style.userSelect = '';
        }
        drag.active = false; drag.moved = false; drag.taskId = null; drag.hoverKey = null;
    }

    function dropTargetAt(x, y) {
        const hits = document.elementsFromPoint(x, y);
        for (let i = 0; i < hits.length; i++) {
            const el = hits[i];
            if (!el.closest) continue;
            const col = el.closest('.jra-col[data-col]');
            if (col) return { el: col, type: 'col', value: col.getAttribute('data-col') };
            const day = el.closest('.jra-cal-cell[data-day]');
            if (day) return { el: day, type: 'day', value: day.getAttribute('data-day') };
        }
        return null;
    }

    function handleGlobalPointerMove(ev) {
        if (window.TodoAgendaDrop && typeof window.TodoAgendaDrop.isActive === 'function' && window.TodoAgendaDrop.isActive()) {
            if (drag.active) cleanupDragVisuals();
            return;
        }
        if (!drag.active || !drag.taskId) return;
        const dx = ev.clientX - drag.startX;
        const dy = ev.clientY - drag.startY;
        if (!drag.moved) {
            if (Math.hypot(dx, dy) < 6) return;
            drag.moved = true;
            if (drag.sourceEl) drag.sourceEl.classList.add('is-drag-source');
            document.body.style.userSelect = 'none';
            const ghost = document.createElement('div');
            ghost.className = 'jra-drag-ghost';
            ghost.style.width = `${Math.min(drag.cardWidth, 290)}px`;
            const t = findTask(drag.taskId);
            ghost.innerHTML = `<div class="jra-dg-title">${esc(t ? (t.text || 'Sans titre') : 'Tâche')}</div><div class="jra-dg-code">${esc(t ? t.code : '')}</div>`;
            document.body.appendChild(ghost);
            drag.ghostEl = ghost;
        }
        if (drag.ghostEl) {
            drag.ghostEl.style.left = `${ev.clientX - Math.min(drag.offsetX, 260)}px`;
            drag.ghostEl.style.top = `${ev.clientY - drag.offsetY}px`;
        }
        const target = dropTargetAt(ev.clientX, ev.clientY);
        const key = target ? `${target.type}:${target.value}` : null;
        if (key !== drag.hoverKey) {
            document.querySelectorAll('.jra-col.is-dragover, .jra-cal-cell.is-dragover').forEach(el => el.classList.remove('is-dragover'));
            if (target) target.el.classList.add('is-dragover');
            drag.hoverKey = key;
        }
    }

    function handleGlobalPointerUp(ev) {
        if (window.TodoAgendaDrop && typeof window.TodoAgendaDrop.isActive === 'function' && window.TodoAgendaDrop.isActive()) {
            if (drag.active) cleanupDragVisuals();
            return;
        }
        if (!drag.active) return;
        const wasMoved = drag.moved;
        const taskId = drag.taskId;
        let target = null;
        let insertBeforeId = null;
        if (wasMoved) {
            target = dropTargetAt(ev.clientX, ev.clientY);
            if (target && target.type === 'col') {
                const hits = document.elementsFromPoint(ev.clientX, ev.clientY);
                for (let i = 0; i < hits.length; i++) {
                    const cEl = hits[i].closest ? hits[i].closest('.jra-card[data-task-id]') : null;
                    if (cEl && cEl.getAttribute('data-task-id') !== taskId) {
                        const r = cEl.getBoundingClientRect();
                        if (ev.clientY < r.top + r.height / 2) insertBeforeId = cEl.getAttribute('data-task-id');
                        else {
                            const nxt = cEl.nextElementSibling;
                            if (nxt && nxt.classList && nxt.classList.contains('jra-card')) insertBeforeId = nxt.getAttribute('data-task-id');
                        }
                        break;
                    }
                }
            }
        }
        cleanupDragVisuals();
        if (wasMoved && taskId && target) {
            if (target.type === 'col' && VALID_STATUSES.includes(target.value)) {
                window.TodoKanbanPro.moveTask(taskId, target.value, insertBeforeId);
            } else if (target.type === 'day') {
                window.TodoKanbanPro.setDue(taskId, target.value);
            }
            window.__tkbSuppressClickUntil = Date.now() + 200;
        }
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('pointermove', handleGlobalPointerMove);
        window.addEventListener('pointerup', handleGlobalPointerUp);
        window.addEventListener('pointercancel', cleanupDragVisuals);
    }

    // ------------------------------------------------------------ Filtering
    function activeList(raw) { return raw.filter(t => !t.trashed); }

    function allTags(raw) {
        const set = new Set();
        activeList(raw).forEach(t => { if (t.tag && t.tag.trim()) set.add(t.tag.trim()); });
        return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
    }

    function filteredList(raw) {
        const t0 = todayIso();
        let list = activeList(raw);
        if (ui.space !== 'all') list = list.filter(t => t.space === ui.space);
        if (ui.tagFilter !== 'all') list = list.filter(t => (t.tag || '').trim() === ui.tagFilter);
        if (ui.filter === 'flagged') list = list.filter(t => t.starred);
        else if (ui.filter === 'overdue') list = list.filter(t => t.status !== 'done' && t.dueDate && t.dueDate < t0);
        else if (ui.filter === 'today') list = list.filter(t => t.dueDate === t0);
        else if (ui.filter === 'undated') list = list.filter(t => !t.dueDate);

        const q = ui.searchQuery.trim().toLowerCase();
        if (q) {
            list = list.filter(t =>
                (t.text || '').toLowerCase().includes(q) ||
                (t.code || '').toLowerCase().includes(q) ||
                (t.tag || '').toLowerCase().includes(q) ||
                (t.notes || '').toLowerCase().includes(q) ||
                spaceOf(t).label.toLowerCase().includes(q));
        }

        if (ui.sort === 'due') {
            list = list.slice().sort((a, b) => {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return a.dueDate.localeCompare(b.dueDate);
            });
        } else if (ui.sort === 'priority') {
            list = list.slice().sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0) || (STATUS_RANK[b.status] || 0) - (STATUS_RANK[a.status] || 0));
        } else if (ui.sort === 'name') {
            list = list.slice().sort((a, b) => String(a.text).localeCompare(String(b.text), 'fr'));
        }
        return list;
    }

    function persistAndRender() {
        if (!_ctx) return;
        _ctx.save();
        if (typeof _ctx.updateBadge === 'function') _ctx.updateBadge();
        render(_ctx);
    }
    function rerender() { if (_ctx) render(_ctx); }

    // -------------------------------------------------------- Render: Topbar
    function renderTopbar(raw) {
        const act = activeList(raw);
        const t0 = todayIso();
        const alertCnt = act.filter(t => t.status !== 'done' && (t.status === 'urgent' || (t.dueDate && t.dueDate < t0))).length;
        return `
            <div class="jra-topbar">
                <div class="jra-tb-left">
                    <div class="jra-tb-links">
                        <button type="button" class="jra-tb-link ${ui.view === 'issues' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('issues')">Vos tâches</button>
                        <button type="button" class="jra-tb-link ${ui.view === 'board' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('board')"><span>Tableau</span>${ICO.chevDown}</button>
                        <button type="button" class="jra-tb-link ${ui.view === 'timeline' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('timeline')"><span>Chronologie</span>${ICO.chevDown}</button>
                        <button type="button" class="jra-tb-link ${ui.view === 'reports' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('reports')"><span>Rapports</span>${ICO.chevDown}</button>
                    </div>
                    <button type="button" class="jra-create-btn" onclick="TodoKanbanPro.openCreateModal()">Créer</button>
                </div>

                <div class="jra-tb-center">To-Do Liste Générale</div>

                <div class="jra-tb-right" onclick="event.stopPropagation()">
                    <div class="jra-tb-search">
                        ${ICO.search}
                        <input type="text" id="jraTopSearch" autocomplete="off" placeholder="Rechercher…" value="${esc(ui.searchQuery)}"
                            oninput="TodoKanbanPro.setSearch(this.value)">
                        ${ui.searchQuery ? `<button type="button" class="jra-x-btn" onclick="TodoKanbanPro.setSearch('')">${ICO.close}</button>` : ''}
                    </div>
                    <button type="button" class="jra-tb-icon jra-bell" onclick="TodoKanbanPro.setFilter('${ui.filter === 'overdue' ? 'all' : 'overdue'}')" title="Tâches urgentes / en retard">
                        ${ICO.bell}
                        ${alertCnt > 0 ? `<span class="jra-bell-badge">${alertCnt > 9 ? '9+' : alertCnt}</span>` : ''}
                    </button>
                    <button type="button" class="jra-tb-icon ${ui.compactCards ? 'is-on' : ''}" onclick="TodoKanbanPro.toggleCompact()" title="Basculer l'affichage compact">${ICO.gear}</button>
                    <span class="jra-user-av" title="My Reality">MR</span>
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------- Render: Sidebar
    function renderSidebar(raw) {
        const act = activeList(raw);
        const t0 = todayIso();
        const overdueCnt = act.filter(t => t.status !== 'done' && t.dueDate && t.dueDate < t0).length;
        const todayCnt = act.filter(t => t.status !== 'done' && t.dueDate === t0).length;
        const flagCnt = act.filter(t => t.starred).length;
        const trashCnt = raw.filter(t => t.trashed).length;
        const inspCnt = readInspirations().length;

        return `
            <div class="jra-sidebar">
                <div class="jra-sb-project">
                    <span class="jra-proj-avatar">${ICO.jiraMark}</span>
                    <div class="jra-proj-meta">
                        <span class="jra-proj-title">My Reality HQ</span>
                        <span class="jra-proj-sub">Espace de pilotage</span>
                    </div>
                </div>

                <div class="jra-sb-scroll">
                    <div class="jra-sb-sec">PLANIFICATION</div>
                    <div class="jra-sb-box">
                        <div class="jra-sb-box-head">
                            <span>Pilotage Global</span>
                            ${ICO.chevDown}
                        </div>
                        <button type="button" class="jra-sb-item ${ui.view === 'timeline' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('timeline')">
                            <span class="jra-sb-ico">${ICO.timeline}</span>
                            <span class="jra-sb-lbl">Chronologie</span>
                        </button>
                        <button type="button" class="jra-sb-item ${ui.view === 'board' && ui.filter === 'all' && ui.space === 'all' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('board')">
                            <span class="jra-sb-ico">${ICO.board}</span>
                            <span class="jra-sb-lbl">Tableau Kanban</span>
                        </button>
                        <button type="button" class="jra-sb-item ${ui.view === 'reports' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('reports')">
                            <span class="jra-sb-ico">${ICO.reports}</span>
                            <span class="jra-sb-lbl">Rapports</span>
                        </button>
                    </div>

                    <button type="button" class="jra-sb-item ${ui.view === 'issues' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('issues')">
                        <span class="jra-sb-ico">${ICO.issues}</span>
                        <span class="jra-sb-lbl">Tickets</span>
                        <span class="jra-sb-cnt">${act.length}</span>
                    </button>

                    <div class="jra-sb-sec">IDÉES &amp; ALIGNEMENT</div>
                    <button type="button" class="jra-sb-item jra-sb-insp ${ui.view === 'inspiration' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('inspiration')">
                        <span class="jra-sb-ico">${ICO.spark}</span>
                        <span class="jra-sb-lbl">Carnet d'Inspiration</span>
                        <span class="jra-sb-cnt">${inspCnt}</span>
                    </button>

                    <div class="jra-sb-sec">PÔLES</div>
                    ${SPACES.map(sp => {
                        const cnt = act.filter(t => t.space === sp.id).length;
                        return `
                            <button type="button" class="jra-sb-item ${ui.space === sp.id ? 'is-active' : ''}" onclick="TodoKanbanPro.setSpace('${sp.id}')">
                                <span class="jra-sb-dot" style="background:${sp.bg}"></span>
                                <span class="jra-sb-lbl">${sp.label}</span>
                                <span class="jra-sb-cnt">${cnt}</span>
                            </button>`;
                    }).join('')}

                    <div class="jra-sb-sec">OPÉRATIONS</div>
                    <button type="button" class="jra-sb-item ${ui.filter === 'today' ? 'is-active' : ''}" onclick="TodoKanbanPro.setFilter('${ui.filter === 'today' ? 'all' : 'today'}')">
                        <span class="jra-sb-ico">${ICO.clock}</span>
                        <span class="jra-sb-lbl">Aujourd'hui</span>
                        ${todayCnt ? `<span class="jra-sb-cnt">${todayCnt}</span>` : ''}
                    </button>
                    <button type="button" class="jra-sb-item ${ui.filter === 'overdue' ? 'is-active' : ''}" onclick="TodoKanbanPro.setFilter('${ui.filter === 'overdue' ? 'all' : 'overdue'}')">
                        <span class="jra-sb-ico">${ICO.alert}</span>
                        <span class="jra-sb-lbl">En retard</span>
                        ${overdueCnt ? `<span class="jra-sb-pill-warn">${overdueCnt}</span>` : ''}
                    </button>
                    <button type="button" class="jra-sb-item ${ui.filter === 'flagged' ? 'is-active' : ''}" onclick="TodoKanbanPro.setFilter('${ui.filter === 'flagged' ? 'all' : 'flagged'}')">
                        <span class="jra-sb-ico">${ICO.flag}</span>
                        <span class="jra-sb-lbl">Signalés</span>
                        ${flagCnt ? `<span class="jra-sb-cnt">${flagCnt}</span>` : ''}
                    </button>
                    <button type="button" class="jra-sb-item ${ui.view === 'trash' ? 'is-active' : ''}" onclick="TodoKanbanPro.setView('trash')">
                        <span class="jra-sb-ico">${ICO.trash}</span>
                        <span class="jra-sb-lbl">Corbeille</span>
                        ${trashCnt ? `<span class="jra-sb-cnt">${trashCnt}</span>` : ''}
                    </button>
                </div>

                <div class="jra-sb-foot">
                    <button type="button" class="jra-sb-item" onclick="TodoKanbanPro.openCreateModal()">
                        <span class="jra-sb-ico">${ICO.plus}</span>
                        <span class="jra-sb-lbl">Nouveau ticket</span>
                    </button>
                    <div class="jra-sb-foot-note">My Reality · Projet local géré</div>
                </div>
            </div>
        `;
    }

    // --------------------------------------------------- Render: Filter Bar
    function renderPopover(raw) {
        if (ui.openMenu === 'tag') {
            const tags = allTags(raw);
            return `
                <div class="jra-pop" onclick="event.stopPropagation()">
                    <div class="jra-pop-head">Étiquettes</div>
                    <button type="button" class="jra-pop-item ${ui.tagFilter === 'all' ? 'is-sel' : ''}" onclick="TodoKanbanPro.setTagFilter('all')"><span>Toutes les étiquettes</span>${ui.tagFilter === 'all' ? ICO.check : ''}</button>
                    ${tags.length ? tags.map(tg => `<button type="button" class="jra-pop-item ${ui.tagFilter === tg ? 'is-sel' : ''}" onclick="TodoKanbanPro.setTagFilter('${esc(tg)}')"><span>${esc(tg)}</span>${ui.tagFilter === tg ? ICO.check : ''}</button>`).join('') : '<div class="jra-pop-empty">Aucune étiquette définie</div>'}
                </div>`;
        }
        if (ui.openMenu === 'filter') {
            const items = [
                { id: 'all', label: 'Tous les tickets' },
                { id: 'today', label: "Échéance aujourd'hui" },
                { id: 'overdue', label: 'En retard' },
                { id: 'flagged', label: 'Signalés (drapeau)' },
                { id: 'undated', label: 'Sans échéance' }
            ];
            return `
                <div class="jra-pop" onclick="event.stopPropagation()">
                    <div class="jra-pop-head">Filtre rapide</div>
                    ${items.map(i => `<button type="button" class="jra-pop-item ${ui.filter === i.id ? 'is-sel' : ''}" onclick="TodoKanbanPro.setFilter('${i.id}')"><span>${i.label}</span>${ui.filter === i.id ? ICO.check : ''}</button>`).join('')}
                </div>`;
        }
        if (ui.openMenu === 'sort') {
            const items = [
                { id: 'manual', label: 'Manuel' },
                { id: 'priority', label: 'Priorité' },
                { id: 'due', label: 'Échéance' },
                { id: 'name', label: 'Alphabétique' }
            ];
            return `
                <div class="jra-pop" onclick="event.stopPropagation()">
                    <div class="jra-pop-head">Trier par</div>
                    ${items.map(i => `<button type="button" class="jra-pop-item ${ui.sort === i.id ? 'is-sel' : ''}" onclick="TodoKanbanPro.setSort('${i.id}')"><span>${i.label}</span>${ui.sort === i.id ? ICO.check : ''}</button>`).join('')}
                </div>`;
        }
        if (ui.openMenu === 'more') {
            return `
                <div class="jra-pop" onclick="event.stopPropagation()">
                    <div class="jra-pop-head">Actions du tableau</div>
                    <button type="button" class="jra-pop-item" onclick="TodoKanbanPro.copyMarkdownSummary()"><span>Copier le résumé texte</span></button>
                    <button type="button" class="jra-pop-item" onclick="TodoKanbanPro.addStarterTemplates()"><span>Charger des exemples</span></button>
                    <div class="jra-pop-sep"></div>
                    <button type="button" class="jra-pop-item is-danger" onclick="TodoKanbanPro.clearDone()"><span>Envoyer « Terminé » à la corbeille</span></button>
                </div>`;
        }
        return '';
    }

    function renderWorkspaceHeader(raw) {
        if (ui.view === 'inspiration') return '';
        const sortLabels = { manual: 'Manuel', priority: 'Priorité', due: 'Échéance', name: 'Nom' };
        const hasFilters = ui.space !== 'all' || ui.filter !== 'all' || ui.tagFilter !== 'all' || !!ui.searchQuery;
        const act = activeList(raw);
        const doneCnt = act.filter(t => t.status === 'done').length;
        const pct = act.length ? Math.round((doneCnt / act.length) * 100) : 0;

        return `
            <div class="jra-ws-head">
                <div class="jra-filterbar" onclick="event.stopPropagation()">
                    <div class="jra-fb-left">
                        <div class="jra-fb-search">
                            <input type="text" id="jraBoardSearch" autocomplete="off" placeholder="Filtrer ce tableau" value="${esc(ui.searchQuery)}"
                                oninput="TodoKanbanPro.setSearch(this.value)">
                            ${ui.searchQuery ? `<button type="button" class="jra-x-btn" onclick="TodoKanbanPro.setSearch('')">${ICO.close}</button>` : ICO.search}
                        </div>

                        <div class="jra-av-stack">
                            ${SPACES.map(sp => `
                                <button type="button" class="jra-av-btn ${ui.space === sp.id ? 'is-selected' : ''}" style="background:${sp.avBg}"
                                    onclick="TodoKanbanPro.setSpace('${sp.id}')" title="Filtrer par pôle : ${sp.label}">${sp.initials}</button>
                            `).join('')}
                            ${ui.space !== 'all' ? `<button type="button" class="jra-av-btn is-all" onclick="TodoKanbanPro.setSpace('all')" title="Afficher tous les pôles">✕</button>` : ''}
                        </div>

                        <div class="jra-menu-wrap">
                            <button type="button" class="jra-dd-btn ${ui.tagFilter !== 'all' ? 'is-on' : ''}" onclick="TodoKanbanPro.toggleMenu('tag')">
                                <span>${ui.tagFilter !== 'all' ? esc(ui.tagFilter) : 'Étiquette'}</span>${ICO.chevDown}
                            </button>
                            ${ui.openMenu === 'tag' ? renderPopover(raw) : ''}
                        </div>

                        <div class="jra-menu-wrap">
                            <button type="button" class="jra-dd-btn ${ui.filter !== 'all' ? 'is-on' : ''}" onclick="TodoKanbanPro.toggleMenu('filter')">
                                <span>Filtre</span>${ICO.chevDown}
                            </button>
                            ${ui.openMenu === 'filter' ? renderPopover(raw) : ''}
                        </div>

                        ${hasFilters ? `<button type="button" class="jra-clear-btn" onclick="TodoKanbanPro.resetFilters()">Effacer les filtres</button>` : ''}
                    </div>

                    <div class="jra-fb-right">
                        <span class="jra-group-lbl">TRIER PAR</span>
                        <div class="jra-menu-wrap">
                            <button type="button" class="jra-ctrl-btn" onclick="TodoKanbanPro.toggleMenu('sort')">
                                <span>${sortLabels[ui.sort] || 'Manuel'}</span>${ICO.chevDown}
                            </button>
                            ${ui.openMenu === 'sort' ? renderPopover(raw) : ''}
                        </div>
                        <button type="button" class="jra-ctrl-btn ${ui.showInsightsBar ? 'is-on' : ''}" onclick="TodoKanbanPro.toggleInsights()">
                            ${ICO.reports}<span>Insights</span>
                        </button>
                        <button type="button" class="jra-ctrl-btn ${ui.compactCards ? 'is-on' : ''}" onclick="TodoKanbanPro.toggleCompact()">
                            ${ICO.sliders}<span>Paramètres</span>
                        </button>
                        <button type="button" class="jra-icon-btn ${ui.filter === 'flagged' ? 'is-star' : ''}" onclick="TodoKanbanPro.setFilter('${ui.filter === 'flagged' ? 'all' : 'flagged'}')" title="Afficher uniquement les tickets signalés">${ui.filter === 'flagged' ? ICO.star : ICO.starO}</button>
                        <div class="jra-menu-wrap">
                            <button type="button" class="jra-icon-btn ${ui.openMenu === 'more' ? 'is-on' : ''}" onclick="TodoKanbanPro.toggleMenu('more')" title="Plus d'options">${ICO.more}</button>
                            ${ui.openMenu === 'more' ? renderPopover(raw) : ''}
                        </div>
                    </div>
                </div>

                ${ui.showInsightsBar ? `
                    <div class="jra-insights-strip">
                        <div class="jra-ins-item"><span>Total actifs</span><strong>${act.length}</strong></div>
                        <div class="jra-ins-item"><span>Terminés</span><strong style="color:#4bce97">${doneCnt} (${pct}%)</strong></div>
                        <div class="jra-ins-item"><span>Urgents</span><strong style="color:#e05252">${act.filter(t => t.status === 'urgent').length}</strong></div>
                        <div class="jra-ins-item"><span>Importants</span><strong style="color:#d9a441">${act.filter(t => t.status === 'important').length}</strong></div>
                        <div class="jra-ins-bar"><div style="width:${pct}%"></div></div>
                    </div>` : ''}
            </div>
        `;
    }

    // -------------------------------------------------------- Render: Board
    function renderCard(task) {
        const idStr = esc(String(task.id));
        const col = COL_MAP[task.status];
        const sp = spaceOf(task);
        const t0 = todayIso();
        const isDone = task.status === 'done';
        const overdue = !isDone && task.dueDate && task.dueDate < t0;
        const subTotal = task.subtasks.length;
        const subDone = task.subtasks.filter(s => s.done).length;
        const nextCol = col.next ? COL_MAP[col.next] : null;

        const badgeText = (task.tag && task.tag.trim()) ? task.tag.trim().toUpperCase() : sp.badge;
        const badgeStyle = (task.tag && task.tag.trim()) ? tagStyle(task.tag.trim()) : { bg: sp.bg, fg: sp.fg };

        return `
            <div class="jra-card col-${task.status} ${task.starred ? 'is-flagged' : ''} ${isDone ? 'is-done' : ''} ${ui.compactCards ? 'is-compact' : ''}"
                data-task-id="${idStr}" style="--col-c:${col.color}"
                onpointerdown="TodoKanbanPro.onCardPointerDown(event, '${idStr}')"
                onclick="TodoKanbanPro.onCardClick('${idStr}')">
                <div class="jra-card-title">${esc(task.text || 'Sans titre')}</div>

                ${!ui.compactCards ? `
                    <div class="jra-card-badges">
                        <span class="jra-epic-badge" style="background:${badgeStyle.bg};color:${badgeStyle.fg}">${esc(badgeText)}</span>
                        ${task.dueDate ? `<span class="jra-due-badge ${overdue ? 'is-overdue' : ''}">${esc(relDate(task.dueDate))}</span>` : ''}
                    </div>` : ''}

                <div class="jra-card-foot">
                    <div class="jra-cf-left">
                        ${issueTypeIconHtml(task.status)}
                        <span class="jra-card-code">${esc(task.code)}</span>
                    </div>
                    <div class="jra-cf-right">
                        <button type="button" class="jra-agenda-drag-btn" draggable="false"
                            onpointerdown="event.stopPropagation(); TodoKanbanPro.startAgendaDrag(event, '${idStr}')"
                            onclick="event.stopPropagation();"
                            title="Maintenir pour fermer la To-Do et glisser cette tâche vers l’Agenda (1.2s sur une case ouvre les heures)">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="14" height="15" rx="2"></rect><line x1="7" y1="2" x2="7" y2="6"></line><line x1="13" y1="2" x2="13" y2="6"></line><line x1="3" y1="9" x2="17" y2="9"></line><polyline points="15 14 21 14 21 20"></polyline><line x1="14" y1="21" x2="21" y2="14"></line></svg>
                            <span>Agenda</span>
                        </button>
                        ${task.starred ? `<span class="jra-flag-ico" title="Signalé">${ICO.flag}</span>` : ''}
                        ${subTotal > 0 ? `<span class="jra-sub-cnt" title="Sous-tâches">${subDone}/${subTotal} ${ICO.subtask}</span>` : ''}
                        ${priorityGlyphHtml(task.status)}
                        <span class="jra-card-av" style="background:${sp.avBg}" title="${esc(sp.label)}">${sp.initials}</span>
                    </div>
                </div>

                <div class="jra-card-acts" onpointerdown="event.stopPropagation()" onclick="event.stopPropagation()">
                    <button type="button" class="jra-ca ${task.starred ? 'is-flag' : ''}" onclick="TodoKanbanPro.toggleStar('${idStr}')" title="${task.starred ? 'Retirer le drapeau' : 'Signaler'}">${ICO.flag}</button>
                    ${nextCol ? `<button type="button" class="jra-ca" onclick="TodoKanbanPro.moveTask('${idStr}', '${nextCol.id}')" title="Déplacer vers ${nextCol.shortLabel}">${ICO.arrow}</button>` : ''}
                    <button type="button" class="jra-ca is-ok" onclick="TodoKanbanPro.toggleDone('${idStr}')" title="${isDone ? 'Rouvrir' : 'Terminer'}">${ICO.check}</button>
                    <button type="button" class="jra-ca is-del" onclick="TodoKanbanPro.trashTask('${idStr}')" title="Supprimer">${ICO.close}</button>
                </div>
            </div>
        `;
    }

    function renderInlineCreate(colId) {
        return `
            <div class="jra-inline-create" onclick="event.stopPropagation()" onpointerdown="event.stopPropagation()">
                <textarea id="jraInlineInput" rows="2" placeholder="Que faut-il faire ?"
                    onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();TodoKanbanPro.commitCreate('${colId}');}else if(event.key==='Escape'){TodoKanbanPro.cancelCreate();}"></textarea>
                <div class="jra-ic-row">
                    <select id="jraInlineSpace" title="Pôle">
                        ${SPACES.map(s => `<option value="${s.id}" ${(ui.space === s.id || (ui.space === 'all' && s.id === 'Siège')) ? 'selected' : ''}>${s.label}</option>`).join('')}
                    </select>
                    <input type="text" id="jraInlineTag" placeholder="Étiquette (opt.)">
                </div>
                <div class="jra-ic-btns">
                    <button type="button" class="jra-btn-ghost" onclick="TodoKanbanPro.cancelCreate()">Annuler</button>
                    <button type="button" class="jra-btn-blue" onclick="TodoKanbanPro.commitCreate('${colId}')">Créer</button>
                </div>
            </div>
        `;
    }

    function renderBoard(raw) {
        const list = filteredList(raw);
        const colsHtml = COLUMNS.map(col => {
            const tasks = list.filter(t => t.status === col.id);
            const creating = ui.creatingCol === col.id;
            return `
                <div class="jra-col col-${col.id}" data-col="${col.id}" style="--col-c:${col.color}">
                    <div class="jra-col-head">
                        <span class="jra-col-dot"></span>
                        <span class="jra-col-title">${col.label}</span>
                        ${col.isDone ? `<span class="jra-col-done-chk">${ICO.check}</span>` : ''}
                        <span class="jra-col-cnt">${tasks.length}</span>
                        <button type="button" class="jra-col-plus" onclick="TodoKanbanPro.startCreate('${col.id}')" title="Créer dans ${col.shortLabel}">${ICO.plus}</button>
                    </div>
                    <div class="jra-col-list" data-scroll="col-${col.id}">
                        ${creating ? renderInlineCreate(col.id) : ''}
                        ${tasks.map(renderCard).join('')}
                    </div>
                    ${!creating ? `
                        <button type="button" class="jra-col-add" onclick="TodoKanbanPro.startCreate('${col.id}')">
                            ${ICO.plus}<span>Créer</span>
                        </button>` : ''}
                </div>
            `;
        }).join('');
        return `<div class="jra-board">${colsHtml}</div>`;
    }

    // ------------------------------------------------------- Render: Issues
    function renderIssuesView(raw) {
        const list = filteredList(raw);
        const rows = list.length ? list.map(t => {
            const idStr = esc(String(t.id));
            const sp = spaceOf(t);
            const badgeText = (t.tag && t.tag.trim()) ? t.tag.trim().toUpperCase() : sp.badge;
            const badgeStyle = (t.tag && t.tag.trim()) ? tagStyle(t.tag.trim()) : { bg: sp.bg, fg: sp.fg };
            return `
                <div class="jra-trow ${t.status === 'done' ? 'is-done' : ''}" onclick="TodoKanbanPro.openDetail('${idStr}')">
                    <div class="jra-tc-key">${issueTypeIconHtml(t.status)}<span>${esc(t.code)}</span></div>
                    <div class="jra-tc-title">${t.starred ? `<span class="jra-flag-ico">${ICO.flag}</span>` : ''}<span>${esc(t.text || 'Sans titre')}</span></div>
                    <div class="jra-tc-badge"><span class="jra-epic-badge" style="background:${badgeStyle.bg};color:${badgeStyle.fg}">${esc(badgeText)}</span></div>
                    <div class="jra-tc-status" onclick="event.stopPropagation()">
                        <select class="jra-status-sel" onchange="TodoKanbanPro.moveTask('${idStr}', this.value)">
                            ${COLUMNS.map(c => `<option value="${c.id}" ${c.id === t.status ? 'selected' : ''}>${c.shortLabel}</option>`).join('')}
                        </select>
                    </div>
                    <div class="jra-tc-due">${t.dueDate ? esc(relDate(t.dueDate)) : '<span class="jra-dim">—</span>'}</div>
                    <div class="jra-tc-prio">${priorityGlyphHtml(t.status)}<span class="jra-card-av" style="background:${sp.avBg}">${sp.initials}</span></div>
                    <div class="jra-tc-act" onclick="event.stopPropagation()">
                        <button type="button" class="jra-agenda-drag-btn is-compact" draggable="false"
                            onpointerdown="event.stopPropagation(); TodoKanbanPro.startAgendaDrag(event, '${idStr}')"
                            onclick="event.stopPropagation();"
                            title="Maintenir et glisser vers l’Agenda (1.2s sur une case ouvre les heures)">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="14" height="15" rx="2"></rect><line x1="7" y1="2" x2="7" y2="6"></line><line x1="13" y1="2" x2="13" y2="6"></line><line x1="3" y1="9" x2="17" y2="9"></line><polyline points="15 14 21 14 21 20"></polyline><line x1="14" y1="21" x2="21" y2="14"></line></svg>
                            <span>Agenda</span>
                        </button>
                        <button type="button" class="jra-ca is-del" onclick="TodoKanbanPro.trashTask('${idStr}')" title="Corbeille">${ICO.close}</button>
                    </div>
                </div>`;
        }).join('') : '<div class="jra-empty-row">Aucun ticket correspondant. Cliquez sur « Créer » pour en ajouter un.</div>';

        return `
            <div class="jra-table-wrap" data-scroll="issues">
                <div class="jra-thead">
                    <span>Clé</span><span>Résumé</span><span>Étiquette</span><span>Statut</span><span>Échéance</span><span>Pôle</span><span></span>
                </div>
                <div class="jra-tbody">${rows}</div>
            </div>
        `;
    }

    // ----------------------------------------------------- Render: Timeline
    function renderTimelineView(raw) {
        const t0 = todayIso();
        const list = filteredList(raw);
        const first = new Date(ui.calYear, ui.calMonth, 1);
        const startOffset = (first.getDay() + 6) % 7;
        const start = new Date(ui.calYear, ui.calMonth, 1 - startOffset);
        const byDay = {};
        list.forEach(t => { if (t.dueDate) (byDay[t.dueDate] = byDay[t.dueDate] || []).push(t); });
        const undated = list.filter(t => !t.dueDate && t.status !== 'done');

        let cells = '';
        for (let i = 0; i < 42; i++) {
            const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
            const iso = isoOf(d);
            const tasks = byDay[iso] || [];
            const shown = tasks.slice(0, 3);
            const more = tasks.length - shown.length;
            const cls = ['jra-cal-cell', d.getMonth() !== ui.calMonth ? 'is-other' : '', iso === t0 ? 'is-today' : ''].filter(Boolean).join(' ');
            cells += `
                <div class="${cls}" data-day="${iso}">
                    <div class="jra-cal-num"><span>${d.getDate()}</span></div>
                    <div class="jra-cal-list">
                        ${shown.map(t => {
                            const c = COL_MAP[t.status];
                            const idStr = esc(String(t.id));
                            return `<div class="jra-cal-pill jra-card" data-task-id="${idStr}" style="border-left-color:${c.color}"
                                onpointerdown="TodoKanbanPro.onCardPointerDown(event, '${idStr}')"
                                onclick="event.stopPropagation();TodoKanbanPro.onCardClick('${idStr}')" title="${esc(t.code)} · ${esc(t.text)}">${esc(t.text)}</div>`;
                        }).join('')}
                        ${more > 0 ? `<span class="jra-cal-more">+${more}</span>` : ''}
                    </div>
                </div>`;
        }
        return `
            <div class="jra-cal-wrap">
                <div class="jra-cal-bar">
                    <div class="jra-cal-nav">
                        <button type="button" class="jra-icon-btn" onclick="TodoKanbanPro.calPrev()">${ICO.chevL}</button>
                        <span class="jra-cal-month">${MONTHS[ui.calMonth]} ${ui.calYear}</span>
                        <button type="button" class="jra-icon-btn" onclick="TodoKanbanPro.calNext()">${ICO.chevR}</button>
                        <button type="button" class="jra-ctrl-btn" onclick="TodoKanbanPro.calToday()">Aujourd'hui</button>
                    </div>
                    <span class="jra-cal-hint">Glissez un ticket sur un jour pour planifier son échéance</span>
                </div>
                ${undated.length ? `
                    <div class="jra-undated">
                        <span class="jra-undated-lbl">À planifier (${undated.length})</span>
                        <div class="jra-undated-strip">
                            ${undated.slice(0, 24).map(t => {
                                const c = COL_MAP[t.status];
                                const idStr = esc(String(t.id));
                                return `<div class="jra-cal-pill jra-card" data-task-id="${idStr}" style="border-left-color:${c.color}"
                                    onpointerdown="TodoKanbanPro.onCardPointerDown(event, '${idStr}')"
                                    onclick="TodoKanbanPro.onCardClick('${idStr}')">${esc(t.code)} · ${esc(t.text)}</div>`;
                            }).join('')}
                        </div>
                    </div>` : ''}
                <div class="jra-cal-wdays">${WDAYS.map(w => `<span>${w}</span>`).join('')}</div>
                <div class="jra-cal-grid">${cells}</div>
            </div>
        `;
    }

    // ------------------------------------------------------ Render: Reports
    function renderReportsView(raw) {
        const act = activeList(raw);
        const total = act.length || 1;
        const done = act.filter(t => t.status === 'done').length;
        const pct = act.length ? Math.round((done / act.length) * 100) : 0;
        const t0 = todayIso();
        const overdue = act.filter(t => t.status !== 'done' && t.dueDate && t.dueDate < t0).length;

        return `
            <div class="jra-rep-wrap" data-scroll="reports">
                <div class="jra-rep-kpis">
                    <div class="jra-kpi"><span>Total tickets</span><strong>${act.length}</strong></div>
                    <div class="jra-kpi"><span>Taux d'achèvement</span><strong style="color:#4bce97">${pct}%</strong></div>
                    <div class="jra-kpi"><span>En cours</span><strong style="color:#579dff">${act.length - done}</strong></div>
                    <div class="jra-kpi"><span>Urgents</span><strong style="color:#f87168">${act.filter(t => t.status === 'urgent').length}</strong></div>
                    <div class="jra-kpi"><span>En retard</span><strong style="color:#e2b203">${overdue}</strong></div>
                </div>
                <div class="jra-rep-grid">
                    <div class="jra-rep-card">
                        <div class="jra-rep-title">Répartition par statut</div>
                        ${COLUMNS.map(c => {
                            const cnt = act.filter(t => t.status === c.id).length;
                            const w = Math.round((cnt / total) * 100);
                            return `
                                <div class="jra-bar-row">
                                    <span class="jra-bar-lbl">${c.shortLabel}</span>
                                    <div class="jra-bar-track"><div style="width:${w}%;background:${c.color}"></div></div>
                                    <span class="jra-bar-val">${cnt}</span>
                                </div>`;
                        }).join('')}
                    </div>
                    <div class="jra-rep-card">
                        <div class="jra-rep-title">Répartition par pôle</div>
                        ${SPACES.map(s => {
                            const cnt = act.filter(t => t.space === s.id).length;
                            const w = Math.round((cnt / total) * 100);
                            return `
                                <div class="jra-bar-row">
                                    <span class="jra-bar-lbl">${s.label}</span>
                                    <div class="jra-bar-track"><div style="width:${w}%;background:${s.bg}"></div></div>
                                    <span class="jra-bar-val">${cnt}</span>
                                </div>`;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    // -------------------------------------------------------- Render: Trash
    function renderTrashView(raw) {
        const trashed = raw.filter(t => t.trashed);
        return `
            <div class="jra-table-wrap" data-scroll="trash">
                <div class="jra-trash-bar">
                    <span>Corbeille (${trashed.length})</span>
                    ${trashed.length ? `<button type="button" class="jra-btn-danger" onclick="TodoKanbanPro.emptyTrash()">Vider la corbeille</button>` : ''}
                </div>
                <div class="jra-tbody">
                    ${trashed.length ? trashed.map(t => {
                        const idStr = esc(String(t.id));
                        return `
                            <div class="jra-trash-row">
                                <span class="jra-card-code">${esc(t.code)}</span>
                                <span class="jra-trash-title">${esc(t.text || 'Sans titre')}</span>
                                <button type="button" class="jra-btn-ghost" onclick="TodoKanbanPro.restoreTask('${idStr}')">Restaurer</button>
                                <button type="button" class="jra-btn-danger" onclick="TodoKanbanPro.deleteTaskPermanent('${idStr}')">Supprimer</button>
                            </div>`;
                    }).join('') : '<div class="jra-empty-row">La corbeille est vide.</div>'}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------- Render: Detail Modal
    function renderDetailModal(raw) {
        if (!ui.editingId) return '';
        const task = raw.find(t => String(t.id) === String(ui.editingId));
        if (!task) return '';
        const idStr = esc(String(task.id));
        const subs = task.subtasks;
        const subDone = subs.filter(s => s.done).length;

        return `
            <div class="jra-modal-bg" onclick="TodoKanbanPro.closeDetail()">
                <div class="jra-modal-panel" onclick="event.stopPropagation()">
                    <div class="jra-mp-head">
                        <div class="jra-mp-key">${issueTypeIconHtml(task.status)}<span>${esc(task.code)}</span></div>
                        <div class="jra-mp-acts">
                            <button type="button" class="jra-icon-btn ${task.starred ? 'is-star' : ''}" onclick="TodoKanbanPro.toggleStar('${idStr}')" title="Signaler (drapeau)">${ICO.flag}</button>
                            <button type="button" class="jra-icon-btn" onclick="TodoKanbanPro.closeDetail()" title="Fermer">${ICO.close}</button>
                        </div>
                    </div>

                    <div class="jra-mp-body">
                        <textarea class="jra-mp-title" rows="2" placeholder="Titre du ticket…"
                            oninput="TodoKanbanPro.updateField('${idStr}', 'text', this.value)">${esc(task.text || '')}</textarea>

                        <div class="jra-mp-grid">
                            <span class="jra-mp-lbl">Statut</span>
                            <select class="jra-mp-sel" onchange="TodoKanbanPro.moveTask('${idStr}', this.value)">
                                ${COLUMNS.map(c => `<option value="${c.id}" ${c.id === task.status ? 'selected' : ''}>${c.shortLabel}</option>`).join('')}
                            </select>

                            <span class="jra-mp-lbl">Pôle</span>
                            <select class="jra-mp-sel" onchange="TodoKanbanPro.updateFieldAndRender('${idStr}', 'space', this.value)">
                                ${SPACES.map(s => `<option value="${s.id}" ${task.space === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}
                            </select>

                            <span class="jra-mp-lbl">Étiquette</span>
                            <input type="text" class="jra-mp-inp" value="${esc(task.tag || '')}" placeholder="Ex : BILLING, CLIENT, DESIGN…"
                                onchange="TodoKanbanPro.updateFieldAndRender('${idStr}', 'tag', this.value.trim())">

                            <span class="jra-mp-lbl">Échéance</span>
                            <div class="jra-mp-due">
                                <input type="date" class="jra-mp-inp" value="${esc(task.dueDate || '')}"
                                    onchange="TodoKanbanPro.updateFieldAndRender('${idStr}', 'dueDate', this.value)">
                                <button type="button" class="jra-btn-ghost" onclick="TodoKanbanPro.setDue('${idStr}', '${todayIso()}')">Auj.</button>
                                <button type="button" class="jra-btn-ghost" onclick="TodoKanbanPro.setDue('${idStr}', '${addDaysIso(todayIso(), 1)}')">Dem.</button>
                            </div>
                        </div>

                        <div class="jra-mp-sec">
                            <div class="jra-mp-sec-title">Sous-tâches (${subDone}/${subs.length})</div>
                            <div class="jra-subs">
                                ${subs.map(s => `
                                    <div class="jra-sub ${s.done ? 'is-done' : ''}">
                                        <button type="button" class="jra-sub-chk ${s.done ? 'is-on' : ''}" onclick="TodoKanbanPro.toggleSubtask('${idStr}', '${esc(String(s.id))}')">${s.done ? ICO.check : ''}</button>
                                        <span>${esc(s.text)}</span>
                                        <button type="button" class="jra-ca is-del" onclick="TodoKanbanPro.deleteSubtask('${idStr}', '${esc(String(s.id))}')">${ICO.close}</button>
                                    </div>`).join('')}
                            </div>
                            <div class="jra-sub-add">
                                <input type="text" id="jraSubInput" class="jra-mp-inp" placeholder="Ajouter une sous-tâche…"
                                    onkeydown="if(event.key==='Enter'){event.preventDefault();TodoKanbanPro.addSubtask('${idStr}');}">
                                <button type="button" class="jra-btn-blue" onclick="TodoKanbanPro.addSubtask('${idStr}')">Ajouter</button>
                            </div>
                        </div>

                        <div class="jra-mp-sec">
                            <div class="jra-mp-sec-title">Description</div>
                            <textarea class="jra-mp-notes" placeholder="Ajoutez une description détaillée…"
                                oninput="TodoKanbanPro.updateField('${idStr}', 'notes', this.value)">${esc(task.notes || '')}</textarea>
                        </div>
                    </div>

                    <div class="jra-mp-foot">
                        <button type="button" class="jra-btn-danger" onclick="TodoKanbanPro.trashTask('${idStr}')">Corbeille</button>
                        <button type="button" class="jra-btn-blue" onclick="TodoKanbanPro.closeDetail()">Fermer</button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderCreateModal() {
        if (!ui.createModalOpen) return '';
        return `
            <div class="jra-modal-bg is-center" onclick="TodoKanbanPro.closeCreateModal()">
                <div class="jra-create-modal" onclick="event.stopPropagation()">
                    <div class="jra-mp-head">
                        <span class="jra-cm-title">Créer un ticket</span>
                        <button type="button" class="jra-icon-btn" onclick="TodoKanbanPro.closeCreateModal()">${ICO.close}</button>
                    </div>
                    <div class="jra-cm-body">
                        <div class="jra-field">
                            <span class="jra-mp-lbl">Résumé *</span>
                            <input type="text" id="jraModalTitle" class="jra-mp-inp" placeholder="Ex : Finaliser la présentation client"
                                onkeydown="if(event.key==='Enter'){event.preventDefault();TodoKanbanPro.submitCreateModal();}">
                        </div>
                        <div class="jra-cm-row">
                            <div class="jra-field">
                                <span class="jra-mp-lbl">Statut / Priorité</span>
                                <select id="jraModalStatus" class="jra-mp-sel">
                                    ${COLUMNS.map(c => `<option value="${c.id}" ${c.id === 'normal' ? 'selected' : ''}>${c.shortLabel}</option>`).join('')}
                                </select>
                            </div>
                            <div class="jra-field">
                                <span class="jra-mp-lbl">Pôle</span>
                                <select id="jraModalSpace" class="jra-mp-sel">
                                    ${SPACES.map(s => `<option value="${s.id}" ${ui.space === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="jra-cm-row">
                            <div class="jra-field">
                                <span class="jra-mp-lbl">Étiquette</span>
                                <input type="text" id="jraModalTag" class="jra-mp-inp" placeholder="Ex : BILLING, DESIGN…">
                            </div>
                            <div class="jra-field">
                                <span class="jra-mp-lbl">Échéance</span>
                                <input type="date" id="jraModalDue" class="jra-mp-inp">
                            </div>
                        </div>
                        <div class="jra-field">
                            <span class="jra-mp-lbl">Description</span>
                            <textarea id="jraModalNotes" class="jra-mp-notes" style="min-height:80px;" placeholder="Notes complémentaires…"></textarea>
                        </div>
                    </div>
                    <div class="jra-mp-foot">
                        <button type="button" class="jra-btn-ghost" onclick="TodoKanbanPro.closeCreateModal()">Annuler</button>
                        <button type="button" class="jra-btn-blue" onclick="TodoKanbanPro.submitCreateModal()">Créer le ticket</button>
                    </div>
                </div>
            </div>
        `;
    }

    // --------------------------------------------------------------- Render
    function render(ctx) {
        _ctx = ctx;
        const container = ctx && ctx.container;
        if (!container) return;
        const raw = normalizeList(ctx.getList());

        const active = typeof document !== 'undefined' ? document.activeElement : null;
        const focusId = active && active.id && container.contains && container.contains(active) ? active.id : null;
        let selStart = null, selEnd = null;
        try { if (focusId && typeof active.selectionStart === 'number') { selStart = active.selectionStart; selEnd = active.selectionEnd; } } catch (e) { }
        const scrolls = {};
        if (container.querySelectorAll) {
            container.querySelectorAll('[data-scroll]').forEach(el => { scrolls[el.getAttribute('data-scroll')] = el.scrollTop; });
        }

        let contentHtml = '';
        if (ui.view === 'issues') contentHtml = renderIssuesView(raw);
        else if (ui.view === 'timeline') contentHtml = renderTimelineView(raw);
        else if (ui.view === 'reports') contentHtml = renderReportsView(raw);
        else if (ui.view === 'trash') contentHtml = renderTrashView(raw);
        else if (ui.view === 'inspiration') contentHtml = renderInspirationView();
        else contentHtml = renderBoard(raw);

        let sbBg = '#020508';
        try {
            const mainSb = typeof document !== 'undefined' && document.getElementById('sidebarLeft');
            if (mainSb && typeof window !== 'undefined' && window.getComputedStyle) {
                const c = window.getComputedStyle(mainSb).backgroundColor;
                if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') sbBg = c;
            }
        } catch (e) { }

        container.innerHTML = `
            <div class="jra-root ${ui.sidebarCollapsed ? 'is-sb-collapsed' : ''}" style="--jra-sb-bg:${esc(sbBg)}" onclick="TodoKanbanPro.closeMenus()">
                ${renderTopbar(raw)}
                <div class="jra-shell">
                    ${renderSidebar(raw)}
                    <div class="jra-workspace">
                        ${renderWorkspaceHeader(raw)}
                        <div class="jra-content">${contentHtml}</div>
                    </div>
                </div>
                ${renderDetailModal(raw)}
                ${renderCreateModal()}
            </div>
        `;

        if (container.querySelectorAll) {
            container.querySelectorAll('[data-scroll]').forEach(el => {
                const k = el.getAttribute('data-scroll');
                if (scrolls[k]) el.scrollTop = scrolls[k];
            });
        }
        if (focusId) {
            const el = document.getElementById(focusId);
            if (el) {
                try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (_) { } }
                try { if (selStart !== null) el.setSelectionRange(selStart, selEnd); } catch (e) { }
            }
        }
    }

    function focusLater(id) {
        setTimeout(() => {
            const el = document.getElementById(id);
            if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
        }, 20);
    }

    // ----------------------------------------- Render: Carnet d'Inspiration
    function renderInspirationView() {
        const all = readInspirations();
        const q = ui.inspSearch.trim().toLowerCase();
        const filtered = all.filter(s => {
            if (ui.inspFilter !== 'all' && s.tag !== ui.inspFilter) return false;
            if (q) {
                const hay = `${s.tag} ${s.text} ${s.date}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        const counts = { all: all.length };
        INSP_TAGS.forEach(tg => { counts[tg] = all.filter(s => s.tag === tg).length; });

        const cardsHtml = filtered.length
            ? filtered.map(s => {
                const st = INSP_TAG_STYLE[s.tag] || INSP_TAG_STYLE['Idée'];
                return `
                    <div class="jra-insp-card ${s.converted ? 'is-converted' : ''}">
                        <div class="jra-insp-card-top">
                            <span class="jra-insp-tag" style="background:${st.bg};color:${st.fg};border-color:${st.bd}">${esc(s.tag)}</span>
                            <span class="jra-insp-date">${esc(shortDate(s.date) || s.date || '')}</span>
                            ${s.converted ? '<span class="jra-insp-done-pill">✓ En tâche</span>' : ''}
                            <button type="button" class="jra-insp-del" onclick="TodoKanbanPro.deleteInspiration('${esc(s.id)}')" title="Supprimer">×</button>
                        </div>
                        <div class="jra-insp-text">${esc(s.text)}</div>
                        <div class="jra-insp-card-foot">
                            <button type="button" class="jra-insp-convert" onclick="TodoKanbanPro.convertInspirationToTask('${esc(s.id)}')" title="Créer un ticket dans la colonne Normal">
                                ${ICO.arrow}<span>Transformer en tâche</span>
                            </button>
                        </div>
                    </div>
                `;
            }).join('')
            : `<div class="jra-insp-empty">Aucune note dans cette sélection. Capture une idée, pensée, passion ou principe aligné ci-dessus.</div>`;

        return `
            <div class="jra-insp-wrap" data-scroll="inspiration">
                <div class="jra-insp-head">
                    <div class="jra-insp-head-left">
                        <span class="jra-insp-emblem">${ICO.spark}</span>
                        <div>
                            <h2 class="jra-insp-title">Carnet d'Inspiration</h2>
                            <p class="jra-insp-sub">Idées, pensées, passions &amp; principes alignés avec tes objectifs — prêts à devenir des actions concrètes.</p>
                        </div>
                    </div>
                    <div class="jra-insp-head-right">
                        <span class="jra-insp-stat"><strong>${all.length}</strong> entrées</span>
                        <button type="button" class="jra-btn-ghost" onclick="TodoKanbanPro.setView('board')">Voir le tableau →</button>
                    </div>
                </div>

                <div class="jra-insp-capture" onclick="event.stopPropagation()">
                    <select id="jraInspTag" class="jra-insp-select" aria-label="Catégorie">
                        ${INSP_TAGS.map(tg => `<option value="${esc(tg)}">${esc(tg)}</option>`).join('')}
                    </select>
                    <input type="text" id="jraInspInput" class="jra-insp-input" autocomplete="off"
                        placeholder="Noter une idée, une pensée alignée, une passion ou un principe à retenir…"
                        onkeydown="if(event.key==='Enter'){ event.preventDefault(); TodoKanbanPro.addInspiration(); }">
                    <button type="button" class="jra-btn-blue" onclick="TodoKanbanPro.addInspiration()">Ajouter</button>
                </div>

                <div class="jra-insp-bar" onclick="event.stopPropagation()">
                    <div class="jra-insp-pills">
                        <button type="button" class="jra-insp-pill ${ui.inspFilter === 'all' ? 'is-active' : ''}" onclick="TodoKanbanPro.setInspFilter('all')">
                            Tout <span>${counts.all}</span>
                        </button>
                        ${INSP_TAGS.map(tg => `
                            <button type="button" class="jra-insp-pill ${ui.inspFilter === tg ? 'is-active' : ''}" onclick="TodoKanbanPro.setInspFilter('${esc(tg)}')">
                                ${esc(tg)} <span>${counts[tg]}</span>
                            </button>
                        `).join('')}
                    </div>
                    <div class="jra-insp-search">
                        ${ICO.search}
                        <input type="text" id="jraInspSearch" autocomplete="off" placeholder="Rechercher…" value="${esc(ui.inspSearch)}"
                            oninput="TodoKanbanPro.setInspSearch(this.value)">
                        ${ui.inspSearch ? `<button type="button" class="jra-x-btn" onclick="TodoKanbanPro.setInspSearch('')">${ICO.close}</button>` : ''}
                    </div>
                </div>

                <div class="jra-insp-grid">${cardsHtml}</div>
            </div>
        `;
    }

    function nextCode(list) {
        let maxNum = 100;
        list.forEach(item => {
            if (item && typeof item.code === 'string') {
                const m = item.code.match(/(\d+)$/);
                if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
            }
        });
        return `MR-${maxNum + 1}`;
    }

    // ------------------------------------------------------------ Public API
    window.TodoKanbanPro = {
        render,
        isEditingDetail: () => !!ui.editingId || !!ui.creatingCol || !!ui.createModalOpen || !!ui.openMenu,
        isSearchOpen: () => !!ui.searchQuery,

        onCardPointerDown: function (ev, idStr) {
            if (ev.button !== 0) return;
            if (ev.target && ev.target.closest && ev.target.closest('button, input, select, textarea, a')) return;
            const el = ev.currentTarget;
            const r = el ? el.getBoundingClientRect() : { left: ev.clientX, top: ev.clientY, width: 240 };
            drag.active = true;
            drag.moved = false;
            drag.taskId = String(idStr);
            drag.startX = ev.clientX;
            drag.startY = ev.clientY;
            drag.offsetX = ev.clientX - r.left;
            drag.offsetY = ev.clientY - r.top;
            drag.cardWidth = r.width || 240;
            drag.sourceEl = el;
            drag.hoverKey = null;
        },

        onCardClick: function (idStr) {
            if (window.__tkbSuppressClickUntil && Date.now() < window.__tkbSuppressClickUntil) return;
            this.openDetail(idStr);
        },

        toggleSidebar: function () { ui.sidebarCollapsed = !ui.sidebarCollapsed; rerender(); },
        toggleInsights: function () { ui.showInsightsBar = !ui.showInsightsBar; rerender(); },
        toggleCompact: function () { ui.compactCards = !ui.compactCards; rerender(); },
        toggleMenu: function (m) { ui.openMenu = ui.openMenu === m ? null : m; rerender(); },
        closeMenus: function () { if (!ui.openMenu) return; ui.openMenu = null; rerender(); },

        setView: function (v) {
            ui.view = ['board', 'issues', 'timeline', 'reports', 'trash', 'inspiration'].includes(v) ? v : 'board';
            ui.openMenu = null;
            ui.creatingCol = null;
            rerender();
        },
        setSpace: function (sp) {
            ui.space = (sp === 'all' || ui.space === sp) ? 'all' : sp;
            if (ui.view === 'trash' || ui.view === 'inspiration') ui.view = 'board';
            rerender();
        },
        setFilter: function (f) {
            ui.filter = f || 'all';
            ui.openMenu = null;
            if (ui.view === 'trash' || ui.view === 'inspiration') ui.view = 'board';
            rerender();
        },
        setTagFilter: function (tg) {
            ui.tagFilter = tg || 'all';
            ui.openMenu = null;
            rerender();
        },
        setSort: function (s) { ui.sort = s || 'manual'; ui.openMenu = null; rerender(); },
        setSearch: function (q) { ui.searchQuery = String(q || ''); rerender(); },
        resetFilters: function () {
            ui.space = 'all'; ui.filter = 'all'; ui.tagFilter = 'all'; ui.searchQuery = ''; ui.openMenu = null;
            if (ui.view === 'trash' || ui.view === 'inspiration') ui.view = 'board';
            rerender();
        },

        setInspFilter: function (f) {
            ui.inspFilter = (f === 'all' || INSP_TAGS.includes(f)) ? f : 'all';
            rerender();
        },
        setInspSearch: function (q) {
            ui.inspSearch = String(q || '');
            rerender();
        },
        addInspiration: function () {
            const inp = document.getElementById('jraInspInput');
            const sel = document.getElementById('jraInspTag');
            const text = inp ? inp.value.trim() : '';
            if (!text) { if (inp) inp.focus(); return; }
            const tag = sel && INSP_TAGS.includes(sel.value) ? sel.value : 'Idée';
            const list = readInspirations();
            list.unshift({
                id: 'sp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
                tag,
                text,
                date: todayIso(),
                converted: false
            });
            writeInspirations(list);
            rerender();
            focusLater('jraInspInput');
        },
        deleteInspiration: function (idStr) {
            const list = readInspirations().filter(s => String(s.id) !== String(idStr));
            writeInspirations(list);
            rerender();
        },
        convertInspirationToTask: function (idStr) {
            if (!_ctx) return;
            const sparks = readInspirations();
            const spark = sparks.find(s => String(s.id) === String(idStr));
            if (!spark) return;
            const list = _ctx.getList();
            list.unshift({
                id: Date.now() + Math.floor(Math.random() * 10000),
                code: nextCode(list),
                text: spark.text,
                status: 'normal',
                done: false,
                priority: 'normal',
                space: 'Perso',
                tag: spark.tag || 'Inspiration',
                dueDate: '',
                notes: `Issu du Carnet d'Inspiration (${spark.tag || 'Idée'} · ${spark.date || todayIso()})`,
                subtasks: [],
                starred: false,
                trashed: false,
                createdAt: new Date().toISOString()
            });
            spark.converted = true;
            writeInspirations(sparks);
            persistAndRender();
        },

        calPrev: function () { ui.calMonth--; if (ui.calMonth < 0) { ui.calMonth = 11; ui.calYear--; } rerender(); },
        calNext: function () { ui.calMonth++; if (ui.calMonth > 11) { ui.calMonth = 0; ui.calYear++; } rerender(); },
        calToday: function () { const d = new Date(); ui.calYear = d.getFullYear(); ui.calMonth = d.getMonth(); rerender(); },

        openCreateModal: function () {
            ui.createModalOpen = true;
            ui.openMenu = null;
            rerender();
            focusLater('jraModalTitle');
        },
        closeCreateModal: function () {
            ui.createModalOpen = false;
            rerender();
        },
        submitCreateModal: function () {
            if (!_ctx) return;
            const titleEl = document.getElementById('jraModalTitle');
            const text = titleEl ? titleEl.value.trim() : '';
            if (!text) { if (titleEl) titleEl.focus(); return; }
            const statusEl = document.getElementById('jraModalStatus');
            const spaceEl = document.getElementById('jraModalSpace');
            const tagEl = document.getElementById('jraModalTag');
            const dueEl = document.getElementById('jraModalDue');
            const notesEl = document.getElementById('jraModalNotes');
            const status = statusEl && VALID_STATUSES.includes(statusEl.value) ? statusEl.value : 'normal';
            const list = _ctx.getList();
            list.unshift({
                id: Date.now() + Math.floor(Math.random() * 10000),
                code: nextCode(list),
                text,
                status,
                done: status === 'done',
                priority: status === 'urgent' ? 'critical' : (status === 'important' ? 'high' : 'normal'),
                space: spaceEl && SPACE_MAP[spaceEl.value] ? spaceEl.value : 'Siège',
                tag: tagEl ? tagEl.value.trim() : '',
                dueDate: dueEl ? dueEl.value : '',
                notes: notesEl ? notesEl.value.trim() : '',
                subtasks: [],
                starred: false,
                trashed: false,
                createdAt: new Date().toISOString()
            });
            ui.createModalOpen = false;
            persistAndRender();
        },

        startCreate: function (colId) {
            if (ui.view !== 'board') ui.view = 'board';
            ui.creatingCol = VALID_STATUSES.includes(colId) ? colId : 'normal';
            ui.openMenu = null;
            rerender();
            focusLater('jraInlineInput');
        },
        cancelCreate: function () {
            ui.creatingCol = null;
            ui.createModalOpen = false;
            rerender();
        },
        commitCreate: function (colId) {
            if (!_ctx) return;
            const inp = document.getElementById('jraInlineInput');
            const spSel = document.getElementById('jraInlineSpace');
            const tagInp = document.getElementById('jraInlineTag');
            const text = inp ? inp.value.trim() : '';
            if (!text) { if (inp) inp.focus(); return; }
            const status = VALID_STATUSES.includes(colId) ? colId : 'normal';
            const list = _ctx.getList();
            list.unshift({
                id: Date.now() + Math.floor(Math.random() * 10000),
                code: nextCode(list),
                text,
                status,
                done: status === 'done',
                priority: status === 'urgent' ? 'critical' : (status === 'important' ? 'high' : 'normal'),
                space: spSel && SPACE_MAP[spSel.value] ? spSel.value : 'Siège',
                tag: tagInp ? tagInp.value.trim() : '',
                dueDate: '',
                notes: '',
                subtasks: [],
                starred: false,
                trashed: false,
                createdAt: new Date().toISOString()
            });
            ui.creatingCol = null;
            persistAndRender();
        },

        toggleDone: function (idStr) {
            const item = findTask(idStr);
            if (!item) return;
            if (item.status === 'done') {
                item.status = VALID_STATUSES.includes(item.prevStatus) && item.prevStatus !== 'done' ? item.prevStatus : 'normal';
                item.done = false;
            } else {
                item.prevStatus = item.status;
                item.status = 'done';
                item.done = true;
            }
            persistAndRender();
        },

        moveTask: function (idStr, newStatus, insertBeforeId) {
            if (!_ctx || !VALID_STATUSES.includes(newStatus)) return;
            const list = _ctx.getList();
            const idx = list.findIndex(t => String(t.id) === String(idStr));
            if (idx === -1) return;
            const item = list[idx];
            if (newStatus === 'done' && item.status !== 'done') item.prevStatus = item.status;
            item.status = newStatus;
            item.done = newStatus === 'done';
            if (insertBeforeId && String(insertBeforeId) !== String(idStr)) {
                list.splice(idx, 1);
                const tIdx = list.findIndex(t => String(t.id) === String(insertBeforeId));
                if (tIdx !== -1) list.splice(tIdx, 0, item);
                else list.push(item);
            }
            persistAndRender();
        },

        setDue: function (idStr, iso) {
            const item = findTask(idStr);
            if (!item) return;
            item.dueDate = iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : '';
            persistAndRender();
        },

        toggleStar: function (idStr) {
            const item = findTask(idStr);
            if (!item) return;
            item.starred = !item.starred;
            persistAndRender();
        },

        trashTask: function (idStr) {
            const item = findTask(idStr);
            if (!item) return;
            item.trashed = true;
            if (String(ui.editingId) === String(idStr)) ui.editingId = null;
            persistAndRender();
        },
        restoreTask: function (idStr) {
            const item = findTask(idStr);
            if (!item) return;
            item.trashed = false;
            item.done = item.status === 'done';
            persistAndRender();
        },
        deleteTaskPermanent: function (idStr) {
            if (!_ctx) return;
            const list = _ctx.getList();
            const idx = list.findIndex(t => String(t.id) === String(idStr));
            if (idx !== -1) list.splice(idx, 1);
            persistAndRender();
        },
        emptyTrash: function () {
            if (!_ctx) return;
            if (!confirm('Vider définitivement la corbeille ?')) return;
            const list = _ctx.getList();
            for (let i = list.length - 1; i >= 0; i--) if (list[i].trashed) list.splice(i, 1);
            persistAndRender();
        },

        openDetail: function (idStr) { ui.editingId = String(idStr); ui.openMenu = null; rerender(); },
        closeDetail: function () { ui.editingId = null; ui.openMenu = null; ui.createModalOpen = false; rerender(); },

        updateField: function (idStr, field, val) {
            const item = findTask(idStr);
            if (!item || !_ctx) return;
            item[field] = String(val == null ? '' : val);
            _ctx.save();
            if (field === 'text') {
                const el = document.querySelector(`.jra-card[data-task-id="${CSS.escape(String(idStr))}"] .jra-card-title`);
                if (el) el.textContent = item.text || 'Sans titre';
            }
        },
        updateFieldAndRender: function (idStr, field, val) {
            const item = findTask(idStr);
            if (!item) return;
            item[field] = String(val == null ? '' : val);
            persistAndRender();
        },

        addSubtask: function (idStr) {
            const item = findTask(idStr);
            const inp = document.getElementById('jraSubInput');
            const text = inp ? inp.value.trim() : '';
            if (!item || !text) return;
            item.subtasks.push({ id: 'st_' + Date.now() + Math.floor(Math.random() * 1000), text, done: false });
            persistAndRender();
            focusLater('jraSubInput');
        },
        toggleSubtask: function (idStr, subId) {
            const item = findTask(idStr);
            if (!item) return;
            const sub = item.subtasks.find(s => String(s.id) === String(subId));
            if (!sub) return;
            sub.done = !sub.done;
            persistAndRender();
        },
        deleteSubtask: function (idStr, subId) {
            const item = findTask(idStr);
            if (!item) return;
            item.subtasks = item.subtasks.filter(s => String(s.id) !== String(subId));
            persistAndRender();
        },

        clearDone: function () {
            if (!_ctx) return;
            const doneItems = _ctx.getList().filter(t => !t.trashed && t.status === 'done');
            ui.openMenu = null;
            if (!doneItems.length) { rerender(); return; }
            if (!confirm(`Envoyer les ${doneItems.length} ticket(s) terminé(s) à la corbeille ?`)) { rerender(); return; }
            doneItems.forEach(t => { t.trashed = true; });
            persistAndRender();
        },

        addStarterTemplates: function () {
            if (!_ctx) return;
            const list = _ctx.getList();
            const samples = [
                { text: 'Optimiser l’ergonomie mobile', status: 'bonus', space: 'Produit', tag: 'DESIGN' },
                { text: 'Intégration facturation automatique', status: 'normal', space: 'Siège', tag: 'BILLING', subtasks: [{ id: 'a1', text: 'API Stripe', done: true }, { id: 'a2', text: 'Tests', done: false }] },
                { text: 'Validation du parcours utilisateur', status: 'important', space: 'Ingénierie', tag: 'ACCOUNTS', starred: true },
                { text: 'Corriger la performance critique', status: 'urgent', space: 'Ingénierie', tag: 'FEEDBACK' },
                { text: 'Livraison version stable validée', status: 'done', space: 'Produit', tag: 'FORMS' }
            ];
            samples.forEach((s, i) => {
                list.push({
                    id: Date.now() + i + Math.floor(Math.random() * 10000),
                    code: nextCode(list),
                    text: s.text,
                    status: s.status,
                    done: s.status === 'done',
                    priority: s.status === 'urgent' ? 'critical' : (s.status === 'important' ? 'high' : 'normal'),
                    space: s.space,
                    tag: s.tag || '',
                    dueDate: '',
                    notes: '',
                    subtasks: (s.subtasks || []).map(x => Object.assign({}, x, { id: x.id + '_' + Date.now() + i })),
                    starred: !!s.starred,
                    trashed: false,
                    createdAt: new Date().toISOString()
                });
            });
            ui.openMenu = null;
            ui.view = 'board';
            persistAndRender();
        },

        startAgendaDrag: function (ev, idStr) {
            cleanupDragVisuals();
            const item = findTask(idStr);
            if (!item) return;
            if (window.TodoAgendaDrop && typeof window.TodoAgendaDrop.start === 'function') {
                window.TodoAgendaDrop.start(ev, item);
            }
        },

        copyMarkdownSummary: function () {
            if (!_ctx) return;
            const list = activeList(normalizeList(_ctx.getList()));
            const lines = ['# To-Do HQ · My Reality', ''];
            COLUMNS.forEach(c => {
                const items = list.filter(t => t.status === c.id);
                lines.push(`## ${c.shortLabel} (${items.length})`);
                if (!items.length) lines.push('- (Aucun ticket)');
                items.forEach(t => lines.push(`- [${c.isDone ? 'x' : ' '}] ${t.code} — ${t.text}`));
                lines.push('');
            });
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lines.join('\n')).catch(() => { });
            ui.openMenu = null;
            if (typeof window.showToast === 'function') window.showToast('📋 Résumé To-Do HQ copié !', 'success');
            rerender();
        }
    };
})();
