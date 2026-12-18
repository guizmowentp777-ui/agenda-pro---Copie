/* ==========================================================================
   LP CANVAS — Projets de Vie & Workflows (My Reality)
   Canvas de workflow « à la n8n » : DOM + SVG, pan / zoom, nœuds, ports,
   câbles de Bézier, sélection, minimap, historique, états effectifs (Engine).

   API : LP.Canvas.create(container, { projectId, readOnly, controls })
         → { load, refresh, destroy, select, getSelection, clearSelection,
             selectAll, zoomTo, zoomIn, zoomOut, getZoom, fit, center, panTo,
             resetView, addNodeAtCenter, addNodeAt, duplicateSelection,
             deleteSelection, autoLayout, alignSelection, toggleMinimap,
             toggleGrid, toggleSnap, setMode, focusNode, highlightNode,
             setExecutionState, clearExecutionState, undo, redo, on, el }
   Évènements locaux : 'select' 'open' 'contextmenu' 'viewport' 'connect' 'change'
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    const U = LP.util;
    const SVG_NS = 'http://www.w3.org/2000/svg';

    const ZMIN = 0.25;
    const ZMAX = 2;
    const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.8, 1, 1.25, 1.5, 1.75, 2];
    const DRAG_PX = 3;
    const MM_W = 188;
    const MM_H = 124;
    const EDGE_GAP_END = 8;
    const AUTOPAN_ZONE = 46;
    const AUTOPAN_MAX = 16;
    const STATUS_SHORT = {
        pending: 'En attente', active: 'Actif', blocked: 'Bloqué', done: 'Terminé', scheduled: 'Planifié', skipped: 'Ignoré'
    };
    const SEVERITY = {
        low: { label: 'Faible', cls: 'sev-low' },
        medium: { label: 'Modérée', cls: 'sev-medium' },
        high: { label: 'Élevée', cls: 'sev-high' },
        critical: { label: 'Critique', cls: 'sev-critical' }
    };
    const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
    const EXTRA_ICONS = {
        magnet: '<path d="M5 3h4v8a3 3 0 0 0 6 0V3h4v8a7 7 0 0 1-14 0z"/><path d="M5 7h4M15 7h4"/>',
        'align-left': '<path d="M4 4v16"/><rect x="7" y="6" width="12" height="4" rx="1"/><rect x="7" y="14" width="8" height="4" rx="1"/>',
        'align-right': '<path d="M20 4v16"/><rect x="5" y="6" width="12" height="4" rx="1"/><rect x="9" y="14" width="8" height="4" rx="1"/>',
        'align-top': '<path d="M4 4h16"/><rect x="6" y="7" width="4" height="12" rx="1"/><rect x="14" y="7" width="4" height="8" rx="1"/>',
        'align-bottom': '<path d="M4 20h16"/><rect x="6" y="5" width="4" height="12" rx="1"/><rect x="14" y="9" width="4" height="8" rx="1"/>',
        'align-hcenter': '<path d="M12 3v18"/><rect x="5" y="6" width="14" height="4" rx="1"/><rect x="8" y="14" width="8" height="4" rx="1"/>',
        'align-vcenter': '<path d="M3 12h18"/><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="8" width="4" height="8" rx="1"/>',
        'distribute-h': '<path d="M4 4v16M20 4v16"/><rect x="9.5" y="7" width="5" height="10" rx="1"/>',
        'distribute-v': '<path d="M4 4h16M4 20h16"/><rect x="7" y="9.5" width="10" height="5" rx="1"/>'
    };

    /* Presse-papiers interne (partagé entre canvas) */
    let clipboard = null;
    let pasteCount = 0;
    let instanceSeq = 0;

    /* ----------------------------------------------------------------------
       HELPERS DE MODULE (purs)
       ---------------------------------------------------------------------- */
    function ic(name, size, cls) {
        if (!LP.ICONS[name] && EXTRA_ICONS[name]) {
            return '<svg class="lp-icon' + (cls ? ' ' + cls : '') + '" width="' + (size || 16) + '" height="' + (size || 16) +
                '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                EXTRA_ICONS[name] + '</svg>';
        }
        return LP.icon(name, { size: size || 16, cls: cls });
    }
    function typeMeta(t) { return LP.NODE_TYPES[t] || LP.NODE_TYPES.action; }
    function svgEl(tag, attrs) {
        const n = document.createElementNS(SVG_NS, tag);
        if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
        return n;
    }
    function toast(msg, opts) {
        if (LP.ui && LP.ui.toast) return LP.ui.toast(msg, opts);
        return null;
    }
    function fmtNum(v) {
        const n = Number(v);
        if (!isFinite(n)) return '0';
        try { return n.toLocaleString('fr-FR', { maximumFractionDigits: 1 }); } catch (e) { return String(Math.round(n * 10) / 10); }
    }
    function ratio(a, b) {
        a = Number(a); b = Number(b);
        if (!(b > 0) || !isFinite(a)) return 0;
        return U.clamp(a / b, 0, 1);
    }
    function barHTML(r, cls) {
        return '<span class="lp-node-bar' + (cls ? ' ' + cls : '') + '"><i style="width:' + (r * 100).toFixed(1) + '%"></i></span>';
    }
    function chipHTML(kind, icon, text, tip) {
        return '<span class="lp-node-chip lp-node-chip-' + kind + '"' + (tip ? ' data-lp-tip="' + U.esc(tip) + '"' : '') + '>' +
            ic(icon, 11) + '<span>' + U.esc(text) + '</span></span>';
    }
    function sameSet(a, b) {
        if (a.size !== b.size) return false;
        let ok = true;
        a.forEach(function (v) { if (!b.has(v)) ok = false; });
        return ok;
    }
    function isLocked(st, eff) {
        return !!st && st.unlocked === false && eff !== 'done' && eff !== 'skipped' && eff !== 'blocked';
    }
    function prefersReducedMotion() {
        try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }
    function cadenceText(c) {
        if (!c) return 'Cadence libre';
        const t = Math.max(1, Number(c.timesPerPeriod) || 1);
        switch (c.kind) {
            case 'daily': return t > 1 ? t + '× par jour' : 'Chaque jour';
            case 'weekly': {
                const days = (c.daysOfWeek || []).map(function (d) { return WEEKDAYS[(Number(d) || 1) - 1]; }).filter(Boolean);
                if (t === 1 && days.length > 0 && days.length < 7) return days.join(' · ');
                return t > 1 ? t + '× par semaine' : 'Chaque semaine';
            }
            case 'monthly': return t > 1 ? t + '× par mois' : 'Chaque mois';
            default: return 'Cadence libre';
        }
    }
    function nextSlotOf(node, st) {
        if (st && st.nextSlot && st.nextSlot.date) return st.nextSlot;
        const today = U.todayISO();
        let best = null;
        ((node.schedule && node.schedule.slots) || []).forEach(function (s) {
            if (!s || !s.date || s.state === 'done' || s.state === 'missed' || s.date < today) return;
            const key = s.date + ' ' + (s.start || '');
            if (!best || key < best.key) best = { key: key, date: s.date, start: s.start || '' };
        });
        return best;
    }
    /* États de repli quand LP.Engine est absent : statut stocké + déblocage par prédécesseurs. */
    function fallbackAnalysis(project) {
        const G = LP.Graph;
        const map = {};
        project.graph.nodes.forEach(function (n) {
            const preds = G.incoming(project, n.id).map(function (e) { return G.node(project, e.from); }).filter(Boolean);
            const open = preds.filter(function (p) { return p.status !== 'done'; });
            map[n.id] = {
                stored: n.status, effective: n.status, unlocked: open.length === 0,
                blockedBy: open.map(function (p) { return p.id; }), reason: '', nextSlot: null, overdue: false
            };
        });
        return { nodeStates: map, nextBest: null };
    }

    /* ----------------------------------------------------------------------
       PIED DE CARTE SPÉCIFIQUE À CHAQUE TYPE
       ---------------------------------------------------------------------- */
    function footHTML(n) {
        const d = n.data || {};
        switch (n.type) {
            case 'objective': {
                const cur = Number(d.kpiCurrent) || 0, tgt = Number(d.kpiTarget) || 0;
                const unit = d.kpiUnit ? (d.kpiUnit === '%' ? ' %' : ' ' + d.kpiUnit) : '';
                const r = tgt > 0 ? ratio(cur, tgt) : 0;
                let h = '<div class="lp-node-foot lp-node-foot-kpi">';
                if (d.vision || n.note) {
                    h += '<span class="lp-node-note">' + U.esc(U.truncate(d.vision || n.note, 110)) + '</span>';
                }
                if (tgt > 0) {
                    h += '<div class="lp-node-row">' +
                        '<span class="lp-node-kpi-label">' + U.esc(U.truncate(d.kpiLabel || 'Cible', 26)) + '</span>' +
                        '<span class="lp-node-kpi-val"><b>' + fmtNum(cur) + '</b> / ' + fmtNum(tgt) + U.esc(unit) + '</span></div>' +
                        barHTML(r, r >= 1 ? 'is-full' : '');
                }
                return h + '</div>';
            }
            case 'constraint': {
                const pills = [];
                if (d.category) pills.push('<span class="lp-node-ctx-pill">' + ic('lock', 10) + '<span>' + U.esc(U.truncate(d.category, 26)) + '</span></span>');
                if (d.limitValue) pills.push('<span class="lp-node-ctx-pill is-warn">' + U.esc(U.truncate(d.limitValue, 28)) + '</span>');
                let h = '<div class="lp-node-foot">';
                if (pills.length) h += '<div class="lp-node-ctx-pills">' + pills.join('') + '</div>';
                if (n.note) h += '<span class="lp-node-note">' + U.esc(U.truncate(n.note, 115)) + '</span>';
                return (pills.length || n.note) ? (h + '</div>') : '';
            }
            case 'resource': {
                const pills = [];
                if (d.category) pills.push('<span class="lp-node-ctx-pill is-cyan">' + ic('wallet', 10) + '<span>' + U.esc(U.truncate(d.category, 26)) + '</span></span>');
                if (d.budget) pills.push('<span class="lp-node-ctx-pill">' + U.esc(U.truncate(d.budget, 24)) + '</span>');
                let h = '<div class="lp-node-foot">';
                if (pills.length) h += '<div class="lp-node-ctx-pills">' + pills.join('') + '</div>';
                if (n.note) h += '<span class="lp-node-note">' + U.esc(U.truncate(n.note, 115)) + '</span>';
                return (pills.length || n.note) ? (h + '</div>') : '';
            }
            case 'strategy': {
                let h = '<div class="lp-node-foot">';
                if (d.lever) h += '<div class="lp-node-ctx-pills"><span class="lp-node-ctx-pill is-indigo">' + ic('compass', 10) + '<span>' + U.esc(U.truncate(d.lever, 32)) + '</span></span></div>';
                if (n.note) h += '<span class="lp-node-note">' + U.esc(U.truncate(n.note, 115)) + '</span>';
                if (d.planB) h += '<span class="lp-node-note" style="color:#93c5fd">Plan B : ' + U.esc(U.truncate(d.planB, 90)) + '</span>';
                return (d.lever || n.note || d.planB) ? (h + '</div>') : '';
            }
            case 'note': {
                let h = '<div class="lp-node-foot">';
                if (d.tag) h += '<div class="lp-node-ctx-pills"><span class="lp-node-ctx-pill">' + ic('lightbulb', 10) + '<span>' + U.esc(U.truncate(d.tag, 24)) + '</span></span></div>';
                if (n.note) h += '<span class="lp-node-note">' + U.esc(U.truncate(n.note, 160)) + '</span>';
                return (d.tag || n.note) ? (h + '</div>') : '';
            }
            case 'action': {
                if (n.note) return '<div class="lp-node-foot"><span class="lp-node-note">' + U.esc(U.truncate(n.note, 110)) + '</span></div>';
                return '';
            }
            case 'gate': {
                const q = d.question ? U.truncate(d.question, 110) : 'Question à définir';
                return '<div class="lp-node-foot lp-node-foot-gate"><span class="lp-node-question' + (d.question ? '' : ' is-empty') + '">' + U.esc(q) + '</span></div>';
            }
            case 'loop': {
                const target = Number(d.targetCount) || 0, count = Number(d.doneCount) || 0, streak = Number(d.streak) || 0;
                let h = '<div class="lp-node-foot lp-node-foot-loop"><div class="lp-node-row">' +
                    '<span class="lp-node-cad">' + ic('repeat', 11) + '<span>' + U.esc(cadenceText(d.cadence)) + '</span></span>' +
                    '<span class="lp-node-count" data-lp-tip="' + (target > 0 ? 'Occurrences réalisées / objectif' : 'Occurrences réalisées (boucle continue)') + '"><b>' + count + '</b>' + (target > 0 ? '/' + target : ' fait' + (count > 1 ? 's' : '')) + '</span>' +
                    (streak > 0 ? '<span class="lp-node-streak" data-lp-tip="Série en cours">' + ic('flame', 11) + '<b>' + streak + '</b></span>' : '') +
                    '</div>';
                if (target > 0) h += barHTML(ratio(count, target), count >= target ? 'is-full' : '');
                return h + '</div>';
            }
            case 'blocker': {
                const sev = SEVERITY[d.severity] || SEVERITY.medium;
                const friction = d.friction ? U.truncate(d.friction, 84) : 'Friction à décrire';
                return '<div class="lp-node-foot lp-node-foot-risk"><div class="lp-node-row">' +
                    '<span class="lp-node-sev ' + sev.cls + '">' + ic('alert', 11) + '<span>Gravité ' + sev.label.toLowerCase() + '</span></span>' +
                    '<span class="lp-node-risk ' + (d.resolved ? 'is-resolved' : 'is-open') + '">' + ic(d.resolved ? 'check' : 'shield-alert', 11) + '<span>' + (d.resolved ? 'Levé' : 'Actif') + '</span></span>' +
                    '</div><span class="lp-node-friction' + (d.friction ? '' : ' is-empty') + '">' + U.esc(friction) + '</span></div>';
            }
            case 'outcome': {
                const cur = Number(d.kpiCurrent) || 0, tgt = Number(d.kpiTarget) || 0;
                const unit = d.kpiUnit ? (d.kpiUnit === '%' ? ' %' : ' ' + d.kpiUnit) : '';
                const r = ratio(cur, tgt);
                return '<div class="lp-node-foot lp-node-foot-kpi"><div class="lp-node-row">' +
                    '<span class="lp-node-kpi-label">' + U.esc(U.truncate(d.kpiLabel || 'Indicateur', 26)) + '</span>' +
                    '<span class="lp-node-kpi-val"><b>' + fmtNum(cur) + '</b> / ' + fmtNum(tgt) + U.esc(unit) + '</span></div>' +
                    barHTML(r, r >= 1 ? 'is-full' : '') + '</div>';
            }
            case 'trigger': {
                const label = d.milestoneLabel || (d.kind === 'start' ? 'Lancement' : 'Jalon');
                const date = U.isISO(d.targetDate) ? d.targetDate : '';
                return '<div class="lp-node-foot lp-node-foot-ms"><span class="lp-node-ms">' + ic('flag', 11) + '<span>' + U.esc(U.truncate(label, 30)) + '</span></span>' +
                    (date ? '<span class="lp-node-ms-date" data-lp-tip="' + U.esc(U.formatDateFR(date)) + '">' + U.esc(U.formatRelativeFR(date)) + '</span>' : '') + '</div>';
            }
            default: return '';
        }
    }

    /* Contenu HTML interne d'une carte (hors élément racine). Tout texte est échappé. */
    const PORT_TIPS = {
        top: 'Haut — glisser pour relier',
        right: 'Droite — glisser pour relier',
        bottom: 'Bas — glisser pour relier',
        left: 'Gauche — glisser pour relier',
        yes: 'Sortie « Oui » — glisser pour relier',
        no: 'Sortie « Non » — glisser pour relier'
    };

    function buildNodeHTML(n, st, ctx) {
        const meta = typeMeta(n.type);
        const eff = st.effective || n.status || 'pending';
        const sm = LP.STATUS_META[eff] || LP.STATUS_META.pending;
        const done = eff === 'done', skipped = eff === 'skipped';
        const locked = isLocked(st, eff);
        const isNext = ctx.nextBestId === n.id && !done && !skipped;
        const title = n.title || 'Sans titre';
        let h = '';

        /* Ports omnidirectionnels sur les 4 côtés de la carte */
        const ports = LP.Graph.nodePorts(n);
        ports.forEach(function (port) {
            const used = ctx.used.has(n.id + ':' + port);
            const tip = PORT_TIPS[port] || 'Glisser pour relier';
            const posStyle = (port === 'yes' || port === 'no')
                ? ' style="top:' + ((LP.Graph.PORT_RATIO[port] || 0.5) * 100) + '%"'
                : '';
            h += '<span class="lp-node-port lp-node-port-' + port + (used ? ' has-edge' : '') + '" data-port="' + port + '"' + posStyle +
                (ctx.readOnly ? '' : ' data-lp-tip="' + tip + '" data-lp-tip-pos="' + (port === 'bottom' ? 'bottom' : 'top') + '"') + ' aria-hidden="true"></span>';
        });
        /* Bouton « + » rapide à droite sur les ports de sortie principaux libres */
        if (!ctx.readOnly) {
            const plusPorts = n.type === 'gate' ? ['yes', 'no'] : ['right'];
            plusPorts.forEach(function (port) {
                if (ctx.usedOut && ctx.usedOut.has(n.id + ':' + port)) return;
                const top = (LP.Graph.PORT_RATIO[port] !== undefined ? LP.Graph.PORT_RATIO[port] : 0.5) * 100;
                h += '<button type="button" class="lp-node-plus lp-node-plus-' + port + '" data-port="' + port + '" tabindex="-1" style="top:' + top + '%" aria-label="Ajouter une carte à la suite de « ' + U.esc(title) + ' »"><span>' + ic('plus', 12) + '</span></button>';
            });
        }
        if (n.type === 'gate') {
            const dec = n.data && n.data.decision;
            const yl = (n.data && n.data.yesLabel) || '', nl = (n.data && n.data.noLabel) || '';
            h += '<span class="lp-node-portlabel lp-node-portlabel-yes' + (dec === 'yes' ? ' is-chosen' : dec === 'no' ? ' is-faded' : '') + '" style="top:' + (LP.Graph.PORT_RATIO.yes * 100) + '%"' + (yl ? ' data-lp-tip="' + U.esc(yl) + '" data-lp-tip-pos="top"' : '') + '>Oui</span>';
            h += '<span class="lp-node-portlabel lp-node-portlabel-no' + (dec === 'no' ? ' is-chosen' : dec === 'yes' ? ' is-faded' : '') + '" style="top:' + (LP.Graph.PORT_RATIO.no * 100) + '%"' + (nl ? ' data-lp-tip="' + U.esc(nl) + '" data-lp-tip-pos="top"' : '') + '>Non</span>';
        }

        /* En-tête */
        const typeLabel = (n.type === 'crm' && n.data && n.data.subTag)
            ? n.data.subTag
            : (n.type === 'custom' && n.data && n.data.badge)
                ? n.data.badge
                : meta.short;
        const statusBtn = (!ctx.readOnly && n.type !== 'gate')
            ? '<button type="button" class="lp-node-status lp-node-status-btn is-' + eff + '" data-card-act="toggle-done" data-lp-tip="' + (done ? 'Rouvrir cette carte' : 'Marquer comme terminée') + '">' + ic(done ? 'check-circle' : sm.icon, 11) + '<span>' + (STATUS_SHORT[eff] || sm.label) + '</span></button>'
            : '<span class="lp-node-status is-' + eff + '">' + ic(sm.icon, 11) + '<span>' + (STATUS_SHORT[eff] || sm.label) + '</span></span>';

        h += '<div class="lp-node-head">' +
            '<span class="lp-node-ico">' + ic(meta.icon, 15) + '</span>' +
            '<span class="lp-node-type">' + U.esc(typeLabel) + '</span>' +
            (isNext ? '<span class="lp-node-next" data-lp-tip="Prochain meilleur nœud">' + ic('sparkles', 12) + '</span>' : '') +
            (locked ? '<span class="lp-node-lock" data-lp-tip="' + U.esc(st.reason || 'Verrouillé : en attente des étapes précédentes') + '">' + ic('lock', 12) + '</span>' : '') +
            statusBtn +
            '</div>';

        /* Corps */
        h += '<div class="lp-node-body"><div class="lp-node-title" title="' + U.esc(title) + '">' + U.esc(title) + '</div>';
        const quickSizesHtml = (!ctx.readOnly && LP.StudioHub && LP.StudioHub.renderQuickSizeButtonsHtml)
            ? LP.StudioHub.renderQuickSizeButtonsHtml()
            : '';

        if (n.data && n.data.isProgressColumns && LP.MiroStudio && LP.MiroStudio.renderProgressColumnsNodeHtml) {
            h = h.replace('<div class="lp-node-title" title="' + U.esc(title) + '">' + U.esc(title) + '</div>', '');
            h += LP.MiroStudio.renderProgressColumnsNodeHtml(n, ctx.readOnly) + '</div>';
            if (!ctx.readOnly) {
                h += '<div class="lp-nc-bar">' +
                    '<button type="button" class="lp-nc-act is-accent" data-card-act="add-child" data-lp-tip="Relier un bloc à la suite">' + ic('branch', 11) + '<span>Suite</span></button>' +
                    quickSizesHtml +
                    '<span class="lp-nc-bar-sp"></span>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="dup-card" data-lp-tip="Dupliquer ce bloc">' + ic('copy', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="del-card" data-lp-tip="Supprimer ce bloc">' + ic('trash', 12) + '</button>' +
                '</div>';
                ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (dir) {
                    h += '<span class="lp-node-rh lp-node-rh-' + dir + '" data-resize-dir="' + dir + '" aria-hidden="true"></span>';
                });
                h += '<span class="lp-node-dim-hud" aria-hidden="true"></span>';
            }
            return h;
        }

        if (n.data && n.data.isChevronProcess && LP.MiroStudio && LP.MiroStudio.renderChevronNodeHtml) {
            h = h.replace('<div class="lp-node-title" title="' + U.esc(title) + '">' + U.esc(title) + '</div>', '');
            h += LP.MiroStudio.renderChevronNodeHtml(n, ctx.readOnly) + '</div>';
            if (!ctx.readOnly) {
                ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (dir) {
                    h += '<span class="lp-node-rh lp-node-rh-' + dir + '" data-resize-dir="' + dir + '" aria-hidden="true"></span>';
                });
                h += '<span class="lp-node-dim-hud" aria-hidden="true"></span>';
            }
            return h;
        }

        if (n.data && n.data.isDiagramShape && LP.MiroStudio && LP.MiroStudio.renderShapeNodeHtml) {
            h = h.replace('<div class="lp-node-title" title="' + U.esc(title) + '">' + U.esc(title) + '</div>', '');
            h += LP.MiroStudio.renderShapeNodeHtml(n, ctx.readOnly) + '</div>';
            if (!ctx.readOnly) {
                ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (dir) {
                    h += '<span class="lp-node-rh lp-node-rh-' + dir + '" data-resize-dir="' + dir + '" aria-hidden="true"></span>';
                });
                h += '<span class="lp-node-dim-hud" aria-hidden="true"></span>';
            }
            return h;
        }

        if (n.data && n.data.isModularBrick && LP.MiroStudio && LP.MiroStudio.renderModularBrickNodeHtml) {
            h = h.replace('<div class="lp-node-title" title="' + U.esc(title) + '">' + U.esc(title) + '</div>', '');
            h += LP.MiroStudio.renderModularBrickNodeHtml(n, ctx.project, ctx.readOnly) + '</div>';
            if (!ctx.readOnly) {
                h += '<div class="lp-nc-bar">' +
                    '<button type="button" class="lp-nc-act is-accent" data-card-act="add-child" data-lp-tip="Relier un bloc à la suite">' + ic('branch', 11) + '<span>Suite</span></button>' +
                    quickSizesHtml +
                    '<span class="lp-nc-bar-sp"></span>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="push-todo" data-lp-tip="Envoyer dans la To-Do Liste">' + ic('check-square', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="schedule" data-lp-tip="Planifier dans l’Agenda">' + ic('calendar-plus', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="dup-card" data-lp-tip="Dupliquer ce bloc">' + ic('copy', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="del-card" data-lp-tip="Supprimer ce bloc">' + ic('trash', 12) + '</button>' +
                '</div>';
                ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (dir) {
                    h += '<span class="lp-node-rh lp-node-rh-' + dir + '" data-resize-dir="' + dir + '" aria-hidden="true"></span>';
                });
                h += '<span class="lp-node-dim-hud" aria-hidden="true"></span>';
            }
            return h;
        }

        if (n.type === 'custom' && LP.StudioHub && LP.StudioHub.renderCustomNodeBody) {
            h += LP.StudioHub.renderCustomNodeBody(n, ctx.readOnly);
            if (LP.MiroStudio && LP.MiroStudio.renderModularFieldsTrayHtml) {
                h += LP.MiroStudio.renderModularFieldsTrayHtml(n, ctx.project, ctx.readOnly, true);
            }
            h += '</div>';
            if (!ctx.readOnly) {
                h += '<div class="lp-nc-bar">' +
                    '<button type="button" class="lp-nc-act" data-sh-click="edit-custom-card" data-nid="' + U.esc(n.id) + '" data-lp-tip="Modifier ou ajouter des blocs dans cette carte sur-mesure">' + ic('sliders', 11) + '<span>Blocs</span></button>' +
                    '<button type="button" class="lp-nc-act is-accent" data-card-act="add-child" data-lp-tip="Relier une carte à la suite">' + ic('branch', 11) + '<span>Suite</span></button>' +
                    quickSizesHtml +
                    '<span class="lp-nc-bar-sp"></span>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="push-todo" data-lp-tip="Envoyer dans la To-Do Liste Générale">' + ic('check-square', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="schedule" data-lp-tip="Planifier dans l’Agenda">' + ic('calendar-plus', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="dup-card" data-lp-tip="Dupliquer ce bloc">' + ic('copy', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="del-card" data-lp-tip="Supprimer ce bloc">' + ic('trash', 12) + '</button>' +
                '</div>';
                ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (dir) {
                    h += '<span class="lp-node-rh lp-node-rh-' + dir + '" data-resize-dir="' + dir + '" aria-hidden="true"></span>';
                });
                h += '<span class="lp-node-dim-hud" aria-hidden="true"></span>';
            }
            return h;
        }

        if (n.type === 'note' && n.data && n.data.isNoteSheet && window.NotesProWorkspace && typeof window.NotesProWorkspace.renderWorkflowSheetBody === 'function') {
            h += window.NotesProWorkspace.renderWorkflowSheetBody(n);
            h += '</div>';
            if (!ctx.readOnly) {
                h += '<div class="lp-nc-bar lp-ns-bar">' +
                    '<button type="button" class="lp-nc-act is-accent" data-card-act="edit-source-note" data-lp-tip="Ouvrir et modifier cette feuille directement dans Notes">' + ic('edit', 11) + '<span>Modifier</span></button>' +
                    '<button type="button" class="lp-nc-act" data-card-act="add-child" data-lp-tip="Relier un bloc à la suite">' + ic('branch', 11) + '<span>Suite</span></button>' +
                    quickSizesHtml +
                    '<span class="lp-nc-bar-sp"></span>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="dup-card" data-lp-tip="Dupliquer ce bloc">' + ic('copy', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="del-card" data-lp-tip="Supprimer ce bloc">' + ic('trash', 12) + '</button>' +
                '</div>';
                ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (dir) {
                    h += '<span class="lp-node-rh lp-node-rh-' + dir + '" data-resize-dir="' + dir + '" aria-hidden="true"></span>';
                });
                h += '<span class="lp-node-dim-hud" aria-hidden="true"></span>';
            }
            return h;
        }

        if (n.type === 'crm' && LP.CRM && LP.CRM.renderNodeWidget) {
            const crmDesc = n.note || (window.CRMBlocksCatalog && n.data && n.data.crmType ? (window.CRMBlocksCatalog.getBlockDef(n.data.crmType).desc || '') : '');
            if (crmDesc) {
                h += '<div class="lp-crm-map-desc">' + U.esc(crmDesc) + '</div>';
            }
            h += LP.CRM.renderNodeWidget(n, ctx.readOnly);
            if (LP.MiroStudio && LP.MiroStudio.renderModularFieldsTrayHtml) {
                h += LP.MiroStudio.renderModularFieldsTrayHtml(n, ctx.project, ctx.readOnly, true);
            }
            h += '</div>';
            if (!ctx.readOnly) {
                h += '<div class="lp-nc-bar">' +
                    '<button type="button" class="lp-nc-act is-accent" data-card-act="add-child" data-lp-tip="Relier un bloc à la suite">' + ic('branch', 11) + '<span>Suite</span></button>' +
                    quickSizesHtml +
                    '<span class="lp-nc-bar-sp"></span>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="push-todo" data-lp-tip="Envoyer dans la To-Do Liste Générale">' + ic('check-square', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="schedule" data-lp-tip="Planifier dans l’Agenda">' + ic('calendar-plus', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="dup-card" data-lp-tip="Dupliquer ce bloc">' + ic('copy', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="del-card" data-lp-tip="Supprimer ce bloc">' + ic('trash', 12) + '</button>' +
                '</div>';
                ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (dir) {
                    h += '<span class="lp-node-rh lp-node-rh-' + dir + '" data-resize-dir="' + dir + '" aria-hidden="true"></span>';
                });
                h += '<span class="lp-node-dim-hud" aria-hidden="true"></span>';
            }
            return h;
        }

        const isFraming = (n.type === 'objective' || n.type === 'constraint' || n.type === 'resource' || n.type === 'strategy' || n.type === 'note');
        const chips = [];
        if (!isFraming && n.durationMin > 0) chips.push(chipHTML('dur', 'timer', U.formatDuration(n.durationMin), 'Durée estimée'));
        if (!isFraming && n.weight > 0) chips.push(chipHTML('wgt', 'gauge', n.weight + ' %', 'Poids dans l’avancement du projet'));
        if (n.priority && n.priority !== 'normal' && LP.PRIORITY_META[n.priority]) {
            const pm = LP.PRIORITY_META[n.priority];
            chips.push('<span class="lp-node-chip lp-node-chip-prio is-' + n.priority + '" data-lp-tip="Priorité ' + U.esc(pm.label.toLowerCase()) + '">' + ic('flag', 11) + '<span>' + U.esc(pm.label) + '</span></span>');
        }
        if (U.isISO(n.dueDate)) {
            const diff = U.diffDays(U.todayISO(), n.dueDate);
            const overdue = !done && !skipped && diff < 0;
            const soon = !done && !skipped && diff >= 0 && diff <= 2;
            chips.push('<span class="lp-node-chip lp-node-chip-due' + (overdue ? ' is-overdue' : soon ? ' is-soon' : '') + '" data-lp-tip="Échéance : ' + U.esc(U.formatDateFR(n.dueDate)) + '">' + ic('clock', 11) + '<span>' + U.esc(U.formatRelativeFR(n.dueDate)) + '</span></span>');
        }
        const slot = (done || skipped) ? null : nextSlotOf(n, st);
        if (slot) {
            chips.push('<span class="lp-node-chip lp-node-chip-slot" data-lp-tip="Prochain créneau à l’Agenda">' + ic('calendar', 11) + '<span>' + U.esc(U.formatRelativeFR(slot.date) + (slot.start ? ' · ' + slot.start : '')) + '</span></span>');
        }
        if (chips.length) h += '<div class="lp-node-meta">' + chips.join('') + '</div>';
        if (LP.StudioHub && LP.StudioHub.renderEnhancedNativeSection && !ctx.readOnly) {
            if (n.type === 'loop') h += footHTML(n);
            h += LP.StudioHub.renderEnhancedNativeSection(n, ctx.readOnly);
        } else {
            h += footHTML(n);
        }

        /* Sous-étapes / Liste interactive adaptée au type de bloc */
        const listCopy = {
            constraint: { head: 'Contraintes', btn: 'Règle', ph: 'Nouvelle contrainte… (Entrée)' },
            resource:   { head: 'Ressources', btn: 'Moyen', ph: 'Outil, budget, contact… (Entrée)' },
            strategy:   { head: 'Plan d’action', btn: 'Étape', ph: 'Étape du plan… (Entrée)' },
            note:       { head: 'Idées & Points', btn: 'Idée', ph: 'Nouvelle idée… (Entrée)' },
            objective:  { head: 'Critères clés', btn: 'Critère', ph: 'Critère de réussite… (Entrée)' }
        }[n.type] || { head: 'Étapes', btn: 'Étape', ph: 'Nouvelle étape… (Entrée)' };

        const cl = Array.isArray(n.checklist) ? n.checklist : [];
        const isAdding = !ctx.readOnly && ctx.addingStepId === n.id;
        if (cl.length || isAdding) {
            const clDone = cl.filter(function (c) { return c.done; }).length;
            h += '<div class="lp-nc-steps">';
            if (cl.length) {
                h += '<div class="lp-nc-steps-head"><span>' + listCopy.head + ' · ' + clDone + '/' + cl.length + '</span>' + barHTML(clDone / cl.length, clDone === cl.length ? 'is-full' : '') + '</div>';
                h += '<ul class="lp-nc-chk-list">';
                cl.slice(0, 5).forEach(function (item) {
                    h += '<li class="lp-nc-chk-row' + (item.done ? ' is-done' : '') + '">' +
                        '<button type="button" class="lp-nc-chk-box" data-card-act="toggle-check" data-cid="' + U.esc(item.id) + '" aria-label="Cocher">' + (item.done ? ic('check', 10) : '') + '</button>' +
                        '<span class="lp-nc-chk-txt" data-card-act="toggle-check" data-cid="' + U.esc(item.id) + '">' + U.esc(item.text) + '</span>' +
                        (ctx.readOnly ? '' : '<button type="button" class="lp-nc-chk-del" data-card-act="del-check" data-cid="' + U.esc(item.id) + '" aria-label="Supprimer">' + ic('x', 10) + '</button>') +
                    '</li>';
                });
                h += '</ul>';
                if (cl.length > 5) h += '<div class="lp-nc-more">+' + (cl.length - 5) + ' autre' + (cl.length - 5 > 1 ? 's' : '') + '</div>';
            }
            if (isAdding) {
                h += '<div class="lp-nc-addstep">' +
                    '<input type="text" class="lp-nc-inline-in" maxlength="160" placeholder="' + U.esc(listCopy.ph) + '" aria-label="Ajouter">' +
                    '<button type="button" class="lp-nc-inline-ok" data-card-act="commit-step" aria-label="Valider">' + ic('check', 12) + '</button>' +
                '</div>';
            }
            h += '</div>';
        }
        if (LP.MiroStudio && LP.MiroStudio.renderModularFieldsTrayHtml) {
            h += LP.MiroStudio.renderModularFieldsTrayHtml(n, ctx.project, ctx.readOnly, true);
        }
        h += '</div>';

        /* Barre d'actions rapides directement au pied de la carte */
        if (!ctx.readOnly) {
            if (n.type === 'objective') {
                h += '<div class="lp-nc-bar">' +
                    '<button type="button" class="lp-nc-act" data-card-act="spawn-constraint" data-lp-tip="Relier des contraintes à cet objectif">' + ic('lock', 11) + '<span>Contrainte</span></button>' +
                    '<button type="button" class="lp-nc-act" data-card-act="spawn-resource" data-lp-tip="Relier des ressources à cet objectif">' + ic('wallet', 11) + '<span>Ressource</span></button>' +
                    '<button type="button" class="lp-nc-act is-accent" data-card-act="add-child" data-lp-tip="Ajouter une stratégie ou action en dessous">' + ic('plus', 11) + '<span>Suite</span></button>' +
                    quickSizesHtml +
                    '<span class="lp-nc-bar-sp"></span>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="dup-card" data-lp-tip="Dupliquer ce bloc">' + ic('copy', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="del-card" data-lp-tip="Supprimer ce bloc">' + ic('trash', 12) + '</button>' +
                '</div>';
            } else {
                let extra = '';
                if (n.type === 'gate' && !done) {
                    extra = '<button type="button" class="lp-nc-act is-yes" data-card-act="decide-yes" data-lp-tip="Valider la branche Oui">Oui</button>' +
                            '<button type="button" class="lp-nc-act is-no" data-card-act="decide-no" data-lp-tip="Valider la branche Non">Non</button>';
                } else if (n.type === 'loop') {
                    extra = '<button type="button" class="lp-nc-act is-ok" data-card-act="tick-loop" data-lp-tip="Enregistrer +1 répétition">' + ic('plus', 11) + '<span>1 fait</span></button>';
                } else if (n.type === 'strategy' && cl.length) {
                    extra = '<button type="button" class="lp-nc-act is-accent" data-card-act="spawn-plan" data-lp-tip="Transformer les étapes du plan en blocs Action liés">' + ic('bolt', 11) + '<span>Blocs</span></button>';
                }
                const showTodo = (n.type === 'action' || n.type === 'blocker' || n.type === 'trigger');
                const showSched = (n.type === 'action' || n.type === 'loop' || n.type === 'trigger' || n.type === 'outcome');
                h += '<div class="lp-nc-bar">' +
                    '<button type="button" class="lp-nc-act" data-card-act="add-step" data-lp-tip="Ajouter un élément dans cette carte">' + ic('plus', 11) + '<span>' + listCopy.btn + '</span></button>' +
                    '<button type="button" class="lp-nc-act is-accent" data-card-act="add-child" data-lp-tip="Ajouter un bloc lié à la suite">' + ic('branch', 11) + '<span>Suite</span></button>' +
                    extra +
                    quickSizesHtml +
                    '<span class="lp-nc-bar-sp"></span>' +
                    (showTodo ? '<button type="button" class="lp-nc-act is-ico" data-card-act="push-todo" data-lp-tip="Envoyer dans la To-Do Liste Générale">' + ic('check-square', 12) + '</button>' : '') +
                    (showSched ? '<button type="button" class="lp-nc-act is-ico" data-card-act="schedule" data-lp-tip="Planifier dans l’Agenda">' + ic('calendar-plus', 12) + '</button>' : '') +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="dup-card" data-lp-tip="Dupliquer ce bloc">' + ic('copy', 12) + '</button>' +
                    '<button type="button" class="lp-nc-act is-ico" data-card-act="del-card" data-lp-tip="Supprimer ce bloc">' + ic('trash', 12) + '</button>' +
                '</div>';
            }
            ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (dir) {
                h += '<span class="lp-node-rh lp-node-rh-' + dir + '" data-resize-dir="' + dir + '" aria-hidden="true"></span>';
            });
            h += '<span class="lp-node-dim-hud" aria-hidden="true"></span>';
        }
        return h;
    }

    function nodeAria(n, st) {
        const meta = typeMeta(n.type);
        const eff = st.effective || n.status || 'pending';
        return meta.label + ' : ' + (n.title || 'Sans titre') + '. Statut : ' + (STATUS_SHORT[eff] || eff).toLowerCase() +
            (isLocked(st, eff) ? ', verrouillé' : '') + '.';
    }

    /* Géométrie de liaison multi-styles : Courbe (Bézier), Coudée (Orthogonale), Droite */
    function bezier(s, t, endGap, style) {
        const gap = endGap || 0;
        const sd = s.dir || { x: 1, y: 0 };
        let td = t.dir;
        if (!td) {
            const vx = s.x - t.x, vy = s.y - t.y;
            const len = Math.hypot(vx, vy) || 1;
            td = { x: vx / len, y: vy / len };
        }
        const ex = t.x + td.x * gap;
        const ey = t.y + td.y * gap;

        if (style === 'straight') {
            return {
                d: 'M' + s.x.toFixed(1) + ',' + s.y.toFixed(1) + ' L' + ex.toFixed(1) + ',' + ey.toFixed(1),
                mx: (s.x + ex) / 2,
                my: (s.y + ey) / 2
            };
        }

        if (style === 'ortho') {
            const horiz = Math.abs(sd.x) >= Math.abs(sd.y);
            if (horiz) {
                const midX = (s.x + ex) / 2;
                return {
                    d: 'M' + s.x.toFixed(1) + ',' + s.y.toFixed(1) + ' L' + midX.toFixed(1) + ',' + s.y.toFixed(1) +
                       ' L' + midX.toFixed(1) + ',' + ey.toFixed(1) + ' L' + ex.toFixed(1) + ',' + ey.toFixed(1),
                    mx: midX,
                    my: (s.y + ey) / 2
                };
            }
            const midY = (s.y + ey) / 2;
            return {
                d: 'M' + s.x.toFixed(1) + ',' + s.y.toFixed(1) + ' L' + s.x.toFixed(1) + ',' + midY.toFixed(1) +
                   ' L' + ex.toFixed(1) + ',' + midY.toFixed(1) + ' L' + ex.toFixed(1) + ',' + ey.toFixed(1),
                mx: (s.x + ex) / 2,
                my: midY
            };
        }

        const dist = Math.hypot(ex - s.x, ey - s.y);
        const off = Math.max(44, Math.min(dist * 0.48, 220));
        const c1x = s.x + sd.x * off;
        const c1y = s.y + sd.y * off;
        const c2x = ex + td.x * off;
        const c2y = ey + td.y * off;
        return {
            d: 'M' + s.x.toFixed(1) + ',' + s.y.toFixed(1) + ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' +
                c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1),
            mx: 0.125 * s.x + 0.375 * c1x + 0.375 * c2x + 0.125 * ex,
            my: 0.125 * s.y + 0.375 * c1y + 0.375 * c2y + 0.125 * ey
        };
    }

    const Canvas = LP.Canvas = {};
    Canvas.create = create;
    Canvas.version = '1.0.0';

    /* ======================================================================
       FABRIQUE
       ====================================================================== */
    function create(container, opts) {
        opts = opts || {};
        if (!container) throw new Error('LP.Canvas.create : conteneur requis');
        const uid = ++instanceSeq;
        const readOnly = !!opts.readOnly;
        const withControls = opts.controls !== false;
        const reduceMotion = prefersReducedMotion();
        const G = LP.Graph;
        const NODE_W = LP.NODE_W || 252;

        /* ---------------- état ---------------- */
        let projectId = null;
        let vp = { x: 60, y: 60, zoom: 1 };
        let analysis = null;
        let analysisDirty = true;
        let nextBestId = null;
        const heights = {};
        const nodeEls = new Map();
        const edgeEls = new Map();
        let selection = new Set();
        let previewSel = null;
        let selEdge = null;
        let exec = {};
        let mode = 'select';
        let spaceDown = false;
        let showGrid = true;
        let snapOn = false;
        let showMini = false;
        let renaming = null;
        let addingStepId = null;
        let gesture = null;
        let ownMove = false;
        let destroyed = false;
        let anim = null;
        let movingTimer = 0;
        let rafId = 0;
        let gestureRaf = 0;
        let lastSw = -1;
        let lastGridKey = '';
        let tmpPath = null;
        let addMenu = null;
        let mmMap = null;
        let msDrawerCtrl = null;
        const uiSyncCbs = [];
        const destroyCbs = [];
        const customMarkers = new Set();
        const dirty = { nodes: false, edges: false, mini: false, vp: false, controls: false };
        const sizedQueue = [];
        const handlers = {};
        const cleanups = [];
        const flashTimers = new Map();
        const markerIds = { def: 'lpcv' + uid + '-arrow-def', yes: 'lpcv' + uid + '-arrow-yes', no: 'lpcv' + uid + '-arrow-no', sel: 'lpcv' + uid + '-arrow-sel' };

        /* ---------------- DOM ---------------- */
        const root = U.el('div', { class: 'lp-cv' + (readOnly ? ' is-readonly' : ''), tabindex: '0', role: 'region', 'aria-label': 'Canvas du workflow' });
        if (readOnly) root.setAttribute('aria-readonly', 'true');
        const gridEl = U.el('div', { class: 'lp-cv-grid', 'aria-hidden': 'true' });
        const world = U.el('div', { class: 'lp-cv-world' });
        const edgesSvg = svgEl('svg', { class: 'lp-cv-edges', 'aria-hidden': 'true', focusable: 'false' });
        const defs = svgEl('defs');
        [['def', '#9aa6ba'], ['yes', '#34d399'], ['no', '#fb923c'], ['sel', '#38bdf8']].forEach(function (m) {
            const mk = svgEl('marker', { id: markerIds[m[0]], viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '9', markerHeight: '9', markerUnits: 'userSpaceOnUse', orient: 'auto' });
            mk.appendChild(svgEl('path', { d: 'M1,1.2 L9,5 L1,8.8 L3.2,5 z', fill: m[1] }));
            defs.appendChild(mk);
            const mkRev = svgEl('marker', { id: markerIds[m[0]] + '-rev', viewBox: '0 0 10 10', refX: '1', refY: '5', markerWidth: '9', markerHeight: '9', markerUnits: 'userSpaceOnUse', orient: 'auto' });
            mkRev.appendChild(svgEl('path', { d: 'M9,1.2 L1,5 L9,8.8 L6.8,5 z', fill: m[1] }));
            defs.appendChild(mkRev);
        });
        function ensureColorMarker(hex, rev) {
            const safe = String(hex || '#94a3b8').replace(/[^a-zA-Z0-9]/g, '');
            const id = 'lpcv' + uid + '-cm-' + safe + (rev ? '-r' : '');
            if (!customMarkers.has(id)) {
                customMarkers.add(id);
                const mk = svgEl('marker', { id: id, viewBox: '0 0 10 10', refX: rev ? '1' : '9', refY: '5', markerWidth: '9', markerHeight: '9', markerUnits: 'userSpaceOnUse', orient: 'auto' });
                mk.appendChild(svgEl('path', { d: rev ? 'M9,1.2 L1,5 L9,8.8 L6.8,5 z' : 'M1,1.2 L9,5 L1,8.8 L3.2,5 z', fill: hex }));
                defs.appendChild(mk);
            }
            return id;
        }
        edgesSvg.appendChild(defs);
        const edgesG = svgEl('g', { class: 'lp-cv-edges-g' });
        edgesSvg.appendChild(edgesG);
        const zonesLayer = U.el('div', { class: 'lp-cv-zones' });
        const nodesLayer = U.el('div', { class: 'lp-cv-nodes' });
        const chipsLayer = U.el('div', { class: 'lp-cv-chips' });
        const guidesLayer = U.el('div', { class: 'lp-ms-guides', 'aria-hidden': 'true' });
        const guideVEl = U.el('div', { class: 'lp-ms-guide-v' });
        const guideHEl = U.el('div', { class: 'lp-ms-guide-h' });
        guidesLayer.appendChild(guideVEl);
        guidesLayer.appendChild(guideHEl);
        world.appendChild(zonesLayer);
        world.appendChild(edgesSvg);
        world.appendChild(nodesLayer);
        world.appendChild(chipsLayer);
        world.appendChild(guidesLayer);
        const marqueeEl = U.el('div', { class: 'lp-cv-marquee', 'aria-hidden': 'true' });
        marqueeEl.style.display = 'none';
        const emptyEl = U.el('div', { class: 'lp-cv-empty' });
        emptyEl.innerHTML = '<div class="lp-cv-empty-card lp-cv-ui">' +
            '<span class="lp-cv-empty-ico">' + ic('branch', 26) + '</span>' +
            '<h4>Ajoutez votre première carte</h4>' +
            '<p>Choisissez une carte pour préciser votre objectif ou votre première action. Vous pouvez aussi composer une carte avec vos propres champs.</p>' +
            (readOnly ? '' :
                '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:4px;">' +
                    '<button type="button" class="lp-btn lp-btn-primary" data-act="open-studio-catalog">' + ic('plus', 15) + '<span>Choisir une carte</span></button>' +
                    '<button type="button" class="lp-btn" data-act="open-studio-builder">' + ic('sparkles', 15) + '<span>Créer ma carte</span></button>' +
                    '<button type="button" class="lp-btn" data-act="open-studio-templates">' + ic('layers', 15) + '<span>Diagrammes</span></button>' +
                '</div>') +
            '<span class="lp-cv-empty-hint">Pour relier deux cartes, faites glisser un point du bord de l’une vers l’autre.</span>' +
            '</div>';
        emptyEl.style.display = 'none';
        root.appendChild(gridEl);
        root.appendChild(world);
        root.appendChild(marqueeEl);
        root.appendChild(emptyEl);

        /* ---------------- bouton panneau Projets (à gauche du « + » bleu) ---------------- */
        const fabRailBtn = U.el('button', {
            type: 'button',
            class: 'lp-cv-fab-rail lp-cv-ui',
            'data-act': 'rail-toggle',
            'aria-label': 'Afficher ou masquer mes projets',
            'data-lp-tip': 'Mes projets',
            'data-lp-tip-pos': 'right'
        });
        fabRailBtn.innerHTML = ic('arrow-left', 17);
        root.appendChild(fabRailBtn);

        /* ---------------- bouton flottant « + » bleu en haut à gauche ---------------- */
        let fabAddBtn = null;
        let quickBarEl = null;
        if (!readOnly) {
            fabAddBtn = U.el('button', {
                type: 'button',
                class: 'lp-cv-fab-add lp-cv-ui',
                'data-act': 'fab-add',
                'aria-label': 'Ajouter un bloc au workflow',
                'data-lp-tip': 'Tous les types de blocs',
                'data-lp-tip-pos': 'right'
            });
            fabAddBtn.innerHTML = ic('plus', 18);
            root.appendChild(fabAddBtn);

            quickBarEl = U.el('div', {
                class: 'lp-cv-quickbar lp-cv-ui',
                role: 'toolbar',
                'aria-label': 'Studio de Cartes & Ajout rapide'
            });
            const libCount = 24 + ((window.CRMBlocksCatalog && window.CRMBlocksCatalog.BLOCKS) ? window.CRMBlocksCatalog.BLOCKS.length : 0);
            const hubCatalogPill = U.el('button', {
                type: 'button',
                class: 'lp-cv-qbtn lp-cv-qbtn-lib',
                'data-act': 'open-studio-catalog',
                'data-lp-tip': 'Ouvrir la base stratégique pleine page de toutes les cartes et les poser sur la Map (touche /)',
                'data-lp-tip-pos': 'bottom'
            });
            hubCatalogPill.innerHTML = '<span class="lp-cv-qdot" style="--qc:#38bdf8"></span><span>🧭 Catalogue de Cartes (' + libCount + '+)</span>';
            quickBarEl.appendChild(hubCatalogPill);

            const hubBuilderPill = U.el('button', {
                type: 'button',
                class: 'lp-cv-qbtn',
                'data-act': 'open-studio-builder',
                'data-lp-tip': 'Créer vos propres cartes et blocs sur-mesure (KPI, tableaux, kanban, calculateur…)',
                'data-lp-tip-pos': 'bottom'
            });
            hubBuilderPill.style.setProperty('--qc', '#a78bfa');
            hubBuilderPill.innerHTML = '<span class="lp-cv-qdot"></span><span>✨ Créer ma Carte</span>';
            quickBarEl.appendChild(hubBuilderPill);

            const hubTplPill = U.el('button', {
                type: 'button',
                class: 'lp-cv-qbtn',
                'data-act': 'open-studio-templates',
                'data-lp-tip': 'Déployer une architecture complète ou un template métier sur la Map',
                'data-lp-tip-pos': 'bottom'
            });
            hubTplPill.style.setProperty('--qc', '#34d399');
            hubTplPill.innerHTML = '<span class="lp-cv-qdot"></span><span>🗺️ Templates</span>';
            quickBarEl.appendChild(hubTplPill);

            [
                { type: 'objective', label: 'Objectif', icon: 'target', tip: 'Ajouter un bloc Objectif' },
                { type: 'strategy', label: 'Plan', icon: 'compass', tip: 'Ajouter un bloc Stratégie / Plan d’action' },
                { type: 'action', label: 'Action', icon: 'bolt', tip: 'Ajouter un bloc Action exécutable' }
            ].forEach(function (q) {
                const m = typeMeta(q.type);
                const qb = U.el('button', {
                    type: 'button',
                    class: 'lp-cv-qbtn',
                    'data-qadd': q.type,
                    'data-lp-tip': q.tip,
                    'data-lp-tip-pos': 'bottom'
                });
                qb.style.setProperty('--qc', m.color);
                qb.innerHTML = '<span class="lp-cv-qdot"></span><span>+ ' + U.esc(q.label) + '</span>';
                quickBarEl.appendChild(qb);
            });
            root.appendChild(quickBarEl);
        }

        /* ---------------- titre du projet en haut de la map ---------------- */
        const heroEl = U.el('div', { class: 'lp-cv-hero', 'aria-hidden': 'true' });
        heroEl.innerHTML =
            '<div class="lp-cv-hero-row">' +
                '<span class="lp-cv-hero-ico"></span>' +
                '<h2 class="lp-cv-hero-title"></h2>' +
            '</div>' +
            '<div class="lp-cv-hero-meta">' +
                '<span class="lp-cv-hero-bar"></span>' +
                '<span class="lp-cv-hero-sub"></span>' +
            '</div>';
        const heroIcoEl = heroEl.querySelector('.lp-cv-hero-ico');
        const heroTitleEl = heroEl.querySelector('.lp-cv-hero-title');
        const heroSubEl = heroEl.querySelector('.lp-cv-hero-sub');
        root.appendChild(heroEl);

        function updateHero() {
            const p = P();
            if (!p) {
                heroEl.classList.add('is-empty');
                heroTitleEl.textContent = '';
                heroSubEl.textContent = '';
                return;
            }
            heroEl.classList.remove('is-empty');
            const pillar = LP.pillarMeta ? LP.pillarMeta(p.pillar) : null;
            const col = p.color || (pillar && pillar.color) || '#38bdf8';
            heroEl.style.setProperty('--hero-c', col);
            heroIcoEl.textContent = p.icon || (pillar && pillar.icon) || '🎯';
            heroTitleEl.textContent = p.title || 'Projet sans titre';
            const pct = Math.round(Number(p.progress) || 0);
            const parts = [];
            if (p.pillarLabel || (pillar && pillar.label)) parts.push(p.pillarLabel || pillar.label);
            parts.push(pct + ' %');
            heroSubEl.textContent = parts.join('  ·  ');
        }

        /* ---------------- contrôles flottants ---------------- */
        const ctlBtns = {};
        let controlsEl = null;
        let zoomLabel = null;
        if (withControls) {
            controlsEl = U.el('div', { class: 'lp-cv-controls lp-cv-ui', role: 'toolbar', 'aria-label': 'Contrôles du canvas' });
            const spec = [
                { id: 'zoom-out', icon: 'minus', tip: 'Zoom arrière (−)', aria: 'Zoom arrière' },
                { id: 'zoom-val', text: '100 %', tip: 'Revenir à 100 %', aria: 'Niveau de zoom, revenir à 100 pour cent', wide: true },
                { id: 'zoom-in', icon: 'plus', tip: 'Zoom avant (+)', aria: 'Zoom avant' },
                { id: 'fit', icon: 'fit', tip: 'Ajuster à l’écran (0)', aria: 'Ajuster à l’écran' },
                { id: 'center', icon: 'center', tip: 'Centrer la vue', aria: 'Centrer la vue' },
                'sep',
                { id: 'undo', icon: 'undo', tip: 'Annuler (Ctrl+Z)', aria: 'Annuler', edit: true },
                { id: 'redo', icon: 'redo', tip: 'Rétablir (Ctrl+Y)', aria: 'Rétablir', edit: true },
                'sep',
                { id: 'grid', icon: 'grid', tip: 'Afficher / masquer la grille', aria: 'Basculer la grille', toggle: true },
                { id: 'snap', icon: 'magnet', tip: 'Magnétisme à la grille', aria: 'Basculer le magnétisme à la grille', toggle: true, edit: true },
                { id: 'minimap', icon: 'map', tip: 'Afficher / masquer la minimap', aria: 'Basculer la minimap', toggle: true },
                { id: 'layout', icon: 'layout', tip: 'Réorganiser en pyramide', aria: 'Réorganiser le graphe en pyramide', edit: true }
            ];
            spec.forEach(function (s) {
                if (s === 'sep') { controlsEl.appendChild(U.el('span', { class: 'lp-cv-sep', 'aria-hidden': 'true' })); return; }
                if (s.edit && readOnly) return;
                const b = U.el('button', { type: 'button', class: 'lp-cv-btn' + (s.wide ? ' is-wide' : ''), 'data-act': s.id, 'aria-label': s.aria, 'data-lp-tip': s.tip, 'data-lp-tip-pos': 'top' });
                if (s.toggle) b.setAttribute('aria-pressed', 'false');
                b.innerHTML = s.icon ? ic(s.icon, 16) : '<span class="lp-cv-zoom-val">' + s.text + '</span>';
                controlsEl.appendChild(b);
                ctlBtns[s.id] = b;
                if (s.id === 'zoom-val') zoomLabel = b.firstChild;
            });
            root.appendChild(controlsEl);
        }

        /* ---------------- minimap ---------------- */
        const miniEl = U.el('div', { class: 'lp-cv-minimap lp-cv-ui is-hidden', role: 'img', 'aria-label': 'Minimap du workflow' });
        const miniCanvas = U.el('canvas', { class: 'lp-cv-minimap-canvas' });
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        miniCanvas.width = Math.round(MM_W * dpr);
        miniCanvas.height = Math.round(MM_H * dpr);
        miniCanvas.style.width = MM_W + 'px';
        miniCanvas.style.height = MM_H + 'px';
        miniEl.appendChild(miniCanvas);
        root.appendChild(miniEl);
        container.appendChild(root);

        /* ---------------- aides d'écouteurs ---------------- */
        function listen(target, evt, fn, o) {
            target.addEventListener(evt, fn, o);
            cleanups.push(function () { target.removeEventListener(evt, fn, o); });
        }
        function on(evt, fn) {
            (handlers[evt] = handlers[evt] || []).push(fn);
            return function () { handlers[evt] = (handlers[evt] || []).filter(function (f) { return f !== fn; }); };
        }
        function emit(evt, payload) {
            (handlers[evt] || []).slice().forEach(function (fn) {
                try { fn(payload); } catch (e) { console.error('[LP.Canvas] listener ' + evt, e); }
            });
        }
        function P() { return projectId === null || projectId === undefined ? null : LP.Store.get(projectId); }
        function size() { return { w: root.clientWidth, h: root.clientHeight }; }
        function whenSized(fn) {
            const s = size();
            if (s.w > 0 && s.h > 0) fn(); else sizedQueue.push(fn);
        }
        function toWorld(cx, cy) {
            const r = root.getBoundingClientRect();
            return { x: (cx - r.left - vp.x) / vp.zoom, y: (cy - r.top - vp.y) / vp.zoom };
        }
        function widthOf(n) { return (G.nodeWidth ? G.nodeWidth(n) : NODE_W); }
        function heightOf(n) { return G.nodeHeight(n, heights); }
        function worldCenter() {
            const s = size();
            return { x: (s.w / 2 - vp.x) / vp.zoom, y: (s.h / 2 - vp.y) / vp.zoom };
        }
        function gridSize() {
            const p = P();
            return Math.max(4, (p && p.settings && p.settings.grid) || 24);
        }
        function isSel(id) { return (previewSel || selection).has(id); }

        /* ---------------- planificateur de rendu ---------------- */
        function schedule(flags) {
            if (destroyed) return;
            if (flags) Object.keys(flags).forEach(function (k) { if (flags[k]) dirty[k] = true; });
            if (!rafId) rafId = requestAnimationFrame(flush);
        }
        function flush() {
            rafId = 0;
            if (destroyed) return;
            if (dirty.nodes) { dirty.nodes = false; renderNodes(); dirty.edges = true; dirty.mini = true; dirty.controls = true; }
            if (dirty.vp) { dirty.vp = false; applyViewport(); }
            if (dirty.edges) { dirty.edges = false; renderEdges(); }
            if (dirty.mini) { dirty.mini = false; drawMinimap(); }
            if (dirty.controls) { dirty.controls = false; updateControls(); }
        }

        /* ---------------- analyse Engine ---------------- */
        function ensureAnalysis(p) {
            if (analysis && !analysisDirty) return;
            let a = null;
            if (LP.Engine && LP.Engine.analyze) {
                try { a = LP.Engine.analyze(p); } catch (e) { console.error('[LP.Canvas] Engine.analyze', e); a = null; }
            }
            if (!a || !a.nodeStates) a = fallbackAnalysis(p);
            analysis = a;
            analysisDirty = false;
            nextBestId = (a.nextBest && a.nextBest.nodeId) || null;
        }
        function stateOf(node) {
            const s = analysis && analysis.nodeStates && analysis.nodeStates[node.id];
            if (s) return s.effective ? s : Object.assign({}, s, { effective: node.status });
            return { effective: node.status || 'pending', unlocked: true, blockedBy: [], reason: '', nextSlot: null, overdue: false };
        }
        function hasExec() { return Object.keys(exec).some(function (k) { return exec[k] && exec[k].state && exec[k].state !== 'idle'; }); }

        /* ====================================================================
           VIEWPORT
           ==================================================================== */
        const persistViewport = U.debounce(function () {
            if (readOnly || projectId === null) return;
            if (!LP.Store.get(projectId)) return;
            LP.Store.setViewport(projectId, { x: Math.round(vp.x * 10) / 10, y: Math.round(vp.y * 10) / 10, zoom: Math.round(vp.zoom * 1000) / 1000 });
        }, 450);

        function markMoving() {
            root.classList.add('is-moving');
            clearTimeout(movingTimer);
            movingTimer = setTimeout(function () { root.classList.remove('is-moving'); }, 170);
        }
        function setVp(x, y, z, o) {
            o = o || {};
            z = U.clamp(z, ZMIN, ZMAX);
            if (!isFinite(x) || !isFinite(y) || !isFinite(z)) return;
            vp.x = x; vp.y = y; vp.zoom = z;
            markMoving();
            schedule({ vp: true, mini: true, controls: true });
            if (o.persist !== false) persistViewport();
            emit('viewport', { x: vp.x, y: vp.y, zoom: vp.zoom });
        }
        function applyViewport() {
            world.style.transform = 'translate(' + vp.x.toFixed(2) + 'px,' + vp.y.toFixed(2) + 'px) scale(' + vp.zoom.toFixed(4) + ')';
            /* Grille pointillée qui suit pan / zoom */
            const g = gridSize() * vp.zoom;
            const dense = g >= 9;
            const tile = dense ? g : g * 4;
            const key = [dense ? 1 : 0, tile.toFixed(2), vp.x.toFixed(1), vp.y.toFixed(1)].join('|');
            if (key !== lastGridKey) {
                lastGridKey = key;
                const major = g * 4;
                gridEl.dataset.dense = dense ? '1' : '0';
                const ox = vp.x - tile / 2, oy = vp.y - tile / 2;
                if (dense) {
                    gridEl.style.backgroundSize = tile.toFixed(2) + 'px ' + tile.toFixed(2) + 'px,' + major.toFixed(2) + 'px ' + major.toFixed(2) + 'px';
                    gridEl.style.backgroundPosition = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px,' + (vp.x - major / 2).toFixed(1) + 'px ' + (vp.y - major / 2).toFixed(1) + 'px';
                } else {
                    gridEl.style.backgroundSize = major.toFixed(2) + 'px ' + major.toFixed(2) + 'px';
                    gridEl.style.backgroundPosition = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px';
                }
            }
            /* Épaisseur de trait compensée pour rester lisible à faible zoom */
            const sw = vp.zoom < 1 ? Math.pow(1 / vp.zoom, 0.7) : 1;
            if (Math.abs(sw - lastSw) > 0.005) { lastSw = sw; edgesSvg.style.setProperty('--cv-sw', sw.toFixed(3)); }
            if (zoomLabel) zoomLabel.textContent = Math.round(vp.zoom * 100) + ' %';
        }
        function cancelAnim() { anim = null; }
        function viewCenter(v) {
            const s = size();
            return { x: (s.w / 2 - v.x) / v.zoom, y: (s.h / 2 - v.y) / v.zoom };
        }
        function animateView(to, ms) {
            cancelAnim();
            const s = size();
            if (!ms || reduceMotion || s.w <= 0 || s.h <= 0) { setVp(to.x, to.y, to.zoom); return; }
            const from = { x: vp.x, y: vp.y, zoom: vp.zoom };
            const c0 = viewCenter(from);
            const c1 = viewCenter(to);
            const t0 = performance.now();
            const token = {};
            anim = token;
            function step(now) {
                if (anim !== token || destroyed) return;
                const k = Math.min(1, (now - t0) / ms);
                const e = 1 - Math.pow(1 - k, 3);
                const z = Math.exp(Math.log(from.zoom) * (1 - e) + Math.log(to.zoom) * e);
                const cx = c0.x + (c1.x - c0.x) * e, cy = c0.y + (c1.y - c0.y) * e;
                setVp(s.w / 2 - cx * z, s.h / 2 - cy * z, z);
                if (k < 1) requestAnimationFrame(step); else anim = null;
            }
            requestAnimationFrame(step);
        }
        function zoomAt(z, cx, cy, animate) {
            z = U.clamp(z, ZMIN, ZMAX);
            const s = size();
            if (cx === undefined || cx === null) cx = s.w / 2;
            if (cy === undefined || cy === null) cy = s.h / 2;
            const wx = (cx - vp.x) / vp.zoom, wy = (cy - vp.y) / vp.zoom;
            const to = { x: cx - wx * z, y: cy - wy * z, zoom: z };
            if (animate) animateView(to, 220); else { cancelAnim(); setVp(to.x, to.y, to.zoom); }
        }
        function computeFit(o) {
            const p = P();
            o = o || {};
            const hasZones = p && Array.isArray(p.graph.zones) && p.graph.zones.length > 0;
            if (!p || (!p.graph.nodes.length && !hasZones)) return null;
            const s = size();
            if (s.w <= 0 || s.h <= 0) return null;
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            if (p.graph.nodes.length) {
                const nb = G.bounds(p.graph.nodes, heights);
                minX = Math.min(minX, nb.x);
                minY = Math.min(minY, nb.y);
                maxX = Math.max(maxX, nb.x + nb.w);
                maxY = Math.max(maxY, nb.y + nb.h);
            }
            if (hasZones) {
                p.graph.zones.forEach(function (z) {
                    minX = Math.min(minX, Number(z.x) || 0);
                    minY = Math.min(minY, Number(z.y) || 0);
                    maxX = Math.max(maxX, (Number(z.x) || 0) + (Number(z.w) || 400));
                    maxY = Math.max(maxY, (Number(z.y) || 0) + (Number(z.h) || 300));
                });
            }
            const b = { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) };
            const pad = o.padding !== undefined ? o.padding : 56;
            const padTop = pad + 40;
            const padBottom = pad + (withControls ? 72 : 0);
            const availW = s.w - 2 * pad, availH = s.h - padTop - padBottom;
            let z = Math.min(availW / Math.max(b.w, 1), availH / Math.max(b.h, 1), o.maxZoom || 1.25);
            z = U.clamp(isFinite(z) && z > 0 ? z : 1, ZMIN, ZMAX);
            return { x: s.w / 2 - (b.x + b.w / 2) * z, y: padTop + availH / 2 - (b.y + b.h / 2) * z, zoom: z };
        }
        function fit(o) {
            o = o || {};
            const doFit = function () {
                const t = computeFit(o);
                if (!t) { if (!(P() && P().graph.nodes.length)) resetView(o); return; }
                if (o.animate === false) { cancelAnim(); setVp(t.x, t.y, t.zoom); } else animateView(t, 420);
            };
            whenSized(doFit);
        }
        function boundsCenter(ids) {
            const p = P();
            if (!p) return null;
            const list = ids && ids.length ? p.graph.nodes.filter(function (n) { return ids.indexOf(n.id) >= 0; }) : p.graph.nodes;
            if (!list.length) return null;
            const b = G.bounds(list, heights);
            return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
        }
        function panToWorld(wx, wy, animate) {
            const s = size();
            const to = { x: s.w / 2 - wx * vp.zoom, y: s.h / 2 - wy * vp.zoom, zoom: vp.zoom };
            if (animate === false) { cancelAnim(); setVp(to.x, to.y, to.zoom); } else animateView(to, 380);
        }
        function center() {
            const c = boundsCenter(selection.size ? Array.from(selection) : null);
            if (c) whenSized(function () { panToWorld(c.x, c.y, true); });
            else resetView();
        }
        function resetView() {
            const p = P();
            whenSized(function () {
                const s = size();
                if (!p || !p.graph.nodes.length) { animateView({ x: s.w / 2, y: s.h / 3, zoom: 1 }, 300); return; }
                const b = G.bounds(p.graph.nodes, heights);
                animateView({ x: 60 - b.minX, y: 60 - b.minY, zoom: 1 }, 380);
            });
        }
        function anyNodeVisible(v) {
            const p = P(), s = size();
            if (!p || !p.graph.nodes.length) return true;
            const x0 = -v.x / v.zoom, y0 = -v.y / v.zoom, x1 = (s.w - v.x) / v.zoom, y1 = (s.h - v.y) / v.zoom;
            return p.graph.nodes.some(function (n) {
                return n.x + widthOf(n) > x0 && n.x < x1 && n.y + heightOf(n) > y0 && n.y < y1;
            });
        }
        function initViewport() {
            const p = P();
            if (!p) return;
            const v = Object.assign({ x: 60, y: 60, zoom: 1 }, p.graph.viewport || {});
            const pristine = Math.abs(v.x - 60) < 0.5 && (Math.abs(v.y - 60) < 0.5 || Math.abs(v.y - 80) < 0.5) && (v.zoom === 1 || v.zoom === 0.9);
            vp = { x: Number(v.x) || 0, y: Number(v.y) || 0, zoom: U.clamp(Number(v.zoom) || 1, ZMIN, ZMAX) };
            schedule({ vp: true, mini: true, controls: true });
            whenSized(function () {
                const p2 = P();
                if (!p2) return;
                if (p2.graph.nodes.length && (pristine || !anyNodeVisible(vp))) {
                    const t = computeFit({});
                    if (t) { cancelAnim(); setVp(t.x, t.y, t.zoom); }
                } else if (!p2.graph.nodes.length) {
                    const s = size();
                    setVp(s.w / 2 - NODE_W / 2, s.h / 3, 1, { persist: false });
                }
            });
        }

        /* ====================================================================
           RENDU DIFFÉRENTIEL — NŒUDS
           ==================================================================== */
        const nodeRO = typeof ResizeObserver === 'function' ? new ResizeObserver(function (entries) {
            let changed = false;
            entries.forEach(function (en) {
                const id = en.target.getAttribute('data-id');
                const h = en.target.offsetHeight;
                if (h > 0 && heights[id] !== h) { heights[id] = h; changed = true; }
            });
            if (changed) {
                const pNow = P();
                if (pNow && syncWhiteBoardZones(pNow)) renderZones();
                schedule({ edges: true, mini: true });
            }
        }) : null;
        cleanups.push(function () { if (nodeRO) nodeRO.disconnect(); });

        function toArray(v) { return v === undefined || v === null ? [] : (Array.isArray(v) ? v : (v instanceof Set ? Array.from(v) : [v])); }
        function nodeMap(p) {
            const m = new Map();
            p.graph.nodes.forEach(function (n) { m.set(n.id, n); });
            return m;
        }
        function nodeClass(n, st) {
            const eff = st.effective || n.status || 'pending';
            let c = 'lp-node lp-node-' + n.type + ' is-' + eff;
            if (isLocked(st, eff)) c += ' is-locked';
            if (isSel(n.id)) c += ' is-selected';
            if (nextBestId === n.id && eff !== 'done' && eff !== 'skipped') c += ' is-next';
            const ex = exec[n.id] && exec[n.id].state;
            if (ex && ex !== 'idle') c += ' is-exec-' + ex;
            if (gesture && gesture.dragIds && gesture.dragIds.has(n.id)) c += ' is-dragging';
            if (flashTimers.has(n.id)) c += ' is-flash';
            if (gesture && gesture.type === 'connect' && gesture.hoverId === n.id) c += gesture.valid ? ' is-conn-valid' : ' is-conn-invalid';
            if (gesture && gesture.type === 'connect' && gesture.from === n.id) c += ' is-conn-source';
            if (n.data && n.data.isNoteSheet) c += ' is-note-sheet';
            if (n.data && n.data.isModularBrick) c += ' is-ms-brick';
            if (n.data && n.data.isProgressColumns) c += ' is-ms-pcols';
            if (n.data && n.data.isChevronProcess) c += ' is-ms-chevron';
            if (n.data && n.data.isDiagramShape) c += ' is-ms-shape';
            return c;
        }
        function createNodeRec(n) {
            const el = U.el('div', { class: 'lp-node', 'data-id': n.id, role: 'group', tabindex: '0' });
            const nc = ((n.type === 'crm' || n.type === 'custom') && n.data && n.data.accentColor) ? n.data.accentColor : typeMeta(n.type).color;
            el.style.setProperty('--nc', nc);
            nodesLayer.appendChild(el);
            if (nodeRO) nodeRO.observe(el);
            return { id: n.id, el: el, html: null, cls: '', x: null, y: null, w: null, h: null, aria: '' };
        }
        function removeNodeRec(rec) {
            if (nodeRO) nodeRO.unobserve(rec.el);
            if (rec.el.parentNode) rec.el.parentNode.removeChild(rec.el);
            delete heights[rec.id];
            if (flashTimers.has(rec.id)) { clearTimeout(flashTimers.get(rec.id)); flashTimers.delete(rec.id); }
            if (renaming === rec.id) renaming = null;
        }
        function isFixedBoxNode(n) {
            return !!(n && n.data && (n.data.isDiagramShape || n.data.isNoteSheet));
        }
        function updateNodeRec(rec, n, st, ctx, toMeasure) {
            const fixedBox = isFixedBoxNode(n);
            const hasCustomH = Number.isFinite(n.h) && n.h >= 112;
            const cls = nodeClass(n, st) + ((fixedBox && hasCustomH) ? ' has-custom-h' : '');
            if (cls !== rec.cls) { rec.cls = cls; rec.el.className = cls; }
            if ((n.type === 'crm' || n.type === 'custom') && n.data && n.data.accentColor) {
                rec.el.style.setProperty('--nc', n.data.accentColor);
            }
            const nw = widthOf(n);
            const nh = hasCustomH ? Math.round(n.h) : null;
            if (nw !== rec.w) {
                rec.w = nw;
                rec.el.style.width = nw + 'px';
                rec.el.style.setProperty('--ns-w', String(Math.round(nw)));
            }
            if (nh !== rec.h || rec.fixedBox !== fixedBox) {
                rec.h = nh;
                rec.fixedBox = fixedBox;
                if (fixedBox) {
                    rec.el.style.height = nh ? (nh + 'px') : '';
                    rec.el.style.minHeight = '';
                    if (nh) rec.el.classList.add('has-custom-h');
                } else {
                    rec.el.style.height = '';
                    rec.el.style.minHeight = nh ? (nh + 'px') : '';
                    rec.el.classList.remove('has-custom-h');
                }
            }
            if (n.x !== rec.x || n.y !== rec.y) {
                rec.x = n.x; rec.y = n.y;
                rec.el.style.transform = 'translate(' + n.x + 'px,' + n.y + 'px)';
            }
            const aria = nodeAria(n, st);
            if (aria !== rec.aria) { rec.aria = aria; rec.el.setAttribute('aria-label', aria); }
            if (renaming === n.id) return;
            const html = buildNodeHTML(n, st, ctx);
            if (html !== rec.html) {
                let focusSnap = null;
                const ae = document.activeElement;
                if (ae && rec.el.contains(ae) && ae.getAttribute) {
                    focusSnap = {
                        crmAct: ae.getAttribute('data-crm-act'),
                        shAct: ae.getAttribute('data-sh-act'),
                        msIn: ae.getAttribute('data-ms-in'),
                        fid: ae.getAttribute('data-fid'),
                        si: ae.getAttribute('data-si'),
                        bi: ae.getAttribute('data-bi'),
                        ii: ae.getAttribute('data-ii'),
                        fi: ae.getAttribute('data-fi'),
                        ri: ae.getAttribute('data-ri'),
                        ci: ae.getAttribute('data-ci'),
                        field: ae.getAttribute('data-field'),
                        key: ae.getAttribute('data-key'),
                        idx: ae.getAttribute('data-idx'),
                        k: ae.getAttribute('data-k'),
                        id: ae.id || '',
                        sel: typeof ae.selectionStart === 'number' ? ae.selectionStart : null
                    };
                }
                rec.html = html;
                rec.el.innerHTML = html;
                if (focusSnap) {
                    let target = focusSnap.id ? rec.el.querySelector('#' + focusSnap.id) : null;
                    if (!target && focusSnap.msIn) {
                        let sel = '[data-ms-in="' + focusSnap.msIn + '"]';
                        if (focusSnap.fid !== null) sel += '[data-fid="' + focusSnap.fid + '"]';
                        if (focusSnap.si !== null) sel += '[data-si="' + focusSnap.si + '"]';
                        if (focusSnap.ci !== null) sel += '[data-ci="' + focusSnap.ci + '"]';
                        if (focusSnap.ii !== null) sel += '[data-ii="' + focusSnap.ii + '"]';
                        target = rec.el.querySelector(sel);
                    }
                    if (!target && focusSnap.shAct) {
                        let sel = '[data-sh-act="' + focusSnap.shAct + '"]';
                        if (focusSnap.bi !== null) sel += '[data-bi="' + focusSnap.bi + '"]';
                        if (focusSnap.ii !== null) sel += '[data-ii="' + focusSnap.ii + '"]';
                        if (focusSnap.fi !== null) sel += '[data-fi="' + focusSnap.fi + '"]';
                        if (focusSnap.ri !== null) sel += '[data-ri="' + focusSnap.ri + '"]';
                        if (focusSnap.ci !== null) sel += '[data-ci="' + focusSnap.ci + '"]';
                        if (focusSnap.field !== null) sel += '[data-field="' + focusSnap.field + '"]';
                        if (focusSnap.k !== null) sel += '[data-k="' + focusSnap.k + '"]';
                        target = rec.el.querySelector(sel);
                    }
                    if (!target && focusSnap.crmAct) {
                        let sel = '[data-crm-act="' + focusSnap.crmAct + '"]';
                        if (focusSnap.key !== null) sel += '[data-key="' + focusSnap.key + '"]';
                        if (focusSnap.idx !== null) sel += '[data-idx="' + focusSnap.idx + '"]';
                        if (focusSnap.k !== null) sel += '[data-k="' + focusSnap.k + '"]';
                        target = rec.el.querySelector(sel);
                    }
                    if (target) {
                        try {
                            target.focus({ preventScroll: true });
                            if (focusSnap.sel !== null && target.setSelectionRange) target.setSelectionRange(focusSnap.sel, focusSnap.sel);
                        } catch (err) { /* ignore */ }
                    }
                }
                toMeasure.push(rec);
            }
        }
        function measureRecs(list) {
            let changed = false;
            list.forEach(function (rec) {
                const h = rec.el.offsetHeight;
                if (h > 0 && heights[rec.id] !== h) { heights[rec.id] = h; changed = true; }
            });
            return changed;
        }
        function refreshClasses() {
            const p = P();
            if (!p) return;
            const connecting = !!(gesture && gesture.type === 'connect');
            root.classList.toggle('is-connecting', connecting);
            const nm = nodeMap(p);
            nodeEls.forEach(function (rec, id) {
                const n = nm.get(id);
                if (!n) return;
                const fixedBox = isFixedBoxNode(n);
                const hasCustomH = Number.isFinite(n.h) && n.h >= 112;
                const cls = nodeClass(n, stateOf(n)) + ((fixedBox && hasCustomH) ? ' has-custom-h' : '');
                if (cls !== rec.cls) { rec.cls = cls; rec.el.className = cls; }
                const ports = rec.el.querySelectorAll('.lp-node-port');
                for (let i = 0; i < ports.length; i++) {
                    const pe = ports[i];
                    const pt = pe.getAttribute('data-port');
                    const isHit = connecting && gesture.hoverId === id && gesture.hoverPort === pt;
                    pe.classList.toggle('is-conn-target', isHit && !!gesture.valid);
                    pe.classList.toggle('is-conn-target-bad', isHit && !gesture.valid);
                    pe.classList.toggle('is-conn-origin', connecting && gesture.from === id && gesture.port === pt);
                }
            });
        }
        function syncWhiteBoardZones(p, forceFitZoneId) {
            if (!p || !Array.isArray(p.graph.zones) || !p.graph.zones.length) return false;
            let changed = false;
            p.graph.zones.forEach(function (z) {
                if (!z.isWhiteBoard && z.id !== forceFitZoneId) return;
                const members = p.graph.nodes.filter(function (n) {
                    if (n.data && n.data.boardZoneId === z.id) return true;
                    return n.x >= z.x - 12 && (n.x + widthOf(n)) <= (z.x + z.w + 12) && n.y >= z.y - 12 && (n.y + heightOf(n)) <= (z.y + z.h + 12);
                });
                if (!members.length) return;
                let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                members.forEach(function (n) {
                    minX = Math.min(minX, n.x);
                    minY = Math.min(minY, n.y);
                    maxX = Math.max(maxX, n.x + widthOf(n));
                    maxY = Math.max(maxY, n.y + heightOf(n));
                });
                const padX = 48, padTop = 76, padBottom = 52;
                const needX = Math.round(minX - padX);
                const needY = Math.round(minY - padTop);
                const needRight = Math.round(maxX + padX);
                const needBottom = Math.round(maxY + padBottom);
                if (z.id === forceFitZoneId) {
                    z.x = needX; z.y = needY;
                    z.w = Math.max(540, needRight - needX);
                    z.h = Math.max(380, needBottom - needY);
                    changed = true;
                } else {
                    const curRight = z.x + z.w;
                    const curBottom = z.y + z.h;
                    if (needX < z.x) { z.w += (z.x - needX); z.x = needX; changed = true; }
                    if (needY < z.y) { z.h += (z.y - needY); z.y = needY; changed = true; }
                    if (needRight > curRight) { z.w = needRight - z.x; changed = true; }
                    if (needBottom > curBottom) { z.h = needBottom - z.y; changed = true; }
                }
            });
            return changed;
        }
        function renderZones() {
            const p = P();
            if (!p || !Array.isArray(p.graph.zones) || !p.graph.zones.length) {
                zonesLayer.innerHTML = '';
                return;
            }
            let zh = '';
            p.graph.zones.forEach(function (z) {
                const isWB = !!z.isWhiteBoard;
                const cls = 'lp-cv-zone' + (isWB ? ' is-whiteboard' : '');
                const bg = isWB ? '#ffffff' : (z.tint || 'rgba(56,189,248,0.05)');
                const bd = isWB ? (z.border || '#cbd5e1') : (z.border || 'rgba(56,189,248,0.35)');
                zh += '<div class="' + cls + '" data-zone-id="' + U.esc(z.id) + '" style="transform:translate(' + Math.round(z.x) + 'px,' + Math.round(z.y) + 'px);width:' + Math.round(z.w) + 'px;height:' + Math.round(z.h) + 'px;background:' + U.esc(bg) + ';border-color:' + U.esc(bd) + ';">' +
                    '<div class="lp-cv-zone-hdr" data-zone-drag="' + U.esc(z.id) + '">' +
                        '<div class="lp-cv-zone-titles">' +
                            (isWB ? '<span class="lp-cv-wb-tag">⬜ DIAGRAMME PRÊT</span>' : '') +
                            '<span class="lp-cv-zone-title">' + U.esc(z.title || 'ZONE STRATÉGIQUE') + '</span>' +
                            (z.subtitle ? '<span class="lp-cv-zone-sub">' + U.esc(z.subtitle) + '</span>' : '') +
                        '</div>' +
                        (readOnly ? '' :
                            '<span class="lp-cv-zone-acts">' +
                                (isWB ? '<button type="button" data-zone-act="fit-board" data-zid="' + U.esc(z.id) + '" title="Ajuster le carré blanc autour des blocs">⊡ Ajuster</button>' : '') +
                                '<button type="button" data-zone-act="rename" data-zid="' + U.esc(z.id) + '" title="Renommer">✎</button>' +
                                (isWB ? '' : '<button type="button" data-zone-act="color" data-zid="' + U.esc(z.id) + '" title="Couleur">◐</button>') +
                                '<button type="button" data-zone-act="del" data-zid="' + U.esc(z.id) + '" title="Supprimer le cadre">✕</button>' +
                            '</span>') +
                    '</div>' +
                    (readOnly ? '' :
                        ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(function (dir) {
                            return '<span class="lp-node-rh lp-node-rh-' + dir + '" data-zone-resize="' + U.esc(z.id) + '" data-resize-dir="' + dir + '"></span>';
                        }).join('')) +
                '</div>';
            });
            zonesLayer.innerHTML = zh;
        }
        function renderNodes() {
            const p = P();
            if (!p) {
                zonesLayer.innerHTML = '';
                nodeEls.forEach(function (rec) { removeNodeRec(rec); });
                nodeEls.clear();
                clearEdges();
                emptyEl.style.display = 'none';
                return;
            }
            renderZones();
            ensureAnalysis(p);
            const used = new Set();
            const usedOut = new Set();
            p.graph.edges.forEach(function (e) {
                const fp = G.normalizePort(e.fromPort);
                const tp = G.normalizePort(e.toPort || 'left');
                used.add(e.from + ':' + fp);
                used.add(e.to + ':' + tp);
                usedOut.add(e.from + ':' + fp);
            });
            const ctx = { used: used, usedOut: usedOut, nextBestId: nextBestId, readOnly: readOnly, addingStepId: addingStepId, project: p };
            const seen = new Set();
            const toMeasure = [];
            p.graph.nodes.forEach(function (n) {
                seen.add(n.id);
                let rec = nodeEls.get(n.id);
                if (!rec) { rec = createNodeRec(n); nodeEls.set(n.id, rec); }
                updateNodeRec(rec, n, stateOf(n), ctx, toMeasure);
            });
            Array.from(nodeEls.keys()).forEach(function (id) {
                if (!seen.has(id)) { removeNodeRec(nodeEls.get(id)); nodeEls.delete(id); }
            });
            measureRecs(toMeasure);
            if (syncWhiteBoardZones(p)) renderZones();
            /* Nettoyage de la sélection (nœuds supprimés, annulation…) */
            let pruned = false;
            const keep = new Set();
            selection.forEach(function (id) { if (seen.has(id)) keep.add(id); else pruned = true; });
            if (pruned) { selection = keep; refreshClasses(); emitSelection(); }
            if (selEdge !== null && !p.graph.edges.some(function (e) { return e.id === selEdge; })) selEdge = null;
            emptyEl.style.display = (p.graph.nodes.length || p.graph.zones?.length) ? 'none' : 'flex';
        }
        function applyPositions(ids) {
            const p = P();
            if (!p) return;
            const nm = nodeMap(p);
            (ids ? Array.from(ids) : Array.from(nodeEls.keys())).forEach(function (id) {
                const rec = nodeEls.get(id), n = nm.get(id);
                if (!rec || !n) return;
                if (n.x !== rec.x || n.y !== rec.y) {
                    rec.x = n.x; rec.y = n.y;
                    rec.el.style.transform = 'translate(' + n.x + 'px,' + n.y + 'px)';
                }
            });
        }

        /* ====================================================================
           RENDU DIFFÉRENTIEL — ARÊTES
           ==================================================================== */
        function createEdgeRec(e) {
            const g = svgEl('g', { class: 'lp-cv-edge', 'data-edge': e.id });
            const hit = svgEl('path', { class: 'lp-cv-edge-hit', fill: 'none' });
            const line = svgEl('path', { class: 'lp-cv-edge-line', fill: 'none' });
            const flow = svgEl('path', { class: 'lp-cv-edge-flow', fill: 'none' });
            g.appendChild(hit);
            g.appendChild(line);
            g.appendChild(flow);
            edgesG.appendChild(g);
            const chip = U.el('div', { class: 'lp-cv-edge-chip is-empty', 'data-edge': e.id });
            chip.innerHTML = '<span class="lp-cv-edge-txt"></span>' + (readOnly ? '' :
                '<button type="button" class="lp-cv-edge-x" aria-label="Supprimer la liaison" data-lp-tip="Supprimer la liaison">' + ic('x', 10) + '</button>');
            chipsLayer.appendChild(chip);
            return { id: e.id, g: g, hit: hit, line: line, flow: flow, chip: chip, txt: chip.firstChild, d: '', cls: '', chipCls: '', label: null, cx: null, cy: null, marker: '' };
        }
        function removeEdgeRec(rec) {
            if (rec.g.parentNode) rec.g.parentNode.removeChild(rec.g);
            if (rec.chip.parentNode) rec.chip.parentNode.removeChild(rec.chip);
        }
        function clearEdges() {
            edgeEls.forEach(function (rec) { removeEdgeRec(rec); });
            edgeEls.clear();
        }
        function renderEdges(onlyIds) {
            const p = P();
            if (!p) { clearEdges(); return; }
            const nm = nodeMap(p);
            const exAct = hasExec();
            const seen = onlyIds ? null : new Set();
            p.graph.edges.forEach(function (e) {
                if (seen) seen.add(e.id);
                const a = nm.get(e.from), b = nm.get(e.to);
                let rec = edgeEls.get(e.id);
                if (!a || !b) { if (rec) { removeEdgeRec(rec); edgeEls.delete(e.id); } return; }
                if (onlyIds && rec && !(onlyIds.has(e.from) || onlyIds.has(e.to))) return;
                if (!rec) { rec = createEdgeRec(e); edgeEls.set(e.id, rec); }
                const port = e.fromPort || 'right';
                const toPort = e.toPort || 'left';
                const eDir = e.dir || 'forward';
                const endGap = (eDir === 'forward' || eDir === 'both') ? EDGE_GAP_END : 0;
                const geo = bezier(G.portAnchor(a, port, heightOf(a)), G.portAnchor(b, toPort, heightOf(b)), endGap, e.style || 'curve');
                const styleKey = [geo.d, e.style || 'curve', e.dashed ? 1 : 0, e.color || '', e.width || '', eDir].join('|');
                if (styleKey !== rec.d) {
                    rec.d = styleKey;
                    rec.hit.setAttribute('d', geo.d);
                    rec.line.setAttribute('d', geo.d);
                    rec.flow.setAttribute('d', geo.d);
                }
                const sa = stateOf(a), sb = stateOf(b);
                const ea = sa.effective || a.status, eb = sb.effective || b.status;
                let active = ea === 'done' && sb.unlocked !== false && eb !== 'done' && eb !== 'skipped';
                if (exAct) active = !!(exec[e.from] && exec[e.from].state === 'done' && exec[e.to] && exec[e.to].state === 'running');
                const dim = ea === 'skipped' || eb === 'skipped';
                const selected = selEdge === e.id;
                const cls = 'lp-cv-edge' + (port === 'yes' ? ' is-yes' : port === 'no' ? ' is-no' : '') + (active ? ' is-active' : '') +
                    (dim ? ' is-dim' : '') + (ea === 'done' && eb === 'done' ? ' is-done' : '') + (selected ? ' is-selected' : '');
                if (cls !== rec.cls) { rec.cls = cls; rec.g.setAttribute('class', cls); }

                if (e.color) rec.line.style.stroke = e.color;
                else rec.line.style.stroke = '';
                if (e.width) rec.line.style.strokeWidth = 'calc(' + Number(e.width) + 'px * var(--cv-sw, 1))';
                else rec.line.style.strokeWidth = '';
                rec.line.style.strokeDasharray = e.dashed ? '7 5' : '';

                const mkBase = selected ? 'sel' : port === 'yes' ? 'yes' : port === 'no' ? 'no' : 'def';
                const endMarkerId = (eDir === 'forward' || eDir === 'both')
                    ? (e.color && !selected ? ensureColorMarker(e.color, false) : markerIds[mkBase])
                    : '';
                const startMarkerId = (eDir === 'backward' || eDir === 'both')
                    ? (e.color && !selected ? ensureColorMarker(e.color, true) : (markerIds[mkBase] + '-rev'))
                    : '';
                const mkKey = startMarkerId + '|' + endMarkerId;
                if (mkKey !== rec.marker) {
                    rec.marker = mkKey;
                    if (endMarkerId) rec.line.setAttribute('marker-end', 'url(#' + endMarkerId + ')');
                    else rec.line.removeAttribute('marker-end');
                    if (startMarkerId) rec.line.setAttribute('marker-start', 'url(#' + startMarkerId + ')');
                    else rec.line.removeAttribute('marker-start');
                }
                const label = e.label || '';
                if (label !== rec.label) {
                    rec.label = label;
                    rec.txt.textContent = label;
                    rec.txt.setAttribute('title', label);
                }
                const chipCls = 'lp-cv-edge-chip' + (label ? ' has-label' : '') + (selected ? ' is-selected' : '') + (!label && !selected ? ' is-empty' : '') +
                    (port === 'yes' ? ' is-yes' : port === 'no' ? ' is-no' : '') + (dim ? ' is-dim' : '');
                if (chipCls !== rec.chipCls) { rec.chipCls = chipCls; rec.chip.className = chipCls; }
                if (geo.mx !== rec.cx || geo.my !== rec.cy) {
                    rec.cx = geo.mx; rec.cy = geo.my;
                    rec.chip.style.transform = 'translate(' + geo.mx.toFixed(1) + 'px,' + geo.my.toFixed(1) + 'px) translate(-50%,-50%)';
                }
            });
            if (seen) {
                Array.from(edgeEls.keys()).forEach(function (id) {
                    if (!seen.has(id)) { removeEdgeRec(edgeEls.get(id)); edgeEls.delete(id); }
                });
            }
        }

        /* ====================================================================
           SÉLECTION
           ==================================================================== */
        function emitSelection() {
            const ids = Array.from(selection);
            LP.bus.emit(LP.EV.SELECTION, { projectId: projectId, nodeIds: ids, source: 'canvas' });
            emit('select', ids);
        }
        function notifyUiSync() {
            uiSyncCbs.forEach(function (fn) { try { fn(); } catch (_) {} });
        }
        function setSelection(ids, o) {
            o = o || {};
            const p = P();
            const nm = p ? nodeMap(p) : new Map();
            const next = o.additive ? new Set(selection) : new Set();
            toArray(ids).forEach(function (id) { if (nm.has(id)) next.add(id); });
            const changed = !sameSet(next, selection);
            selection = next;
            if (selEdge !== null && next.size > 0) { selEdge = null; schedule({ edges: true }); }
            refreshClasses();
            schedule({ mini: true });
            if (changed && !o.silent) emitSelection();
            notifyUiSync();
            return changed;
        }
        function selectEdge(id) {
            const had = selection.size > 0;
            selection = new Set();
            selEdge = id;
            refreshClasses();
            schedule({ edges: true, mini: true });
            if (had) emitSelection();
            notifyUiSync();
        }
        function clearSelection() {
            const had = selection.size > 0;
            const hadEdge = selEdge !== null;
            selection = new Set();
            selEdge = null;
            if (had || hadEdge) { refreshClasses(); schedule({ edges: true, mini: true }); }
            if (had) emitSelection();
            notifyUiSync();
        }
        function selectAll() {
            const p = P();
            if (!p) return;
            setSelection(p.graph.nodes.map(function (n) { return n.id; }));
        }

        /* ====================================================================
           MINIMAP
           ==================================================================== */
        let mmFrozen = null;
        function computeMiniMap(p) {
            const s = size();
            let x0, y0, x1, y1;
            if (p.graph.nodes.length) {
                const b = G.bounds(p.graph.nodes, heights);
                x0 = b.minX; y0 = b.minY; x1 = b.maxX; y1 = b.maxY;
            } else { x0 = 0; y0 = 0; x1 = NODE_W; y1 = NODE_W / 2; }
            const vx0 = -vp.x / vp.zoom, vy0 = -vp.y / vp.zoom;
            const vx1 = (s.w - vp.x) / vp.zoom, vy1 = (s.h - vp.y) / vp.zoom;
            if (s.w > 0 && s.h > 0) { x0 = Math.min(x0, vx0); y0 = Math.min(y0, vy0); x1 = Math.max(x1, vx1); y1 = Math.max(y1, vy1); }
            const pad = 30;
            x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
            const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
            const k = Math.min((MM_W - 8) / w, (MM_H - 8) / h);
            return { k: k, ox: (MM_W - w * k) / 2 - x0 * k, oy: (MM_H - h * k) / 2 - y0 * k, vx0: vx0, vy0: vy0, vx1: vx1, vy1: vy1 };
        }
        function drawMinimap() {
            if (!showMini) return;
            const ctx = miniCanvas.getContext('2d');
            if (!ctx) return;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, MM_W, MM_H);
            const p = P();
            if (!p) return;
            const m = mmFrozen || computeMiniMap(p);
            mmMap = m;
            const nm = nodeMap(p);
            ctx.lineWidth = 1;
            ctx.strokeStyle = root.classList.contains('is-light-canvas') ? 'rgba(71,85,105,0.45)' : 'rgba(148,163,184,0.32)';
            ctx.beginPath();
            p.graph.edges.forEach(function (e) {
                const a = nm.get(e.from), b = nm.get(e.to);
                if (!a || !b) return;
                const s = G.portAnchor(a, e.fromPort || 'right', heightOf(a)), t = G.portAnchor(b, e.toPort || 'left', heightOf(b));
                ctx.moveTo(s.x * m.k + m.ox, s.y * m.k + m.oy);
                ctx.lineTo(t.x * m.k + m.ox, t.y * m.k + m.oy);
            });
            ctx.stroke();
            p.graph.nodes.forEach(function (n) {
                const eff = stateOf(n).effective;
                const x = n.x * m.k + m.ox, y = n.y * m.k + m.oy;
                const w = Math.max(3, widthOf(n) * m.k), h = Math.max(2.5, heightOf(n) * m.k);
                ctx.globalAlpha = eff === 'skipped' ? 0.28 : eff === 'done' ? 0.55 : 0.92;
                ctx.fillStyle = (n.type === 'crm' && n.data && n.data.accentColor) ? n.data.accentColor : typeMeta(n.type).color;
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(2, h / 2)); else ctx.rect(x, y, w, h);
                ctx.fill();
                if (selection.has(n.id)) {
                    ctx.globalAlpha = 1;
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                    ctx.lineWidth = 1;
                }
            });
            ctx.globalAlpha = 1;
            const rx = m.vx0 * m.k + m.ox, ry = m.vy0 * m.k + m.oy, rw = (m.vx1 - m.vx0) * m.k, rh = (m.vy1 - m.vy0) * m.k;
            ctx.fillStyle = 'rgba(56,189,248,0.10)';
            ctx.strokeStyle = 'rgba(56,189,248,0.95)';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.rect(rx, ry, rw, rh);
            ctx.fill();
            ctx.stroke();
        }
        function onMiniDown(e) {
            if (e.button !== 0) return;
            const p = P();
            if (!p) return;
            e.preventDefault();
            e.stopPropagation();
            cancelAnim();
            mmFrozen = computeMiniMap(p);
            function moveTo(ev) {
                const r = miniCanvas.getBoundingClientRect();
                const m = mmFrozen;
                if (!m) return;
                panToWorld((ev.clientX - r.left - m.ox) / m.k, (ev.clientY - r.top - m.oy) / m.k, false);
            }
            function up() {
                window.removeEventListener('pointermove', moveTo);
                window.removeEventListener('pointerup', up);
                window.removeEventListener('pointercancel', up);
                mmFrozen = null;
                schedule({ mini: true });
            }
            moveTo(e);
            window.addEventListener('pointermove', moveTo);
            window.addEventListener('pointerup', up);
            window.addEventListener('pointercancel', up);
            cleanups.push(up);
        }
        listen(miniEl, 'pointerdown', onMiniDown);

        /* ====================================================================
           CONTRÔLES FLOTTANTS
           ==================================================================== */
        function setPressed(id, v) {
            const b = ctlBtns[id];
            if (!b) return;
            b.classList.toggle('is-active', !!v);
            b.setAttribute('aria-pressed', v ? 'true' : 'false');
        }
        function updateControls() {
            gridEl.classList.toggle('is-off', !showGrid);
            miniEl.classList.toggle('is-hidden', !showMini);
            notifyUiSync();
            if (!withControls) return;
            const p = P();
            setPressed('grid', showGrid);
            setPressed('snap', snapOn);
            setPressed('minimap', showMini);
            if (ctlBtns.undo) {
                const can = !!(p && LP.History.canUndo(projectId));
                ctlBtns.undo.disabled = !can;
                const lab = can ? LP.History.peekLabel(projectId, 'undo') : '';
                ctlBtns.undo.setAttribute('data-lp-tip', lab ? 'Annuler : ' + lab + ' (Ctrl+Z)' : 'Annuler (Ctrl+Z)');
            }
            if (ctlBtns.redo) {
                const can = !!(p && LP.History.canRedo(projectId));
                ctlBtns.redo.disabled = !can;
                const lab = can ? LP.History.peekLabel(projectId, 'redo') : '';
                ctlBtns.redo.setAttribute('data-lp-tip', lab ? 'Rétablir : ' + lab + ' (Ctrl+Y)' : 'Rétablir (Ctrl+Y)');
            }
            if (ctlBtns.layout) ctlBtns.layout.disabled = !(p && p.graph.nodes.length > 1);
            if (zoomLabel) zoomLabel.textContent = Math.round(vp.zoom * 100) + ' %';
        }
        if (controlsEl) {
            listen(controlsEl, 'click', function (e) {
                const b = e.target.closest('[data-act]');
                if (!b || b.disabled) return;
                switch (b.getAttribute('data-act')) {
                    case 'mode-select': api.setMode('select'); break;
                    case 'mode-pan': api.setMode('pan'); break;
                    case 'zoom-out': api.zoomOut(); break;
                    case 'zoom-in': api.zoomIn(); break;
                    case 'zoom-val': api.zoomTo(1, { animate: true }); break;
                    case 'fit': api.fit(); break;
                    case 'center': api.center(); break;
                    case 'undo': api.undo(); break;
                    case 'redo': api.redo(); break;
                    case 'grid': api.toggleGrid(); break;
                    case 'snap': api.toggleSnap(); break;
                    case 'minimap': api.toggleMinimap(); break;
                    case 'layout': api.autoLayout(); break;
                    default: break;
                }
            });
        }

        /* ====================================================================
           ACTIONS MÉTIER (Store / Engine)
           ==================================================================== */
        function completeNode(id, decision) {
            if (readOnly) return;
            const E = LP.Engine;
            let res;
            if (E && E.completeNode) {
                res = E.completeNode(projectId, id, { via: 'workflow', decision: decision });
            } else {
                LP.Store.updateNode(projectId, id, { status: 'done', doneAt: new Date().toISOString(), doneVia: 'workflow' }, { label: 'Terminer un nœud', source: 'canvas' });
                res = { ok: true };
            }
            if (!res || res.ok === false) {
                toast((res && res.reason) || 'Ce nœud est verrouillé : terminez d’abord les étapes qui le précèdent.', { type: 'warn' });
            }
        }
        function reopenNode(id) {
            if (readOnly) return;
            if (LP.Engine && LP.Engine.reopenNode) {
                const res = LP.Engine.reopenNode(projectId, id);
                if (res && res.ok === false) toast(res.reason || 'Impossible de rouvrir ce nœud.', { type: 'warn' });
            } else {
                LP.Store.updateNode(projectId, id, { status: 'pending', doneAt: null, doneVia: '' }, { label: 'Rouvrir un nœud', source: 'canvas' });
            }
        }
        function scheduleNode(id) {
            if (LP.AgendaView && LP.AgendaView.openScheduleDialog) LP.AgendaView.openScheduleDialog(projectId, id);
            else toast('Le module Agenda n’est pas disponible pour le moment.', { type: 'warn' });
        }
        function setStatus(id, status) {
            if (readOnly) return;
            const ids = selection.has(id) && selection.size > 1 ? Array.from(selection) : [id];
            if (ids.length > 1) {
                LP.Store.updateNodes(projectId, ids.map(function (nid) { return { id: nid, patch: { status: status } }; }), { label: 'Changement de statut', source: 'canvas' });
            } else {
                LP.Store.updateNode(projectId, id, { status: status }, { label: 'Changement de statut', source: 'canvas' });
            }
        }
        function undo() {
            if (readOnly || projectId === null) return false;
            const r = LP.History.undo(projectId);
            if (r) toast('Action annulée' + (typeof r === 'string' && r ? ' : ' + r : ''), { duration: 1700, icon: 'undo' });
            return !!r;
        }
        function redo() {
            if (readOnly || projectId === null) return false;
            const r = LP.History.redo(projectId);
            if (r) toast('Action rétablie' + (typeof r === 'string' && r ? ' : ' + r : ''), { duration: 1700, icon: 'redo' });
            return !!r;
        }
        function deleteSelection() {
            if (readOnly) return 0;
            const p = P();
            if (!p) return 0;
            if (selEdge !== null) {
                const id = selEdge;
                selEdge = null;
                const n = LP.Store.removeEdges(projectId, [id], { source: 'canvas' });
                if (n) toast('Liaison supprimée.', { icon: 'trash', duration: 6000, action: { label: 'Annuler', onClick: function () { undo(); } } });
                return n;
            }
            const ids = Array.from(selection);
            if (!ids.length) return 0;
            const n = LP.Store.removeNodes(projectId, ids, { source: 'canvas' });
            selection = new Set();
            if (n) {
                emitSelection();
                toast(n + ' nœud' + (n > 1 ? 's' : '') + ' supprimé' + (n > 1 ? 's' : '') + '.', { icon: 'trash', duration: 6000, action: { label: 'Annuler', onClick: function () { undo(); } } });
            }
            return n;
        }
        function duplicateSelection() {
            if (readOnly) return [];
            const ids = Array.from(selection);
            if (!ids.length) return [];
            const out = LP.Store.duplicateNodes(projectId, ids, { source: 'canvas' });
            if (out && out.length) setSelection(out);
            return out || [];
        }
        function copySelection() {
            const p = P();
            const ids = new Set(selection);
            if (!p || !ids.size) return false;
            clipboard = {
                nodes: p.graph.nodes.filter(function (n) { return ids.has(n.id); }).map(function (n) { return U.deepClone(n); }),
                edges: p.graph.edges.filter(function (e) { return ids.has(e.from) && ids.has(e.to); }).map(function (e) { return U.deepClone(e); })
            };
            pasteCount = 0;
            toast(clipboard.nodes.length + ' nœud' + (clipboard.nodes.length > 1 ? 's copiés' : ' copié') + '.', { duration: 1600, icon: 'copy' });
            return true;
        }
        function pasteClipboard() {
            if (readOnly || !clipboard || !clipboard.nodes.length) return [];
            pasteCount++;
            const frag = {
                nodes: clipboard.nodes.map(function (n) { return LP.resetNodeProgress(U.deepClone(n)); }),
                edges: clipboard.edges.map(function (e) { return U.deepClone(e); })
            };
            const off = 48 * pasteCount;
            const res = LP.Store.mergeGraph(projectId, frag, { offsetX: off, offsetY: off, label: 'Collage', record: true });
            if (res && res.nodeIds.length) { setSelection(res.nodeIds); ensureVisible(res.nodeIds[0]); }
            return res ? res.nodeIds : [];
        }
        function nudge(dx, dy, big) {
            if (readOnly || !selection.size) return false;
            const p = P();
            if (!p) return false;
            const gs = gridSize();
            const step = (big ? 5 : 1) * (snapOn ? gs : Math.max(1, Math.round(gs / 4)));
            LP.History.record(projectId, 'Déplacement', { coalesceKey: 'nudge' });
            const moves = p.graph.nodes.filter(function (n) { return selection.has(n.id); }).map(function (n) { return { id: n.id, x: n.x + dx * step, y: n.y + dy * step }; });
            ownMove = true;
            try { LP.Store.moveNodes(projectId, moves, { record: false, snap: false, source: 'canvas' }); } finally { ownMove = false; }
            applyPositions(selection);
            renderEdges(selection);
            schedule({ mini: true });
            return true;
        }
        function alignSelection(how) {
            if (readOnly) return false;
            const p = P();
            if (!p) return false;
            const list = p.graph.nodes.filter(function (n) { return selection.has(n.id); });
            const dist = how === 'distribute-h' || how === 'distribute-v';
            if (list.length < (dist ? 3 : 2)) {
                toast(dist ? 'Sélectionnez au moins trois nœuds pour les répartir.' : 'Sélectionnez au moins deux nœuds pour les aligner.', { type: 'warn' });
                return false;
            }
            const H = function (n) { return heightOf(n); };
            const moves = [];
            let minX = Infinity, maxR = -Infinity, minY = Infinity, maxB = -Infinity, sumCy = 0;
            list.forEach(function (n) {
                minX = Math.min(minX, n.x); maxR = Math.max(maxR, n.x + widthOf(n));
                minY = Math.min(minY, n.y); maxB = Math.max(maxB, n.y + H(n)); sumCy += n.y + H(n) / 2;
            });
            switch (how) {
                case 'left': list.forEach(function (n) { moves.push({ id: n.id, x: minX, y: n.y }); }); break;
                case 'right': list.forEach(function (n) { moves.push({ id: n.id, x: maxR - widthOf(n), y: n.y }); }); break;
                case 'hcenter': list.forEach(function (n) { moves.push({ id: n.id, x: (minX + maxR) / 2 - widthOf(n) / 2, y: n.y }); }); break;
                case 'top': list.forEach(function (n) { moves.push({ id: n.id, x: n.x, y: minY }); }); break;
                case 'bottom': list.forEach(function (n) { moves.push({ id: n.id, x: n.x, y: maxB - H(n) }); }); break;
                case 'vcenter': {
                    const cy = sumCy / list.length;
                    list.forEach(function (n) { moves.push({ id: n.id, x: n.x, y: cy - H(n) / 2 }); });
                    break;
                }
                case 'distribute-h': {
                    const s = list.slice().sort(function (a, b) { return a.x - b.x; });
                    const step = (s[s.length - 1].x - s[0].x) / (s.length - 1);
                    s.forEach(function (n, i) { moves.push({ id: n.id, x: s[0].x + step * i, y: n.y }); });
                    break;
                }
                case 'distribute-v': {
                    const s = list.slice().sort(function (a, b) { return a.y - b.y; });
                    const total = (s[s.length - 1].y + H(s[s.length - 1])) - s[0].y;
                    const gap = (total - U.sum(s, H)) / (s.length - 1);
                    let y = s[0].y;
                    s.forEach(function (n) { moves.push({ id: n.id, x: n.x, y: y }); y += H(n) + gap; });
                    break;
                }
                default: return false;
            }
            LP.History.record(projectId, 'Alignement');
            ownMove = true;
            try { LP.Store.moveNodes(projectId, moves, { record: false, snap: false, source: 'canvas' }); } finally { ownMove = false; }
            applyPositions();
            renderEdges();
            schedule({ mini: true });
            emit('change', 'align');
            return true;
        }
        function editEdgeLabel(id) {
            if (readOnly) return;
            const p = P();
            const e = p && G.edge(p, id);
            if (!e || !LP.ui || !LP.ui.prompt) return;
            LP.ui.prompt('Texte affiché au milieu de la liaison (laisser vide pour retirer l’étiquette).', {
                title: 'Étiqueter la liaison', value: e.label || '', required: false, placeholder: 'Ex. : si validé, plan B…', icon: 'edit', okLabel: 'Enregistrer'
            }).then(function (v) {
                if (v === null || v === undefined || destroyed) return;
                if (v !== (e.label || '')) LP.Store.updateEdge(projectId, id, { label: v }, { source: 'canvas' });
            });
        }
        function startRename(id) {
            if (readOnly) return false;
            const p = P();
            const n = p && G.node(p, id);
            const rec = nodeEls.get(id);
            if (!n || !rec || renaming) return false;
            const titleEl = rec.el.querySelector('.lp-node-title');
            if (!titleEl) return false;
            renaming = id;
            const input = U.el('textarea', { class: 'lp-node-rename', rows: '2', 'aria-label': 'Titre du nœud', maxlength: '200' });
            input.value = n.title || '';
            titleEl.textContent = '';
            titleEl.classList.add('is-editing');
            titleEl.appendChild(input);
            let finished = false;
            function finish(commit) {
                if (finished) return;
                finished = true;
                const val = input.value.trim();
                renaming = null;
                rec.html = null;
                if (commit && val && val !== n.title) LP.Store.updateNode(projectId, id, { title: val }, { label: 'Renommage', source: 'canvas' });
                else schedule({ nodes: true });
                if (!destroyed) { try { rec.el.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
            }
            input.addEventListener('keydown', function (e) {
                e.stopPropagation();
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); finish(true); }
                else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
            });
            input.addEventListener('blur', function () { finish(true); });
            input.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
            input.focus();
            input.select();
            return true;
        }
        function ensureVisible(id) {
            const p = P();
            const n = p && G.node(p, id);
            const s = size();
            if (!n || s.w <= 0) return;
            const nw = widthOf(n);
            const sx = n.x * vp.zoom + vp.x, sy = n.y * vp.zoom + vp.y, w = nw * vp.zoom, h = heightOf(n) * vp.zoom, m = 40;
            if (sx < m || sy < m || sx + w > s.w - m || sy + h > s.h - m - (withControls ? 60 : 0)) panToWorld(n.x + nw / 2, n.y + heightOf(n) / 2, true);
        }
        function freeNear(x, y, h, wReq) {
            const p = P();
            const wNew = wReq || NODE_W;
            if (!p) return { x: x, y: y };
            let yy = y;
            for (let i = 0; i < 14; i++) {
                const hit = p.graph.nodes.some(function (n) {
                    const nw = widthOf(n);
                    return x < n.x + nw + 24 && x + wNew + 24 > n.x && yy < n.y + heightOf(n) + 24 && yy + h + 24 > n.y;
                });
                if (!hit) break;
                yy += h + 36;
            }
            return { x: x, y: yy };
        }
        function createNode(type, o) {
            if (readOnly) return null;
            const p = P();
            if (!p || !LP.NODE_TYPES[type]) return null;
            o = o || {};
            const est = G.NODE_H_EST[type] || LP.NODE_MIN_H;
            let x = o.x !== undefined ? o.x : (o.cx !== undefined ? o.cx - NODE_W / 2 : 0);
            let y = o.y !== undefined ? o.y : (o.cy !== undefined ? o.cy - est / 2 : 0);
            if (o.avoid) { const f = freeNear(x, y, est); x = f.x; y = f.y; }
            const connect = o.connect || null;
            const partial = Object.assign({}, o.partial || {}, { type: type, x: x, y: y });
            const node = LP.Store.addNode(projectId, partial, {
                source: 'canvas',
                snap: snapOn,
                connectFrom: (connect && connect.from) ? connect.from : undefined,
                connectPort: (connect && connect.from) ? connect.port : undefined,
                connectToPort: (connect && connect.from) ? connect.toPort : undefined
            });
            if (!node) return null;
            if (connect && connect.to) {
                LP.Store.addEdge(projectId, {
                    from: node.id,
                    fromPort: connect.fromPort || 'right',
                    to: connect.to,
                    toPort: connect.toPort || 'left'
                }, { record: false, source: 'canvas' });
            }
            if (o.autoPyramid || (!o.fromLibrary && connect && connect.port === 'bottom')) {
                LP.Store.autoLayout(projectId, heights, { record: false, source: 'canvas' });
            }
            setSelection([node.id]);
            if (connect) {
                const e = P().graph.edges.filter(function (ed) { return ed.from === connect.from && ed.to === node.id; })[0];
                if (e) emit('connect', e);
            }
            if (o.fromLibrary) focusNode(node.id,{fitBlock:true});
            else if (o.autoPyramid) whenSized(function () { fit(); });
            else ensureVisible(node.id);
            return node;
        }

        /* ---- Actions interactives directement sur la carte ---- */
        function focusInlineStep(nodeId) {
            requestAnimationFrame(function () {
                const rec = nodeEls.get(nodeId);
                const inp = rec && rec.el.querySelector('.lp-nc-inline-in');
                if (!inp) return;
                inp.focus();
                if (!inp._bound) {
                    inp._bound = true;
                    inp.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
                    inp.addEventListener('dblclick', function (ev) { ev.stopPropagation(); });
                    inp.addEventListener('keydown', function (ev) {
                        ev.stopPropagation();
                        if (ev.key === 'Enter') { ev.preventDefault(); commitInlineStep(nodeId, true); }
                        else if (ev.key === 'Escape') { ev.preventDefault(); addingStepId = null; schedule({ nodes: true }); }
                    });
                }
            });
        }
        function openInlineStep(nodeId) {
            if (readOnly) return;
            addingStepId = nodeId;
            renderNodes();
            const rec = nodeEls.get(nodeId);
            if (rec && rec.el && rec.el.offsetHeight > 0) heights[nodeId] = rec.el.offsetHeight;
            schedule({ edges: true, mini: true });
            focusInlineStep(nodeId);
        }
        function commitInlineStep(nodeId, keepOpen) {
            const rec = nodeEls.get(nodeId);
            const inp = rec && rec.el.querySelector('.lp-nc-inline-in');
            const txt = inp ? inp.value.trim() : '';
            const p = P(), n = p && G.node(p, nodeId);
            if (!n) { addingStepId = null; schedule({ nodes: true }); return; }
            if (!txt) {
                if (!keepOpen) { addingStepId = null; schedule({ nodes: true }); }
                else if (inp) inp.focus();
                return;
            }
            const nextList = (Array.isArray(n.checklist) ? n.checklist.slice() : []).concat([{ id: U.uid('c'), text: txt, done: false }]);
            LP.Store.updateNode(projectId, nodeId, { checklist: nextList }, { label: 'Ajout d’une sous-étape', source: 'canvas' });
            addingStepId = keepOpen ? nodeId : null;
            renderNodes();
            const updatedRec = nodeEls.get(nodeId);
            if (updatedRec && updatedRec.el && updatedRec.el.offsetHeight > 0) {
                heights[nodeId] = updatedRec.el.offsetHeight;
            }
            if (p.graph.nodes.length > 1) {
                LP.Store.autoLayout(projectId, heights, { record: false, source: 'canvas' });
                renderNodes();
            }
            schedule({ edges: true, mini: true });
            if (keepOpen) focusInlineStep(nodeId);
        }
        function toggleCardCheck(nodeId, cid) {
            if (readOnly) return;
            const p = P(), n = p && G.node(p, nodeId);
            if (!n || !Array.isArray(n.checklist)) return;
            const nextList = n.checklist.map(function (c) {
                return String(c.id) === String(cid) ? Object.assign({}, c, { done: !c.done }) : c;
            });
            LP.Store.updateNode(projectId, nodeId, { checklist: nextList }, { label: 'Sous-étape cochée', source: 'canvas' });
        }
        function removeCardCheck(nodeId, cid) {
            if (readOnly) return;
            const p = P(), n = p && G.node(p, nodeId);
            if (!n || !Array.isArray(n.checklist)) return;
            const nextList = n.checklist.filter(function (c) { return String(c.id) !== String(cid); });
            LP.Store.updateNode(projectId, nodeId, { checklist: nextList }, { label: 'Suppression d’une sous-étape', source: 'canvas' });
            renderNodes();
            const updatedRec = nodeEls.get(nodeId);
            if (updatedRec && updatedRec.el && updatedRec.el.offsetHeight > 0) heights[nodeId] = updatedRec.el.offsetHeight;
            if (p.graph.nodes.length > 1) {
                LP.Store.autoLayout(projectId, heights, { record: false, source: 'canvas' });
                schedule({ nodes: true, edges: true, mini: true });
            }
        }
        function tickLoopCard(nodeId) {
            if (readOnly) return;
            const p = P(), n = p && G.node(p, nodeId);
            if (!n || n.type !== 'loop') return;
            const d = Object.assign({}, n.data || {});
            d.doneCount = (Number(d.doneCount) || 0) + 1;
            d.streak = (Number(d.streak) || 0) + 1;
            d.bestStreak = Math.max(Number(d.bestStreak) || 0, d.streak);
            const patch = { data: d };
            if (Number(d.targetCount) > 0 && d.doneCount >= Number(d.targetCount)) {
                patch.status = 'done';
                patch.doneAt = new Date().toISOString();
            }
            LP.Store.updateNode(projectId, nodeId, patch, { label: 'Répétition enregistrée', source: 'canvas' });
            toast('+1 répétition sur « ' + U.truncate(n.title, 30) + ' »', { type: 'success', icon: 'repeat' });
        }
        function openAddChildMenu(nodeId, anchorBtn) {
            const p = P(), n = p && G.node(p, nodeId);
            if (!n) return;
            const fromPort = n.type === 'gate' ? 'yes' : 'bottom';
            const r = anchorBtn.getBoundingClientRect();
            openAddMenu({
                clientX: r.left,
                clientY: r.bottom,
                cx: n.x + widthOf(n) / 2,
                cy: n.y + heightOf(n) + 140,
                avoid: true,
                autoPyramid: true,
                connect: { from: n.id, port: fromPort, toPort: 'top' }
            });
        }
        function spawnPlanBlocks(nodeId) {
            if (readOnly) return;
            const p = P(), n = p && G.node(p, nodeId);
            if (!n || !Array.isArray(n.checklist) || !n.checklist.length) return;
            const existingTitles = new Set(G.successors(p, n.id).map(function (s) { return (s.title || '').trim().toLowerCase(); }));
            const toCreate = n.checklist.filter(function (c) { return c && c.text && !existingTitles.has(c.text.trim().toLowerCase()); });
            if (!toCreate.length) {
                toast('Ces étapes sont déjà déployées en blocs.', { icon: 'info' });
                return;
            }
            LP.History.record(projectId, 'Déploiement du plan en blocs');
            LP.History.suspend();
            let count = 0;
            try {
                toCreate.forEach(function (c) {
                    const created = LP.Store.addNode(projectId, {
                        type: 'action',
                        title: c.text.trim(),
                        status: c.done ? 'done' : 'pending',
                        priority: 'high',
                        durationMin: 60,
                        weight: 10
                    }, { connectFrom: n.id, connectPort: 'bottom', connectToPort: 'top', record: false, source: 'canvas' });
                    if (created) count++;
                });
            } finally {
                LP.History.resume();
            }
            LP.Store.autoLayout(projectId, heights, { record: false, source: 'canvas' });
            schedule({ nodes: true, edges: true, mini: true });
            whenSized(function () { fit(); });
            toast(count + ' bloc' + (count > 1 ? 's Action créés' : ' Action créé') + ' depuis le plan.', { type: 'success', icon: 'bolt' });
        }
        function pushNodeToGeneralTodo(p, n) {
            if (!p || !n) return;
            const prioMap = { critical: 'urgent', high: 'important', normal: 'normal', low: 'bonus' };
            const taskObj = {
                id: Date.now() + Math.floor(Math.random() * 10000),
                text: n.title || 'Action projet',
                status: prioMap[n.priority] || 'normal',
                done: false,
                priority: n.priority === 'critical' ? 'urgent' : (n.priority || 'normal'),
                space: U.truncate(p.title || 'Projet', 26),
                tag: 'PROJET',
                dueDate: U.isISO(n.dueDate) ? n.dueDate : (U.isISO(p.deadline) ? p.deadline : U.todayISO()),
                notes: n.note || ('Projet : ' + (p.title || '')),
                subtasks: (Array.isArray(n.checklist) ? n.checklist : []).map(function (c) { return { id: c.id || U.uid('st'), text: c.text, done: !!c.done }; }),
                starred: n.priority === 'critical',
                trashed: false,
                createdAt: new Date().toISOString()
            };
            let ok = false;
            try {
                if (typeof window.ensureGeneralTodosArray === 'function') {
                    window.ensureGeneralTodosArray().unshift(taskObj);
                    if (typeof window.saveToStorage === 'function') window.saveToStorage();
                    if (typeof window.renderCalendarGeneralTodo === 'function') window.renderCalendarGeneralTodo(false);
                    ok = true;
                }
            } catch (err) { /* ignore */ }
            if (!ok && window.localStorage) {
                try {
                    const raw = window.localStorage.getItem('my_life_os_data');
                    const data = raw ? JSON.parse(raw) : { generalTodos: [] };
                    if (!Array.isArray(data.generalTodos)) data.generalTodos = [];
                    data.generalTodos.unshift(taskObj);
                    window.localStorage.setItem('my_life_os_data', JSON.stringify(data));
                    ok = true;
                } catch (err) { /* ignore */ }
            }
            if (ok) toast('Envoyé dans la To-Do Liste Générale !', { type: 'success', icon: 'check-circle' });
        }

        /* ====================================================================
           MODALE DE CONFIGURATION D'UNE NOUVELLE CARTE AVANT AJOUT
           ==================================================================== */
        const SIDE_LABELS = {
            top: 'Haut',
            right: 'Droite',
            bottom: 'Bas',
            left: 'Gauche',
            yes: 'Droite (Oui)',
            no: 'Droite (Non)',
            out: 'Droite',
            in: 'Gauche'
        };

        function positionNearLinked(sourceNode, fromPort, estH) {
            const sh = heightOf(sourceNode);
            const padX = 96, padY = 72;
            const fp = G.normalizePort(fromPort);
            if (fp === 'top') return { x: sourceNode.x, y: sourceNode.y - estH - padY };
            if (fp === 'bottom') return { x: sourceNode.x, y: sourceNode.y + sh + padY };
            if (fp === 'left') return { x: sourceNode.x - NODE_W - padX, y: sourceNode.y };
            const a = G.portAnchor(sourceNode, fromPort, sh);
            return { x: a.x + padX, y: a.y - estH / 2 };
        }

        function openConfigureNodeModal(type, o) {
            if (readOnly) return;
            const p = P();
            const meta = typeMeta(type);
            if (!p || !meta) return;
            o = o || {};
            if (!LP.ui || !LP.ui.openModal) { createNode(type, o); return; }

            const form = U.el('div', { class: 'lp-cfg-form' });
            const banner = U.el('div', { class: 'lp-cfg-banner' });
            banner.style.setProperty('--nc', meta.color);
            banner.innerHTML = '<span class="lp-cfg-banner-ico">' + ic(meta.icon, 18) + '</span>' +
                '<div class="lp-cfg-banner-txt"><strong>' + U.esc(meta.label) + '</strong><span>' + U.esc(meta.description) + '</span></div>';
            form.appendChild(banner);

            function mkField(label, inputEl, hint, cls) {
                const w = U.el('label', { class: 'lp-field lp-cfg-field' + (cls ? ' ' + cls : '') });
                w.appendChild(U.el('span', { class: 'lp-field-label', text: label }));
                w.appendChild(inputEl);
                if (hint) w.appendChild(U.el('span', { class: 'lp-field-hint', text: hint }));
                return w;
            }

            /* Titre */
            const titleIn = U.el('input', { class: 'lp-input', type: 'text', placeholder: meta.defaultTitle, maxlength: '200' });
            titleIn.value = meta.defaultTitle;
            const titleErr = U.el('span', { class: 'lp-field-error' });
            const titleWrap = mkField('Titre de la carte', titleIn);
            titleWrap.appendChild(titleErr);
            form.appendChild(titleWrap);

            /* Note / Description */
            const noteIn = U.el('textarea', { class: 'lp-input lp-textarea', rows: '2', placeholder: 'Détails, critères de réussite, contexte…' });
            form.appendChild(mkField('Description / Note', noteIn));

            /* Paramètres communs : masqués sur les blocs de cadrage pour rester ultra-épuré */
            const isFramingType = (type === 'objective' || type === 'constraint' || type === 'resource' || type === 'strategy' || type === 'note');
            const rowCommon = U.el('div', { class: isFramingType ? 'lp-cfg-grid-2' : 'lp-cfg-grid-4' });
            const prioIn = U.el('select', { class: 'lp-input lp-select' });
            [['low', 'Basse'], ['normal', 'Normale'], ['high', 'Haute'], ['critical', 'Critique']].forEach(function (it) {
                prioIn.appendChild(U.el('option', { value: it[0], text: it[1] }));
            });
            prioIn.value = 'normal';
            const durIn = U.el('input', { class: 'lp-input', type: 'number', min: '0', max: '9999', step: '5' });
            durIn.value = String(meta.defaultDuration || 0);
            const wgtIn = U.el('input', { class: 'lp-input', type: 'number', min: '1', max: '100', step: '1' });
            wgtIn.value = String(meta.defaultWeight || 10);
            const dueIn = U.el('input', { class: 'lp-input', type: 'date' });
            if (!isFramingType) {
                rowCommon.appendChild(mkField('Priorité', prioIn));
                rowCommon.appendChild(mkField('Durée (min)', durIn));
                rowCommon.appendChild(mkField('Poids (%)', wgtIn));
                rowCommon.appendChild(mkField('Échéance', dueIn));
                form.appendChild(rowCommon);
            } else if (type === 'objective') {
                rowCommon.appendChild(mkField('Priorité', prioIn));
                rowCommon.appendChild(mkField('Échéance cible', dueIn));
                form.appendChild(rowCommon);
            }

            /* Champs spécifiques selon le type de carte */
            const spec = {};
            const specBox = U.el('div', { class: 'lp-cfg-section' });
            specBox.appendChild(U.el('div', { class: 'lp-cfg-section-title', text: 'Paramètres — ' + meta.short }));
            if (type === 'objective') {
                const g3 = U.el('div', { class: 'lp-cfg-grid-3' });
                spec.kpiLabel = U.el('input', { class: 'lp-input', type: 'text', value: 'Cible', placeholder: 'Ex. Clients, Revenus, Pages…' });
                spec.kpiTarget = U.el('input', { class: 'lp-input', type: 'number', min: '1', value: '100' });
                spec.kpiUnit = U.el('input', { class: 'lp-input', type: 'text', value: '%', placeholder: '%, €, clients…' });
                g3.appendChild(mkField('Indicateur mesurable', spec.kpiLabel));
                g3.appendChild(mkField('Valeur cible', spec.kpiTarget));
                g3.appendChild(mkField('Unité', spec.kpiUnit));
                specBox.appendChild(g3);
                spec.checklist = U.el('textarea', { class: 'lp-input lp-textarea', rows: '2', placeholder: 'Critères clés de réussite (1 par ligne, optionnel)…' });
                specBox.appendChild(mkField('Critères de réussite', spec.checklist));
            } else if (type === 'constraint') {
                const g2 = U.el('div', { class: 'lp-cfg-grid-2' });
                spec.category = U.el('select', { class: 'lp-input lp-select' });
                ['Temps & Agenda', 'Budget & Coûts', 'Périmètre & Règles', 'Qualité & Standards', 'Technique'].forEach(function (lbl) {
                    spec.category.appendChild(U.el('option', { value: lbl, text: lbl }));
                });
                spec.limitValue = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Ex. Max 500 € · 1h30/jour · Zéro dette' });
                g2.appendChild(mkField('Type de contrainte', spec.category));
                g2.appendChild(mkField('Limite stricte', spec.limitValue));
                specBox.appendChild(g2);
                spec.checklist = U.el('textarea', { class: 'lp-input lp-textarea', rows: '3', placeholder: 'Une contrainte ou règle par ligne…' });
                specBox.appendChild(mkField('Liste des contraintes à respecter', spec.checklist));
            } else if (type === 'resource') {
                const g2 = U.el('div', { class: 'lp-cfg-grid-2' });
                spec.category = U.el('select', { class: 'lp-input lp-select' });
                ['Outils & Logiciels', 'Budget & Capital', 'Compétences & Savoirs', 'Contacts & Équipe', 'Documents & Liens'].forEach(function (lbl) {
                    spec.category.appendChild(U.el('option', { value: lbl, text: lbl }));
                });
                spec.budget = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Ex. 1 000 € dispo · Suite IA prête' });
                g2.appendChild(mkField('Catégorie', spec.category));
                g2.appendChild(mkField('Disponibilité / Budget', spec.budget));
                specBox.appendChild(g2);
                spec.checklist = U.el('textarea', { class: 'lp-input lp-textarea', rows: '3', placeholder: 'Une ressource par ligne (outils, contacts, budget…)' });
                specBox.appendChild(mkField('Liste des ressources', spec.checklist));
            } else if (type === 'strategy') {
                const g2 = U.el('div', { class: 'lp-cfg-grid-2' });
                spec.lever = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Ex. Offre, Acquisition, Produit, Plan A…' });
                spec.planB = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Alternative si blocage (optionnel)…' });
                g2.appendChild(mkField('Axe / Levier stratégique', spec.lever));
                g2.appendChild(mkField('Plan B', spec.planB));
                specBox.appendChild(g2);
                spec.checklist = U.el('textarea', { class: 'lp-input lp-textarea', rows: '3', placeholder: 'Les grandes étapes de ce plan (1 par ligne)…' });
                specBox.appendChild(mkField('Étapes du plan', spec.checklist));
            } else if (type === 'note') {
                spec.tag = U.el('input', { class: 'lp-input', type: 'text', value: 'Idée', placeholder: 'Ex. Idée, Inspiration, Rappel, Lien…' });
                specBox.appendChild(mkField('Étiquette', spec.tag));
                spec.checklist = U.el('textarea', { class: 'lp-input lp-textarea', rows: '2', placeholder: 'Points clés (1 par ligne, optionnel)…' });
                specBox.appendChild(mkField('Liste de points', spec.checklist));
            } else if (type === 'trigger') {
                const g2 = U.el('div', { class: 'lp-cfg-grid-2' });
                spec.kind = U.el('select', { class: 'lp-input lp-select' });
                spec.kind.appendChild(U.el('option', { value: 'milestone', text: 'Jalon intermédiaire' }));
                spec.kind.appendChild(U.el('option', { value: 'start', text: 'Point de départ' }));
                spec.milestoneLabel = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Ex. : Coup d’envoi, Phase 1…' });
                g2.appendChild(mkField('Nature', spec.kind));
                g2.appendChild(mkField('Libellé du jalon', spec.milestoneLabel));
                specBox.appendChild(g2);
            } else if (type === 'action') {
                spec.checklist = U.el('textarea', { class: 'lp-input lp-textarea', rows: '3', placeholder: 'Une sous-tâche par ligne (optionnel)…' });
                specBox.appendChild(mkField('Sous-tâches / Checklist initiale', spec.checklist));
            } else if (type === 'gate') {
                spec.question = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Ex. : Le prototype est-il validé ?' });
                specBox.appendChild(mkField('Question de décision', spec.question));
                const g2 = U.el('div', { class: 'lp-cfg-grid-2' });
                spec.yesLabel = U.el('input', { class: 'lp-input', type: 'text', value: 'Oui', placeholder: 'Branche Oui' });
                spec.noLabel = U.el('input', { class: 'lp-input', type: 'text', value: 'Non', placeholder: 'Branche Non' });
                g2.appendChild(mkField('Sortie Oui', spec.yesLabel));
                g2.appendChild(mkField('Sortie Non', spec.noLabel));
                specBox.appendChild(g2);
            } else if (type === 'loop') {
                const g2 = U.el('div', { class: 'lp-cfg-grid-2' });
                spec.cadence = U.el('select', { class: 'lp-input lp-select' });
                [['daily', 'Quotidienne'], ['weekly', 'Hebdomadaire'], ['monthly', 'Mensuelle']].forEach(function (it) {
                    spec.cadence.appendChild(U.el('option', { value: it[0], text: it[1] }));
                });
                spec.cadence.value = 'weekly';
                spec.targetCount = U.el('input', { class: 'lp-input', type: 'number', min: '1', max: '999', value: '12' });
                g2.appendChild(mkField('Cadence', spec.cadence));
                g2.appendChild(mkField('Objectif de cycles', spec.targetCount));
                specBox.appendChild(g2);
            } else if (type === 'blocker') {
                const g2 = U.el('div', { class: 'lp-cfg-grid-2' });
                spec.friction = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Ex. : Manque de temps, dépendance externe…' });
                spec.severity = U.el('select', { class: 'lp-input lp-select' });
                [['low', 'Faible'], ['medium', 'Moyenne'], ['high', 'Élevée'], ['critical', 'Critique']].forEach(function (it) {
                    spec.severity.appendChild(U.el('option', { value: it[0], text: it[1] }));
                });
                spec.severity.value = 'medium';
                g2.appendChild(mkField('Friction / Risque identifié', spec.friction));
                g2.appendChild(mkField('Sévérité', spec.severity));
                specBox.appendChild(g2);
                spec.mitigation = U.el('textarea', { class: 'lp-input lp-textarea', rows: '2', placeholder: 'Plan B ou action préventive pour lever ce blocage…' });
                specBox.appendChild(mkField('Stratégie de contournement', spec.mitigation));
            } else if (type === 'outcome') {
                spec.deliverable = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Ex. : 10 premiers clients, MVP livré…' });
                specBox.appendChild(mkField('Livrable attendu', spec.deliverable));
                const g3 = U.el('div', { class: 'lp-cfg-grid-3' });
                spec.kpiLabel = U.el('input', { class: 'lp-input', type: 'text', placeholder: 'Ex. : Revenu, Avancement' });
                spec.kpiTarget = U.el('input', { class: 'lp-input', type: 'number', min: '1', value: '100' });
                spec.kpiUnit = U.el('input', { class: 'lp-input', type: 'text', value: '%', placeholder: '%, €, clients…' });
                g3.appendChild(mkField('Indicateur KPI', spec.kpiLabel));
                g3.appendChild(mkField('Cible', spec.kpiTarget));
                g3.appendChild(mkField('Unité', spec.kpiUnit));
                specBox.appendChild(g3);
            }
            form.appendChild(specBox);

            /* Liaison initiale */
            let linkNodeSel = null, linkFromSel = null, linkToSel = null;
            if (o.connect && (o.connect.from || o.connect.to)) {
                const refId = o.connect.from || o.connect.to;
                const srcN = G.node(p, refId);
                if (srcN) {
                    const pill = U.el('div', { class: 'lp-cfg-link-pill' });
                    pill.innerHTML = ic('link', 14) + '<span>Reliée directement à <b>' + U.esc(srcN.title || 'Carte') + '</b></span>';
                    form.appendChild(pill);
                }
            } else if (p.graph.nodes.length > 0) {
                const linkSec = U.el('div', { class: 'lp-cfg-section' });
                linkSec.appendChild(U.el('div', { class: 'lp-cfg-section-title', text: 'Relier à une carte existante (optionnel)' }));
                const gLink = U.el('div', { class: 'lp-cfg-grid-3' });
                linkNodeSel = U.el('select', { class: 'lp-input lp-select' });
                linkNodeSel.appendChild(U.el('option', { value: '', text: '— Aucune (carte libre) —' }));
                p.graph.nodes.forEach(function (ex) {
                    linkNodeSel.appendChild(U.el('option', { value: ex.id, text: U.truncate(ex.title || 'Sans titre', 42) }));
                });
                linkFromSel = U.el('select', { class: 'lp-input lp-select', disabled: 'disabled' });
                linkToSel = U.el('select', { class: 'lp-input lp-select', disabled: 'disabled' });
                function fillSideOptions(sel, nodeType) {
                    sel.textContent = '';
                    const list = nodeType === 'gate'
                        ? [['yes', 'Droite (Oui)', 'yes'], ['no', 'Droite (Non)', 'no'], ['top', 'Haut', 'top'], ['bottom', 'Bas', 'bottom'], ['left', 'Gauche', 'left']]
                        : [['right', 'Droite', 'right'], ['bottom', 'Bas', 'bottom'], ['top', 'Haut', 'top'], ['left', 'Gauche', 'left']];
                    list.forEach(function (it) { sel.appendChild(U.el('option', { value: it[2], text: it[1] })); });
                }
                fillSideOptions(linkFromSel, 'action');
                fillSideOptions(linkToSel, type);
                linkToSel.value = 'left';
                linkNodeSel.addEventListener('change', function () {
                    const chosen = G.node(p, linkNodeSel.value);
                    const has = !!chosen;
                    linkFromSel.disabled = !has;
                    linkToSel.disabled = !has;
                    if (chosen) {
                        fillSideOptions(linkFromSel, chosen.type);
                        const fp = chosen.type === 'gate' ? 'yes' : 'bottom';
                        linkFromSel.value = fp;
                        linkToSel.value = 'top';
                    }
                });
                linkFromSel.addEventListener('change', function () {
                    const opp = G.OPPOSITE_PORT[linkFromSel.value] || 'left';
                    if (Array.prototype.some.call(linkToSel.options, function (op) { return op.value === opp; })) linkToSel.value = opp;
                });
                gLink.appendChild(mkField('Depuis la carte', linkNodeSel));
                gLink.appendChild(mkField('Côté départ', linkFromSel));
                gLink.appendChild(mkField('Côté arrivée', linkToSel));
                linkSec.appendChild(gLink);
                form.appendChild(linkSec);
            }

            function submit() {
                const title = titleIn.value.trim();
                if (!title) {
                    titleErr.textContent = 'Veuillez saisir un titre pour cette carte.';
                    titleIn.focus();
                    return false;
                }
                titleErr.textContent = '';
                const data = LP.defaultNodeData(type);
                const partial = {
                    title: title,
                    note: noteIn.value.trim(),
                    priority: prioIn.value || 'normal',
                    durationMin: Math.max(0, parseInt(durIn.value, 10) || 0),
                    weight: U.clamp(parseInt(wgtIn.value, 10) || meta.defaultWeight || 10, 1, 100),
                    dueDate: dueIn.value || '',
                    data: data
                };
                if (type === 'objective') {
                    data.kpiLabel = spec.kpiLabel.value.trim() || 'Cible';
                    data.kpiTarget = Math.max(1, Number(spec.kpiTarget.value) || 100);
                    data.kpiUnit = spec.kpiUnit.value.trim() || '%';
                    data.vision = noteIn.value.trim();
                    const lines = spec.checklist.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
                    partial.checklist = lines.map(function (txt) { return { text: txt, done: false }; });
                } else if (type === 'constraint') {
                    data.category = spec.category.value || 'Temps & Budget';
                    data.limitValue = spec.limitValue.value.trim();
                    const lines = spec.checklist.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
                    partial.checklist = lines.map(function (txt) { return { text: txt, done: false }; });
                } else if (type === 'resource') {
                    data.category = spec.category.value || 'Outils & Logiciels';
                    data.budget = spec.budget.value.trim();
                    const lines = spec.checklist.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
                    partial.checklist = lines.map(function (txt) { return { text: txt, done: false }; });
                } else if (type === 'strategy') {
                    data.lever = spec.lever.value.trim() || 'Plan principal';
                    data.planB = spec.planB.value.trim();
                    const lines = spec.checklist.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
                    partial.checklist = lines.map(function (txt) { return { text: txt, done: false }; });
                } else if (type === 'note') {
                    data.tag = spec.tag.value.trim() || 'Idée';
                    const lines = spec.checklist.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
                    partial.checklist = lines.map(function (txt) { return { text: txt, done: false }; });
                } else if (type === 'trigger') {
                    data.kind = spec.kind.value || 'milestone';
                    data.milestoneLabel = spec.milestoneLabel.value.trim();
                    data.targetDate = dueIn.value || '';
                } else if (type === 'action') {
                    const lines = spec.checklist.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
                    partial.checklist = lines.map(function (txt) { return { text: txt, done: false }; });
                } else if (type === 'gate') {
                    data.question = spec.question.value.trim();
                    data.yesLabel = spec.yesLabel.value.trim() || 'Oui';
                    data.noLabel = spec.noLabel.value.trim() || 'Non';
                } else if (type === 'loop') {
                    data.cadence = Object.assign(data.cadence || {}, { kind: spec.cadence.value || 'weekly' });
                    data.targetCount = Math.max(1, parseInt(spec.targetCount.value, 10) || 12);
                } else if (type === 'blocker') {
                    data.friction = spec.friction.value.trim();
                    data.mitigation = spec.mitigation.value.trim();
                    data.severity = spec.severity.value || 'medium';
                } else if (type === 'outcome') {
                    data.deliverable = spec.deliverable.value.trim();
                    data.kpiLabel = spec.kpiLabel.value.trim() || 'Résultat';
                    data.kpiTarget = Math.max(1, Number(spec.kpiTarget.value) || 100);
                    data.kpiUnit = spec.kpiUnit.value.trim() || '%';
                }

                const createOpts = Object.assign({}, o, { partial: partial, autoPyramid: !o.fromLibrary });
                if (!createOpts.connect && linkNodeSel && linkNodeSel.value) {
                    const srcN = G.node(P(), linkNodeSel.value);
                    const fp = linkFromSel.value || (srcN && srcN.type === 'gate' ? 'yes' : 'bottom');
                    const tp = linkToSel.value || 'top';
                    createOpts.connect = { from: linkNodeSel.value, port: fp, toPort: tp };
                    if (srcN && o.fromCenter) {
                        const est = G.NODE_H_EST[type] || LP.NODE_MIN_H;
                        const pos = positionNearLinked(srcN, fp, est);
                        createOpts.x = pos.x;
                        createOpts.y = pos.y;
                        createOpts.avoid = true;
                    }
                }
                const created = createNode(type, createOpts);
                if (created) toast('Carte « ' + U.truncate(created.title, 36) + ' » ajoutée.', { type: 'success', icon: 'plus' });
                try { root.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
                return true;
            }

            const modal = LP.ui.openModal({
                title: 'Configurer la carte',
                icon: meta.icon,
                body: form,
                width: 560,
                className: 'lp-cfg-modal',
                footer: [
                    { label: 'Annuler', kind: 'ghost', onClick: function () { try { root.focus({ preventScroll: true }); } catch (err) { /* ignore */ } } },
                    { label: 'Ajouter la carte', icon: 'plus', kind: 'primary', onClick: function () { return submit(); } }
                ]
            });

            form.addEventListener('keydown', function (ev) {
                if (ev.key === 'Enter' && ev.target.tagName !== 'TEXTAREA' && ev.target.tagName !== 'BUTTON') {
                    ev.preventDefault();
                    if (submit()) modal.close('enter');
                }
            });
            requestAnimationFrame(function () {
                try { titleIn.focus(); titleIn.select(); } catch (err) { /* ignore */ }
            });
        }

        /* ====================================================================
           MENU « AJOUTER UN NŒUD » (sélecteur de types)
           ==================================================================== */
        function closeAddMenu() {
            if (!addMenu) return;
            const m = addMenu;
            addMenu = null;
            m.cleanup();
            if (m.el.parentNode) m.el.parentNode.removeChild(m.el);
        }
        function openAddMenu(o) {
            if (readOnly) return;
            closeAddMenu();
            const connect = o.connect || null;
            const el = U.el('div', { class: 'lp-cv-addmenu lp-cv-ui', role: 'menu', 'aria-label': 'Ajouter une carte' });
            let html = '<div class="lp-cv-addmenu-head">' + (connect ? 'Ajouter et relier un bloc' : 'Ajouter un bloc au projet') + '</div>';
            const order = LP.NODE_ORDER || Object.keys(LP.NODE_TYPES);
            const stratTypes = order.filter(function (t) { return typeMeta(t).group === 'strategy'; });
            const execTypes = order.filter(function (t) { return typeMeta(t).group !== 'strategy'; });
            let kIdx = 1;
            function renderMenuRow(t) {
                const m = typeMeta(t);
                const keyTxt = kIdx <= 9 ? String(kIdx) : '';
                kIdx++;
                return '<button type="button" role="menuitem" class="lp-cv-add-item" data-type="' + t + '" style="--nc:' + m.color + '">' +
                    '<span class="lp-cv-add-ico">' + ic(m.icon, 16) + '</span>' +
                    '<span class="lp-cv-add-txt"><b>' + U.esc(m.label) + '</b><small>' + U.esc(m.description) + '</small></span>' +
                    (keyTxt ? '<kbd class="lp-cv-add-key">' + keyTxt + '</kbd>' : '') + '</button>';
            }
            if (stratTypes.length) {
                html += '<div class="lp-cv-addmenu-sec">Cadrage & Objectif</div>';
                stratTypes.forEach(function (t) { html += renderMenuRow(t); });
            }
            if (execTypes.length) {
                html += '<div class="lp-cv-addmenu-sec">Exécution & Flux</div>';
                execTypes.forEach(function (t) { html += renderMenuRow(t); });
            }
            el.innerHTML = html;
            root.appendChild(el);
            const r = root.getBoundingClientRect();
            const w = el.offsetWidth, h = el.offsetHeight;
            el.style.left = Math.max(8, Math.min(o.clientX - r.left + 8, r.width - w - 8)) + 'px';
            el.style.top = Math.max(8, Math.min(o.clientY - r.top + 8, r.height - h - 8)) + 'px';
            function choose(type) {
                closeAddMenu();
                openConfigureNodeModal(type, o);
            }
            function onClickItem(e) {
                const b = e.target.closest('.lp-cv-add-item');
                if (b && !b.disabled) choose(b.getAttribute('data-type'));
            }
            function onKey(e) {
                const items = Array.prototype.slice.call(el.querySelectorAll('.lp-cv-add-item:not(:disabled)'));
                const i = items.indexOf(document.activeElement);
                if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeAddMenu(); try { root.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
                else if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) items[(i + 1) % items.length].focus(); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) items[(i - 1 + items.length) % items.length].focus(); }
                else if (/^[1-9]$/.test(e.key)) {
                    const order = LP.NODE_ORDER || Object.keys(LP.NODE_TYPES);
                    const t = order[parseInt(e.key, 10) - 1];
                    const b = t && el.querySelector('.lp-cv-add-item[data-type="' + t + '"]');
                    if (b && !b.disabled) { e.preventDefault(); choose(t); }
                }
                e.stopPropagation();
            }
            function onDocDown(e) {
                if (el.contains(e.target)) return;
                if (o.fromFab && fabAddBtn && fabAddBtn.contains(e.target)) return;
                closeAddMenu();
            }
            function onBlur() { closeAddMenu(); }
            el.addEventListener('click', onClickItem);
            el.addEventListener('keydown', onKey);
            el.addEventListener('wheel', function (e) { e.stopPropagation(); });
            const timer = setTimeout(function () {
                document.addEventListener('pointerdown', onDocDown, true);
                window.addEventListener('blur', onBlur);
            }, 0);
            addMenu = {
                el: el,
                fromFab: !!o.fromFab,
                cleanup: function () {
                    clearTimeout(timer);
                    document.removeEventListener('pointerdown', onDocDown, true);
                    window.removeEventListener('blur', onBlur);
                }
            };
            requestAnimationFrame(function () {
                el.classList.add('is-in');
                const first = el.querySelector('.lp-cv-add-item:not(:disabled)');
                if (first) first.focus({ preventScroll: true });
            });
        }
        function openPlusMenu(btn) {
            const nodeEl = btn.closest('.lp-node');
            const p = P();
            const n = nodeEl && p && G.node(p, nodeEl.getAttribute('data-id'));
            if (!n) return;
            const rawPort = btn.getAttribute('data-port') || 'bottom';
            const port = n.type === 'gate' ? (rawPort === 'no' ? 'no' : 'yes') : 'bottom';
            const r = btn.getBoundingClientRect();
            openAddMenu({ clientX: r.right, clientY: r.top, cx: n.x + widthOf(n) / 2, cy: n.y + heightOf(n) + 140, avoid: true, autoPyramid: true, connect: { from: n.id, port: port, toPort: 'top' } });
        }
        function openCenterMenu(anchorEl, isFab) {
            const s = size();
            const c = { x: (s.w / 2 - vp.x) / vp.zoom, y: (s.h / 2 - vp.y) / vp.zoom };
            const r = anchorEl ? anchorEl.getBoundingClientRect() : root.getBoundingClientRect();
            openAddMenu({
                clientX: anchorEl ? r.left - 8 : r.left + s.w / 2 - 150,
                clientY: anchorEl ? r.bottom : r.top + s.h / 3,
                cx: c.x, cy: c.y, avoid: true, fromCenter: true, fromFab: !!isFab
            });
        }

        /* ====================================================================
           MENUS CONTEXTUELS
           ==================================================================== */
        function alignmentItems() {
            const n = selection.size;
            if (n < 2 || readOnly) return [];
            const items = [{ separator: true }, { heading: 'Alignement' },
                { label: 'Aligner à gauche', onClick: function () { alignSelection('left'); } },
                { label: 'Aligner à droite', onClick: function () { alignSelection('right'); } },
                { label: 'Centrer horizontalement', onClick: function () { alignSelection('hcenter'); } },
                { label: 'Aligner en haut', onClick: function () { alignSelection('top'); } },
                { label: 'Aligner en bas', onClick: function () { alignSelection('bottom'); } },
                { label: 'Centrer verticalement', onClick: function () { alignSelection('vcenter'); } }];
            if (n >= 3) {
                items.push({ label: 'Répartir horizontalement', onClick: function () { alignSelection('distribute-h'); } });
                items.push({ label: 'Répartir verticalement', onClick: function () { alignSelection('distribute-v'); } });
            }
            return items;
        }
        function nodeMenuItems(id) {
            const p = P();
            const n = p && G.node(p, id);
            if (!n) return [];
            const eff = stateOf(n).effective || n.status;
            const multi = selection.size > 1;
            const items = [{ label: 'Ouvrir / inspecter', icon: 'eye', shortcut: '↵', onClick: function () { emit('open', id); } }];
            if (readOnly) return items;
            if (eff === 'done') {
                items.push({ label: 'Rouvrir', icon: 'unlock', onClick: function () { reopenNode(id); } });
            } else if (n.type === 'gate') {
                items.push({ label: 'Décider : « Oui »', icon: 'check-circle', color: '#34d399', onClick: function () { completeNode(id, 'yes'); } });
                items.push({ label: 'Décider : « Non »', icon: 'x', color: '#fb923c', onClick: function () { completeNode(id, 'no'); } });
            } else if (n.type === 'blocker') {
                items.push({ label: 'Lever le risque', icon: 'check-circle', onClick: function () { completeNode(id); } });
            } else {
                items.push({ label: 'Terminer', icon: 'check-circle', onClick: function () { completeNode(id); } });
            }
            items.push({ label: 'Planifier dans l’Agenda', icon: 'calendar-plus', onClick: function () { scheduleNode(id); } });
            items.push({ separator: true });
            items.push({ heading: 'Statut' });
            [['pending', 'clock'], ['active', 'play'], ['blocked', 'lock']].forEach(function (s) {
                const meta = LP.STATUS_META[s[0]];
                items.push({ label: meta.label, icon: s[1], active: n.status === s[0], color: meta.color, onClick: function () { setStatus(id, s[0]); } });
            });
            alignmentItems().forEach(function (it) { items.push(it); });
            items.push({ separator: true });
            items.push({ heading: 'Taille de la carte' });
            [
                { label: 'Compacte (296 px · auto)', w: null, h: null },
                { label: 'Moyenne (420 × 280 px)', w: 420, h: 280 },
                { label: 'Large CRM (540 × 350 px)', w: 540, h: 350 },
                { label: 'Tableau XL (720 × 420 px)', w: 720, h: 420 },
                { label: 'Panoramique (920 × 480 px)', w: 920, h: 480 }
            ].forEach(function (sz) {
                items.push({
                    label: sz.label,
                    icon: 'fit',
                    onClick: function () {
                        LP.Store.updateNode(projectId, id, { w: sz.w, h: sz.h }, { label: 'Taille de la carte', source: 'canvas' });
                        const rec = nodeEls.get(id);
                        if (rec) { delete heights[id]; rec.w = null; rec.h = null; }
                        schedule({ nodes: true, edges: true, mini: true });
                    }
                });
            });
            items.push({ separator: true });
            items.push({ label: multi ? 'Dupliquer la sélection' : 'Dupliquer', icon: 'copy', shortcut: 'Ctrl+D', onClick: function () { duplicateSelection(); } });
            items.push({ label: multi ? 'Supprimer la sélection' : 'Supprimer', icon: 'trash', shortcut: 'Suppr', danger: true, onClick: function () { deleteSelection(); } });
            return items;
        }
        function edgeMenuItems(id) {
            if (readOnly) return [{ label: 'Ajuster à l’écran', icon: 'fit', onClick: function () { fit(); } }];
            return [
                { label: 'Étiqueter la liaison', icon: 'edit', onClick: function () { editEdgeLabel(id); } },
                { separator: true },
                { label: 'Supprimer la liaison', icon: 'trash', shortcut: 'Suppr', danger: true, onClick: function () { selectEdge(id); deleteSelection(); } }
            ];
        }
        function bgMenuItems(wx, wy) {
            const items = [];
            if (!readOnly) {
                items.push({ heading: 'Ajouter un nœud' });
                (LP.NODE_ORDER || Object.keys(LP.NODE_TYPES)).forEach(function (t) {
                    const m = typeMeta(t);
                    items.push({ label: m.label, icon: m.icon, color: m.color, onClick: function () { openConfigureNodeModal(t, { cx: wx, cy: wy }); } });
                });
                items.push({ separator: true });
                if (clipboard && clipboard.nodes.length) items.push({ label: 'Coller', icon: 'copy', shortcut: 'Ctrl+V', onClick: function () { pasteClipboard(); } });
            }
            items.push({ label: 'Tout sélectionner', icon: 'check-square', shortcut: 'Ctrl+A', onClick: function () { selectAll(); } });
            items.push({ label: 'Ajuster à l’écran', icon: 'fit', shortcut: '0', onClick: function () { fit(); } });
            if (!readOnly) items.push({ label: 'Disposition automatique', icon: 'layout', onClick: function () { autoLayout(); } });
            return items;
        }
        function onContextMenu(e) {
            const t = e.target;
            if (t.closest('.lp-cv-ui') || t.closest('.lp-node-rename')) return;
            e.preventDefault();
            closeAddMenu();
            if (gesture) return;
            const nodeEl = t.closest('.lp-node');
            const edgeEl = t.closest('[data-edge]');
            let items;
            const payload = { x: e.clientX, y: e.clientY };
            if (nodeEl) {
                const id = nodeEl.getAttribute('data-id');
                if (!selection.has(id)) setSelection([id]);
                items = nodeMenuItems(id);
                payload.nodeId = id;
            } else if (edgeEl) {
                const id = edgeEl.getAttribute('data-edge');
                selectEdge(id);
                items = edgeMenuItems(id);
                payload.edgeId = id;
            } else {
                const w = toWorld(e.clientX, e.clientY);
                items = bgMenuItems(w.x, w.y);
            }
            emit('contextmenu', payload);
            if (items.length && LP.ui && LP.ui.contextMenu) LP.ui.contextMenu(items, e.clientX, e.clientY);
        }
        listen(root, 'contextmenu', onContextMenu);


        /* ====================================================================
           GESTES POINTEUR (PAN, DRAG, MARQUEE, CONNEXION, MOLETTE)
           ==================================================================== */
        function ensureTmpPath(port) {
            if (!tmpPath) {
                tmpPath = svgEl('path', { class: 'lp-cv-edge-tmp', fill: 'none' });
                edgesSvg.appendChild(tmpPath);
            }
            const cls = 'lp-cv-edge-tmp' + (port === 'yes' ? ' is-yes' : port === 'no' ? ' is-no' : '');
            tmpPath.setAttribute('class', cls);
            const mk = port === 'yes' ? 'yes' : port === 'no' ? 'no' : 'sel';
            tmpPath.setAttribute('marker-end', 'url(#' + markerIds[mk] + ')');
            return tmpPath;
        }
        function removeTmpPath() {
            if (tmpPath && tmpPath.parentNode) tmpPath.parentNode.removeChild(tmpPath);
            tmpPath = null;
        }
        function findConnectTarget(wx, wy, fromId, fromPort) {
            const p = P();
            if (!p) return null;
            const snapR = Math.max(26, 32 / vp.zoom);
            let best = null;
            let bestScore = Infinity;
            p.graph.nodes.forEach(function (n) {
                if (n.id === fromId) return;
                const h = heightOf(n), nw = widthOf(n);
                const inside = wx >= n.x - 14 && wx <= n.x + nw + 14 && wy >= n.y - 14 && wy <= n.y + h + 14;
                const ports = G.nodePorts(n);
                let closestPort = null, closestAnchor = null, closestDist = Infinity;
                for (let i = 0; i < ports.length; i++) {
                    const tp = ports[i];
                    const a = G.portAnchor(n, tp, h);
                    const d = Math.hypot(wx - a.x, wy - a.y);
                    if (d < closestDist) {
                        closestDist = d;
                        closestPort = tp;
                        closestAnchor = a;
                    }
                }
                if (closestPort && (closestDist <= snapR || inside)) {
                    const score = closestDist <= snapR ? closestDist : closestDist + 36;
                    if (score < bestScore) {
                        bestScore = score;
                        best = {
                            node: n,
                            toPort: closestPort,
                            anchor: closestAnchor,
                            check: G.canConnect(p, fromId, fromPort, n.id, closestPort)
                        };
                    }
                }
            });
            return best;
        }
        function stopGestureRaf() {
            if (gestureRaf) { cancelAnimationFrame(gestureRaf); gestureRaf = 0; }
        }
        function updateAutoPan() {
            gestureRaf = 0;
            if (!gesture || !gesture.autoPan || destroyed) return;
            const r = root.getBoundingClientRect();
            const x = gesture.cx - r.left, y = gesture.cy - r.top;
            let dx = 0, dy = 0;
            if (x < AUTOPAN_ZONE) dx = AUTOPAN_MAX * (1 - Math.max(0, x) / AUTOPAN_ZONE);
            else if (x > r.width - AUTOPAN_ZONE) dx = -AUTOPAN_MAX * (1 - Math.max(0, r.width - x) / AUTOPAN_ZONE);
            if (y < AUTOPAN_ZONE) dy = AUTOPAN_MAX * (1 - Math.max(0, y) / AUTOPAN_ZONE);
            else if (y > r.height - AUTOPAN_ZONE) dy = -AUTOPAN_MAX * (1 - Math.max(0, r.height - y) / AUTOPAN_ZONE);
            if (dx || dy) {
                setVp(vp.x + dx, vp.y + dy, vp.zoom, { persist: false });
                if (gesture.onAutoPan) gesture.onAutoPan(dx, dy);
                gestureRaf = requestAnimationFrame(updateAutoPan);
            }
        }
        function kickAutoPan() {
            if (gesture && gesture.autoPan && !gestureRaf) gestureRaf = requestAnimationFrame(updateAutoPan);
        }
        function cancelGesture() {
            stopGestureRaf();
            if (!gesture) return;
            const g = gesture;
            gesture = null;
            if (g.unbind) g.unbind();
            removeTmpPath();
            marqueeEl.style.display = 'none';
            if (previewSel) { previewSel = null; }
            root.classList.remove('is-dragging');
            refreshClasses();
        }
        function bindGesture(g, onMove, onUp) {
            gesture = g;
            function handleMove(ev) {
                if (!gesture || gesture !== g) return;
                g.cx = ev.clientX;
                g.cy = ev.clientY;
                onMove(ev);
            }
            function handleUp(ev) {
                if (!gesture || gesture !== g) return;
                stopGestureRaf();
                if (g.unbind) g.unbind();
                gesture = null;
                onUp(ev);
            }
            g.unbind = function () {
                window.removeEventListener('pointermove', handleMove);
                window.removeEventListener('pointerup', handleUp);
                window.removeEventListener('pointercancel', handleUp);
            };
            window.addEventListener('pointermove', handleMove);
            window.addEventListener('pointerup', handleUp);
            window.addEventListener('pointercancel', handleUp);
        }

        function startPanGesture(e, clearOnClick) {
            e.preventDefault();
            cancelAnim();
            root.classList.add('is-dragging');
            const g = { type: 'pan', sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, vx: vp.x, vy: vp.y, moved: false };
            bindGesture(g, function (ev) {
                const dx = ev.clientX - g.sx, dy = ev.clientY - g.sy;
                if (!g.moved && Math.hypot(dx, dy) >= DRAG_PX) {
                    g.moved = true;
                    if (clearOnClick) clearSelection();
                    emit('pan');
                }
                if (g.moved) setVp(g.vx + dx, g.vy + dy, vp.zoom, { persist: false });
            }, function () {
                root.classList.remove('is-dragging');
                if (g.moved && projectId !== null) LP.Store.setViewport(projectId, vp);
                else if (!g.moved && clearOnClick) clearSelection();
            });
        }

        function startConnectGesture(e, nodeEl, portEl) {
            const p = P();
            const fromId = nodeEl.getAttribute('data-id');
            const fromPort = portEl.getAttribute('data-port') || 'right';
            const srcNode = p && G.node(p, fromId);
            if (!srcNode) return;
            e.preventDefault();
            e.stopPropagation();
            cancelAnim();
            const g = {
                type: 'connect', from: fromId, port: fromPort,
                sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY,
                hoverId: null, hoverPort: null, valid: false, target: null, moved: false, autoPan: true
            };
            function redraw() {
                const curP = P();
                const sn = curP && G.node(curP, g.from);
                if (!sn) return;
                const sAnchor = G.portAnchor(sn, g.port, heightOf(sn));
                const w = toWorld(g.cx, g.cy);
                const tgt = findConnectTarget(w.x, w.y, g.from, g.port);
                g.target = tgt;
                const nextHover = tgt ? tgt.node.id : null;
                const nextPort = tgt ? tgt.toPort : null;
                const nextValid = !!(tgt && tgt.check.ok);
                const changed = nextHover !== g.hoverId || nextPort !== g.hoverPort || nextValid !== g.valid;
                g.hoverId = nextHover;
                g.hoverPort = nextPort;
                g.valid = nextValid;
                const endPt = (tgt && tgt.check.ok) ? tgt.anchor : w;
                const pathEl = ensureTmpPath(g.port);
                const geo = bezier(sAnchor, endPt, (tgt && tgt.check.ok) ? EDGE_GAP_END : 0);
                pathEl.setAttribute('d', geo.d);
                pathEl.classList.toggle('is-valid', !!(tgt && tgt.check.ok));
                pathEl.classList.toggle('is-invalid', !!(tgt && !tgt.check.ok));
                if (changed) refreshClasses();
            }
            g.onAutoPan = redraw;
            refreshClasses();
            bindGesture(g, function (ev) {
                if (!g.moved && Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) >= DRAG_PX) g.moved = true;
                redraw();
                kickAutoPan();
            }, function (ev) {
                removeTmpPath();
                refreshClasses();
                if (!g.moved) return;
                if (g.target && g.target.check.ok) {
                    const res = LP.Store.addEdge(projectId, { from: g.from, fromPort: g.port, to: g.target.node.id, toPort: g.target.toPort }, { source: 'canvas' });
                    if (res && res.ok && res.edge) emit('connect', res.edge);
                    else if (res && res.reason) toast(res.reason, { type: 'warn' });
                } else if (g.target && !g.target.check.ok) {
                    toast(g.target.check.reason || 'Connexion impossible.', { type: 'warn' });
                } else {
                    const w = toWorld(ev.clientX, ev.clientY);
                    const toPort = G.OPPOSITE_PORT[g.port] || 'left';
                    const dropOpts = { clientX: ev.clientX, clientY: ev.clientY, avoid: false, connect: { from: g.from, port: g.port, toPort: toPort } };
                    if (toPort === 'left') { dropOpts.x = w.x; dropOpts.cy = w.y; }
                    else if (toPort === 'right') { dropOpts.x = w.x - NODE_W; dropOpts.cy = w.y; }
                    else if (toPort === 'top') { dropOpts.cx = w.x; dropOpts.y = w.y; }
                    else { dropOpts.cx = w.x; dropOpts.cy = w.y - 60; }
                    openAddMenu(dropOpts);
                }
            });
        }

        function startNodeDrag(e, nodeEl) {
            const p = P();
            const id = nodeEl.getAttribute('data-id');
            const node = p && G.node(p, id);
            if (!node) return;
            e.preventDefault();
            cancelAnim();
            const mod = !!(e.shiftKey || e.ctrlKey || e.metaKey);
            let toggleOffOnClick = false;
            if (mod) {
                if (selection.has(id)) toggleOffOnClick = true;
                else setSelection([id], { additive: true });
            } else if (!selection.has(id)) {
                setSelection([id]);
            }
            if (readOnly) return;
            const dragIds = new Set(selection);
            const startPos = new Map();
            p.graph.nodes.forEach(function (n) {
                if (dragIds.has(n.id)) startPos.set(n.id, { x: n.x, y: n.y });
            });
            const anchorStart = startPos.get(id) || { x: node.x, y: node.y };
            const g = {
                type: 'drag', id: id, dragIds: dragIds, startPos: startPos,
                sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY,
                svx: vp.x, svy: vp.y, moved: false, recorded: false,
                mod: mod, toggleOffOnClick: toggleOffOnClick, autoPan: true
            };
            function applyDrag(altKey) {
                const dx = (g.cx - g.sx - (vp.x - g.svx)) / vp.zoom;
                const dy = (g.cy - g.sy - (vp.y - g.svy)) / vp.zoom;
                let tx = anchorStart.x + dx;
                let ty = anchorStart.y + dy;
                let guideX = null, guideY = null;

                if (!altKey) {
                    /* Guides visuels magnétiques d'alignement avec les autres blocs */
                    const aw = widthOf(node), ah = heightOf(node);
                    const SNAP_TOL = 7;
                    let bestDx = SNAP_TOL + 1, bestDy = SNAP_TOL + 1;
                    p.graph.nodes.forEach(function (other) {
                        if (g.dragIds.has(other.id)) return;
                        const ow = widthOf(other), oh = heightOf(other);
                        const xPairs = [
                            [tx, other.x],
                            [tx + aw / 2, other.x + ow / 2],
                            [tx + aw, other.x + ow],
                            [tx, other.x + ow],
                            [tx + aw, other.x]
                        ];
                        xPairs.forEach(function (pr) {
                            const d = Math.abs(pr[0] - pr[1]);
                            if (d < bestDx) { bestDx = d; tx += (pr[1] - pr[0]); guideX = pr[1]; }
                        });
                        const yPairs = [
                            [ty, other.y],
                            [ty + ah / 2, other.y + oh / 2],
                            [ty + ah, other.y + oh],
                            [ty, other.y + oh],
                            [ty + ah, other.y]
                        ];
                        yPairs.forEach(function (pr) {
                            const d = Math.abs(pr[0] - pr[1]);
                            if (d < bestDy) { bestDy = d; ty += (pr[1] - pr[0]); guideY = pr[1]; }
                        });
                    });

                    if (snapOn && guideX === null) {
                        const gs = gridSize();
                        tx = Math.round(tx / gs) * gs;
                    }
                    if (snapOn && guideY === null) {
                        const gs = gridSize();
                        ty = Math.round(ty / gs) * gs;
                    }
                }

                if (guideX !== null) { guideVEl.style.display = 'block'; guideVEl.style.left = Math.round(guideX) + 'px'; }
                else { guideVEl.style.display = 'none'; }
                if (guideY !== null) { guideHEl.style.display = 'block'; guideHEl.style.top = Math.round(guideY) + 'px'; }
                else { guideHEl.style.display = 'none'; }

                const fdx = tx - anchorStart.x;
                const fdy = ty - anchorStart.y;
                const moves = [];
                g.startPos.forEach(function (pos, nid) {
                    moves.push({ id: nid, x: pos.x + fdx, y: pos.y + fdy });
                });
                ownMove = true;
                try { LP.Store.moveNodes(projectId, moves, { record: false, snap: false, source: 'canvas' }); } finally { ownMove = false; }
                applyPositions(g.dragIds);
                renderEdges(g.dragIds);
                schedule({ mini: true });
            }
            g.onAutoPan = function () { if (g.moved) applyDrag(false); };
            bindGesture(g, function (ev) {
                if (!g.moved && Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) >= DRAG_PX) {
                    g.moved = true;
                    if (!g.recorded) {
                        LP.History.record(projectId, g.dragIds.size > 1 ? 'Déplacement de nœuds' : 'Déplacement');
                        g.recorded = true;
                    }
                    root.classList.add('is-dragging');
                    refreshClasses();
                }
                if (g.moved) {
                    applyDrag(ev.altKey);
                    kickAutoPan();
                }
            }, function () {
                root.classList.remove('is-dragging');
                guideVEl.style.display = 'none';
                guideHEl.style.display = 'none';
                if (g.moved) {
                    refreshClasses();
                    emit('change', 'move');
                } else {
                    if (g.toggleOffOnClick) {
                        const next = new Set(selection);
                        next.delete(g.id);
                        setSelection(Array.from(next));
                    } else if (!g.mod && selection.size > 1) {
                        setSelection([g.id]);
                    }
                }
            });
        }

        function startMarqueeGesture(e) {
            e.preventDefault();
            cancelAnim();
            const additive = !!(e.shiftKey || e.ctrlKey || e.metaKey);
            const g = {
                type: 'marquee', sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY,
                svx: vp.x, svy: vp.y, additive: additive, moved: false, autoPan: true
            };
            function updateMarquee() {
                const r = root.getBoundingClientRect();
                const ax = g.sx + (vp.x - g.svx);
                const ay = g.sy + (vp.y - g.svy);
                const x0 = Math.min(ax, g.cx) - r.left;
                const y0 = Math.min(ay, g.cy) - r.top;
                const w = Math.abs(g.cx - ax);
                const h = Math.abs(g.cy - ay);
                marqueeEl.style.display = 'block';
                marqueeEl.style.left = x0 + 'px';
                marqueeEl.style.top = y0 + 'px';
                marqueeEl.style.width = w + 'px';
                marqueeEl.style.height = h + 'px';
                const wx0 = (x0 - vp.x) / vp.zoom, wy0 = (y0 - vp.y) / vp.zoom;
                const wx1 = (x0 + w - vp.x) / vp.zoom, wy1 = (y0 + h - vp.y) / vp.zoom;
                const next = g.additive ? new Set(selection) : new Set();
                const p = P();
                if (p) {
                    p.graph.nodes.forEach(function (n) {
                        const nh = heightOf(n), nw = widthOf(n);
                        if (n.x + nw >= wx0 && n.x <= wx1 && n.y + nh >= wy0 && n.y <= wy1) next.add(n.id);
                    });
                }
                if (!previewSel || !sameSet(previewSel, next)) {
                    previewSel = next;
                    refreshClasses();
                }
            }
            g.onAutoPan = function () { if (g.moved) updateMarquee(); };
            bindGesture(g, function (ev) {
                if (!g.moved && Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) >= DRAG_PX) g.moved = true;
                if (g.moved) {
                    updateMarquee();
                    kickAutoPan();
                }
            }, function () {
                marqueeEl.style.display = 'none';
                const finalSel = previewSel;
                previewSel = null;
                if (g.moved && finalSel) setSelection(Array.from(finalSel));
                else if (!g.moved && !g.additive) clearSelection();
                else refreshClasses();
            });
        }

        function startNodeResize(e, nodeEl, rhEl) {
            if (readOnly) return;
            const p = P();
            const id = nodeEl.getAttribute('data-id');
            const node = p && G.node(p, id);
            const rec = nodeEls.get(id);
            if (!node || !rec) return;
            e.preventDefault();
            e.stopPropagation();
            cancelAnim();
            setSelection([id]);
            const dir = rhEl.getAttribute('data-resize-dir') || 'se';
            const origX = node.x;
            const origY = node.y;
            const origW = widthOf(node);
            const origH = rec.el.offsetHeight || heightOf(node);
            const hud = rec.el.querySelector('.lp-node-dim-hud');
            const fixedBox = isFixedBoxNode(node);
            rec.el.classList.add('is-resizing');
            if (fixedBox) rec.el.classList.add('has-custom-h');
            const g = {
                type: 'resize', id: id, dir: dir,
                sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY,
                recorded: false, moved: false
            };
            bindGesture(g, function (ev) {
                const dx = (ev.clientX - g.sx) / vp.zoom;
                const dy = (ev.clientY - g.sy) / vp.zoom;
                if (!g.moved && Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) >= 2) {
                    g.moved = true;
                    if (!g.recorded) {
                        LP.History.record(projectId, 'Redimensionnement de carte');
                        g.recorded = true;
                    }
                }
                if (!g.moved) return;
                const gs = snapOn && !ev.altKey ? gridSize() : 1;
                const roundStep = function (v) { return gs > 1 ? Math.round(v / gs) * gs : Math.round(v); };
                const minW = 220, minH = 116, maxW = 1800, maxH = 1400;
                let nx = origX, ny = origY, nw = origW, nh = origH;

                if (dir.indexOf('e') >= 0) nw = U.clamp(roundStep(origW + dx), minW, maxW);
                if (dir.indexOf('s') >= 0) nh = U.clamp(roundStep(origH + dy), minH, maxH);
                if (dir.indexOf('w') >= 0) {
                    const maxShift = origW - minW;
                    const shift = U.clamp(roundStep(dx), origW - maxW, maxShift);
                    nx = origX + shift;
                    nw = origW - shift;
                }
                if (dir.indexOf('n') >= 0) {
                    const maxShift = origH - minH;
                    const shift = U.clamp(roundStep(dy), origH - maxH, maxShift);
                    ny = origY + shift;
                    nh = origH - shift;
                }

                node.x = nx; node.y = ny; node.w = nw; node.h = nh;
                rec.x = nx; rec.y = ny; rec.w = nw; rec.h = nh;
                rec.el.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
                rec.el.style.width = nw + 'px';
                if (fixedBox) {
                    rec.el.style.height = nh + 'px';
                    rec.el.style.minHeight = '';
                } else {
                    rec.el.style.height = '';
                    rec.el.style.minHeight = nh + 'px';
                }
                const realH = rec.el.offsetHeight || nh;
                heights[id] = realH;
                rec.el.style.setProperty('--ns-w', String(Math.round(nw)));
                if (hud) hud.textContent = Math.round(nw) + ' × ' + Math.round(realH) + ' px';
                renderEdges(new Set([id]));
                schedule({ mini: true });
            }, function () {
                rec.el.classList.remove('is-resizing');
                if (g.moved) {
                    LP.Store.touch(projectId);
                    LP.bus.emit(LP.EV.NODE_CHANGED, { projectId: projectId, nodeId: id, patch: { x: node.x, y: node.y, w: node.w, h: node.h }, reason: 'resize', source: 'canvas' });
                    emit('change', 'resize');
                }
            });
        }

        function startZoneGesture(e, zoneId, resizeDir) {
            if (readOnly) return;
            const p = P();
            const z = p && Array.isArray(p.graph.zones) ? p.graph.zones.find(function (x) { return x.id === zoneId; }) : null;
            const zEl = zonesLayer.querySelector('[data-zone-id="' + zoneId + '"]');
            if (!z || !zEl) return;
            e.preventDefault();
            e.stopPropagation();
            cancelAnim();
            const orig = { x: z.x, y: z.y, w: z.w, h: z.h };
            const children = (!resizeDir && !e.altKey) ? p.graph.nodes.filter(function (n) {
                if (n.data && n.data.boardZoneId === z.id) return true;
                return n.x >= z.x - 12 && (n.x + widthOf(n)) <= (z.x + z.w + 12) && n.y >= z.y - 12 && (n.y + heightOf(n)) <= (z.y + z.h + 12);
            }).map(function (n) { return { n: n, x0: n.x, y0: n.y }; }) : [];
            const childIds = new Set(children.map(function (c) { return c.n.id; }));
            let recorded = false;
            const g = { type: resizeDir ? 'zone-resize' : 'zone-move', sx: e.clientX, sy: e.clientY, moved: false };
            bindGesture(g, function (ev) {
                const dx = (ev.clientX - g.sx) / vp.zoom;
                const dy = (ev.clientY - g.sy) / vp.zoom;
                if (!g.moved && Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) >= 2) {
                    g.moved = true;
                    if (!recorded) { LP.History.record(projectId, 'Modification de zone'); recorded = true; }
                }
                if (!g.moved) return;
                if (!resizeDir) {
                    z.x = Math.round(orig.x + dx);
                    z.y = Math.round(orig.y + dy);
                    zEl.style.transform = 'translate(' + z.x + 'px,' + z.y + 'px)';
                    children.forEach(function (ch) {
                        ch.n.x = Math.round(ch.x0 + dx);
                        ch.n.y = Math.round(ch.y0 + dy);
                    });
                    if (childIds.size) { applyPositions(childIds); renderEdges(childIds); }
                } else {
                    if (resizeDir.indexOf('e') >= 0) z.w = Math.max(260, Math.round(orig.w + dx));
                    if (resizeDir.indexOf('s') >= 0) z.h = Math.max(180, Math.round(orig.h + dy));
                    if (resizeDir.indexOf('w') >= 0) { const nw = Math.max(260, Math.round(orig.w - dx)); z.x = orig.x + (orig.w - nw); z.w = nw; }
                    if (resizeDir.indexOf('n') >= 0) { const nh = Math.max(180, Math.round(orig.h - dy)); z.y = orig.y + (orig.h - nh); z.h = nh; }
                    zEl.style.transform = 'translate(' + z.x + 'px,' + z.y + 'px)';
                    zEl.style.width = z.w + 'px';
                    zEl.style.height = z.h + 'px';
                }
                schedule({ mini: true });
            }, function () {
                if (g.moved) LP.Store.touch(projectId);
            });
        }

        function onPointerDown(e) {
            if (destroyed) return;
            const t = e.target;
            if (t.closest('.lp-cv-ui') || t.closest('.lp-node-rename') || t.closest('.lp-cv-addmenu')) return;
            closeAddMenu();
            if (e.button === 1 || (e.button === 0 && (spaceDown || mode === 'pan'))) {
                try { root.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
                startPanGesture(e, false);
                return;
            }
            if (e.button !== 0) return;
            const zoneResize = t.closest('[data-zone-resize]');
            if (zoneResize && !readOnly) {
                startZoneGesture(e, zoneResize.getAttribute('data-zone-resize'), zoneResize.getAttribute('data-resize-dir'));
                return;
            }
            if (t.closest('[data-zone-act]')) return;
            const zoneDrag = t.closest('[data-zone-drag]');
            if (zoneDrag && !readOnly) {
                startZoneGesture(e, zoneDrag.getAttribute('data-zone-drag'), null);
                return;
            }
            const nodeResize = t.closest('.lp-node-rh[data-resize-dir]');
            if (nodeResize && !readOnly) {
                const nEl = nodeResize.closest('.lp-node');
                if (nEl) { startNodeResize(e, nEl, nodeResize); return; }
            }
            if (t.closest('.lp-node-plus') || t.closest('.lp-cv-edge-x') || t.closest('[data-card-act]') || t.closest('[data-crm-act]') || t.closest('[data-sh-click]') || t.closest('[data-sh-act]') || t.closest('[data-ms-click]') || t.closest('[data-ms-in]') || t.closest('[data-ms-fgrip]') || t.closest('.lp-crm-w input, .lp-crm-w textarea, .lp-crm-w select, .lp-crm-w button') || t.closest('.lp-enh-box input, .lp-enh-box textarea, .lp-enh-box select, .lp-enh-box button') || t.closest('.lp-cust-stack input, .lp-cust-stack textarea, .lp-cust-stack select, .lp-cust-stack button') || t.closest('.lp-ms-brick input, .lp-ms-brick textarea, .lp-ms-brick select, .lp-ms-brick button, .lp-ms-brick a') || t.closest('.lp-ms-pcols input, .lp-ms-pcols textarea, .lp-ms-pcols button') || t.closest('.lp-ms-extra-tray input, .lp-ms-extra-tray textarea, .lp-ms-extra-tray select, .lp-ms-extra-tray button, .lp-ms-extra-tray a') || t.closest('.lp-ms-chev-wrap input, .lp-ms-chev-wrap textarea, .lp-ms-chev-wrap button') || t.closest('.lp-ms-shape-surface textarea, .lp-ms-shape-surface button') || t.closest('.lp-nc-addstep') || t.closest('.lp-nc-inline-in')) return;
            if (e.button === 0 && !spaceDown && LP.StudioHub && LP.StudioHub.isPlacing && LP.StudioHub.isPlacing()) return;
            if (addingStepId && !t.closest('.lp-node[data-id="' + addingStepId + '"]')) {
                addingStepId = null;
                schedule({ nodes: true });
            }
            try { root.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
            const anyPort = t.closest('.lp-node-port');
            if (anyPort && !readOnly) {
                const nodeEl = anyPort.closest('.lp-node');
                if (nodeEl) { startConnectGesture(e, nodeEl, anyPort); return; }
            }
            const nodeEl = t.closest('.lp-node');
            if (nodeEl) { startNodeDrag(e, nodeEl); return; }
            const edgeEl = t.closest('[data-edge]');
            if (edgeEl) { selectEdge(edgeEl.getAttribute('data-edge')); return; }
            if (e.shiftKey || e.ctrlKey || e.metaKey) { startMarqueeGesture(e); return; }
            startPanGesture(e, true);
        }
        function onClick(e) {
            if (destroyed) return;
            const qAdd = e.target.closest('[data-qadd]');
            if (qAdd && !readOnly) {
                e.stopPropagation();
                closeAddMenu();
                const qType = qAdd.getAttribute('data-qadd');
                const p = P();
                if (!p) return;
                const selId = selection.size === 1 ? Array.from(selection)[0] : null;
                const selNode = selId ? G.node(p, selId) : null;
                const objNode = p.graph.nodes.find(function (nd) { return nd.type === 'objective'; }) || null;
                const rootNode = G.roots(p)[0] || p.graph.nodes[0] || null;
                const anchor = selNode || objNode || rootNode;
                if (qType === 'constraint' && anchor) {
                    openConfigureNodeModal('constraint', {
                        x: anchor.x - NODE_W - 84, y: anchor.y, avoid: true, autoPyramid: true,
                        connect: { to: anchor.id, fromPort: 'right', toPort: 'left' }
                    });
                } else if (qType === 'resource' && anchor) {
                    openConfigureNodeModal('resource', {
                        x: anchor.x + widthOf(anchor) + 84, y: anchor.y, avoid: true, autoPyramid: true,
                        connect: { to: anchor.id, fromPort: 'left', toPort: 'right' }
                    });
                } else if (qType === 'strategy' && anchor) {
                    openConfigureNodeModal('strategy', {
                        x: anchor.x, y: anchor.y + heightOf(anchor) + 84, avoid: true, autoPyramid: true,
                        connect: { from: anchor.id, port: anchor.type === 'gate' ? 'yes' : 'bottom', toPort: 'top' }
                    });
                } else if (qType === 'action' && anchor) {
                    const tail = selNode || p.graph.nodes.filter(function (nd) { return nd.type === 'action' || nd.type === 'strategy' || nd.type === 'objective' || nd.type === 'trigger'; }).slice(-1)[0] || anchor;
                    openConfigureNodeModal('action', {
                        x: tail.x, y: tail.y + heightOf(tail) + 84, avoid: true, autoPyramid: true,
                        connect: { from: tail.id, port: tail.type === 'gate' ? 'yes' : 'bottom', toPort: 'top' }
                    });
                } else if (qType === 'objective' && rootNode && !objNode) {
                    openConfigureNodeModal('objective', {
                        x: rootNode.x, y: rootNode.y - 220, avoid: true, autoPyramid: true,
                        connect: { to: rootNode.id, fromPort: 'bottom', toPort: 'top' }
                    });
                } else {
                    const c = worldCenter();
                    openConfigureNodeModal(qType, { x: c.x - NODE_W / 2, y: c.y - 80, avoid: true });
                }
                return;
            }
            const openCatalogAct = e.target.closest('[data-act="open-studio-catalog"]');
            if (openCatalogAct && !readOnly) {
                e.stopPropagation();
                closeAddMenu();
                if (msDrawerCtrl) msDrawerCtrl.toggleDrawer('suite_strategy');
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'catalog' });
                return;
            }
            const openBuilderAct = e.target.closest('[data-act="open-studio-builder"]');
            if (openBuilderAct && !readOnly) {
                e.stopPropagation();
                closeAddMenu();
                if (msDrawerCtrl) msDrawerCtrl.openDrawer('builder');
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'builder' });
                return;
            }
            const openTplAct = e.target.closest('[data-act="open-studio-templates"]');
            if (openTplAct && !readOnly) {
                e.stopPropagation();
                closeAddMenu();
                if (msDrawerCtrl) msDrawerCtrl.openDrawer('diagrams');
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'templates' });
                return;
            }
            const libToggle = e.target.closest('[data-act="lib-toggle"]');
            if (libToggle && !readOnly) {
                e.stopPropagation();
                closeAddMenu();
                if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'catalog' });
                else if (leftLibDrawer) leftLibDrawer.toggle('all');
                return;
            }
            const zoneAct = e.target.closest('[data-zone-act]');
            if (zoneAct && !readOnly) {
                e.stopPropagation();
                const p = P();
                const zid = zoneAct.getAttribute('data-zid');
                const za = zoneAct.getAttribute('data-zone-act');
                const z = p && Array.isArray(p.graph.zones) ? p.graph.zones.find(function (x) { return x.id === zid; }) : null;
                if (!z) return;
                if (za === 'del') {
                    LP.History.record(projectId, 'Suppression de zone');
                    p.graph.zones = p.graph.zones.filter(function (x) { return x.id !== zid; });
                    LP.Store.touch(projectId);
                    renderZones();
                } else if (za === 'fit-board') {
                    LP.History.record(projectId, 'Ajustement du carré blanc');
                    syncWhiteBoardZones(p, zid);
                    LP.Store.touch(projectId);
                    renderZones();
                } else if (za === 'rename' && LP.ui && LP.ui.prompt) {
                    LP.ui.prompt('Titre de la zone stratégique :', { title: 'Renommer la zone', value: z.title, okLabel: 'Enregistrer' }).then(function (v) {
                        if (v) { z.title = v; LP.Store.touch(projectId); renderZones(); }
                    });
                } else if (za === 'color' && LP.CRM && LP.CRM.ZONE_THEMES) {
                    const ths = LP.CRM.ZONE_THEMES;
                    const idx = (ths.findIndex(function (t) { return t.border === z.border; }) + 1) % ths.length;
                    z.tint = ths[idx].tint; z.border = ths[idx].border;
                    LP.Store.touch(projectId);
                    renderZones();
                }
                return;
            }
            const fabAdd = e.target.closest('[data-act="fab-add"]');
            if (fabAdd && !readOnly) {
                e.stopPropagation();
                closeAddMenu();
                if (msDrawerCtrl) msDrawerCtrl.toggleDrawer('suite_strategy');
                else if (LP.StudioHub && LP.StudioHub.open) {
                    LP.StudioHub.open({ mode: 'catalog' });
                } else if (leftLibDrawer) {
                    leftLibDrawer.toggle('all');
                } else {
                    if (addMenu && addMenu.fromFab) closeAddMenu();
                    else openCenterMenu(fabAdd, true);
                }
                return;
            }
            const emptyAdd = e.target.closest('[data-act="empty-add"]');
            if (emptyAdd && !readOnly) {
                e.stopPropagation();
                if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'catalog' });
                else openCenterMenu(emptyAdd, false);
                return;
            }
            const cardAct = e.target.closest('[data-card-act]');
            if (cardAct && !readOnly) {
                const nodeEl = cardAct.closest('.lp-node');
                const nid = nodeEl && nodeEl.getAttribute('data-id');
                if (nid) {
                    e.stopPropagation();
                    const act = cardAct.getAttribute('data-card-act');
                    const p = P(), n = p && G.node(p, nid);
                    if (act === 'toggle-done' && n) {
                        const eff = stateOf(n).effective || n.status;
                        if (eff === 'done') reopenNode(nid); else completeNode(nid);
                    } else if (act === 'add-step') {
                        openInlineStep(nid);
                    } else if (act === 'commit-step') {
                        commitInlineStep(nid, true);
                    } else if (act === 'toggle-check') {
                        toggleCardCheck(nid, cardAct.getAttribute('data-cid'));
                    } else if (act === 'del-check') {
                        removeCardCheck(nid, cardAct.getAttribute('data-cid'));
                    } else if (act === 'add-child') {
                        openAddChildMenu(nid, cardAct);
                    } else if (act === 'schedule') {
                        scheduleNode(nid);
                    } else if (act === 'inspect') {
                        setSelection([nid]);
                        emit('open', nid);
                    } else if (act === 'decide-yes') {
                        completeNode(nid, 'yes');
                    } else if (act === 'decide-no') {
                        completeNode(nid, 'no');
                    } else if (act === 'tick-loop') {
                        tickLoopCard(nid);
                    } else if (act === 'spawn-constraint' && n) {
                        openConfigureNodeModal('constraint', {
                            x: n.x - NODE_W - 84, y: n.y, avoid: true, autoPyramid: true,
                            connect: { to: n.id, fromPort: 'right', toPort: 'left' }
                        });
                    } else if (act === 'spawn-resource' && n) {
                        openConfigureNodeModal('resource', {
                            x: n.x + NODE_W + 84, y: n.y, avoid: true, autoPyramid: true,
                            connect: { to: n.id, fromPort: 'left', toPort: 'right' }
                        });
                    } else if (act === 'spawn-plan' && n) {
                        spawnPlanBlocks(nid);
                    } else if (act === 'push-todo' && n) {
                        pushNodeToGeneralTodo(p, n);
                    } else if (act === 'dup-card' && n) {
                        const out = LP.Store.duplicateNodes(projectId, [nid], { source: 'canvas' });
                        if (out && out.length) setSelection(out);
                    } else if (act === 'del-card' && n) {
                        LP.Store.removeNodes(projectId, [nid], { source: 'canvas' });
                        selection.delete(nid);
                        emitSelection();
                    } else if (act === 'edit-source-note' && n && n.data && n.data.sourceNoteId) {
                        if (window.NotesProWorkspace && typeof window.NotesProWorkspace.openSourceNoteForEdit === 'function') {
                            window.NotesProWorkspace.openSourceNoteForEdit(n.data.sourceNoteId, projectId, n.id);
                        }
                    } else if (act === 'quick-size' && n && LP.StudioHub && LP.StudioHub.sizePresetToDims) {
                        const sz = cardAct.getAttribute('data-sz') || cardAct.getAttribute('data-size') || 'M';
                        const dims = LP.StudioHub.sizePresetToDims(sz);
                        LP.History.record(projectId, 'Taille de carte (' + String(sz).toUpperCase() + ')');
                        LP.Store.updateNode(projectId, nid, { w: dims.w, h: dims.h });
                    }
                    return;
                }
            }
            const plus = e.target.closest('.lp-node-plus');
            if (plus && !readOnly) { e.stopPropagation(); openPlusMenu(plus); return; }
            const edgeX = e.target.closest('.lp-cv-edge-x');
            if (edgeX && !readOnly) {
                e.stopPropagation();
                const chip = edgeX.closest('[data-edge]');
                if (chip) { selectEdge(chip.getAttribute('data-edge')); deleteSelection(); }
            }
        }
        function onDblClick(e) {
            if (destroyed) return;
            const t = e.target;
            if (t.closest('.lp-cv-ui') || t.closest('.lp-node-rename') || t.closest('.lp-cv-addmenu') || t.closest('.lp-node-plus') || t.closest('.lp-cv-edge-x') || t.closest('[data-card-act]') || t.closest('[data-crm-act]') || t.closest('[data-sh-click]') || t.closest('[data-sh-act]') || t.closest('.lp-crm-w') || t.closest('.lp-enh-box') || t.closest('.lp-cust-stack') || t.closest('.lp-ms-brick') || t.closest('.lp-ms-pcols') || t.closest('.lp-ms-extra-tray') || t.closest('.lp-ms-chev-wrap') || t.closest('.lp-ms-shape-surface') || t.closest('.lp-nc-addstep') || t.closest('.lp-nc-inline-in')) return;
            const titleEl = t.closest('.lp-node-title');
            if (titleEl && !readOnly) {
                const nodeEl = titleEl.closest('.lp-node');
                if (nodeEl) { e.stopPropagation(); startRename(nodeEl.getAttribute('data-id')); return; }
            }
            const nodeEl = t.closest('.lp-node');
            if (nodeEl) {
                if (t.closest('.lp-ns-viewport') && !readOnly) {
                    const p = P(), nd = p && G.node(p, nodeEl.getAttribute('data-id'));
                    if (nd && nd.data && nd.data.sourceNoteId && window.NotesProWorkspace && typeof window.NotesProWorkspace.openSourceNoteForEdit === 'function') {
                        e.stopPropagation();
                        window.NotesProWorkspace.openSourceNoteForEdit(nd.data.sourceNoteId, projectId, nd.id);
                        return;
                    }
                }
                e.stopPropagation(); emit('open', nodeEl.getAttribute('data-id')); return;
            }
            const edgeEl = t.closest('[data-edge]');
            if (edgeEl && !readOnly) { e.stopPropagation(); editEdgeLabel(edgeEl.getAttribute('data-edge')); return; }
            if (!readOnly) {
                const w = toWorld(e.clientX, e.clientY);
                openAddMenu({ clientX: e.clientX, clientY: e.clientY, cx: w.x, cy: w.y });
            }
        }
        function onWheel(e) {
            if (destroyed || e.target.closest('.lp-cv-addmenu') || e.target.closest('.lp-cv-lib') || e.target.closest('.lp-ms-fullpage') || e.target.closest('.lp-ms-dock')) return;
            const crmScroll = !e.ctrlKey && e.target.closest('.lp-crm-scroll, .lp-crm-area, .lp-cust-stack, .lp-enh-area, .lp-ms-area');
            if (crmScroll && crmScroll.scrollHeight > crmScroll.clientHeight + 2) {
                e.stopPropagation();
                return;
            }
            e.preventDefault();
            closeAddMenu();
            const r = root.getBoundingClientRect();
            const cx = e.clientX - r.left, cy = e.clientY - r.top;
            const delta = Math.max(-240, Math.min(240, e.deltaY));
            const factor = Math.exp(-delta * (e.ctrlKey ? 0.006 : 0.0014));
            zoomAt(vp.zoom * factor, cx, cy, false);
        }
        /* ---------------- Tiroir gauche unifié (11 cartes Projet + 346 blocs CRM) ---------------- */
        let leftLibDrawer = null;
        function addCrmNodeToCanvas(crmType, coords) {
            if (readOnly || !LP.CRM) return null;
            const p = P();
            if (!p) return null;
            const partial = LP.CRM.createCrmNodePartial(crmType, coords);
            let x = coords && Number.isFinite(coords.x) ? coords.x : (worldCenter().x - (partial.w || 460) / 2);
            let y = coords && Number.isFinite(coords.y) ? coords.y : (worldCenter().y - (partial.h || 320) / 2);
            if (!coords) {
                const f = freeNear(x, y, partial.h || 320, partial.w || 460);
                x = f.x; y = f.y;
            }
            partial.x = Math.round(x);
            partial.y = Math.round(y);
            const created = LP.Store.addNode(projectId, partial, { source: 'crm-lib', snap: snapOn });
            if (created) {
                setSelection([created.id]);
                ensureVisible(created.id);
                toast('Carte CRM « ' + U.truncate(created.title, 34) + ' » ajoutée.', { type: 'success', icon: 'layers' });
            }
            return created;
        }
        function addStrategicZoneToCanvas() {
            if (readOnly) return null;
            const p = P();
            if (!p) return null;
            if (!Array.isArray(p.graph.zones)) p.graph.zones = [];
            const ths = (LP.CRM && LP.CRM.ZONE_THEMES) || [{ tint: 'rgba(56,189,248,0.055)', border: 'rgba(56,189,248,0.36)' }];
            const th = ths[p.graph.zones.length % ths.length];
            const c = worldCenter();
            LP.History.record(projectId, 'Ajout de zone stratégique');
            const z = {
                id: U.uid('zn'),
                title: 'ZONE STRATÉGIQUE ' + String(p.graph.zones.length + 1).padStart(2, '0'),
                x: Math.round(c.x - 340),
                y: Math.round(c.y - 240),
                w: 680,
                h: 480,
                tint: th.tint,
                border: th.border
            };
            p.graph.zones.push(z);
            LP.Store.touch(projectId);
            renderZones();
            schedule({ mini: true });
            return z;
        }
        if (!readOnly && LP.StudioHub && LP.StudioHub.registerCanvas) {
            LP.StudioHub.registerCanvas(root, {
                getProjectId: function () { return projectId; },
                isReadOnly: function () { return readOnly; },
                toWorld: function (cx, cy) { return toWorld(cx, cy); },
                getZoom: function () { return vp.zoom; },
                selectNode: function (id) { setSelection([id]); },
                addCrmNodeAt: function (crmType, coords) { return addCrmNodeToCanvas(crmType, coords); },
                onZonesChanged: function () { renderZones(); schedule({ mini: true }); },
                fit: function () { fit({ padding: 60 }); }
            });
        }
        if (!readOnly && LP.CRM) {
            LP.CRM.bindCanvasInteractions(root, {
                getProjectId: function () { return projectId; },
                isReadOnly: function () { return readOnly; }
            });
            leftLibDrawer = LP.CRM.mountLeftDrawer(root, {
                getProjectId: function () { return projectId; },
                addNativeNode: function (type, withModal) {
                    const c = worldCenter();
                    if (withModal) openConfigureNodeModal(type, { x: c.x - NODE_W / 2, y: c.y - 80, avoid: true });
                    else createNode(type, { cx: c.x, cy: c.y, avoid: true });
                },
                addCrmNode: function (crmType) { addCrmNodeToCanvas(crmType); },
                addStrategicZone: function () { addStrategicZoneToCanvas(); },
                onZonesChanged: function () { renderZones(); schedule({ mini: true }); },
                fit: function () { fit(); }
            });
            listen(root, 'dragover', function (ev) {
                if (ev.dataTransfer && Array.prototype.indexOf.call(ev.dataTransfer.types || [], 'text/lp-lib-kind') >= 0) {
                    ev.preventDefault();
                    ev.dataTransfer.dropEffect = 'copy';
                }
            });
            listen(root, 'drop', function (ev) {
                if (!ev.dataTransfer) return;
                const kind = ev.dataTransfer.getData('text/lp-lib-kind');
                const type = ev.dataTransfer.getData('text/lp-lib-type');
                if (!kind || !type) return;
                ev.preventDefault();
                const w = toWorld(ev.clientX, ev.clientY);
                if (kind === 'crm') {
                    const apiCrm = window.CRMBlocksCatalog;
                    const def = apiCrm ? apiCrm.getBlockDef(type) : null;
                    const dw = (def && def.defaultW) || 460;
                    addCrmNodeToCanvas(type, { x: w.x - dw / 2, y: w.y - 28 });
                } else if (kind === 'lp') {
                    createNode(type, { x: Math.round(w.x - NODE_W / 2), y: Math.round(w.y - 28), avoid: false });
                }
            });
        }

        listen(root, 'pointerdown', onPointerDown);
        listen(root, 'click', onClick);
        listen(root, 'dblclick', onDblClick);
        listen(root, 'wheel', onWheel, { passive: false });

        /* ====================================================================
           RACCOURCIS CLAVIER
           ==================================================================== */
        function isCanvasVisible() {
            return !destroyed && root.offsetParent !== null && root.clientWidth > 0 && root.clientHeight > 0;
        }
        function onKeyDown(e) {
            if (!isCanvasVisible() || renaming || addMenu || root.querySelector('.lp-ms-fullpage.is-open') || document.querySelector('.pg-dialog[open]')) return;
            if (U.isTyping(e)) return;
            if (LP.ui && LP.ui.hasOpenModal && LP.ui.hasOpenModal()) return;
            if (e.key === 'Escape') {
                if (gesture && gesture.type === 'connect') {
                    e.preventDefault();
                    e.stopPropagation();
                    cancelGesture();
                }
                return;
            }
            const mod = e.ctrlKey || e.metaKey;
            const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            if ((e.code === 'Space' || e.key === ' ') && !mod && !e.altKey) {
                e.preventDefault();
                if (!spaceDown) { spaceDown = true; root.classList.add('is-pan-mode'); }
                return;
            }
            if (mod && !e.altKey) {
                if (key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
                if (key === 'y') { e.preventDefault(); redo(); return; }
                if (key === 'd') { e.preventDefault(); duplicateSelection(); return; }
                if (key === 'a') { e.preventDefault(); selectAll(); return; }
                if (key === 'c') { if (selection.size) { e.preventDefault(); copySelection(); } return; }
                if (key === 'v') { if (!readOnly && clipboard && clipboard.nodes.length) { e.preventDefault(); pasteClipboard(); } return; }
                return;
            }
            if (e.altKey) return;
            if (key === '/' && !readOnly) {
                e.preventDefault();
                if (msDrawerCtrl) msDrawerCtrl.openDrawer('essential');
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'catalog' });
                else if (leftLibDrawer) leftLibDrawer.open('all');
                return;
            }
            if (key === '+' || key === '=') { e.preventDefault(); zoomIn(); return; }
            if (key === '-' || key === '_') { e.preventDefault(); zoomOut(); return; }
            if (key === '0') { e.preventDefault(); fit(); return; }
            if (key === 'Delete' || key === 'Backspace') {
                if (!readOnly && (selection.size > 0 || selEdge !== null)) { e.preventDefault(); deleteSelection(); }
                return;
            }
            if (key === 'F2') {
                if (!readOnly && selection.size === 1) { e.preventDefault(); startRename(Array.from(selection)[0]); }
                return;
            }
            if (key === 'Enter') {
                if (selection.size === 1) { e.preventDefault(); emit('open', Array.from(selection)[0]); }
                return;
            }
            if (key === 'ArrowLeft') { if (!readOnly && selection.size) { e.preventDefault(); nudge(-1, 0, e.shiftKey); } return; }
            if (key === 'ArrowRight') { if (!readOnly && selection.size) { e.preventDefault(); nudge(1, 0, e.shiftKey); } return; }
            if (key === 'ArrowUp') { if (!readOnly && selection.size) { e.preventDefault(); nudge(0, -1, e.shiftKey); } return; }
            if (key === 'ArrowDown') { if (!readOnly && selection.size) { e.preventDefault(); nudge(0, 1, e.shiftKey); } }
        }
        function onKeyUp(e) {
            if (e.code === 'Space' || e.key === ' ') {
                if (spaceDown) { spaceDown = false; root.classList.toggle('is-pan-mode', mode === 'pan'); }
            }
        }
        function onWindowBlur() {
            if (spaceDown) { spaceDown = false; root.classList.toggle('is-pan-mode', mode === 'pan'); }
        }
        listen(window, 'keydown', onKeyDown);
        listen(window, 'keyup', onKeyUp);
        listen(window, 'blur', onWindowBlur);

        /* ====================================================================
           OBSERVATEUR DE TAILLE & BUS D'ÉVÉNEMENTS
           ==================================================================== */
        const rootRO = typeof ResizeObserver === 'function' ? new ResizeObserver(function () {
            if (destroyed) return;
            const s = size();
            root.classList.toggle('is-narrow-head', s.w > 0 && s.w < 1040);
            if (s.w > 0 && s.h > 0 && sizedQueue.length) {
                const q = sizedQueue.splice(0);
                q.forEach(function (fn) { try { fn(); } catch (err) { console.error('[LP.Canvas] whenSized', err); } });
            }
            schedule({ vp: true, mini: true });
        }) : null;
        if (rootRO) {
            rootRO.observe(root);
            cleanups.push(function () { rootRO.disconnect(); });
        }

        function sameProj(ev) {
            return !!(ev && projectId !== null && projectId !== undefined && String(ev.projectId) === String(projectId));
        }
        function onBus(evName, fn) {
            const off = LP.bus.on(evName, fn);
            cleanups.push(off);
        }
        onBus(LP.EV.GRAPH_CHANGED, function (ev) {
            if (!sameProj(ev)) return;
            if (ev.reason === 'move' && ownMove) return;
            analysisDirty = true;
            schedule({ nodes: true, edges: true, mini: true, controls: true });
        });
        onBus(LP.EV.NODE_CHANGED, function (ev) {
            if (!sameProj(ev)) return;
            analysisDirty = true;
            schedule({ nodes: true, edges: true, mini: true, controls: true });
        });
        onBus(LP.EV.NODES_REMOVED, function (ev) {
            if (!sameProj(ev)) return;
            const removed = new Set((ev.nodes || []).map(function (n) { return n.id; }));
            let changed = false;
            removed.forEach(function (id) { if (selection.delete(id)) changed = true; });
            if (changed) emitSelection();
            analysisDirty = true;
            schedule({ nodes: true, edges: true, mini: true, controls: true });
        });
        onBus(LP.EV.PROJECT_CHANGED, function (ev) {
            if (!sameProj(ev)) return;
            if (ev.analysis && ev.analysis.nodeStates) {
                analysis = ev.analysis;
                analysisDirty = false;
                nextBestId = (ev.analysis.nextBest && ev.analysis.nextBest.nodeId) || null;
            } else {
                analysisDirty = true;
            }
            updateHero();
            schedule({ nodes: true, edges: true, mini: true, controls: true });
        });
        onBus(LP.EV.PROGRESS_CHANGED, function (ev) {
            if (!sameProj(ev)) return;
            if (ev.analysis && ev.analysis.nodeStates) {
                analysis = ev.analysis;
                analysisDirty = false;
                nextBestId = (ev.analysis.nextBest && ev.analysis.nextBest.nodeId) || null;
            } else {
                analysisDirty = true;
            }
            updateHero();
            schedule({ nodes: true, edges: true, mini: true });
        });
        onBus(LP.EV.AGENDA_SYNCED, function () {
            if (projectId === null) return;
            analysisDirty = true;
            schedule({ nodes: true, edges: true, mini: true });
        });
        onBus(LP.EV.HISTORY, function (ev) {
            if (!sameProj(ev)) return;
            schedule({ controls: true });
        });

        /* ====================================================================
           MÉTHODES PUBLIQUES COMPLÉMENTAIRES
           ==================================================================== */
        function zoomIn() {
            const s = size();
            const next = ZOOM_STEPS.find(function (z) { return z > vp.zoom + 0.01; }) || ZMAX;
            zoomAt(next, s.w / 2, s.h / 2, true);
        }
        function zoomOut() {
            const s = size();
            let prev = ZMIN;
            for (let i = ZOOM_STEPS.length - 1; i >= 0; i--) {
                if (ZOOM_STEPS[i] < vp.zoom - 0.01) { prev = ZOOM_STEPS[i]; break; }
            }
            zoomAt(prev, s.w / 2, s.h / 2, true);
        }
        function zoomTo(z, o) {
            o = o || {};
            const s = size();
            const cx = o.cx !== undefined ? o.cx : s.w / 2;
            const cy = o.cy !== undefined ? o.cy : s.h / 2;
            zoomAt(z, cx, cy, o.animate !== false);
        }
        function panTo(x, y, o) {
            o = o || {};
            panToWorld(x, y, o.animate !== false);
        }
        function addNodeAtCenter(type) {
            if (readOnly) return null;
            const s = size();
            const cx = (s.w / 2 - vp.x) / vp.zoom;
            const cy = (s.h / 2 - vp.y) / vp.zoom;
            return createNode(type || 'action', { cx: cx, cy: cy, avoid: true });
        }
        function addNodeAt(type, wx, wy) {
            if (readOnly) return null;
            return createNode(type || 'action', { x: wx, y: wy, avoid: false });
        }
        function autoLayout() {
            if (readOnly || projectId === null) return false;
            const ok = LP.Store.autoLayout(projectId, heights);
            if (ok) {
                whenSized(function () { fit(); });
                emit('change', 'layout');
            }
            return !!ok;
        }
        function toggleMinimap(v) {
            showMini = v === undefined ? !showMini : !!v;
            schedule({ controls: true, mini: showMini });
            return showMini;
        }
        function toggleGrid(v) {
            showGrid = v === undefined ? !showGrid : !!v;
            schedule({ controls: true, vp: true });
            return showGrid;
        }
        function toggleSnap(v) {
            snapOn = v === undefined ? !snapOn : !!v;
            schedule({ controls: true });
            return snapOn;
        }
        function setMode(m) {
            if (m !== 'select' && m !== 'pan') return mode;
            mode = m;
            schedule({ controls: true });
            return mode;
        }
        function highlightNode(id, ms) {
            if (!id) return;
            if (flashTimers.has(id)) clearTimeout(flashTimers.get(id));
            const t = setTimeout(function () {
                flashTimers.delete(id);
                if (!destroyed) refreshClasses();
            }, ms || 1400);
            flashTimers.set(id, t);
            refreshClasses();
        }
        function focusNode(id, o) {
            o = o || {};
            const p = P();
            const n = p && G.node(p, id);
            if (!n) return false;
            whenSized(function () {
                const s = size();
                const nw = widthOf(n);
                const rec = nodeEls.get(id);
                const nh = (rec && rec.el && rec.el.offsetHeight > 40) ? rec.el.offsetHeight : heightOf(n);
                const safeW = Math.max(240, s.w - 84);
                const safeH = Math.max(200, s.h - 134);
                const fitZ = Math.min(1.02, safeW / Math.max(1, nw), safeH / Math.max(1, nh));
                const z = o.zoom !== undefined
                    ? U.clamp(Number(o.zoom) || 1, ZMIN, ZMAX)
                    : (o.fitBlock ? U.clamp(Math.min(Math.max(vp.zoom, 0.94), fitZ), ZMIN, 1.02) : Math.max(vp.zoom, 0.95));
                const cx = n.x + nw / 2;
                const cy = n.y + nh / 2;
                const targetScreenY = 54 + safeH / 2;
                animateView({ x: s.w / 2 - cx * z, y: targetScreenY - cy * z, zoom: z }, o.ms !== undefined ? o.ms : 260);
            });
            if (o.select !== false) setSelection([id]);
            if (o.pulse !== false) highlightNode(id);
            return true;
        }
        function setExecutionState(map) {
            exec = map && typeof map === 'object' ? Object.assign({}, map) : {};
            root.classList.toggle('is-exec', hasExec());
            refreshClasses();
            schedule({ edges: true, mini: true });
        }
        function clearExecutionState() {
            exec = {};
            root.classList.remove('is-exec');
            refreshClasses();
            schedule({ edges: true, mini: true });
        }
        function applyCanvasTheme() {
            const p = P();
            const isLight = !!(p && p.settings && p.settings.canvasTheme === 'light');
            root.classList.toggle('is-light-canvas', isLight);
        }
        function setCanvasTheme(theme) {
            const t = theme === 'dark' ? 'dark' : 'light';
            const p = P();
            if (p && p.settings) { p.settings.canvasTheme = t; LP.Storage.save(); }
            applyCanvasTheme();
            schedule({ mini: true });
            return t;
        }
        function playCascadeEntrance() {
            if (reduceMotion) return;
            const p = P();
            if (!p) return;
            const order = p.graph.nodes.slice().sort(function (a, b) { return (a.y - b.y) || (a.x - b.x); });
            order.forEach(function (n, idx) {
                const rec = nodeEls.get(n.id);
                if (rec && rec.el) rec.el.style.setProperty('--ci', String(Math.min(idx, 14)));
            });
            root.classList.remove('is-cascade-enter');
            void root.offsetWidth;
            root.classList.add('is-cascade-enter');
            setTimeout(function () { if (!destroyed) root.classList.remove('is-cascade-enter'); }, 1350);
        }
        function load(pid) {
            cancelGesture();
            closeAddMenu();
            cancelAnim();
            renaming = null;
            addingStepId = null;
            projectId = pid === undefined ? null : pid;
            selection = new Set();
            selEdge = null;
            exec = {};
            root.classList.remove('is-exec');
            nodeEls.forEach(function (rec) { removeNodeRec(rec); });
            nodeEls.clear();
            clearEdges();
            Object.keys(heights).forEach(function (k) { delete heights[k]; });
            analysis = null;
            analysisDirty = true;
            nextBestId = null;
            showGrid = true;
            snapOn = true;
            showMini = true;
            const loadedP = P();
            if (loadedP && loadedP.settings && !loadedP.settings.pyramidV1 && loadedP.graph && loadedP.graph.nodes.length > 1) {
                LP.Store.autoLayout(projectId, null, { record: false, source: 'canvas' });
            }
            applyCanvasTheme();
            updateHero();
            initViewport();
            schedule({ nodes: true, edges: true, mini: true, controls: true, vp: true });
            const checkPid = projectId;
            requestAnimationFrame(function () {
                if (destroyed || projectId !== checkPid) return;
                const cp = P();
                if (!cp || cp.graph.nodes.length < 2) return;
                nodeEls.forEach(function (rec, id) {
                    if (rec.el && rec.el.offsetHeight > 0) heights[id] = rec.el.offsetHeight;
                });
                let hasOverlap = false;
                const ns = cp.graph.nodes;
                for (let i = 0; i < ns.length && !hasOverlap; i++) {
                    const a = ns[i], ha = heightOf(a), wa = widthOf(a);
                    for (let j = i + 1; j < ns.length; j++) {
                        const b = ns[j], hb = heightOf(b), wb = widthOf(b);
                        if (a.x < b.x + wb - 2 && a.x + wa > b.x + 2 && a.y < b.y + hb - 2 && a.y + ha > b.y + 2) {
                            hasOverlap = true;
                            break;
                        }
                    }
                }
                if (hasOverlap) {
                    LP.Store.autoLayout(checkPid, heights, { record: false, source: 'canvas' });
                    schedule({ nodes: true, edges: true, mini: true });
                    whenSized(function () { fit({ animate: false }); });
                }
            });
        }
        function refresh() {
            analysisDirty = true;
            schedule({ nodes: true, edges: true, mini: true, controls: true, vp: true });
        }
        function destroy() {
            if (destroyed) return;
            destroyed = true;
            cancelGesture();
            closeAddMenu();
            cancelAnim();
            if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
            stopGestureRaf();
            if (movingTimer) { clearTimeout(movingTimer); movingTimer = 0; }
            flashTimers.forEach(function (t) { clearTimeout(t); });
            flashTimers.clear();
            cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
            destroyCbs.splice(0).forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
            nodeEls.forEach(function (rec) { removeNodeRec(rec); });
            nodeEls.clear();
            clearEdges();
            if (root.parentNode) root.parentNode.removeChild(root);
        }

        const api = {
            load: load,
            refresh: refresh,
            destroy: destroy,
            select: function (ids, o) { return setSelection(ids, o); },
            getSelection: function () { return Array.from(selection); },
            clearSelection: clearSelection,
            selectAll: selectAll,
            zoomTo: zoomTo,
            zoomIn: zoomIn,
            zoomOut: zoomOut,
            getZoom: function () { return vp.zoom; },
            fit: fit,
            center: center,
            panTo: panTo,
            resetView: resetView,
            addNodeAtCenter: addNodeAtCenter,
            addNodeAt: addNodeAt,
            openAddMenu: function () {
                if (msDrawerCtrl) msDrawerCtrl.openDrawer('suite_strategy');
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: 'catalog' });
                else if (leftLibDrawer) leftLibDrawer.open('all');
                else if (fabAddBtn) openCenterMenu(fabAddBtn, true);
                else openCenterMenu();
            },
            openLibrary: function (tab) {
                if (msDrawerCtrl) msDrawerCtrl.openDrawer(tab === 'templates' ? 'diagrams' : (tab || 'suite_strategy'));
                else if (LP.StudioHub && LP.StudioHub.open) LP.StudioHub.open({ mode: tab === 'builder' ? 'builder' : tab === 'templates' ? 'templates' : 'catalog' });
                else if (leftLibDrawer) leftLibDrawer.open(tab || 'all');
            },
            duplicateSelection: duplicateSelection,
            deleteSelection: deleteSelection,
            autoLayout: autoLayout,
            alignSelection: alignSelection,
            toggleMinimap: toggleMinimap,
            toggleGrid: toggleGrid,
            toggleSnap: toggleSnap,
            setMode: setMode,
            setCanvasTheme: setCanvasTheme,
            playCascadeEntrance: playCascadeEntrance,
            focusNode: focusNode,
            highlightNode: highlightNode,
            setExecutionState: setExecutionState,
            clearExecutionState: clearExecutionState,
            undo: undo,
            redo: redo,
            on: on,
            el: root
        };

        if (LP.MiroStudio && typeof LP.MiroStudio.enhanceCanvas === 'function') {
            msDrawerCtrl = LP.MiroStudio.enhanceCanvas(api, {
                readOnly: readOnly,
                getProjectId: function () { return projectId; },
                getProject: P,
                getMode: function () { return mode; },
                getSelectedEdgeId: function () { return selEdge; },
                getEdgeScreenMidpoint: function (eid) {
                    const rec = edgeEls.get(eid);
                    if (!rec || rec.cx === null || rec.cy === null) return null;
                    const r = root.getBoundingClientRect();
                    return { x: r.left + vp.x + rec.cx * vp.zoom, y: r.top + vp.y + rec.cy * vp.zoom };
                },
                configure: function(type) {
                    const c=worldCenter();
                    openConfigureNodeModal(type,{cx:c.x,cy:c.y,avoid:true,fromCenter:true,fromLibrary:true});
                },
                worldCenter: worldCenter,
                toWorld: toWorld,
                onUiSync: function (fn) { uiSyncCbs.push(fn); },
                onDestroy: function (fn) { destroyCbs.push(fn); }
            });
        }

        if (opts.projectId !== undefined && opts.projectId !== null) load(opts.projectId);
        else updateControls();

        return api;
    }
})();
