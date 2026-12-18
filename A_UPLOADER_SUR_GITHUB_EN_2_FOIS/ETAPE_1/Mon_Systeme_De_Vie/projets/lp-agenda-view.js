/* ==========================================================================
   LP AGENDA VIEW — panneau « Agenda du Projet », dialogue de planification,
   planificateur en lot. Dépend de LP.util / LP.ui / LP.Store / LP.Agenda.
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    const U = LP.util;
    const el = U.el;
    const esc = U.esc;

    const WEEKDAY_PILLS = [
        { n: 1, short: 'L', long: 'Lundi' }, { n: 2, short: 'M', long: 'Mardi' }, { n: 3, short: 'M', long: 'Mercredi' },
        { n: 4, short: 'J', long: 'Jeudi' }, { n: 5, short: 'V', long: 'Vendredi' }, { n: 6, short: 'S', long: 'Samedi' },
        { n: 7, short: 'D', long: 'Dimanche' }
    ];
    const DURATION_CHIPS = [15, 30, 45, 60, 90, 120, 180];
    const REC_LABELS = { daily: 'Quotidienne', weekly: 'Hebdomadaire', monthly: 'Mensuelle' };

    /* ----------------------------------------------------------------------
       1. UTILITAIRES
       ---------------------------------------------------------------------- */
    function agenda() { return LP.Agenda; }

    function typeMeta(type) {
        return LP.NODE_TYPES[type] || LP.NODE_TYPES.action;
    }

    function toInputTime(t) {
        const m = U.timeToMin(t);
        if (isNaN(m)) return '';
        return U.pad2(Math.floor(m / 60)) + ':' + U.pad2(m % 60);
    }

    function fromInputTime(v) {
        const m = U.timeToMin(v);
        return isNaN(m) ? '' : U.minToTime(m);
    }

    function rangeText(start, end) {
        return end ? start + ' – ' + end : start;
    }

    function minutesBetween(start, end) {
        const a = U.timeToMin(start), b = U.timeToMin(end);
        if (isNaN(a) || isNaN(b)) return 0;
        return b - a;
    }

    function longDate(iso) {
        return U.isISO(iso) ? U.formatDateFR(iso) : '';
    }

    function reliabilityColor(v) {
        if (v === null || v === undefined) return '#38bdf8';
        if (v >= 80) return '#34d399';
        if (v >= 50) return '#fbbf24';
        return '#f87171';
    }

    function slotChip(row) {
        const ui = LP.ui;
        const missedNow = (row.state === 'planned' || row.state === 'moved') && row.past;
        if (row.state === 'done') return ui.chip('Fait', { color: '#34d399', icon: 'check', solid: true });
        if (row.state === 'missed' || missedNow) return ui.chip('Manqué', { color: '#f87171', icon: 'alert', solid: true });
        if (row.state === 'moved') return ui.chip('Déplacé', { color: '#fbbf24', icon: 'move', solid: true });
        return ui.chip('Planifié', { color: '#38bdf8', icon: 'calendar', solid: true });
    }

    function recurrenceSummary(rec) {
        if (!rec) return '';
        const n = rec.interval || 1;
        if (rec.kind === 'daily') {
            return (n > 1 ? 'Tous les ' + n + ' jours' : 'Tous les jours') + (rec.skipWeekends ? ' (hors week-ends)' : '');
        }
        if (rec.kind === 'weekly') {
            const days = (rec.daysOfWeek || []).map(d => (WEEKDAY_PILLS[d - 1] || {}).long || '').filter(Boolean).map(s => s.toLowerCase());
            return (n > 1 ? 'Toutes les ' + n + ' semaines' : 'Chaque semaine') + (days.length ? ' · ' + days.join(', ') : '');
        }
        if (rec.kind === 'monthly') return n > 1 ? 'Tous les ' + n + ' mois' : 'Chaque mois';
        return '';
    }

    function getProject(projectId) {
        return LP.Store ? LP.Store.get(projectId) : null;
    }

    function getNode(project, nodeId) {
        return project ? LP.Graph.node(project, nodeId) : null;
    }

    function bucketOf(date, tk) {
        const diff = U.diffDays(tk, date);
        if (diff < 0) return 'past';
        if (diff === 0) return 'today';
        if (diff === 1) return 'tomorrow';
        const weekEnd = U.addDays(U.startOfWeek(tk), 6);
        return date <= weekEnd ? 'week' : 'later';
    }

    const BUCKETS = [
        { key: 'today', label: 'Aujourd’hui', icon: 'flame' },
        { key: 'tomorrow', label: 'Demain', icon: 'calendar-plus' },
        { key: 'week', label: 'Cette semaine', icon: 'calendar' },
        { key: 'later', label: 'Plus tard', icon: 'clock' },
        { key: 'past', label: 'Passé', icon: 'archive' }
    ];

    function toast(msg, type, icon) {
        if (LP.ui && LP.ui.toast) LP.ui.toast(msg, { type: type || 'info', icon: icon });
    }

    /* ----------------------------------------------------------------------
       2. PANNEAU « AGENDA DU PROJET »
       ---------------------------------------------------------------------- */
    function render(container, project, opts) {
        opts = opts || {};
        const compact = !!opts.compact;
        const projectId = project.id;
        const root = el('div', { class: 'lp-av' + (compact ? ' lp-av-compact' : '') });
        container.innerHTML = '';
        container.appendChild(root);

        const view = { collapsed: { past: true }, showAllPast: false, showAllTodo: false, lastSig: '', rows: {}, todo: {} };
        let destroyed = false;

        function load() {
            const p = getProject(projectId) || project;
            const ag = agenda().getProjectAgenda(projectId);
            return { p: p, ag: ag };
        }

        function signature(d) {
            const rows = d.ag.slots.map(r => [r.slot.id, r.state, r.date, r.start, r.end, r.event ? (r.event.done ? 1 : 0) : -1, r.past ? 1 : 0, r.nodeTitle].join('~'));
            const todo = d.ag.unplanned.map(u => [u.nodeId, u.title, u.durationMin, u.suggestion ? u.suggestion.label : ''].join('~'));
            return [agenda().today(), d.p.title, d.p.icon, d.p.color, JSON.stringify(d.ag.stats), rows.join('|'), todo.join('|'),
                JSON.stringify(view.collapsed), view.showAllPast, view.showAllTodo].join('#');
        }

        /* ---------- Bloc statistiques ---------- */
        function statsHtml(d) {
            const s = d.ag.stats;
            const rel = s.reliability;
            const color = reliabilityColor(rel);
            const ringSize = compact ? 54 : 72;
            const ring = LP.ui.ring(rel === null ? 0 : rel, { size: ringSize, stroke: compact ? 5 : 6, color: color, label: false });
            const centre = rel === null ? '<span class="lp-av-ring-val is-null">—</span>' : '<span class="lp-av-ring-val">' + rel + '<small>%</small></span>';
            const pctDone = s.planned ? Math.round(s.done / s.planned * 100) : 0;
            return '<section class="lp-av-stats" aria-label="Statistiques de l’agenda du projet">' +
                '<div class="lp-av-ringbox" data-lp-tip="Fiabilité = créneaux faits ÷ (faits + manqués)">' +
                '<span class="lp-av-ringwrap">' + ring + centre + '</span>' +
                '<span class="lp-av-ring-cap">Fiabilité</span></div>' +
                '<div class="lp-av-tiles">' +
                tile('Planifiés', s.planned, '#38bdf8', 'calendar') +
                tile('Faits', s.done, '#34d399', 'check-circle') +
                tile('Manqués', s.missed, s.missed ? '#f87171' : '#66768f', 'alert') +
                tile('À venir', s.upcoming, '#fbbf24', 'clock') +
                '</div>' +
                (compact ? '' : '<div class="lp-av-prog">' + LP.ui.progressBar(pctDone, { color: '#34d399', thin: true, label: 'Créneaux faits' }) +
                    '<span class="lp-av-prog-cap">' + pctDone + ' % des créneaux réalisés</span></div>') +
                '</section>';
        }

        function tile(label, value, color, icon) {
            return '<div class="lp-av-tile"><span class="lp-av-tile-ico" style="color:' + color + '">' + LP.icon(icon, { size: 14 }) + '</span>' +
                '<span class="lp-av-tile-num" style="color:' + color + '">' + value + '</span>' +
                '<span class="lp-av-tile-label">' + esc(label) + '</span></div>';
        }

        /* ---------- Ligne de créneau ---------- */
        function rowHtml(r, bucket) {
            const tm = typeMeta(r.nodeType);
            const done = r.state === 'done';
            const missed = r.state === 'missed' || ((r.state === 'planned' || r.state === 'moved') && r.past);
            const rec = r.slot.recurrence;
            const dateStr = bucket === 'today' || bucket === 'tomorrow' ? '' : '<span class="lp-av-date">' + esc(U.formatShortFR(r.date, true)) + '</span>';
            const toggleLabel = done ? 'Décocher' : 'Cocher';
            const btn = (act, icon, label, extra) =>
                '<button type="button" class="lp-btn lp-btn-sm ' + (extra || 'lp-btn-ghost') + ' lp-av-btn" data-act="' + act + '" aria-label="' + esc(label) + '" data-lp-tip="' + esc(label) + '">' +
                LP.icon(icon, { size: 14 }) + (compact ? '' : '<span>' + esc(label) + '</span>') + '</button>';
            return '<article class="lp-av-slot' + (done ? ' is-done' : '') + (missed ? ' is-missed' : '') + (r.state === 'moved' ? ' is-moved' : '') + '" data-slot="' + esc(r.slot.id) + '" style="--av-c:' + tm.color + '">' +
                '<button type="button" class="lp-av-check' + (done ? ' is-on' : '') + '" data-act="toggle" role="checkbox" aria-checked="' + (done ? 'true' : 'false') + '" aria-label="' + esc(toggleLabel + ' : ' + r.nodeTitle) + '">' +
                (done ? LP.icon('check', { size: 14, stroke: 2.6 }) : '') + '</button>' +
                '<div class="lp-av-slot-main">' +
                '<div class="lp-av-slot-meta"><span class="lp-av-time">' + LP.icon('clock', { size: 12 }) + esc(rangeText(r.start, r.end)) + '</span>' + dateStr +
                slotChip(r) +
                (rec ? LP.ui.chip('Série', { color: '#a78bfa', icon: 'repeat', title: recurrenceSummary(rec) }) : '') +
                (r.event ? '' : LP.ui.chip('Sans événement', { color: '#fbbf24', icon: 'alert' })) +
                '</div>' +
                '<div class="lp-av-slot-title"><span class="lp-av-type-ico" style="color:' + tm.color + '">' + LP.icon(tm.icon, { size: 14 }) + '</span>' +
                '<span class="lp-av-slot-name">' + esc(r.nodeTitle) + '</span>' +
                '<span class="lp-av-slot-type">' + esc(tm.short) + '</span></div>' +
                '</div>' +
                '<div class="lp-av-slot-actions">' +
                btn('toggle', done ? 'refresh' : 'check', toggleLabel, done ? 'lp-btn-ghost' : 'lp-btn-ok') +
                btn('move', 'move', 'Déplacer') +
                btn('view', 'eye', 'Voir dans l’Agenda') +
                btn('delete', 'trash', 'Supprimer', 'lp-btn-ghost lp-av-btn-danger') +
                '</div></article>';
        }

        /* ---------- Chronologie ---------- */
        function timelineHtml(d) {
            const tk = agenda().today();
            const groups = {};
            BUCKETS.forEach(b => { groups[b.key] = []; });
            d.ag.slots.forEach(r => { groups[bucketOf(r.date, tk)].push(r); });
            groups.past.reverse();
            view.rows = {};
            d.ag.slots.forEach(r => { view.rows[r.slot.id] = r; });
            if (!d.ag.slots.length) {
                return '<section class="lp-av-timeline">' + LP.ui.emptyState({
                    icon: 'calendar-plus', title: 'Aucun créneau planifié',
                    text: 'Planifiez les prochaines étapes dans l’Agenda : chaque créneau reste synchronisé avec l’avancement du projet.'
                }) + '</section>';
            }
            let html = '<section class="lp-av-timeline" aria-label="Chronologie des créneaux">';
            BUCKETS.forEach(b => {
                const list = groups[b.key];
                if (!list.length) return;
                const isPast = b.key === 'past';
                const collapsed = !!view.collapsed[b.key];
                let shown = list;
                let more = '';
                if (isPast && !collapsed && !view.showAllPast && list.length > 8) {
                    shown = list.slice(0, 8);
                    more = '<button type="button" class="lp-btn lp-btn-sm lp-btn-ghost lp-av-more" data-act="more-past">Afficher les ' + (list.length - 8) + ' autres créneaux passés</button>';
                }
                html += '<div class="lp-av-group lp-av-group-' + b.key + '">' +
                    '<button type="button" class="lp-av-group-head" data-act="group" data-group="' + b.key + '" aria-expanded="' + (collapsed ? 'false' : 'true') + '">' +
                    '<span class="lp-av-group-ico">' + LP.icon(b.icon, { size: 14 }) + '</span>' +
                    '<span class="lp-av-group-label">' + esc(b.label) + '</span>' +
                    (b.key === 'today' ? '<span class="lp-av-group-date">' + esc(longDate(tk)) + '</span>' : '') +
                    '<span class="lp-av-group-count">' + list.length + '</span>' +
                    '<span class="lp-av-group-chev">' + LP.icon(collapsed ? 'chevron-right' : 'chevron-down', { size: 14 }) + '</span></button>';
                if (!collapsed) {
                    html += '<div class="lp-av-group-body">' + shown.map(r => rowHtml(r, b.key)).join('') + more + '</div>';
                }
                html += '</div>';
            });
            return html + '</section>';
        }

        /* ---------- Créneaux à planifier ---------- */
        function todoHtml(d) {
            const list = d.ag.unplanned;
            view.todo = {};
            if (!list.length) return '';
            const limit = compact ? 3 : 6;
            const shown = view.showAllTodo ? list : list.slice(0, limit);
            const nbSug = compact ? 2 : 3;
            let html = '<section class="lp-av-todo" aria-label="Créneaux à planifier">' +
                '<header class="lp-av-sec-head"><h4>' + LP.icon('lightbulb', { size: 15 }) + '<span>Créneaux à planifier</span><span class="lp-av-group-count">' + list.length + '</span></h4>' +
                '<button type="button" class="lp-btn lp-btn-sm lp-btn-primary" data-act="batch">' + LP.icon('layers', { size: 14 }) + '<span>Planifier en lot</span></button></header>' +
                '<p class="lp-av-hint">Étapes déverrouillées sans créneau. Un clic sur une suggestion suffit à planifier.</p>';
            shown.forEach(u => {
                const tm = typeMeta(u.type);
                const sugs = agenda().suggestSlots(u.durationMin, nbSug, { preferredStart: '09h00' });
                view.todo[u.nodeId] = { item: u, sugs: sugs };
                html += '<div class="lp-av-todo-row" data-node="' + esc(u.nodeId) + '" style="--av-c:' + tm.color + '">' +
                    '<div class="lp-av-todo-main"><span class="lp-av-type-ico" style="color:' + tm.color + '">' + LP.icon(tm.icon, { size: 15 }) + '</span>' +
                    '<div class="lp-av-todo-txt"><span class="lp-av-slot-name">' + esc(u.title) + '</span>' +
                    '<span class="lp-av-todo-sub">' + esc(tm.short) + ' · ' + esc(U.formatDuration(u.durationMin)) + '</span></div></div>' +
                    '<div class="lp-av-sugs">' +
                    (sugs.length ? sugs.map((s, i) => '<button type="button" class="lp-av-sug" data-act="suggest" data-i="' + i + '" aria-label="Planifier ' + esc(s.label) + '">' +
                        LP.icon('calendar-plus', { size: 13 }) + '<span>' + esc(s.label) + '</span></button>').join('') : '<span class="lp-av-nosug">Aucun créneau libre sous 14 jours</span>') +
                    '<button type="button" class="lp-btn lp-btn-sm lp-btn-ghost lp-av-choose" data-act="choose">' + LP.icon('edit', { size: 13 }) + '<span>Choisir…</span></button>' +
                    '</div></div>';
            });
            if (!view.showAllTodo && list.length > limit) {
                html += '<button type="button" class="lp-btn lp-btn-sm lp-btn-ghost lp-av-more" data-act="more-todo">Afficher les ' + (list.length - limit) + ' autres étapes</button>';
            }
            return html + '</section>';
        }

        /* ---------- En-tête ---------- */
        function headHtml(d) {
            return '<header class="lp-av-head">' +
                '<div class="lp-av-head-txt"><span class="lp-av-head-ico" style="color:' + esc(d.p.color || '#38bdf8') + '">' + LP.icon('calendar-check', { size: compact ? 18 : 22 }) + '</span>' +
                '<div><h3 class="lp-av-h">Agenda du Projet</h3><p class="lp-av-sub">' + esc((d.p.icon || '') + ' ' + d.p.title) + '</p></div></div>' +
                '<div class="lp-av-head-actions">' +
                '<button type="button" class="lp-btn lp-btn-sm" data-act="batch" aria-label="Planifier en lot">' + LP.icon('layers', { size: 14 }) + (compact ? '' : '<span>Planifier en lot</span>') + '</button>' +
                '<button type="button" class="lp-btn lp-btn-sm" data-act="open-month" aria-label="Voir dans l’Agenda">' + LP.icon('calendar', { size: 14 }) + (compact ? '' : '<span>Voir dans l’Agenda</span>') + '</button>' +
                '</div></header>';
        }

        function refresh(force) {
            if (destroyed) return;
            const d = load();
            const sig = signature(d);
            if (!force && sig === view.lastSig) return;
            view.lastSig = sig;
            const scroll = root.scrollTop;
            root.innerHTML = headHtml(d) + statsHtml(d) + timelineHtml(d) + todoHtml(d);
            root.scrollTop = scroll;
        }

        /* ---------- Actions ---------- */
        function afterChange() {
            refresh(true);
        }

        function toggleRow(r) {
            const A = agenda();
            if (!r.event) {
                A.syncFromAgenda({ silent: true });
                toast('Ce créneau n’existe plus dans l’Agenda : la liste a été mise à jour.', 'warn');
                afterChange();
                return;
            }
            const next = r.state !== 'done';
            A.setEventDone(r.event.id, next);
            A.syncFromAgenda({ silent: true });
            toast(next ? 'Créneau validé : « ' + r.nodeTitle + ' »' : 'Créneau rouvert : « ' + r.nodeTitle + ' »', next ? 'success' : 'info', next ? 'check-circle' : 'refresh');
            afterChange();
        }

        function deleteRow(r) {
            const A = agenda();
            const p = getProject(projectId);
            const node = getNode(p, r.nodeId);
            const seriesCount = node && r.slot.groupId ? node.schedule.slots.filter(s => s.groupId === r.slot.groupId).length : 0;
            const undoInfo = { date: r.slot.date, start: r.slot.start, end: r.slot.end };
            const done = (n, series) => {
                toast(series ? n + ' créneaux retirés de l’Agenda.' : 'Créneau retiré de l’Agenda.', 'info', 'trash');
                afterChange();
            };
            if (seriesCount > 1) {
                let choice = null;
                const body = el('div', { class: 'lp-av-delete-body' });
                body.innerHTML = '<p>Ce créneau fait partie d’une série de <strong>' + seriesCount + '</strong> occurrences.</p>' +
                    '<p class="lp-muted">« ' + esc(r.nodeTitle) + ' » — ' + esc(U.formatShortFR(r.date, true)) + ' · ' + esc(rangeText(r.start, r.end)) + '</p>';
                LP.ui.openModal({
                    title: 'Supprimer le créneau', icon: 'trash', body: body, width: 460, className: 'lp-modal-sm',
                    footer: [
                        { label: 'Annuler', kind: 'ghost' },
                        { spacer: true },
                        { label: 'Ce créneau seulement', kind: 'default', onClick: () => { choice = 'one'; A.unscheduleNode(projectId, r.nodeId, r.slot.id); done(1, false); } },
                        { label: 'Toute la série', kind: 'danger', onClick: () => { choice = 'series'; const n = A.unscheduleNode(projectId, r.nodeId, r.slot.id, { series: true }); done(n, true); } }
                    ],
                    onClose: () => { choice = choice; }
                });
                return;
            }
            LP.ui.confirm('Retirer ce créneau de l’Agenda ?', {
                title: 'Supprimer le créneau', danger: true, okLabel: 'Supprimer',
                detail: '« ' + r.nodeTitle + ' » — ' + U.formatShortFR(r.date, true) + ' · ' + rangeText(r.start, r.end)
            }).then(ok => {
                if (!ok) return;
                A.unscheduleNode(projectId, r.nodeId, r.slot.id);
                LP.ui.toast('Créneau retiré de l’Agenda.', {
                    type: 'info', icon: 'trash',
                    action: {
                        label: 'Annuler',
                        onClick: () => {
                            A.scheduleNode(projectId, r.nodeId, { date: undoInfo.date, start: undoInfo.start, end: undoInfo.end });
                            afterChange();
                        }
                    }
                });
                afterChange();
            });
        }

        function onClick(e) {
            const t = e.target.closest ? e.target.closest('[data-act]') : null;
            if (!t || !root.contains(t)) return;
            const act = t.getAttribute('data-act');
            const slotEl = t.closest('[data-slot]');
            const todoEl = t.closest('[data-node]');
            const r = slotEl ? view.rows[slotEl.getAttribute('data-slot')] : null;
            switch (act) {
                case 'toggle': if (r) toggleRow(r); break;
                case 'move':
                    if (r) LP.AgendaView.openScheduleDialog(projectId, r.nodeId, { slotId: r.slot.id }).then(ok => { if (ok) afterChange(); });
                    break;
                case 'view': if (r) agenda().openAt(r.date, 'day'); break;
                case 'delete': if (r) deleteRow(r); break;
                case 'group': {
                    const g = t.getAttribute('data-group');
                    view.collapsed[g] = !view.collapsed[g];
                    refresh(true);
                    break;
                }
                case 'more-past': view.showAllPast = true; refresh(true); break;
                case 'more-todo': view.showAllTodo = true; refresh(true); break;
                case 'batch': LP.AgendaView.openBatchPlanner(projectId).then(n => { if (n) afterChange(); }); break;
                case 'open-month': {
                    const up = load().ag.upcoming[0];
                    agenda().openAt(up ? up.date : agenda().today(), 'month');
                    break;
                }
                case 'suggest': {
                    const info = todoEl ? view.todo[todoEl.getAttribute('data-node')] : null;
                    const s = info ? info.sugs[parseInt(t.getAttribute('data-i'), 10)] : null;
                    if (!s) break;
                    const res = agenda().scheduleNode(projectId, info.item.nodeId, { date: s.date, start: s.start, end: s.end });
                    if (res.ok) toast('Planifié : « ' + info.item.title + ' » — ' + s.label, 'success', 'calendar-check');
                    else toast(res.reason || 'Planification impossible.', 'warn');
                    afterChange();
                    break;
                }
                case 'choose':
                    if (todoEl) LP.AgendaView.openScheduleDialog(projectId, todoEl.getAttribute('data-node')).then(ok => { if (ok) afterChange(); });
                    break;
                default: break;
            }
        }
        root.addEventListener('click', onClick);

        /* ---------- Rafraîchissement automatique (debounce rAF) ---------- */
        const later = U.raf(() => refresh(false));
        const same = id => U.sameId(id, projectId);
        const offs = [
            LP.bus.on(LP.EV.AGENDA_SYNCED, pl => { if (!pl || !pl.changes || pl.changes.some(c => same(c.projectId))) later(); }),
            LP.bus.on(LP.EV.NODE_CHANGED, pl => { if (pl && same(pl.projectId)) later(); }),
            LP.bus.on(LP.EV.GRAPH_CHANGED, pl => { if (pl && same(pl.projectId)) later(); }),
            LP.bus.on(LP.EV.PROGRESS_CHANGED, pl => { if (pl && same(pl.projectId)) later(); }),
            LP.bus.on(LP.EV.PROJECT_CHANGED, pl => { if (pl && same(pl.projectId)) later(); })
        ];

        refresh(true);

        return {
            refresh: function () { refresh(true); },
            destroy: function () {
                destroyed = true;
                later.cancel();
                offs.forEach(off => off());
                root.removeEventListener('click', onClick);
                if (root.parentNode) root.parentNode.removeChild(root);
            }
        };
    }


    /* ----------------------------------------------------------------------
       3. DIALOGUE DE PLANIFICATION / DÉPLACEMENT
       ---------------------------------------------------------------------- */
    const QUICK_DURATIONS = [30, 60, 90, 120, 180];

    function visionTextFor(project, node) {
        if (!project) return '';
        if (project.settings && project.settings.showVisionReminder === false) return '';
        if (LP.Engine && typeof LP.Engine.visionReminderFor === 'function') {
            try {
                const txt = LP.Engine.visionReminderFor(project, node.id);
                if (txt) return txt;
            } catch (e) { /* ignore */ }
        }
        const v = (project.vision || '').trim();
        const o = (project.objective || '').trim();
        if (v && o) return v + ' — Objectif : ' + o;
        return v || o || '';
    }

    function indexEventsByDate(excludeEventId) {
        const A = agenda();
        const map = {};
        const skip = excludeEventId !== null && excludeEventId !== undefined && excludeEventId !== '' ? String(excludeEventId) : null;
        A.listAllEvents().forEach(it => {
            if (!it || !it.event) return;
            if (skip !== null && String(it.event.id) === skip) return;
            const rg = A.eventRange(it.event);
            if (!rg.valid) return;
            (map[it.date] = map[it.date] || []).push({
                event: it.event,
                s: rg.s,
                e: rg.e,
                start: rg.start,
                end: rg.end || U.minToTime(rg.e)
            });
        });
        return map;
    }

    function openScheduleDialog(projectId, nodeId, opts) {
        opts = opts || {};
        const A = agenda();
        const project = getProject(projectId);
        const node = getNode(project, nodeId);
        if (!project || !node) {
            toast('Étape ou projet introuvable.', 'warn');
            return Promise.resolve(false);
        }

        const existingSlot = opts.slotId
            ? ((node.schedule && node.schedule.slots) || []).find(s => s.id === opts.slotId) || null
            : null;
        const isEdit = !!existingSlot;
        const tm = typeMeta(node.type);
        const defaultDur = Math.max(15, node.durationMin || tm.defaultDuration || 60);
        const seriesSlots = (isEdit && existingSlot.groupId)
            ? (node.schedule.slots || []).filter(s => s.groupId === existingSlot.groupId)
            : [];

        let initDate, initStart, initEnd, initDur, initDesc;
        if (isEdit) {
            initDate = U.isISO(existingSlot.date) ? existingSlot.date : A.today();
            initStart = existingSlot.start || '09h00';
            initEnd = existingSlot.end || '';
            const span = initEnd ? minutesBetween(initStart, initEnd) : 0;
            initDur = span > 0 ? span : defaultDur;
            if (!initEnd) {
                const sm = U.timeToMin(initStart);
                initEnd = U.minToTime(Math.min(1439, (isNaN(sm) ? 540 : sm) + initDur));
            }
            initDesc = (existingSlot.snapshot && existingSlot.snapshot.extra) || '';
        } else {
            const firstSug = A.suggestFreeSlot(defaultDur, { preferredStart: '09h00' });
            initDate = U.isISO(opts.date) ? opts.date : (firstSug ? firstSug.date : A.today());
            initStart = opts.start ? (fromInputTime(opts.start) || '09h00') : (firstSug ? firstSug.start : '09h00');
            initDur = defaultDur;
            const sm = U.timeToMin(initStart);
            initEnd = opts.end
                ? (fromInputTime(opts.end) || '')
                : (firstSug && !opts.start ? firstSug.end : U.minToTime(Math.min(1439, (isNaN(sm) ? 540 : sm) + initDur)));
            initDesc = '';
        }

        const st = {
            date: initDate,
            startInput: toInputTime(initStart) || '09:00',
            mode: 'duration',
            durationMin: initDur,
            endInput: toInputTime(initEnd) || '10:00',
            recKind: 'none',
            recInterval: 1,
            recDays: [U.weekday(initDate)],
            recSkipWeekends: false,
            recEndMode: 'count',
            recCount: 8,
            recUntil: U.addDays(initDate, 30),
            desc: initDesc
        };

        const excludeEvId = isEdit ? existingSlot.eventId : null;
        const eventsByDate = indexEventsByDate(excludeEvId);

        function computedEndTime() {
            const sm = U.timeToMin(st.startInput);
            if (isNaN(sm)) return '';
            if (st.mode === 'end') {
                const em = U.timeToMin(st.endInput);
                if (isNaN(em) || em <= sm) return '';
                return U.minToTime(Math.min(1439, em));
            }
            const d = Math.max(5, Math.round(Number(st.durationMin) || 0));
            if (sm + d > 1439) return U.minToTime(1439);
            return U.minToTime(sm + d);
        }

        function currentDuration() {
            const sm = U.timeToMin(st.startInput);
            if (st.mode === 'end') {
                const em = U.timeToMin(st.endInput);
                if (!isNaN(sm) && !isNaN(em) && em > sm) return em - sm;
                return defaultDur;
            }
            return Math.max(15, Math.round(Number(st.durationMin) || defaultDur));
        }

        function buildRecurrence() {
            if (isEdit || st.recKind === 'none') return null;
            const rec = {
                kind: st.recKind,
                interval: U.clamp(parseInt(st.recInterval, 10) || 1, 1, 52)
            };
            if (st.recKind === 'daily') rec.skipWeekends = !!st.recSkipWeekends;
            if (st.recKind === 'weekly') rec.daysOfWeek = st.recDays.length ? st.recDays.slice().sort((a, b) => a - b) : [U.weekday(st.date)];
            if (st.recEndMode === 'count') rec.count = U.clamp(parseInt(st.recCount, 10) || 1, 1, 180);
            else if (st.recEndMode === 'until' && U.isISO(st.recUntil)) rec.until = st.recUntil;
            return rec;
        }

        function validate() {
            if (!U.isISO(st.date)) return 'Veuillez choisir une date valide.';
            const sm = U.timeToMin(st.startInput);
            if (isNaN(sm)) return 'Veuillez indiquer une heure de début valide.';
            if (st.mode === 'end') {
                const em = U.timeToMin(st.endInput);
                if (isNaN(em)) return 'Veuillez indiquer une heure de fin valide.';
                if (em <= sm) return 'L’heure de fin doit être postérieure à l’heure de début.';
            } else {
                const d = Math.round(Number(st.durationMin) || 0);
                if (d < 5 || d > 720) return 'La durée doit être comprise entre 5 et 720 minutes.';
            }
            if (!isEdit && st.recKind !== 'none' && st.recEndMode === 'until') {
                if (!U.isISO(st.recUntil) || st.recUntil < st.date) return 'La date de fin de récurrence doit être postérieure ou égale à la date de début.';
            }
            return '';
        }

        return new Promise(resolve => {
            let settled = false;
            const finish = val => { if (!settled) { settled = true; resolve(val); } };

            const body = el('div', { class: 'lp-av-dlg' });

            /* 1. Rappel Vision / Objectif */
            const vText = visionTextFor(project, node);
            if (vText) {
                const vis = el('div', { class: 'lp-av-vision' });
                vis.innerHTML = '<span class="lp-av-vision-ico">' + LP.icon('target', { size: 16 }) + '</span>' +
                    '<div class="lp-av-vision-body"><span class="lp-av-vision-cap">Cap du projet</span>' +
                    '<span class="lp-av-vision-txt">' + esc(U.truncate(vText, 220)) + '</span></div>';
                body.appendChild(vis);
            }

            /* 2. Contexte du nœud */
            const nodeCard = el('div', { class: 'lp-av-dlg-node', style: { '--av-c': tm.color } });
            nodeCard.innerHTML = '<span class="lp-av-dlg-node-ico" style="color:' + tm.color + '">' + LP.icon(tm.icon, { size: 18 }) + '</span>' +
                '<div class="lp-av-dlg-node-txt"><span class="lp-av-dlg-node-title">' + esc(node.title) + '</span>' +
                '<span class="lp-av-dlg-node-meta">' + esc((project.icon || '') + ' ' + project.title) + ' · ' + esc(tm.short) + ' · Durée prévue ' + esc(U.formatDuration(defaultDur)) + '</span></div>';
            body.appendChild(nodeCard);

            /* 3. Suggestions de créneaux libres */
            const sugsSec = el('section', { class: 'lp-av-dlg-sec' });
            const sugsHead = el('div', { class: 'lp-av-dlg-sec-head' });
            sugsHead.innerHTML = '<span class="lp-av-dlg-sec-title">' + LP.icon('lightbulb', { size: 14 }) + '<span>Créneaux libres suggérés</span></span>';
            const sugsWrap = el('div', { class: 'lp-av-dlg-sugs' });
            sugsSec.appendChild(sugsHead);
            sugsSec.appendChild(sugsWrap);
            body.appendChild(sugsSec);

            /* 4. Date & Horaires */
            const timeSec = el('section', { class: 'lp-av-dlg-sec' });
            const grid = el('div', { class: 'lp-av-dlg-grid' });

            const dateWrap = el('label', { class: 'lp-field' });
            dateWrap.appendChild(el('span', { class: 'lp-field-label', text: 'Date' }));
            const dateInput = el('input', { class: 'lp-input', type: 'date', value: st.date });
            const dateFr = el('span', { class: 'lp-av-dlg-date-fr', text: longDate(st.date) });
            dateWrap.appendChild(dateInput);
            dateWrap.appendChild(dateFr);

            const startWrap = el('label', { class: 'lp-field' });
            startWrap.appendChild(el('span', { class: 'lp-field-label', text: 'Heure de début' }));
            const startInput = el('input', { class: 'lp-input', type: 'time', value: st.startInput, step: '300' });
            startWrap.appendChild(startInput);

            grid.appendChild(dateWrap);
            grid.appendChild(startWrap);
            timeSec.appendChild(grid);

            /* Mode Durée / Fin */
            const modeRow = el('div', { class: 'lp-av-dlg-row' });
            const modeSeg = LP.ui.segmented([
                { value: 'duration', label: 'Durée', icon: 'clock' },
                { value: 'end', label: 'Heure de fin', icon: 'calendar' }
            ], st.mode, val => {
                st.mode = val;
                if (val === 'end') {
                    const ce = computedEndTime();
                    if (ce) { st.endInput = toInputTime(ce); endInput.value = st.endInput; }
                } else {
                    const sm = U.timeToMin(st.startInput), em = U.timeToMin(st.endInput);
                    if (!isNaN(sm) && !isNaN(em) && em > sm) {
                        st.durationMin = em - sm;
                        durInput.value = String(st.durationMin);
                    }
                }
                syncModeUI();
                updatePreview();
            });
            const computedBadge = el('span', { class: 'lp-av-dlg-computed' });
            modeRow.appendChild(modeSeg.el);
            modeRow.appendChild(computedBadge);
            timeSec.appendChild(modeRow);

            /* Panneau Durée */
            const durBox = el('div', { class: 'lp-av-dur-box' });
            const durChips = el('div', { class: 'lp-av-dur-chips' });
            QUICK_DURATIONS.forEach(m => {
                const b = el('button', { type: 'button', class: 'lp-av-dur-chip', 'data-min': String(m), text: U.formatDuration(m) });
                b.addEventListener('click', () => {
                    st.durationMin = m;
                    durInput.value = String(m);
                    syncDurChips();
                    renderSuggestions();
                    updatePreview();
                });
                durChips.appendChild(b);
            });
            const durCustom = el('div', { class: 'lp-av-dur-custom' });
            const durInput = el('input', { class: 'lp-input', type: 'number', min: '5', max: '720', step: '5', value: String(st.durationMin), 'aria-label': 'Durée en minutes' });
            durCustom.appendChild(durInput);
            durCustom.appendChild(el('span', { class: 'lp-input-suffix', text: 'min' }));
            durBox.appendChild(durChips);
            durBox.appendChild(durCustom);
            timeSec.appendChild(durBox);

            /* Panneau Heure de fin */
            const endBox = el('div', { class: 'lp-av-end-box' });
            const endWrap = el('label', { class: 'lp-field' });
            endWrap.appendChild(el('span', { class: 'lp-field-label', text: 'Heure de fin' }));
            const endInput = el('input', { class: 'lp-input', type: 'time', value: st.endInput, step: '300' });
            endWrap.appendChild(endInput);
            endBox.appendChild(endWrap);
            timeSec.appendChild(endBox);

            body.appendChild(timeSec);

            /* 5. Récurrence */
            const recSec = el('section', { class: 'lp-av-dlg-sec lp-av-rec' });
            const recHead = el('div', { class: 'lp-av-dlg-sec-head' });
            recHead.innerHTML = '<span class="lp-av-dlg-sec-title">' + LP.icon('repeat', { size: 14 }) + '<span>Récurrence</span></span>';
            recSec.appendChild(recHead);

            let recBox = null;
            let recUnitEl = null;
            let recSkipWrap = null;
            let recDaysWrap = null;
            let recCountInput = null;
            let recUntilInput = null;

            if (isEdit) {
                const note = el('p', { class: 'lp-av-rec-series-note' });
                if (seriesSlots.length > 1) {
                    note.textContent = 'Ce créneau appartient à une série de ' + seriesSlots.length + ' occurrences (' + recurrenceSummary(existingSlot.recurrence) + '). La modification s’applique uniquement à ce créneau.';
                } else {
                    note.textContent = 'Modification de la date et de l’horaire de ce créneau unique.';
                }
                recSec.appendChild(note);
            } else {
                const recSeg = LP.ui.segmented([
                    { value: 'none', label: 'Aucune' },
                    { value: 'daily', label: 'Quotidienne' },
                    { value: 'weekly', label: 'Hebdomadaire' },
                    { value: 'monthly', label: 'Mensuelle' }
                ], st.recKind, val => {
                    st.recKind = val;
                    if (val === 'weekly' && !st.recDays.length) st.recDays = [U.weekday(st.date)];
                    syncRecUI();
                    updatePreview();
                });
                recSec.appendChild(recSeg.el);

                recBox = el('div', { class: 'lp-av-rec-box' });

                /* Intervalle + skipWeekends */
                const intRow = el('div', { class: 'lp-av-rec-row' });
                const intWrap = el('label', { class: 'lp-av-rec-interval' });
                intWrap.appendChild(el('span', { text: 'Tous les' }));
                const intInput = el('input', { class: 'lp-input', type: 'number', min: '1', max: '52', value: String(st.recInterval), 'aria-label': 'Intervalle de récurrence' });
                recUnitEl = el('span', { text: 'jours' });
                intWrap.appendChild(intInput);
                intWrap.appendChild(recUnitEl);
                intRow.appendChild(intWrap);

                recSkipWrap = el('label', { class: 'lp-field lp-field-check' });
                const skipCb = el('input', { class: 'lp-check', type: 'checkbox' });
                skipCb.checked = st.recSkipWeekends;
                recSkipWrap.appendChild(skipCb);
                recSkipWrap.appendChild(el('span', { class: 'lp-field-text', text: 'Hors week-ends' }));
                intRow.appendChild(recSkipWrap);
                recBox.appendChild(intRow);

                /* Pastilles L M M J V S D */
                recDaysWrap = el('div', { class: 'lp-av-weekdays', role: 'group', 'aria-label': 'Jours de la semaine' });
                WEEKDAY_PILLS.forEach(p => {
                    const b = el('button', { type: 'button', class: 'lp-av-wday', 'data-day': String(p.n), 'aria-label': p.long, title: p.long, text: p.short });
                    b.addEventListener('click', () => {
                        const i = st.recDays.indexOf(p.n);
                        if (i >= 0) {
                            if (st.recDays.length > 1) st.recDays.splice(i, 1);
                        } else {
                            st.recDays.push(p.n);
                        }
                        syncDayPills();
                        updatePreview();
                    });
                    recDaysWrap.appendChild(b);
                });
                recBox.appendChild(recDaysWrap);

                /* Fin de récurrence */
                const endRecRow = el('div', { class: 'lp-av-rec-end' });
                const endModeSelect = el('select', { class: 'lp-input lp-select', 'aria-label': 'Condition de fin de récurrence' }, [
                    el('option', { value: 'count', text: 'Après N occurrences' }),
                    el('option', { value: 'until', text: 'Jusqu’à une date' }),
                    el('option', { value: 'horizon', text: 'Horizon 90 jours' })
                ]);
                endModeSelect.value = st.recEndMode;

                recCountInput = el('input', { class: 'lp-input', type: 'number', min: '1', max: '180', value: String(st.recCount), 'aria-label': 'Nombre d’occurrences' });
                recUntilInput = el('input', { class: 'lp-input', type: 'date', value: st.recUntil, 'aria-label': 'Date de fin' });

                endRecRow.appendChild(endModeSelect);
                endRecRow.appendChild(recCountInput);
                endRecRow.appendChild(recUntilInput);
                recBox.appendChild(endRecRow);
                recSec.appendChild(recBox);

                intInput.addEventListener('input', () => { st.recInterval = U.clamp(parseInt(intInput.value, 10) || 1, 1, 52); updatePreview(); });
                skipCb.addEventListener('change', () => { st.recSkipWeekends = skipCb.checked; updatePreview(); });
                endModeSelect.addEventListener('change', () => { st.recEndMode = endModeSelect.value; syncRecUI(); updatePreview(); });
                recCountInput.addEventListener('input', () => { st.recCount = U.clamp(parseInt(recCountInput.value, 10) || 1, 1, 180); updatePreview(); });
                recUntilInput.addEventListener('change', () => { st.recUntil = recUntilInput.value; updatePreview(); });
            }
            body.appendChild(recSec);

            /* 6. Note facultative (nouveau créneau uniquement) */
            if (!isEdit) {
                const noteField = LP.ui.field({
                    label: 'Note pour l’Agenda (facultatif)',
                    value: st.desc,
                    placeholder: 'Précision ou contexte affiché dans l’événement Agenda…',
                    onInput: v => { st.desc = v; }
                });
                noteField.el.classList.add('lp-av-dlg-note');
                body.appendChild(noteField.el);
            }

            /* 7. Aperçu des occurrences & détection des conflits */
            const prevSec = el('section', { class: 'lp-av-preview' });
            const prevHead = el('div', { class: 'lp-av-preview-head' });
            const prevSummary = el('span', { class: 'lp-av-preview-summary' });
            prevHead.appendChild(prevSummary);
            const prevList = el('div', { class: 'lp-av-preview-list' });
            prevSec.appendChild(prevHead);
            prevSec.appendChild(prevList);
            body.appendChild(prevSec);

            /* Erreur de validation */
            const errEl = el('p', { class: 'lp-field-error lp-av-dlg-err' });
            body.appendChild(errEl);

            /* ---------- Synchronisation UI ---------- */
            function syncDurChips() {
                Array.from(durChips.querySelectorAll('.lp-av-dur-chip')).forEach(b => {
                    b.classList.toggle('is-active', parseInt(b.getAttribute('data-min'), 10) === Math.round(Number(st.durationMin)));
                });
            }

            function syncDayPills() {
                if (!recDaysWrap) return;
                Array.from(recDaysWrap.querySelectorAll('.lp-av-wday')).forEach(b => {
                    const on = st.recDays.indexOf(parseInt(b.getAttribute('data-day'), 10)) >= 0;
                    b.classList.toggle('is-on', on);
                    b.setAttribute('aria-pressed', on ? 'true' : 'false');
                });
            }

            function syncModeUI() {
                durBox.style.display = st.mode === 'duration' ? '' : 'none';
                endBox.style.display = st.mode === 'end' ? '' : 'none';
                syncDurChips();
            }

            function syncRecUI() {
                if (!recBox) return;
                recBox.style.display = st.recKind === 'none' ? 'none' : '';
                if (st.recKind === 'none') return;
                const unitMap = { daily: 'jour(s)', weekly: 'semaine(s)', monthly: 'mois' };
                recUnitEl.textContent = unitMap[st.recKind] || 'jours';
                recSkipWrap.style.display = st.recKind === 'daily' ? '' : 'none';
                recDaysWrap.style.display = st.recKind === 'weekly' ? '' : 'none';
                recCountInput.style.display = st.recEndMode === 'count' ? '' : 'none';
                recUntilInput.style.display = st.recEndMode === 'until' ? '' : 'none';
                syncDayPills();
            }

            let curSugs = [];
            function renderSuggestions() {
                const dur = currentDuration();
                const pref = fromInputTime(st.startInput) || '09h00';
                curSugs = A.suggestSlots(dur, 3, {
                    preferredStart: pref,
                    exclude: excludeEvId !== null && excludeEvId !== undefined ? [excludeEvId] : []
                });
                sugsWrap.innerHTML = '';
                if (!curSugs.length) {
                    sugsWrap.innerHTML = '<span class="lp-av-nosug">Aucun créneau libre trouvé sous 14 jours pour ' + esc(U.formatDuration(dur)) + '.</span>';
                    return;
                }
                const curStartStr = fromInputTime(st.startInput);
                curSugs.forEach(s => {
                    const picked = s.date === st.date && s.start === curStartStr;
                    const btn = el('button', { type: 'button', class: 'lp-av-dlg-sug' + (picked ? ' is-picked' : '') });
                    btn.innerHTML = LP.icon('calendar-plus', { size: 13 }) + '<span>' + esc(s.label) + '</span>';
                    btn.addEventListener('click', () => {
                        st.date = s.date;
                        st.startInput = toInputTime(s.start);
                        st.endInput = toInputTime(s.end);
                        dateInput.value = st.date;
                        dateFr.textContent = longDate(st.date);
                        startInput.value = st.startInput;
                        endInput.value = st.endInput;
                        if (!isEdit && st.recKind === 'weekly') {
                            st.recDays = [U.weekday(st.date)];
                            syncDayPills();
                        }
                        renderSuggestions();
                        updatePreview();
                    });
                    sugsWrap.appendChild(btn);
                });
            }

            let submitBtnRef = null;
            function updatePreview() {
                const err = validate();
                errEl.textContent = err;

                const startStr = fromInputTime(st.startInput);
                const endStr = computedEndTime();
                if (st.mode === 'duration') {
                    computedBadge.textContent = endStr ? ('Fin : ' + endStr) : 'Fin invalide';
                } else {
                    const sm = U.timeToMin(st.startInput), em = U.timeToMin(st.endInput);
                    computedBadge.textContent = (!isNaN(sm) && !isNaN(em) && em > sm) ? ('Durée : ' + U.formatDuration(em - sm)) : 'Horaire invalide';
                }

                if (err || !startStr) {
                    prevSummary.textContent = 'Aperçu indisponible';
                    prevList.innerHTML = '';
                    return;
                }

                const rec = buildRecurrence();
                const dates = rec ? A.occurrences(st.date, rec) : [st.date];
                const sm = U.timeToMin(startStr);
                const em = endStr ? U.timeToMin(endStr) : (sm + 60);

                let totalConflicts = 0;
                const checked = dates.map(d => {
                    const dayEvs = eventsByDate[d] || [];
                    const hits = dayEvs.filter(x => x.s < em && x.e > sm);
                    if (hits.length) totalConflicts++;
                    return { date: d, hits: hits };
                });

                const occLabel = dates.length > 1 ? (dates.length + ' occurrences') : '1 créneau';
                prevSummary.innerHTML = '<span>' + LP.icon('calendar-check', { size: 14 }) + ' Aperçu — <strong>' + esc(occLabel) + '</strong></span>' +
                    (totalConflicts
                        ? '<span class="lp-av-prev-conflict">' + LP.icon('alert', { size: 13 }) + ' ' + totalConflicts + ' conflit' + (totalConflicts > 1 ? 's' : '') + '</span>'
                        : '<span class="lp-av-prev-ok">' + LP.icon('check', { size: 13 }) + ' Aucun conflit</span>');

                const shown = checked.slice(0, 6);
                let html = shown.map(item => {
                    const has = item.hits.length > 0;
                    const cText = has
                        ? item.hits.slice(0, 2).map(h => esc(U.truncate(h.event.title || 'Événement', 28)) + ' (' + esc(rangeText(h.start, h.end)) + ')').join(', ') +
                          (item.hits.length > 2 ? ' +' + (item.hits.length - 2) : '')
                        : 'Créneau libre';
                    return '<div class="lp-av-prev-row' + (has ? ' has-conflict' : '') + '">' +
                        '<span class="lp-av-prev-date">' + esc(U.formatShortFR(item.date, true)) + '</span>' +
                        '<span class="lp-av-prev-time">' + esc(rangeText(startStr, endStr)) + '</span>' +
                        '<span class="lp-av-prev-status ' + (has ? 'lp-av-prev-conflict' : 'lp-av-prev-ok') + '">' +
                        LP.icon(has ? 'alert' : 'check', { size: 12 }) + '<span>' + cText + '</span></span></div>';
                }).join('');

                if (checked.length > 6) {
                    const rest = checked.length - 6;
                    const restConf = checked.slice(6).filter(x => x.hits.length > 0).length;
                    html += '<div class="lp-av-prev-more">… et ' + rest + ' autre' + (rest > 1 ? 's' : '') + ' occurrence' + (rest > 1 ? 's' : '') +
                        (restConf ? ' (dont ' + restConf + ' avec conflit)' : '') + '</div>';
                }
                prevList.innerHTML = html;

                if (submitBtnRef && !isEdit) {
                    const sp = submitBtnRef.querySelector('span');
                    if (sp) sp.textContent = dates.length > 1 ? ('Planifier (' + dates.length + ')') : 'Planifier';
                }
            }

            /* Écouteurs de champs */
            dateInput.addEventListener('change', () => {
                st.date = dateInput.value;
                dateFr.textContent = longDate(st.date);
                renderSuggestions();
                updatePreview();
            });
            startInput.addEventListener('input', () => {
                st.startInput = startInput.value;
                renderSuggestions();
                updatePreview();
            });
            durInput.addEventListener('input', () => {
                st.durationMin = parseInt(durInput.value, 10) || 0;
                syncDurChips();
                renderSuggestions();
                updatePreview();
            });
            endInput.addEventListener('input', () => {
                st.endInput = endInput.value;
                renderSuggestions();
                updatePreview();
            });

            /* Actions de pied de modale */
            function onSubmit() {
                const err = validate();
                if (err) { errEl.textContent = err; return false; }
                const startStr = fromInputTime(st.startInput);
                const endStr = computedEndTime();
                if (isEdit) {
                    const ok = A.rescheduleSlot(projectId, nodeId, existingSlot.id, {
                        date: st.date, start: startStr, end: endStr
                    });
                    if (!ok) {
                        toast('Impossible de mettre à jour ce créneau.', 'warn');
                        return false;
                    }
                    toast('Créneau mis à jour : ' + U.formatShortFR(st.date, true) + ' · ' + rangeText(startStr, endStr), 'success', 'calendar-check');
                    finish(true);
                    return true;
                }
                const rec = buildRecurrence();
                const res = A.scheduleNode(projectId, nodeId, {
                    date: st.date,
                    start: startStr,
                    end: endStr,
                    durationMin: currentDuration(),
                    recurrence: rec,
                    desc: st.desc
                });
                if (!res.ok) {
                    errEl.textContent = res.reason || 'Planification impossible.';
                    return false;
                }
                toast(res.created > 1
                    ? (res.created + ' créneaux planifiés dans l’Agenda.')
                    : ('Planifié : ' + U.formatShortFR(st.date, true) + ' · ' + rangeText(startStr, endStr)),
                    'success', 'calendar-check');
                finish(true);
                return true;
            }

            const footer = [];
            if (isEdit) {
                footer.push({
                    label: 'Retirer de l’Agenda', kind: 'danger', icon: 'trash',
                    onClick: () => {
                        A.unscheduleNode(projectId, nodeId, existingSlot.id);
                        toast('Créneau retiré de l’Agenda.', 'info', 'trash');
                        finish(true);
                        return true;
                    }
                });
                footer.push({ spacer: true });
            }
            footer.push({ label: 'Annuler', kind: 'ghost', onClick: () => { finish(false); } });
            footer.push({
                label: isEdit ? 'Mettre à jour' : 'Planifier',
                kind: 'primary',
                icon: 'calendar-check',
                onClick: () => onSubmit()
            });

            const modal = LP.ui.openModal({
                title: isEdit ? 'Modifier le créneau' : 'Planifier dans l’Agenda',
                subtitle: node.title,
                icon: isEdit ? 'move' : 'calendar-plus',
                body: body,
                width: 600,
                className: 'lp-av-modal',
                footer: footer,
                onClose: () => finish(false)
            });

            submitBtnRef = modal.el.querySelector('.lp-modal-foot .lp-btn-primary');
            syncModeUI();
            syncRecUI();
            renderSuggestions();
            updatePreview();
        });
    }

    /* ----------------------------------------------------------------------
       4. PLANIFICATEUR EN LOT
       ---------------------------------------------------------------------- */
    function openBatchPlanner(projectId) {
        const A = agenda();
        const project = getProject(projectId);
        if (!project) return Promise.resolve(0);
        const ag = A.getProjectAgenda(projectId);
        const unplanned = ag.unplanned || [];
        if (!unplanned.length) {
            toast('Toutes les étapes déverrouillées sont déjà planifiées.', 'info', 'calendar-check');
            return Promise.resolve(0);
        }

        const opts = {
            fromDate: A.today(),
            preferredStart: '09:00',
            skipWeekends: false
        };

        const items = unplanned.map((u, idx) => ({
            nodeId: u.nodeId,
            title: u.title,
            type: u.type,
            priority: u.priority || 'normal',
            durationMin: Math.max(15, u.durationMin || 60),
            checked: idx < 8,
            slot: null
        }));

        return new Promise(resolve => {
            let settled = false;
            const finish = n => { if (!settled) { settled = true; resolve(n); } };

            const body = el('div', { class: 'lp-av-batch' });

            /* Barre d'options globales */
            const optBar = el('div', { class: 'lp-av-batch-opts' });

            const fromWrap = el('label', { class: 'lp-field lp-av-batch-opt' });
            fromWrap.appendChild(el('span', { class: 'lp-field-label', text: 'À partir du' }));
            const fromInput = el('input', { class: 'lp-input', type: 'date', value: opts.fromDate });
            fromWrap.appendChild(fromInput);

            const prefWrap = el('label', { class: 'lp-field lp-av-batch-opt' });
            prefWrap.appendChild(el('span', { class: 'lp-field-label', text: 'Heure préférée' }));
            const prefInput = el('input', { class: 'lp-input', type: 'time', value: opts.preferredStart, step: '900' });
            prefWrap.appendChild(prefInput);

            const wkWrap = el('label', { class: 'lp-field lp-field-check lp-av-batch-wk' });
            const wkCb = el('input', { class: 'lp-check', type: 'checkbox' });
            wkWrap.appendChild(wkCb);
            wkWrap.appendChild(el('span', { class: 'lp-field-text', text: 'Hors week-ends' }));

            optBar.appendChild(fromWrap);
            optBar.appendChild(prefWrap);
            optBar.appendChild(wkWrap);
            body.appendChild(optBar);

            /* Barre de sélection + résumé */
            const bar = el('div', { class: 'lp-av-batch-bar' });
            const summaryEl = el('span', { class: 'lp-av-batch-summary' });
            const toggleAllBtn = el('button', { type: 'button', class: 'lp-btn lp-btn-sm lp-btn-ghost', text: 'Tout sélectionner' });
            bar.appendChild(summaryEl);
            bar.appendChild(toggleAllBtn);
            body.appendChild(bar);

            /* Liste des étapes */
            const listEl = el('div', { class: 'lp-av-batch-list lp-scroll' });
            body.appendChild(listEl);

            let planBtnRef = null;

            function recomputeSlots() {
                const exclude = [];
                const pref = fromInputTime(opts.preferredStart) || '09h00';
                const from = U.isISO(opts.fromDate) ? opts.fromDate : A.today();
                items.forEach(it => {
                    if (!it.checked) { it.slot = null; return; }
                    const dur = Math.max(15, Math.round(Number(it.durationMin) || 60));
                    const sug = A.suggestFreeSlot(dur, {
                        fromDate: from,
                        preferredStart: pref,
                        skipWeekends: opts.skipWeekends,
                        daysAhead: 30,
                        exclude: exclude.slice()
                    });
                    it.slot = sug;
                    if (sug) exclude.push({ date: sug.date, start: sug.start, end: sug.end });
                });
                renderRows();
            }

            function renderRows() {
                listEl.innerHTML = '';
                let selectedCount = 0;
                let readyCount = 0;
                let totalMin = 0;

                items.forEach(it => {
                    const tm = typeMeta(it.type);
                    const pm = LP.PRIORITY_META[it.priority];
                    if (it.checked) {
                        selectedCount++;
                        totalMin += Math.max(15, Math.round(Number(it.durationMin) || 60));
                        if (it.slot) readyCount++;
                    }
                    const row = el('div', { class: 'lp-av-batch-row' + (it.checked ? '' : ' is-off'), style: { '--av-c': tm.color } });

                    const cb = el('input', { type: 'checkbox', class: 'lp-check', 'aria-label': 'Sélectionner ' + it.title });
                    cb.checked = it.checked;
                    cb.addEventListener('change', () => { it.checked = cb.checked; recomputeSlots(); });

                    const main = el('div', { class: 'lp-av-batch-main' });
                    main.innerHTML = '<span class="lp-av-type-ico" style="color:' + tm.color + '">' + LP.icon(tm.icon, { size: 15 }) + '</span>' +
                        '<div class="lp-av-batch-txt"><span class="lp-av-batch-title">' + esc(it.title) + '</span>' +
                        '<span class="lp-av-batch-meta">' + esc(tm.short) +
                        (pm && (it.priority === 'high' || it.priority === 'critical')
                            ? ' · <span style="color:' + pm.color + '">' + esc(pm.label) + '</span>'
                            : '') + '</span></div>';

                    const durWrap = el('div', { class: 'lp-av-batch-dur' });
                    const durInp = el('input', { class: 'lp-input', type: 'number', min: '15', max: '480', step: '15', value: String(it.durationMin), 'aria-label': 'Durée en minutes pour ' + it.title });
                    durInp.disabled = !it.checked;
                    durInp.addEventListener('change', () => {
                        it.durationMin = U.clamp(parseInt(durInp.value, 10) || 60, 15, 480);
                        durInp.value = String(it.durationMin);
                        recomputeSlots();
                    });
                    durWrap.appendChild(durInp);
                    durWrap.appendChild(el('span', { class: 'lp-input-suffix', text: 'min' }));

                    const slotEl = el('div', { class: 'lp-av-batch-slot' + (it.checked && !it.slot ? ' is-missing' : '') });
                    if (!it.checked) {
                        slotEl.innerHTML = '<span class="lp-faint">Ignoré</span>';
                    } else if (it.slot) {
                        slotEl.innerHTML = LP.icon('calendar-check', { size: 13 }) +
                            '<span>' + esc(U.formatRelativeFR(it.slot.date)) + ' · ' + esc(rangeText(it.slot.start, it.slot.end)) + '</span>';
                    } else {
                        slotEl.innerHTML = LP.icon('alert', { size: 13 }) + '<span>Aucun créneau libre</span>';
                    }

                    row.appendChild(cb);
                    row.appendChild(main);
                    row.appendChild(durWrap);
                    row.appendChild(slotEl);
                    listEl.appendChild(row);
                });

                summaryEl.textContent = selectedCount + ' / ' + items.length + ' étape' + (items.length > 1 ? 's' : '') +
                    ' · ' + U.formatDuration(totalMin);
                toggleAllBtn.textContent = selectedCount === items.length ? 'Tout désélectionner' : 'Tout sélectionner';
                if (planBtnRef) {
                    planBtnRef.disabled = readyCount === 0;
                    const sp = planBtnRef.querySelector('span');
                    if (sp) sp.textContent = readyCount > 0 ? ('Tout planifier (' + readyCount + ')') : 'Tout planifier';
                }
            }

            fromInput.addEventListener('change', () => { opts.fromDate = fromInput.value; recomputeSlots(); });
            prefInput.addEventListener('change', () => { opts.preferredStart = prefInput.value; recomputeSlots(); });
            wkCb.addEventListener('change', () => { opts.skipWeekends = wkCb.checked; recomputeSlots(); });
            toggleAllBtn.addEventListener('click', () => {
                const allOn = items.every(it => it.checked);
                items.forEach(it => { it.checked = !allOn; });
                recomputeSlots();
            });

            const modal = LP.ui.openModal({
                title: 'Planifier en lot',
                subtitle: (project.icon || '') + ' ' + project.title + ' — créneaux successifs sans chevauchement',
                icon: 'layers',
                body: body,
                width: 680,
                className: 'lp-av-modal lp-av-batch-modal',
                footer: [
                    { label: 'Annuler', kind: 'ghost', onClick: () => finish(0) },
                    {
                        label: 'Tout planifier', kind: 'primary', icon: 'calendar-check',
                        onClick: () => {
                            const todo = items.filter(it => it.checked && it.slot);
                            if (!todo.length) return false;
                            let count = 0;
                            A.batch(() => {
                                todo.forEach(it => {
                                    const r = A.scheduleNode(projectId, it.nodeId, {
                                        date: it.slot.date,
                                        start: it.slot.start,
                                        end: it.slot.end,
                                        durationMin: it.durationMin
                                    });
                                    if (r && r.ok) count++;
                                });
                            });
                            if (count > 0) {
                                toast(count + ' étape' + (count > 1 ? 's planifiées' : ' planifiée') + ' dans l’Agenda.', 'success', 'calendar-check');
                            } else {
                                toast('Aucun créneau n’a pu être planifié.', 'warn');
                            }
                            finish(count);
                            return true;
                        }
                    }
                ],
                onClose: () => finish(0)
            });

            planBtnRef = modal.el.querySelector('.lp-modal-foot .lp-btn-primary');
            recomputeSlots();
        });
    }

    /* ----------------------------------------------------------------------
       5. API PUBLIQUE
       ---------------------------------------------------------------------- */
    LP.AgendaView = {
        render: render,
        openScheduleDialog: openScheduleDialog,
        openBatchPlanner: openBatchPlanner
    };
})();
