/* ==========================================================================
   LP CORE — Projets de Vie & Workflows (My Reality)
   Noyau : utilitaires, bus d'événements, constantes, icônes, modèle de données,
   graphe, historique (undo/redo), persistance (adaptateurs) et Store.
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    LP.VERSION = '2.0.0';
    LP.NODE_W = 340;
    LP.NODE_MIN_H = 136;

    /* ----------------------------------------------------------------------
       1. UTILITAIRES
       ---------------------------------------------------------------------- */
    const MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const MONTHS_SHORT_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    const DAYS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    const DAYS_SHORT_FR = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
    let uidCounter = 0;

    const U = LP.util = {
        MONTHS_FR, MONTHS_SHORT_FR, DAYS_FR, DAYS_SHORT_FR,

        uid(prefix) {
            uidCounter = (uidCounter + 1) % 1679616;
            return (prefix || 'id') + '_' + Date.now().toString(36) + uidCounter.toString(36) + Math.random().toString(36).slice(2, 6);
        },
        numericId() {
            uidCounter = (uidCounter + 1) % 1000;
            return Date.now() * 1000 + uidCounter;
        },
        clamp(v, a, b) { return Math.min(b, Math.max(a, v)); },
        lerp(a, b, t) { return a + (b - a) * t; },
        round(v, d) { const k = Math.pow(10, d || 0); return Math.round(v * k) / k; },
        deepClone(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); },
        isObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); },
        sum(arr, fn) { let s = 0; for (let i = 0; i < arr.length; i++) s += fn ? fn(arr[i], i) : arr[i]; return s; },
        uniq(arr) { return Array.from(new Set(arr)); },
        groupBy(arr, fn) { const m = {}; arr.forEach(x => { const k = fn(x); (m[k] = m[k] || []).push(x); }); return m; },
        sortBy(arr, fn, dir) { const d = dir === 'desc' ? -1 : 1; return arr.slice().sort((a, b) => { const x = fn(a), y = fn(b); return x < y ? -d : x > y ? d : 0; }); },
        sameId(a, b) { return String(a) === String(b); },
        plural(n, one, many) { return Math.abs(n) > 1 ? many : one; },
        pct(n) { return Math.round(n) + '%'; },

        esc(s) {
            return String(s === null || s === undefined ? '' : s)
                .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        },
        truncate(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; },
        hexToRgba(hex, a) {
            let h = String(hex || '#38bdf8').replace('#', '');
            if (h.length === 3) h = h.split('').map(c => c + c).join('');
            const n = parseInt(h, 16);
            return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + (a === undefined ? 1 : a) + ')';
        },

        /* ---- Dates (toutes en ISO local YYYY-MM-DD, sans fuseau) ---- */
        pad2(n) { return (n < 10 ? '0' : '') + n; },
        toISO(d) { return d.getFullYear() + '-' + U.pad2(d.getMonth() + 1) + '-' + U.pad2(d.getDate()); },
        parseISO(iso) {
            const p = String(iso || '').split('-');
            if (p.length < 3) return new Date();
            return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10), 12, 0, 0, 0);
        },
        realTodayISO() { return U.toISO(new Date()); },
        todayISO() {
            try { if (typeof appData !== 'undefined' && appData && appData.currentDate) return appData.currentDate; } catch (e) { /* ignore */ }
            return U.realTodayISO();
        },
        addDays(iso, n) { const d = U.parseISO(iso); d.setDate(d.getDate() + n); return U.toISO(d); },
        diffDays(a, b) { return Math.round((U.parseISO(b).getTime() - U.parseISO(a).getTime()) / 86400000); },
        weekday(iso) { const w = U.parseISO(iso).getDay(); return w === 0 ? 7 : w; }, // 1 = lundi … 7 = dimanche
        isISO(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); },
        startOfWeek(iso) { return U.addDays(iso, 1 - U.weekday(iso)); },
        formatDateFR(iso) {
            if (!U.isISO(iso)) return '';
            const d = U.parseISO(iso);
            const s = DAYS_FR[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS_FR[d.getMonth()] + ' ' + d.getFullYear();
            return s.charAt(0).toUpperCase() + s.slice(1);
        },
        formatShortFR(iso, withDay) {
            if (!U.isISO(iso)) return '';
            const d = U.parseISO(iso);
            return (withDay ? DAYS_SHORT_FR[d.getDay()] + ' ' : '') + d.getDate() + ' ' + MONTHS_SHORT_FR[d.getMonth()];
        },
        formatRelativeFR(iso) {
            if (!U.isISO(iso)) return '';
            const diff = U.diffDays(U.todayISO(), iso);
            if (diff === 0) return "Aujourd'hui";
            if (diff === 1) return 'Demain';
            if (diff === -1) return 'Hier';
            if (diff > 1 && diff < 7) return 'Dans ' + diff + ' jours';
            if (diff < -1 && diff > -7) return 'Il y a ' + (-diff) + ' jours';
            return U.formatShortFR(iso, true);
        },

        /* ---- Heures : '09h00', '9:30', '09h00 - 10h30' ---- */
        timeToMin(str) {
            if (str === null || str === undefined || str === '') return NaN;
            const s = String(str).trim().toLowerCase().replace('h', ':');
            const parts = s.split(':');
            const h = parseInt(parts[0], 10);
            const m = parts.length > 1 && parts[1] !== '' ? parseInt(parts[1], 10) : 0;
            if (isNaN(h)) return NaN;
            return h * 60 + (isNaN(m) ? 0 : m);
        },
        minToTime(min) {
            min = Math.max(0, Math.min(24 * 60 - 1, Math.round(min)));
            return U.pad2(Math.floor(min / 60)) + 'h' + U.pad2(min % 60);
        },
        parseTimeRange(str) {
            const parts = String(str || '').split('-');
            const start = U.timeToMin(parts[0]);
            let end = parts.length > 1 ? U.timeToMin(parts[1]) : NaN;
            const hasEnd = !isNaN(end);
            if (isNaN(end) && !isNaN(start)) end = start + 60;
            return { start: isNaN(start) ? 0 : start, end: isNaN(end) ? 60 : end, hasEnd };
        },
        formatTimeRange(startStr, endStr) {
            const s = U.minToTime(U.timeToMin(startStr));
            if (!endStr) return s;
            const e = U.minToTime(U.timeToMin(endStr));
            return e === s ? s : s + ' - ' + e;
        },
        formatDuration(min) {
            min = Math.round(min || 0);
            if (min <= 0) return '—';
            if (min < 60) return min + ' min';
            const h = Math.floor(min / 60), m = min % 60;
            if (h >= 24) { const d = Math.floor(h / 24); return d + ' j' + (h % 24 ? ' ' + (h % 24) + ' h' : ''); }
            return h + ' h' + (m ? ' ' + U.pad2(m) : '');
        },

        /* ---- Performances ---- */
        debounce(fn, ms) {
            let t = null;
            const w = function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => { t = null; fn.apply(c, a); }, ms); };
            w.cancel = () => { clearTimeout(t); t = null; };
            w.flush = function () { if (t) { clearTimeout(t); t = null; fn.apply(this, arguments); } };
            return w;
        },
        throttle(fn, ms) {
            let last = 0, t = null, lastArgs = null;
            return function () {
                lastArgs = arguments; const now = Date.now(), c = this;
                if (now - last >= ms) { last = now; fn.apply(c, lastArgs); }
                else if (!t) { t = setTimeout(() => { t = null; last = Date.now(); fn.apply(c, lastArgs); }, ms - (now - last)); }
            };
        },
        raf(fn) {
            let id = 0, args = null;
            const w = function () { args = arguments; if (!id) id = requestAnimationFrame(() => { id = 0; fn.apply(null, args); }); };
            w.cancel = () => { if (id) cancelAnimationFrame(id); id = 0; };
            return w;
        },

        /* ---- DOM ---- */
        el(tag, attrs, children) {
            const node = document.createElement(tag);
            if (attrs) {
                Object.keys(attrs).forEach(k => {
                    const v = attrs[k];
                    if (v === undefined || v === null || v === false) return;
                    if (k === 'class' || k === 'className') node.className = v;
                    else if (k === 'text') node.textContent = v;
                    else if (k === 'html') node.innerHTML = v;
                    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
                    else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
                    else if (k === 'dataset') Object.keys(v).forEach(d => { node.dataset[d] = v[d]; });
                    else node.setAttribute(k, v === true ? '' : v);
                });
            }
            if (children !== undefined && children !== null) {
                (Array.isArray(children) ? children : [children]).forEach(c => {
                    if (c === null || c === undefined || c === false) return;
                    node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
                });
            }
            return node;
        },
        svgEl(tag, attrs) {
            const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
            if (attrs) Object.keys(attrs).forEach(k => n.setAttribute(k, attrs[k]));
            return n;
        },
        isTyping(e) {
            const t = (e && e.target) || document.activeElement;
            if (!t || !t.tagName) return false;
            const tag = t.tagName.toLowerCase();
            return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable === true;
        },
        isVisible(el) { return !!(el && el.offsetParent !== null); },
        download(filename, text, mime) {
            const blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = filename;
            document.body.appendChild(a); a.click();
            setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 300);
        },
        readFile(file) {
            return new Promise((resolve, reject) => {
                const r = new FileReader();
                r.onload = () => resolve(String(r.result || ''));
                r.onerror = () => reject(r.error || new Error('Lecture du fichier impossible'));
                r.readAsText(file);
            });
        },
        slug(s) {
            return String(s || 'projet').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'projet';
        }
    };

    /* ----------------------------------------------------------------------
       2. BUS D'ÉVÉNEMENTS
       ---------------------------------------------------------------------- */
    LP.EV = {
        PROJECTS_CHANGED: 'projects:changed',
        PROJECT_CHANGED: 'project:changed',
        PROJECT_SELECTED: 'project:selected',
        GRAPH_CHANGED: 'graph:changed',
        NODE_CHANGED: 'node:changed',
        NODES_REMOVED: 'nodes:removed',
        SELECTION: 'selection:changed',
        VIEW_CHANGED: 'view:changed',
        PROGRESS_CHANGED: 'progress:changed',
        MILESTONE: 'milestone:reached',
        AGENDA_SYNCED: 'agenda:synced',
        NODE_COMPLETED: 'node:completed',
        HISTORY: 'history:changed'
    };

    const listeners = {};
    LP.bus = {
        on(evt, fn) {
            (listeners[evt] = listeners[evt] || []).push(fn);
            return () => LP.bus.off(evt, fn);
        },
        once(evt, fn) {
            const off = LP.bus.on(evt, function (p) { off(); fn(p); });
            return off;
        },
        off(evt, fn) {
            if (!listeners[evt]) return;
            listeners[evt] = listeners[evt].filter(f => f !== fn);
        },
        emit(evt, payload) {
            (listeners[evt] || []).slice().forEach(fn => {
                try { fn(payload); } catch (e) { console.error('[LP] erreur listener ' + evt, e); }
            });
        }
    };

    /* ----------------------------------------------------------------------
       3. CONSTANTES MÉTIER
       ---------------------------------------------------------------------- */
    LP.STATUS = { PENDING: 'pending', ACTIVE: 'active', BLOCKED: 'blocked', DONE: 'done', SCHEDULED: 'scheduled', SKIPPED: 'skipped' };
    LP.STATUS_META = {
        pending: { key: 'pending', label: 'En attente', color: '#94a3b8', icon: 'clock' },
        active: { key: 'active', label: 'Actif', color: '#38bdf8', icon: 'play' },
        blocked: { key: 'blocked', label: 'Bloqué', color: '#f87171', icon: 'lock' },
        done: { key: 'done', label: 'Terminé', color: '#34d399', icon: 'check' },
        scheduled: { key: 'scheduled', label: "Planifié à l'agenda", color: '#fbbf24', icon: 'calendar' },
        skipped: { key: 'skipped', label: 'Branche ignorée', color: '#64748b', icon: 'skip' }
    };
    LP.PRIORITY_META = {
        low: { key: 'low', label: 'Basse', color: '#64748b', rank: 1 },
        normal: { key: 'normal', label: 'Normale', color: '#38bdf8', rank: 2 },
        high: { key: 'high', label: 'Haute', color: '#fbbf24', rank: 3 },
        critical: { key: 'critical', label: 'Critique', color: '#f87171', rank: 4 }
    };
    LP.VIEWS = { CANVAS: 'canvas', STRATEGY: 'strategy', AGENDA: 'agenda', SPLIT: 'split' };
    LP.NODE_TYPES = {
        objective: {
            key: 'objective', group: 'strategy', label: 'Objectif Central', short: 'Objectif', en: 'Core Objective', icon: 'target', color: '#2563eb',
            inputs: ['in'], outputs: ['out'], defaultWeight: 15, defaultDuration: 0, defaultTitle: 'Mon objectif principal',
            description: 'Cap central ou sous-objectif mesurable auquel relier vos contraintes, ressources et étapes.'
        },
        constraint: {
            key: 'constraint', group: 'strategy', label: 'Contraintes & Limites', short: 'Contraintes', en: 'Constraints', icon: 'lock', color: '#f59e0b',
            inputs: ['in'], outputs: ['out'], defaultWeight: 3, defaultDuration: 0, defaultTitle: 'Contraintes à respecter',
            description: 'Temps disponible, budget max, règles strictes ou limites du projet.'
        },
        resource: {
            key: 'resource', group: 'strategy', label: 'Ressources & Moyens', short: 'Ressources', en: 'Resources', icon: 'wallet', color: '#06b6d4',
            inputs: ['in'], outputs: ['out'], defaultWeight: 3, defaultDuration: 0, defaultTitle: 'Ressources disponibles',
            description: 'Outils, budget, compétences, contacts ou documents mobilisables.'
        },
        strategy: {
            key: 'strategy', group: 'strategy', label: 'Stratégie & Plan', short: 'Stratégie', en: 'Strategy / Plan', icon: 'compass', color: '#6366f1',
            inputs: ['in'], outputs: ['out'], defaultWeight: 8, defaultDuration: 30, defaultTitle: 'Axe stratégique',
            description: 'Levier stratégique ou plan d’attaque reliant l’objectif aux actions concrètes.'
        },
        note: {
            key: 'note', group: 'strategy', label: 'Idées & Notes', short: 'Note / Idée', en: 'Idea / Note', icon: 'lightbulb', color: '#94a3b8',
            inputs: ['in'], outputs: ['out'], defaultWeight: 1, defaultDuration: 0, defaultTitle: 'Idées & pistes',
            description: 'Bloc libre pour noter idées, inspirations, liens ou rappels sur la map.'
        },
        trigger: {
            key: 'trigger', group: 'execution', label: 'Déclencheur / Jalon', short: 'Jalon', en: 'Trigger / Milestone', icon: 'bolt', color: '#38bdf8',
            inputs: [], outputs: ['out'], defaultWeight: 5, defaultDuration: 15, defaultTitle: 'Nouveau jalon',
            description: "Point de départ ou jalon clé du projet. Il s'active quand vous le lancez."
        },
        action: {
            key: 'action', group: 'execution', label: 'Action / Étape', short: 'Action', en: 'Action Task', icon: 'check-square', color: '#0ea5e9',
            inputs: ['in'], outputs: ['out'], defaultWeight: 10, defaultDuration: 60, defaultTitle: 'Nouvelle étape',
            description: 'Tâche concrète avec durée, priorité, sous-étapes et planification dans l’Agenda.'
        },
        gate: {
            key: 'gate', group: 'execution', label: 'Décision / Condition', short: 'Décision', en: 'IF / Gate', icon: 'branch', color: '#8b5cf6',
            inputs: ['in'], outputs: ['yes', 'no'], defaultWeight: 4, defaultDuration: 20, defaultTitle: 'Nouvelle décision',
            description: 'Condition de validation ou choix stratégique : débloque la branche « Oui » ou « Non ».'
        },
        loop: {
            key: 'loop', group: 'execution', label: 'Boucle / Habitude', short: 'Habitude', en: 'Loop / Cadence', icon: 'repeat', color: '#10b981',
            inputs: ['in'], outputs: ['out'], defaultWeight: 8, defaultDuration: 30, defaultTitle: 'Nouvelle routine',
            description: 'Action récurrente liée à une cadence ou à une habitude.'
        },
        blocker: {
            key: 'blocker', group: 'execution', label: 'Blocage / Risque', short: 'Risque', en: 'Blocker / Mitigation', icon: 'shield-alert', color: '#ef4444',
            inputs: ['in'], outputs: ['out'], defaultWeight: 3, defaultDuration: 30, defaultTitle: 'Nouveau risque',
            description: 'Obstacle identifié + Plan B. Bloque la suite tant que non levé.'
        },
        outcome: {
            key: 'outcome', group: 'execution', label: 'Résultat / Livraison', short: 'Résultat', en: 'Outcome / KPI', icon: 'trophy', color: '#f59e0b',
            inputs: ['in'], outputs: ['out'], defaultWeight: 20, defaultDuration: 30, defaultTitle: 'Résultat final',
            description: 'Livrable final mesuré par un indicateur chiffré (KPI).'
        },
        crm: {
            key: 'crm', group: 'crm', label: 'Carte CRM Métier', short: 'CRM', en: 'CRM Module', icon: 'layers', color: '#38bdf8',
            inputs: ['in'], outputs: ['out'], defaultWeight: 10, defaultDuration: 30, defaultTitle: 'Carte CRM',
            description: 'Bloc métier interactif issu du catalogue CRM (Contacts 360, Pipeline, Devis, IA, Immo, Auto, BTP, E-commerce…).'
        },
        custom: {
            key: 'custom', group: 'custom', label: 'Carte Sur-Mesure', short: 'Sur-Mesure', en: 'Custom Block', icon: 'sliders', color: '#10b981',
            inputs: ['in'], outputs: ['out'], defaultWeight: 12, defaultDuration: 45, defaultTitle: 'Carte Sur-Mesure',
            description: 'Carte modulaire créée sur-mesure ou issue du Studio Stratégique (KPI, tableaux, checklists, kanban, formules, champs).'
        }
    };
    LP.NODE_ORDER = ['objective', 'constraint', 'resource', 'strategy', 'action', 'trigger', 'gate', 'loop', 'blocker', 'outcome', 'note', 'custom', 'crm'];
    LP.PILLARS = [
        { id: 'finance', label: 'Finances & Patrimoine', color: '#f5c26b', icon: '💰' },
        { id: 'sante', label: 'Santé, Énergie & Corps', color: '#34d399', icon: '🫀' },
        { id: 'carriere', label: 'Carrière & Entreprise', color: '#38bdf8', icon: '🚀' },
        { id: 'competences', label: 'Compétences & Intellect', color: '#a78bfa', icon: '🧠' },
        { id: 'relations', label: 'Relations & Famille', color: '#fb7185', icon: '🤝' },
        { id: 'esprit', label: 'Esprit & Sérénité', color: '#2dd4bf', icon: '🧘' },
        { id: 'creation', label: 'Création & Passions', color: '#fb923c', icon: '🎨' },
        { id: 'liberte', label: 'Environnement & Liberté', color: '#60a5fa', icon: '🧭' }
    ];
    LP.PROJECT_COLORS = ['#38bdf8', '#34d399', '#f5c26b', '#fb923c', '#a78bfa', '#fb7185', '#2dd4bf', '#60a5fa'];
    LP.pillarMeta = function (id) {
        return LP.PILLARS.find(p => p.id === id) || { id: id || 'autre', label: id || 'Projet de vie', color: '#38bdf8', icon: '🎯' };
    };

    /* ----------------------------------------------------------------------
       4. ICÔNES (SVG 24×24, trait currentColor)
       ---------------------------------------------------------------------- */
    LP.ICONS = {
        'bolt': '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
        'check-square': '<path d="m9 11 3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
        'branch': '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M6 7.2v9.6"/><path d="M18 11.2c0 4-6 3.6-11 6"/>',
        'repeat': '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
        'shield-alert': '<path d="M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6z"/><path d="M12 8v5"/><path d="M12 16.5h.01"/>',
        'target': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
        'calendar': '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>',
        'calendar-plus': '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 10h18M12 13v5M9.5 15.5h5"/>',
        'calendar-check': '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 10h18M9 15l2 2 4-4"/>',
        'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        'play': '<path d="m7 4 13 8-13 8z"/>',
        'pause': '<path d="M8 4v16M16 4v16"/>',
        'stop': '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
        'step-forward': '<path d="m5 4 10 8-10 8z"/><path d="M19 5v14"/>',
        'step-back': '<path d="m19 4-10 8 10 8z"/><path d="M5 5v14"/>',
        'skip': '<path d="m5 4 10 8-10 8z"/><path d="M19 5v14"/>',
        'plus': '<path d="M12 5v14M5 12h14"/>',
        'minus': '<path d="M5 12h14"/>',
        'x': '<path d="M6 6l12 12M18 6 6 18"/>',
        'check': '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
        'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.5"/>',
        'fit': '<path d="M4 9V5a1 1 0 0 1 1-1h4M20 9V5a1 1 0 0 0-1-1h-4M4 15v4a1 1 0 0 0 1 1h4M20 15v4a1 1 0 0 1-1 1h-4"/>',
        'center': '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
        'undo': '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
        'redo': '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
        'trash': '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
        'copy': '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
        'link': '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
        'unlink': '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/><path d="M4 4l16 16"/>',
        'layout': '<rect x="3" y="4" width="7" height="5" rx="1"/><rect x="14" y="4" width="7" height="5" rx="1"/><rect x="8.5" y="15" width="7" height="5" rx="1"/><path d="M6.5 9v3h11V9M12 12v3"/>',
        'grid': '<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>',
        'map': '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
        'focus': '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>',
        'flame': '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
        'trophy': '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4"/>',
        'sparkles': '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
        'eye': '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        'chevron-right': '<path d="m9 6 6 6-6 6"/>',
        'chevron-left': '<path d="m15 6-6 6 6 6"/>',
        'chevron-down': '<path d="m6 9 6 6 6-6"/>',
        'chevron-up': '<path d="m6 15 6-6 6 6"/>',
        'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
        'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
        'download': '<path d="M12 3v12M7 11l5 5 5-5M4 20h16"/>',
        'upload': '<path d="M12 16V4M7 8l5-5 5 5M4 20h16"/>',
        'template': '<rect x="3" y="3" width="18" height="6" rx="1.5"/><rect x="3" y="12" width="8" height="9" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/>',
        'folder': '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
        'sliders': '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
        'search': '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
        'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
        'unlock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
        'edit': '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
        'more': '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
        'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
        'move': '<path d="M12 3v18M3 12h18M8 7l4-4 4 4M8 17l4 4 4-4M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
        'hand': '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-1.5-3a1.5 1.5 0 0 1 2.5-1.5L8 14"/>',
        'pointer': '<path d="m5 3 14 7-6 2-2 6z"/>',
        'list': '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
        'rocket': '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M12 15 9 12c0-5 4-9 11-9 0 7-4 11-9 11z"/><circle cx="15" cy="9" r="1.2"/>',
        'compass': '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
        'flag': '<path d="M5 21V4M5 4h11l-1.5 4L16 12H5"/>',
        'refresh': '<path d="M20 11a8 8 0 0 0-14.5-3.5M4 4v4h4M4 13a8 8 0 0 0 14.5 3.5M20 20v-4h-4"/>',
        'bell': '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
        'alert': '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
        'lightbulb': '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
        'gauge': '<path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1.3"/>',
        'activity': '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
        'columns': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
        'layers': '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
        'star': '<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/>',
        'archive': '<rect x="3" y="4" width="18" height="5" rx="1.2"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
        'timer': '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9.5 2.5h5"/>',
        'zap-off': '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/><path d="M3 3l18 18"/>',
        'heart': '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
        'users': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5a3.2 3.2 0 0 1 0 6M18 14.5a6 6 0 0 1 3.5 5.5"/>',
        'book': '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
        'wallet': '<path d="M4 7a2 2 0 0 1 2-2h12v3"/><rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="16.5" cy="14" r="1.2"/>',
        'dumbbell': '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
        'milestone': '<path d="M12 3v18M6 6h10l2 2.5-2 2.5H6zM12 14h6l-2 2.5 2 2.5h-6"/>',
        'home': '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6.5h5V21"/>',
        'panel-left': '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>'
    };
    LP.icon = function (name, opts) {
        opts = opts || {};
        const size = opts.size || 16;
        const body = LP.ICONS[name] || LP.ICONS.info;
        return '<svg class="lp-icon' + (opts.cls ? ' ' + opts.cls : '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (opts.stroke || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
    };
    LP.iconEl = function (name, opts) {
        const t = document.createElement('span');
        t.className = 'lp-icon-wrap';
        t.innerHTML = LP.icon(name, opts);
        return t.firstChild;
    };

    /* ----------------------------------------------------------------------
       5. FABRIQUES DU MODÈLE DE DONNÉES
       ---------------------------------------------------------------------- */
    LP.defaultNodeData = function (type) {
        switch (type) {
            case 'objective': return { kpiLabel: 'Cible', kpiUnit: '%', kpiTarget: 100, kpiCurrent: 0, vision: '' };
            case 'constraint': return { category: 'Temps & Budget', limitValue: '', blocking: false };
            case 'resource': return { category: 'Outils & Moyens', budget: '', link: '', ready: false };
            case 'strategy': return { lever: 'Plan principal', planB: '' };
            case 'note': return { tag: 'Idée' };
            case 'trigger': return { kind: 'milestone', milestoneLabel: '', targetDate: '' };
            case 'gate': return { question: '', mode: 'all', criteria: [], decision: null, yesLabel: 'Validé', noLabel: 'Contournement' };
            case 'loop': return { cadence: { kind: 'daily', timesPerPeriod: 1, daysOfWeek: [1, 2, 3, 4, 5] }, targetCount: 0, doneCount: 0, streak: 0, bestStreak: 0, history: {}, habitId: null };
            case 'blocker': return { friction: '', mitigation: '', severity: 'medium', resolved: false };
            case 'outcome': return { kpiLabel: '', kpiUnit: '', kpiTarget: 100, kpiCurrent: 0, deliverable: '' };
            case 'crm': return { crmType: 'Bloc_Fiche_Contact_360', subTag: 'CRM', accentColor: '#38bdf8', defaultW: 450, defaultH: 320, crmState: null };
            case 'custom': return { customId: '', badge: 'Module', subtitle: '', accentColor: '#3b82f6', iconName: 'layers', defaultW: 440, defaultH: 310, blocks: [] };
            default: return {};
        }
    };

    LP.makeNode = function (type, partial) {
        type = LP.NODE_TYPES[type] ? type : 'action';
        const meta = LP.NODE_TYPES[type];
        const p = partial || {};
        const now = new Date().toISOString();
        const data = Object.assign(LP.defaultNodeData(type), U.deepClone(p.data || {}));
        if (type === 'loop') {
            data.cadence = Object.assign({ kind: 'daily', timesPerPeriod: 1, daysOfWeek: [1, 2, 3, 4, 5] }, data.cadence || {});
            data.history = data.history || {};
        }
        if (type === 'gate') data.criteria = Array.isArray(data.criteria) ? data.criteria : [];
        if (type === 'crm' && (!data.crmState || typeof data.crmState !== 'object') && window.CRMBlocksCatalog) {
            const def = window.CRMBlocksCatalog.getBlockDef(data.crmType);
            if (def) {
                data.crmType = def.type;
                data.subTag = data.subTag || def.sub || 'CRM';
                data.defaultW = def.defaultW || 450;
                data.defaultH = def.defaultH || 320;
                data.crmState = def.defaultData ? def.defaultData() : {};
            }
        }
        return {
            id: p.id || U.uid('n'),
            type: type,
            title: p.title !== undefined ? String(p.title) : meta.defaultTitle,
            note: p.note || '',
            x: Number.isFinite(p.x) ? p.x : 0,
            y: Number.isFinite(p.y) ? p.y : 0,
            w: (Number.isFinite(p.w) && p.w >= 200) ? Math.round(p.w) : null,
            h: (Number.isFinite(p.h) && p.h >= 112) ? Math.round(p.h) : null,
            status: LP.STATUS_META[p.status] && p.status !== 'skipped' ? p.status : 'pending',
            weight: U.clamp(Number.isFinite(p.weight) ? p.weight : meta.defaultWeight, 1, 100),
            durationMin: Math.max(0, Number.isFinite(p.durationMin) ? p.durationMin : meta.defaultDuration),
            priority: LP.PRIORITY_META[p.priority] ? p.priority : 'normal',
            dueDate: U.isISO(p.dueDate) ? p.dueDate : '',
            checklist: (Array.isArray(p.checklist) ? p.checklist : []).map(c => ({ id: c.id || U.uid('c'), text: String(c.text || ''), done: !!c.done })),
            doneAt: p.doneAt || null,
            doneVia: p.doneVia || '',
            createdAt: p.createdAt || now,
            updatedAt: p.updatedAt || now,
            schedule: { slots: ((p.schedule && Array.isArray(p.schedule.slots)) ? p.schedule.slots : []).map(LP.normalizeSlot) },
            data: data
        };
    };

    LP.normalizeSlot = function (s) {
        return {
            id: s.id || U.uid('s'),
            eventId: s.eventId === undefined ? null : s.eventId,
            date: s.date || '',
            start: s.start || '09h00',
            end: s.end || '',
            recurrence: s.recurrence || null,
            groupId: s.groupId || null,
            state: ['planned', 'done', 'missed', 'moved'].indexOf(s.state) >= 0 ? s.state : 'planned',
            createdAt: s.createdAt || new Date().toISOString(),
            snapshot: s.snapshot || { title: '', desc: '' }
        };
    };

    LP.makeEdge = function (from, fromPort, to, toPort, label, extra) {
        const ex = extra || {};
        const edge = { id: U.uid('e'), from: from, fromPort: fromPort || 'out', to: to, toPort: toPort || 'in', label: label || '' };
        if (ex.style) edge.style = String(ex.style);
        if (ex.dashed !== undefined) edge.dashed = !!ex.dashed;
        if (ex.color) edge.color = String(ex.color);
        if (ex.width !== undefined) edge.width = Number(ex.width) || 2.2;
        if (ex.dir) edge.dir = String(ex.dir);
        return edge;
    };

    LP.makeProject = function (partial) {
        const p = partial || {};
        const now = new Date().toISOString();
        const pillar = LP.pillarMeta(p.pillar || 'carriere');
        const project = {
            id: p.id !== undefined ? p.id : U.uid('lp'),
            title: p.title || 'Nouveau projet de vie',
            vision: p.vision || '',
            objective: p.objective || '',
            description: p.description || '',
            pillar: p.pillar || pillar.id,
            pillarLabel: p.pillarLabel || pillar.label,
            deadline: U.isISO(p.deadline) ? p.deadline : '',
            priority: p.priority || 99,
            color: p.color || pillar.color,
            icon: p.icon || pillar.icon,
            archived: !!p.archived,
            createdAt: p.createdAt || now,
            updatedAt: p.updatedAt || now,
            templateId: p.templateId || null,
            progress: Number.isFinite(p.progress) ? p.progress : 0,
            progressMode: p.progressMode === 'manual' ? 'manual' : 'auto',
            manualProgress: Number.isFinite(p.manualProgress) ? p.manualProgress : 0,
            workflows: Array.isArray(p.workflows) ? p.workflows : [],
            graph: { nodes: [], edges: [], zones: [], viewport: { x: 60, y: 60, zoom: 1 } },
            metrics: { streak: 0, bestStreak: 0, lastExecutionDate: '', reached: [], history: [], completions: [] },
            settings: { autoCompleteFromAgenda: true, showVisionReminder: true, snap: false, grid: 24, canvasTheme: 'dark' },
            lpVersion: 1
        };
        if (p.graph) {
            project.graph.nodes = (p.graph.nodes || []).map(n => LP.makeNode(n.type, n));
            project.graph.edges = (p.graph.edges || []).map(e => Object.assign(LP.makeEdge(e.from, e.fromPort, e.to, e.toPort, e.label, e), e.id ? { id: e.id } : {}));
            project.graph.zones = Array.isArray(p.graph.zones) ? U.deepClone(p.graph.zones) : [];
            if (p.graph.viewport) project.graph.viewport = Object.assign(project.graph.viewport, p.graph.viewport);
        }
        if (p.metrics) project.metrics = Object.assign(project.metrics, U.deepClone(p.metrics));
        if (p.settings) project.settings = Object.assign(project.settings, U.deepClone(p.settings));
        if (p.strategicPlan) project.strategicPlan = U.deepClone(p.strategicPlan);
        return project;
    };

    /* Projet historique (liste de workflows plate) -> graphe complet orienté Objectif */
    function buildGraphFromLegacy(p) {
        const wfs = Array.isArray(p.workflows) ? p.workflows : [];
        const rowH = 210;
        const nodes = [];
        const edges = [];
        const allDone = wfs.length > 0 && wfs.every(w => w.done);
        const doneCount = wfs.filter(w => w.done).length;
        const pct = wfs.length > 0 ? Math.round((doneCount / wfs.length) * 100) : 0;
        const objNode = LP.makeNode('objective', {
            title: U.truncate(p.objective || p.title || 'Objectif du projet', 68),
            x: 0, y: 0,
            dueDate: p.deadline || '',
            status: allDone ? 'done' : 'active',
            weight: 10,
            note: p.description || '',
            doneAt: allDone ? new Date().toISOString() : null,
            data: { kpiLabel: 'Avancement', kpiUnit: '%', kpiTarget: 100, kpiCurrent: pct, vision: p.vision || '' }
        });
        nodes.push(objNode);
        let prev = objNode;
        wfs.forEach((w, i) => {
            const n = LP.makeNode('action', {
                title: w.title || ('Étape ' + (i + 1)),
                x: 0, y: (i + 1) * rowH,
                status: w.done ? 'done' : 'pending',
                weight: 10, durationMin: 90,
                doneAt: w.done ? new Date().toISOString() : null
            });
            nodes.push(n);
            edges.push(LP.makeEdge(prev.id, 'bottom', n.id, 'top'));
            prev = n;
        });
        const out = LP.makeNode('outcome', {
            title: U.truncate(p.title ? ('Résultat : ' + p.title) : 'Objectif atteint', 60),
            x: 0, y: (wfs.length + 1) * rowH,
            status: allDone ? 'done' : 'pending',
            weight: 20, durationMin: 30,
            doneAt: allDone ? new Date().toISOString() : null,
            data: { kpiLabel: 'Objectif', kpiUnit: '%', kpiTarget: 100, kpiCurrent: allDone ? 100 : pct, deliverable: p.objective || '' }
        });
        nodes.push(out);
        edges.push(LP.makeEdge(prev.id, 'bottom', out.id, 'top'));
        return { nodes: nodes, edges: edges, viewport: { x: 60, y: 70, zoom: 0.9 } };
    }

    /* Normalise (et migre) un projet chargé depuis le stockage hôte. */
    LP.normalizeProject = function (raw, idx) {
        const p = raw || {};
        const pillarId = p.pillar || 'carriere';
        const meta = LP.pillarMeta(pillarId);
        if (!p.id && p.id !== 0) p.id = U.uid('lp');
        if (typeof p.title !== 'string') p.title = 'Projet sans titre';
        ['vision', 'objective', 'description'].forEach(k => { if (typeof p[k] !== 'string') p[k] = ''; });
        if (!p.pillarLabel) p.pillarLabel = meta.label;
        if (!p.color) p.color = meta.color;
        if (!p.icon) p.icon = meta.icon;
        if (!U.isISO(p.deadline)) p.deadline = '';
        if (!Number.isFinite(p.priority)) p.priority = (idx || 0) + 1;
        p.archived = !!p.archived;
        p.createdAt = p.createdAt || new Date().toISOString();
        p.updatedAt = p.updatedAt || p.createdAt;
        p.progressMode = p.progressMode === 'manual' ? 'manual' : 'auto';
        if (!Number.isFinite(p.manualProgress)) p.manualProgress = 0;
        if (!Number.isFinite(p.progress)) p.progress = 0;
        if (!Array.isArray(p.workflows)) p.workflows = [];
        if (!p.graph || !Array.isArray(p.graph.nodes)) {
            p.graph = buildGraphFromLegacy(p);
        } else {
            p.graph.nodes = p.graph.nodes.map(n => LP.makeNode(n.type, n));
            p.graph.edges = (Array.isArray(p.graph.edges) ? p.graph.edges : []).filter(e => e && e.from && e.to).map(e => ({
                id: e.id || U.uid('e'), from: e.from, fromPort: e.fromPort || 'out', to: e.to, toPort: e.toPort || 'in', label: e.label || ''
            }));
            const ids = new Set(p.graph.nodes.map(n => n.id));
            p.graph.edges = p.graph.edges.filter(e => ids.has(e.from) && ids.has(e.to));
            p.graph.zones = Array.isArray(p.graph.zones) ? p.graph.zones : [];
            p.graph.viewport = Object.assign({ x: 60, y: 60, zoom: 1 }, p.graph.viewport || {});
        }
        p.metrics = Object.assign({ streak: 0, bestStreak: 0, lastExecutionDate: '', reached: [], history: [], completions: [] }, p.metrics || {});
        p.metrics.reached = Array.isArray(p.metrics.reached) ? p.metrics.reached : [];
        p.metrics.history = Array.isArray(p.metrics.history) ? p.metrics.history : [];
        p.metrics.completions = Array.isArray(p.metrics.completions) ? p.metrics.completions : [];
        p.settings = Object.assign({ autoCompleteFromAgenda: true, showVisionReminder: true, snap: false, grid: 24, canvasTheme: 'dark' }, p.settings || {});
        p.lpVersion = 1;
        return p;
    };

    /* ----------------------------------------------------------------------
       6. GRAPHE : requêtes & algorithmes purs
       ---------------------------------------------------------------------- */
    const G = LP.Graph = {
        NODE_H_EST: { objective: 236, constraint: 210, resource: 214, strategy: 224, note: 196, trigger: 192, action: 220, gate: 226, loop: 218, blocker: 222, outcome: 224, custom: 310, crm: 320 },
        PORT_RATIO: { in: 0.5, out: 0.5, left: 0.5, right: 0.5, top: 0.5, bottom: 0.5, yes: 0.36, no: 0.72 },
        SIDE_PORTS: ['top', 'right', 'bottom', 'left'],
        PORT_DIRS: {
            top: { x: 0, y: -1 },
            right: { x: 1, y: 0 },
            out: { x: 1, y: 0 },
            yes: { x: 1, y: 0 },
            no: { x: 1, y: 0 },
            bottom: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            in: { x: -1, y: 0 }
        },
        OPPOSITE_PORT: {
            top: 'bottom',
            bottom: 'top',
            left: 'right',
            right: 'left',
            out: 'left',
            in: 'right',
            yes: 'left',
            no: 'left'
        },
        normalizePort(port) {
            if (port === 'in') return 'left';
            if (port === 'out' || !port) return 'right';
            return port;
        },
        nodePorts(node) {
            return node && node.type === 'gate'
                ? ['top', 'yes', 'no', 'bottom', 'left']
                : ['top', 'right', 'bottom', 'left'];
        },
        isValidPort(node, port) {
            if (!node) return false;
            const p = port || 'right';
            if (p === 'top' || p === 'right' || p === 'bottom' || p === 'left' || p === 'in' || p === 'out') return true;
            if (node.type === 'gate' && (p === 'yes' || p === 'no')) return true;
            return false;
        },

        node(project, id) { return project.graph.nodes.find(n => n.id === id) || null; },
        edge(project, id) { return project.graph.edges.find(e => e.id === id) || null; },
        incoming(project, id) { return project.graph.edges.filter(e => e.to === id); },
        outgoing(project, id, port) { return project.graph.edges.filter(e => e.from === id && (!port || e.fromPort === port)); },
        predecessors(project, id) {
            const ids = G.incoming(project, id).map(e => e.from);
            return ids.map(i => G.node(project, i)).filter(Boolean);
        },
        successors(project, id, port) {
            const ids = G.outgoing(project, id, port).map(e => e.to);
            return ids.map(i => G.node(project, i)).filter(Boolean);
        },
        roots(project) {
            const hasIn = new Set(project.graph.edges.map(e => e.to));
            return project.graph.nodes.filter(n => !hasIn.has(n.id));
        },
        leaves(project) {
            const hasOut = new Set(project.graph.edges.map(e => e.from));
            return project.graph.nodes.filter(n => !hasOut.has(n.id));
        },
        /* Tri topologique (Kahn). Les cycles éventuels sont ajoutés à la fin. */
        topoOrder(project) {
            const indeg = {}, out = {};
            project.graph.nodes.forEach(n => { indeg[n.id] = 0; out[n.id] = []; });
            project.graph.edges.forEach(e => { if (indeg[e.to] !== undefined && out[e.from]) { indeg[e.to]++; out[e.from].push(e.to); } });
            const queue = project.graph.nodes.filter(n => indeg[n.id] === 0).sort((a, b) => a.x - b.x || a.y - b.y).map(n => n.id);
            const order = [];
            const seen = new Set();
            while (queue.length) {
                const id = queue.shift();
                if (seen.has(id)) continue;
                seen.add(id); order.push(id);
                out[id].forEach(t => { indeg[t]--; if (indeg[t] === 0) queue.push(t); });
            }
            project.graph.nodes.forEach(n => { if (!seen.has(n.id)) order.push(n.id); });
            return order;
        },
        /* Ensemble des ids atteignables depuis `startIds` (inclus) */
        reachable(project, startIds, edgeFilter) {
            const seen = new Set();
            const stack = Array.isArray(startIds) ? startIds.slice() : [startIds];
            while (stack.length) {
                const id = stack.pop();
                if (seen.has(id)) continue;
                seen.add(id);
                project.graph.edges.forEach(e => {
                    if (e.from === id && (!edgeFilter || edgeFilter(e))) stack.push(e.to);
                });
            }
            return seen;
        },
        wouldCreateCycle(project, from, to) {
            if (from === to) return true;
            return G.reachable(project, [to]).has(from);
        },
        canConnect(project, from, fromPort, to, toPort) {
            const a = G.node(project, from), b = G.node(project, to);
            if (!a || !b) return { ok: false, reason: 'Nœud introuvable.' };
            if (from === to) return { ok: false, reason: 'Un nœud ne peut pas se relier à lui-même.' };
            const fp = fromPort || (a.type === 'gate' ? 'yes' : 'right');
            const tp = toPort || G.OPPOSITE_PORT[fp] || 'left';
            if (!G.isValidPort(a, fp)) return { ok: false, reason: 'Port de départ invalide.' };
            if (!G.isValidPort(b, tp)) return { ok: false, reason: 'Port d’arrivée invalide.' };
            const nfp = G.normalizePort(fp), ntp = G.normalizePort(tp);
            if (project.graph.edges.some(e => e.from === from && e.to === to && G.normalizePort(e.fromPort) === nfp && G.normalizePort(e.toPort) === ntp)) {
                return { ok: false, reason: 'Ces ports sont déjà reliés.' };
            }
            if (project.graph.edges.some(e => e.from === from && e.to === to && (a.type !== 'gate' || G.normalizePort(e.fromPort) === nfp))) {
                return { ok: false, reason: 'Ces nœuds sont déjà reliés.' };
            }
            if (G.wouldCreateCycle(project, from, to)) return { ok: false, reason: 'Cette liaison créerait une boucle infinie.' };
            return { ok: true };
        },
        /* Profondeur (plus long chemin depuis une racine) */
        depths(project) {
            const order = G.topoOrder(project);
            const d = {};
            order.forEach(id => { d[id] = 0; });
            order.forEach(id => {
                G.outgoing(project, id).forEach(e => { if (d[e.to] !== undefined) d[e.to] = Math.max(d[e.to], d[id] + 1); });
            });
            return d;
        },
        nodeWidth(node) {
            if (!node) return LP.NODE_W;
            if (Number.isFinite(node.w) && node.w >= 200) return Math.round(node.w);
            if ((node.type === 'crm' || node.type === 'custom') && node.data && Number.isFinite(node.data.defaultW)) return Math.round(node.data.defaultW);
            return LP.NODE_W;
        },
        nodeHeight(node, measured) {
            if (measured && measured[node.id]) return measured[node.id];
            if (node && Number.isFinite(node.h) && node.h >= 112) return Math.round(node.h);
            if (node && (node.type === 'crm' || node.type === 'custom') && node.data && Number.isFinite(node.data.defaultH)) return Math.round(node.data.defaultH);
            let h = G.NODE_H_EST[node.type] || LP.NODE_MIN_H;
            const tLen = (node.title || '').length;
            if (tLen > 30) h += 24;
            if (tLen > 62) h += 20;
            if (node.checklist && node.checklist.length) h += 44 + node.checklist.length * 36;
            if (node.dueDate || (node.schedule && node.schedule.slots && node.schedule.slots.length)) h += 22;
            return h;
        },
        portAnchor(node, port, height) {
            const w = G.nodeWidth(node);
            const h = height || G.nodeHeight(node);
            const p = port || 'right';
            if (p === 'top') return { x: node.x + w * 0.5, y: node.y, dir: { x: 0, y: -1 }, side: 'top' };
            if (p === 'bottom') return { x: node.x + w * 0.5, y: node.y + h, dir: { x: 0, y: 1 }, side: 'bottom' };
            if (p === 'left' || p === 'in') return { x: node.x, y: node.y + h * 0.5, dir: { x: -1, y: 0 }, side: 'left' };
            if (p === 'yes') return { x: node.x + w, y: node.y + h * G.PORT_RATIO.yes, dir: { x: 1, y: 0 }, side: 'right' };
            if (p === 'no') return { x: node.x + w, y: node.y + h * G.PORT_RATIO.no, dir: { x: 1, y: 0 }, side: 'right' };
            return { x: node.x + w, y: node.y + h * 0.5, dir: { x: 1, y: 0 }, side: 'right' };
        },
        bounds(nodes, measured) {
            if (!nodes || !nodes.length) return { x: 0, y: 0, w: 0, h: 0, minX: 0, minY: 0, maxX: 0, maxY: 0 };
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            nodes.forEach(n => {
                const w = G.nodeWidth(n);
                const h = G.nodeHeight(n, measured);
                minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
                maxX = Math.max(maxX, n.x + w); maxY = Math.max(maxY, n.y + h);
            });
            return { x: minX, y: minY, w: maxX - minX, h: maxY - minY, minX, minY, maxX, maxY };
        },
        /* Disposition automatique en pyramide centrée + blocs satellites latéraux (Contraintes à gauche, Ressources/Notes à droite). */
        layout(project, opts) {
            opts = opts || {};
            const gapX = opts.gapX || 52, gapY = opts.gapY || 82;
            const nodes = project.graph.nodes;
            if (!nodes || !nodes.length) return {};

            const flankMap = new Map(); // satelliteId -> { anchorId, side: 'left'|'right' }
            if (nodes.length > 1) {
                nodes.forEach(n => {
                    if (n.type !== 'constraint' && n.type !== 'resource' && n.type !== 'note') return;
                    const inc = G.incoming(project, n.id);
                    const out = G.outgoing(project, n.id);
                    let anchorId = null;
                    if (inc.length === 0 && out.length === 1) anchorId = out[0].to;
                    else if (out.length === 0 && inc.length === 1) anchorId = inc[0].from;
                    if (anchorId && anchorId !== n.id) {
                        flankMap.set(n.id, { anchorId: anchorId, side: n.type === 'constraint' ? 'left' : 'right' });
                    }
                });
            }

            const coreNodes = nodes.filter(n => !flankMap.has(n.id));
            const layoutCore = coreNodes.length ? coreNodes : nodes;
            const subProj = { graph: { nodes: layoutCore, edges: project.graph.edges.filter(e => !flankMap.has(e.from) && !flankMap.has(e.to)) } };
            const depth = G.depths(subProj);
            const layers = {};
            layoutCore.forEach(n => { (layers[depth[n.id]] = layers[depth[n.id]] || []).push(n); });
            const keys = Object.keys(layers).map(Number).sort((a, b) => a - b);
            const pos = {};
            const cxOrder = {};
            const rowBounds = {};
            const nodeRow = {};
            let curY = 0;
            keys.forEach((k, ki) => {
                const list = layers[k];
                if (ki === 0) {
                    const rank0 = t => (t === 'objective' ? -2 : t === 'trigger' ? -1 : 0);
                    list.sort((a, b) => rank0(a.type) - rank0(b.type) || a.x - b.x || a.y - b.y);
                } else {
                    list.forEach(n => {
                        const ins = G.incoming(subProj, n.id).map(e => cxOrder[e.from]).filter(v => v !== undefined);
                        n._bary = ins.length ? ins.reduce((s, v) => s + v, 0) / ins.length : n.x;
                    });
                    list.sort((a, b) => a._bary - b._bary || a.x - b.x);
                    list.forEach(n => { delete n._bary; });
                }
                const rowW = U.sum(list, n => G.nodeWidth(n)) + Math.max(0, list.length - 1) * gapX;
                let x = -rowW / 2;
                let maxRowH = 0;
                list.forEach(n => {
                    const nw = G.nodeWidth(n);
                    const h = G.nodeHeight(n, opts.measured);
                    if (h > maxRowH) maxRowH = h;
                    pos[n.id] = { x: Math.round(x), y: Math.round(curY) };
                    cxOrder[n.id] = x + nw / 2;
                    nodeRow[n.id] = k;
                    x += nw + gapX;
                });
                rowBounds[k] = { minX: Math.round(-rowW / 2), maxX: Math.round(rowW / 2), y: Math.round(curY), h: maxRowH };
                curY += maxRowH + gapY;
            });

            /* Placement latéral propre des Contraintes (à gauche) et Ressources / Notes (à droite) */
            if (flankMap.size && coreNodes.length) {
                const leftByRow = {}, rightByRow = {};
                nodes.forEach(n => {
                    const info = flankMap.get(n.id);
                    if (!info) return;
                    const rk = nodeRow[info.anchorId] !== undefined ? nodeRow[info.anchorId] : keys[0];
                    const bucket = info.side === 'left' ? (leftByRow[rk] = leftByRow[rk] || []) : (rightByRow[rk] = rightByRow[rk] || []);
                    bucket.push(n);
                });
                const sideGap = 78;
                Object.keys(leftByRow).forEach(rk => {
                    const rb = rowBounds[rk] || { minX: -150, y: 0 };
                    let ly = rb.y;
                    leftByRow[rk].forEach((n) => {
                        const nw = G.nodeWidth(n);
                        pos[n.id] = { x: Math.round(rb.minX - nw - sideGap), y: Math.round(ly) };
                        ly += G.nodeHeight(n, opts.measured) + 28;
                    });
                });
                Object.keys(rightByRow).forEach(rk => {
                    const rb = rowBounds[rk] || { maxX: 150, y: 0 };
                    let rx = rb.maxX + sideGap;
                    let ry = rb.y;
                    rightByRow[rk].forEach((n, idx) => {
                        pos[n.id] = { x: Math.round(rx), y: Math.round(ry) };
                        ry += G.nodeHeight(n, opts.measured) + 28;
                    });
                });
            }
            return pos;
        }
    };

    /* ----------------------------------------------------------------------
       7. HISTORIQUE (undo / redo) — instantanés du graphe (nœuds + arêtes)
       ---------------------------------------------------------------------- */
    const H = LP.History = {
        LIMIT: 120,
        _stacks: {},
        _suspended: 0,
        _lastKey: {},
        _stack(id) { const k = String(id); return H._stacks[k] || (H._stacks[k] = { undo: [], redo: [] }); },
        _snap(project, label) {
            return { label: label || '', time: Date.now(), nodes: U.deepClone(project.graph.nodes), edges: U.deepClone(project.graph.edges), zones: U.deepClone(project.graph.zones || []) };
        },
        _notify(projectId) {
            LP.bus.emit(LP.EV.HISTORY, { projectId: projectId, canUndo: H.canUndo(projectId), canRedo: H.canRedo(projectId) });
        },
        /* À appeler AVANT une mutation. `coalesceKey` fusionne les frappes rapprochées (800 ms). */
        record(projectId, label, opts) {
            if (H._suspended > 0) return;
            const project = LP.Store.get(projectId);
            if (!project) return;
            const st = H._stack(projectId);
            const key = opts && opts.coalesceKey;
            const now = Date.now();
            if (key) {
                const last = H._lastKey[String(projectId)];
                if (last && last.key === key && now - last.time < 800) { last.time = now; return; }
                H._lastKey[String(projectId)] = { key: key, time: now };
            } else {
                H._lastKey[String(projectId)] = null;
            }
            st.undo.push(H._snap(project, label));
            if (st.undo.length > H.LIMIT) st.undo.shift();
            st.redo.length = 0;
            H._notify(projectId);
        },
        batch(projectId, label, fn) {
            H.record(projectId, label);
            H._suspended++;
            try { return fn(); } finally { H._suspended--; }
        },
        suspend() { H._suspended++; },
        resume() { H._suspended = Math.max(0, H._suspended - 1); },
        canUndo(projectId) { return H._stack(projectId).undo.length > 0; },
        canRedo(projectId) { return H._stack(projectId).redo.length > 0; },
        peekLabel(projectId, which) {
            const st = H._stack(projectId);
            const s = (which === 'redo' ? st.redo : st.undo);
            return s.length ? s[s.length - 1].label : '';
        },
        _restore(project, snap) {
            project.graph.nodes = U.deepClone(snap.nodes).map(n => LP.makeNode(n.type, n));
            project.graph.edges = U.deepClone(snap.edges);
            project.graph.zones = U.deepClone(snap.zones || []);
        },
        undo(projectId) {
            const project = LP.Store.get(projectId);
            const st = H._stack(projectId);
            if (!project || !st.undo.length) return false;
            st.redo.push(H._snap(project, 'redo'));
            const snap = st.undo.pop();
            H._restore(project, snap);
            H._lastKey[String(projectId)] = null;
            LP.Store._afterGraph(projectId, 'undo');
            H._notify(projectId);
            return snap.label || true;
        },
        redo(projectId) {
            const project = LP.Store.get(projectId);
            const st = H._stack(projectId);
            if (!project || !st.redo.length) return false;
            st.undo.push(H._snap(project, 'undo'));
            const snap = st.redo.pop();
            H._restore(project, snap);
            H._lastKey[String(projectId)] = null;
            LP.Store._afterGraph(projectId, 'redo');
            H._notify(projectId);
            return snap.label || true;
        },
        clear(projectId) { delete H._stacks[String(projectId)]; delete H._lastKey[String(projectId)]; H._notify(projectId); }
    };

    /* ----------------------------------------------------------------------
       8. PERSISTANCE : adaptateurs (local = appData ; distant = API REST optionnelle)
       ---------------------------------------------------------------------- */
    function hostData() {
        try { return (typeof appData !== 'undefined') ? appData : null; } catch (e) { return null; }
    }

    const ST = LP.Storage = {
        FORMAT_ONE: 'my-reality/life-project',
        FORMAT_MANY: 'my-reality/life-projects',
        adapters: {},
        activeName: 'local',
        _mirrors: [],
        _hostSaving: false,

        registerAdapter(name, adapter) { ST.adapters[name] = adapter; adapter.name = adapter.name || name; return adapter; },
        use(name) { if (!ST.adapters[name]) throw new Error('Adaptateur inconnu : ' + name); ST.activeName = name; return ST.adapters[name]; },
        adapter() { return ST.adapters[ST.activeName]; },
        isSaving() { return ST._hostSaving; },

        /* Écrit tout de suite (hôte + miroirs). */
        saveNow() {
            ST._debouncedSave.cancel();
            const adapter = ST.adapter();
            const projects = adapter.readProjects();
            adapter.writeProjects(projects);
            ST._mirrors.forEach(m => ST._pushMirror(m, projects));
        },
        /* Écriture groupée (debounce) — à utiliser par défaut. */
        save() { ST._debouncedSave(); },

        /* Réplique les données vers un adaptateur distant (ex. base de données). */
        mirror(adapter, opts) {
            const m = { adapter: adapter, debounceMs: (opts && opts.debounceMs) || 1500, onError: opts && opts.onError, timer: null };
            ST._mirrors.push(m);
            return () => { ST._mirrors = ST._mirrors.filter(x => x !== m); };
        },
        _pushMirror(m, projects) {
            clearTimeout(m.timer);
            m.timer = setTimeout(() => {
                Promise.resolve().then(() => m.adapter.push(projects, { exportedAt: new Date().toISOString(), version: LP.VERSION }))
                    .catch(err => { if (m.onError) m.onError(err); else console.warn('[LP] miroir distant en échec', err); });
            }, m.debounceMs);
        },
        /* Récupère les projets d'un adaptateur distant et les fusionne / remplace. */
        async pullFrom(adapter, opts) {
            const data = await adapter.pull();
            return ST.importData(data, opts || { mode: 'merge' });
        },
        createRemoteAdapter(cfg) {
            cfg = cfg || {};
            const base = String(cfg.baseUrl || '').replace(/\/+$/, '');
            const doFetch = cfg.fetchImpl || (typeof fetch === 'function' ? fetch.bind(window) : null);
            const headers = Object.assign({ 'Content-Type': 'application/json' }, cfg.headers || {});
            const timeout = cfg.timeoutMs || 12000;
            function call(path, init) {
                if (!doFetch) return Promise.reject(new Error('fetch indisponible'));
                const ctl = typeof AbortController === 'function' ? new AbortController() : null;
                const t = ctl ? setTimeout(() => ctl.abort(), timeout) : null;
                return doFetch(base + path, Object.assign({ headers: headers, signal: ctl ? ctl.signal : undefined }, init || {}))
                    .then(r => { if (t) clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return r.status === 204 ? null : r.json(); })
                    .catch(e => { if (t) clearTimeout(t); throw e; });
            }
            return {
                name: 'remote',
                pull() { return call('/projects', { method: 'GET' }); },
                push(projects, meta) { return call('/projects', { method: 'PUT', body: JSON.stringify({ projects: projects, meta: meta || {} }) }); },
                pushProject(project) { return call('/projects/' + encodeURIComponent(project.id), { method: 'PUT', body: JSON.stringify(project) }); },
                removeProject(id) { return call('/projects/' + encodeURIComponent(id), { method: 'DELETE' }); }
            };
        },

        /* ---- Export / import JSON ---- */
        exportProject(id) {
            const p = LP.Store.get(id);
            if (!p) return null;
            return { format: ST.FORMAT_ONE, version: 1, exportedAt: new Date().toISOString(), app: 'My Reality', project: U.deepClone(p) };
        },
        exportAll() {
            return { format: ST.FORMAT_MANY, version: 1, exportedAt: new Date().toISOString(), app: 'My Reality', projects: U.deepClone(LP.Store.all({ archived: true })) };
        },
        exportToFile(id) {
            const data = id ? ST.exportProject(id) : ST.exportAll();
            if (!data) return false;
            const name = id ? ('projet-' + U.slug(data.project.title)) : 'projets-de-vie';
            U.download(name + '-' + U.todayISO() + '.json', JSON.stringify(data, null, 2));
            return true;
        },
        validate(obj) {
            if (!obj || typeof obj !== 'object') return { ok: false, reason: 'Le fichier ne contient pas de données JSON valides.' };
            if (obj.format === ST.FORMAT_ONE && obj.project) return { ok: true, kind: 'one' };
            if (obj.format === ST.FORMAT_MANY && Array.isArray(obj.projects)) return { ok: true, kind: 'many' };
            if (Array.isArray(obj)) return { ok: true, kind: 'many' };
            if (obj.graph && Array.isArray(obj.graph.nodes)) return { ok: true, kind: 'graph' };
            if (obj.projects && Array.isArray(obj.projects)) return { ok: true, kind: 'many' };
            if (obj.title && (obj.workflows || obj.graph)) return { ok: true, kind: 'bare' };
            return { ok: false, reason: 'Format non reconnu (attendu : export My Reality « Projets de Vie »).' };
        },
        /* Importe un projet, plusieurs projets ou un workflow seul. mode : 'merge' | 'replace'. */
        importData(input, opts) {
            opts = opts || {};
            let obj = input;
            if (typeof input === 'string') {
                try { obj = JSON.parse(input); } catch (e) { return { ok: false, imported: 0, ids: [], reason: 'JSON invalide : ' + e.message }; }
            }
            const v = ST.validate(obj);
            if (!v.ok) return { ok: false, imported: 0, ids: [], reason: v.reason };
            let list = [];
            if (v.kind === 'one') list = [obj.project];
            else if (v.kind === 'many') list = Array.isArray(obj) ? obj : obj.projects;
            else if (v.kind === 'graph') list = [Object.assign({ title: obj.title || 'Workflow importé' }, obj)];
            else list = [obj];
            if (opts.mode === 'replace') LP.Store.clearAll();
            const ids = [];
            list.forEach(raw => {
                if (!raw || typeof raw !== 'object') return;
                const copy = U.deepClone(raw);
                copy.id = U.uid('lp');
                copy.archived = false;
                if (!opts.keepSchedule) {
                    (copy.graph && copy.graph.nodes || []).forEach(n => {
                        n.schedule = { slots: [] };
                        if (n.status === 'scheduled') n.status = 'pending';
                    });
                }
                if (copy.title && LP.Store.all({ archived: true }).some(p => p.title === copy.title)) copy.title = copy.title + ' (import)';
                const project = LP.Store.insertProject(LP.normalizeProject(copy, LP.Store._list().length));
                ids.push(project.id);
            });
            if (ids.length && opts.activate !== false) LP.Store.setActive(ids[ids.length - 1]);
            LP.bus.emit(LP.EV.PROJECTS_CHANGED, { reason: 'import' });
            ST.save();
            return { ok: ids.length > 0, imported: ids.length, ids: ids, reason: ids.length ? '' : 'Aucun projet exploitable dans ce fichier.' };
        },
        async importFromFile(file, opts) {
            const text = await U.readFile(file);
            return ST.importData(text, opts);
        }
    };
    ST._debouncedSave = U.debounce(function () {
        const adapter = ST.adapter();
        const projects = adapter.readProjects();
        adapter.writeProjects(projects);
        ST._mirrors.forEach(m => ST._pushMirror(m, projects));
    }, 220);

    /* Adaptateur local : on écrit dans appData.projects puis on délègue à saveToStorage() de l'hôte. */
    ST.registerAdapter('local', {
        name: 'local',
        readProjects() {
            const a = hostData();
            if (!a) return [];
            if (!Array.isArray(a.projects)) a.projects = [];
            return a.projects;
        },
        writeProjects(projects) {
            const a = hostData();
            if (!a) return;
            a.projects = projects;
            ST._hostSaving = true;
            try { if (typeof saveToStorage === 'function') saveToStorage(); }
            catch (e) { console.warn('[LP] sauvegarde hôte en échec', e); }
            finally { ST._hostSaving = false; }
        }
    });

    /* ----------------------------------------------------------------------
       9. STORE — source de vérité unique (mutations + événements + historique)
       Retours : addEdge → {ok, edge, reason} ; addNode → node ; updateNode → node|null ;
       removeNodes → nombre ; duplicateNodes → ids[] ; mergeGraph → {nodeIds, edgeIds}.
       ---------------------------------------------------------------------- */
    LP.resetNodeProgress = function (n) {
        n.status = 'pending'; n.doneAt = null; n.doneVia = '';
        n.schedule = { slots: [] };
        (n.checklist || []).forEach(c => { c.done = false; });
        const d = n.data || (n.data = {});
        if (n.type === 'loop') { d.doneCount = 0; d.streak = 0; d.history = {}; }
        if (n.type === 'gate') { d.decision = null; (d.criteria || []).forEach(c => { c.met = false; }); }
        if (n.type === 'blocker') d.resolved = false;
        if (n.type === 'outcome') d.kpiCurrent = 0;
        return n;
    };

    const DEFAULT_PREFS = { activeProjectId: null, view: 'canvas', minimap: false, grid: false, snap: false, railCollapsed: false, inspectorOpen: true };
    const PROJECT_PATCH_KEYS = ['title', 'vision', 'objective', 'description', 'pillar', 'pillarLabel', 'deadline', 'color', 'icon', 'archived', 'progressMode', 'manualProgress'];

    const S = LP.Store = {
        _inited: false,

        _list() { return ST.adapter().readProjects(); },

        init() {
            if (S._inited) return S;
            const list = S._list();
            list.forEach((p, i) => LP.normalizeProject(p, i));
            list.sort((a, b) => (a.priority || 99) - (b.priority || 99));
            list.forEach((p, i) => { p.priority = i + 1; });
            const prefs = S.prefs();
            if (!S.get(prefs.activeProjectId)) {
                const first = S.all()[0];
                prefs.activeProjectId = first ? first.id : null;
            }
            S._inited = true;
            if (LP.Engine && LP.Engine.recomputeAll) {
                try { LP.Engine.recomputeAll(); } catch (e) { console.error('[LP] recomputeAll', e); }
            }
            return S;
        },

        /* ---- Préférences d'interface (persistées dans appData.lpPrefs) ---- */
        prefs() {
            const a = hostData();
            if (!a) return Object.assign({}, DEFAULT_PREFS);
            a.lpPrefs = Object.assign({}, DEFAULT_PREFS, a.lpPrefs || {});
            return a.lpPrefs;
        },
        setPref(key, value) { const p = S.prefs(); p[key] = value; ST.save(); return value; },

        /* ---- Lecture ---- */
        all(opts) {
            const includeArchived = opts && opts.archived;
            return S._list().filter(p => includeArchived || !p.archived).slice().sort((a, b) => (a.priority || 99) - (b.priority || 99));
        },
        get(id) {
            if (id === null || id === undefined) return null;
            return S._list().find(p => String(p.id) === String(id)) || null;
        },
        getActiveId() { return S.prefs().activeProjectId; },
        getActive() { return S.get(S.getActiveId()); },
        setActive(id) {
            const p = S.get(id);
            const prefs = S.prefs();
            const next = p ? p.id : null;
            if (String(prefs.activeProjectId) === String(next)) return p;
            prefs.activeProjectId = next;
            ST.save();
            LP.bus.emit(LP.EV.PROJECT_SELECTED, { projectId: next });
            return p;
        },
        search(query) {
            const q = String(query || '').trim().toLowerCase();
            if (!q) return S.all();
            return S.all().filter(p => (p.title + ' ' + p.vision + ' ' + p.objective + ' ' + p.pillarLabel).toLowerCase().indexOf(q) >= 0);
        },
        stats() {
            const list = S.all();
            const avg = list.length ? U.sum(list, p => p.progress || 0) / list.length : 0;
            return { count: list.length, average: Math.round(avg), done: list.filter(p => (p.progress || 0) >= 100).length };
        },

        /* ---- Validation commune des mutations ---- */
        commit(projectId, reason, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p) return null;
            p.updatedAt = new Date().toISOString();
            let analysis = null;
            if (!opts.noEngine && LP.Engine && LP.Engine.recompute) {
                try { analysis = LP.Engine.recompute(p, { silent: !!opts.silent }); }
                catch (e) { console.error('[LP] Engine.recompute', e); }
            }
            if (opts.graph) LP.bus.emit(LP.EV.GRAPH_CHANGED, { projectId: p.id, reason: reason, source: opts.source || null });
            if (!opts.silentEvent) LP.bus.emit(LP.EV.PROJECT_CHANGED, { projectId: p.id, reason: reason, analysis: analysis });
            ST.save();
            return analysis;
        },
        _afterGraph(projectId, reason, opts) {
            return S.commit(projectId, reason, Object.assign({ graph: true }, opts || {}));
        },
        /* Mise à jour légère (position, viewport) : pas de recalcul moteur. */
        touch(projectId) {
            const p = S.get(projectId);
            if (p) { p.updatedAt = new Date().toISOString(); ST.save(); }
        },

        /* ---- Projets ---- */
        insertProject(project) {
            const list = S._list();
            project.priority = list.length + 1;
            list.push(project);
            return project;
        },
        createProject(partial) {
            const p = LP.makeProject(partial);
            if (!p.graph.nodes.length && !(partial && partial.allowEmpty)) {
                p.graph.nodes.push(LP.makeNode('objective', {
                    title: p.objective ? U.truncate(p.objective, 70) : (p.title || 'Objectif du projet'),
                    x: 0, y: 0,
                    dueDate: p.deadline || '',
                    data: { kpiLabel: 'Avancement cible', kpiUnit: '%', kpiTarget: 100, kpiCurrent: 0, vision: p.vision || '' }
                }));
            }
            S.insertProject(p);
            S.setActive(p.id);
            LP.bus.emit(LP.EV.PROJECTS_CHANGED, { reason: 'create', projectId: p.id });
            S.commit(p.id, 'create', { graph: true });
            return p;
        },
        createFromTemplate(templateId, overrides) {
            if (!LP.Templates || !LP.Templates.build) return S.createProject(overrides || {});
            const built = LP.Templates.build(templateId);
            const meta = Object.assign({}, built.meta || {}, overrides || {});
            const days = meta.deadlineDays;
            const project = {
                title: meta.title, vision: meta.vision, objective: meta.objective, description: meta.description,
                pillar: meta.pillar, pillarLabel: meta.pillarLabel, color: meta.color, icon: meta.icon, templateId: templateId,
                deadline: meta.deadline || (days ? U.addDays(U.todayISO(), days) : ''),
                graph: built.graph
            };
            const p = S.createProject(project);
            S.autoLayout(p.id, null, { record: false });
            LP.History.clear(p.id);
            return p;
        },
        updateProject(id, patch, reason) {
            const p = S.get(id);
            if (!p) return null;
            Object.keys(patch || {}).forEach(k => {
                if (PROJECT_PATCH_KEYS.indexOf(k) >= 0) p[k] = patch[k];
                else if (k === 'settings') Object.assign(p.settings, patch.settings);
            });
            if (patch.pillar && !patch.pillarLabel) p.pillarLabel = LP.pillarMeta(patch.pillar).label;
            if (patch.deadline !== undefined && !U.isISO(p.deadline)) p.deadline = '';
            p.manualProgress = U.clamp(Number(p.manualProgress) || 0, 0, 100);
            S.commit(p.id, reason || 'update');
            return p;
        },
        deleteProject(id) {
            const p = S.get(id);
            if (!p) return false;
            if (LP.Agenda && LP.Agenda.removeProjectEvents) {
                try { LP.Agenda.removeProjectEvents(p.id); } catch (e) { console.error('[LP] removeProjectEvents', e); }
            }
            const list = S._list();
            const idx = list.indexOf(p);
            list.splice(idx, 1);
            list.sort((a, b) => (a.priority || 99) - (b.priority || 99)).forEach((x, i) => { x.priority = i + 1; });
            LP.History.clear(p.id);
            if (String(S.getActiveId()) === String(p.id)) {
                const next = S.all()[Math.min(idx, S.all().length - 1)] || null;
                S.prefs().activeProjectId = next ? next.id : null;
                LP.bus.emit(LP.EV.PROJECT_SELECTED, { projectId: next ? next.id : null });
            }
            LP.bus.emit(LP.EV.PROJECTS_CHANGED, { reason: 'delete', projectId: p.id });
            ST.save();
            return true;
        },
        clearAll() {
            S.all({ archived: true }).slice().forEach(p => S.deleteProject(p.id));
        },
        duplicateProject(id) {
            const src = S.get(id);
            if (!src) return null;
            const copy = U.deepClone(src);
            copy.id = U.uid('lp');
            copy.title = src.title + ' (copie)';
            copy.createdAt = copy.updatedAt = new Date().toISOString();
            copy.progress = 0;
            copy.metrics = { streak: 0, bestStreak: 0, lastExecutionDate: '', reached: [], history: [], completions: [] };
            copy.graph.nodes.forEach(LP.resetNodeProgress);
            const p = S.insertProject(LP.normalizeProject(copy, S._list().length));
            S.setActive(p.id);
            LP.bus.emit(LP.EV.PROJECTS_CHANGED, { reason: 'duplicate', projectId: p.id });
            S.commit(p.id, 'duplicate', { graph: true });
            return p;
        },
        reorder(id, newIndex) {
            const list = S.all({ archived: true });
            const from = list.findIndex(p => String(p.id) === String(id));
            if (from < 0) return false;
            const item = list.splice(from, 1)[0];
            list.splice(U.clamp(newIndex, 0, list.length), 0, item);
            list.forEach((p, i) => { p.priority = i + 1; });
            LP.bus.emit(LP.EV.PROJECTS_CHANGED, { reason: 'reorder' });
            ST.save();
            return true;
        },
        moveProject(id, delta) {
            const list = S.all({ archived: true });
            const i = list.findIndex(p => String(p.id) === String(id));
            return i < 0 ? false : S.reorder(id, i + delta);
        },

        /* ---- Nœuds ---- */
        _freeSpot(project) {
            const nodes = project.graph.nodes;
            if (!nodes.length) return { x: 0, y: 0 };
            const b = G.bounds(nodes);
            return { x: b.maxX + 90, y: b.minY };
        },
        addNode(projectId, partial, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p) return null;
            if (opts.record !== false) LP.History.record(projectId, 'Ajout d’un nœud');
            const pos = (Number.isFinite(partial && partial.x) && Number.isFinite(partial && partial.y)) ? { x: partial.x, y: partial.y } : S._freeSpot(p);
            const grid = (opts.snap !== undefined ? opts.snap : p.settings.snap) ? (p.settings.grid || 24) : 0;
            const node = LP.makeNode((partial && partial.type) || 'action', Object.assign({}, partial || {}, {
                x: grid ? Math.round(pos.x / grid) * grid : pos.x,
                y: grid ? Math.round(pos.y / grid) * grid : pos.y
            }));
            p.graph.nodes.push(node);
            if (opts.connectFrom) {
                const from = G.node(p, opts.connectFrom);
                if (from) {
                    const port = opts.connectPort || (from.type === 'gate' ? 'yes' : 'right');
                    const toPort = opts.connectToPort || G.OPPOSITE_PORT[port] || 'left';
                    if (G.canConnect(p, from.id, port, node.id, toPort).ok) p.graph.edges.push(LP.makeEdge(from.id, port, node.id, toPort));
                }
            }
            S._afterGraph(projectId, 'add-node', { source: opts.source });
            return node;
        },
        updateNode(projectId, nodeId, patch, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            const n = p && G.node(p, nodeId);
            if (!n) return null;
            if (opts.record !== false && !opts.silentHistory) {
                LP.History.record(projectId, opts.label || 'Modification', opts.coalesceKey ? { coalesceKey: opts.coalesceKey + ':' + nodeId } : undefined);
            }
            const keys = Object.keys(patch || {});
            keys.forEach(k => {
                const v = patch[k];
                switch (k) {
                    case 'data': Object.assign(n.data, U.deepClone(v)); break;
                    case 'schedule': n.schedule = { slots: (v.slots || []).map(LP.normalizeSlot) }; break;
                    case 'checklist': n.checklist = (v || []).map(c => ({ id: c.id || U.uid('c'), text: String(c.text || ''), done: !!c.done })); break;
                    case 'weight': n.weight = U.clamp(Number(v) || 1, 1, 100); break;
                    case 'durationMin': n.durationMin = Math.max(0, Math.round(Number(v) || 0)); break;
                    case 'x': case 'y': n[k] = Number(v) || 0; break;
                    case 'w': n.w = (v === null || v === '') ? null : U.clamp(Math.round(Number(v) || LP.NODE_W), 200, 1800); break;
                    case 'h': n.h = (v === null || v === '') ? null : U.clamp(Math.round(Number(v) || LP.NODE_MIN_H), 112, 1400); break;
                    case 'status': if (LP.STATUS_META[v] && v !== 'skipped') n.status = v; break;
                    case 'priority': if (LP.PRIORITY_META[v]) n.priority = v; break;
                    case 'dueDate': n.dueDate = U.isISO(v) ? v : ''; break;
                    case 'title': n.title = String(v); break;
                    case 'note': n.note = String(v); break;
                    case 'doneAt': n.doneAt = v; break;
                    case 'doneVia': n.doneVia = String(v || ''); break;
                    default: break;
                }
            });
            n.updatedAt = new Date().toISOString();
            LP.bus.emit(LP.EV.NODE_CHANGED, { projectId: p.id, nodeId: n.id, patch: patch, reason: opts.reason || 'update', source: opts.source || null });
            S.commit(projectId, opts.reason || 'node-update', { graph: false, noEngine: !!opts.noEngine });
            return n;
        },
        updateNodes(projectId, patches, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p) return 0;
            if (opts.record !== false) LP.History.record(projectId, opts.label || 'Modification groupée');
            let count = 0;
            LP.History.suspend();
            try { patches.forEach(it => { if (S.updateNode(projectId, it.id, it.patch, { record: false, reason: opts.reason, noEngine: true })) count++; }); }
            finally { LP.History.resume(); }
            S._afterGraph(projectId, opts.reason || 'bulk-update', { source: opts.source });
            return count;
        },
        /* Déplacement : appeler LP.History.record(...) au début du glisser, puis moveNodes(..., {record:false}). */
        moveNodes(projectId, moves, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p) return false;
            if (opts.record) LP.History.record(projectId, 'Déplacement');
            const grid = (opts.snap !== undefined ? opts.snap : p.settings.snap) ? (p.settings.grid || 24) : 0;
            moves.forEach(m => {
                const n = G.node(p, m.id);
                if (!n) return;
                n.x = grid ? Math.round(m.x / grid) * grid : Math.round(m.x);
                n.y = grid ? Math.round(m.y / grid) * grid : Math.round(m.y);
            });
            LP.bus.emit(LP.EV.GRAPH_CHANGED, { projectId: p.id, reason: 'move', source: opts.source || null });
            S.touch(projectId);
            return true;
        },
        removeNodes(projectId, nodeIds, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p) return 0;
            const ids = new Set(nodeIds);
            const removed = p.graph.nodes.filter(n => ids.has(n.id));
            if (!removed.length) return 0;
            if (opts.record !== false) LP.History.record(projectId, 'Suppression de ' + removed.length + ' nœud' + (removed.length > 1 ? 's' : ''));
            p.graph.nodes = p.graph.nodes.filter(n => !ids.has(n.id));
            p.graph.edges = p.graph.edges.filter(e => !ids.has(e.from) && !ids.has(e.to));
            LP.bus.emit(LP.EV.NODES_REMOVED, { projectId: p.id, nodes: U.deepClone(removed) });
            S._afterGraph(projectId, 'remove-nodes', { source: opts.source });
            return removed.length;
        },
        duplicateNodes(projectId, nodeIds, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p) return [];
            const src = p.graph.nodes.filter(n => nodeIds.indexOf(n.id) >= 0);
            if (!src.length) return [];
            if (opts.record !== false) LP.History.record(projectId, 'Duplication');
            const dx = opts.dx !== undefined ? opts.dx : 48, dy = opts.dy !== undefined ? opts.dy : 48;
            const map = {};
            src.forEach(n => {
                const copy = LP.makeNode(n.type, Object.assign(U.deepClone(n), { id: undefined, x: n.x + dx, y: n.y + dy, title: n.title }));
                LP.resetNodeProgress(copy);
                map[n.id] = copy.id;
                p.graph.nodes.push(copy);
            });
            p.graph.edges.filter(e => map[e.from] && map[e.to]).forEach(e => {
                p.graph.edges.push(LP.makeEdge(map[e.from], e.fromPort, map[e.to], e.toPort, e.label));
            });
            S._afterGraph(projectId, 'duplicate', { source: opts.source });
            return Object.keys(map).map(k => map[k]);
        },

        /* ---- Arêtes ---- */
        addEdge(projectId, spec, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p) return { ok: false, reason: 'Projet introuvable.' };
            const fromPort = spec.fromPort || 'right';
            const toPort = spec.toPort || G.OPPOSITE_PORT[fromPort] || 'left';
            const check = G.canConnect(p, spec.from, fromPort, spec.to, toPort);
            if (!check.ok) return { ok: false, reason: check.reason };
            if (opts.record !== false) LP.History.record(projectId, 'Nouvelle liaison');
            const edge = LP.makeEdge(spec.from, fromPort, spec.to, toPort, spec.label);
            p.graph.edges.push(edge);
            S._afterGraph(projectId, 'edge', { source: opts.source });
            return { ok: true, edge: edge };
        },
        updateEdge(projectId, edgeId, patch, opts) {
            const p = S.get(projectId);
            const e = p && G.edge(p, edgeId);
            if (!e) return null;
            if (!opts || opts.record !== false) LP.History.record(projectId, 'Modification de liaison', { coalesceKey: 'edge:' + edgeId });
            if (patch.label !== undefined) e.label = String(patch.label);
            if (patch.style !== undefined) e.style = String(patch.style || 'curve');
            if (patch.dashed !== undefined) e.dashed = !!patch.dashed;
            if (patch.color !== undefined) e.color = String(patch.color || '');
            if (patch.width !== undefined) e.width = Number(patch.width) || 2.2;
            if (patch.dir !== undefined) e.dir = String(patch.dir || 'forward');
            S._afterGraph(projectId, 'edge', { source: opts && opts.source, noEngine: true });
            return e;
        },
        removeEdges(projectId, edgeIds, opts) {
            const p = S.get(projectId);
            if (!p) return 0;
            const ids = new Set(edgeIds);
            const before = p.graph.edges.length;
            if (!p.graph.edges.some(e => ids.has(e.id))) return 0;
            if (!opts || opts.record !== false) LP.History.record(projectId, 'Suppression de liaison');
            p.graph.edges = p.graph.edges.filter(e => !ids.has(e.id));
            S._afterGraph(projectId, 'edge', { source: opts && opts.source });
            return before - p.graph.edges.length;
        },

        /* ---- Graphe global ---- */
        mergeGraph(projectId, fragment, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p || !fragment || !fragment.nodes || !fragment.nodes.length) return { nodeIds: [], edgeIds: [] };
            if (opts.record !== false) LP.History.record(projectId, opts.label || 'Insertion d’un modèle');
            const fb = G.bounds(fragment.nodes);
            const spot = S._freeSpot(p);
            const ox = opts.offsetX !== undefined ? opts.offsetX : spot.x - fb.minX;
            const oy = opts.offsetY !== undefined ? opts.offsetY : spot.y - fb.minY;
            const map = {};
            const nodeIds = [], edgeIds = [];
            fragment.nodes.forEach(n => {
                const copy = LP.makeNode(n.type, Object.assign(U.deepClone(n), { id: undefined, x: n.x + ox, y: n.y + oy }));
                map[n.id] = copy.id;
                p.graph.nodes.push(copy);
                nodeIds.push(copy.id);
            });
            (fragment.edges || []).forEach(e => {
                if (!map[e.from] || !map[e.to]) return;
                const edge = LP.makeEdge(map[e.from], e.fromPort, map[e.to], e.toPort, e.label, e);
                p.graph.edges.push(edge);
                edgeIds.push(edge.id);
            });
            S._afterGraph(projectId, 'template');
            return { nodeIds: nodeIds, edgeIds: edgeIds };
        },
        autoLayout(projectId, measured, opts) {
            opts = opts || {};
            const p = S.get(projectId);
            if (!p) return false;
            if (opts.record !== false) LP.History.record(projectId, 'Disposition en pyramide');
            const pos = G.layout(p, { measured: measured });
            p.graph.nodes.forEach(n => { if (pos[n.id]) { n.x = pos[n.id].x; n.y = pos[n.id].y; } });
            /* Oriente proprement les câbles en pyramide (bas -> haut) et latéraux (gauche <-> droite) */
            const map = {};
            p.graph.nodes.forEach(n => { map[n.id] = n; });
            p.graph.edges.forEach(e => {
                const a = map[e.from], b = map[e.to];
                if (!a || !b) return;
                const dx = b.x - a.x, dy = b.y - a.y;
                if (Math.abs(dx) > Math.abs(dy) && Math.abs(dy) < 160) {
                    if (dx > 0) {
                        if (a.type !== 'gate' || (e.fromPort !== 'yes' && e.fromPort !== 'no')) e.fromPort = 'right';
                        e.toPort = 'left';
                    } else {
                        if (a.type !== 'gate' || (e.fromPort !== 'yes' && e.fromPort !== 'no')) e.fromPort = 'left';
                        e.toPort = 'right';
                    }
                } else if (dy > 20) {
                    if (a.type !== 'gate' || (e.fromPort !== 'yes' && e.fromPort !== 'no')) e.fromPort = 'bottom';
                    e.toPort = 'top';
                }
            });
            p.settings.pyramidV1 = true;
            S._afterGraph(projectId, 'layout', { source: opts.source });
            return true;
        },
        setViewport(projectId, vp) {
            const p = S.get(projectId);
            if (!p) return;
            p.graph.viewport = { x: vp.x, y: vp.y, zoom: U.clamp(vp.zoom, 0.25, 2) };
            ST.save();
        }
    };

    /* Démarrage : le Shell appelle LP.Store.init() ; aucune action automatique ici. */
})();
