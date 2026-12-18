/* ==========================================================================
   LP SHELL — Projets de Vie & Workflows (My Reality)
   Cockpit de la catégorie : rail des projets, barre supérieure, bandeau
   stratégique, vues (Canvas / Stratégie & Jalons / Agenda / Split), simulation
   et exécution du flux, Mode Focus, galerie de modèles, import / export,
   onboarding, retours motivants et raccourcis clavier.
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    const U = LP.util;
    const EV = LP.EV;
    const esc = U.esc;
    const el = U.el;

    /* ----------------------------------------------------------------------
       0. CONSTANTES
       ---------------------------------------------------------------------- */
    const VIEW_DEFS = [
        { value: 'canvas', label: 'Canvas Workflow', short: 'Workflow', icon: 'layout', hint: 'Éditeur visuel de blocs type n8n (touche 1)' },
        { value: 'strategy', label: 'Fiche & Jalons', short: 'Fiche', icon: 'flag', hint: 'Vision, objectif, avancement et jalons (touche 2)' },
        { value: 'agenda', label: 'Synchronisation Agenda', short: 'Agenda', icon: 'calendar-check', hint: 'Créneaux liés et planification (touche 3)' },
        { value: 'split', label: 'Split Workflow + Agenda', short: 'Split', icon: 'columns', hint: 'Canvas et Agenda côte à côte (touche 4)' }
    ];
    const VIEW_KEYS = VIEW_DEFS.map(v => v.value);
    const NARROW_PX = 1150;
    const DENSITY_FULL_PX = 1560;
    const DENSITY_MID_PX = 1300;
    const INSPECTOR_W = 372;
    const DEFAULT_SPLIT = 0.6;
    const EMOJI_CHOICES = ['🚀', '🎯', '💰', '🫀', '🧠', '🤝', '🧘', '🎨', '🧭', '🏡', '📚', '💼', '🌱', '✈️', '🏋️', '🛠️', '💡', '🏆', '🎓', '🧩', '🔥', '⭐'];
    const TYPE_DISTRIBUTION_ORDER = ['objective', 'constraint', 'resource', 'strategy', 'trigger', 'action', 'gate', 'loop', 'blocker', 'outcome', 'note', 'custom', 'crm'];
    const STATUS_DISTRIBUTION_ORDER = ['done', 'active', 'scheduled', 'pending', 'blocked', 'skipped'];

    function milestoneCopy(level, project) {
        const name = project && project.title ? '« ' + project.title + ' »' : 'Ce projet';
        switch (level) {
            case 25: return { title: 'Premier quart accompli', message: name + ' a pris son élan : 25 % du chemin sont derrière vous. Gardez ce rythme.' };
            case 50: return { title: 'Mi-parcours atteint', message: name + ' passe la barre des 50 %. Le plus dur est franchi, la suite se construit.' };
            case 75: return { title: 'Dernière ligne droite', message: name + ' est à 75 % : la Vision devient tangible, concentrez-vous sur l’essentiel.' };
            case 100: return { title: 'Projet accompli', message: name + ' est terminé. Prenez un instant pour mesurer le chemin parcouru.' };
            default: return { title: 'Palier ' + level + ' % atteint', message: name + ' progresse. Poursuivez.' };
        }
    }

    /* ----------------------------------------------------------------------
       1. ÉTAT DU SHELL
       ---------------------------------------------------------------------- */
    const S = {
        mounted: false, root: null, ui: {},
        view: 'canvas', projectId: null,
        canvas: null, inspector: null, agendaView: null, cvHost: null, insSlot: null, strat: null,
        offGlobal: [], offView: [], offCanvas: [], viewTimers: [],
        selection: [], insOpen: false,
        search: '', showArchived: false, showHome: false, railOpen: false, railForceOpen: false, narrow: false, density: 'full',
        anCache: {}, saves: {}, sim: null, focus: null,
        visible: false, dirty: false, needsFit: false,
        prevProgress: {}, progressAt: {}, pendingCelebrations: [],
        dragId: null, dropInfo: null, ro: null, keyHandler: null,
        fitted: {}, remoteOff: null, flags: {}, flagRaf: 0, lastW: 0, lastResizeAt: 0
    };

    /* ----------------------------------------------------------------------
       2. OUTILS
       ---------------------------------------------------------------------- */
    function icon(name, size, cls) { return LP.icon(name, { size: size || 16, cls: cls }); }
    function $(sel, root) { return (root || S.root).querySelector(sel); }
    function $$(sel, root) { return Array.from((root || S.root).querySelectorAll(sel)); }
    function safeColor(c, fb) { return /^#[0-9a-fA-F]{3,8}$/.test(String(c || '')) ? c : (fb || '#38bdf8'); }
    function sameArr(a, b) {
        if (a === b) return true;
        if (!a || !b || a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
        return true;
    }
    function sameId(a, b) { return a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b); }
    function pref(key, def) {
        let v;
        try { v = LP.Store.prefs()[key]; } catch (e) { v = undefined; }
        return v === undefined ? def : v;
    }
    function setPref(key, value) { try { LP.Store.setPref(key, value); } catch (e) { /* ignore */ } return value; }
    function toast(msg, opts) { return LP.ui.toast(msg, opts); }
    function getProject() { return LP.Store.getActive(); }
    function nodeOf(p, id) { return p && id ? LP.Graph.node(p, id) : null; }
    function typeMeta(t) { return LP.NODE_TYPES[t] || LP.NODE_TYPES.action; }
    function isTabActive() {
        const t = document.getElementById('tab-projects');
        if (t) return t.classList.contains('active');
        return !!(S.root && S.root.offsetParent !== null);
    }
    function isRootVisible() { return !!(S.root && S.root.isConnected && S.root.offsetParent !== null && S.root.offsetWidth > 0); }
    function pctText(v) { return Math.round(Number(v) || 0) + ' %'; }
    function fmtDays(n) { return n + ' ' + U.plural(n, 'jour', 'jours'); }
    function shortDate(iso) { return U.isISO(iso) ? U.formatShortFR(iso, false) : ''; }
    function listen(scope, evt, fn) {
        const off = LP.bus.on(evt, fn);
        (scope === 'view' ? S.offView : S.offGlobal).push(off);
        return off;
    }
    function clearList(list) { while (list.length) { const f = list.pop(); try { f && f(); } catch (e) { console.error(e); } } }
    function delegate(root, evt, handler) {
        root.addEventListener(evt, function (e) {
            const t = e.target.closest ? e.target.closest('[data-act]') : null;
            if (!t || !root.contains(t)) return;
            handler(t.getAttribute('data-act'), t, e);
        });
    }
    function viewTimeout(fn, ms) {
        const t = setTimeout(function () { S.viewTimers = S.viewTimers.filter(x => x !== t); fn(); }, ms);
        S.viewTimers.push(t);
        return t;
    }
    function escMultiline(s) { return esc(s).replace(/\n/g, '<br>'); }

    /* Anneau mis à jour sur place (conserve la transition de l'arc). */
    function setRing(host, pct, o) {
        o = o || {};
        const size = o.size || 44;
        const v = U.clamp(Number(pct) || 0, 0, 100);
        let ring = host.querySelector('.lp-ring');
        if (!ring || ring.getAttribute('data-size') !== String(size)) {
            host.innerHTML = LP.ui.ring(v, o);
            ring = host.querySelector('.lp-ring');
            if (ring) ring.setAttribute('data-size', String(size));
            return;
        }
        const arc = ring.querySelector('.lp-ring-arc');
        if (arc) {
            const r = parseFloat(arc.getAttribute('r'));
            const c = 2 * Math.PI * r;
            arc.setAttribute('stroke-dashoffset', (c * (1 - v / 100)).toFixed(2));
            if (o.color) arc.setAttribute('stroke', o.color);
        }
        const lab = ring.querySelector('.lp-ring-label');
        if (lab) lab.innerHTML = Math.round(v) + '<small>%</small>';
        ring.setAttribute('aria-label', Math.round(v) + ' pour cent');
    }

    /* ----------------------------------------------------------------------
       3. ANALYSE (Engine) AVEC REPLI ET CACHE
       ---------------------------------------------------------------------- */
    function emptyAnalysis(p) {
        const m = (p && p.metrics) || {};
        return {
            progress: { global: p ? (p.progress || 0) : 0, workflows: p ? (p.progress || 0) : 0, agenda: null, velocity: 0 },
            breakdown: { nodesTotal: p ? p.graph.nodes.length : 0, nodesDone: 0, nodesSkipped: 0, weightDone: 0, weightTotal: 0, slotsPlanned: 0, slotsDone: 0, slotsMissed: 0, slotsUpcoming: 0, loopAdherence: null, kpiAvg: null },
            nodeStates: {}, nextBest: null, ranking: [], bottlenecks: [],
            streak: { current: m.streak || 0, best: m.bestStreak || 0, lastDate: m.lastExecutionDate || '', week: [] },
            milestones: { reached: m.reached || [], next: null, justReached: null },
            forecast: { estimatedDate: '', daysLeft: null, onTrack: null, remainingMinutes: 0, requiredPerWeek: 0, actualPerWeek: 0 },
            coach: { headline: '', message: '', tone: 'calm', vision: p ? p.vision : '', objective: p ? p.objective : '' }
        };
    }
    function normalizeAnalysis(a, p) {
        const base = emptyAnalysis(p);
        if (!a || typeof a !== 'object') return base;
        const out = Object.assign({}, base, a);
        out.progress = Object.assign({}, base.progress, a.progress || {});
        out.breakdown = Object.assign({}, base.breakdown, a.breakdown || {});
        out.streak = Object.assign({}, base.streak, a.streak || {});
        out.milestones = Object.assign({}, base.milestones, a.milestones || {});
        out.forecast = Object.assign({}, base.forecast, a.forecast || {});
        out.coach = Object.assign({}, base.coach, a.coach || {});
        out.nodeStates = a.nodeStates || {};
        out.ranking = Array.isArray(a.ranking) ? a.ranking : [];
        out.bottlenecks = Array.isArray(a.bottlenecks) ? a.bottlenecks : [];
        return out;
    }
    function analysisOf(p) {
        if (!p) return emptyAnalysis(null);
        let done = 0;
        for (let i = 0; i < p.graph.nodes.length; i++) if (p.graph.nodes[i].status === 'done') done++;
        const key = [p.id, p.updatedAt, p.graph.nodes.length, p.graph.edges.length, p.progress, done, U.todayISO()].join('|');
        const c = S.anCache[p.id];
        if (c && c.key === key) return c.value;
        let a = null;
        if (LP.Engine && typeof LP.Engine.analyze === 'function') {
            try { a = LP.Engine.analyze(p); } catch (e) { console.error('[LP Shell] Engine.analyze', e); }
        }
        const value = normalizeAnalysis(a, p);
        S.anCache[p.id] = { key: key, value: value };
        return value;
    }
    function invalidateAnalysis(id) { if (id === undefined) S.anCache = {}; else delete S.anCache[id]; }
    function effectiveStatus(a, node) {
        const st = a && a.nodeStates && a.nodeStates[node.id];
        return (st && st.effective) || node.status || 'pending';
    }

    /* Évolution récente (7 jours) à partir de metrics.history. */
    function recentDelta(p) {
        const hist = (p.metrics && p.metrics.history ? p.metrics.history : []).filter(h => h && U.isISO(h.date)).slice().sort((a, b) => a.date < b.date ? -1 : 1);
        if (!hist.length) return null;
        const today = U.todayISO();
        const limit = U.addDays(today, -7);
        let ref = null;
        for (let i = 0; i < hist.length; i++) { if (hist[i].date <= limit) ref = hist[i]; }
        if (!ref) ref = hist[0];
        const days = Math.max(1, U.diffDays(ref.date, today));
        return { delta: Math.round((p.progress || 0) - (ref.progress || 0)), days: days };
    }
    function deltaHtml(d) {
        if (!d) return '<span class="lp-sh-delta is-flat">Nouvel historique</span>';
        const cls = d.delta > 0 ? 'is-up' : d.delta < 0 ? 'is-down' : 'is-flat';
        const sign = d.delta > 0 ? '+' : d.delta < 0 ? '−' : '';
        const arrow = d.delta > 0 ? '▲' : d.delta < 0 ? '▼' : '●';
        return '<span class="lp-sh-delta ' + cls + '">' + arrow + ' ' + sign + Math.abs(d.delta) + ' pt' + (Math.abs(d.delta) > 1 ? 's' : '') + ' <small>sur ' + (d.days >= 28 ? '30' : d.days) + ' j</small></span>';
    }
    function dueInfo(p) {
        if (!p.deadline) return { text: 'Sans échéance', cls: '' };
        if ((p.progress || 0) >= 100) return { text: 'Accompli', cls: 'is-ok' };
        const d = U.diffDays(U.todayISO(), p.deadline);
        if (d < 0) return { text: 'En retard de ' + fmtDays(-d), cls: 'is-late' };
        if (d === 0) return { text: 'Échéance aujourd’hui', cls: 'is-soon' };
        if (d <= 14) return { text: 'Échéance dans ' + fmtDays(d), cls: 'is-soon' };
        return { text: 'Échéance ' + shortDate(p.deadline), cls: '' };
    }
    function nextBestNode(p, a) {
        if (!p || !a || !a.nextBest || !a.nextBest.nodeId) return null;
        return nodeOf(p, a.nextBest.nodeId);
    }

    /* Sauvegardes différées des champs texte (titre, vision, objectif, description). */
    function queueSave(projectId, field, value, delay) {
        const key = String(projectId) + '::' + field;
        const cur = S.saves[key] || (S.saves[key] = { projectId: projectId, field: field, value: value, timer: null });
        cur.value = value;
        clearTimeout(cur.timer);
        if (delay === 0) { commitSave(key); return; }
        cur.timer = setTimeout(function () { commitSave(key); }, delay === undefined ? 650 : delay);
    }
    function commitSave(key) {
        const s = S.saves[key];
        if (!s) return;
        clearTimeout(s.timer);
        delete S.saves[key];
        const p = LP.Store.get(s.projectId);
        if (!p) return;
        if (String(p[s.field] || '') === String(s.value || '')) return;
        const patch = {};
        patch[s.field] = s.value;
        LP.Store.updateProject(p.id, patch, 'strategy-' + s.field);
    }
    function flushSaves() { Object.keys(S.saves).forEach(commitSave); }

    /* ----------------------------------------------------------------------
       4. GABARIT DU SHELL (rail + barre + bandeau + scène)
       ---------------------------------------------------------------------- */
    function ensureRoot() {
        let root = document.getElementById('lpRoot');
        if (!root) {
            const tab = document.getElementById('tab-projects');
            if (!tab) return null;
            root = document.createElement('div');
            root.id = 'lpRoot';
            tab.appendChild(root);
        }
        root.classList.add('lp-root', 'lp-sh-root');
        return root;
    }

    function actionButton(act, iconName, label, cls, tip) {
        return '<button type="button" class="lp-btn lp-sh-act ' + (cls || '') + '" data-act="' + act + '" aria-label="' + esc(tip || label) + '" data-lp-tip="' + esc(tip || label) + '">' +
            icon(iconName, 15) + '<span class="lp-sh-act-label">' + esc(label) + '</span></button>';
    }

    function buildSkeleton(root) {
        root.innerHTML =
            '<div class="lp-sh-layout">' +
                '<div class="lp-sh-rail-back" data-act="rail-close"></div>' +
                '<aside class="lp-sh-rail" aria-label="Projets de Vie">' +
                    '<div class="lp-sh-rail-head">' +
                        '<button type="button" class="lp-btn lp-btn-ghost lp-btn-icon lp-btn-sm lp-sh-home-btn" data-act="go-home" aria-label="Revenir à la page de départ" data-lp-tip="Page de départ" data-lp-tip-pos="right">' + icon('home', 16) + '</button>' +
                        '<span class="lp-sh-rail-title">' + icon('layers', 15) + '<span class="lp-sh-rail-title-text">Projets de Vie</span></span>' +
                        '<button type="button" class="lp-btn lp-btn-ghost lp-btn-icon lp-btn-sm" data-act="rail-toggle" aria-label="Replier ou déployer la liste des projets" data-lp-tip="Replier / déployer">' + icon('chevron-left', 16, 'lp-sh-rail-chev') + '</button>' +
                    '</div>' +
                    '<div class="lp-sh-rail-tools">' +
                        '<label class="lp-sh-search">' + icon('search', 14) + '<input type="search" class="lp-sh-search-input" placeholder="Rechercher un projet…" aria-label="Rechercher un projet" autocomplete="off"></label>' +
                        '<button type="button" class="lp-btn lp-btn-primary lp-btn-sm lp-sh-newbtn" data-act="new-project">' + icon('plus', 14) + '<span class="lp-sh-newbtn-label">Nouveau projet</span></button>' +
                        '<button type="button" class="lp-sh-ai-gen-btn" onclick="window.MathiasStudio && window.MathiasStudio.openBoardGeneratorModal()" title="Décrire un objectif pour générer automatiquement un tableau de projet complet avec Mathias IA">✨ Nouveau tableau IA</button>' +
                    '</div>' +
                    '<ul class="lp-sh-plist lp-scroll" role="listbox" aria-label="Liste des projets"></ul>' +
                    '<div class="lp-sh-rail-foot">' +
                        '<label class="lp-sh-switch" data-lp-tip="Afficher aussi les projets archivés"><input type="checkbox" class="lp-sh-arch-toggle"><span class="lp-sh-switch-ui"></span><span class="lp-sh-switch-text">Afficher les archivés <em class="lp-sh-arch-count"></em></span></label>' +
                        '<div class="lp-sh-rail-stats"></div>' +
                    '</div>' +
                '</aside>' +
                '<div class="lp-sh-main">' +
                    '<header class="lp-sh-topbar">' +
                        '<div class="lp-sh-tb-row lp-sh-tb-top">' +
                            '<button type="button" class="lp-btn lp-btn-icon lp-sh-railopen" data-act="rail-toggle" aria-label="Afficher la liste des projets" data-lp-tip="Liste des projets">' + icon('layers', 16) + '</button>' +
                            '<div class="lp-sh-ident">' +
                                '<span class="lp-sh-tile" data-ref="tile">🎯</span>' +
                                '<div class="lp-sh-ident-text">' +
                                    '<input type="text" class="lp-sh-title" data-ref="title" aria-label="Titre du projet (modifiable)" maxlength="120" spellcheck="false" autocomplete="off">' +
                                    '<span class="lp-sh-pillar" data-ref="pillar"></span>' +
                                '</div>' +
                                '<button type="button" class="lp-btn lp-btn-ghost lp-btn-icon lp-btn-sm" data-act="quick-switch" aria-label="Changer de projet" data-lp-tip="Changer de projet">' + icon('chevron-down', 16) + '</button>' +
                            '</div>' +
                            '<div class="lp-sh-views lp-seg" role="tablist" aria-label="Vues du projet" data-ref="views"></div>' +
                            '<div class="lp-sh-tb-right">' +
                                '<div class="lp-sh-studio-btns">' +
                                    '<button type="button" class="lp-btn lp-sh-hub-btn" data-act="studio-catalog" data-lp-tip="Ouvrir le Catalogue Stratégique Pleine Page pour choisir et poser une carte sur la Map">🧭 <span>Catalogue de Cartes</span></button>' +
                                    '<button type="button" class="lp-btn lp-sh-builder-btn" data-act="studio-builder" data-lp-tip="Créer une carte ou un bloc sur-mesure (KPI, tableau, kanban, calculateur…)">✨ <span>Créer Carte</span></button>' +
                                    '<button type="button" class="lp-btn lp-sh-tpl-btn" data-act="studio-templates" data-lp-tip="Déployer un template complet ou une architecture multi-zones">🗺️ <span>Templates</span></button>' +
                                '</div>' +
                                '<div class="lp-sh-gpct" data-ref="gpct" data-lp-tip="Avancement global du projet">' +
                                    '<span class="lp-sh-gring" data-ref="gring"></span>' +
                                    '<span class="lp-sh-gtext"><strong data-ref="gval">0 %</strong><span data-ref="gdelta"></span></span>' +
                                '</div>' +
                                '<button type="button" class="lp-btn lp-sh-params-btn" data-act="more" aria-label="Paramètres et actions du projet" data-lp-tip="Paramètres et actions">' + icon('sliders', 15) + '<span>Paramètres</span></button>' +
                            '</div>' +
                        '</div>' +
                    '</header>' +
                    '<div class="lp-sh-dock" data-ref="dock" aria-label="Barre de pilotage du projet">' +
                        '<div class="lp-sh-dock-left">' +
                            '<button type="button" class="lp-sh-dock-ico" data-act="rail-toggle" aria-label="Liste des projets" data-lp-tip="Ouvrir / fermer la liste des projets">' + icon('layers', 15) + '</button>' +
                            '<button type="button" class="lp-sh-dock-ico" data-act="go-home" aria-label="Accueil Projets" data-lp-tip="Accueil Projets (3 choix)">' + icon('home', 15) + '</button>' +
                            '<span class="lp-sh-dock-sep" data-ref="dockSep1" aria-hidden="true"></span>' +
                            '<button type="button" class="lp-sh-dock-pill" data-act="dock-toggle" data-ref="dockBtn" aria-expanded="false" data-lp-tip="Projet, vision & progression">' +
                                '<span class="lp-sh-dock-ico-em" data-ref="dockEmoji">🎯</span>' +
                                '<span class="lp-sh-dock-name" data-ref="dockName">Projet</span>' +
                                '<span class="lp-sh-dock-pct" data-ref="dockPct">0 %</span>' +
                                icon('chevron-down', 13) +
                            '</button>' +
                            '<div class="lp-sh-dock-views" data-ref="dockViews">' +
                                '<button type="button" class="lp-sh-dv-btn is-active" data-act="view" data-view="canvas">Map Workflow</button>' +
                                '<button type="button" class="lp-sh-dv-btn" data-act="view" data-view="strategy">Fiche &amp; KPI</button>' +
                                '<button type="button" class="lp-sh-dv-btn" data-act="view" data-view="agenda">Agenda</button>' +
                                '<button type="button" class="lp-sh-dv-btn" data-act="view" data-view="split">Split</button>' +
                            '</div>' +
                        '</div>' +
                        '<div class="lp-sh-dock-right">' +
                            '<button type="button" class="lp-sh-dock-act is-primary" data-act="studio-catalog" data-lp-tip="Ouvrir le Studio Stratégique (31 Cartes Stratégie en priorité, Champ unitaire & 167 Cartes)">＋ <span>Studio de Cartes</span></button>' +
                            '<button type="button" class="lp-sh-dock-act is-intent" data-act="studio-builder" data-lp-tip="Créer votre propre carte sur-mesure (cases, compteurs, prix côte à côte…)">✨ <span>Créer une carte</span></button>' +
                            '<button type="button" class="lp-sh-dock-act" data-act="studio-diagrams" data-lp-tip="Poser un Diagramme prêt entouré d’un Grand Carré Blanc">⬜ <span>Diagrammes Prêts</span></button>' +
                            '<span class="lp-sh-dock-sep" aria-hidden="true"></span>' +
                            '<button type="button" class="lp-sh-dock-ico" data-act="more" aria-label="Paramètres" data-lp-tip="Paramètres & actions">' + icon('sliders', 15) + '</button>' +
                        '</div>' +
                    '</div>' +
                    '<section class="lp-sh-banner" aria-label="Bandeau stratégique"></section>' +
                    '<div class="lp-sh-stage"></div>' +
                '</div>' +
            '</div>' +
            '<div class="lp-sh-dock-pop" data-ref="dockPop" hidden></div>' +
            '<div class="lp-sh-focus-host"></div>';
        const ui = S.ui = {};
        ui.layout = $('.lp-sh-layout', root);
        ui.rail = $('.lp-sh-rail', root);
        ui.railList = $('.lp-sh-plist', root);
        ui.search = $('.lp-sh-search-input', root);
        ui.archToggle = $('.lp-sh-arch-toggle', root);
        ui.archCount = $('.lp-sh-arch-count', root);
        ui.railStats = $('.lp-sh-rail-stats', root);
        ui.main = $('.lp-sh-main', root);
        ui.topbar = $('.lp-sh-topbar', root);
        ui.tile = $('[data-ref="tile"]', root);
        ui.title = $('[data-ref="title"]', root);
        ui.pillar = $('[data-ref="pillar"]', root);
        ui.views = $('[data-ref="views"]', root);
        ui.gpct = $('[data-ref="gpct"]', root);
        ui.gring = $('[data-ref="gring"]', root);
        ui.gval = $('[data-ref="gval"]', root);
        ui.gdelta = $('[data-ref="gdelta"]', root);
        ui.paramsBtn = $('.lp-sh-params-btn', root);
        ui.actions = null;
        ui.banner = $('.lp-sh-banner', root);
        ui.stage = $('.lp-sh-stage', root);
        ui.dock = $('[data-ref="dock"]', root);
        ui.dockSep1 = $('[data-ref="dockSep1"]', root);
        ui.dockBtn = $('[data-ref="dockBtn"]', root);
        ui.dockEmoji = $('[data-ref="dockEmoji"]', root);
        ui.dockName = $('[data-ref="dockName"]', root);
        ui.dockPct = $('[data-ref="dockPct"]', root);
        ui.dockViews = $('[data-ref="dockViews"]', root);
        ui.dockPop = $('[data-ref="dockPop"]', root);
        ui.focusHost = $('.lp-sh-focus-host', root);
        buildViewSwitch();
    }

    function buildViewSwitch() {
        S.ui.views.innerHTML = VIEW_DEFS.map(v =>
            '<button type="button" class="lp-seg-btn lp-sh-vbtn" role="tab" data-act="view" data-view="' + v.value + '" data-lp-tip="' + esc(v.hint) + '" aria-label="' + esc(v.label) + '">' +
                icon(v.icon, 15) + '<span class="lp-sh-vl-full">' + esc(v.label) + '</span><span class="lp-sh-vl-short">' + esc(v.short) + '</span></button>'
        ).join('');
    }

    /* ----------------------------------------------------------------------
       5. RAIL DES PROJETS
       ---------------------------------------------------------------------- */
    function railProjects() {
        let list = LP.Store.all({ archived: S.showArchived });
        const q = S.search.trim().toLowerCase();
        if (q) list = list.filter(p => (p.title + ' ' + p.pillarLabel + ' ' + p.vision + ' ' + p.objective).toLowerCase().indexOf(q) >= 0);
        return list;
    }

    function railItemHtml(p) {
        const a = analysisOf(p);
        const color = safeColor(p.color);
        const nb = nextBestNode(p, a);
        const due = dueInfo(p);
        const active = !S.showHome && sameId(p.id, S.projectId);
        const pill = p.archived
            ? '<span class="lp-sh-pnext is-archived">' + icon('archive', 11) + '<span>Archivé</span></span>'
            : (nb && (p.progress || 0) < 100
                ? '<span class="lp-sh-pnext" data-lp-tip="Prochain nœud : ' + esc(nb.title) + '">' + icon('arrow-right', 11) + '<span>' + esc(U.truncate(nb.title, 30)) + '</span></span>'
                : ((p.progress || 0) >= 100 ? '<span class="lp-sh-pnext is-done">' + icon('trophy', 11) + '<span>Accompli</span></span>' : ''));
        return '<li class="lp-sh-pitem' + (active ? ' is-active' : '') + (p.archived ? ' is-archived' : '') + '" role="option" aria-selected="' + (active ? 'true' : 'false') + '" tabindex="0" draggable="true" data-id="' + esc(p.id) + '" style="--c:' + color + '" data-lp-tip-pos="right">' +
            '<span class="lp-sh-ptile" data-lp-tip="' + esc(p.title) + '" data-lp-tip-pos="right">' + esc(p.icon || '🎯') + '</span>' +
            '<span class="lp-sh-pbody">' +
                '<span class="lp-sh-ptitle">' + esc(p.title) + '</span>' +
                '<span class="lp-sh-pmeta"><span class="lp-sh-ppillar">' + esc(p.pillarLabel || '') + '</span><span class="lp-sh-pdue ' + due.cls + '">' + esc(due.text) + '</span></span>' +
                pill +
            '</span>' +
            '<span class="lp-sh-pring">' + LP.ui.ring(p.progress || 0, { size: 38, stroke: 4, color: color, fontScale: 0.29 }) + '</span>' +
            '<button type="button" class="lp-sh-pmore" data-act="pmenu" aria-label="Actions du projet ' + esc(p.title) + '">' + icon('more', 15) + '</button>' +
        '</li>';
    }

    function renderRail() {
        const ui = S.ui;
        if (!ui.railList || S.dragId) return;
        const list = railProjects();
        const all = LP.Store.all({ archived: true });
        const archivedCount = all.filter(p => p.archived).length;
        ui.railList.innerHTML = list.length
            ? list.map(railItemHtml).join('')
            : '<li class="lp-sh-pempty">' + (S.search ? 'Aucun projet ne correspond à « ' + esc(S.search) + ' ».' : (all.length ? 'Aucun projet actif. Activez l’affichage des archivés.' : 'Aucun projet pour le moment.')) + '</li>';
        ui.archToggle.checked = S.showArchived;
        ui.archCount.textContent = archivedCount ? '(' + archivedCount + ')' : '';
        const st = LP.Store.stats();
        ui.railStats.innerHTML = '<span class="lp-sh-stat-avg"><strong>' + st.average + ' %</strong><span>moyenne globale</span></span>' +
            '<span class="lp-sh-stat-count"><strong>' + st.count + '</strong><span>' + U.plural(st.count, 'projet', 'projets') + '</span></span>';
        applyRailState();
    }

    function applyRailState() {
        const ui = S.ui;
        if (!ui.rail) return;
        const collapsed = S.narrow ? !S.railForceOpen : !S.railOpen;
        ui.rail.classList.toggle('is-collapsed', collapsed);
        ui.rail.classList.toggle('is-overlay', S.narrow && S.railForceOpen);
        ui.layout.classList.toggle('is-rail-overlay', S.narrow && S.railForceOpen);
        ui.layout.classList.toggle('is-narrow', S.narrow);
        const chev = $('.lp-sh-rail-chev', ui.rail);
        if (chev) chev.style.transform = collapsed ? 'rotate(180deg)' : '';
        const homeBtn = $('.lp-sh-home-btn', ui.rail);
        if (homeBtn) homeBtn.classList.toggle('is-active', !!S.showHome || !getProject());
        const railFab = S.root ? $('.lp-cv-fab-rail', S.root) : null;
        if (railFab) {
            railFab.classList.toggle('is-active', !collapsed);
            railFab.setAttribute('aria-pressed', !collapsed ? 'true' : 'false');
        }
    }

    function goHome() {
        closeDockPop();
        S.showHome = true;
        S.railOpen = false;
        S.railForceOpen = false;
        setPref('railCollapsed', true);
        if (S.mapFullscreen) S.mapFullscreen = false;
        mountView();
        renderRail();
        updateTopbar();
    }

    function toggleRail() {
        if (S.narrow) {
            S.railForceOpen = !S.railForceOpen;
        } else {
            S.railOpen = !S.railOpen;
            setPref('railCollapsed', !S.railOpen);
        }
        applyRailState();
        queueCanvasResize();
    }

    function openProjectMenu(id, anchor, ev) {
        const p = LP.Store.get(id);
        if (!p) return;
        const all = LP.Store.all({ archived: true });
        const idx = all.findIndex(x => sameId(x.id, p.id));
        const items = [
            { heading: U.truncate(p.title, 30) },
            { label: 'Ouvrir', icon: 'eye', onClick: function () { selectProject(p.id); } },
            { label: 'Renommer', icon: 'edit', onClick: function () { renameProject(p.id); } },
            { label: 'Dupliquer', icon: 'copy', onClick: function () { duplicateProject(p.id); } },
            { label: p.archived ? 'Désarchiver' : 'Archiver', icon: 'archive', onClick: function () { toggleArchive(p.id); } },
            { label: 'Exporter en JSON', icon: 'download', onClick: function () { exportProject(p.id); } },
            { separator: true },
            { label: 'Monter dans la liste', icon: 'chevron-up', disabled: idx <= 0, onClick: function () { LP.Store.moveProject(p.id, -1); } },
            { label: 'Descendre dans la liste', icon: 'chevron-down', disabled: idx < 0 || idx >= all.length - 1, onClick: function () { LP.Store.moveProject(p.id, 1); } },
            { separator: true },
            { label: 'Supprimer', icon: 'trash', danger: true, onClick: function () { deleteProject(p.id); } }
        ];
        if (anchor) LP.ui.dropdown(anchor, items, { align: 'right' });
        else if (ev) LP.ui.contextMenu(items, ev.clientX, ev.clientY);
    }

    function renameProject(id) {
        const p = LP.Store.get(id);
        if (!p) return;
        LP.ui.prompt('Nouveau titre du projet', { title: 'Renommer le projet', value: p.title, okLabel: 'Renommer', placeholder: 'Titre du projet' }).then(function (v) {
            if (v && v !== p.title) LP.Store.updateProject(p.id, { title: v }, 'rename');
        });
    }
    function duplicateProject(id) {
        const copy = LP.Store.duplicateProject(id);
        if (copy) toast('Projet dupliqué : « ' + copy.title + ' ». Les créneaux d’agenda ne sont pas copiés.', { type: 'success' });
    }
    function toggleArchive(id) {
        const p = LP.Store.get(id);
        if (!p) return;
        const archiving = !p.archived;
        LP.Store.updateProject(p.id, { archived: archiving }, archiving ? 'archive' : 'unarchive');
        if (archiving && sameId(S.projectId, p.id) && !S.showArchived) {
            const next = LP.Store.all()[0];
            LP.Store.setActive(next ? next.id : null);
        }
        toast(archiving ? 'Projet archivé.' : 'Projet désarchivé.', {
            icon: 'archive',
            action: { label: 'Annuler', onClick: function () { toggleArchive(id); } }
        });
        renderRail();
    }
    function exportProject(id) {
        if (LP.Storage.exportToFile(id)) toast('Export du projet téléchargé.', { type: 'success', icon: 'download' });
    }
    function deleteProject(id) {
        const p = LP.Store.get(id);
        if (!p) return;
        let linked = 0;
        try { if (LP.Agenda && LP.Agenda.findLinked) linked = LP.Agenda.findLinked(p.id).length; } catch (e) { /* ignore */ }
        LP.ui.confirm('Supprimer définitivement le projet « ' + p.title + ' » ?', {
            title: 'Supprimer le projet', danger: true, okLabel: 'Supprimer',
            detail: 'Ses ' + p.graph.nodes.length + ' nœuds seront perdus' + (linked ? ' et ' + linked + ' ' + U.plural(linked, 'événement lié sera retiré', 'événements liés seront retirés') + ' de l’Agenda' : '') + '. Pensez à exporter une sauvegarde si besoin.'
        }).then(function (ok) {
            if (!ok) return;
            LP.Store.deleteProject(p.id);
            toast('Projet supprimé.', { icon: 'trash' });
        });
    }

    function bindRail() {
        const ui = S.ui;
        ui.search.addEventListener('input', U.debounce(function () { S.search = ui.search.value; renderRail(); }, 120));
        ui.archToggle.addEventListener('change', function () { S.showArchived = ui.archToggle.checked; renderRail(); });
        ui.railList.addEventListener('click', function (e) {
            const more = e.target.closest('[data-act="pmenu"]');
            const li = e.target.closest('.lp-sh-pitem');
            if (!li) return;
            if (more) { e.stopPropagation(); openProjectMenu(li.getAttribute('data-id'), more); return; }
            selectProject(li.getAttribute('data-id'));
            if (S.narrow) { S.railForceOpen = false; applyRailState(); }
        });
        ui.railList.addEventListener('contextmenu', function (e) {
            const li = e.target.closest('.lp-sh-pitem');
            if (!li) return;
            e.preventDefault();
            openProjectMenu(li.getAttribute('data-id'), null, e);
        });
        ui.railList.addEventListener('keydown', function (e) {
            const li = e.target.closest('.lp-sh-pitem');
            if (!li) return;
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectProject(li.getAttribute('data-id')); return; }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const items = $$('.lp-sh-pitem', ui.railList);
                const i = items.indexOf(li);
                const n = items[e.key === 'ArrowDown' ? Math.min(items.length - 1, i + 1) : Math.max(0, i - 1)];
                if (n) n.focus();
            }
            if (e.key === 'F10' && e.shiftKey) { e.preventDefault(); openProjectMenu(li.getAttribute('data-id'), $('[data-act="pmenu"]', li)); }
        });
        /* Glisser-déposer pour réordonner */
        ui.railList.addEventListener('dragstart', function (e) {
            const li = e.target.closest ? e.target.closest('.lp-sh-pitem') : null;
            if (!li) return;
            S.dragId = li.getAttribute('data-id');
            try { e.dataTransfer.setData('text/plain', S.dragId); e.dataTransfer.effectAllowed = 'move'; } catch (err) { /* ignore */ }
            setTimeout(function () { li.classList.add('is-dragging'); }, 0);
        });
        ui.railList.addEventListener('dragover', function (e) {
            if (!S.dragId) return;
            const li = e.target.closest('.lp-sh-pitem');
            e.preventDefault();
            $$('.drop-before, .drop-after', ui.railList).forEach(n => n.classList.remove('drop-before', 'drop-after'));
            S.dropInfo = null;
            if (!li || li.getAttribute('data-id') === S.dragId) return;
            const r = li.getBoundingClientRect();
            const after = e.clientY > r.top + r.height / 2;
            li.classList.add(after ? 'drop-after' : 'drop-before');
            S.dropInfo = { id: li.getAttribute('data-id'), after: after };
        });
        ui.railList.addEventListener('drop', function (e) {
            if (!S.dragId) return;
            e.preventDefault();
            const dragId = S.dragId, info = S.dropInfo;
            finishDrag();
            if (!info) return;
            const rest = LP.Store.all({ archived: true }).filter(p => !sameId(p.id, dragId));
            const ti = rest.findIndex(p => sameId(p.id, info.id));
            if (ti < 0) return;
            LP.Store.reorder(dragId, ti + (info.after ? 1 : 0));
        });
        ui.railList.addEventListener('dragend', function () { finishDrag(); });
        ui.railList.addEventListener('dragleave', function (e) {
            if (!ui.railList.contains(e.relatedTarget)) $$('.drop-before, .drop-after', ui.railList).forEach(n => n.classList.remove('drop-before', 'drop-after'));
        });
    }
    function finishDrag() {
        S.dragId = null;
        S.dropInfo = null;
        if (S.ui.railList) $$('.is-dragging, .drop-before, .drop-after', S.ui.railList).forEach(n => n.classList.remove('is-dragging', 'drop-before', 'drop-after'));
        renderRail();
    }

    /* ----------------------------------------------------------------------
       6. BARRE SUPÉRIEURE
       ---------------------------------------------------------------------- */
    function updateTopbar() {
        const ui = S.ui;
        if (!ui.topbar) return;
        const p = S.showHome ? null : getProject();
        if (S.root) S.root.classList.toggle('is-home-screen', !p);
        ui.topbar.classList.toggle('is-empty', !p);
        $$('.lp-sh-vbtn', ui.views).forEach(function (b) {
            const on = b.getAttribute('data-view') === S.view;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
            b.disabled = !p;
        });
        if (ui.dockViews) {
            $$('.lp-sh-dv-btn', ui.dockViews).forEach(function (b) {
                const on = b.getAttribute('data-view') === S.view;
                b.classList.toggle('is-active', on);
                b.disabled = !p;
            });
        }
        if (ui.paramsBtn) ui.paramsBtn.classList.toggle('is-sim-active', !!S.sim);
        if (!p) {
            ui.tile.textContent = '🎯';
            ui.tile.style.setProperty('--c', '#38bdf8');
            ui.title.value = '';
            ui.title.placeholder = 'Aucun projet';
            ui.title.disabled = true;
            ui.pillar.textContent = 'Créez votre premier Projet de Vie';
            setRing(ui.gring, 0, { size: 46, stroke: 5, color: '#38bdf8' });
            ui.gval.textContent = '0 %';
            ui.gdelta.innerHTML = '';
            if (ui.dockBtn) ui.dockBtn.hidden = true;
            if (ui.dockSep1) ui.dockSep1.hidden = true;
            closeDockPop();
            return;
        }
        const color = safeColor(p.color);
        ui.tile.textContent = p.icon || '🎯';
        ui.tile.style.setProperty('--c', color);
        ui.title.disabled = false;
        if (document.activeElement !== ui.title) ui.title.value = p.title;
        ui.pillar.textContent = p.pillarLabel || LP.pillarMeta(p.pillar).label;
        setRing(ui.gring, p.progress || 0, { size: 46, stroke: 5, color: color });
        ui.gval.textContent = pctText(p.progress);
        ui.gdelta.innerHTML = deltaHtml(recentDelta(p));
        if (ui.dockBtn) ui.dockBtn.hidden = false;
        if (ui.dockSep1) ui.dockSep1.hidden = false;
        if (ui.dockEmoji) ui.dockEmoji.textContent = p.icon || '🎯';
        if (ui.dockName) ui.dockName.textContent = U.truncate(p.title || 'Projet', 24);
        if (ui.dockPct) ui.dockPct.textContent = pctText(p.progress);
        if (S.dockOpen) renderDockPop();
    }

    function renderDockPop() {
        const pop = S.ui.dockPop;
        const p = getProject();
        if (!pop || !p) return;
        const a = analysisOf(p);
        const g = a.progress;
        const color = safeColor(p.color);
        const nb = nextBestNode(p, a);
        const viewsHtml = VIEW_DEFS.map(v =>
            '<button type="button" class="lp-sh-dp-vbtn' + (S.view === v.value ? ' is-active' : '') + '" data-act="dock-view" data-view="' + v.value + '">' +
                icon(v.icon, 13) + '<span>' + esc(v.short) + '</span>' +
            '</button>'
        ).join('');
        const miniM = (lbl, val, col) => {
            const has = val !== null && val !== undefined;
            return '<div class="lp-sh-dp-m"><span>' + esc(lbl) + '<strong>' + (has ? Math.round(val) + ' %' : '—') + '</strong></span>' +
                '<div class="lp-sh-dp-bar"><i style="width:' + (has ? Math.round(val) : 0) + '%;background:' + col + '"></i></div></div>';
        };
        pop.innerHTML =
            '<div class="lp-sh-dp-head">' +
                '<span class="lp-sh-dp-ico">' + esc(p.icon || '🎯') + '</span>' +
                '<div class="lp-sh-dp-title"><strong>' + esc(p.title || 'Projet') + '</strong><span>' + esc(p.pillarLabel || LP.pillarMeta(p.pillar).label) + '</span></div>' +
                '<button type="button" class="lp-btn lp-btn-ghost lp-btn-sm" data-act="quick-switch" data-lp-tip="Changer de projet">' + icon('chevron-down', 14) + '</button>' +
            '</div>' +
            '<div class="lp-sh-dp-views">' + viewsHtml + '</div>' +
            '<div class="lp-sh-dp-texts">' +
                '<div class="lp-sh-dp-row" data-act="dock-strategy"><span class="lp-sh-dp-k">Vision</span><span class="lp-sh-dp-v">' + (p.vision ? esc(U.truncate(p.vision, 90)) : '<em>À définir</em>') + '</span></div>' +
                '<div class="lp-sh-dp-row" data-act="dock-strategy"><span class="lp-sh-dp-k">Objectif</span><span class="lp-sh-dp-v">' + (p.objective ? esc(U.truncate(p.objective, 90)) : '<em>À définir</em>') + '</span></div>' +
            '</div>' +
            '<div class="lp-sh-dp-grid">' +
                miniM('Global', g.global, color) +
                miniM('Workflows', g.workflows, '#38bdf8') +
                miniM('Agenda', g.agenda, '#fbbf24') +
                miniM('Vélocité', g.velocity, '#34d399') +
            '</div>' +
            (nb ? '<button type="button" class="lp-sh-dp-next" data-act="dock-next">' + icon('bolt', 13) + '<span>Prochain : <strong>' + esc(U.truncate(nb.title, 34)) + '</strong></span>' + icon('arrow-right', 13) + '</button>' : '');
    }

    function openDockPop() {
        if (!getProject() || !S.ui.dockPop) return;
        S.dockOpen = true;
        renderDockPop();
        S.ui.dockPop.hidden = false;
        if (S.ui.dockBtn) S.ui.dockBtn.setAttribute('aria-expanded', 'true');
        if (S.ui.dock) S.ui.dock.classList.add('is-open');
    }

    function closeDockPop() {
        S.dockOpen = false;
        if (S.ui.dockPop) S.ui.dockPop.hidden = true;
        if (S.ui.dockBtn) S.ui.dockBtn.setAttribute('aria-expanded', 'false');
        if (S.ui.dock) S.ui.dock.classList.remove('is-open');
    }

    function toggleDockPop() {
        if (S.dockOpen) closeDockPop();
        else openDockPop();
    }

    function setMapFullscreen(on, opts) {
        const next = !!on && !!getProject();
        S.mapFullscreen = next;
        S.railOpen = false;
        S.railForceOpen = false;
        setPref('railCollapsed', true);
        applyRailState();
        queueCanvasResize();
        if (opts && opts.fit) {
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    if (S.canvas) {
                        try { S.canvas.fit({ padding: 52 }); } catch (e) { /* ignore */ }
                        if (opts.cascade && S.canvas.playCascadeEntrance) {
                            try { S.canvas.playCascadeEntrance(); } catch (e) { /* ignore */ }
                        }
                    }
                });
            });
        }
    }

    function pulseGlobalRing() {
        const g = S.ui.gpct;
        if (!g) return;
        g.classList.remove('is-pulse');
        void g.offsetWidth;
        g.classList.add('is-pulse');
        setTimeout(function () { g.classList.remove('is-pulse'); }, 1100);
    }

    function openQuickSwitch(anchor) {
        const list = LP.Store.all({ archived: S.showArchived });
        if (!list.length) { openNewProject(); return; }
        const items = [{ heading: 'Basculer vers un projet' }].concat(list.map(function (p) {
            return {
                label: (p.icon || '🎯') + '  ' + U.truncate(p.title, 34) + '  ·  ' + Math.round(p.progress || 0) + ' %',
                color: safeColor(p.color), active: sameId(p.id, S.projectId),
                onClick: function () { selectProject(p.id); }
            };
        }));
        items.push({ separator: true });
        items.push({ label: 'Nouveau projet…', icon: 'plus', onClick: function () { openNewProject(); } });
        LP.ui.dropdown(anchor, items, {});
    }

    function openAddNodeMenu(anchor) {
        if (!getProject()) return;
        withCanvas(function (cv) {
            if (cv && cv.openAddMenu) { cv.openAddMenu(); return; }
            const items = [{ heading: 'Type de nœud' }].concat(LP.NODE_ORDER.map(function (t) {
                const m = LP.NODE_TYPES[t];
                return { label: m.label, icon: m.icon, color: m.color, onClick: function () { addNodeOfType(t); } };
            }));
            LP.ui.dropdown(anchor, items, {});
        });
    }

    function addNodeOfType(type) {
        if (!getProject()) return;
        withCanvas(function (cv) {
            let node = null;
            try { node = cv.addNodeAtCenter(type); } catch (e) { console.error('[LP Shell] addNodeAtCenter', e); }
            if (node && node.id) {
                try { cv.select([node.id]); } catch (e) { /* ignore */ }
                S.selection = [node.id];
                updateTopbar();
                openInspector([node.id]);
            }
        });
    }

    function planSelected() {
        const p = getProject();
        if (!p) return;
        if (!LP.AgendaView) { toast('Le module Agenda n’est pas disponible.', { type: 'warn' }); return; }
        const id = S.selection[0];
        if (id && nodeOf(p, id) && LP.AgendaView.openScheduleDialog) {
            LP.AgendaView.openScheduleDialog(p.id, id);
        } else if (LP.AgendaView.openBatchPlanner) {
            LP.AgendaView.openBatchPlanner(p.id);
        }
    }

    function openMoreMenu(anchor) {
        const p = getProject();
        const hasCanvas = !!p;
        const selNode = p && S.selection.length ? nodeOf(p, S.selection[0]) : null;
        const planLabel = selNode ? 'Planifier « ' + U.truncate(selNode.title, 26) + ' »' : 'Planifier sur l’Agenda';
        const items = [
            { heading: 'Studio de Cartes & Architecture' },
            { label: 'Catalogue Stratégique Pleine Page', icon: 'layers', shortcut: '/', disabled: !hasCanvas, onClick: function () { if (LP.StudioHub) LP.StudioHub.open({ mode: 'catalog' }); } },
            { label: 'Créer ma Carte / Bloc Sur-Mesure', icon: 'sparkles', disabled: !hasCanvas, onClick: function () { if (LP.StudioHub) LP.StudioHub.open({ mode: 'builder' }); } },
            { label: 'Templates & Architectures Clés-en-Main', icon: 'template', onClick: function () { if (LP.StudioHub && hasCanvas) LP.StudioHub.open({ mode: 'templates' }); else openTemplates(); } },
            { separator: true },
            { heading: 'Actions du projet' },
            { label: planLabel, icon: 'calendar-plus', disabled: !hasCanvas, onClick: function () { planSelected(); } },
            { label: S.sim ? 'Arrêter la simulation' : 'Exécuter / Simuler le Flux', icon: 'play', active: !!S.sim, disabled: !hasCanvas, onClick: function () { if (S.sim) stopSimulation(); else startSimulation(); } },
            { label: 'Modèles de Nouveau Projet', icon: 'rocket', onClick: function () { openTemplates(); } },
            { label: 'Mode Focus', icon: 'focus', shortcut: 'Maj+F', disabled: !hasCanvas, onClick: function () { startFocus(); } },
            { separator: true },
            { heading: 'Affichage & Paramètres' },
            { label: 'Import / Export…', icon: 'upload', onClick: function () { openImportExport(); } },
            { label: 'Réinitialiser la vue', icon: 'refresh', disabled: !hasCanvas, onClick: function () { withCanvas(function (cv) { if (cv.resetView) cv.resetView(); else cv.fit({ padding: 60 }); }); } },
            { label: 'Ajuster à l’écran', icon: 'fit', shortcut: 'F', disabled: !hasCanvas, onClick: function () { fitCanvas(); } },
            { label: S.mapFullscreen ? 'Quitter le plein écran' : 'Map plein écran', icon: 'focus', disabled: !hasCanvas, onClick: function () { if (S.view !== 'canvas') setView('canvas'); setMapFullscreen(!S.mapFullscreen, { fit: true }); } },
            { label: 'Disposition automatique', icon: 'layout', disabled: !hasCanvas, onClick: function () { withCanvas(function (cv) { cv.autoLayout(); viewTimeout(function () { if (S.canvas) S.canvas.fit({ padding: 60 }); }, 60); toast('Disposition automatique appliquée. Ctrl + Z pour annuler.', { icon: 'layout' }); }); } },
            { label: (p && p.settings && p.settings.canvasTheme === 'light') ? 'Canvas gris-noir' : 'Canvas fond clair', icon: 'sparkles', disabled: !hasCanvas, onClick: function () { withCanvas(function (cv) { const next = (p && p.settings && p.settings.canvasTheme === 'light') ? 'dark' : 'light'; if (cv.setCanvasTheme) cv.setCanvasTheme(next); toast(next === 'light' ? 'Canvas en fond clair.' : 'Canvas en gris-noir.', { icon: 'sparkles' }); }); } },
            { separator: true },
            { label: 'Inspecteur automatique à la sélection', icon: 'sliders', active: pref('inspectorOpen', true) !== false, onClick: function () { setPref('inspectorOpen', !(pref('inspectorOpen', true) !== false)); toast(pref('inspectorOpen', true) ? 'L’inspecteur s’ouvrira à chaque sélection.' : 'L’inspecteur s’ouvrira au double-clic.', { icon: 'sliders' }); } },
            { label: pref('bannerCollapsed', false) ? 'Déployer le bandeau stratégique' : 'Replier le bandeau stratégique', icon: 'eye', onClick: function () { toggleBanner(); } },
            { separator: true },
            { label: 'Aide & raccourcis', icon: 'info', shortcut: '?', onClick: function () { openHelp(); } }
        ];
        LP.ui.dropdown(anchor, items, { align: 'right' });
    }

    function fitCanvas() {
        withCanvas(function (cv) {
            const sel = S.selection[0];
            if (sel && cv.focusNode) cv.focusNode(sel, { pulse: true });
            else cv.fit({ padding: 60 });
        });
    }

    function handleAction(act, t, e) {
        switch (act) {
            case 'rail-toggle': toggleRail(); break;
            case 'rail-close': S.railOpen = false; S.railForceOpen = false; applyRailState(); break;
            case 'go-home': goHome(); break;
            case 'new-project': openNewProject(); break;
            case 'quick-switch': openQuickSwitch(t); break;
            case 'view': setView(t.getAttribute('data-view')); break;
            case 'add-node': openAddNodeMenu(t); break;
            case 'studio-catalog':
                if (!getProject()) { openNewProject(); break; }
                if (S.view !== 'canvas' && S.view !== 'split') setView('canvas');
                if (S.canvas && S.canvas.openLibrary) S.canvas.openLibrary('suite_strategy');
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'catalog' });
                break;
            case 'studio-diagrams':
                if (!getProject()) { openNewProject(); break; }
                if (S.view !== 'canvas' && S.view !== 'split') setView('canvas');
                if (S.canvas && S.canvas.openLibrary) S.canvas.openLibrary('diagrams');
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'templates' });
                break;
            case 'studio-builder':
                if (!getProject()) { openNewProject(); break; }
                if (S.view !== 'canvas' && S.view !== 'split') setView('canvas');
                if (S.canvas && S.canvas.openLibrary) S.canvas.openLibrary('builder');
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'builder' });
                break;
            case 'studio-templates':
                if (!getProject()) { openTemplates(); break; }
                if (S.view !== 'canvas' && S.view !== 'split') setView('canvas');
                if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'templates' });
                else openTemplates();
                break;
            case 'plan': planSelected(); break;
            case 'simulate': if (S.sim) stopSimulation(); else startSimulation(); break;
            case 'templates': openTemplates(); break;
            case 'focus': startFocus(); break;
            case 'dock-toggle': toggleDockPop(); break;
            case 'dock-view': closeDockPop(); setView(t.getAttribute('data-view')); break;
            case 'dock-strategy': closeDockPop(); setView('strategy'); break;
            case 'dock-next': closeDockPop(); goNextBest(); break;
            case 'map-fs-exit': setMapFullscreen(false, { fit: true }); break;
            case 'map-fs-toggle': setMapFullscreen(!S.mapFullscreen, { fit: true }); break;
            case 'more': closeDockPop(); openMoreMenu(t); break;
            case 'next-best': goNextBest(); break;
            case 'bn-toggle': toggleBanner(); break;
            case 'goto-strategy': setView('strategy'); break;
            case 'invite-add': openAddNodeMenu(t); break;
            case 'invite-templates': openTemplates(); break;
            case 'onb-blank': createBlankProject(); break;
            case 'onb-import': openImportExport(); break;
            case 'onb-template': if (t.getAttribute('data-tpl')) createFromTemplateId(t.getAttribute('data-tpl')); break;
            default: break;
        }
    }

    function bindTopbar() {
        const ui = S.ui;
        delegate(S.root, 'click', handleAction);
        S.root.addEventListener('pointerdown', function (e) {
            if (!S.dockOpen) return;
            if (ui.dock && ui.dock.contains(e.target)) return;
            if (ui.dockPop && ui.dockPop.contains(e.target)) return;
            closeDockPop();
        }, true);
        ui.title.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); ui.title.blur(); }
            else if (e.key === 'Escape') {
                e.preventDefault(); e.stopPropagation();
                const p = getProject();
                if (p) ui.title.value = p.title;
                ui.title.blur();
            }
        });
        ui.title.addEventListener('blur', function () {
            const p = getProject();
            if (!p) return;
            const v = ui.title.value.trim();
            if (!v) { ui.title.value = p.title; return; }
            if (v !== p.title) queueSave(p.id, 'title', v, 0);
        });
        ui.title.addEventListener('focus', function () { try { ui.title.select(); } catch (e) { /* ignore */ } });
    }

    /* ----------------------------------------------------------------------
       7. BANDEAU STRATÉGIQUE
       ---------------------------------------------------------------------- */
    function bannerShouldShow() {
        return !S.showHome && !!getProject() && (S.view === 'canvas' || S.view === 'split');
    }

    function setBannerVisible(on) {
        const b = S.ui.banner;
        if (!b) return;
        b.hidden = !on;
        b.classList.toggle('is-hidden', !on);
    }

    function toggleBanner() {
        setPref('bannerCollapsed', !pref('bannerCollapsed', false));
        renderBanner();
        queueCanvasResize();
    }

    function metricCellHtml(label, value, color, hint, tip) {
        const has = value !== null && value !== undefined;
        return '<div class="lp-sh-metric" data-lp-tip="' + esc(tip || hint || label) + '">' +
            '<span class="lp-sh-metric-top"><span class="lp-sh-metric-label">' + esc(label) + '</span><strong class="lp-sh-metric-val">' + (has ? Math.round(value) + '<small>%</small>' : '—') + '</strong></span>' +
            LP.ui.progressBar(has ? value : 0, { color: color, thin: true, label: label }) +
        '</div>';
    }

    function renderBanner() {
        const host = S.ui.banner;
        if (!host) return;
        const show = bannerShouldShow();
        setBannerVisible(show);
        if (!show) return;
        const p = getProject();
        const a = analysisOf(p);
        const collapsed = !!pref('bannerCollapsed', false);
        const color = safeColor(p.color);
        host.classList.toggle('is-collapsed', collapsed);
        const nb = nextBestNode(p, a);
        const nbHtml = nb
            ? '<button type="button" class="lp-sh-nextbest" data-act="next-best" data-lp-tip="' + esc((a.nextBest.reasons || []).join(' · ') || 'Cibler ce nœud sur le canvas') + '">' +
                '<span class="lp-sh-nb-ico" style="color:' + typeMeta(nb.type).color + '">' + icon(typeMeta(nb.type).icon, 15) + '</span>' +
                '<span class="lp-sh-nb-text"><small>Prochain meilleur nœud</small><strong>' + esc(U.truncate(nb.title, 46)) + '</strong></span>' +
                icon('arrow-right', 14) + '</button>'
            : '<span class="lp-sh-nextbest is-none">' + icon('check-circle', 15) + '<span class="lp-sh-nb-text"><small>Prochain meilleur nœud</small><strong>' + ((p.progress || 0) >= 100 ? 'Projet accompli' : 'Aucun nœud disponible') + '</strong></span></span>';
        const streak = a.streak || {};
        const streakHtml = '<span class="lp-sh-streak' + ((streak.current || 0) > 0 ? ' is-on' : '') + '" data-lp-tip="Série en cours : ' + (streak.current || 0) + ' j · Meilleure série : ' + (streak.best || 0) + ' j">' +
            icon('flame', 16) + '<strong>' + (streak.current || 0) + '</strong><small>j</small></span>';
        const coach = a.coach || {};
        const coachText = (coach.headline ? coach.headline + (coach.message ? ' — ' + coach.message : '') : (coach.message || ''));
        const visionTxt = p.vision ? esc(p.vision) : '<em class="lp-faint">Vision à définir — cliquez pour la rédiger</em>';
        const objTxt = p.objective ? esc(p.objective) : '<em class="lp-faint">Objectif à définir — cliquez pour le rédiger</em>';
        const g = a.progress;
        host.innerHTML =
            '<div class="lp-sh-bn-top">' +
                '<div class="lp-sh-bn-texts">' +
                    '<div class="lp-sh-bn-line' + (p.vision ? '' : ' is-empty') + '" ' + (p.vision ? 'data-lp-tip="' + esc(p.vision) + '"' : 'data-act="goto-strategy"') + '><span class="lp-sh-bn-key">' + icon('eye', 12) + 'Vision</span><span class="lp-sh-bn-val">' + visionTxt + '</span></div>' +
                    '<div class="lp-sh-bn-line' + (p.objective ? '' : ' is-empty') + '" ' + (p.objective ? 'data-lp-tip="' + esc(p.objective) + '"' : 'data-act="goto-strategy"') + '><span class="lp-sh-bn-key">' + icon('target', 12) + 'Objectif</span><span class="lp-sh-bn-val">' + objTxt + '</span></div>' +
                '</div>' +
                '<div class="lp-sh-bn-global" data-lp-tip="Avancement global — ' + (p.progressMode === 'manual' ? 'pilotage manuel' : 'calcul automatique') + '">' +
                    '<span class="lp-sh-bn-gtop"><span>Avancement global</span><strong style="color:' + color + '">' + Math.round(p.progress || 0) + '<small>%</small></strong></span>' +
                    LP.ui.progressBar(p.progress || 0, { color: color, label: 'Avancement global' }) +
                '</div>' +
                streakHtml +
                '<button type="button" class="lp-btn lp-btn-ghost lp-btn-icon lp-btn-sm lp-sh-bn-toggle" data-act="bn-toggle" aria-label="' + (collapsed ? 'Déployer le bandeau' : 'Replier le bandeau') + '" data-lp-tip="' + (collapsed ? 'Déployer' : 'Replier') + '">' + icon(collapsed ? 'chevron-down' : 'chevron-up', 16) + '</button>' +
            '</div>' +
            '<div class="lp-sh-bn-bot">' +
                '<div class="lp-sh-metrics">' +
                    metricCellHtml('Progression globale', g.global, color, '', 'Progression globale du projet') +
                    metricCellHtml('Workflows', g.workflows, '#38bdf8', '', 'Avancement pondéré des nœuds du workflow') +
                    metricCellHtml('Exécution Agenda', g.agenda, '#fbbf24', '', g.agenda === null ? 'Aucun créneau planifié pour l’instant' : 'Fiabilité des créneaux planifiés à l’Agenda') +
                    metricCellHtml('Vélocité', g.velocity, '#34d399', '', 'Rythme de terminaison des nœuds comparé au rythme requis') +
                '</div>' +
                nbHtml +
                '<div class="lp-sh-coach lp-sh-tone-' + esc(coach.tone || 'calm') + '" ' + (coachText ? 'data-lp-tip="' + esc(coachText) + '"' : '') + '>' +
                    '<span class="lp-sh-coach-ico">' + icon(coach.tone === 'celebrate' ? 'trophy' : coach.tone === 'push' ? 'zap-off' : 'lightbulb', 16) + '</span>' +
                    '<span class="lp-sh-coach-text">' + (coachText ? '<strong>' + esc(coach.headline || 'Coach') + '</strong><span>' + esc(coach.message || '') + '</span>' : '<span class="lp-faint">Le coach vous guidera dès que le workflow progresse.</span>') + '</span>' +
                '</div>' +
            '</div>' +
            '<div class="lp-sh-bn-mini">' +
                '<span class="lp-sh-bn-mini-label">' + icon('gauge', 14) + 'Bandeau stratégique</span>' +
                '<span class="lp-sh-bn-mini-bar">' + LP.ui.progressBar(p.progress || 0, { color: color, thin: true, label: 'Avancement global' }) + '</span>' +
                '<strong class="lp-sh-bn-mini-val">' + Math.round(p.progress || 0) + ' %</strong>' +
                (nb ? '<button type="button" class="lp-btn lp-btn-sm lp-sh-bn-mini-next" data-act="next-best" data-lp-tip="Prochain meilleur nœud">' + icon('arrow-right', 13) + '<span>' + esc(U.truncate(nb.title, 34)) + '</span></button>' : '') +
            '</div>';
    }

    function goNextBest() {
        const p = getProject();
        if (!p) return;
        const a = analysisOf(p);
        const nb = nextBestNode(p, a);
        if (!nb) { toast('Aucun nœud disponible pour le moment.', { icon: 'info' }); return; }
        focusNodeOnCanvas(nb.id, { openInspector: false });
    }

    /* ----------------------------------------------------------------------
       8. PLANIFICATEUR DE RAFRAÎCHISSEMENTS (rendus partiels, groupés par frame)
       ---------------------------------------------------------------------- */
    function schedule(parts) {
        String(parts).split(' ').forEach(function (k) { if (k) S.flags[k] = true; });
        if (!S.flagRaf) S.flagRaf = requestAnimationFrame(flushSchedule);
    }

    function flushSchedule() {
        S.flagRaf = 0;
        const f = S.flags;
        S.flags = {};
        if (!S.mounted) return;
        if (!isRootVisible()) { S.dirty = true; return; }
        if (f.switch) { onProjectSwitch(); return; }
        if (f.rail) renderRail();
        if (f.topbar) updateTopbar();
        if (f.banner) { renderBanner(); if (S.dockOpen) renderDockPop(); }
        if (f.view) refreshView();
        if (f.canvas && S.canvas) { try { S.canvas.refresh(); } catch (e) { console.error('[LP Shell] canvas.refresh', e); } }
        if (f.invite) updateInvite();
        if (f.ins && S.inspector && S.insOpen) { try { S.inspector.refresh(); } catch (e) { console.error('[LP Shell] inspector.refresh', e); } }
    }

    const queueCanvasResize = U.debounce(function () {
        if (!isRootVisible()) return;
        S.lastResizeAt = Date.now();
        try { window.dispatchEvent(new Event('resize')); } catch (e) { /* ignore */ }
        if (S.canvas) { try { S.canvas.refresh(); } catch (e) { /* ignore */ } }
    }, 90);

    function refreshView() {
        if (S.view === 'strategy' && S.strat) S.strat.update();
        else if ((S.view === 'agenda' || S.view === 'split') && S.agendaView && S.agendaView.refresh) {
            try { S.agendaView.refresh(); } catch (e) { console.error('[LP Shell] agendaView.refresh', e); }
        }
    }

    /* ----------------------------------------------------------------------
       9. VUES : montage / démontage
       ---------------------------------------------------------------------- */
    function setView(view, opts) {
        opts = opts || {};
        if (VIEW_KEYS.indexOf(view) < 0) return;
        const changed = view !== S.view;
        S.view = view;
        if (pref('view', 'canvas') !== view) setPref('view', view);
        if (S.mounted && (changed || !S.viewMounted)) {
            mountView();
            updateTopbar();
        }
        if (changed && !opts.silent) LP.bus.emit(EV.VIEW_CHANGED, { view: view });
    }

    function unmountView() {
        stopSimulation(true);
        flushSaves();
        clearList(S.offCanvas);
        clearList(S.offView);
        S.viewTimers.forEach(clearTimeout);
        S.viewTimers = [];
        if (S.cvRO) { try { S.cvRO.disconnect(); } catch (e) { /* ignore */ } S.cvRO = null; }
        if (S.inspector) { try { S.inspector.destroy(); } catch (e) { console.error('[LP Shell] inspector.destroy', e); } S.inspector = null; }
        if (S.canvas) { try { S.canvas.destroy(); } catch (e) { console.error('[LP Shell] canvas.destroy', e); } S.canvas = null; }
        if (S.agendaView) { try { S.agendaView.destroy && S.agendaView.destroy(); } catch (e) { console.error('[LP Shell] agendaView.destroy', e); } S.agendaView = null; }
        if (S.strat) { try { S.strat.destroy(); } catch (e) { console.error(e); } S.strat = null; }
        if (S.wizardCtrl) { try { S.wizardCtrl.destroy(); } catch (e) { console.error(e); } S.wizardCtrl = null; }
        S.cvHost = null;
        S.insSlot = null;
        S.insOpen = false;
        S.viewMounted = false;
        if (S.ui.stage) S.ui.stage.innerHTML = '';
    }

    function mountView() {
        unmountView();
        const stage = S.ui.stage;
        const p = getProject();
        stage.className = 'lp-sh-stage';
        if (!p || S.showHome) {
            if (!p) S.projectId = null;
            if (S.root) S.root.classList.add('is-home-screen');
            S.railOpen = false;
            S.railForceOpen = false;
            if (S.mapFullscreen) setMapFullscreen(false);
            else applyRailState();
            renderOnboarding(stage);
            S.viewMounted = true;
            renderBanner();
            return;
        }
        if (S.root) S.root.classList.remove('is-home-screen');
        S.projectId = p.id;
        stage.classList.add('is-view-' + S.view);
        switch (S.view) {
            case 'strategy': mountStrategy(stage, p); break;
            case 'agenda': mountAgendaView(stage, p); break;
            case 'split': mountSplitView(stage, p); break;
            default: mountCanvasView(stage, p); break;
        }
        S.viewMounted = true;
        applyRailState();
        renderBanner();
    }

    function onProjectSwitch() {
        S.showHome = false;
        S.railOpen = false;
        S.railForceOpen = false;
        setPref('railCollapsed', true);
        flushSaves();
        stopSimulation(true);
        exitFocus(true);
        S.selection = [];
        mountView();
        renderRail();
        updateTopbar();
        queueCanvasResize();
    }

    function selectProject(id) {
        const p = LP.Store.get(id);
        if (!p) return;
        const wasHome = !!S.showHome;
        S.showHome = false;
        S.railOpen = false;
        S.railForceOpen = false;
        setPref('railCollapsed', true);
        if (p.archived && !S.showArchived) S.showArchived = true;
        if (sameId(LP.Store.getActiveId(), p.id)) {
            if (S.mounted && (wasHome || !sameId(S.projectId, p.id))) onProjectSwitch();
            else { applyRailState(); queueCanvasResize(); }
            return;
        }
        LP.Store.setActive(p.id);
        schedule('switch');
    }

    function mountUnavailable(parent, title, text) {
        parent.innerHTML = LP.ui.emptyState({ icon: 'alert', title: title, text: text });
    }

    /* ------------------------------------------------------- Canvas + Inspecteur */
    function buildCanvasPane(parent, p, overlayInspector) {
        const pane = el('div', { class: 'lp-sh-cpane' + (overlayInspector ? ' has-overlay-ins' : '') });
        const cvHost = el('div', { class: 'lp-sh-cvhost' });
        const slot = el('div', { class: 'lp-sh-ins-slot' });
        pane.appendChild(cvHost);
        pane.appendChild(slot);
        parent.appendChild(pane);
        S.cvHost = cvHost;
        S.insSlot = slot;
        if (!LP.Canvas || !LP.Canvas.create) {
            mountUnavailable(cvHost, 'Canvas indisponible', 'Le module Canvas n’est pas chargé.');
            return pane;
        }
        const wasVisible = isRootVisible();
        try { S.canvas = LP.Canvas.create(cvHost, { projectId: p.id, readOnly: false }); }
        catch (e) { console.error('[LP Shell] Canvas.create', e); S.canvas = null; }
        if (!S.canvas) {
            mountUnavailable(cvHost, 'Canvas indisponible', 'Le canvas n’a pas pu démarrer. Consultez la console pour le détail.');
            return pane;
        }
        const cv = S.canvas;
        S.offCanvas.push(cv.on('select', function (ids) { onCanvasSelect(ids); }));
        S.offCanvas.push(cv.on('pan', function () { if (S.insOpen) closeInspector(); }));
        S.offCanvas.push(cv.on('open', function (nodeId) {
            if (nodeId) { onCanvasSelect([nodeId]); openInspector([nodeId]); }
        }));
        if (LP.Inspector && LP.Inspector.mount) {
            try {
                const ins = S.inspector = LP.Inspector.mount(slot);
                ins.onRequestSelect = function (ids) {
                    const arr = Array.isArray(ids) ? ids : [ids];
                    try { cv.select(arr); } catch (e) { /* ignore */ }
                    onCanvasSelect(arr);
                };
                ins.onRequestFocus = function (id) { try { cv.focusNode(id, { pulse: true }); } catch (e) { /* ignore */ } };
                ins.onAlign = function (mode) { try { cv.alignSelection(mode); } catch (e) { /* ignore */ } };
                ins.onClose = function () { S.insOpen = false; applyInspectorSlot(); };
                if (ins.hide) ins.hide();
            } catch (e) { console.error('[LP Shell] Inspector.mount', e); S.inspector = null; }
        }
        slot.addEventListener('click', function () { setTimeout(syncInspectorState, 80); });
        slot.addEventListener('keyup', function (e) { if (e.key === 'Escape') setTimeout(syncInspectorState, 80); });
        if (typeof ResizeObserver === 'function') {
            S.cvRO = new ResizeObserver(function () { queueCanvasResize(); });
            S.cvRO.observe(cvHost);
        }
        /* Cadrage initial : viewport par défaut ou onglet masqué au montage */
        const vp = p.graph.viewport || {};
        const isDefaultVp = !p.graph.viewport || (vp.x === 60 && vp.y === 60 && vp.zoom === 1);
        if (p.graph.nodes.length > 1 && (isDefaultVp || !wasVisible)) {
            if (wasVisible) requestAnimationFrame(function () { if (S.canvas === cv) { try { cv.fit({ padding: 60 }); } catch (e) { /* ignore */ } } });
            else S.needsFit = true;
        }
        listen('view', EV.GRAPH_CHANGED, function (ev) {
            if (!ev || !sameId(ev.projectId, S.projectId)) return;
            if (ev.reason === 'move') return;
            schedule('canvas invite banner topbar');
            if (ev.reason === 'undo' || ev.reason === 'redo' || ev.reason === 'template' || ev.reason === 'remove-nodes') schedule('ins');
        });
        listen('view', EV.NODE_CHANGED, function (ev) {
            if (ev && sameId(ev.projectId, S.projectId)) schedule('canvas');
        });
        listen('view', EV.NODES_REMOVED, function (ev) {
            if (!ev || !sameId(ev.projectId, S.projectId)) return;
            const cur = getProject();
            const kept = S.selection.filter(id => nodeOf(cur, id));
            if (!sameArr(kept, S.selection)) { S.selection = kept; updateTopbar(); if (S.insOpen && S.inspector) S.inspector.show(S.projectId, kept); }
        });
        listen('view', EV.SELECTION, function (ev) {
            if (!ev || !sameId(ev.projectId, S.projectId)) return;
            const ids = ev.nodeIds || [];
            if (sameArr(ids, S.selection)) return;
            onCanvasSelect(ids);
        });
        listen('view', EV.NODE_COMPLETED, function (ev) { if (ev && sameId(ev.projectId, S.projectId)) schedule('canvas ins'); });
        listen('view', EV.AGENDA_SYNCED, function () { schedule('canvas ins'); });
        updateInvite();
        return pane;
    }

    function mountCanvasView(stage, p) {
        buildCanvasPane(stage, p, false);
    }

    function onCanvasSelect(ids) {
        ids = Array.isArray(ids) ? ids.slice() : [];
        if (sameArr(ids, S.selection)) return;
        S.selection = ids;
        updateTopbar();
        if (S.insOpen) closeInspector();
    }

    function openInspector() {
        /* Tiroir latéral droit supprimé sur demande utilisateur : édition directe sur les cartes */
        if (S.insOpen) closeInspector();
    }

    function closeInspector() {
        if (S.inspector) { try { S.inspector.hide(); } catch (e) { /* ignore */ } }
        S.insOpen = false;
        applyInspectorSlot();
    }

    function applyInspectorSlot() {
        if (S.insSlot) S.insSlot.classList.toggle('is-open', !!S.insOpen);
        if (S.root) S.root.classList.toggle('has-ins-open', !!S.insOpen);
        queueCanvasResize();
    }

    /* Resynchronise l'état si l'inspecteur s'est fermé lui-même (bouton ×). */
    function syncInspectorState() {
        if (!S.inspector || !S.insOpen) return;
        let open = true;
        try { if (S.inspector.isOpen) open = !!S.inspector.isOpen(); } catch (e) { open = true; }
        if (!open) { S.insOpen = false; applyInspectorSlot(); }
    }

    function withCanvas(cb) {
        if (S.canvas) { cb(S.canvas); return; }
        if (!getProject()) { toast('Créez d’abord un projet.', { icon: 'info' }); return; }
        if (S.view === 'agenda' || S.view === 'strategy') setView('canvas');
        if (S.canvas) cb(S.canvas);
        else requestAnimationFrame(function () { if (S.canvas) cb(S.canvas); });
    }

    function focusNodeOnCanvas(nodeId, opts) {
        opts = opts || {};
        const p = getProject();
        if (!p || !nodeOf(p, nodeId)) return;
        withCanvas(function (cv) {
            try { cv.select([nodeId]); } catch (e) { /* ignore */ }
            onCanvasSelect([nodeId]);
            if (opts.openInspector) openInspector([nodeId]);
            viewTimeout(function () { try { cv.focusNode(nodeId, { pulse: true }); } catch (e) { /* ignore */ } }, 50);
        });
    }

    function updateInvite() {
        const host = S.cvHost;
        if (!host) return;
        const p = getProject();
        const old = host.querySelector('.lp-sh-invite');
        const empty = !!p && p.graph.nodes.length === 0;
        if (!empty) { if (old) old.remove(); return; }
        if (old) return;
        const box = el('div', { class: 'lp-sh-invite' });
        box.innerHTML =
            '<div class="lp-sh-invite-card">' +
                '<span class="lp-sh-invite-ico">' + icon('layout', 26) + '</span>' +
                '<h3>Ce projet n’a pas encore de nœud</h3>' +
                '<p>Construisez votre workflow : ajoutez un premier jalon, une action ou partez d’un modèle prêt à l’emploi.</p>' +
                '<div class="lp-sh-invite-actions">' +
                    '<button type="button" class="lp-btn lp-btn-primary" data-act="invite-add">' + icon('plus', 15) + '<span>Ajouter un nœud</span></button>' +
                    '<button type="button" class="lp-btn" data-act="invite-templates">' + icon('template', 15) + '<span>Parcourir les modèles</span></button>' +
                '</div>' +
            '</div>';
        host.appendChild(box);
    }

    /* ------------------------------------------------------------ Agenda / Split */
    function mountAgendaInto(container, p, compact) {
        if (!LP.AgendaView || !LP.AgendaView.render) {
            mountUnavailable(container, 'Agenda indisponible', 'Le module Agenda du projet n’est pas chargé.');
            return;
        }
        try { S.agendaView = LP.AgendaView.render(container, p, { compact: !!compact }); }
        catch (e) { console.error('[LP Shell] AgendaView.render', e); mountUnavailable(container, 'Agenda indisponible', 'Le panneau n’a pas pu s’afficher.'); return; }
        listen('view', EV.AGENDA_SYNCED, function () { schedule('view'); });
        listen('view', EV.PROJECT_CHANGED, function (ev) { if (ev && sameId(ev.projectId, S.projectId)) schedule('view'); });
        listen('view', EV.GRAPH_CHANGED, function (ev) { if (ev && sameId(ev.projectId, S.projectId) && ev.reason !== 'move') schedule('view'); });
    }

    function mountAgendaView(stage, p) {
        const host = el('div', { class: 'lp-sh-agenda lp-scroll' });
        stage.appendChild(host);
        mountAgendaInto(host, p, false);
    }

    function mountSplitView(stage, p) {
        const wrap = el('div', { class: 'lp-sh-split' });
        const left = el('div', { class: 'lp-sh-split-left' });
        const handle = el('div', { class: 'lp-sh-split-handle', role: 'separator', 'aria-orientation': 'vertical', tabindex: '0', 'aria-label': 'Redimensionner : Workflow à gauche, Agenda à droite', 'data-lp-tip': 'Glisser pour redimensionner · double-clic pour réinitialiser' });
        handle.innerHTML = '<span class="lp-sh-split-grip"></span>';
        const right = el('div', { class: 'lp-sh-split-right lp-scroll' });
        wrap.appendChild(left);
        wrap.appendChild(handle);
        wrap.appendChild(right);
        stage.appendChild(wrap);
        let ratio = U.clamp(Number(pref('splitRatio', DEFAULT_SPLIT)) || DEFAULT_SPLIT, 0.3, 0.8);
        const apply = function () { left.style.flexBasis = (ratio * 100).toFixed(2) + '%'; };
        apply();
        buildCanvasPane(left, p, true);
        mountAgendaInto(right, p, true);
        let dragging = false;
        const onMove = U.raf(function (clientX) {
            const r = wrap.getBoundingClientRect();
            if (r.width <= 0) return;
            ratio = U.clamp((clientX - r.left) / r.width, 0.3, 0.8);
            apply();
        });
        handle.addEventListener('pointerdown', function (e) {
            dragging = true;
            try { handle.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
            wrap.classList.add('is-dragging');
            e.preventDefault();
        });
        handle.addEventListener('pointermove', function (e) { if (dragging) onMove(e.clientX); });
        const end = function (e) {
            if (!dragging) return;
            dragging = false;
            wrap.classList.remove('is-dragging');
            try { handle.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
            setPref('splitRatio', Number(ratio.toFixed(3)));
            queueCanvasResize();
        };
        handle.addEventListener('pointerup', end);
        handle.addEventListener('pointercancel', end);
        handle.addEventListener('dblclick', function () { ratio = DEFAULT_SPLIT; apply(); setPref('splitRatio', ratio); queueCanvasResize(); });
        handle.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            ratio = U.clamp(ratio + (e.key === 'ArrowRight' ? 0.03 : -0.03), 0.3, 0.8);
            apply();
            setPref('splitRatio', Number(ratio.toFixed(3)));
            queueCanvasResize();
        });
    }

    /* ----------------------------------------------------------------------
       10. ONBOARDING / HUB DE CRÉATION GUIDÉ
       ---------------------------------------------------------------------- */
    function finishWizardProject(p) {
        if (!p) return;
        if (S.wizardOverlay) { try { S.wizardOverlay.close(); } catch (e) { /* ignore */ } S.wizardOverlay = null; }
        S.showHome = false;
        S.view = 'canvas';
        setPref('view', 'canvas');
        LP.Store.setActive(p.id);
        onProjectSwitch();
        setMapFullscreen(true, { fit: true, cascade: true });
        toast('Projet « ' + U.truncate(p.title, 36) + ' » prêt !', { type: 'success', icon: 'sparkles' });
    }

    function createInstantBlankCanvasProject() {
        const pl = LP.pillarMeta('carriere');
        const p = LP.Store.createProject({
            title: 'Nouveau projet',
            pillar: pl.id,
            pillarLabel: pl.label,
            color: '#2563eb',
            icon: '🎯',
            graph: {
                nodes: [
                    LP.makeNode('objective', {
                        title: 'Mon objectif principal',
                        x: 0, y: 0,
                        data: { kpiLabel: 'Avancement cible', kpiUnit: '%', kpiTarget: 100, kpiCurrent: 0, vision: '' }
                    })
                ],
                edges: [],
                viewport: { x: 60, y: 60, zoom: 1 }
            }
        });
        if (!p) return;
        S.showHome = false;
        S.view = 'canvas';
        setPref('view', 'canvas');
        onProjectSwitch();
        viewTimeout(function () { if (S.canvas) { try { S.canvas.fit({ padding: 80 }); } catch (e) { /* ignore */ } } }, 70);
        toast('Canvas prêt — reliez vos contraintes, ressources et étapes à votre objectif.', { type: 'success', icon: 'target' });
    }

    function renderOnboarding(stage) {
        const projects = LP.Store.all({ archived: false });
        const firstProj = getProject() || projects[0] || null;
        const projItemsHtml = projects.length
            ? '<div class="lp-sh-onb-plist">' + projects.slice(0, 4).map(function (pr) {
                return '<button type="button" class="lp-sh-onb-prow" data-onb-open="' + esc(pr.id) + '">' +
                    '<span>' + esc(pr.icon || '🎯') + '</span>' +
                    '<strong>' + esc(U.truncate(pr.title, 28)) + '</strong>' +
                    '<em>' + Math.round(pr.progress || 0) + '%</em>' +
                '</button>';
            }).join('') + '</div>'
            : '<span class="lp-sh-onb-card-sub">Aucun projet actif pour le moment.</span>';

        stage.innerHTML =
            '<div class="lp-sh-onb lp-scroll">' +
                '<div class="lp-sh-onb-hero">' +
                    '<span class="lp-sh-onb-badge">' + icon('layout', 28) + '</span>' +
                    '<h2>Projets & Workflows</h2>' +
                    '<p>Visualisez chaque projet sous forme de blocs connectés : objectif central, contraintes, ressources, stratégies et actions synchronisées à l’Agenda.</p>' +
                '</div>' +
                '<div class="lp-sh-onb-grid">' +
                    '<div class="lp-sh-onb-card" style="--c:#38bdf8">' +
                        '<span class="lp-sh-onb-card-ico">' + icon('folder', 20) + '</span>' +
                        '<span class="lp-sh-onb-card-title">Ouvrir un projet</span>' +
                        projItemsHtml +
                        '<button type="button" class="lp-btn lp-btn-primary lp-btn-sm" style="width:100%;justify-content:center;margin-top:auto;" data-onb-open="' + (firstProj ? esc(firstProj.id) : '') + '"' + (firstProj ? '' : ' disabled') + '><span>Ouvrir la map</span>' + icon('arrow-right', 13) + '</button>' +
                    '</div>' +
                    '<button type="button" class="lp-sh-onb-card" data-act="new-project" style="--c:#2563eb">' +
                        '<span class="lp-sh-onb-card-ico">' + icon('target', 20) + '</span>' +
                        '<span class="lp-sh-onb-card-title">Partir d’un Objectif</span>' +
                        '<span class="lp-sh-onb-card-sub">Définissez votre objectif, vos contraintes, vos ressources et vos premières étapes : les blocs se génèrent automatiquement.</span>' +
                        '<span class="lp-sh-onb-card-cta">Construire étape par étape ' + icon('arrow-right', 13) + '</span>' +
                    '</button>' +
                    '<button type="button" class="lp-sh-onb-card" id="lpOnbInstantBlank" style="--c:#6366f1">' +
                        '<span class="lp-sh-onb-card-ico">' + icon('plus', 20) + '</span>' +
                        '<span class="lp-sh-onb-card-title">Canvas de blocs vierge</span>' +
                        '<span class="lp-sh-onb-card-sub">Ouvrez directement une map vierge avec un bloc Objectif et reliez librement vos cartes comme sur n8n.</span>' +
                        '<span class="lp-sh-onb-card-cta">Ouvrir un canvas vierge ' + icon('arrow-right', 13) + '</span>' +
                    '</button>' +
                '</div>' +
                '<div class="lp-sh-onb-actions">' +
                    '<button type="button" class="lp-btn lp-btn-ghost" data-act="onb-import">' + icon('upload', 15) + '<span>Importer une sauvegarde (.json)</span></button>' +
                '</div>' +
            '</div>';

        stage.querySelectorAll('[data-onb-open]').forEach(function (btn) {
            btn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                const pid = btn.getAttribute('data-onb-open');
                if (!pid) return;
                S.view = 'canvas';
                setPref('view', 'canvas');
                selectProject(pid);
            });
        });
        const blankCard = stage.querySelector('#lpOnbInstantBlank');
        if (blankCard) blankCard.addEventListener('click', createInstantBlankCanvasProject);
    }

    /* ----------------------------------------------------------------------
       11. VUE « STRATÉGIE & JALONS »
       ---------------------------------------------------------------------- */
    const FIELD_DEFS = [
        { key: 'vision', label: 'Vision', icon: 'eye', max: 1200, rows: 2, placeholder: 'Quelle vie, quel résultat final voulez-vous voir se réaliser ? Décrivez-le comme s’il était déjà atteint.', hint: 'Le cap, au-dessus des tâches : il sera rappelé dans le bandeau et le Mode Focus.' },
        { key: 'objective', label: 'Objectif', icon: 'target', max: 800, rows: 2, placeholder: 'Quel résultat mesurable atteindrez-vous, et pour quelle échéance ?', hint: 'Concret, mesurable, daté : c’est ce qui permet de savoir que le projet est réussi.' },
        { key: 'description', label: 'Description', icon: 'list', max: 4000, rows: 3, placeholder: 'Contexte, contraintes, ressources, personnes impliquées, raisons profondes…', hint: 'Tout ce qui aide à garder le contexte du projet à portée de main.' }
    ];

    function getAssistant() {
        if (typeof LP.assist === 'function') return LP.assist;
        if (typeof window.lpAssist === 'function') return window.lpAssist;
        return null;
    }

    function fmtRate(v) {
        const n = Number(v) || 0;
        if (n <= 0) return '0';
        return String(U.round(n, n < 10 ? 1 : 0)).replace('.', ',');
    }

    function nodeProgressReason(p, a, id) {
        const n = nodeOf(p, id);
        if (!n) return '';
        const st = a.nodeStates[id] || {};
        const parts = [];
        parts.push('Priorité ' + (LP.PRIORITY_META[n.priority] ? LP.PRIORITY_META[n.priority].label.toLowerCase() : 'normale'));
        if (st.weightShare) parts.push('pèse ' + Math.round(st.weightShare) + ' % du projet');
        if (n.durationMin) parts.push(U.formatDuration(n.durationMin));
        if (st.overdue) parts.push('échéance dépassée');
        return parts.join(' · ');
    }

    /* ---- Jalons ---- */
    function normalizeMilestone(m, p, a) {
        if (!m || typeof m !== 'object') return null;
        const nodeId = m.nodeId || m.id || (m.node && m.node.id) || '';
        const node = nodeOf(p, nodeId);
        const st = (a.nodeStates && a.nodeStates[nodeId]) || {};
        const date = m.date || m.dueDate || m.targetDate || m.estimatedDate || (node && (node.dueDate || (node.data && node.data.targetDate))) || '';
        return {
            nodeId: node ? node.id : '',
            title: m.title || m.label || (node && node.title) || 'Jalon',
            date: U.isISO(date) ? date : '',
            state: m.state || m.status || m.effective || st.effective || (node && node.status) || 'pending',
            type: (node && node.type) || m.type || 'trigger',
            progress: Number.isFinite(m.progress) ? (m.progress <= 1 ? m.progress * 100 : m.progress) : (st.progress !== undefined ? st.progress * 100 : null),
            overdue: m.overdue !== undefined ? !!m.overdue : !!st.overdue
        };
    }

    function milestoneItems(p, a) {
        let raw = null;
        try { if (LP.Engine && typeof LP.Engine.upcomingMilestones === 'function') raw = LP.Engine.upcomingMilestones(p); } catch (e) { console.error('[LP Shell] upcomingMilestones', e); }
        if (raw && !Array.isArray(raw)) raw = raw.items || raw.upcoming || raw.milestones || null;
        let items = Array.isArray(raw) ? raw.map(m => normalizeMilestone(m, p, a)).filter(Boolean) : [];
        if (!items.length) {
            items = p.graph.nodes.filter(function (n) {
                return n.type === 'trigger' || n.type === 'outcome' || U.isISO(n.dueDate) || (n.data && U.isISO(n.data.targetDate));
            }).map(function (n) { return normalizeMilestone({ nodeId: n.id }, p, a); });
            const depthOf = id => ((a.nodeStates[id] || {}).depth || 0);
            items.sort(function (x, y) {
                if (x.date && y.date) return x.date < y.date ? -1 : x.date > y.date ? 1 : 0;
                if (x.date) return -1;
                if (y.date) return 1;
                return depthOf(x.nodeId) - depthOf(y.nodeId);
            });
        }
        const today = U.todayISO();
        items.forEach(function (it) { if (!it.overdue && it.date && it.date < today && it.state !== 'done' && it.state !== 'skipped') it.overdue = true; });
        return items.slice(0, 16);
    }

    function timelineHtml(p, a) {
        const items = milestoneItems(p, a);
        if (!items.length) {
            return LP.ui.emptyState({ icon: 'flag', title: 'Aucun jalon défini', text: 'Ajoutez des déclencheurs, des résultats ou des dates d’échéance sur vos nœuds pour faire apparaître la chronologie.' });
        }
        let nextMarked = false;
        return '<ol class="lp-sh-tl">' + items.map(function (it) {
            const meta = LP.STATUS_META[it.state] || LP.STATUS_META.pending;
            const done = it.state === 'done';
            const isNext = !done && !nextMarked && it.state !== 'skipped';
            if (isNext) nextMarked = true;
            const tm = typeMeta(it.type);
            const when = it.date ? (U.formatRelativeFR(it.date) + (U.formatRelativeFR(it.date).indexOf(U.formatShortFR(it.date, true)) === 0 ? '' : ' · ' + U.formatShortFR(it.date))) : 'Sans date';
            const chip = it.overdue ? LP.ui.chip('En retard', { color: '#f87171', icon: 'alert', solid: true }) : LP.ui.chip(meta.label, { color: meta.color, icon: meta.icon, solid: done });
            return '<li class="lp-sh-tl-item is-' + esc(it.state) + (it.overdue ? ' is-overdue' : '') + (isNext ? ' is-next' : '') + '">' +
                '<span class="lp-sh-tl-dot" style="--c:' + meta.color + '">' + (done ? icon('check', 12, '') : '') + '</span>' +
                '<button type="button" class="lp-sh-tl-body" data-act="st-node" data-node="' + esc(it.nodeId) + '"' + (it.nodeId ? '' : ' disabled') + ' data-lp-tip="Afficher sur le canvas">' +
                    '<span class="lp-sh-tl-date">' + esc(when) + '</span>' +
                    '<span class="lp-sh-tl-title"><span class="lp-sh-tl-type" style="color:' + tm.color + '">' + icon(tm.icon, 13) + '</span>' + esc(it.title) + '</span>' +
                    '<span class="lp-sh-tl-meta">' + chip + (it.progress !== null && it.progress !== undefined && !done ? '<span class="lp-sh-tl-prog">' + Math.round(it.progress) + ' %</span>' : '') + (isNext ? LP.ui.chip('Prochain jalon', { color: '#38bdf8', icon: 'arrow-right' }) : '') + '</span>' +
                '</button>' +
            '</li>';
        }).join('') + '</ol>';
    }

    /* ---- Prochain meilleur nœud + classement ---- */
    function nextBestHtml(p, a) {
        const nb = nextBestNode(p, a);
        if (!nb) {
            return LP.ui.emptyState({ icon: (p.progress || 0) >= 100 ? 'trophy' : 'check-circle', title: (p.progress || 0) >= 100 ? 'Projet accompli' : 'Aucun nœud disponible', text: (p.progress || 0) >= 100 ? 'Tous les nœuds utiles sont terminés. Bravo.' : 'Aucun nœud n’est déverrouillé : levez un blocage ou ajoutez une étape.' });
        }
        const tm = typeMeta(nb.type);
        const reasons = (a.nextBest.reasons || []);
        const rank = a.ranking.filter(r => nodeOf(p, r.nodeId)).slice(0, 5);
        const maxScore = rank.reduce((m, r) => Math.max(m, Number(r.score) || 0), 0) || 1;
        return '<div class="lp-sh-nbcard" style="--c:' + tm.color + '">' +
                '<span class="lp-sh-nbcard-ico">' + icon(tm.icon, 22) + '</span>' +
                '<div class="lp-sh-nbcard-body">' +
                    '<span class="lp-sh-eyebrow">Prochain meilleur nœud · ' + esc(tm.short) + '</span>' +
                    '<strong class="lp-sh-nbcard-title">' + esc(nb.title) + '</strong>' +
                    (reasons.length ? '<ul class="lp-sh-reasons">' + reasons.slice(0, 4).map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' : '<p class="lp-muted">' + esc(nodeProgressReason(p, a, nb.id)) + '</p>') +
                    '<div class="lp-sh-nbcard-actions">' +
                        '<button type="button" class="lp-btn lp-btn-primary lp-btn-sm" data-act="st-node" data-node="' + esc(nb.id) + '">' + icon('map', 14) + '<span>Voir sur le canvas</span></button>' +
                        '<button type="button" class="lp-btn lp-btn-sm" data-act="st-focus" data-node="' + esc(nb.id) + '">' + icon('focus', 14) + '<span>Mode Focus</span></button>' +
                        '<button type="button" class="lp-btn lp-btn-sm" data-act="st-plan" data-node="' + esc(nb.id) + '">' + icon('calendar-plus', 14) + '<span>Planifier</span></button>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            (rank.length ? '<h4 class="lp-sh-subhead">Classement des 5 meilleurs nœuds</h4><ol class="lp-sh-rank">' + rank.map(function (r, i) {
                const n = nodeOf(p, r.nodeId);
                const t2 = typeMeta(n.type);
                const reason = (i === 0 && reasons.length) ? reasons[0] : ((a.nodeStates[n.id] && a.nodeStates[n.id].reason) || nodeProgressReason(p, a, n.id));
                return '<li><button type="button" class="lp-sh-rank-item" data-act="st-node" data-node="' + esc(n.id) + '">' +
                    '<span class="lp-sh-rank-n">' + (i + 1) + '</span>' +
                    '<span class="lp-sh-rank-body"><span class="lp-sh-rank-title"><span style="color:' + t2.color + '">' + icon(t2.icon, 13) + '</span>' + esc(n.title) + '</span><span class="lp-sh-rank-reason">' + esc(reason) + '</span></span>' +
                    '<span class="lp-sh-rank-score"><span class="lp-sh-rank-bar"><i style="width:' + Math.round((Number(r.score) || 0) / maxScore * 100) + '%;background:' + t2.color + '"></i></span><small>' + U.round(Number(r.score) || 0, 1) + '</small></span>' +
                '</button></li>';
            }).join('') + '</ol>' : '');
    }

    /* ---- Goulots d'étranglement ---- */
    const SEVERITY_META = { 1: { label: 'Faible', color: '#38bdf8' }, 2: { label: 'Modérée', color: '#fbbf24' }, 3: { label: 'Critique', color: '#f87171' } };
    const BOTTLENECK_ICON = { blocked: 'lock', unscheduled: 'calendar-plus', overdue: 'clock', missed: 'calendar', stalled: 'timer', risk: 'shield-alert', gate: 'branch' };
    const BOTTLENECK_LABEL = { blocked: 'Blocage', unscheduled: 'Non planifié', overdue: 'En retard', missed: 'Créneau manqué', stalled: 'Stagnation', risk: 'Risque', gate: 'Décision en attente' };

    function bottlenecksHtml(p, a) {
        const list = a.bottlenecks;
        if (!list.length) {
            return LP.ui.emptyState({ icon: 'check-circle', title: 'Aucun goulot détecté', text: 'Le flux circule bien : aucun blocage, retard ni étape non planifiée à signaler.' });
        }
        return '<div class="lp-sh-bnlist">' + list.map(function (b, bi) {
            const sev = SEVERITY_META[b.severity] || SEVERITY_META[1];
            const node = nodeOf(p, b.nodeId);
            const sugg = Array.isArray(b.suggestions) ? b.suggestions : [];
            return '<article class="lp-sh-bncard" style="--c:' + sev.color + '">' +
                '<header class="lp-sh-bncard-head">' +
                    '<span class="lp-sh-bncard-ico">' + icon(BOTTLENECK_ICON[b.type] || 'alert', 16) + '</span>' +
                    '<span class="lp-sh-bncard-type">' + esc(BOTTLENECK_LABEL[b.type] || 'Alerte') + '</span>' +
                    LP.ui.chip('Gravité ' + sev.label.toLowerCase(), { color: sev.color, solid: true }) +
                '</header>' +
                (node ? '<button type="button" class="lp-sh-bncard-node" data-act="st-node" data-node="' + esc(node.id) + '">' + icon(typeMeta(node.type).icon, 12) + '<span>' + esc(node.title) + '</span></button>' : '') +
                '<p class="lp-sh-bncard-msg">' + esc(b.message || '') + '</p>' +
                (sugg.length ? '<div class="lp-sh-bncard-actions">' + sugg.map(function (s, si) {
                    return '<button type="button" class="lp-btn lp-btn-sm" data-act="st-sugg" data-bn="' + bi + '" data-si="' + si + '">' + esc(s.label || s.action) + '</button>';
                }).join('') + '</div>' : '') +
            '</article>';
        }).join('') + '</div>';
    }

    function runSuggestion(b, s) {
        const p = getProject();
        if (!p || !b || !s) return;
        const nodeId = (s.payload && s.payload.nodeId) || b.nodeId;
        switch (s.action) {
            case 'schedule':
                if (LP.AgendaView && nodeId && LP.AgendaView.openScheduleDialog) LP.AgendaView.openScheduleDialog(p.id, nodeId);
                else if (LP.AgendaView && LP.AgendaView.openBatchPlanner) LP.AgendaView.openBatchPlanner(p.id);
                else toast('Le module Agenda n’est pas disponible.', { type: 'warn' });
                break;
            case 'reprioritize': {
                const n = nodeOf(p, nodeId);
                if (!n) { toast('Nœud introuvable.', { type: 'warn' }); return; }
                const order = ['low', 'normal', 'high', 'critical'];
                let target = s.payload && LP.PRIORITY_META[s.payload.priority] ? s.payload.priority : order[Math.min(order.length - 1, order.indexOf(n.priority) + 1)];
                if (target === n.priority) { toast('« ' + n.title + ' » a déjà la priorité ' + LP.PRIORITY_META[target].label.toLowerCase() + '.', { icon: 'info' }); return; }
                LP.Store.updateNode(p.id, n.id, { priority: target }, { label: 'Changement de priorité' });
                toast('Priorité de « ' + U.truncate(n.title, 40) + ' » : ' + LP.PRIORITY_META[target].label.toLowerCase() + '.', { type: 'success', icon: 'flag' });
                break;
            }
            case 'resolve': case 'mitigate': case 'decide': case 'open':
            default:
                if (nodeId && nodeOf(p, nodeId)) focusNodeOnCanvas(nodeId, { openInspector: true });
                else toast('Aucun nœud associé à cette suggestion.', { icon: 'info' });
                break;
        }
    }

    /* ---- Coach ---- */
    function coachHtml(p, a) {
        const c = a.coach || {};
        const vision = c.vision || p.vision, objective = c.objective || p.objective;
        const toneIcon = c.tone === 'celebrate' ? 'trophy' : c.tone === 'push' ? 'zap-off' : 'lightbulb';
        return '<div class="lp-sh-coachbox lp-sh-tone-' + esc(c.tone || 'calm') + '">' +
                '<span class="lp-sh-coachbox-ico">' + icon(toneIcon, 22) + '</span>' +
                '<div><strong class="lp-sh-coachbox-head">' + esc(c.headline || 'Votre coach') + '</strong>' +
                '<p>' + esc(c.message || 'Le coach analysera votre progression dès que des nœuds seront terminés ou planifiés.') + '</p></div>' +
            '</div>' +
            '<div class="lp-sh-remind">' +
                '<div class="lp-sh-remind-item"><span class="lp-sh-eyebrow">' + icon('eye', 12) + ' Rappel de la Vision</span><blockquote>' + (vision ? escMultiline(vision) : '<em class="lp-faint">Non renseignée — complétez la fiche ci-dessus.</em>') + '</blockquote></div>' +
                '<div class="lp-sh-remind-item"><span class="lp-sh-eyebrow">' + icon('target', 12) + ' Rappel de l’Objectif</span><blockquote>' + (objective ? escMultiline(objective) : '<em class="lp-faint">Non renseigné — complétez la fiche ci-dessus.</em>') + '</blockquote></div>' +
            '</div>';
    }

    /* ---- Répartition par type / statut ---- */
    function distributionHtml(p, a) {
        const nodes = p.graph.nodes;
        if (!nodes.length) return LP.ui.emptyState({ icon: 'layers', title: 'Aucun nœud', text: 'La répartition apparaîtra dès que le workflow contiendra des nœuds.' });
        const total = nodes.length;
        const byType = U.groupBy(nodes, n => n.type);
        const byStatus = U.groupBy(nodes, n => effectiveStatus(a, n));
        const typeRows = TYPE_DISTRIBUTION_ORDER.filter(t => byType[t]).map(function (t) {
            const m = LP.NODE_TYPES[t];
            const list = byType[t];
            const done = list.filter(n => effectiveStatus(a, n) === 'done').length;
            return '<div class="lp-sh-dist-row"><span class="lp-sh-dist-label"><span style="color:' + m.color + '">' + icon(m.icon, 13) + '</span>' + esc(m.short) + '</span>' +
                '<span class="lp-sh-dist-bar"><i class="lp-sh-dist-done" style="width:' + (done / total * 100).toFixed(1) + '%;background:' + m.color + '"></i><i class="lp-sh-dist-rest" style="width:' + ((list.length - done) / total * 100).toFixed(1) + '%;background:' + U.hexToRgba(m.color, 0.3) + '"></i></span>' +
                '<span class="lp-sh-dist-val">' + done + '/' + list.length + '</span></div>';
        }).join('');
        const statusRows = STATUS_DISTRIBUTION_ORDER.filter(s => byStatus[s]).map(function (s) {
            const m = LP.STATUS_META[s];
            const c = byStatus[s].length;
            return '<div class="lp-sh-dist-row"><span class="lp-sh-dist-label"><span style="color:' + m.color + '">' + icon(m.icon, 13) + '</span>' + esc(m.label) + '</span>' +
                '<span class="lp-sh-dist-bar"><i style="width:' + (c / total * 100).toFixed(1) + '%;background:' + m.color + '"></i></span>' +
                '<span class="lp-sh-dist-val">' + c + ' <small>(' + Math.round(c / total * 100) + ' %)</small></span></div>';
        }).join('');
        return '<div class="lp-sh-dist"><div><h4 class="lp-sh-subhead">Par type de nœud <small>(terminés / total)</small></h4>' + typeRows + '</div>' +
            '<div><h4 class="lp-sh-subhead">Par statut effectif</h4>' + statusRows + '</div></div>';
    }

    /* ---- Paliers ---- */
    function thresholdsHtml(p, a) {
        const reached = U.uniq([].concat(p.metrics.reached || [], a.milestones.reached || []));
        const prog = p.progress || 0;
        const levels = [25, 50, 75, 100];
        const next = levels.find(l => reached.indexOf(l) < 0 && prog < l);
        const copy = { 25: 'Premier quart', 50: 'Mi-parcours', 75: 'Dernière ligne droite', 100: 'Projet accompli' };
        const cells = levels.map(function (l) {
            const ok = reached.indexOf(l) >= 0 || prog >= l;
            const isNext = !ok && l === next;
            return '<div class="lp-sh-th' + (ok ? ' is-reached' : '') + (isNext ? ' is-next' : '') + '">' +
                '<span class="lp-sh-th-badge">' + (ok ? icon(l === 100 ? 'trophy' : 'check', 18) : '<strong>' + l + '</strong>') + '</span>' +
                '<strong class="lp-sh-th-lv">' + l + ' %</strong><span class="lp-sh-th-label">' + copy[l] + '</span>' +
                '<span class="lp-sh-th-state">' + (ok ? 'Atteint' : isNext ? 'Plus que ' + Math.max(1, Math.ceil(l - prog)) + ' pts' : 'À venir') + '</span></div>';
        }).join('<span class="lp-sh-th-link"></span>');
        return '<div class="lp-sh-ths">' + cells + '</div>';
    }

    /* ---- Avancement : cartes de décomposition ---- */
    function progressCardsHtml(p, a) {
        const g = a.progress, b = a.breakdown;
        const color = safeColor(p.color);
        const delta = recentDelta(p);
        const trend = delta ? deltaHtml(delta) : '<span class="lp-sh-delta is-flat">Historique en construction</span>';
        const card = function (title, value, ringColor, text, extra, tip) {
            const has = value !== null && value !== undefined;
            return '<article class="lp-sh-pcard" data-lp-tip="' + esc(tip || '') + '">' +
                '<span class="lp-sh-pcard-ring">' + (has ? LP.ui.ring(value, { size: 66, stroke: 6, color: ringColor }) : '<span class="lp-sh-pcard-none">—</span>') + '</span>' +
                '<div class="lp-sh-pcard-body"><h4>' + esc(title) + '</h4><p>' + text + '</p>' + (extra || '') + '</div>' +
            '</article>';
        };
        const agendaText = g.agenda === null || g.agenda === undefined
            ? 'Aucun créneau planifié : planifiez vos étapes pour mesurer votre régularité.'
            : esc((b.slotsDone || 0) + ' tenu' + ((b.slotsDone || 0) > 1 ? 's' : '') + ' · ' + (b.slotsMissed || 0) + ' manqué' + ((b.slotsMissed || 0) > 1 ? 's' : '') + ' · ' + (b.slotsUpcoming || 0) + ' à venir.');
        const velocityText = 'Rythme réel ' + fmtRate(a.forecast.actualPerWeek) + ' / sem. face à un rythme requis de ' + fmtRate(a.forecast.requiredPerWeek) + ' / sem.';
        return card('Progression globale', g.global, color, p.progressMode === 'manual' ? 'Pilotage manuel : la valeur est celle que vous avez fixée.' : 'Synthèse du workflow, de l’exécution Agenda et de la vélocité.', '<div class="lp-sh-pcard-trend">' + trend + '</div>', 'Avancement affiché partout dans l’application') +
            card('Progression workflows', g.workflows, '#38bdf8', esc((b.nodesDone || 0) + ' nœud' + ((b.nodesDone || 0) > 1 ? 's' : '') + ' terminé' + ((b.nodesDone || 0) > 1 ? 's' : '') + ' sur ' + Math.max(0, (b.nodesTotal || 0) - (b.nodesSkipped || 0)) + ' · poids acquis ' + Math.round(b.weightDone || 0) + ' / ' + Math.round(b.weightTotal || 0) + '.'), '', 'Moyenne pondérée de l’avancement des nœuds') +
            card('Exécution Agenda', g.agenda, '#fbbf24', agendaText, (g.agenda === null || g.agenda === undefined) ? '<button type="button" class="lp-btn lp-btn-sm lp-sh-pcard-btn" data-act="st-batch">' + icon('calendar-plus', 13) + '<span>Planifier des étapes</span></button>' : '', 'Fiabilité des créneaux liés à l’Agenda') +
            card('Vélocité', g.velocity, '#34d399', esc(velocityText), '', 'Nœuds terminés par semaine comparés au rythme nécessaire pour tenir l’échéance');
    }

    /* ---- Sparkline 30 jours ---- */
    function sparklineHtml(p) {
        const W = 640, H = 138, L = 36, R = 12, T = 12, B = 24;
        const today = U.todayISO();
        const start = U.addDays(today, -29);
        const hist = (p.metrics.history || []).filter(h => h && U.isISO(h.date)).slice().sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
        const before = hist.filter(h => h.date < start).pop();
        const map = {};
        if (before) map[start] = Number(before.progress) || 0;
        hist.filter(h => h.date >= start && h.date <= today).forEach(h => { map[h.date] = Number(h.progress) || 0; });
        map[today] = Number(p.progress) || 0;
        const dates = Object.keys(map).sort();
        const xs = d => L + (U.diffDays(start, d) / 29) * (W - L - R);
        const ys = v => T + (1 - U.clamp(v, 0, 100) / 100) * (H - T - B);
        const color = safeColor(p.color);
        const grid = [0, 50, 100].map(v => '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + ys(v) + '" y2="' + ys(v) + '" class="lp-sh-sp-grid"/><text x="' + (L - 6) + '" y="' + (ys(v) + 3.5) + '" text-anchor="end" class="lp-sh-sp-axis">' + v + '</text>').join('');
        let line = '', area = '', dots = '';
        if (dates.length >= 2) {
            const pts = dates.map(d => [xs(d), ys(map[d]), d]);
            line = 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L');
            area = line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (H - B) + ' L' + pts[0][0].toFixed(1) + ' ' + (H - B) + ' Z';
            dots = pts.map(q => '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3" fill="' + color + '"><title>' + esc(U.formatShortFR(q[2]) + ' : ' + Math.round(map[q[2]]) + ' %') + '</title></circle>').join('');
        } else {
            const y = ys(map[today]);
            line = 'M' + L + ' ' + y.toFixed(1) + ' L' + (W - R) + ' ' + y.toFixed(1);
            dots = '<circle cx="' + (W - R) + '" cy="' + y.toFixed(1) + '" r="3.5" fill="' + color + '"/>';
        }
        const first = map[dates[0]], last = map[dates[dates.length - 1]];
        const gain = Math.round(last - first);
        const gid = 'lpspg' + String(p.id).replace(/[^a-z0-9]/gi, '');
        return '<div class="lp-sh-spark">' +
            '<div class="lp-sh-spark-head"><h4 class="lp-sh-subhead">Historique d’avancement · 30 jours</h4>' + (dates.length >= 2 ? '<span class="lp-sh-spark-gain ' + (gain > 0 ? 'is-up' : gain < 0 ? 'is-down' : '') + '">' + (gain > 0 ? '+' : gain < 0 ? '−' : '') + Math.abs(gain) + ' pts</span>' : '') + '</div>' +
            '<svg class="lp-sh-spark-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Courbe de l’avancement sur 30 jours">' +
                '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + color + '" stop-opacity="0.38"/><stop offset="100%" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
                grid + (area ? '<path d="' + area + '" fill="url(#' + gid + ')"/>' : '') +
                '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' + dots +
                '<text x="' + L + '" y="' + (H - 6) + '" class="lp-sh-sp-axis">' + esc(U.formatShortFR(start)) + '</text>' +
                '<text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end" class="lp-sh-sp-axis">Aujourd’hui</text>' +
            '</svg>' +
            (dates.length < 2 ? '<p class="lp-sh-spark-note">L’historique se construit au fil de vos avancées : revenez demain pour voir la courbe.</p>' : '') +
        '</div>';
    }

    /* ---- Échéance & prévision ---- */
    function forecastHtml(p, a) {
        const f = a.forecast;
        let tone = 'is-neutral', title, text;
        const has = p.deadline && U.isISO(p.deadline);
        if ((p.progress || 0) >= 100) {
            tone = 'is-ok'; title = 'Projet accompli'; text = 'L’objectif est atteint' + (has ? ' — échéance fixée au ' + U.formatDateFR(p.deadline) : '') + '.';
        } else if (f.onTrack === true) {
            tone = 'is-ok'; title = 'Dans les temps';
            text = f.estimatedDate ? 'Fin estimée le ' + U.formatDateFR(f.estimatedDate) + (has ? ' — soit ' + fmtDays(Math.max(0, U.diffDays(f.estimatedDate, p.deadline))) + ' de marge.' : '.') : 'Le rythme actuel permet de tenir l’échéance.';
        } else if (f.onTrack === false) {
            let late = 0;
            if (f.estimatedDate && has) late = U.diffDays(p.deadline, f.estimatedDate);
            else if (typeof f.daysLeft === 'number' && f.daysLeft < 0) late = -f.daysLeft;
            tone = 'is-late'; title = late > 0 ? 'En retard de ' + fmtDays(late) : 'Échéance menacée';
            text = (f.estimatedDate ? 'Fin estimée le ' + U.formatDateFR(f.estimatedDate) + (has ? ' pour une échéance au ' + U.formatShortFR(p.deadline) + '.' : '.') : 'Le rythme actuel ne suffit pas pour tenir l’échéance.') + ' Planifiez davantage d’étapes ou ajustez l’échéance.';
        } else {
            title = 'Prévision indisponible';
            text = has ? 'Terminez ou planifiez quelques étapes pour que la prévision puisse être calculée.' : 'Fixez une échéance et planifiez des étapes pour obtenir une prévision de fin.';
        }
        const stats = [];
        if (has) {
            const left = U.diffDays(U.todayISO(), p.deadline);
            stats.push(['Échéance', U.formatShortFR(p.deadline), left < 0 ? 'Dépassée de ' + fmtDays(-left) : left === 0 ? 'Aujourd’hui' : 'Dans ' + fmtDays(left)]);
        } else stats.push(['Échéance', 'Non définie', 'À fixer ci-contre']);
        stats.push(['Travail restant', f.remainingMinutes ? U.formatDuration(f.remainingMinutes) : '—', 'durée estimée des nœuds restants']);
        stats.push(['Rythme requis', fmtRate(f.requiredPerWeek) + ' / sem.', 'réel : ' + fmtRate(f.actualPerWeek) + ' / sem.']);
        return '<div class="lp-sh-fc ' + tone + '">' +
                '<span class="lp-sh-fc-ico">' + icon(tone === 'is-ok' ? 'check-circle' : tone === 'is-late' ? 'alert' : 'compass', 22) + '</span>' +
                '<div><strong class="lp-sh-fc-title">' + esc(title) + '</strong><p>' + esc(text) + '</p></div>' +
            '</div>' +
            '<div class="lp-sh-fc-stats">' + stats.map(s => '<div class="lp-sh-fc-stat"><span>' + esc(s[0]) + '</span><strong>' + esc(s[1]) + '</strong><small>' + esc(s[2]) + '</small></div>').join('') + '</div>';
    }


    /* ---- Montage de la vue Stratégie & Jalons ---- */
    function mountStrategy(stage, p) {
        const host = el('div', { class: 'lp-sh-strat lp-scroll' });
        stage.appendChild(host);
        const assistFn = getAssistant();
        const pillarOpts = LP.PILLARS.map(pl => '<option value="' + esc(pl.id) + '">' + esc(pl.icon + ' ' + pl.label) + '</option>').join('');
        const colorBtns = LP.PROJECT_COLORS.map(c =>
            '<button type="button" class="lp-sh-swatch" data-act="st-color" data-color="' + esc(c) + '" style="--sw:' + c + '" aria-label="Couleur ' + esc(c) + '"></button>'
        ).join('');
        const emojiBtns = EMOJI_CHOICES.map(em =>
            '<button type="button" class="lp-sh-emoji-opt" data-act="st-emoji" data-emoji="' + esc(em) + '" aria-label="Icône ' + esc(em) + '">' + esc(em) + '</button>'
        ).join('');
        const fieldsHtml = FIELD_DEFS.map(function (f) {
            return '<div class="lp-sh-sfield" data-field="' + f.key + '">' +
                '<div class="lp-sh-sfield-head">' +
                    '<label class="lp-sh-sfield-label" for="lp-sf-' + f.key + '">' + icon(f.icon, 14) + '<span>' + esc(f.label) + '</span></label>' +
                    '<span class="lp-sh-sfield-tools">' +
                        (assistFn ? '<button type="button" class="lp-btn lp-btn-ghost lp-btn-sm" data-act="st-assist" data-key="' + f.key + '">' + icon('sparkles', 13) + '<span>Affiner</span></button>' : '') +
                        '<span class="lp-sh-sfield-count" data-count="' + f.key + '"></span>' +
                    '</span>' +
                '</div>' +
                '<textarea id="lp-sf-' + f.key + '" class="lp-input lp-textarea lp-sh-sfield-input" data-sfield="' + f.key + '" rows="' + f.rows + '" maxlength="' + f.max + '" placeholder="' + esc(f.placeholder) + '"></textarea>' +
                '<span class="lp-field-hint">' + esc(f.hint) + '</span>' +
            '</div>';
        }).join('');

        host.innerHTML =
            '<div class="lp-sh-strat-inner">' +
                '<section class="lp-sh-card lp-sh-fiche">' +
                    '<header class="lp-sh-card-head">' +
                        '<div class="lp-sh-card-titles">' +
                            '<h3>' + icon('compass', 17) + '<span>Fiche stratégique</span></h3>' +
                            '<p>Vision, Objectif et Description dans cet ordre — la colonne vertébrale de votre projet.</p>' +
                        '</div>' +
                        '<div class="lp-sh-fiche-ident">' +
                            '<div class="lp-sh-emoji-wrap">' +
                                '<button type="button" class="lp-sh-emoji-btn" data-act="st-emoji-toggle" aria-label="Changer l’icône du projet" data-lp-tip="Changer l’icône"></button>' +
                                '<div class="lp-sh-emoji-pop" hidden>' + emojiBtns + '</div>' +
                            '</div>' +
                            '<div class="lp-sh-swatches" role="radiogroup" aria-label="Couleur du projet">' + colorBtns + '</div>' +
                        '</div>' +
                    '</header>' +
                    '<div class="lp-sh-sfields">' + fieldsHtml + '</div>' +
                    '<div class="lp-sh-meta-grid">' +
                        '<label class="lp-field"><span class="lp-field-label">Pilier de vie</span><select class="lp-input lp-select" data-meta="pillar">' + pillarOpts + '</select></label>' +
                        '<label class="lp-field"><span class="lp-field-label">Échéance cible</span><input type="date" class="lp-input" data-meta="deadline"></label>' +
                        '<div class="lp-field"><span class="lp-field-label">Mode d’avancement</span>' +
                            '<div class="lp-seg lp-sh-pmode" role="tablist">' +
                                '<button type="button" class="lp-seg-btn" role="tab" data-act="st-pmode" data-mode="auto">Automatique</button>' +
                                '<button type="button" class="lp-seg-btn" role="tab" data-act="st-pmode" data-mode="manual">Manuel</button>' +
                            '</div>' +
                        '</div>' +
                        '<label class="lp-field lp-sh-manual-wrap" hidden><span class="lp-field-label">Avancement manuel</span>' +
                            '<span class="lp-range-row"><input type="range" class="lp-range" min="0" max="100" step="1" data-meta="manualProgress"><span class="lp-range-val" data-ref="manualVal">0 %</span></span>' +
                        '</label>' +
                    '</div>' +
                '</section>' +

                '<section class="lp-sh-card">' +
                    '<header class="lp-sh-card-head"><div class="lp-sh-card-titles"><h3>' + icon('gauge', 17) + '<span>Avancement & trajectoire</span></h3><p>Décomposition en 4 indicateurs et évolution sur les 30 derniers jours.</p></div></header>' +
                    '<div class="lp-sh-pgrid" data-slot="pcards"></div>' +
                    '<div data-slot="spark"></div>' +
                '</section>' +

                '<div class="lp-sh-strat-cols">' +
                    '<section class="lp-sh-card">' +
                        '<header class="lp-sh-card-head"><div class="lp-sh-card-titles"><h3>' + icon('clock', 17) + '<span>Échéance & prévision</span></h3><p>Projection basée sur votre rythme réel.</p></div></header>' +
                        '<div data-slot="forecast"></div>' +
                    '</section>' +
                    '<section class="lp-sh-card">' +
                        '<header class="lp-sh-card-head"><div class="lp-sh-card-titles"><h3>' + icon('trophy', 17) + '<span>Paliers de progression</span></h3><p>Chaque quart accompli renforce votre élan.</p></div></header>' +
                        '<div data-slot="thresholds"></div>' +
                    '</section>' +
                '</div>' +

                '<div class="lp-sh-strat-cols">' +
                    '<section class="lp-sh-card">' +
                        '<header class="lp-sh-card-head"><div class="lp-sh-card-titles"><h3>' + icon('bolt', 17) + '<span>Prochain meilleur nœud</span></h3><p>L’étape à plus fort levier déverrouillée aujourd’hui.</p></div></header>' +
                        '<div data-slot="nextbest"></div>' +
                    '</section>' +
                    '<section class="lp-sh-card">' +
                        '<header class="lp-sh-card-head"><div class="lp-sh-card-titles"><h3>' + icon('lightbulb', 17) + '<span>Coach & cap stratégique</span></h3><p>Lecture synthétique et rappel permanent du pourquoi.</p></div></header>' +
                        '<div data-slot="coach"></div>' +
                    '</section>' +
                '</div>' +

                '<div class="lp-sh-strat-cols">' +
                    '<section class="lp-sh-card">' +
                        '<header class="lp-sh-card-head"><div class="lp-sh-card-titles"><h3>' + icon('flag', 17) + '<span>Chronologie des jalons</span></h3><p>Déclencheurs, livrables et étapes datées.</p></div></header>' +
                        '<div data-slot="timeline"></div>' +
                    '</section>' +
                    '<section class="lp-sh-card">' +
                        '<header class="lp-sh-card-head"><div class="lp-sh-card-titles"><h3>' + icon('shield-alert', 17) + '<span>Goulots d’étranglement</span></h3><p>Frictions, retards et actions correctives directes.</p></div></header>' +
                        '<div data-slot="bottlenecks"></div>' +
                    '</section>' +
                '</div>' +

                '<section class="lp-sh-card">' +
                    '<header class="lp-sh-card-head"><div class="lp-sh-card-titles"><h3>' + icon('layers', 17) + '<span>Répartition du workflow</span></h3><p>Équilibre des types de nœuds et des statuts effectifs.</p></div></header>' +
                    '<div data-slot="dist"></div>' +
                '</section>' +
            '</div>';

        const slots = {
            pcards: $('[data-slot="pcards"]', host),
            spark: $('[data-slot="spark"]', host),
            forecast: $('[data-slot="forecast"]', host),
            thresholds: $('[data-slot="thresholds"]', host),
            nextbest: $('[data-slot="nextbest"]', host),
            coach: $('[data-slot="coach"]', host),
            timeline: $('[data-slot="timeline"]', host),
            bottlenecks: $('[data-slot="bottlenecks"]', host),
            dist: $('[data-slot="dist"]', host)
        };
        const emojiBtn = $('[data-act="st-emoji-toggle"]', host);
        const emojiPop = $('.lp-sh-emoji-pop', host);
        const pillarSel = $('[data-meta="pillar"]', host);
        const deadlineIn = $('[data-meta="deadline"]', host);
        const manualWrap = $('.lp-sh-manual-wrap', host);
        const manualIn = $('[data-meta="manualProgress"]', host);
        const manualVal = $('[data-ref="manualVal"]', host);

        function updateCounts() {
            FIELD_DEFS.forEach(function (f) {
                const ta = $('[data-sfield="' + f.key + '"]', host);
                const c = $('[data-count="' + f.key + '"]', host);
                if (ta && c) c.textContent = ta.value.length + ' / ' + f.max;
            });
        }

        function update() {
            const cur = getProject();
            if (!cur) return;
            const a = analysisOf(cur);
            FIELD_DEFS.forEach(function (f) {
                const ta = $('[data-sfield="' + f.key + '"]', host);
                if (ta && document.activeElement !== ta) ta.value = cur[f.key] || '';
            });
            updateCounts();
            if (emojiBtn) {
                emojiBtn.textContent = cur.icon || '🎯';
                emojiBtn.style.setProperty('--c', safeColor(cur.color));
            }
            $$('[data-act="st-color"]', host).forEach(b => b.classList.toggle('is-active', b.getAttribute('data-color').toLowerCase() === safeColor(cur.color).toLowerCase()));
            if (pillarSel && document.activeElement !== pillarSel) {
                const known = LP.PILLARS.some(pl => pl.id === cur.pillar);
                pillarSel.value = known ? cur.pillar : LP.PILLARS[0].id;
            }
            if (deadlineIn && document.activeElement !== deadlineIn) deadlineIn.value = cur.deadline || '';
            const isManual = cur.progressMode === 'manual';
            $$('[data-act="st-pmode"]', host).forEach(function (b) {
                const on = b.getAttribute('data-mode') === (isManual ? 'manual' : 'auto');
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            if (manualWrap) manualWrap.hidden = !isManual;
            if (manualIn && document.activeElement !== manualIn) manualIn.value = String(Math.round(cur.manualProgress || 0));
            if (manualVal) manualVal.textContent = Math.round(cur.manualProgress || 0) + ' %';

            slots.pcards.innerHTML = progressCardsHtml(cur, a);
            slots.spark.innerHTML = sparklineHtml(cur);
            slots.forecast.innerHTML = forecastHtml(cur, a);
            slots.thresholds.innerHTML = thresholdsHtml(cur, a);
            slots.nextbest.innerHTML = nextBestHtml(cur, a);
            slots.coach.innerHTML = coachHtml(cur, a);
            slots.timeline.innerHTML = timelineHtml(cur, a);
            slots.bottlenecks.innerHTML = bottlenecksHtml(cur, a);
            slots.dist.innerHTML = distributionHtml(cur, a);
        }

        FIELD_DEFS.forEach(function (f) {
            const ta = $('[data-sfield="' + f.key + '"]', host);
            if (!ta) return;
            ta.addEventListener('input', function () {
                const cur = getProject();
                updateCounts();
                if (cur) queueSave(cur.id, f.key, ta.value, 650);
            });
            ta.addEventListener('blur', function () {
                const cur = getProject();
                if (cur) queueSave(cur.id, f.key, ta.value, 0);
            });
        });

        pillarSel.addEventListener('change', function () {
            const cur = getProject();
            if (!cur) return;
            const m = LP.pillarMeta(pillarSel.value);
            LP.Store.updateProject(cur.id, { pillar: m.id, pillarLabel: m.label }, 'strategy-pillar');
        });
        deadlineIn.addEventListener('change', function () {
            const cur = getProject();
            if (!cur) return;
            LP.Store.updateProject(cur.id, { deadline: deadlineIn.value || '' }, 'strategy-deadline');
        });
        manualIn.addEventListener('input', function () {
            manualVal.textContent = manualIn.value + ' %';
        });
        manualIn.addEventListener('change', function () {
            const cur = getProject();
            if (!cur) return;
            LP.Store.updateProject(cur.id, { progressMode: 'manual', manualProgress: Number(manualIn.value) || 0 }, 'strategy-manual');
        });

        const closeEmojiOnDoc = function (e) {
            if (emojiPop && !emojiPop.hidden && !e.target.closest('.lp-sh-emoji-wrap')) emojiPop.hidden = true;
        };
        document.addEventListener('mousedown', closeEmojiOnDoc);

        delegate(host, 'click', function (act, t) {
            const cur = getProject();
            if (!cur) return;
            switch (act) {
                case 'st-node': {
                    const id = t.getAttribute('data-node');
                    if (id) focusNodeOnCanvas(id, { openInspector: true });
                    break;
                }
                case 'st-focus': {
                    const id = t.getAttribute('data-node');
                    startFocus(id || undefined);
                    break;
                }
                case 'st-plan': {
                    const id = t.getAttribute('data-node');
                    if (LP.AgendaView && LP.AgendaView.openScheduleDialog && id) LP.AgendaView.openScheduleDialog(cur.id, id);
                    else toast('Le module Agenda n’est pas disponible.', { type: 'warn' });
                    break;
                }
                case 'st-batch':
                    if (LP.AgendaView && LP.AgendaView.openBatchPlanner) LP.AgendaView.openBatchPlanner(cur.id);
                    else toast('Le module Agenda n’est pas disponible.', { type: 'warn' });
                    break;
                case 'st-sugg': {
                    const bi = parseInt(t.getAttribute('data-bn'), 10);
                    const si = parseInt(t.getAttribute('data-si'), 10);
                    const a = analysisOf(cur);
                    const b = a.bottlenecks[bi];
                    const s = b && b.suggestions && b.suggestions[si];
                    if (b && s) runSuggestion(b, s);
                    break;
                }
                case 'st-color': {
                    const c = t.getAttribute('data-color');
                    if (c) LP.Store.updateProject(cur.id, { color: c }, 'strategy-color');
                    break;
                }
                case 'st-emoji-toggle':
                    if (emojiPop) emojiPop.hidden = !emojiPop.hidden;
                    break;
                case 'st-emoji': {
                    const em = t.getAttribute('data-emoji');
                    if (emojiPop) emojiPop.hidden = true;
                    if (em) LP.Store.updateProject(cur.id, { icon: em }, 'strategy-icon');
                    break;
                }
                case 'st-pmode': {
                    const mode = t.getAttribute('data-mode') === 'manual' ? 'manual' : 'auto';
                    if (mode === cur.progressMode) return;
                    const patch = { progressMode: mode };
                    if (mode === 'manual' && !cur.manualProgress) patch.manualProgress = Math.round(cur.progress || 0);
                    LP.Store.updateProject(cur.id, patch, 'strategy-pmode');
                    break;
                }
                case 'st-assist': {
                    const key = t.getAttribute('data-key');
                    const fn = getAssistant();
                    if (fn && key) {
                        Promise.resolve(fn(key, cur)).then(function (suggestion) {
                            if (typeof suggestion === 'string' && suggestion.trim()) {
                                const ta = $('[data-sfield="' + key + '"]', host);
                                if (ta) ta.value = suggestion.trim();
                                queueSave(cur.id, key, suggestion.trim(), 0);
                                toast('Proposition appliquée.', { type: 'success', icon: 'sparkles' });
                            }
                        }).catch(function (err) { console.error('[LP Shell] assist', err); });
                    }
                    break;
                }
                default: break;
            }
        });

        listen('view', EV.PROJECT_CHANGED, function (ev) { if (ev && sameId(ev.projectId, S.projectId)) schedule('view'); });
        listen('view', EV.GRAPH_CHANGED, function (ev) { if (ev && sameId(ev.projectId, S.projectId) && ev.reason !== 'move') schedule('view'); });
        listen('view', EV.NODE_CHANGED, function (ev) { if (ev && sameId(ev.projectId, S.projectId)) schedule('view'); });
        listen('view', EV.PROGRESS_CHANGED, function (ev) { if (ev && sameId(ev.projectId, S.projectId)) schedule('view'); });
        listen('view', EV.AGENDA_SYNCED, function () { schedule('view'); });

        S.strat = {
            update: update,
            destroy: function () { document.removeEventListener('mousedown', closeEmojiOnDoc); }
        };
        update();
    }

    /* ----------------------------------------------------------------------
       12. EXÉCUTION & SIMULATION DU FLUX (barre flottante)
       ---------------------------------------------------------------------- */
    function stopSimulation(silent) {
        const sim = S.sim;
        if (!sim) return;
        clearInterval(sim.timer);
        if (sim.runner && sim.runner.destroy) { try { sim.runner.destroy(); } catch (e) { /* ignore */ } }
        if (sim.el && sim.el.parentNode) sim.el.parentNode.removeChild(sim.el);
        S.sim = null;
        if (S.canvas && S.canvas.clearExecutionState) { try { S.canvas.clearExecutionState(); } catch (e) { /* ignore */ } }
        if (!silent) updateTopbar();
    }

    function startSimulation(opts) {
        opts = opts || {};
        const p = getProject();
        if (!p) { toast('Créez d’abord un projet.', { icon: 'info' }); return; }
        if (!p.graph.nodes.length) { toast('Ajoutez au moins un nœud pour simuler le flux.', { icon: 'info' }); return; }
        if (!LP.Engine || !LP.Engine.simulate) { toast('Le moteur de simulation n’est pas disponible.', { type: 'warn' }); return; }
        if (S.view !== 'canvas' && S.view !== 'split') setView('canvas');
        stopSimulation(true);

        const host = S.cvHost || S.ui.stage;
        if (!host) return;
        const bar = el('section', { class: 'lp-sh-simbar', role: 'region', 'aria-label': 'Simulation et exécution du workflow' });
        host.appendChild(bar);

        const sim = S.sim = {
            el: bar,
            mode: opts.mode === 'run' ? 'run' : 'simulate',
            strategy: 'next-best',
            result: null,
            index: 0,
            playing: false,
            timer: null,
            runner: null
        };

        function buildSimData() {
            const cur = getProject();
            if (!cur) return;
            if (sim.mode === 'simulate') {
                if (sim.runner && sim.runner.destroy) { try { sim.runner.destroy(); } catch (e) { /* ignore */ } sim.runner = null; }
                sim.result = LP.Engine.simulate(cur, { strategy: sim.strategy, startDate: U.todayISO() });
                sim.index = 0;
            } else {
                clearInterval(sim.timer);
                sim.playing = false;
                if (sim.runner && sim.runner.destroy) { try { sim.runner.destroy(); } catch (e) { /* ignore */ } }
                sim.runner = LP.Engine.createRunner ? LP.Engine.createRunner(cur.id) : null;
                if (sim.runner && sim.runner.onChange) {
                    sim.runner.onChange(function () { if (S.sim === sim) renderSim(); });
                }
            }
        }

        function applyCanvasState() {
            if (!S.canvas || !S.canvas.setExecutionState) return;
            const map = {};
            if (sim.mode === 'simulate' && sim.result) {
                const steps = sim.result.steps || [];
                (sim.result.skipped || []).forEach(id => { map[id] = { state: 'skipped' }; });
                steps.forEach(function (st, i) {
                    if (i < sim.index) map[st.nodeId] = { state: 'done' };
                    else if (i === sim.index) map[st.nodeId] = { state: 'running' };
                    else map[st.nodeId] = { state: 'idle' };
                });
                S.canvas.setExecutionState(map);
                const curStep = steps[sim.index];
                if (curStep && S.canvas.focusNode) { try { S.canvas.focusNode(curStep.nodeId, { pulse: true }); } catch (e) { /* ignore */ } }
            } else if (sim.mode === 'run' && sim.runner) {
                const cur = getProject();
                const a = analysisOf(cur);
                const step = sim.runner.current ? sim.runner.current() : null;
                (cur ? cur.graph.nodes : []).forEach(function (n) {
                    const eff = effectiveStatus(a, n);
                    if (eff === 'done') map[n.id] = { state: 'done' };
                    else if (eff === 'skipped') map[n.id] = { state: 'skipped' };
                    else if (eff === 'blocked') map[n.id] = { state: 'error' };
                    else map[n.id] = { state: 'idle' };
                });
                if (step && step.nodeId) {
                    map[step.nodeId] = { state: 'running' };
                    if (S.canvas.focusNode) { try { S.canvas.focusNode(step.nodeId, { pulse: true }); } catch (e) { /* ignore */ } }
                }
                S.canvas.setExecutionState(map);
            }
        }

        function togglePlay() {
            if (sim.mode !== 'simulate' || !sim.result) return;
            const steps = sim.result.steps || [];
            if (!steps.length) return;
            if (sim.playing) {
                clearInterval(sim.timer);
                sim.playing = false;
                renderSim();
                return;
            }
            if (sim.index >= steps.length - 1) sim.index = 0;
            sim.playing = true;
            renderSim();
            sim.timer = setInterval(function () {
                if (S.sim !== sim) { clearInterval(sim.timer); return; }
                if (sim.index < steps.length - 1) {
                    sim.index++;
                    renderSim();
                } else {
                    clearInterval(sim.timer);
                    sim.playing = false;
                    renderSim();
                }
            }, 1150);
        }

        function renderSim() {
            if (S.sim !== sim) return;
            const isSim = sim.mode === 'simulate';
            let step = null, total = 0, idx = 0, summary = '';
            if (isSim && sim.result) {
                const steps = sim.result.steps || [];
                total = steps.length;
                idx = total ? U.clamp(sim.index, 0, total - 1) : 0;
                step = steps[idx] || null;
                summary = (sim.result.finishDate ? 'Fin projetée : ' + U.formatShortFR(sim.result.finishDate) + ' · ' : '') +
                    U.formatDuration(sim.result.totalMinutes || 0) + ' au total';
            } else if (!isSim && sim.runner) {
                const steps = sim.runner.steps || [];
                total = steps.length;
                idx = typeof sim.runner.index === 'number' ? sim.runner.index : 0;
                step = sim.runner.current ? sim.runner.current() : (steps[idx] || null);
                summary = 'Mode réel : chaque validation termine le nœud dans le projet';
            }
            const tm = step ? typeMeta(step.type) : null;
            const stepBody = step
                ? '<div class="lp-sh-sim-step">' +
                    '<span class="lp-sh-sim-step-ico" style="color:' + tm.color + '">' + icon(tm.icon, 16) + '</span>' +
                    '<div class="lp-sh-sim-step-txt">' +
                        '<strong>' + esc(step.title || 'Étape') + '</strong>' +
                        '<span>' +
                            (step.startDate ? esc(U.formatShortFR(step.startDate)) + ' · ' : '') +
                            (step.progressAfter !== undefined ? 'Avancement projeté : ' + Math.round(step.progressAfter) + ' %' : esc(tm.label)) +
                            (step.branch ? ' · Branche ' + (step.branch === 'yes' ? 'Oui' : 'Non') : '') +
                            (step.note ? ' · ' + esc(step.note) : '') +
                        '</span>' +
                    '</div>' +
                    '<span class="lp-sh-sim-counter">' + (idx + 1) + ' / ' + total + '</span>' +
                '</div>'
                : '<div class="lp-sh-sim-step is-empty">' + icon('check-circle', 16) + '<span>' + (isSim ? 'Aucune étape restante à simuler.' : 'Toutes les étapes exécutables sont terminées.') + '</span></div>';

            bar.innerHTML =
                '<div class="lp-sh-sim-top">' +
                    '<div class="lp-seg lp-sh-sim-modes" role="tablist">' +
                        '<button type="button" class="lp-seg-btn' + (isSim ? ' is-active' : '') + '" role="tab" data-sim="mode-simulate">' + icon('play', 13) + '<span>Simuler</span></button>' +
                        '<button type="button" class="lp-seg-btn' + (!isSim ? ' is-active' : '') + '" role="tab" data-sim="mode-run">' + icon('check-square', 13) + '<span>Exécuter pas à pas</span></button>' +
                    '</div>' +
                    (isSim
                        ? '<select class="lp-input lp-select lp-sh-sim-strat" data-sim-strat aria-label="Stratégie de simulation">' +
                            '<option value="next-best"' + (sim.strategy === 'next-best' ? ' selected' : '') + '>Ordre : Prochain meilleur nœud</option>' +
                            '<option value="topological"' + (sim.strategy === 'topological' ? ' selected' : '') + '>Ordre : Topologique</option>' +
                          '</select>'
                        : '<span class="lp-chip" style="--chip:#34d399">' + icon('bolt', 12) + '<span>Exécution réelle</span></span>') +
                    '<span class="lp-sh-sim-summary">' + esc(summary) + '</span>' +
                    '<button type="button" class="lp-btn lp-btn-ghost lp-btn-icon lp-btn-sm" data-sim="close" aria-label="Fermer la simulation" data-lp-tip="Fermer (Échap)">' + icon('x', 15) + '</button>' +
                '</div>' +
                '<div class="lp-sh-sim-bot">' +
                    '<div class="lp-sh-sim-controls">' +
                        '<button type="button" class="lp-btn lp-btn-sm lp-btn-icon" data-sim="reset" aria-label="Revenir au début" data-lp-tip="Début"' + (!total ? ' disabled' : '') + '>' + icon('refresh', 14) + '</button>' +
                        '<button type="button" class="lp-btn lp-btn-sm lp-btn-icon" data-sim="prev" aria-label="Étape précédente" data-lp-tip="Précédent"' + (!total || idx <= 0 ? ' disabled' : '') + '>' + icon('step-back', 14) + '</button>' +
                        (isSim
                            ? '<button type="button" class="lp-btn lp-btn-sm lp-btn-primary" data-sim="play"' + (!total ? ' disabled' : '') + '>' + icon(sim.playing ? 'pause' : 'play', 14) + '<span>' + (sim.playing ? 'Pause' : 'Lecture') + '</span></button>'
                            : '<button type="button" class="lp-btn lp-btn-sm lp-btn-ok" data-sim="apply"' + (!step ? ' disabled' : '') + '>' + icon('check', 14) + '<span>Valider cette étape</span></button>') +
                        '<button type="button" class="lp-btn lp-btn-sm lp-btn-icon" data-sim="next" aria-label="Étape suivante" data-lp-tip="Suivant"' + (!total || idx >= total - 1 ? ' disabled' : '') + '>' + icon('step-forward', 14) + '</button>' +
                    '</div>' +
                    stepBody +
                '</div>';

            const sel = $('[data-sim-strat]', bar);
            if (sel) {
                sel.addEventListener('change', function () {
                    clearInterval(sim.timer);
                    sim.playing = false;
                    sim.strategy = sel.value;
                    buildSimData();
                    renderSim();
                });
            }
            applyCanvasState();
        }

        bar.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-sim]');
            if (!btn) return;
            const act = btn.getAttribute('data-sim');
            switch (act) {
                case 'close': stopSimulation(); break;
                case 'mode-simulate':
                    if (sim.mode !== 'simulate') { sim.mode = 'simulate'; buildSimData(); renderSim(); }
                    break;
                case 'mode-run':
                    if (sim.mode !== 'run') { sim.mode = 'run'; buildSimData(); renderSim(); }
                    break;
                case 'play': togglePlay(); break;
                case 'reset':
                    clearInterval(sim.timer); sim.playing = false;
                    if (sim.mode === 'simulate') sim.index = 0;
                    else if (sim.runner && sim.runner.reset) sim.runner.reset();
                    renderSim();
                    break;
                case 'prev':
                    clearInterval(sim.timer); sim.playing = false;
                    if (sim.mode === 'simulate') sim.index = Math.max(0, sim.index - 1);
                    else if (sim.runner && sim.runner.prev) sim.runner.prev();
                    renderSim();
                    break;
                case 'next':
                    clearInterval(sim.timer); sim.playing = false;
                    if (sim.mode === 'simulate' && sim.result) sim.index = Math.min((sim.result.steps || []).length - 1, sim.index + 1);
                    else if (sim.runner && sim.runner.next) sim.runner.next();
                    renderSim();
                    break;
                case 'apply':
                    if (sim.runner && sim.runner.applyCurrent) {
                        const res = sim.runner.applyCurrent();
                        if (res && res.ok === false && res.reason) toast(res.reason, { type: 'warn' });
                        else {
                            if (sim.runner.canNext && sim.runner.canNext()) sim.runner.next();
                            renderSim();
                        }
                    }
                    break;
                default: break;
            }
        });

        buildSimData();
        renderSim();
        updateTopbar();
    }

    /* ----------------------------------------------------------------------
       13. MODE FOCUS (overlay plein cadre sobre + minuteur + checklist)
       ---------------------------------------------------------------------- */
    function playFocusBeep() {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            const ctx = new AC();
            const now = ctx.currentTime;
            [523.25, 659.25].forEach(function (freq, i) {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + i * 0.16);
                gain.gain.setValueAtTime(0.001, now + i * 0.16);
                gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.16 + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.16 + 0.42);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + i * 0.16);
                osc.stop(now + i * 0.16 + 0.45);
            });
            setTimeout(function () { try { ctx.close(); } catch (e) { /* ignore */ } }, 1200);
        } catch (e) { /* ignore */ }
    }

    function fmtCountdown(sec) {
        const s = Math.max(0, Math.floor(sec));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const r = s % 60;
        return (h > 0 ? U.pad2(h) + ':' : '') + U.pad2(m) + ':' + U.pad2(r);
    }

    function exitFocus(silent) {
        const f = S.focus;
        if (!f) return;
        clearInterval(f.timer);
        S.focus = null;
        if (S.ui.focusHost) S.ui.focusHost.innerHTML = '';
        if (!silent) updateTopbar();
    }

    function startFocus(nodeId) {
        const p = getProject();
        if (!p) { toast('Créez d’abord un projet.', { icon: 'info' }); return; }
        const a = analysisOf(p);
        let node = nodeId ? nodeOf(p, nodeId) : null;
        if (!node && S.selection.length) node = nodeOf(p, S.selection[0]);
        if (!node) node = nextBestNode(p, a);
        if (!node) node = p.graph.nodes.find(n => effectiveStatus(a, n) !== 'done' && effectiveStatus(a, n) !== 'skipped') || p.graph.nodes[0];
        if (!node) { toast('Ajoutez au moins un nœud avant de lancer le Mode Focus.', { icon: 'info' }); return; }

        exitFocus(true);
        const baseSec = Math.max(60, (node.durationMin || 25) * 60);
        const f = S.focus = {
            projectId: p.id,
            nodeId: node.id,
            totalSec: baseSec,
            remainingSec: baseSec,
            running: false,
            finished: false,
            sound: false,
            timer: null
        };

        function loadNode(nextNode) {
            clearInterval(f.timer);
            f.running = false;
            f.finished = false;
            f.nodeId = nextNode.id;
            f.totalSec = Math.max(60, (nextNode.durationMin || 25) * 60);
            f.remainingSec = f.totalSec;
            renderFocus();
        }

        function tickTimer() {
            if (S.focus !== f || !f.running) return;
            f.remainingSec = Math.max(0, f.remainingSec - 1);
            const clockEl = $('[data-fc-clock]', S.ui.focusHost);
            const fillEl = $('[data-fc-bar]', S.ui.focusHost);
            if (clockEl) clockEl.textContent = fmtCountdown(f.remainingSec);
            if (fillEl) {
                const pct = f.totalSec > 0 ? ((f.totalSec - f.remainingSec) / f.totalSec) * 100 : 100;
                fillEl.style.width = U.clamp(pct, 0, 100).toFixed(1) + '%';
            }
            if (f.remainingSec <= 0) {
                clearInterval(f.timer);
                f.running = false;
                f.finished = true;
                if (f.sound) playFocusBeep();
                renderFocus();
            }
        }

        function renderFocus() {
            const cur = LP.Store.get(f.projectId);
            const n = cur ? nodeOf(cur, f.nodeId) : null;
            if (!cur || !n) { exitFocus(); return; }
            const an = analysisOf(cur);
            const tm = typeMeta(n.type);
            const pm = LP.PRIORITY_META[n.priority] || LP.PRIORITY_META.normal;
            const st = an.nodeStates[n.id] || {};
            const eff = effectiveStatus(an, n);
            const reminder = (LP.Engine && LP.Engine.visionReminderFor) ? LP.Engine.visionReminderFor(cur, n.id) : '';
            const pctElapsed = f.totalSec > 0 ? U.clamp(((f.totalSec - f.remainingSec) / f.totalSec) * 100, 0, 100) : 0;
            const checklist = n.checklist || [];
            const clDone = checklist.filter(c => c.done).length;
            const checklistHtml = checklist.length
                ? '<div class="lp-sh-fc-section">' +
                    '<div class="lp-sh-fc-sechead"><h4>' + icon('check-square', 14) + '<span>Checklist</span></h4><span class="lp-muted">' + clDone + ' / ' + checklist.length + '</span></div>' +
                    '<ul class="lp-sh-fc-checks">' + checklist.map(function (c) {
                        return '<li><label class="lp-sh-fc-check' + (c.done ? ' is-done' : '') + '">' +
                            '<input type="checkbox" data-fc-check="' + esc(c.id) + '"' + (c.done ? ' checked' : '') + '>' +
                            '<span>' + esc(c.text) + '</span></label></li>';
                    }).join('') + '</ul>' +
                  '</div>'
                : '';

            let quickHtml = '';
            if (n.type === 'gate') {
                const dec = n.data && n.data.decision;
                quickHtml = '<div class="lp-sh-fc-quick"><span class="lp-muted">Décision :</span>' +
                    '<button type="button" class="lp-btn lp-btn-sm' + (dec === 'yes' ? ' lp-btn-ok' : '') + '" data-fc="gate-yes">' + icon('check', 13) + '<span>Oui</span></button>' +
                    '<button type="button" class="lp-btn lp-btn-sm' + (dec === 'no' ? ' lp-btn-danger' : '') + '" data-fc="gate-no">' + icon('x', 13) + '<span>Non</span></button></div>';
            } else if (n.type === 'blocker') {
                const res = !!(n.data && n.data.resolved);
                quickHtml = '<div class="lp-sh-fc-quick">' +
                    '<button type="button" class="lp-btn lp-btn-sm ' + (res ? 'lp-btn-ok' : 'lp-btn-primary') + '" data-fc="blocker-toggle">' + icon(res ? 'unlock' : 'shield-alert', 14) + '<span>' + (res ? 'Blocage levé' : 'Marquer le blocage comme levé') + '</span></button></div>';
            } else if (n.type === 'loop') {
                quickHtml = '<div class="lp-sh-fc-quick">' +
                    '<button type="button" class="lp-btn lp-btn-sm lp-btn-ok" data-fc="loop-tick">' + icon('repeat', 14) + '<span>Pointer la cadence aujourd’hui</span></button></div>';
            }

            S.ui.focusHost.innerHTML =
                '<div class="lp-sh-focus" role="dialog" aria-modal="true" aria-label="Mode Focus">' +
                    '<div class="lp-sh-focus-shell">' +
                        '<header class="lp-sh-focus-head">' +
                            '<div class="lp-sh-focus-proj">' +
                                '<span class="lp-sh-tile" style="--c:' + safeColor(cur.color) + '">' + esc(cur.icon || '🎯') + '</span>' +
                                '<div><strong>' + esc(cur.title) + '</strong><span>Mode Focus · ' + Math.round(cur.progress || 0) + ' % accompli</span></div>' +
                            '</div>' +
                            '<div class="lp-sh-focus-hacts">' +
                                '<button type="button" class="lp-btn lp-btn-sm' + (f.sound ? ' is-active' : '') + '" data-fc="sound" aria-label="Bip sonore de fin de minuteur" data-lp-tip="' + (f.sound ? 'Bip de fin activé' : 'Bip de fin désactivé (muet par défaut)') + '">' + icon('bell', 14) + '<span>' + (f.sound ? 'Son activé' : 'Muet') + '</span></button>' +
                                '<button type="button" class="lp-btn lp-btn-sm" data-fc="plan">' + icon('calendar-plus', 14) + '<span>Planifier</span></button>' +
                                '<button type="button" class="lp-btn lp-btn-ghost lp-btn-sm" data-fc="exit">' + icon('x', 15) + '<span>Quitter</span></button>' +
                            '</div>' +
                        '</header>' +

                        '<div class="lp-sh-focus-banner">' +
                            (cur.vision ? '<div class="lp-sh-focus-cap"><span class="lp-sh-eyebrow">' + icon('eye', 12) + ' Vision</span><p>' + esc(cur.vision) + '</p></div>' : '') +
                            (cur.objective ? '<div class="lp-sh-focus-cap"><span class="lp-sh-eyebrow">' + icon('target', 12) + ' Objectif</span><p>' + esc(cur.objective) + '</p></div>' : '') +
                            (!cur.vision && !cur.objective && reminder ? '<div class="lp-sh-focus-cap"><span class="lp-sh-eyebrow">' + icon('compass', 12) + ' Cap</span><p>' + esc(reminder) + '</p></div>' : '') +
                        '</div>' +

                        '<main class="lp-sh-focus-body lp-scroll">' +
                            '<div class="lp-sh-focus-chips">' +
                                LP.ui.chip(tm.label, { color: tm.color, icon: tm.icon, solid: true }) +
                                LP.ui.chip('Priorité ' + pm.label.toLowerCase(), { color: pm.color }) +
                                LP.ui.statusChip(eff) +
                                (n.durationMin ? LP.ui.chip(U.formatDuration(n.durationMin), { color: '#94a3b8', icon: 'clock' }) : '') +
                            '</div>' +
                            '<h2 class="lp-sh-focus-title">' + esc(n.title) + '</h2>' +
                            (n.note ? '<p class="lp-sh-focus-note">' + escMultiline(n.note) + '</p>' : '') +
                            (st.unlocked === false && eff !== 'done' ? '<div class="lp-sh-focus-lock">' + icon('lock', 15) + '<span>Ce nœud attend encore la fin de ses prérequis.</span></div>' : '') +

                            '<div class="lp-sh-focus-timer' + (f.finished ? ' is-done' : f.running ? ' is-running' : '') + '">' +
                                '<div class="lp-sh-focus-clock" data-fc-clock>' + fmtCountdown(f.remainingSec) + '</div>' +
                                '<div class="lp-sh-focus-tbar"><span data-fc-bar style="width:' + pctElapsed.toFixed(1) + '%"></span></div>' +
                                '<div class="lp-sh-focus-tbtns">' +
                                    '<button type="button" class="lp-btn lp-btn-sm" data-fc="minus5">−5 min</button>' +
                                    '<button type="button" class="lp-btn lp-btn-primary" data-fc="toggle">' + icon(f.running ? 'pause' : 'play', 16) + '<span>' + (f.running ? 'Pause' : (f.remainingSec < f.totalSec && !f.finished ? 'Reprendre' : 'Démarrer')) + '</span></button>' +
                                    '<button type="button" class="lp-btn lp-btn-sm" data-fc="reset">' + icon('refresh', 14) + '<span>Réinitialiser</span></button>' +
                                    '<button type="button" class="lp-btn lp-btn-sm" data-fc="plus5">+5 min</button>' +
                                '</div>' +
                                (f.finished ? '<p class="lp-sh-focus-tmsg">' + icon('check-circle', 15) + ' Session terminée. Validez ce nœud ou prolongez de 5 minutes.</p>' : '') +
                            '</div>' +

                            quickHtml +
                            checklistHtml +
                        '</main>' +

                        '<footer class="lp-sh-focus-foot">' +
                            '<button type="button" class="lp-btn lp-btn-ghost" data-fc="exit">Quitter (Échap)</button>' +
                            '<span class="lp-grow"></span>' +
                            '<button type="button" class="lp-btn lp-btn-ok lp-sh-focus-done" data-fc="complete">' + icon('check-circle', 16) + '<span>' + (eff === 'done' ? 'Passer au nœud suivant' : 'Terminer ce nœud') + '</span></button>' +
                        '</footer>' +
                    '</div>' +
                '</div>';
        }

        const host = S.ui.focusHost;
        host.onclick = function (e) {
            if (S.focus !== f) return;
            const btn = e.target.closest('[data-fc]');
            if (!btn) return;
            const act = btn.getAttribute('data-fc');
            const cur = LP.Store.get(f.projectId);
            const n = cur ? nodeOf(cur, f.nodeId) : null;
            if (!cur || !n) { exitFocus(); return; }
            switch (act) {
                case 'exit': exitFocus(); break;
                case 'sound': f.sound = !f.sound; renderFocus(); break;
                case 'plan':
                    if (LP.AgendaView && LP.AgendaView.openScheduleDialog) LP.AgendaView.openScheduleDialog(cur.id, n.id);
                    else toast('Le module Agenda n’est pas disponible.', { type: 'warn' });
                    break;
                case 'toggle':
                    if (f.running) { clearInterval(f.timer); f.running = false; }
                    else {
                        if (f.remainingSec <= 0) { f.remainingSec = f.totalSec; f.finished = false; }
                        f.running = true;
                        f.timer = setInterval(tickTimer, 1000);
                    }
                    renderFocus();
                    break;
                case 'reset':
                    clearInterval(f.timer); f.running = false; f.finished = false; f.remainingSec = f.totalSec;
                    renderFocus();
                    break;
                case 'plus5':
                    f.totalSec += 300; f.remainingSec += 300; f.finished = false;
                    renderFocus();
                    break;
                case 'minus5':
                    f.remainingSec = Math.max(60, f.remainingSec - 300);
                    f.totalSec = Math.max(f.remainingSec, f.totalSec - 300);
                    renderFocus();
                    break;
                case 'gate-yes':
                    if (LP.Engine && LP.Engine.setGateDecision) LP.Engine.setGateDecision(cur.id, n.id, 'yes');
                    renderFocus();
                    break;
                case 'gate-no':
                    if (LP.Engine && LP.Engine.setGateDecision) LP.Engine.setGateDecision(cur.id, n.id, 'no');
                    renderFocus();
                    break;
                case 'blocker-toggle':
                    if (LP.Engine && LP.Engine.setBlockerResolved) LP.Engine.setBlockerResolved(cur.id, n.id, !(n.data && n.data.resolved));
                    renderFocus();
                    break;
                case 'loop-tick':
                    if (LP.Engine && LP.Engine.tickLoop) LP.Engine.tickLoop(cur.id, n.id, U.todayISO(), true);
                    toast('Cadence pointée pour aujourd’hui.', { type: 'success', icon: 'repeat' });
                    renderFocus();
                    break;
                case 'complete': {
                    const eff = effectiveStatus(analysisOf(cur), n);
                    if (eff !== 'done' && LP.Engine && LP.Engine.completeNode) {
                        const res = LP.Engine.completeNode(cur.id, n.id, { via: 'focus' });
                        if (res && res.ok === false) {
                            toast(res.reason || 'Impossible de terminer ce nœud tant que ses prérequis ne sont pas achevés.', { type: 'warn' });
                            return;
                        }
                    }
                    const next = nextBestNode(cur, analysisOf(cur));
                    if (next && !sameId(next.id, n.id)) {
                        toast('Nœud terminé — enchaînement sur « ' + U.truncate(next.title, 38) + ' ».', { type: 'success', icon: 'check-circle' });
                        loadNode(next);
                    } else {
                        exitFocus();
                        toast((cur.progress || 0) >= 100 ? 'Projet entièrement accompli. Félicitations !' : 'Nœud terminé. Aucun autre nœud disponible pour le moment.', { type: 'success', icon: 'trophy' });
                    }
                    break;
                }
                default: break;
            }
        };
        host.onchange = function (e) {
            if (S.focus !== f) return;
            const cb = e.target.closest('[data-fc-check]');
            if (!cb) return;
            const cid = cb.getAttribute('data-fc-check');
            if (LP.Engine && LP.Engine.toggleChecklistItem) LP.Engine.toggleChecklistItem(f.projectId, f.nodeId, cid);
            renderFocus();
        };

        renderFocus();
    }


    /* ----------------------------------------------------------------------
       14. MODÈLES DE WORKFLOW & NOUVEAU PROJET
       ---------------------------------------------------------------------- */
    const tplSvgCache = {};

    function templateMiniSvg(tplId) {
        if (tplSvgCache[tplId]) return tplSvgCache[tplId];
        let built = null;
        try { if (LP.Templates && LP.Templates.build) built = LP.Templates.build(tplId); } catch (e) { built = null; }
        const nodes = built && built.graph && Array.isArray(built.graph.nodes) ? built.graph.nodes : [];
        const edges = built && built.graph && Array.isArray(built.graph.edges) ? built.graph.edges : [];
        if (!nodes.length) return '<svg class="lp-sh-tpl-svg" viewBox="0 0 260 110" aria-hidden="true"></svg>';
        const nw = LP.NODE_W || 252, nh = 84;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        const byId = {};
        nodes.forEach(function (n) {
            byId[n.id] = n;
            if (n.x < minX) minX = n.x;
            if (n.y < minY) minY = n.y;
            if (n.x + nw > maxX) maxX = n.x + nw;
            if (n.y + nh > maxY) maxY = n.y + nh;
        });
        const pad = 44;
        const vbX = minX - pad, vbY = minY - pad;
        const vbW = Math.max(260, (maxX - minX) + pad * 2);
        const vbH = Math.max(120, (maxY - minY) + pad * 2);
        const edgePaths = edges.map(function (e) {
            const a = byId[e.from], b = byId[e.to];
            if (!a || !b) return '';
            const x1 = a.x + nw;
            const y1 = a.y + (e.fromPort === 'yes' ? nh * 0.35 : e.fromPort === 'no' ? nh * 0.72 : nh * 0.5);
            const x2 = b.x;
            const y2 = b.y + nh * 0.5;
            const dx = Math.max(48, Math.abs(x2 - x1) * 0.45);
            const col = e.fromPort === 'yes' ? 'rgba(52,211,153,0.65)' : e.fromPort === 'no' ? 'rgba(248,113,113,0.6)' : 'rgba(148,163,184,0.45)';
            return '<path d="M' + x1 + ' ' + y1 + ' C' + (x1 + dx) + ' ' + y1 + ' ' + (x2 - dx) + ' ' + y2 + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="' + col + '" stroke-width="6"/>';
        }).join('');
        const nodeRects = nodes.map(function (n) {
            const c = typeMeta(n.type).color;
            return '<rect x="' + n.x + '" y="' + n.y + '" width="' + nw + '" height="' + nh + '" rx="18" fill="rgba(14,22,38,0.92)" stroke="' + c + '" stroke-width="7"/>' +
                '<rect x="' + (n.x + 22) + '" y="' + (n.y + 26) + '" width="' + Math.round(nw * 0.55) + '" height="12" rx="6" fill="' + U.hexToRgba(c, 0.75) + '"/>' +
                '<rect x="' + (n.x + 22) + '" y="' + (n.y + 48) + '" width="' + Math.round(nw * 0.35) + '" height="9" rx="4.5" fill="rgba(159,176,200,0.35)"/>';
        }).join('');
        const svg = '<svg class="lp-sh-tpl-svg" viewBox="' + vbX + ' ' + vbY + ' ' + vbW + ' ' + vbH + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + edgePaths + nodeRects + '</svg>';
        tplSvgCache[tplId] = svg;
        return svg;
    }

    function createBlankProject() {
        openNewProject({ templateId: '' });
    }

    function createFromTemplateId(tplId) {
        if (!tplId) { createBlankProject(); return; }
        const p = LP.Store.createFromTemplate(tplId);
        if (!p) return;
        S.showHome = false;
        S.view = 'canvas';
        setPref('view', 'canvas');
        onProjectSwitch();
        viewTimeout(function () { if (S.canvas) { try { S.canvas.fit({ padding: 60 }); } catch (e) { /* ignore */ } } }, 70);
        toast('Projet créé depuis le modèle : « ' + p.title + ' ».', { type: 'success', icon: 'rocket' });
    }

    function openTemplates() {
        let list = [];
        try { list = (LP.Templates && LP.Templates.list) ? LP.Templates.list() : []; } catch (e) { list = []; }
        const activeProj = getProject();
        const allTags = U.uniq(list.reduce((acc, t) => acc.concat(t.tags || []), []));
        let activeTag = '';
        let query = '';

        const wrap = el('div', { class: 'lp-sh-tpl-wrap' });
        wrap.innerHTML =
            '<div class="lp-sh-tpl-bar">' +
                '<label class="lp-sh-search lp-sh-tpl-search">' + icon('search', 14) + '<input type="search" class="lp-sh-search-input" placeholder="Filtrer les modèles…" autocomplete="off"></label>' +
                '<div class="lp-sh-tpl-tags">' +
                    '<button type="button" class="lp-btn lp-btn-sm is-active" data-tag="">Tous</button>' +
                    allTags.slice(0, 8).map(tag => '<button type="button" class="lp-btn lp-btn-sm" data-tag="' + esc(tag) + '">' + esc(tag) + '</button>').join('') +
                '</div>' +
            '</div>' +
            '<div class="lp-sh-tpl-grid lp-scroll"></div>';

        const grid = $('.lp-sh-tpl-grid', wrap);
        const searchIn = $('.lp-sh-search-input', wrap);

        function renderCards() {
            const q = query.trim().toLowerCase();
            const filtered = list.filter(function (t) {
                if (activeTag && (!t.tags || t.tags.indexOf(activeTag) < 0)) return false;
                if (q && (t.title + ' ' + (t.subtitle || '') + ' ' + (t.description || '') + ' ' + (t.tags || []).join(' ')).toLowerCase().indexOf(q) < 0) return false;
                return true;
            });
            if (!filtered.length) {
                grid.innerHTML = LP.ui.emptyState({ icon: 'template', title: 'Aucun modèle trouvé', text: 'Essayez un autre mot-clé ou réinitialisez les filtres.' });
                return;
            }
            grid.innerHTML = filtered.map(function (t) {
                const c = safeColor(t.color);
                return '<article class="lp-sh-tpl-card" style="--c:' + c + '">' +
                    '<div class="lp-sh-tpl-preview">' + templateMiniSvg(t.id) +
                        '<span class="lp-sh-tpl-count">' + icon('layers', 11) + ' ' + (t.nodeCount || 0) + ' nœuds</span>' +
                    '</div>' +
                    '<div class="lp-sh-tpl-body">' +
                        '<div class="lp-sh-tpl-head">' +
                            '<span class="lp-sh-tpl-ico">' + esc(t.icon || '🎯') + '</span>' +
                            '<div><h4>' + esc(t.title) + '</h4>' + (t.subtitle ? '<span class="lp-sh-tpl-sub">' + esc(t.subtitle) + '</span>' : '') + '</div>' +
                        '</div>' +
                        '<p class="lp-sh-tpl-desc">' + esc(t.description || '') + '</p>' +
                        (t.tags && t.tags.length ? '<div class="lp-sh-tpl-tlist">' + t.tags.slice(0, 4).map(tg => '<span class="lp-sh-tpl-tag">' + esc(tg) + '</span>').join('') + '</div>' : '') +
                        '<div class="lp-sh-tpl-acts">' +
                            '<button type="button" class="lp-btn lp-btn-primary lp-btn-sm" data-tpl-act="create" data-tpl-id="' + esc(t.id) + '">' + icon('plus', 13) + '<span>Créer un projet</span></button>' +
                            '<button type="button" class="lp-btn lp-btn-sm" data-tpl-act="insert" data-tpl-id="' + esc(t.id) + '"' + (activeProj ? '' : ' disabled') + ' data-lp-tip="' + (activeProj ? 'Insérer ces nœuds dans « ' + esc(activeProj.title) + ' »' : 'Sélectionnez d’abord un projet') + '">' + icon('layers', 13) + '<span>Insérer dans le projet actuel</span></button>' +
                        '</div>' +
                    '</div>' +
                '</article>';
            }).join('');
        }

        const modal = LP.ui.openModal({
            title: 'Modèles de Workflow',
            subtitle: 'Démarrez avec une structure éprouvée ou insérez un sous-workflow dans votre projet actif.',
            icon: 'template',
            body: wrap,
            width: 940,
            className: 'lp-sh-tpl-modal',
            footer: [
                { label: 'Projet vierge', icon: 'plus', kind: 'ghost', onClick: function () { setTimeout(function () { openNewProject({ templateId: '' }); }, 40); } },
                { spacer: true },
                { label: 'Fermer', kind: 'ghost' }
            ]
        });

        searchIn.addEventListener('input', U.debounce(function () { query = searchIn.value; renderCards(); }, 100));
        wrap.addEventListener('click', function (e) {
            const tagBtn = e.target.closest('[data-tag]');
            if (tagBtn) {
                activeTag = tagBtn.getAttribute('data-tag');
                $$('[data-tag]', wrap).forEach(b => b.classList.toggle('is-active', b === tagBtn));
                renderCards();
                return;
            }
            const actBtn = e.target.closest('[data-tpl-act]');
            if (!actBtn || actBtn.disabled) return;
            const act = actBtn.getAttribute('data-tpl-act');
            const id = actBtn.getAttribute('data-tpl-id');
            if (act === 'create') {
                modal.close('create');
                setTimeout(function () { openNewProject({ templateId: id }); }, 40);
            } else if (act === 'insert') {
                const cur = getProject();
                if (!cur || !LP.Templates || !LP.Templates.build) return;
                const built = LP.Templates.build(id);
                const tpl = list.find(x => x.id === id);
                const res = LP.Store.mergeGraph(cur.id, built.graph, { label: 'Modèle : ' + (tpl ? tpl.title : id) });
                modal.close('insert');
                if (S.view !== 'canvas' && S.view !== 'split') setView('canvas');
                viewTimeout(function () {
                    if (S.canvas) {
                        if (res.nodeIds.length) { try { S.canvas.select(res.nodeIds); } catch (err) { /* ignore */ } }
                        try { S.canvas.fit({ padding: 60 }); } catch (err) { /* ignore */ }
                    }
                }, 70);
                toast(res.nodeIds.length + ' nœuds insérés dans « ' + cur.title + ' ». Ctrl + Z pour annuler.', { type: 'success', icon: 'template' });
            }
        });
        renderCards();
    }

    function openNewProject(opts) {
        opts = opts || {};
        if (opts.templateId) {
            createFromTemplateId(opts.templateId);
            return;
        }
        if (LP.Wizard && LP.Wizard.open && S.root && !opts.legacyModal) {
            if (S.wizardOverlay) { try { S.wizardOverlay.close(); } catch (e) { /* ignore */ } S.wizardOverlay = null; }
            S.wizardOverlay = LP.Wizard.open(S.root, {
                startMode: opts.startMode || 'wizard',
                onClose: function () { S.wizardOverlay = null; },
                onComplete: finishWizardProject,
                onOpenTemplates: openTemplates,
                onOpenImport: openImportExport
            });
            return;
        }
        let tpls = [];
        try { tpls = (LP.Templates && LP.Templates.list) ? LP.Templates.list() : []; } catch (e) { tpls = []; }
        const initTpl = opts.templateId || '';
        const form = el('form', { class: 'lp-sh-newform' });
        const tplOpts = '<option value="">Projet vierge (départ libre)</option>' +
            tpls.map(t => '<option value="' + esc(t.id) + '"' + (t.id === initTpl ? ' selected' : '') + '>' + esc((t.icon || '🎯') + ' ' + t.title + ' (' + (t.nodeCount || 0) + ' nœuds)') + '</option>').join('');
        const pillarOpts = LP.PILLARS.map(pl => '<option value="' + esc(pl.id) + '">' + esc(pl.icon + ' ' + pl.label) + '</option>').join('');
        const colorBtns = LP.PROJECT_COLORS.map((c, i) =>
            '<button type="button" class="lp-sh-swatch' + (i === 0 ? ' is-active' : '') + '" data-np-color="' + esc(c) + '" style="--sw:' + c + '" aria-label="Couleur ' + esc(c) + '"></button>'
        ).join('');
        const emojiBtns = EMOJI_CHOICES.slice(0, 16).map((em, i) =>
            '<button type="button" class="lp-sh-emoji-opt' + (i === 0 ? ' is-active' : '') + '" data-np-emoji="' + esc(em) + '" aria-label="Icône ' + esc(em) + '">' + esc(em) + '</button>'
        ).join('');

        form.innerHTML =
            '<div class="lp-sh-np-grid">' +
                '<label class="lp-field lp-sh-np-full"><span class="lp-field-label">Modèle de départ</span><select class="lp-input lp-select" name="templateId">' + tplOpts + '</select></label>' +
                '<label class="lp-field lp-sh-np-full"><span class="lp-field-label">Titre du projet *</span><input type="text" class="lp-input" name="title" maxlength="120" required autofocus placeholder="Ex. Lancer mon offre de conseil, Courir un semi-marathon…"></label>' +
                '<label class="lp-field"><span class="lp-field-label">Pilier de vie</span><select class="lp-input lp-select" name="pillar">' + pillarOpts + '</select></label>' +
                '<label class="lp-field"><span class="lp-field-label">Échéance cible</span><input type="date" class="lp-input" name="deadline"></label>' +
                '<div class="lp-field"><span class="lp-field-label">Couleur</span><div class="lp-sh-swatches">' + colorBtns + '</div></div>' +
                '<div class="lp-field"><span class="lp-field-label">Icône</span><div class="lp-sh-np-emojis">' + emojiBtns + '</div></div>' +
                '<label class="lp-field lp-sh-np-full"><span class="lp-field-label">Vision</span><textarea class="lp-input lp-textarea" name="vision" rows="2" maxlength="1200" placeholder="Le résultat final que vous voulez voir se réaliser…"></textarea></label>' +
                '<label class="lp-field lp-sh-np-full"><span class="lp-field-label">Objectif</span><textarea class="lp-input lp-textarea" name="objective" rows="2" maxlength="800" placeholder="L’objectif concret, mesurable et daté…"></textarea></label>' +
                '<label class="lp-field lp-sh-np-full"><span class="lp-field-label">Description</span><textarea class="lp-input lp-textarea" name="description" rows="2" maxlength="4000" placeholder="Contexte, ressources ou motivations (facultatif)…"></textarea></label>' +
            '</div>' +
            '<p class="lp-field-error" data-np-err></p>';

        let chosenColor = LP.PROJECT_COLORS[0];
        let chosenIcon = EMOJI_CHOICES[0];
        const touched = {};
        const tplSel = form.elements.templateId;
        const errEl = $('[data-np-err]', form);

        function setColor(c) {
            chosenColor = safeColor(c);
            $$('[data-np-color]', form).forEach(b => b.classList.toggle('is-active', b.getAttribute('data-np-color').toLowerCase() === chosenColor.toLowerCase()));
        }
        function setEmoji(em) {
            chosenIcon = em || '🎯';
            $$('[data-np-emoji]', form).forEach(b => b.classList.toggle('is-active', b.getAttribute('data-np-emoji') === chosenIcon));
        }

        function applyTemplateDefaults(id) {
            if (!id || !LP.Templates || !LP.Templates.build) return;
            let built = null;
            try { built = LP.Templates.build(id); } catch (e) { built = null; }
            const m = built && built.meta;
            if (!m) return;
            if (!touched.title && m.title) form.elements.title.value = m.title;
            if (!touched.vision && m.vision) form.elements.vision.value = m.vision;
            if (!touched.objective && m.objective) form.elements.objective.value = m.objective;
            if (!touched.description && m.description) form.elements.description.value = m.description;
            if (!touched.pillar && m.pillar && LP.PILLARS.some(pl => pl.id === m.pillar)) form.elements.pillar.value = m.pillar;
            if (!touched.deadline && m.deadlineDays) form.elements.deadline.value = U.addDays(U.todayISO(), m.deadlineDays);
            if (!touched.color && m.color) setColor(m.color);
            if (!touched.icon && m.icon) setEmoji(m.icon);
        }

        ['title', 'vision', 'objective', 'description', 'pillar', 'deadline'].forEach(function (k) {
            if (form.elements[k]) form.elements[k].addEventListener('input', function () { touched[k] = true; errEl.textContent = ''; });
        });
        tplSel.addEventListener('change', function () { applyTemplateDefaults(tplSel.value); });
        form.addEventListener('click', function (e) {
            const cb = e.target.closest('[data-np-color]');
            if (cb) { touched.color = true; setColor(cb.getAttribute('data-np-color')); return; }
            const eb = e.target.closest('[data-np-emoji]');
            if (eb) { touched.icon = true; setEmoji(eb.getAttribute('data-np-emoji')); }
        });

        if (initTpl) applyTemplateDefaults(initTpl);

        function submit() {
            const title = form.elements.title.value.trim();
            if (!title) { errEl.textContent = 'Veuillez saisir un titre pour votre projet.'; form.elements.title.focus(); return false; }
            const pl = LP.pillarMeta(form.elements.pillar.value);
            const data = {
                title: title,
                pillar: pl.id,
                pillarLabel: pl.label,
                deadline: form.elements.deadline.value || '',
                color: chosenColor,
                icon: chosenIcon,
                vision: form.elements.vision.value.trim(),
                objective: form.elements.objective.value.trim(),
                description: form.elements.description.value.trim()
            };
            const tid = tplSel.value;
            const proj = tid ? LP.Store.createFromTemplate(tid, data) : LP.Store.createProject(data);
            if (!proj) return false;
            S.view = 'canvas';
            setPref('view', 'canvas');
            onProjectSwitch();
            viewTimeout(function () { if (S.canvas) { try { S.canvas.fit({ padding: 60 }); } catch (e) { /* ignore */ } } }, 70);
            toast('Projet « ' + proj.title + ' » créé.', { type: 'success', icon: 'rocket' });
            return true;
        }

        const modal = LP.ui.openModal({
            title: 'Nouveau Projet de Vie',
            subtitle: 'Définissez le cap stratégique et choisissez un modèle ou un départ libre.',
            icon: 'rocket',
            body: form,
            width: 640,
            className: 'lp-sh-np-modal',
            footer: [
                { label: 'Annuler', kind: 'ghost' },
                { label: 'Créer le projet', icon: 'plus', kind: 'primary', onClick: function () { return submit(); } }
            ]
        });
        form.addEventListener('submit', function (e) { e.preventDefault(); if (submit()) modal.close('submit'); });
    }

    /* ----------------------------------------------------------------------
       15. IMPORT / EXPORT & RÉPLICATION DISTANTE
       ---------------------------------------------------------------------- */
    function setupRemoteMirror(cfg) {
        if (S.remoteOff) { try { S.remoteOff(); } catch (e) { /* ignore */ } S.remoteOff = null; }
        if (!cfg || !cfg.enabled || !cfg.baseUrl) return null;
        const headers = {};
        if (cfg.token) headers.Authorization = cfg.token.indexOf(' ') >= 0 ? cfg.token : ('Bearer ' + cfg.token);
        const adapter = LP.Storage.createRemoteAdapter({ baseUrl: cfg.baseUrl, headers: headers });
        S.remoteOff = LP.Storage.mirror(adapter, {
            debounceMs: 1800,
            onError: function (err) { toast('Réplication distante en échec : ' + (err && err.message ? err.message : 'erreur réseau'), { type: 'warn' }); }
        });
        return adapter;
    }

    function openImportExport() {
        const all = LP.Store.all({ archived: true });
        const activeCount = all.filter(p => !p.archived).length;
        const archivedCount = all.length - activeCount;
        const totalNodes = all.reduce((s, p) => s + (p.graph ? p.graph.nodes.length : 0), 0);
        const totalEdges = all.reduce((s, p) => s + (p.graph ? p.graph.edges.length : 0), 0);
        const rawJson = JSON.stringify(LP.Storage.exportAll());
        const sizeKb = U.round(rawJson.length / 1024, 1);
        const cur = getProject();
        const remoteCfg = Object.assign({ baseUrl: '', token: '', enabled: false }, pref('remoteSync', null) || {});

        const wrap = el('div', { class: 'lp-sh-io' });
        wrap.innerHTML =
            '<div class="lp-sh-io-stats">' +
                '<div class="lp-sh-io-stat"><span>Projets</span><strong>' + activeCount + (archivedCount ? ' <small>+ ' + archivedCount + ' arch.</small>' : '') + '</strong></div>' +
                '<div class="lp-sh-io-stat"><span>Nœuds</span><strong>' + totalNodes + '</strong></div>' +
                '<div class="lp-sh-io-stat"><span>Liaisons</span><strong>' + totalEdges + '</strong></div>' +
                '<div class="lp-sh-io-stat"><span>Volume JSON</span><strong>' + sizeKb + ' Ko</strong></div>' +
            '</div>' +

            '<section class="lp-sh-io-sec">' +
                '<h4>' + icon('download', 15) + '<span>Exporter une sauvegarde</span></h4>' +
                '<div class="lp-sh-io-row">' +
                    '<button type="button" class="lp-btn lp-btn-primary lp-btn-sm" data-io="exp-one"' + (cur ? '' : ' disabled') + '>' + icon('download', 14) + '<span>Exporter le projet actif</span></button>' +
                    '<button type="button" class="lp-btn lp-btn-sm" data-io="exp-all"' + (all.length ? '' : ' disabled') + '>' + icon('folder', 14) + '<span>Exporter tous les projets</span></button>' +
                    '<button type="button" class="lp-btn lp-btn-sm" data-io="copy"' + (all.length ? '' : ' disabled') + '>' + icon('copy', 14) + '<span>Copier le JSON</span></button>' +
                '</div>' +
            '</section>' +

            '<section class="lp-sh-io-sec">' +
                '<h4>' + icon('upload', 15) + '<span>Importer des projets</span></h4>' +
                '<div class="lp-sh-io-mode">' +
                    '<label><input type="radio" name="lpIoMode" value="merge" checked> Fusionner avec les projets existants</label>' +
                    '<label><input type="radio" name="lpIoMode" value="replace"> Remplacer tous les projets existants</label>' +
                '</div>' +
                '<div class="lp-sh-dropzone" data-io-drop tabindex="0" role="button" aria-label="Déposer un fichier JSON ou cliquer pour parcourir">' +
                    icon('upload', 22) +
                    '<strong>Glissez-déposez un fichier .json ici</strong>' +
                    '<span>ou cliquez pour choisir un fichier sur votre ordinateur</span>' +
                    '<input type="file" accept=".json,application/json" hidden data-io-file>' +
                '</div>' +
                '<div class="lp-sh-io-paste">' +
                    '<textarea class="lp-input lp-textarea" rows="3" data-io-text placeholder="Ou collez directement le contenu JSON d’un export My Reality…"></textarea>' +
                    '<button type="button" class="lp-btn lp-btn-sm" data-io="imp-text">' + icon('upload', 14) + '<span>Importer le JSON collé</span></button>' +
                '</div>' +
            '</section>' +

            '<section class="lp-sh-io-sec">' +
                '<div class="lp-sh-io-sechead"><h4>' + icon('refresh', 15) + '<span>Réplication distante (API REST optionnelle)</span></h4>' +
                    '<span class="lp-chip" data-io-rstat style="--chip:' + (S.remoteOff ? '#34d399' : '#64748b') + '">' + (S.remoteOff ? 'Miroir actif' : 'Inactif') + '</span>' +
                '</div>' +
                '<div class="lp-sh-io-rgrid">' +
                    '<label class="lp-field"><span class="lp-field-label">URL de base de l’API</span><input type="url" class="lp-input" data-io-url value="' + esc(remoteCfg.baseUrl) + '" placeholder="https://api.exemple.com/lp"></label>' +
                    '<label class="lp-field"><span class="lp-field-label">Jeton Authorization (optionnel)</span><input type="password" class="lp-input" data-io-token value="' + esc(remoteCfg.token) + '" placeholder="Bearer …"></label>' +
                '</div>' +
                '<div class="lp-sh-io-row">' +
                    '<button type="button" class="lp-btn lp-btn-sm ' + (S.remoteOff ? 'lp-btn-danger' : 'lp-btn-ok') + '" data-io="remote-toggle">' + icon('link', 14) + '<span>' + (S.remoteOff ? 'Désactiver le miroir' : 'Activer le miroir') + '</span></button>' +
                    '<button type="button" class="lp-btn lp-btn-sm" data-io="remote-push">' + icon('upload', 14) + '<span>Pousser maintenant</span></button>' +
                    '<button type="button" class="lp-btn lp-btn-sm" data-io="remote-pull">' + icon('download', 14) + '<span>Récupérer (Pull)</span></button>' +
                '</div>' +
            '</section>';

        const modal = LP.ui.openModal({
            title: 'Import / Export & Sauvegarde',
            subtitle: 'Exportez vos projets en JSON, importez une sauvegarde ou connectez un miroir distant.',
            icon: 'download',
            body: wrap,
            width: 720,
            className: 'lp-sh-io-modal',
            footer: [{ label: 'Fermer', kind: 'ghost' }]
        });

        const drop = $('[data-io-drop]', wrap);
        const fileIn = $('[data-io-file]', wrap);
        const textIn = $('[data-io-text]', wrap);
        const urlIn = $('[data-io-url]', wrap);
        const tokenIn = $('[data-io-token]', wrap);
        const rstat = $('[data-io-rstat]', wrap);

        function getMode() {
            const checked = $('input[name="lpIoMode"]:checked', wrap);
            return checked ? checked.value : 'merge';
        }
        function buildRemote() {
            const baseUrl = urlIn.value.trim();
            if (!baseUrl) { toast('Renseignez d’abord l’URL de base de l’API.', { type: 'warn' }); return null; }
            const tok = tokenIn.value.trim();
            const headers = tok ? { Authorization: tok.indexOf(' ') >= 0 ? tok : ('Bearer ' + tok) } : {};
            return { cfg: { baseUrl: baseUrl, token: tok }, adapter: LP.Storage.createRemoteAdapter({ baseUrl: baseUrl, headers: headers }) };
        }

        function runImport(source, isFile) {
            const mode = getMode();
            const proceed = function () {
                const p = isFile ? LP.Storage.importFromFile(source, { mode: mode }) : Promise.resolve(LP.Storage.importData(source, { mode: mode }));
                p.then(function (res) {
                    if (res && res.ok) {
                        toast(res.imported + ' ' + U.plural(res.imported, 'projet importé', 'projets importés') + '.', { type: 'success', icon: 'check-circle' });
                        modal.close('imported');
                        onProjectSwitch();
                    } else {
                        toast((res && res.reason) || 'Impossible d’importer ces données.', { type: 'error' });
                    }
                }).catch(function (err) { toast('Erreur de lecture : ' + (err && err.message ? err.message : 'inconnue'), { type: 'error' }); });
            };
            if (mode === 'replace') {
                LP.ui.confirm('Remplacer tous vos projets existants par cet import ?', { title: 'Remplacement complet', danger: true, okLabel: 'Remplacer', detail: 'Vos projets actuels seront supprimés avant l’import.' }).then(function (ok) { if (ok) proceed(); });
            } else proceed();
        }

        drop.addEventListener('click', function () { fileIn.click(); });
        drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileIn.click(); } });
        drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('is-over'); });
        drop.addEventListener('dragleave', function () { drop.classList.remove('is-over'); });
        drop.addEventListener('drop', function (e) {
            e.preventDefault();
            drop.classList.remove('is-over');
            const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
            if (f) runImport(f, true);
        });
        fileIn.addEventListener('change', function () { if (fileIn.files && fileIn.files[0]) runImport(fileIn.files[0], true); fileIn.value = ''; });

        wrap.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-io]');
            if (!btn || btn.disabled) return;
            const act = btn.getAttribute('data-io');
            switch (act) {
                case 'exp-one':
                    if (cur && LP.Storage.exportToFile(cur.id)) toast('Export du projet actif téléchargé.', { type: 'success', icon: 'download' });
                    break;
                case 'exp-all':
                    if (LP.Storage.exportToFile()) toast('Export complet téléchargé.', { type: 'success', icon: 'download' });
                    break;
                case 'copy': {
                    const txt = JSON.stringify(cur ? LP.Storage.exportProject(cur.id) : LP.Storage.exportAll(), null, 2);
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(txt).then(function () { toast('JSON copié dans le presse-papiers.', { type: 'success', icon: 'copy' }); })
                            .catch(function () { toast('Impossible d’accéder au presse-papiers.', { type: 'warn' }); });
                    } else {
                        textIn.value = txt; textIn.select();
                        try { document.execCommand('copy'); toast('JSON copié dans le presse-papiers.', { type: 'success', icon: 'copy' }); }
                        catch (err) { toast('Copiez le texte affiché ci-dessous.', { icon: 'info' }); }
                    }
                    break;
                }
                case 'imp-text': {
                    const v = textIn.value.trim();
                    if (!v) { toast('Collez d’abord du JSON dans le champ.', { type: 'warn' }); return; }
                    runImport(v, false);
                    break;
                }
                case 'remote-toggle': {
                    if (S.remoteOff) {
                        setupRemoteMirror(null);
                        setPref('remoteSync', Object.assign(remoteCfg, { enabled: false }));
                        btn.classList.remove('lp-btn-danger'); btn.classList.add('lp-btn-ok');
                        btn.innerHTML = icon('link', 14) + '<span>Activer le miroir</span>';
                        rstat.textContent = 'Inactif'; rstat.style.setProperty('--chip', '#64748b');
                        toast('Miroir distant désactivé.', { icon: 'unlink' });
                    } else {
                        const r = buildRemote();
                        if (!r) return;
                        const saved = { baseUrl: r.cfg.baseUrl, token: r.cfg.token, enabled: true };
                        setPref('remoteSync', saved);
                        setupRemoteMirror(saved);
                        btn.classList.remove('lp-btn-ok'); btn.classList.add('lp-btn-danger');
                        btn.innerHTML = icon('unlink', 14) + '<span>Désactiver le miroir</span>';
                        rstat.textContent = 'Miroir actif'; rstat.style.setProperty('--chip', '#34d399');
                        toast('Miroir distant activé : chaque sauvegarde sera répliquée.', { type: 'success', icon: 'link' });
                    }
                    break;
                }
                case 'remote-push': {
                    const r = buildRemote();
                    if (!r) return;
                    r.adapter.push(LP.Store.all({ archived: true }), { exportedAt: new Date().toISOString(), version: LP.VERSION })
                        .then(function () { toast('Sauvegarde envoyée vers le serveur distant.', { type: 'success', icon: 'upload' }); })
                        .catch(function (err) { toast('Échec de l’envoi : ' + (err && err.message ? err.message : 'erreur réseau'), { type: 'error' }); });
                    break;
                }
                case 'remote-pull': {
                    const r = buildRemote();
                    if (!r) return;
                    LP.Storage.pullFrom(r.adapter, { mode: getMode() })
                        .then(function (res) {
                            if (res && res.ok) {
                                toast(res.imported + ' ' + U.plural(res.imported, 'projet récupéré', 'projets récupérés') + '.', { type: 'success', icon: 'download' });
                                modal.close('pulled');
                                onProjectSwitch();
                            } else toast((res && res.reason) || 'Aucune donnée distante exploitable.', { type: 'warn' });
                        })
                        .catch(function (err) { toast('Échec de la récupération : ' + (err && err.message ? err.message : 'erreur réseau'), { type: 'error' }); });
                    break;
                }
                default: break;
            }
        });
    }

    /* ----------------------------------------------------------------------
       16. AIDE & RACCOURCIS CLAVIER
       ---------------------------------------------------------------------- */
    function openHelp() {
        const shortcuts = [
            ['1 · 2 · 3 · 4', 'Basculer entre Canvas, Fiche, Agenda et Split'],
            ['Maj + F', 'Ouvrir le Mode Focus sur le nœud sélectionné ou recommandé'],
            ['F ou 0', 'Ajuster la vue du canvas à l’écran'],
            ['Espace (maintenu)', 'Panoramique libre sur le canvas'],
            ['+ / −', 'Zoomer / dézoomer sur le canvas'],
            ['Ctrl + Z / Ctrl + Y', 'Annuler / rétablir une modification du graphe'],
            ['Ctrl + D', 'Dupliquer la sélection'],
            ['Ctrl + A', 'Sélectionner tous les nœuds'],
            ['Suppr / Retour', 'Supprimer la sélection'],
            ['Échap', 'Fermer la modale, le Mode Focus, la simulation ou l’inspecteur'],
            ['?', 'Afficher cette fenêtre d’aide']
        ];
        const typesHtml = LP.NODE_ORDER.map(function (t) {
            const m = LP.NODE_TYPES[t];
            return '<div class="lp-sh-help-type">' +
                '<span class="lp-sh-help-tico" style="color:' + m.color + '">' + icon(m.icon, 16) + '</span>' +
                '<div><strong>' + esc(m.label) + '</strong><span>' + esc(m.description) + '</span></div></div>';
        }).join('');
        const body =
            '<div class="lp-sh-help">' +
                '<section><h4>Raccourcis clavier</h4><dl class="lp-sh-kbds">' +
                    shortcuts.map(s => '<div class="lp-sh-kbd-row"><dt><kbd class="lp-kbd">' + esc(s[0]) + '</kbd></dt><dd>' + esc(s[1]) + '</dd></div>').join('') +
                '</dl></section>' +
                '<section><h4>Les 6 types de nœuds</h4><div class="lp-sh-help-types">' + typesHtml + '</div></section>' +
            '</div>';
        LP.ui.openModal({
            title: 'Aide & raccourcis',
            subtitle: 'Maîtrisez rapidement l’éditeur de Projets de Vie & Workflows.',
            icon: 'info',
            body: body,
            width: 680,
            className: 'lp-sh-help-modal',
            footer: [{ label: 'Fermer', kind: 'primary' }]
        });
    }

    /* ----------------------------------------------------------------------
       17. DENSITÉ, BUS D'ÉVÉNEMENTS, RACCOURCIS, CYCLE DE VIE & EXPORTS
       ---------------------------------------------------------------------- */
    function drainCelebrations() {
        if (!isRootVisible() || !S.pendingCelebrations.length) return;
        const item = S.pendingCelebrations.shift();
        const p = LP.Store.get(item.projectId);
        LP.ui.celebrate(item.level, milestoneCopy(item.level, p));
        if (S.pendingCelebrations.length) setTimeout(drainCelebrations, 4500);
    }

    function updateDensity() {
        if (!S.root) return;
        const vis = isRootVisible();
        const wasVisible = S.visible;
        S.visible = vis;
        if (!vis) return;
        const w = S.root.offsetWidth;
        if (w !== S.lastW) {
            S.lastW = w;
            S.narrow = w < NARROW_PX;
            S.density = w >= DENSITY_FULL_PX ? 'full' : w >= DENSITY_MID_PX ? 'mid' : 'compact';
            S.root.setAttribute('data-density', S.density);
            applyRailState();
        }
        if (!wasVisible && vis) {
            if (S.dirty) { S.dirty = false; schedule('rail topbar banner view canvas ins'); }
            if (S.needsFit && S.canvas) {
                S.needsFit = false;
                requestAnimationFrame(function () { if (S.canvas) { try { S.canvas.fit({ padding: 60 }); } catch (e) { /* ignore */ } } });
            }
            drainCelebrations();
        }
    }

    function bindGlobalEvents() {
        listen('global', EV.PROJECTS_CHANGED, function () {
            invalidateAnalysis();
            const actId = LP.Store.getActiveId();
            if (!sameId(actId, S.projectId)) schedule('switch');
            else schedule('rail topbar banner');
        });
        listen('global', EV.PROJECT_SELECTED, function (ev) {
            invalidateAnalysis();
            const id = ev ? ev.projectId : LP.Store.getActiveId();
            if (!sameId(id, S.projectId) || !S.viewMounted) schedule('switch');
            else schedule('rail topbar banner');
        });
        listen('global', EV.PROJECT_CHANGED, function (ev) {
            invalidateAnalysis(ev && ev.projectId);
            schedule('rail topbar banner');
        });
        listen('global', EV.GRAPH_CHANGED, function (ev) {
            invalidateAnalysis(ev && ev.projectId);
            if (!ev || ev.reason !== 'move') schedule('rail topbar banner');
        });
        listen('global', EV.NODE_CHANGED, function (ev) {
            invalidateAnalysis(ev && ev.projectId);
            schedule('rail topbar banner');
        });
        listen('global', EV.PROGRESS_CHANGED, function (ev) {
            invalidateAnalysis(ev && ev.projectId);
            schedule('rail topbar banner');
            if (ev && sameId(ev.projectId, S.projectId) && Number(ev.progress) > Number(ev.previous)) {
                pulseGlobalRing();
            }
        });
        listen('global', EV.MILESTONE, function (ev) {
            if (!ev || !ev.level) return;
            if (isRootVisible() && isTabActive()) {
                LP.ui.celebrate(ev.level, milestoneCopy(ev.level, LP.Store.get(ev.projectId)));
            } else {
                S.pendingCelebrations.push({ projectId: ev.projectId, level: ev.level });
            }
        });
        listen('global', EV.NODE_COMPLETED, function (ev) {
            if (!ev) return;
            const p = LP.Store.get(ev.projectId);
            const n = p && nodeOf(p, ev.nodeId);
            if (n && ev.via !== 'focus' && isTabActive()) {
                toast('Nœud terminé : « ' + U.truncate(n.title, 42) + ' ».', { type: 'success', icon: 'check-circle', duration: 2800 });
            }
            schedule('rail topbar banner');
        });
        listen('global', EV.AGENDA_SYNCED, function () {
            invalidateAnalysis();
            schedule('rail topbar banner');
        });
    }

    function isEditableTarget(target) {
        if (!target) return false;
        const tag = target.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    }

    function onGlobalKeydown(e) {
        if (!S.mounted || !isTabActive()) return;
        if (LP.StudioHub && LP.StudioHub.isOpen && LP.StudioHub.isOpen()) return;
        if (LP.StudioHub && LP.StudioHub.isPlacing && LP.StudioHub.isPlacing() && e.key === 'Escape') return;
        if (e.key === 'Escape') {
            if (LP.ui.hasOpenModal()) return;
            if (S.focus) { e.preventDefault(); exitFocus(); return; }
            if (S.sim) { e.preventDefault(); stopSimulation(); return; }
            if (S.dockOpen) { e.preventDefault(); closeDockPop(); return; }
            if (S.insOpen) { e.preventDefault(); closeInspector(); return; }
            if (S.mapFullscreen) { e.preventDefault(); setMapFullscreen(false, { fit: true }); return; }
            if (S.narrow && S.railForceOpen) { e.preventDefault(); S.railForceOpen = false; applyRailState(); return; }
            return;
        }
        if (LP.ui.hasOpenModal() || S.focus || isEditableTarget(e.target)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key >= '1' && e.key <= '4' && !e.shiftKey) {
            const idx = parseInt(e.key, 10) - 1;
            if (VIEW_KEYS[idx] && getProject()) { e.preventDefault(); setView(VIEW_KEYS[idx]); }
            return;
        }
        if (e.key === '?') { e.preventDefault(); openHelp(); return; }
        if ((e.key === 'F' || e.key === 'f') && e.shiftKey) {
            if (getProject()) { e.preventDefault(); startFocus(); }
            return;
        }
        if (e.key === 'f' && !e.shiftKey && S.canvas) {
            e.preventDefault(); fitCanvas();
        }
    }

    function render() {
        LP.Store.init();
        if (LP.Agenda && LP.Agenda.installHooks) {
            try { LP.Agenda.installHooks(); } catch (e) { console.error('[LP Shell] Agenda.installHooks', e); }
        }
        const root = ensureRoot();
        if (!root) return;
        if (!S.mounted) {
            S.root = root;
            if (!pref('n8nCleanV2', false)) {
                setPref('view', 'canvas');
                setPref('n8nCleanV2', true);
            }
            const savedView = pref('view', 'canvas');
            S.view = VIEW_KEYS.indexOf(savedView) >= 0 ? savedView : 'canvas';
            buildSkeleton(root);
            bindRail();
            bindTopbar();
            bindGlobalEvents();
            S.keyHandler = onGlobalKeydown;
            document.addEventListener('keydown', S.keyHandler);
            if (typeof ResizeObserver === 'function') {
                S.ro = new ResizeObserver(function () { updateDensity(); });
                S.ro.observe(root);
            }
            const rCfg = pref('remoteSync', null);
            if (rCfg && rCfg.enabled && rCfg.baseUrl) setupRemoteMirror(rCfg);
            S.mounted = true;
        }
        const activeId = LP.Store.getActiveId();
        const changedProj = !sameId(activeId, S.projectId);
        renderRail();
        updateTopbar();
        if (!S.viewMounted || changedProj) mountView();
        else { renderBanner(); refreshView(); }
        updateDensity();
    }

    function destroy() {
        stopSimulation(true);
        exitFocus(true);
        flushSaves();
        unmountView();
        clearList(S.offGlobal);
        if (S.flagRaf) { cancelAnimationFrame(S.flagRaf); S.flagRaf = 0; }
        if (S.keyHandler) { document.removeEventListener('keydown', S.keyHandler); S.keyHandler = null; }
        if (S.ro) { try { S.ro.disconnect(); } catch (e) { /* ignore */ } S.ro = null; }
        if (S.remoteOff) { try { S.remoteOff(); } catch (e) { /* ignore */ } S.remoteOff = null; }
        if (S.root) S.root.innerHTML = '';
        S.mounted = false;
        S.ui = {};
        S.root = null;
        S.projectId = null;
        S.visible = false;
    }

    LP.Shell = {
        render: render,
        openNewProject: openNewProject,
        setView: setView,
        selectProject: selectProject,
        openTemplates: openTemplates,
        openImportExport: openImportExport,
        startFocus: startFocus,
        startSimulation: startSimulation,
        destroy: destroy
    };

    window.renderProjects = function () { LP.Shell.render(); };
    window.openNewProjectModal = function () { LP.Shell.openNewProject(); };
})();
