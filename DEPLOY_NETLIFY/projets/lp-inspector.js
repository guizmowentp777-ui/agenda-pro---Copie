/* ==========================================================================
   LP INSPECTOR — tiroir d'inspection (Projets de Vie & Workflows)
   --------------------------------------------------------------------------
   const ins = LP.Inspector.mount(container)
   ins.show(projectId, nodeIds[])   // [] = état vide, [id] = formulaire, [a,b…] = groupé
   ins.hide() · ins.isOpen() · ins.refresh() · ins.destroy()
   Hooks (à brancher par le Shell) :
     ins.onRequestSelect(nodeId) · ins.onRequestFocus(nodeId)
     ins.onAlign(mode) · ins.onClose()
   Toutes les écritures passent par LP.Store / LP.Engine / LP.Agenda(View).
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    const U = LP.util;
    const el = U.el;

    /* Mémoire (partagée entre montages) : sections repliées, listes dépliées. */
    const SECTION_COLLAPSED = {};
    const LIST_EXPANDED = {};

    const STATUS_CHOICES = [
        { value: 'pending', label: 'En attente' },
        { value: 'active', label: 'Actif' },
        { value: 'blocked', label: 'Bloqué' },
        { value: 'done', label: 'Terminé' },
        { value: 'scheduled', label: 'Planifié' }
    ];
    const PRIORITY_ORDER = ['low', 'normal', 'high', 'critical'];
    const SEVERITY_CHOICES = [
        { value: 'low', label: 'Faible', color: '#34d399' },
        { value: 'medium', label: 'Moyenne', color: '#fbbf24' },
        { value: 'high', label: 'Élevée', color: '#f87171' }
    ];
    const SLOT_STATES = {
        planned: { label: 'Planifié', color: '#38bdf8', icon: 'calendar' },
        done: { label: 'Fait', color: '#34d399', icon: 'check' },
        missed: { label: 'Manqué', color: '#f87171', icon: 'alert' },
        moved: { label: 'Reporté', color: '#fbbf24', icon: 'refresh' }
    };
    const DONE_VIA = {
        workflow: 'Manuellement, depuis le workflow',
        agenda: 'Via l’Agenda (créneau coché)',
        focus: 'Pendant une session Mode Focus'
    };
    const DAY_INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const DAY_NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
    const DAY_SHORT = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
    const DURATION_SHORTCUTS = [
        { min: 15, label: '15 min' }, { min: 30, label: '30 min' }, { min: 60, label: '1 h' },
        { min: 120, label: '2 h' }, { min: 240, label: '4 h' }
    ];
    const SHORTCUTS = [
        { keys: ['Espace'], text: 'Maintenir pour déplacer la vue' },
        { keys: ['+', '−'], text: 'Zoom avant / arrière' },
        { keys: ['0'], text: 'Ajuster le workflow à l’écran' },
        { keys: ['Ctrl', 'A'], text: 'Tout sélectionner' },
        { keys: ['Ctrl', 'D'], text: 'Dupliquer la sélection' },
        { keys: ['Suppr'], text: 'Supprimer la sélection' },
        { keys: ['Ctrl', 'Z'], text: 'Annuler' },
        { keys: ['Ctrl', 'Y'], text: 'Rétablir' },
        { keys: ['↑ ↓ ← →'], text: 'Déplacer les nœuds sélectionnés' },
        { keys: ['Échap'], text: 'Désélectionner / fermer' }
    ];

    /* ----------------------------------------------------------------------
       1. PETITS OUTILS DOM
       ---------------------------------------------------------------------- */
    function ico(name, size, cls) { return LP.iconEl(name, { size: size || 16, cls: cls }); }

    function btn(o) {
        const cls = 'lp-btn' + (o.kind ? ' lp-btn-' + o.kind : '') + (o.size === 'sm' ? ' lp-btn-sm' : '') +
            (o.iconOnly ? ' lp-btn-icon' : '') + (o.cls ? ' ' + o.cls : '');
        const b = el('button', { type: 'button', class: cls });
        if (o.icon) b.appendChild(ico(o.icon, o.iconSize || (o.size === 'sm' ? 14 : 15)));
        if (o.label && !o.iconOnly) b.appendChild(el('span', { text: o.label }));
        const aria = o.aria || o.title || o.label;
        if (aria) b.setAttribute('aria-label', aria);
        if (o.title) b.setAttribute('data-lp-tip', o.title);
        if (o.fk) b.setAttribute('data-fk', o.fk);
        if (o.active) b.classList.add('is-active');
        if (o.disabled) b.disabled = true;
        if (o.onClick) b.addEventListener('click', e => { e.preventDefault(); o.onClick(e, b); });
        return b;
    }

    function chipEl(text, o) {
        const t = el('span');
        t.innerHTML = LP.ui.chip(text, o);
        return t.firstChild;
    }

    function field(label, control, hint, cls) {
        const w = el('div', { class: 'lp-in-field' + (cls ? ' ' + cls : '') });
        if (label) w.appendChild(el('span', { class: 'lp-field-label', text: label }));
        if (control) (Array.isArray(control) ? control : [control]).forEach(c => {
            const node = (c && c.el) ? c.el : c;
            if (node instanceof Node) w.appendChild(node);
            else if (typeof node === 'string') w.appendChild(document.createTextNode(node));
        });
        if (hint) w.appendChild(el('span', { class: 'lp-field-hint', text: hint }));
        return w;
    }

    function textInput(o) {
        const i = el('input', {
            class: 'lp-input lp-in-input' + (o.cls ? ' ' + o.cls : ''), type: o.type || 'text',
            placeholder: o.placeholder || '', 'aria-label': o.aria || o.placeholder || o.label || 'Champ'
        });
        if (o.maxlength) i.setAttribute('maxlength', o.maxlength);
        if (o.min !== undefined) i.min = o.min;
        if (o.max !== undefined) i.max = o.max;
        if (o.step !== undefined) i.step = o.step;
        if (o.fk) i.setAttribute('data-fk', o.fk);
        i.value = (o.value === undefined || o.value === null) ? '' : o.value;
        if (o.onInput) i.addEventListener('input', () => o.onInput(i.value, i));
        if (o.onChange) i.addEventListener('change', () => o.onChange(i.value, i));
        if (o.onEnter) {
            i.addEventListener('keydown', e => {
                if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); o.onEnter(i.value, i); }
            });
        }
        return i;
    }

    function textArea(o) {
        const t = el('textarea', {
            class: 'lp-input lp-textarea lp-in-textarea' + (o.cls ? ' ' + o.cls : ''), rows: o.rows || 3,
            placeholder: o.placeholder || '', 'aria-label': o.aria || o.placeholder || o.label || 'Texte'
        });
        if (o.maxlength) t.setAttribute('maxlength', o.maxlength);
        if (o.fk) t.setAttribute('data-fk', o.fk);
        t.value = o.value || '';
        if (o.onInput) t.addEventListener('input', () => o.onInput(t.value, t));
        if (o.onChange) t.addEventListener('change', () => o.onChange(t.value, t));
        return t;
    }

    function selectEl(options, value, o) {
        o = o || {};
        const s = el('select', { class: 'lp-input lp-select lp-in-select' + (o.cls ? ' ' + o.cls : ''), 'aria-label': o.aria || 'Choix' });
        if (o.fk) s.setAttribute('data-fk', o.fk);
        const groups = {};
        options.forEach(op => {
            const opt = el('option', { value: op.value, text: op.label });
            if (op.disabled) opt.disabled = true;
            if (op.group) {
                if (!groups[op.group]) { groups[op.group] = el('optgroup', { label: op.group }); s.appendChild(groups[op.group]); }
                groups[op.group].appendChild(opt);
            } else s.appendChild(opt);
        });
        s.value = value === undefined || value === null ? (options[0] ? options[0].value : '') : value;
        if (o.onChange) s.addEventListener('change', () => o.onChange(s.value, s));
        return s;
    }

    function checkRow(text, checked, onChange, fk) {
        const w = el('label', { class: 'lp-in-checkrow' });
        const cb = el('input', { type: 'checkbox', class: 'lp-check' });
        cb.checked = !!checked;
        if (fk) cb.setAttribute('data-fk', fk);
        cb.addEventListener('change', () => onChange(cb.checked));
        w.appendChild(cb);
        w.appendChild(el('span', { class: 'lp-in-checkrow-text', text: text }));
        return w;
    }

    function segmented(options, value, onChange, fkPrefix, cls) {
        const seg = LP.ui.segmented(options, value, onChange, { className: 'lp-in-seg' + (cls ? ' ' + cls : '') });
        Array.prototype.forEach.call(seg.el.querySelectorAll('.lp-seg-btn'), b => {
            b.setAttribute('data-fk', (fkPrefix || 'seg') + '-' + b.getAttribute('data-value'));
        });
        return seg;
    }

    function statTile(label, value, cls) {
        const t = el('div', { class: 'lp-in-stat' + (cls ? ' ' + cls : '') });
        const v = el('strong', { class: 'lp-in-stat-val', text: value });
        t.appendChild(v);
        t.appendChild(el('span', { class: 'lp-in-stat-label', text: label }));
        t.valueEl = v;
        return t;
    }

    function stateDot(effective) {
        const m = LP.STATUS_META[effective] || LP.STATUS_META.pending;
        return el('span', { class: 'lp-in-dot', style: 'background:' + m.color, title: m.label });
    }

    function typeBadge(type, size) {
        const meta = LP.NODE_TYPES[type] || LP.NODE_TYPES.action;
        const b = el('span', { class: 'lp-in-typebadge', style: '--lp-in-c:' + meta.color });
        b.appendChild(ico(meta.icon, size || 18));
        return b;
    }

    function hintBox(text, icon, tone) {
        const b = el('div', { class: 'lp-in-hint' + (tone ? ' is-' + tone : '') });
        b.appendChild(ico(icon || 'info', 14));
        b.appendChild(el('span', { text: text }));
        return b;
    }

    function fmtPct(v) {
        if (v === null || v === undefined || isNaN(v)) return '—';
        return String(Math.round(v * 10) / 10).replace('.', ',') + ' %';
    }

    function fmtNum(v) {
        if (v === null || v === undefined || isNaN(v)) return '0';
        return String(Math.round(v * 100) / 100).replace('.', ',');
    }

    function fmtDateTime(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '—';
        return U.formatShortFR(U.toISO(d), false) + ' ' + d.getFullYear() + ' à ' + U.pad2(d.getHours()) + 'h' + U.pad2(d.getMinutes());
    }

    function dueInfo(iso, isDone) {
        if (!U.isISO(iso)) return { text: 'Aucune échéance', tone: '' };
        const diff = U.diffDays(U.todayISO(), iso);
        const rel = U.formatRelativeFR(iso);
        if (isDone) return { text: rel + ' · ' + U.formatShortFR(iso, true), tone: '' };
        if (diff < 0) return { text: 'En retard · ' + rel + ' (' + U.formatShortFR(iso, true) + ')', tone: 'late' };
        if (diff <= 2) return { text: rel + ' · ' + U.formatShortFR(iso, true), tone: 'soon' };
        return { text: rel + (diff >= 7 ? '' : ' · ' + U.formatShortFR(iso, true)) + (diff >= 7 ? ' (dans ' + diff + ' jours)' : ''), tone: '' };
    }

    function recurrenceText(rec) {
        if (!rec) return 'Ponctuel';
        const i = Math.max(1, parseInt(rec.interval, 10) || 1);
        let s;
        if (rec.kind === 'daily') s = i === 1 ? 'Tous les jours' : 'Tous les ' + i + ' jours';
        else if (rec.kind === 'weekly') {
            const days = (rec.daysOfWeek || []).slice().sort((a, b) => a - b).map(d => DAY_SHORT[d - 1]).filter(Boolean);
            s = (i === 1 ? 'Chaque semaine' : 'Toutes les ' + i + ' semaines') + (days.length ? ' (' + days.join(', ') + ')' : '');
        } else if (rec.kind === 'monthly') s = i === 1 ? 'Chaque mois' : 'Tous les ' + i + ' mois';
        else s = 'Récurrent';
        if (rec.until && U.isISO(rec.until)) s += ' · jusqu’au ' + U.formatShortFR(rec.until, false);
        else if (rec.count) s += ' · ' + rec.count + ' fois';
        return s;
    }

    function slotEndText(slot) { return U.formatTimeRange(slot.start, slot.end); }

    function sortedSlots(node) {
        return ((node.schedule && node.schedule.slots) || []).slice().sort((a, b) => {
            if (a.date !== b.date) return a.date < b.date ? -1 : 1;
            const x = U.timeToMin(a.start), y = U.timeToMin(b.start);
            return (isNaN(x) ? 0 : x) - (isNaN(y) ? 0 : y);
        });
    }

    /* ---- Focus : ne jamais écraser un champ en cours de saisie ---- */
    function isTextEditing(node) {
        if (!node || !node.tagName) return false;
        const tag = node.tagName.toLowerCase();
        if (tag === 'textarea' || tag === 'select') return true;
        if (tag === 'input') {
            const t = (node.getAttribute('type') || 'text').toLowerCase();
            return ['checkbox', 'radio', 'button', 'submit', 'reset', 'image', 'file'].indexOf(t) < 0;
        }
        return node.isContentEditable === true;
    }

    function captureFocus(container) {
        const a = document.activeElement;
        if (!a || a === document.body || !container.contains(a)) return null;
        const k = a.getAttribute && a.getAttribute('data-fk');
        if (!k) return null;
        let s = null, e = null;
        try { s = a.selectionStart; e = a.selectionEnd; } catch (err) { /* type sans sélection */ }
        return { key: k, start: s, end: e };
    }

    function restoreFocus(container, snap) {
        if (!snap) return;
        const nodes = container.querySelectorAll('[data-fk]');
        let target = null;
        for (let i = 0; i < nodes.length; i++) { if (nodes[i].getAttribute('data-fk') === snap.key) { target = nodes[i]; break; } }
        if (!target || target.disabled) return;
        try {
            target.focus({ preventScroll: true });
            if (snap.start !== null && snap.start !== undefined && target.setSelectionRange) target.setSelectionRange(snap.start, snap.end);
        } catch (err) { /* ignore */ }
    }

    /* ----------------------------------------------------------------------
       2. CONTEXTE & OPÉRATIONS SUR LES NŒUDS
       ---------------------------------------------------------------------- */
    function getCtx(projectId, nodeId) {
        const project = LP.Store.get(projectId);
        const node = project && nodeId ? LP.Graph.node(project, nodeId) : null;
        let state = null;
        if (node && LP.Engine && LP.Engine.getNodeState) {
            try { state = LP.Engine.getNodeState(project, nodeId); } catch (e) { console.error('[LP] Inspector getNodeState', e); }
        }
        return { project: project, node: node, state: state, effective: (state && state.effective) || (node && node.status) || 'pending' };
    }

    function stateOf(project, nodeId) {
        if (LP.Engine && LP.Engine.getNodeState) {
            try { return LP.Engine.getNodeState(project, nodeId); } catch (e) { return null; }
        }
        return null;
    }

    function effectiveOf(project, node) {
        const s = stateOf(project, node.id);
        return (s && s.effective) || node.status || 'pending';
    }

    function nodeTitle(node) { return (node && String(node.title || '').trim()) || (node ? LP.NODE_TYPES[node.type].defaultTitle : 'Nœud'); }

    function completeNode(host, nodeId, opts) {
        const pid = host.pid();
        opts = Object.assign({ via: 'workflow' }, opts || {});
        if (LP.Engine && LP.Engine.completeNode) {
            let r = null;
            try { r = LP.Engine.completeNode(pid, nodeId, opts); }
            catch (e) { console.error('[LP] completeNode', e); r = { ok: false, reason: 'Une erreur est survenue pendant la validation.' }; }
            if (r && r.ok === false) {
                LP.ui.toast(r.reason || 'Ce nœud ne peut pas être terminé pour le moment.', {
                    type: 'warn', duration: 9000,
                    action: { label: 'Terminer quand même', onClick: () => completeNode(host, nodeId, Object.assign({}, opts, { force: true })) }
                });
                return false;
            }
            return true;
        }
        LP.Store.updateNode(pid, nodeId, { status: 'done', doneAt: new Date().toISOString(), doneVia: opts.via }, { label: 'Terminer le nœud' });
        return true;
    }

    function reopenNode(host, nodeId) {
        const pid = host.pid();
        if (LP.Engine && LP.Engine.reopenNode) {
            let r = null;
            try { r = LP.Engine.reopenNode(pid, nodeId); } catch (e) { console.error('[LP] reopenNode', e); }
            return !(r && r.ok === false);
        }
        LP.Store.updateNode(pid, nodeId, { status: 'pending', doneAt: null, doneVia: '' }, { label: 'Rouvrir le nœud' });
        return true;
    }

    function duplicateNodes(host, ids) {
        const copies = LP.Store.duplicateNodes(host.pid(), ids);
        if (copies && copies.length) {
            LP.ui.toast(copies.length > 1 ? copies.length + ' nœuds dupliqués.' : 'Nœud dupliqué.', { type: 'success' });
            host.select(copies);
        }
        return copies;
    }

    function deleteNodes(host, ids) {
        const project = host.project();
        if (!project) return Promise.resolve(false);
        const first = LP.Graph.node(project, ids[0]);
        const single = ids.length === 1;
        const msg = single ? 'Supprimer « ' + U.truncate(nodeTitle(first), 60) + ' » ?' : 'Supprimer ces ' + ids.length + ' nœuds ?';
        return LP.ui.confirm(msg, {
            title: single ? 'Supprimer le nœud' : 'Supprimer la sélection', danger: true, okLabel: 'Supprimer',
            detail: 'Les liaisons associées seront retirées. Vous pourrez annuler avec Ctrl+Z.'
        }).then(ok => {
            if (!ok) return false;
            const n = LP.Store.removeNodes(host.pid(), ids);
            if (n) LP.ui.toast(n > 1 ? n + ' nœuds supprimés.' : 'Nœud supprimé.', { type: 'info', icon: 'trash' });
            host.select([]);
            return !!n;
        });
    }

    function tickLoop(host, nodeId, date, value) {
        const pid = host.pid();
        if (LP.Engine && LP.Engine.tickLoop) { LP.Engine.tickLoop(pid, nodeId, date, value); return; }
        const node = LP.Graph.node(host.project(), nodeId);
        if (!node) return;
        const hist = Object.assign({}, (node.data && node.data.history) || {});
        if (value) hist[date] = 1; else delete hist[date];
        const count = Object.keys(hist).filter(k => hist[k]).length;
        LP.Store.updateNode(pid, nodeId, { data: { history: hist, doneCount: count } }, { label: 'Cadence' });
    }

    function toggleChecklist(host, nodeId, itemId) {
        const pid = host.pid();
        if (LP.Engine && LP.Engine.toggleChecklistItem) { LP.Engine.toggleChecklistItem(pid, nodeId, itemId); return; }
        const node = LP.Graph.node(host.project(), nodeId);
        if (!node) return;
        LP.Store.updateNode(pid, nodeId, { checklist: node.checklist.map(c => c.id === itemId ? { id: c.id, text: c.text, done: !c.done } : c) }, { label: 'Checklist' });
    }

    function isLoopDayDone(node, date) {
        const h = node.data && node.data.history;
        if (!h) return false;
        const v = h[date];
        return !!v && (typeof v !== 'number' || v > 0);
    }

    function isCriterionMet(c) { return c && (c.met !== undefined ? !!c.met : !!c.done); }

    function hostHabits() {
        try {
            if (typeof appData !== 'undefined' && appData && Array.isArray(appData.habits)) return appData.habits;
        } catch (e) { /* ignore */ }
        return null;
    }

    function habitLabel(h) {
        if (h === null || h === undefined) return 'Habitude';
        if (typeof h !== 'object') return String(h);
        return String(h.name || h.title || h.label || h.text || ('Habitude ' + (h.id !== undefined ? h.id : '')));
    }

    function habitId(h, idx) {
        if (h && typeof h === 'object' && h.id !== undefined && h.id !== null) return String(h.id);
        return String(idx);
    }

    /* Clic sur un nœud lié : bouton compact « pastille + titre + statut ». */
    function nodeLink(host, project, node, o) {
        o = o || {};
        const meta = LP.NODE_TYPES[node.type] || LP.NODE_TYPES.action;
        const b = el('button', {
            type: 'button', class: 'lp-in-nodelink', style: '--lp-in-c:' + meta.color,
            'aria-label': 'Sélectionner le nœud « ' + nodeTitle(node) + ' »', 'data-lp-tip': meta.label
        });
        const i = ico(meta.icon, 14);
        i.classList.add('lp-in-nodelink-ico');
        b.appendChild(i);
        b.appendChild(el('span', { class: 'lp-in-nodelink-title', text: nodeTitle(node) }));
        if (o.dot !== false) b.appendChild(stateDot(effectiveOf(project, node)));
        b.addEventListener('click', e => { e.preventDefault(); host.select([node.id]); });
        return b;
    }

    function portLabel(project, node, port) {
        if (port === 'yes') return (node.data && node.data.yesLabel) ? 'Oui · ' + node.data.yesLabel : 'Oui';
        if (port === 'no') return (node.data && node.data.noLabel) ? 'Non · ' + node.data.noLabel : 'Non';
        return port === 'in' ? 'Entrée' : 'Sortie';
    }

    /* ----------------------------------------------------------------------
       3. SECTIONS — NŒUD UNIQUE
       Définition : { key, title, icon, bare, collapsed, visible(c), sig(c), build(c, body), live(c, body), badge(c) }
       ---------------------------------------------------------------------- */

    /* a. En-tête : titre, statut effectif, actions rapides */
    function secHead(host) {
        return {
            key: 'n:head', bare: true,
            sig: c => [c.node.title, c.node.type, c.effective, c.state && c.state.reason, c.node.priority, c.state && c.state.overdue].join('|'),
            build(c, body) {
                const n = c.node;
                const meta = LP.NODE_TYPES[n.type];
                const wrap = el('div', { class: 'lp-in-head' });

                const titleRow = el('div', { class: 'lp-in-titlerow' });
                titleRow.appendChild(typeBadge(n.type, 20));
                const title = el('input', {
                    class: 'lp-in-title', type: 'text', maxlength: 140, placeholder: meta.defaultTitle,
                    'aria-label': 'Titre du nœud', 'data-fk': 'title', spellcheck: 'true'
                });
                title.value = n.title;
                title.addEventListener('input', () => { host.upd({ title: title.value }); });
                title.addEventListener('blur', () => {
                    if (!title.value.trim()) {
                        title.value = meta.defaultTitle;
                        host.upd({ title: meta.defaultTitle }, { discrete: true, label: 'Titre du nœud' });
                    }
                });
                title.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); title.blur(); } });
                titleRow.appendChild(title);
                wrap.appendChild(titleRow);

                const chips = el('div', { class: 'lp-in-chips' });
                chips.appendChild(chipEl(meta.short, { color: meta.color, icon: meta.icon, solid: true, title: meta.label }));
                const sm = LP.STATUS_META[c.effective] || LP.STATUS_META.pending;
                chips.appendChild(chipEl(sm.label, { color: sm.color, icon: sm.icon, solid: true, title: 'Statut effectif calculé par le moteur' }));
                const pm = LP.PRIORITY_META[n.priority] || LP.PRIORITY_META.normal;
                if (n.priority !== 'normal') chips.appendChild(chipEl(pm.label, { color: pm.color, icon: 'flag' }));
                if (c.state && c.state.overdue && c.effective !== 'done') chips.appendChild(chipEl('En retard', { color: '#f87171', icon: 'alert', solid: true }));
                wrap.appendChild(chips);

                if (c.state && c.state.reason && c.effective !== 'done') {
                    wrap.appendChild(hintBox(c.state.reason, c.effective === 'blocked' ? 'lock' : 'info', c.effective === 'blocked' ? 'danger' : ''));
                }

                const actions = el('div', { class: 'lp-in-actions' });
                const done = c.effective === 'done';
                if (n.type !== 'gate') {
                    actions.appendChild(btn({
                        label: done ? 'Rouvrir' : 'Terminer', icon: done ? 'refresh' : 'check-circle', kind: done ? 'ghost' : 'ok',
                        cls: 'lp-in-act-main', fk: 'act-complete',
                        title: done ? 'Remettre ce nœud en cours' : 'Marquer ce nœud comme terminé',
                        onClick: () => {
                            const cc = host.ctx();
                            if (!cc.node) return;
                            if (cc.effective === 'done') reopenNode(host, cc.node.id); else completeNode(host, cc.node.id);
                        }
                    }));
                }
                actions.appendChild(btn({
                    label: 'Mode Focus', icon: 'focus', kind: 'primary', fk: 'act-focus', title: 'Travailler uniquement sur ce nœud',
                    onClick: () => host.focus(host.nodeId())
                }));
                actions.appendChild(btn({
                    icon: 'copy', iconOnly: true, kind: 'ghost', fk: 'act-dup', title: 'Dupliquer le nœud', aria: 'Dupliquer le nœud',
                    onClick: () => duplicateNodes(host, [host.nodeId()])
                }));
                actions.appendChild(btn({
                    icon: 'trash', iconOnly: true, kind: 'ghost', cls: 'lp-in-danger-ico', fk: 'act-del', title: 'Supprimer le nœud', aria: 'Supprimer le nœud',
                    onClick: () => deleteNodes(host, [host.nodeId()])
                }));
                wrap.appendChild(actions);
                body.appendChild(wrap);
            }
        };
    }

    /* b. Rappel de Vision */
    function visionText(c) {
        const s = c.project.settings || {};
        if (s.showVisionReminder === false) return '';
        let txt = '';
        if (LP.Engine && LP.Engine.visionReminderFor) {
            try { txt = LP.Engine.visionReminderFor(c.project, c.node.id) || ''; } catch (e) { console.error('[LP] visionReminderFor', e); }
        }
        if (!txt) txt = c.project.vision || c.project.objective || '';
        return String(txt || '').trim();
    }

    function secVision(host) {
        return {
            key: 'n:vision', title: 'Rappel de vision', icon: 'eye', cls: 'lp-in-sec-vision',
            visible: c => !!visionText(c),
            sig: c => visionText(c) + '|' + c.project.title,
            build(c, body) {
                const q = el('blockquote', { class: 'lp-in-quote' });
                q.appendChild(el('span', { class: 'lp-in-quote-mark', text: '“' }));
                q.appendChild(el('p', { text: visionText(c) }));
                const foot = el('footer', { class: 'lp-in-quote-foot' });
                foot.appendChild(el('span', { text: c.project.icon ? c.project.icon + ' ' : '' }));
                foot.appendChild(el('span', { text: c.project.title }));
                q.appendChild(foot);
                body.appendChild(q);
            }
        };
    }

    /* c. Pilotage : statut, poids, durée, priorité, échéance, note */
    function secPilot(host) {
        return {
            key: 'n:pilot', title: 'Pilotage', icon: 'sliders',
            sig: c => {
                const n = c.node;
                return [n.status, n.weight, n.durationMin, n.priority, n.dueDate, n.note, c.effective].join('|');
            },
            build(c, body) {
                const n = c.node;
                const refs = body._refs = {};

                /* Statut stocké */
                const statusSel = selectEl(STATUS_CHOICES, n.status, {
                    aria: 'Statut enregistré', fk: 'status',
                    onChange: v => {
                        const cc = host.ctx();
                        if (!cc.node) return;
                        if (v === 'done') {
                            if (!completeNode(host, cc.node.id)) statusSel.value = cc.node.status;
                        } else if (cc.node.status === 'done' || cc.effective === 'done') {
                            reopenNode(host, cc.node.id);
                            if (v !== 'pending') host.upd({ status: v }, { discrete: true, label: 'Changement de statut' });
                        } else {
                            host.upd({ status: v }, { discrete: true, label: 'Changement de statut' });
                        }
                        host.rebuild('n:pilot');
                    }
                });
                body.appendChild(field('Statut enregistré', statusSel));
                refs.effective = el('div', { class: 'lp-in-effnote' });
                body.appendChild(refs.effective);

                /* Poids */
                const weightVal = el('span', { class: 'lp-range-val', text: n.weight + ' %' });
                const weightRange = el('input', {
                    class: 'lp-range', type: 'range', min: 1, max: 100, step: 1,
                    'aria-label': 'Poids du nœud dans le projet', 'data-fk': 'weight'
                });
                weightRange.value = n.weight;
                weightRange.addEventListener('input', () => {
                    weightVal.textContent = weightRange.value + ' %';
                    host.upd({ weight: parseInt(weightRange.value, 10) || 1 });
                    updateShare();
                });
                const weightRow = el('span', { class: 'lp-range-row' }, [weightRange, weightVal]);
                const tiles = el('div', { class: 'lp-in-stats lp-in-stats-2' });
                refs.shareTile = statTile('Part réelle du projet', fmtPct(c.state && c.state.weightShare));
                refs.contribTile = statTile('Déjà acquis au projet', fmtPct(c.state && c.state.contribution), 'is-ok');
                tiles.appendChild(refs.shareTile);
                tiles.appendChild(refs.contribTile);
                body.appendChild(field('Poids', [weightRow, tiles], 'Le poids détermine l’impact du nœud sur l’avancement global.'));

                /* Durée estimée */
                const durRead = el('span', { class: 'lp-in-durread', text: U.formatDuration(n.durationMin) });
                const shortcutBtns = [];
                const durInput = textInput({
                    type: 'number', min: 0, step: 5, value: n.durationMin, aria: 'Durée estimée en minutes', fk: 'duration',
                    onInput: v => {
                        const m = Math.max(0, parseInt(v, 10) || 0);
                        host.upd({ durationMin: m });
                        syncDuration(m);
                    }
                });
                function syncDuration(m) {
                    durRead.textContent = U.formatDuration(m);
                    shortcutBtns.forEach(s => s.b.classList.toggle('is-active', s.min === m));
                }
                const durRow = el('div', { class: 'lp-in-durrow' }, [
                    el('span', { class: 'lp-input-row lp-in-durinput' }, [durInput, el('span', { class: 'lp-input-suffix', text: 'min' })]),
                    durRead
                ]);
                const shortcuts = el('div', { class: 'lp-in-quick' });
                DURATION_SHORTCUTS.forEach(s => {
                    const b = btn({
                        label: s.label, size: 'sm', kind: 'ghost', cls: 'lp-in-quickbtn', fk: 'dur-' + s.min,
                        onClick: () => { durInput.value = s.min; host.upd({ durationMin: s.min }, { discrete: true, label: 'Durée estimée' }); syncDuration(s.min); }
                    });
                    if (s.min === n.durationMin) b.classList.add('is-active');
                    shortcutBtns.push({ min: s.min, b: b });
                    shortcuts.appendChild(b);
                });
                body.appendChild(field('Durée estimée', [durRow, shortcuts]));
                refs.syncDuration = syncDuration;
                refs.durInput = durInput;

                /* Priorité */
                const prioOptions = PRIORITY_ORDER.map(k => ({ value: k, label: LP.PRIORITY_META[k].label }));
                const prio = segmented(prioOptions, n.priority, v => host.upd({ priority: v }, { discrete: true, label: 'Priorité' }), 'prio', 'lp-in-prio');
                body.appendChild(field('Priorité', prio.el));

                /* Échéance */
                const dueRead = el('span', { class: 'lp-in-dueread' });
                refs.dueRead = dueRead;
                const dueInput = textInput({
                    type: 'date', value: n.dueDate, aria: 'Date d’échéance', fk: 'due',
                    onChange: v => {
                        host.upd({ dueDate: v }, { discrete: true, label: 'Échéance' });
                        updateDue();
                    }
                });
                function setDue(iso) {
                    dueInput.value = iso;
                    host.upd({ dueDate: iso }, { discrete: true, label: 'Échéance' });
                    updateDue();
                }
                const dueQuick = el('div', { class: 'lp-in-quick' });
                const today = U.todayISO();
                [['Aujourd’hui', today], ['Demain', U.addDays(today, 1)], ['Dans 1 semaine', U.addDays(today, 7)]].forEach(q => {
                    dueQuick.appendChild(btn({ label: q[0], size: 'sm', kind: 'ghost', cls: 'lp-in-quickbtn', fk: 'due-' + q[1], onClick: () => setDue(q[1]) }));
                });
                dueQuick.appendChild(btn({ label: 'Effacer', icon: 'x', size: 'sm', kind: 'ghost', cls: 'lp-in-quickbtn', fk: 'due-clear', onClick: () => setDue('') }));
                body.appendChild(field('Échéance', [dueInput, dueRead, dueQuick]));

                /* Note */
                const note = textArea({
                    value: n.note, rows: 4, placeholder: 'Contexte, idées, liens utiles…', aria: 'Note du nœud', fk: 'note', maxlength: 4000,
                    onInput: v => host.upd({ note: v })
                });
                body.appendChild(field('Note', note));

                function updateShare() {
                    const cc = host.ctx();
                    if (!cc.node) return;
                    refs.shareTile.valueEl.textContent = fmtPct(cc.state && cc.state.weightShare);
                    refs.contribTile.valueEl.textContent = fmtPct(cc.state && cc.state.contribution);
                }
                function updateDue() {
                    const cc = host.ctx();
                    if (!cc.node) return;
                    const info = dueInfo(cc.node.dueDate, cc.effective === 'done');
                    dueRead.textContent = info.text;
                    dueRead.className = 'lp-in-dueread' + (info.tone ? ' is-' + info.tone : '');
                }
                function updateEffective() {
                    const cc = host.ctx();
                    if (!cc.node) return;
                    const box = refs.effective;
                    box.textContent = '';
                    if (cc.effective !== cc.node.status) {
                        const m = LP.STATUS_META[cc.effective] || LP.STATUS_META.pending;
                        box.appendChild(chipEl(m.label, { color: m.color, icon: m.icon, solid: true }));
                        let txt = 'Statut effectif calculé' + (cc.state && cc.state.reason ? ' — ' + cc.state.reason : '.');
                        box.appendChild(el('span', { text: txt }));
                        box.hidden = false;
                    } else box.hidden = true;
                }
                refs.update = () => { updateShare(); updateDue(); updateEffective(); };
                refs.update();
            },
            live(c, body) {
                const refs = body._refs;
                if (!refs) return;
                refs.update();
                if (document.activeElement !== refs.durInput) {
                    refs.durInput.value = c.node.durationMin;
                    refs.syncDuration(c.node.durationMin);
                }
            }
        };
    }

    /* d. Spécifique au type ------------------------------------------------ */
    function specExtra(c) {
        const n = c.node, p = c.project;
        if (n.type === 'gate') {
            return ['yes', 'no'].map(port => LP.Graph.outgoing(p, n.id, port).map(e => {
                const t = LP.Graph.node(p, e.to);
                return e.to + ':' + (t ? t.title : '') + ':' + (t ? effectiveOf(p, t) : '');
            }).join(','));
        }
        if (n.type === 'blocker') return LP.Graph.successors(p, n.id).map(t => t.id + ':' + t.title + ':' + effectiveOf(p, t));
        if (n.type === 'action') return [n.checklist.length, n.checklist.filter(x => x.done).length, n.schedule.slots.length, n.durationMin];
        if (n.type === 'loop') return U.todayISO();
        return null;
    }

    function secSpec(host) {
        return {
            key: 'n:spec',
            title: c => 'Paramètres · ' + (LP.NODE_TYPES[c.node.type] ? LP.NODE_TYPES[c.node.type].short : 'Bloc'),
            icon: c => (LP.NODE_TYPES[c.node.type] ? LP.NODE_TYPES[c.node.type].icon : 'layers'),
            sig: c => JSON.stringify([c.node.type, c.node.data, c.node.w, c.node.h, c.effective, specExtra(c)]),
            build(c, body) {
                switch (c.node.type) {
                    case 'objective': buildObjective(host, c, body); break;
                    case 'constraint': buildConstraint(host, c, body); break;
                    case 'resource': buildResource(host, c, body); break;
                    case 'strategy': buildStrategy(host, c, body); break;
                    case 'note': buildNote(host, c, body); break;
                    case 'trigger': buildTrigger(host, c, body); break;
                    case 'gate': buildGate(host, c, body); break;
                    case 'loop': buildLoop(host, c, body); break;
                    case 'blocker': buildBlocker(host, c, body); break;
                    case 'outcome': buildOutcome(host, c, body); break;
                    case 'custom': buildCustom(host, c, body); break;
                    case 'crm': buildCrm(host, c, body); break;
                    default: buildAction(host, c, body); break;
                }
            }
        };
    }

    /* — Objectif Central — */
    function buildObjective(host, c, body) {
        const d = c.node.data || {};
        body.appendChild(field('Vision / Pourquoi cet objectif', textArea({
            value: d.vision, rows: 3, placeholder: 'Ce que cet objectif change concrètement une fois atteint…',
            aria: 'Vision', fk: 'obj-vision', maxlength: 1200,
            onInput: v => host.upd({ data: { vision: v } })
        })));
        buildOutcome(host, c, body);
    }

    /* — Contraintes & Limites — */
    function buildConstraint(host, c, body) {
        const d = c.node.data || {};
        body.appendChild(field('Catégorie de contrainte', selectEl([
            { value: 'Temps & Agenda', label: 'Temps & Agenda' },
            { value: 'Budget & Coûts', label: 'Budget & Coûts' },
            { value: 'Périmètre & Règles', label: 'Périmètre & Règles' },
            { value: 'Qualité & Standards', label: 'Qualité & Standards' },
            { value: 'Technique', label: 'Technique' }
        ], d.category || 'Temps & Agenda', {
            aria: 'Catégorie de contrainte', fk: 'con-cat',
            onChange: v => host.upd({ data: { category: v } }, { discrete: true, label: 'Catégorie de contrainte' })
        })));
        body.appendChild(field('Limite stricte / Règle clé', textInput({
            value: d.limitValue, placeholder: 'Ex. Max 500 € · 1h30 / jour · Zéro dette',
            aria: 'Limite stricte', fk: 'con-limit', maxlength: 120,
            onInput: v => host.upd({ data: { limitValue: v } })
        })));
        body.appendChild(el('div', { class: 'lp-in-field' }, [checkRow('Verrou bloquant (empêche la suite tant que non validé)', !!d.blocking, v => {
            host.upd({ data: { blocking: v } }, { discrete: true, label: 'Mode contrainte' });
        }, 'con-block')]));
        body.appendChild(btn({ label: 'Gérer la liste des règles', icon: 'check-square', size: 'sm', fk: 'goto-checklist', onClick: () => host.reveal('n:checklist') }));
    }

    /* — Ressources & Moyens — */
    function buildResource(host, c, body) {
        const d = c.node.data || {};
        body.appendChild(field('Catégorie de ressource', selectEl([
            { value: 'Outils & Logiciels', label: 'Outils & Logiciels' },
            { value: 'Budget & Capital', label: 'Budget & Capital' },
            { value: 'Compétences & Savoirs', label: 'Compétences & Savoirs' },
            { value: 'Contacts & Équipe', label: 'Contacts & Équipe' },
            { value: 'Documents & Liens', label: 'Documents & Liens' }
        ], d.category || 'Outils & Logiciels', {
            aria: 'Catégorie de ressource', fk: 'res-cat',
            onChange: v => host.upd({ data: { category: v } }, { discrete: true, label: 'Catégorie de ressource' })
        })));
        body.appendChild(field('Disponibilité / Budget', textInput({
            value: d.budget, placeholder: 'Ex. 1 200 € dispo · Compte & outils prêts',
            aria: 'Budget ou disponibilité', fk: 'res-budget', maxlength: 120,
            onInput: v => host.upd({ data: { budget: v } })
        })));
        body.appendChild(field('Lien ou contact utile', textInput({
            value: d.link, placeholder: 'URL, outil, personne ressource…',
            aria: 'Lien ou contact', fk: 'res-link', maxlength: 260,
            onInput: v => host.upd({ data: { link: v } })
        })));
        body.appendChild(el('div', { class: 'lp-in-field' }, [checkRow('Ressources réunies et prêtes', !!d.ready, v => {
            host.upd({ data: { ready: v } }, { discrete: true, label: 'Ressources prêtes' });
        }, 'res-ready')]));
        body.appendChild(btn({ label: 'Liste détaillée des moyens', icon: 'check-square', size: 'sm', fk: 'goto-checklist', onClick: () => host.reveal('n:checklist') }));
    }

    /* — Stratégie & Plan — */
    function buildStrategy(host, c, body) {
        const d = c.node.data || {};
        body.appendChild(field('Axe / Levier stratégique', textInput({
            value: d.lever, placeholder: 'Ex. Offre, Acquisition, Produit, Plan A…',
            aria: 'Axe stratégique', fk: 'str-lever', maxlength: 120,
            onInput: v => host.upd({ data: { lever: v } })
        })));
        body.appendChild(field('Plan B (si obstacle)', textArea({
            value: d.planB, rows: 2, placeholder: 'Alternative prévue si cet axe rencontre un blocage…',
            aria: 'Plan B', fk: 'str-planb', maxlength: 600,
            onInput: v => host.upd({ data: { planB: v } })
        })));
        body.appendChild(hintBox('Listez les étapes dans la Checklist ci-dessous, puis cliquez sur « Blocs » sur la carte pour les déployer automatiquement en blocs Action liés.', 'compass'));
        body.appendChild(btn({ label: 'Éditer les étapes du plan', icon: 'check-square', size: 'sm', fk: 'goto-checklist', onClick: () => host.reveal('n:checklist') }));
    }

    /* — Idées & Notes — */
    function buildNote(host, c, body) {
        const d = c.node.data || {};
        if (d.sourceNoteId) {
            body.appendChild(btn({
                label: 'Modifier cette feuille dans Notes',
                icon: 'edit',
                kind: 'primary',
                cls: 'lp-in-full',
                onClick: () => {
                    if (window.NotesProWorkspace && typeof window.NotesProWorkspace.openSourceNoteForEdit === 'function') {
                        window.NotesProWorkspace.openSourceNoteForEdit(d.sourceNoteId, c.project.id, c.node.id);
                    }
                }
            }));
            appendDimensionsControls(host, c, body);
        }
        body.appendChild(field('Étiquette', textInput({
            value: d.tag, placeholder: 'Ex. Idée, Piste, Inspiration, Lien…',
            aria: 'Étiquette', fk: 'note-tag', maxlength: 60,
            onInput: v => host.upd({ data: { tag: v } })
        })));
        body.appendChild(hintBox(d.isNoteSheet
            ? 'Feuille réelle importée depuis Notes. Cliquez sur « Modifier cette feuille dans Notes » pour la retoucher puis utilisez « ↻ MàJ Workflow » pour synchroniser.'
            : 'Utilisez le champ Note ci-dessus ou la Checklist ci-dessous pour structurer vos idées librement sur la map.', 'lightbulb'));
    }

    /* — Dimensions rapides (partagé par Cartes Sur-Mesure & CRM) — */
    function appendDimensionsControls(host, c, body) {
        const n = c.node;
        const sizeRow = el('div', { class: 'lp-in-btnrow' });
        [
            { sz: 's', label: 'S (Compact)', w: 340, h: 250 },
            { sz: 'm', label: 'M (Standard)', w: 450, h: 350 },
            { sz: 'l', label: 'L (Large)', w: 580, h: 450 },
            { sz: 'xl', label: 'XL (Cockpit)', w: 740, h: 560 }
        ].forEach(p => {
            sizeRow.appendChild(btn({
                label: p.label, size: 'sm', kind: 'ghost', fk: 'sz-' + p.sz,
                onClick: () => {
                    host.upd({ w: p.w, h: p.h }, { discrete: true, label: 'Format ' + p.sz.toUpperCase() });
                    host.rebuild('n:spec');
                }
            }));
        });
        body.appendChild(field('Formats rapides sur la Map', sizeRow));

        const gDim = el('div', { class: 'lp-in-grid2' });
        gDim.appendChild(field('Largeur (px)', textInput({
            type: 'number', min: 240, max: 1800, step: 10, value: Math.round(n.w || 450),
            aria: 'Largeur en pixels', fk: 'dim-w',
            onChange: v => host.upd({ w: U.clamp(parseInt(v, 10) || 450, 240, 1800) }, { discrete: true, label: 'Largeur de carte' })
        })));
        gDim.appendChild(field('Hauteur (px)', textInput({
            type: 'number', min: 140, max: 1400, step: 10, value: Math.round(n.h || 340),
            aria: 'Hauteur en pixels', fk: 'dim-h',
            onChange: v => host.upd({ h: U.clamp(parseInt(v, 10) || 340, 140, 1400) }, { discrete: true, label: 'Hauteur de carte' })
        })));
        body.appendChild(gDim);
    }

    /* — Carte Sur-Mesure (Multi-Blocs) — */
    function buildCustom(host, c, body) {
        const n = c.node, d = n.data || {};
        const blocks = Array.isArray(d.blocks) ? d.blocks : [];

        body.appendChild(btn({
            label: 'Structurer les Blocs dans le Studio Sur-Mesure',
            icon: 'sparkles',
            kind: 'primary',
            cls: 'lp-in-bigbtn',
            fk: 'open-custom-builder',
            onClick: () => {
                if (LP.StudioHub && LP.StudioHub.open) {
                    LP.StudioHub.open({ mode: 'builder', editNodeId: n.id });
                }
            }
        }));

        const gHead = el('div', { class: 'lp-in-grid2' });
        gHead.appendChild(field('Badge / Catégorie', textInput({
            value: d.badge || 'Sur-Mesure', placeholder: 'Ex. Finance, OKR, Équipe…',
            aria: 'Badge de la carte', fk: 'cust-badge', maxlength: 40,
            onInput: v => host.upd({ data: { badge: v } })
        })));
        gHead.appendChild(field('Couleur d’accent', selectEl([
            { value: '#38bdf8', label: 'Bleu Ciel (#38bdf8)' },
            { value: '#a78bfa', label: 'Violet Studio (#a78bfa)' },
            { value: '#34d399', label: 'Émeraude (#34d399)' },
            { value: '#f59e0b', label: 'Ambre Or (#f59e0b)' },
            { value: '#f43f5e', label: 'Rose Corail (#f43f5e)' },
            { value: '#06b6d4', label: 'Cyan (#06b6d4)' },
            { value: '#6366f1', label: 'Indigo (#6366f1)' }
        ], d.accentColor || '#a78bfa', {
            aria: 'Couleur d’accent', fk: 'cust-color',
            onChange: v => host.upd({ data: { accentColor: v } }, { discrete: true, label: 'Couleur de carte' })
        })));
        body.appendChild(gHead);

        body.appendChild(field('Sous-titre / Rôle de la carte', textInput({
            value: d.subtitle || '', placeholder: 'Décrivez l’objectif opérationnel de cette carte…',
            aria: 'Sous-titre', fk: 'cust-sub', maxlength: 140,
            onInput: v => host.upd({ data: { subtitle: v } })
        })));

        appendDimensionsControls(host, c, body);

        body.appendChild(hintBox(
            'Cette carte contient ' + blocks.length + ' bloc' + (blocks.length > 1 ? 's' : '') + ' interactif' + (blocks.length > 1 ? 's' : '') +
            ' éditables directement sur la Map ou restructurables via le bouton Studio ci-dessus.',
            'layers'
        ));
    }

    /* — Carte Métier CRM — */
    function buildCrm(host, c, body) {
        const d = c.node.data || {};
        body.appendChild(hintBox(
            'Module Métier CRM (' + (d.subTag || d.crmType || 'CRM') + ') : toutes les cellules, jauges, pipelines et champs sont directement interactifs sur la Map.',
            'layers'
        ));
        appendDimensionsControls(host, c, body);
    }

    /* — Déclencheur / Jalon — */
    function buildTrigger(host, c, body) {
        const n = c.node, d = n.data || {};
        const done = c.effective === 'done';
        const isStart = d.kind === 'start';
        body.appendChild(field('Nature', segmented([
            { value: 'start', label: 'Début de projet', icon: 'rocket' },
            { value: 'milestone', label: 'Jalon', icon: 'flag' }
        ], isStart ? 'start' : 'milestone', v => host.upd({ data: { kind: v } }, { discrete: true, label: 'Nature du déclencheur' }), 'kind')));
        body.appendChild(field('Libellé du jalon', textInput({
            value: d.milestoneLabel, placeholder: isStart ? 'Ex. Coup d’envoi officiel' : 'Ex. Première version livrée', aria: 'Libellé du jalon',
            fk: 'ms-label', maxlength: 100, onInput: v => host.upd({ data: { milestoneLabel: v } })
        })));
        const rel = el('span', { class: 'lp-in-dueread' });
        function updateRel() {
            const cc = host.ctx();
            const info = dueInfo(cc.node && cc.node.data.targetDate, cc.effective === 'done');
            rel.textContent = info.text.replace('Aucune échéance', 'Aucune date cible');
            rel.className = 'lp-in-dueread' + (info.tone ? ' is-' + info.tone : '');
        }
        body.appendChild(field('Date cible', [textInput({
            type: 'date', value: d.targetDate, aria: 'Date cible du jalon', fk: 'ms-date',
            onChange: v => { host.upd({ data: { targetDate: v } }, { discrete: true, label: 'Date cible' }); updateRel(); }
        }), rel]));
        updateRel();
        const label = isStart ? (done ? 'Projet lancé — Rouvrir' : 'Lancer le projet') : (done ? 'Jalon atteint — Rouvrir' : 'Jalon atteint');
        body.appendChild(btn({
            label: label, icon: done ? 'refresh' : (isStart ? 'rocket' : 'flag'), kind: done ? 'ghost' : 'gold', cls: 'lp-in-bigbtn', fk: 'trigger-go',
            onClick: () => {
                const cc = host.ctx();
                if (!cc.node) return;
                if (cc.effective === 'done') reopenNode(host, cc.node.id); else completeNode(host, cc.node.id);
            }
        }));
        if (done && n.doneAt) body.appendChild(hintBox((isStart ? 'Lancé le ' : 'Atteint le ') + fmtDateTime(n.doneAt) + '.', 'check-circle', 'ok'));
    }

    /* — Action : synthèse + raccourcis — */
    function buildAction(host, c, body) {
        const n = c.node;
        const total = n.checklist.length;
        const doneCount = n.checklist.filter(x => x.done).length;
        const tiles = el('div', { class: 'lp-in-stats lp-in-stats-3' });
        tiles.appendChild(statTile('Checklist', total ? doneCount + '/' + total : '—'));
        tiles.appendChild(statTile('Créneaux', String(n.schedule.slots.length)));
        tiles.appendChild(statTile('Durée', U.formatDuration(n.durationMin)));
        body.appendChild(tiles);
        body.appendChild(hintBox('Cette étape avance avec sa checklist et ses créneaux de l’Agenda. Elle se termine quand vous la validez, ou automatiquement lorsque son créneau est coché dans l’Agenda.', 'lightbulb'));
        const row = el('div', { class: 'lp-in-btnrow' });
        row.appendChild(btn({ label: 'Checklist', icon: 'check-square', size: 'sm', fk: 'goto-checklist', onClick: () => host.reveal('n:checklist') }));
        row.appendChild(btn({ label: 'Planification', icon: 'calendar', size: 'sm', fk: 'goto-agenda', onClick: () => host.reveal('n:agenda') }));
        body.appendChild(row);
    }

    /* — Décision / Condition — */
    function branchInfo(project, gateId, port) {
        const other = port === 'yes' ? 'no' : 'yes';
        const direct = LP.Graph.successors(project, gateId, port);
        const reachBranch = LP.Graph.reachable(project, direct.map(x => x.id));
        const reachOther = LP.Graph.reachable(project, LP.Graph.successors(project, gateId, other).map(x => x.id));
        let exclusive = 0;
        reachBranch.forEach(id => { if (!reachOther.has(id)) exclusive++; });
        return { direct: direct, exclusive: exclusive };
    }

    function buildGate(host, c, body) {
        const n = c.node, d = n.data || {};
        const criteria = Array.isArray(d.criteria) ? d.criteria : [];

        body.appendChild(field('Question à trancher', textArea({
            value: d.question, rows: 2, placeholder: 'Ex. Le prototype est-il prêt à être montré ?', aria: 'Question de la décision',
            fk: 'gate-q', maxlength: 300, onInput: v => host.upd({ data: { question: v } })
        })));
        body.appendChild(field('Règle de validation automatique', segmented([
            { value: 'all', label: 'Tous les critères' },
            { value: 'any', label: 'Au moins un' }
        ], d.mode === 'any' ? 'any' : 'all', v => host.upd({ data: { mode: v } }, { discrete: true, label: 'Mode de la décision' }), 'gmode')));

        /* Critères */
        function writeCriteria(mutate, structural) {
            const cc = host.ctx();
            if (!cc.node) return;
            const cur = (cc.node.data.criteria || []).map(x => Object.assign({}, x));
            mutate(cur);
            host.upd({ data: { criteria: cur } }, structural ? { discrete: true, label: 'Critères de décision' } : undefined);
            if (structural) host.rebuild('n:spec');
        }
        const metCount = criteria.filter(isCriterionMet).length;
        const list = el('ul', { class: 'lp-in-crit-list' });
        criteria.forEach((cr, i) => {
            const li = el('li', { class: 'lp-in-crit' + (isCriterionMet(cr) ? ' is-met' : '') });
            const cb = el('input', { type: 'checkbox', class: 'lp-check', 'aria-label': 'Critère rempli', 'data-fk': 'crit-cb-' + i });
            cb.checked = isCriterionMet(cr);
            cb.addEventListener('change', () => writeCriteria(arr => { if (arr[i]) { arr[i].met = cb.checked; arr[i].done = cb.checked; } }, true));
            li.appendChild(cb);
            li.appendChild(textInput({
                value: cr.text, placeholder: 'Critère', aria: 'Texte du critère ' + (i + 1), fk: 'crit-tx-' + i, maxlength: 160, cls: 'lp-in-crit-text',
                onInput: v => writeCriteria(arr => { if (arr[i]) arr[i].text = v; }, false)
            }));
            li.appendChild(btn({
                icon: 'x', iconOnly: true, size: 'sm', kind: 'ghost', fk: 'crit-rm-' + i, title: 'Retirer ce critère', aria: 'Retirer le critère ' + (i + 1),
                onClick: () => writeCriteria(arr => { arr.splice(i, 1); }, true)
            }));
            list.appendChild(li);
        });
        const critHead = el('div', { class: 'lp-in-rowhead' }, [
            el('span', { class: 'lp-field-label', text: 'Critères' }),
            el('span', { class: 'lp-in-count', text: criteria.length ? metCount + '/' + criteria.length + ' remplis' : 'Aucun critère' })
        ]);
        const addCrit = textInput({
            placeholder: 'Ajouter un critère (Entrée)', aria: 'Nouveau critère', fk: 'crit-add', maxlength: 160,
            onEnter: v => {
                const t = v.trim();
                if (!t) return;
                writeCriteria(arr => { arr.push({ id: U.uid('k'), text: t, met: false, done: false }); }, true);
            }
        });
        const addBtn = btn({
            icon: 'plus', iconOnly: true, kind: 'primary', size: 'sm', fk: 'crit-add-btn', title: 'Ajouter le critère', aria: 'Ajouter le critère',
            onClick: () => {
                const t = addCrit.value.trim();
                if (!t) { addCrit.focus(); return; }
                writeCriteria(arr => { arr.push({ id: U.uid('k'), text: t, met: false, done: false }); }, true);
            }
        });
        const critBlock = el('div', { class: 'lp-in-field' }, [critHead]);
        if (criteria.length) critBlock.appendChild(list);
        critBlock.appendChild(el('div', { class: 'lp-in-addrow' }, [addCrit, addBtn]));
        if (criteria.length) {
            const auto = d.mode === 'any' ? metCount > 0 : metCount === criteria.length;
            critBlock.appendChild(hintBox(auto
                ? 'Les critères sont satisfaits : la branche « Oui » est retenue automatiquement.'
                : 'Tant que les critères ne sont pas satisfaits, la décision reste manuelle.', auto ? 'check-circle' : 'info', auto ? 'ok' : ''));
        }
        body.appendChild(critBlock);

        /* Libellés des branches */
        const labels = el('div', { class: 'lp-in-grid2' });
        labels.appendChild(field('Branche « Oui »', textInput({ value: d.yesLabel, placeholder: 'Validé', aria: 'Libellé de la branche Oui', fk: 'yes-label', maxlength: 40, onInput: v => host.upd({ data: { yesLabel: v } }) })));
        labels.appendChild(field('Branche « Non »', textInput({ value: d.noLabel, placeholder: 'Contournement', aria: 'Libellé de la branche Non', fk: 'no-label', maxlength: 40, onInput: v => host.upd({ data: { noLabel: v } }) })));
        body.appendChild(labels);

        /* Décision */
        function decide(value) {
            const pid = host.pid(), id = host.nodeId();
            if (LP.Engine && LP.Engine.setGateDecision) LP.Engine.setGateDecision(pid, id, value);
            else host.upd({ data: { decision: value } }, { discrete: true, label: 'Décision' });
        }
        const decision = d.decision === 'yes' || d.decision === 'no' ? d.decision : null;
        const decRow = el('div', { class: 'lp-in-decision' });
        decRow.appendChild(btn({ label: 'Valider (Oui)', icon: 'check', kind: 'ok', active: decision === 'yes', cls: 'lp-in-dec-yes', fk: 'dec-yes', onClick: () => decide('yes') }));
        decRow.appendChild(btn({ label: 'Refuser (Non)', icon: 'x', kind: 'danger', active: decision === 'no', cls: 'lp-in-dec-no', fk: 'dec-no', onClick: () => decide('no') }));
        body.appendChild(field('Décision', [decRow, btn({
            label: 'Réinitialiser la décision', icon: 'refresh', size: 'sm', kind: 'ghost', disabled: decision === null, fk: 'dec-reset', onClick: () => decide(null)
        })], decision ? 'Décision actuelle : ' + (decision === 'yes' ? 'Oui' : 'Non') + '.' : 'Aucune décision prise pour le moment.'));

        /* Aperçu des branches */
        const preview = el('div', { class: 'lp-in-branches' });
        ['yes', 'no'].forEach(port => {
            const info = branchInfo(c.project, n.id, port);
            const chosen = decision === port, ignored = decision && decision !== port;
            const card = el('div', { class: 'lp-in-branch is-' + port + (chosen ? ' is-chosen' : '') + (ignored ? ' is-ignored' : '') });
            const head = el('div', { class: 'lp-in-branch-head' });
            head.appendChild(el('strong', { text: portLabel(c.project, n, port) }));
            if (chosen) head.appendChild(chipEl('Retenue', { color: '#34d399', solid: true }));
            if (ignored) head.appendChild(chipEl('Ignorée', { color: '#64748b' }));
            card.appendChild(head);
            if (!info.direct.length) card.appendChild(el('p', { class: 'lp-in-branch-empty', text: 'Rien n’est relié à cette sortie.' }));
            else {
                const links = el('div', { class: 'lp-in-links' });
                info.direct.slice(0, 5).forEach(t => links.appendChild(nodeLink(host, c.project, t)));
                card.appendChild(links);
                if (info.direct.length > 5) card.appendChild(el('p', { class: 'lp-in-branch-more', text: '+ ' + (info.direct.length - 5) + ' autre(s) nœud(s)' }));
                card.appendChild(el('p', { class: 'lp-in-branch-count', text: 'Débloque ' + info.direct.length + ' nœud' + (info.direct.length > 1 ? 's' : '') + (info.exclusive > info.direct.length ? ' (' + info.exclusive + ' en aval, exclusifs à cette branche)' : '') + '.' }));
            }
            preview.appendChild(card);
        });
        body.appendChild(field('Nœuds débloqués par chaque branche', preview));
    }

    /* — Boucle / Habitude — */
    function buildLoop(host, c, body) {
        const n = c.node, d = n.data || {};
        const cad = Object.assign({ kind: 'daily', timesPerPeriod: 1, daysOfWeek: [1, 2, 3, 4, 5] }, d.cadence || {});
        const kind = ['daily', 'weekly', 'monthly', 'custom'].indexOf(cad.kind) >= 0 ? cad.kind : 'daily';
        const today = U.todayISO();

        function setCadence(patch, structural) {
            const cc = host.ctx();
            if (!cc.node) return;
            const cur = Object.assign({ kind: 'daily', timesPerPeriod: 1, daysOfWeek: [1, 2, 3, 4, 5] }, cc.node.data.cadence || {}, patch);
            host.upd({ data: { cadence: cur } }, structural ? { discrete: true, label: 'Cadence' } : undefined);
            if (structural) host.rebuild('n:spec');
        }

        /* Synthèse */
        const target = Math.max(0, parseInt(d.targetCount, 10) || 0);
        const doneCount = Math.max(0, parseInt(d.doneCount, 10) || 0);
        const tiles = el('div', { class: 'lp-in-stats lp-in-stats-3' });
        tiles.appendChild(statTile('Réalisées', target > 0 ? doneCount + ' / ' + target : String(doneCount), 'is-ok'));
        tiles.appendChild(statTile('Série en cours', String(d.streak || 0), 'is-flame'));
        tiles.appendChild(statTile('Meilleure série', String(d.bestStreak || 0), 'is-gold'));
        body.appendChild(tiles);
        if (target > 0) {
            const bar = el('div', { class: 'lp-in-barwrap' });
            bar.innerHTML = LP.ui.progressBar(Math.min(100, doneCount / target * 100), { color: '#34d399', label: 'Progression de la cadence' });
            body.appendChild(bar);
        }

        /* Cadence */
        body.appendChild(field('Cadence', selectEl([
            { value: 'daily', label: 'Quotidienne' }, { value: 'weekly', label: 'Hebdomadaire' },
            { value: 'monthly', label: 'Mensuelle' }, { value: 'custom', label: 'Personnalisée' }
        ], kind, { aria: 'Type de cadence', fk: 'cad-kind', onChange: v => setCadence({ kind: v }, true) })));

        if (kind === 'daily' || kind === 'weekly') {
            const days = el('div', { class: 'lp-in-days', role: 'group', 'aria-label': 'Jours concernés' });
            const sel = (cad.daysOfWeek || []).map(Number);
            DAY_INITIALS.forEach((ini, i) => {
                const dnum = i + 1;
                const on = sel.indexOf(dnum) >= 0;
                const b = el('button', {
                    type: 'button', class: 'lp-in-day' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false',
                    'aria-label': DAY_NAMES[i], 'data-lp-tip': DAY_NAMES[i], 'data-fk': 'day-' + dnum, text: ini
                });
                b.addEventListener('click', () => {
                    const cc = host.ctx();
                    const cur = ((cc.node.data.cadence && cc.node.data.cadence.daysOfWeek) || []).map(Number);
                    const at = cur.indexOf(dnum);
                    if (at >= 0) { if (cur.length <= 1) { LP.ui.toast('Au moins un jour doit rester actif.', { type: 'warn' }); return; } cur.splice(at, 1); }
                    else cur.push(dnum);
                    cur.sort((a, b2) => a - b2);
                    setCadence({ daysOfWeek: cur }, true);
                });
                days.appendChild(b);
            });
            body.appendChild(field('Jours concernés', days));
        }

        const unitLabel = { daily: 'par jour', weekly: 'par semaine', monthly: 'par mois', custom: 'par période' }[kind];
        const grid = el('div', { class: 'lp-in-grid2' });
        grid.appendChild(field('Fois ' + unitLabel, el('span', { class: 'lp-input-row' }, [textInput({
            type: 'number', min: 1, max: 99, step: 1, value: cad.timesPerPeriod, aria: 'Nombre de fois par période', fk: 'cad-times',
            onInput: v => setCadence({ timesPerPeriod: Math.max(1, parseInt(v, 10) || 1) }, false)
        }), el('span', { class: 'lp-input-suffix', text: '×' })])));
        grid.appendChild(field('Objectif de répétitions', textInput({
            type: 'number', min: 0, max: 9999, step: 1, value: target, aria: 'Objectif de répétitions', fk: 'loop-target',
            onInput: v => host.upd({ data: { targetCount: Math.max(0, parseInt(v, 10) || 0) } })
        })));
        body.appendChild(grid);
        body.appendChild(el('p', { class: 'lp-field-hint lp-in-hint-line', text: target > 0 ? 'La cadence se termine après ' + target + ' répétition' + (target > 1 ? 's' : '') + '.' : '0 = cadence continue : elle n’a pas de fin et compte dans l’assiduité du projet.' }));

        /* Mini-calendrier 28 jours */
        const todayDone = isLoopDayDone(n, today);
        const calHead = el('div', { class: 'lp-in-rowhead' }, [
            el('span', { class: 'lp-field-label', text: '28 derniers jours' }),
            btn({
                label: todayDone ? 'Annuler aujourd’hui' : 'Valider aujourd’hui', icon: todayDone ? 'x' : 'check', size: 'sm', kind: todayDone ? 'ghost' : 'ok', fk: 'loop-today',
                onClick: () => { const cc = host.ctx(); tickLoop(host, cc.node.id, today, !isLoopDayDone(cc.node, today)); }
            })
        ]);
        const cal = el('div', { class: 'lp-in-cal', role: 'group', 'aria-label': 'Historique des 28 derniers jours' });
        const activeDays = (kind === 'daily' || kind === 'weekly') ? (cad.daysOfWeek || []).map(Number) : null;
        for (let i = 27; i >= 0; i--) {
            const date = U.addDays(today, -i);
            const done = isLoopDayDone(n, date);
            const off = activeDays && activeDays.length && activeDays.indexOf(U.weekday(date)) < 0;
            const cell = el('button', {
                type: 'button', class: 'lp-in-cal-day' + (done ? ' is-done' : '') + (off ? ' is-off' : '') + (i === 0 ? ' is-today' : ''),
                'aria-pressed': done ? 'true' : 'false', 'aria-label': (done ? 'Annuler le ' : 'Valider le ') + U.formatDateFR(date),
                'data-lp-tip': U.formatDateFR(date) + (done ? ' · fait' : ''), 'data-fk': 'cal-' + date
            });
            cell.appendChild(el('span', { text: String(U.parseISO(date).getDate()) }));
            cell.addEventListener('click', () => {
                const cc = host.ctx();
                if (cc.node) tickLoop(host, cc.node.id, date, !isLoopDayDone(cc.node, date));
            });
            cal.appendChild(cell);
        }
        body.appendChild(el('div', { class: 'lp-in-field' }, [calHead, cal, el('span', { class: 'lp-field-hint', text: 'Cliquez sur un jour pour le cocher ou le décocher. Les jours estompés sont hors cadence.' })]));

        /* Habitude de l'hôte */
        const habits = hostHabits();
        if (habits && habits.length) {
            const opts = [{ value: '', label: '— Aucune habitude liée —' }].concat(habits.map((h, i) => ({ value: habitId(h, i), label: habitLabel(h) })));
            const cur = d.habitId === null || d.habitId === undefined ? '' : String(d.habitId);
            if (cur && !opts.some(o => o.value === cur)) opts.push({ value: cur, label: 'Habitude supprimée (' + cur + ')' });
            body.appendChild(field('Habitude liée', selectEl(opts, cur, {
                aria: 'Habitude de l’application liée à cette cadence', fk: 'habit',
                onChange: v => host.upd({ data: { habitId: v === '' ? null : v } }, { discrete: true, label: 'Habitude liée' })
            }), 'Relie cette cadence à une habitude existante de l’application.'));
        } else {
            body.appendChild(hintBox('Aucune habitude disponible dans l’application : la liaison est proposée dès qu’une habitude existe.', 'link'));
        }
    }

    /* — Blocage / Risque — */
    function buildBlocker(host, c, body) {
        const n = c.node, d = n.data || {};
        body.appendChild(field('Friction identifiée', textArea({
            value: d.friction, rows: 3, placeholder: 'Qu’est-ce qui peut gripper ou bloquer ce projet ?', aria: 'Friction identifiée', fk: 'friction', maxlength: 1200,
            onInput: v => host.upd({ data: { friction: v } })
        })));
        body.appendChild(field('Stratégie de contournement', textArea({
            value: d.mitigation, rows: 3, placeholder: 'Comment éviter, réduire ou contourner ce risque ?', aria: 'Stratégie de contournement', fk: 'mitigation', maxlength: 1200,
            onInput: v => host.upd({ data: { mitigation: v } })
        })));
        const sev = segmented(SEVERITY_CHOICES.map(s => ({ value: s.value, label: s.label })),
            SEVERITY_CHOICES.some(s => s.value === d.severity) ? d.severity : 'medium',
            v => host.upd({ data: { severity: v } }, { discrete: true, label: 'Gravité du risque' }), 'sev', 'lp-in-sev');
        body.appendChild(field('Gravité', sev.el));

        body.appendChild(el('div', { class: 'lp-in-field' }, [checkRow('Risque levé (le blocage n’est plus d’actualité)', !!d.resolved, v => {
            const pid = host.pid(), id = host.nodeId();
            if (LP.Engine && LP.Engine.setBlockerResolved) LP.Engine.setBlockerResolved(pid, id, v);
            else host.upd({ data: { resolved: v } }, { discrete: true, label: 'Risque levé' });
        }, 'resolved')]));

        body.appendChild(btn({
            label: 'Créer une action de mitigation', icon: 'shield-alert', kind: 'primary', cls: 'lp-in-bigbtn', fk: 'mitigate',
            onClick: () => {
                const cc = host.ctx();
                if (!cc.node) return;
                const node = cc.node;
                const base = String((node.data && node.data.friction) || '').trim() || nodeTitle(node);
                const created = LP.Store.addNode(host.pid(), {
                    type: 'action', title: 'Mitiger : ' + U.truncate(base, 70), note: (node.data && node.data.mitigation) || '',
                    x: node.x + LP.NODE_W + 90, y: node.y + 150, durationMin: 30, weight: 6,
                    priority: node.priority === 'low' ? 'normal' : node.priority
                }, { connectFrom: node.id });
                if (created) {
                    LP.ui.toast('Action de mitigation créée et reliée au risque.', {
                        type: 'success', duration: 6000, action: { label: 'Ouvrir', onClick: () => host.select([created.id]) }
                    });
                }
            }
        }));

        const succ = LP.Graph.successors(c.project, n.id);
        if (succ.length) {
            const links = el('div', { class: 'lp-in-links' });
            succ.forEach(t => links.appendChild(nodeLink(host, c.project, t)));
            body.appendChild(field('Actions et nœuds qui suivent ce risque', links));
        }
    }

    /* — Résultat / KPI — */
    function kpiStep(target) {
        if (target >= 10000) return 1000;
        if (target >= 1000) return 100;
        if (target >= 100) return 10;
        if (target >= 20) return 5;
        return 1;
    }

    function buildOutcome(host, c, body) {
        const n = c.node, d = n.data || {};
        const refs = {};
        body.appendChild(field('Livrable attendu', textArea({
            value: d.deliverable, rows: 3, placeholder: 'Que doit-on pouvoir montrer, publier ou constater ?', aria: 'Livrable attendu', fk: 'deliverable', maxlength: 1200,
            onInput: v => host.upd({ data: { deliverable: v } })
        })));
        const grid = el('div', { class: 'lp-in-grid2' });
        grid.appendChild(field('Indicateur (KPI)', textInput({
            value: d.kpiLabel, placeholder: 'Ex. Clients signés', aria: 'Libellé du KPI', fk: 'kpi-label', maxlength: 80,
            onInput: v => { host.upd({ data: { kpiLabel: v } }); paint(); }
        })));
        grid.appendChild(field('Unité', textInput({
            value: d.kpiUnit, placeholder: 'Ex. €, %, kg', aria: 'Unité du KPI', fk: 'kpi-unit', maxlength: 16,
            onInput: v => { host.upd({ data: { kpiUnit: v } }); paint(); }
        })));
        body.appendChild(grid);

        function read() {
            const dd = (host.ctx().node || n).data || {};
            return { cur: Number(dd.kpiCurrent) || 0, target: Number(dd.kpiTarget) || 0, unit: dd.kpiUnit || '', label: dd.kpiLabel || '' };
        }
        function setCurrent(v) {
            let val = Number(v);
            if (isNaN(val)) val = 0;
            val = Math.max(0, Math.round(val * 100) / 100);
            if (LP.Engine && LP.Engine.updateKpi) LP.Engine.updateKpi(host.pid(), host.nodeId(), val);
            else host.upd({ data: { kpiCurrent: val } }, { discrete: true, label: 'Valeur du KPI' });
            refs.cur.value = val;
            paint();
        }
        const cur = textInput({
            type: 'number', min: 0, step: 'any', value: d.kpiCurrent, aria: 'Valeur actuelle du KPI', fk: 'kpi-cur', cls: 'lp-in-kpi-input',
            onChange: v => setCurrent(v)
        });
        refs.cur = cur;
        const stepper = el('div', { class: 'lp-in-stepper' }, [
            btn({ icon: 'minus', iconOnly: true, size: 'sm', fk: 'kpi-minus', title: 'Diminuer', aria: 'Diminuer la valeur', onClick: () => { const r = read(); setCurrent(r.cur - kpiStep(r.target)); } }),
            cur,
            btn({ icon: 'plus', iconOnly: true, size: 'sm', fk: 'kpi-plus', title: 'Augmenter', aria: 'Augmenter la valeur', onClick: () => { const r = read(); setCurrent(r.cur + kpiStep(r.target)); } })
        ]);
        const targetInput = textInput({
            type: 'number', min: 0, step: 'any', value: d.kpiTarget, aria: 'Valeur cible du KPI', fk: 'kpi-target',
            onChange: v => {
                const t = Math.max(0, Number(v) || 0);
                host.upd({ data: { kpiTarget: t } }, { discrete: true, label: 'Cible du KPI' });
                paint();
            }
        });
        const g2 = el('div', { class: 'lp-in-grid2' });
        g2.appendChild(field('Valeur actuelle', stepper));
        g2.appendChild(field('Cible', targetInput));
        body.appendChild(g2);

        refs.text = el('div', { class: 'lp-in-kpi-text' });
        refs.bar = el('div', { class: 'lp-in-barwrap' });
        body.appendChild(el('div', { class: 'lp-in-kpi' }, [refs.text, refs.bar]));

        function paint() {
            const r = read();
            const unit = r.unit ? ' ' + r.unit : '';
            const pct = r.target > 0 ? U.clamp(r.cur / r.target * 100, 0, 100) : (r.cur > 0 ? 100 : 0);
            refs.text.textContent = '';
            refs.text.appendChild(el('strong', { text: fmtNum(r.cur) + unit }));
            refs.text.appendChild(el('span', { text: ' sur ' + fmtNum(r.target) + unit + (r.label ? ' · ' + r.label : '') }));
            refs.text.appendChild(el('em', { text: Math.round(pct) + ' %' }));
            refs.bar.innerHTML = LP.ui.progressBar(pct, { color: pct >= 100 ? '#34d399' : '#fb923c', label: 'Progression du KPI' });
        }
        paint();
        if (c.effective === 'done') body.appendChild(hintBox('Résultat atteint' + (n.doneAt ? ' le ' + fmtDateTime(n.doneAt) : '') + '.', 'trophy', 'ok'));
    }

    /* e. Checklist (tous types) -------------------------------------------- */
    function secChecklist(host) {
        return {
            key: 'n:checklist', title: 'Checklist', icon: 'check-square',
            badge: c => {
                const list = c.node.checklist || [];
                return list.length ? list.filter(x => x.done).length + '/' + list.length : null;
            },
            sig: c => JSON.stringify(c.node.checklist),
            build(c, body) {
                const items = c.node.checklist || [];
                const nodeId = c.node.id;
                let dragId = null;

                function snapshot() {
                    const cc = host.ctx();
                    return (cc.node ? cc.node.checklist : []).map(x => ({ id: x.id, text: x.text, done: x.done }));
                }
                function commit(arr, label) {
                    host.upd({ checklist: arr }, { discrete: true, label: label || 'Checklist' });
                    host.rebuild('n:checklist');
                }
                function moveItem(fromId, toId, after) {
                    const arr = snapshot();
                    const from = arr.findIndex(x => x.id === fromId);
                    if (from < 0 || fromId === toId) return;
                    const moved = arr.splice(from, 1)[0];
                    let to = arr.findIndex(x => x.id === toId);
                    if (to < 0) { arr.push(moved); } else arr.splice(after ? to + 1 : to, 0, moved);
                    commit(arr, 'Réordonner la checklist');
                }
                function shift(id, delta) {
                    const arr = snapshot();
                    const i = arr.findIndex(x => x.id === id);
                    const j = i + delta;
                    if (i < 0 || j < 0 || j >= arr.length) return;
                    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
                    commit(arr, 'Réordonner la checklist');
                }
                function addItems(raw) {
                    const lines = String(raw || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
                    if (!lines.length) return;
                    const arr = snapshot();
                    lines.forEach(t => arr.push({ id: U.uid('c'), text: t, done: false }));
                    commit(arr, 'Ajout à la checklist');
                }

                if (items.length) {
                    const done = items.filter(x => x.done).length;
                    const allDone = done === items.length;
                    const head = el('div', { class: 'lp-in-cl-head' });
                    head.appendChild(el('span', { class: 'lp-in-count', text: done + ' / ' + items.length + ' · ' + Math.round(done / items.length * 100) + ' %' }));
                    head.appendChild(btn({
                        label: allDone ? 'Tout décocher' : 'Tout cocher', icon: allDone ? 'x' : 'check', size: 'sm', kind: 'ghost', fk: 'cl-all',
                        onClick: () => commit(snapshot().map(x => ({ id: x.id, text: x.text, done: !allDone })), allDone ? 'Décocher la checklist' : 'Cocher la checklist')
                    }));
                    body.appendChild(head);
                    const bar = el('div', { class: 'lp-in-barwrap' });
                    bar.innerHTML = LP.ui.progressBar(done / items.length * 100, { color: '#38bdf8', label: 'Avancement de la checklist', thin: true });
                    body.appendChild(bar);
                }

                const list = el('ul', { class: 'lp-in-cl-list', role: 'list' });
                items.forEach((it, idx) => {
                    const li = el('li', { class: 'lp-in-cl-item' + (it.done ? ' is-done' : ''), 'data-id': it.id });
                    const grip = el('span', { class: 'lp-in-grip', 'aria-hidden': 'true', 'data-lp-tip': 'Glisser pour réordonner' });
                    grip.appendChild(ico('more', 14));
                    grip.addEventListener('pointerdown', () => { li.draggable = true; });
                    const cb = el('input', { type: 'checkbox', class: 'lp-check', 'aria-label': 'Cocher « ' + U.truncate(it.text, 40) + ' »', 'data-fk': 'cl-cb-' + it.id });
                    cb.checked = !!it.done;
                    cb.addEventListener('change', () => toggleChecklist(host, nodeId, it.id));
                    const txt = textInput({
                        value: it.text, placeholder: 'Élément', aria: 'Texte de l’élément ' + (idx + 1), fk: 'cl-tx-' + it.id, maxlength: 200, cls: 'lp-in-cl-text',
                        onInput: v => {
                            const arr = snapshot();
                            const target = arr.find(x => x.id === it.id);
                            if (target) { target.text = v; host.upd({ checklist: arr }); }
                        },
                        onEnter: () => { const a = body.querySelector('[data-fk="cl-add"]'); if (a) a.focus(); }
                    });
                    const tools = el('span', { class: 'lp-in-cl-tools' }, [
                        btn({ icon: 'chevron-up', iconOnly: true, size: 'sm', kind: 'ghost', disabled: idx === 0, fk: 'cl-up-' + it.id, title: 'Monter', aria: 'Monter l’élément', onClick: () => shift(it.id, -1) }),
                        btn({ icon: 'chevron-down', iconOnly: true, size: 'sm', kind: 'ghost', disabled: idx === items.length - 1, fk: 'cl-dn-' + it.id, title: 'Descendre', aria: 'Descendre l’élément', onClick: () => shift(it.id, 1) }),
                        btn({ icon: 'x', iconOnly: true, size: 'sm', kind: 'ghost', cls: 'lp-in-danger-ico', fk: 'cl-rm-' + it.id, title: 'Supprimer', aria: 'Supprimer l’élément', onClick: () => commit(snapshot().filter(x => x.id !== it.id), 'Retrait de la checklist') })
                    ]);
                    li.appendChild(grip); li.appendChild(cb); li.appendChild(txt); li.appendChild(tools);

                    li.addEventListener('dragstart', e => {
                        dragId = it.id;
                        host.busy(1);
                        li.classList.add('is-dragging');
                        if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', it.id); } catch (err) { /* ignore */ } }
                    });
                    li.addEventListener('dragend', () => {
                        li.draggable = false;
                        li.classList.remove('is-dragging');
                        Array.prototype.forEach.call(list.children, x => x.classList.remove('drop-before', 'drop-after'));
                        if (dragId !== null) { dragId = null; host.busy(-1); }
                    });
                    li.addEventListener('dragover', e => {
                        if (dragId === null) return;
                        e.preventDefault();
                        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
                        const r = li.getBoundingClientRect();
                        const after = e.clientY > r.top + r.height / 2;
                        li.classList.toggle('drop-after', after);
                        li.classList.toggle('drop-before', !after);
                    });
                    li.addEventListener('dragleave', () => li.classList.remove('drop-before', 'drop-after'));
                    li.addEventListener('drop', e => {
                        if (dragId === null) return;
                        e.preventDefault();
                        const after = li.classList.contains('drop-after');
                        const from = dragId;
                        li.classList.remove('drop-before', 'drop-after');
                        dragId = null;
                        host.busy(-1);
                        moveItem(from, it.id, after);
                    });
                    list.appendChild(li);
                });
                if (items.length) body.appendChild(list);
                else body.appendChild(el('p', { class: 'lp-in-empty-line', text: 'Aucun élément. Décomposez cette étape en sous-tâches pour suivre sa progression.' }));

                const add = textInput({ placeholder: 'Ajouter un élément (Entrée)', aria: 'Nouvel élément de checklist', fk: 'cl-add', maxlength: 200, onEnter: v => addItems(v) });
                body.appendChild(el('div', { class: 'lp-in-addrow' }, [add, btn({
                    icon: 'plus', iconOnly: true, kind: 'primary', size: 'sm', fk: 'cl-add-btn', title: 'Ajouter', aria: 'Ajouter l’élément',
                    onClick: () => { if (add.value.trim()) addItems(add.value); else add.focus(); }
                })]));

                /* Barre IA Mathias discrète : Génération de sous-tâches + Extraction d'actions */
                const aiBar = el('div', { class: 'lp-in-ai-bar' });
                const subBtn = el('button', { type: 'button', class: 'lp-in-ai-btn', title: 'Générer automatiquement une checklist à partir du titre et de la description de cette carte', text: '✨ Sous-tâches IA' });
                const extBtn = el('button', { type: 'button', class: 'lp-in-ai-btn', title: 'Coller un e-mail ou compte-rendu brut pour en extraire automatiquement une checklist', text: '📋 Extraire actions' });
                const aiStatus = el('span', { class: 'lp-in-ai-status' });
                aiBar.appendChild(subBtn);
                aiBar.appendChild(extBtn);
                aiBar.appendChild(aiStatus);
                body.appendChild(aiBar);

                const extDrawer = el('div', { class: 'lp-in-ai-drawer', hidden: true });
                const extArea = el('textarea', { class: 'lp-in-ai-textarea', rows: 3, placeholder: 'Colle ici un e-mail, compte-rendu de réunion ou texte brut…' });
                const extFoot = el('div', { class: 'lp-in-ai-drawer-foot' });
                const extCancel = el('button', { type: 'button', class: 'lp-in-ai-btn', text: 'Annuler' });
                const extRun = el('button', { type: 'button', class: 'lp-in-ai-btn is-accent', text: '✨ Extraire en checklist' });
                extFoot.appendChild(extCancel);
                extFoot.appendChild(extRun);
                extDrawer.appendChild(extArea);
                extDrawer.appendChild(extFoot);
                body.appendChild(extDrawer);

                subBtn.addEventListener('click', async () => {
                    if (!window.MathiasStudio || typeof window.MathiasStudio.generateSubtasksForNode !== 'function') return;
                    subBtn.disabled = true;
                    aiStatus.textContent = '⏳ Génération…';
                    try {
                        await window.MathiasStudio.generateSubtasksForNode(host.pid(), nodeId);
                        host.rebuild('n:checklist');
                    } finally {
                        subBtn.disabled = false;
                        aiStatus.textContent = '';
                    }
                });

                extBtn.addEventListener('click', () => {
                    extDrawer.hidden = !extDrawer.hidden;
                    if (!extDrawer.hidden) setTimeout(() => extArea.focus(), 30);
                });
                extCancel.addEventListener('click', () => { extDrawer.hidden = true; });
                extRun.addEventListener('click', async () => {
                    const raw = extArea.value.trim();
                    if (!raw) { extArea.focus(); return; }
                    if (!window.MathiasStudio || typeof window.MathiasStudio.extractActionsIntoNode !== 'function') return;
                    extRun.disabled = true;
                    aiStatus.textContent = '⏳ Extraction…';
                    try {
                        await window.MathiasStudio.extractActionsIntoNode(host.pid(), nodeId, raw);
                        extArea.value = '';
                        extDrawer.hidden = true;
                        host.rebuild('n:checklist');
                    } finally {
                        extRun.disabled = false;
                        aiStatus.textContent = '';
                    }
                });
            }
        };
    }

    /* f. Planification Agenda ---------------------------------------------- */
    function agendaApi(name) { return LP.Agenda && typeof LP.Agenda[name] === 'function' ? LP.Agenda[name].bind(LP.Agenda) : null; }

    function openSchedule(host, opts) {
        if (LP.AgendaView && LP.AgendaView.openScheduleDialog) {
            try { return LP.AgendaView.openScheduleDialog(host.pid(), host.nodeId(), opts); }
            catch (e) { console.error('[LP] openScheduleDialog', e); }
        }
        LP.ui.toast('La planification dans l’Agenda n’est pas disponible pour le moment.', { type: 'warn' });
        return null;
    }

    function slotRow(host, c, slot, seriesSize) {
        const st = SLOT_STATES[slot.state] || SLOT_STATES.planned;
        const row = el('li', { class: 'lp-in-slot is-' + slot.state });
        const when = el('div', { class: 'lp-in-slot-when' });
        when.appendChild(el('strong', { text: U.formatRelativeFR(slot.date) }));
        when.appendChild(el('span', { text: U.formatShortFR(slot.date, true) + ' · ' + slotEndText(slot) }));
        row.appendChild(when);

        const meta = el('div', { class: 'lp-in-slot-meta' });
        meta.appendChild(chipEl(st.label, { color: st.color, icon: st.icon, solid: true }));
        meta.appendChild(el('span', { class: 'lp-in-slot-rec', text: recurrenceText(slot.recurrence) + (seriesSize > 1 && !slot.recurrence ? ' · série' : '') }));
        row.appendChild(meta);

        const tools = el('div', { class: 'lp-in-slot-tools' });
        const done = slot.state === 'done';
        tools.appendChild(btn({
            icon: done ? 'refresh' : 'check', iconOnly: true, size: 'sm', kind: done ? 'ghost' : 'ok', fk: 'slot-done-' + slot.id,
            title: done ? 'Décocher dans l’Agenda' : 'Cocher : créneau réalisé', aria: done ? 'Décocher le créneau' : 'Marquer le créneau comme réalisé',
            onClick: () => {
                const setDone = agendaApi('setEventDone');
                if (setDone && slot.eventId !== null && slot.eventId !== undefined) {
                    setDone(slot.eventId, !done);
                    const sync = agendaApi('syncFromAgenda');
                    if (sync) sync();
                } else {
                    const cc = host.ctx();
                    if (!cc.node) return;
                    const slots = cc.node.schedule.slots.map(s => s.id === slot.id ? Object.assign({}, s, { state: done ? 'planned' : 'done' }) : s);
                    host.upd({ schedule: { slots: slots } }, { discrete: true, label: 'Créneau' });
                }
                host.rebuild('n:agenda');
            }
        }));
        tools.appendChild(btn({
            icon: 'eye', iconOnly: true, size: 'sm', kind: 'ghost', fk: 'slot-view-' + slot.id, title: 'Voir dans l’Agenda', aria: 'Voir le créneau dans l’Agenda',
            onClick: () => {
                const open = agendaApi('openAt');
                if (open) open(slot.date, 'day'); else LP.ui.toast('L’Agenda n’est pas disponible pour le moment.', { type: 'warn' });
            }
        }));
        tools.appendChild(btn({
            icon: 'edit', iconOnly: true, size: 'sm', kind: 'ghost', fk: 'slot-edit-' + slot.id, title: 'Modifier le créneau', aria: 'Modifier le créneau',
            onClick: () => openSchedule(host, { slotId: slot.id })
        }));
        tools.appendChild(btn({
            icon: 'trash', iconOnly: true, size: 'sm', kind: 'ghost', cls: 'lp-in-danger-ico', fk: 'slot-rm-' + slot.id, title: 'Retirer le créneau', aria: 'Retirer le créneau',
            onClick: () => {
                const unschedule = agendaApi('unscheduleNode');
                if (!unschedule) { LP.ui.toast('L’Agenda n’est pas disponible pour le moment.', { type: 'warn' }); return; }
                const proceed = () => { unschedule(host.pid(), host.nodeId(), slot.id); host.rebuild('n:agenda'); };
                if (seriesSize > 1) {
                    LP.ui.confirm('Ce créneau fait partie d’une série de ' + seriesSize + ' occurrences.', {
                        title: 'Retirer la série ?', danger: true, okLabel: 'Retirer la série', detail: 'Les événements correspondants seront supprimés de l’Agenda.'
                    }).then(ok => { if (ok) proceed(); });
                } else proceed();
            }
        }));
        row.appendChild(tools);
        return row;
    }

    function secAgenda(host) {
        return {
            key: 'n:agenda', title: 'Planification Agenda', icon: 'calendar',
            badge: c => { const k = (c.node.schedule.slots || []).length; return k ? String(k) : null; },
            sig: c => JSON.stringify([c.node.schedule.slots, c.node.durationMin, c.effective, U.todayISO(), c.state && c.state.nextSlot, LIST_EXPANDED['agenda']]),
            build(c, body) {
                const n = c.node;
                const slots = sortedSlots(n);
                const today = U.todayISO();
                const seriesCount = {};
                slots.forEach(s => { if (s.groupId) seriesCount[s.groupId] = (seriesCount[s.groupId] || 0) + 1; });
                const upcoming = slots.filter(s => s.date >= today);
                const past = slots.filter(s => s.date < today).reverse();

                if (c.state && c.state.nextSlot && c.effective !== 'done') {
                    const ns = c.state.nextSlot;
                    body.appendChild(hintBox('Prochain créneau : ' + U.formatRelativeFR(ns.date) + ' à ' + ns.start + '.', 'calendar-check', 'ok'));
                }
                if (!slots.length) {
                    body.appendChild(el('p', { class: 'lp-in-empty-line', text: 'Aucun créneau. Planifiez ce nœud pour réserver du temps dans votre Agenda.' }));
                } else {
                    const expanded = !!LIST_EXPANDED['agenda'];
                    const upShown = expanded ? upcoming : upcoming.slice(0, 5);
                    const pastShown = expanded ? past : past.slice(0, 2);
                    if (upShown.length) {
                        body.appendChild(el('div', { class: 'lp-in-subhead', text: 'À venir · ' + upcoming.length }));
                        const ul = el('ul', { class: 'lp-in-slots' });
                        upShown.forEach(s => ul.appendChild(slotRow(host, c, s, seriesCount[s.groupId] || 1)));
                        body.appendChild(ul);
                    }
                    if (pastShown.length) {
                        body.appendChild(el('div', { class: 'lp-in-subhead', text: 'Passés · ' + past.length }));
                        const ul = el('ul', { class: 'lp-in-slots' });
                        pastShown.forEach(s => ul.appendChild(slotRow(host, c, s, seriesCount[s.groupId] || 1)));
                        body.appendChild(ul);
                    }
                    if (upcoming.length > upShown.length || past.length > pastShown.length || (expanded && (upcoming.length > 5 || past.length > 2))) {
                        body.appendChild(btn({
                            label: expanded ? 'Réduire la liste' : 'Afficher les ' + slots.length + ' créneaux', size: 'sm', kind: 'ghost', fk: 'slots-more',
                            icon: expanded ? 'chevron-up' : 'chevron-down',
                            onClick: () => { LIST_EXPANDED['agenda'] = !expanded; host.rebuild('n:agenda'); }
                        }));
                    }
                }

                body.appendChild(btn({
                    label: 'Planifier dans l’Agenda', icon: 'calendar-plus', kind: 'primary', cls: 'lp-in-bigbtn', fk: 'plan',
                    onClick: () => { const p = openSchedule(host); if (p && p.then) p.then(() => host.rebuild('n:agenda')); }
                }));

                /* Suggestion du prochain créneau libre */
                const suggest = agendaApi('suggestFreeSlot');
                if (suggest && c.effective !== 'done') {
                    let s = null;
                    try { s = suggest(Math.max(15, n.durationMin || 60)); } catch (e) { console.error('[LP] suggestFreeSlot', e); }
                    if (s && s.date) {
                        const box = el('div', { class: 'lp-in-suggest' });
                        const txt = el('div', { class: 'lp-in-suggest-text' });
                        txt.appendChild(ico('sparkles', 15));
                        const lines = el('div');
                        lines.appendChild(el('strong', { text: 'Prochain créneau libre' }));
                        lines.appendChild(el('span', { text: U.formatRelativeFR(s.date) + ' · ' + U.formatTimeRange(s.start, s.end) }));
                        txt.appendChild(lines);
                        box.appendChild(txt);
                        box.appendChild(btn({
                            label: 'Planifier ici', icon: 'check', size: 'sm', kind: 'gold', fk: 'plan-suggest',
                            onClick: () => {
                                const sched = agendaApi('scheduleNode');
                                if (!sched) { LP.ui.toast('L’Agenda n’est pas disponible pour le moment.', { type: 'warn' }); return; }
                                const r = sched(host.pid(), host.nodeId(), { date: s.date, start: s.start, end: s.end });
                                if (r && r.ok === false) LP.ui.toast(r.reason || 'Impossible de planifier ce créneau.', { type: 'warn' });
                                else LP.ui.toast('Planifié : ' + U.formatRelativeFR(s.date) + ' à ' + s.start + '.', { type: 'success', icon: 'calendar-check' });
                                host.rebuild('n:agenda');
                            }
                        }));
                        body.appendChild(box);
                    }
                }
            }
        };
    }

    /* g. Connexions --------------------------------------------------------- */
    function secLinks(host) {
        return {
            key: 'n:links', title: 'Connexions', icon: 'link',
            badge: c => {
                const k = LP.Graph.incoming(c.project, c.node.id).length + LP.Graph.outgoing(c.project, c.node.id).length;
                return k ? String(k) : null;
            },
            sig: c => {
                const p = c.project, id = c.node.id;
                const edges = p.graph.edges.filter(e => e.from === id || e.to === id).map(e => e.id + e.from + e.fromPort + e.to);
                const nodes = p.graph.nodes.map(x => x.id + x.type + x.title);
                return JSON.stringify([edges, nodes, c.node.type, c.node.data && c.node.data.yesLabel, c.node.data && c.node.data.noLabel]);
            },
            build(c, body) {
                const n = c.node, p = c.project;
                const incoming = LP.Graph.incoming(p, n.id);
                const outgoing = LP.Graph.outgoing(p, n.id);

                function removeEdge(edge) {
                    const k = LP.Store.removeEdges(host.pid(), [edge.id]);
                    if (k) LP.ui.toast('Liaison retirée.', { type: 'info', icon: 'unlink' });
                    host.rebuild('n:links');
                }
                function edgeRow(edge, otherId, labelText) {
                    const other = LP.Graph.node(p, otherId);
                    if (!other) return null;
                    const li = el('li', { class: 'lp-in-edge' });
                    li.appendChild(nodeLink(host, p, other));
                    if (labelText) li.appendChild(el('span', { class: 'lp-in-edge-port', text: labelText }));
                    li.appendChild(btn({
                        icon: 'unlink', iconOnly: true, size: 'sm', kind: 'ghost', cls: 'lp-in-danger-ico', fk: 'edge-rm-' + edge.id,
                        title: 'Retirer cette liaison', aria: 'Retirer la liaison avec « ' + nodeTitle(other) + ' »', onClick: () => removeEdge(edge)
                    }));
                    return li;
                }

                const inBlock = el('div', { class: 'lp-in-field' }, [el('span', { class: 'lp-field-label', text: 'Entrantes · ' + incoming.length })]);
                if (!incoming.length) inBlock.appendChild(el('p', { class: 'lp-in-empty-line', text: 'Aucun nœud ne précède celui-ci : il est déverrouillé d’emblée.' }));
                else {
                    const ul = el('ul', { class: 'lp-in-edges' });
                    incoming.forEach(e => {
                        const from = LP.Graph.node(p, e.from);
                        const lbl = from && from.type === 'gate' ? 'via ' + portLabel(p, from, e.fromPort) : '';
                        const r = edgeRow(e, e.from, lbl);
                        if (r) ul.appendChild(r);
                    });
                    inBlock.appendChild(ul);
                }
                body.appendChild(inBlock);

                const outBlock = el('div', { class: 'lp-in-field' }, [el('span', { class: 'lp-field-label', text: 'Sortantes · ' + outgoing.length })]);
                if (!outgoing.length) outBlock.appendChild(el('p', { class: 'lp-in-empty-line', text: 'Ce nœud n’ouvre aucune suite. Reliez-le ci-dessous.' }));
                else {
                    const ul = el('ul', { class: 'lp-in-edges' });
                    outgoing.forEach(e => {
                        const r = edgeRow(e, e.to, n.type === 'gate' ? portLabel(p, n, e.fromPort) : '');
                        if (r) ul.appendChild(r);
                    });
                    outBlock.appendChild(ul);
                }
                body.appendChild(outBlock);

                /* Relier à… */
                const meta = LP.NODE_TYPES[n.type];
                const ports = meta.outputs;
                let port = ports[0];
                const targetSel = el('select', { class: 'lp-input lp-select lp-in-select', 'aria-label': 'Nœud à relier', 'data-fk': 'link-target' });
                const linkBtn = btn({ label: 'Relier', icon: 'link', kind: 'primary', size: 'sm', fk: 'link-go', onClick: () => {
                    if (!targetSel.value) { targetSel.focus(); return; }
                    const r = LP.Store.addEdge(host.pid(), { from: n.id, fromPort: port, to: targetSel.value });
                    if (!r.ok) { LP.ui.toast(r.reason || 'Liaison impossible.', { type: 'warn' }); return; }
                    LP.ui.toast('Liaison créée.', { type: 'success', icon: 'link' });
                    host.rebuild('n:links');
                } });
                function fillTargets() {
                    targetSel.textContent = '';
                    let count = 0;
                    targetSel.appendChild(el('option', { value: '', text: '— Choisir un nœud —' }));
                    LP.NODE_ORDER.forEach(type => {
                        const group = el('optgroup', { label: LP.NODE_TYPES[type].label });
                        p.graph.nodes.filter(x => x.type === type && x.id !== n.id && LP.Graph.canConnect(p, n.id, port, x.id).ok).forEach(x => {
                            group.appendChild(el('option', { value: x.id, text: U.truncate(nodeTitle(x), 48) }));
                            count++;
                        });
                        if (group.children.length) targetSel.appendChild(group);
                    });
                    targetSel.value = '';
                    targetSel.disabled = count === 0;
                    linkBtn.disabled = count === 0;
                    if (count === 0) targetSel.options[0].textContent = 'Aucun nœud disponible';
                }
                const linkBlock = el('div', { class: 'lp-in-field' }, [el('span', { class: 'lp-field-label', text: 'Relier à…' })]);
                if (ports.length > 1) {
                    const portSeg = segmented(ports.map(pt => ({ value: pt, label: pt === 'yes' ? 'Sortie Oui' : 'Sortie Non' })), port, v => { port = v; fillTargets(); }, 'lport');
                    linkBlock.appendChild(portSeg.el);
                }
                linkBlock.appendChild(el('div', { class: 'lp-in-addrow' }, [targetSel, linkBtn]));
                fillTargets();
                body.appendChild(linkBlock);
            }
        };
    }

    /* h. Dimensions sur la Map (Largeur × Hauteur) & Métadonnées ------------ */
    function secDimensions(host) {
        return {
            key: 'n:dims', title: 'Taille de la carte (Map)', icon: 'fit',
            sig: c => [c.node.id, c.node.w, c.node.h, c.node.type].join('|'),
            build(c, body) {
                const n = c.node;
                const curW = LP.Graph.nodeWidth ? LP.Graph.nodeWidth(n) : (n.w || LP.NODE_W);
                const curH = Number.isFinite(n.h) && n.h >= 112 ? Math.round(n.h) : '';
                const g2 = el('div', { class: 'lp-in-grid2' });
                g2.appendChild(field('Largeur (px)', textInput({
                    type: 'number', min: 220, max: 1800, step: 12, value: curW, aria: 'Largeur en pixels', fk: 'dim-w',
                    onChange: v => host.upd({ w: v === '' ? null : U.clamp(Number(v) || 296, 220, 1800) }, { discrete: true, label: 'Largeur de carte' })
                })));
                g2.appendChild(field('Hauteur (px · vide = auto)', textInput({
                    type: 'number', min: 112, max: 1400, step: 12, value: curH, placeholder: 'Auto', aria: 'Hauteur en pixels', fk: 'dim-h',
                    onChange: v => host.upd({ h: v === '' ? null : U.clamp(Number(v) || 220, 112, 1400) }, { discrete: true, label: 'Hauteur de carte' })
                })));
                body.appendChild(g2);

                const presets = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;' });
                [
                    { label: 'Auto (296 px)', w: null, h: null },
                    { label: 'Moyenne 420×280', w: 420, h: 280 },
                    { label: 'Large 540×350', w: 540, h: 350 },
                    { label: 'XL 720×420', w: 720, h: 420 }
                ].forEach(sz => {
                    presets.appendChild(btn({
                        label: sz.label, size: 'sm', kind: 'ghost',
                        onClick: () => host.upd({ w: sz.w, h: sz.h }, { discrete: true, label: 'Taille de carte' })
                    }));
                });
                body.appendChild(presets);
                body.appendChild(el('p', { class: 'lp-field-hint', text: 'Astuce : étirez aussi directement les bords ou les coins de la carte sur la map.' }));
            }
        };
    }

    function secMeta(host) {
        return {
            key: 'n:meta', title: 'Métadonnées', icon: 'info', collapsed: true,
            sig: c => [c.node.createdAt, c.node.updatedAt, c.node.doneAt, c.node.doneVia, c.node.id, c.node.x, c.node.y, c.state && c.state.depth].join('|'),
            build(c, body) {
                const n = c.node;
                const dl = el('dl', { class: 'lp-in-meta' });
                function row(k, v, cls) {
                    dl.appendChild(el('dt', { text: k }));
                    dl.appendChild(el('dd', { class: cls || '', text: v }));
                }
                row('Créé le', fmtDateTime(n.createdAt));
                row('Modifié le', fmtDateTime(n.updatedAt));
                row('Terminé le', n.doneAt ? fmtDateTime(n.doneAt) : '—', n.doneAt ? 'is-ok' : '');
                row('Terminé via', n.doneAt ? (DONE_VIA[n.doneVia] || (n.doneVia ? 'Synchronisation (' + n.doneVia + ')' : 'Non précisé')) : '—');
                if (c.state && c.state.depth !== undefined) row('Profondeur', 'Niveau ' + (c.state.depth + 1));
                row('Position', Math.round(n.x) + ' · ' + Math.round(n.y));
                row('Identifiant', n.id, 'is-mono');
                body.appendChild(dl);
            }
        };
    }

    /* ----------------------------------------------------------------------
       4. SECTIONS — ÉTAT VIDE (aucune sélection)
       ---------------------------------------------------------------------- */
    function emptyCtx(projectId) {
        const project = LP.Store.get(projectId);
        let cache = null, loaded = false;
        return {
            project: project, node: null, state: null, effective: '',
            get analysis() {
                if (!loaded) {
                    loaded = true;
                    if (project && LP.Engine && LP.Engine.analyze) {
                        try { cache = LP.Engine.analyze(project); } catch (e) { console.error('[LP] Inspector analyze', e); }
                    }
                }
                return cache;
            }
        };
    }

    function secEmptyVision(host) {
        return {
            key: 'e:vision', title: 'Vision du projet', icon: 'compass', cls: 'lp-in-sec-vision',
            sig: c => {
                const an = c.analysis;
                return JSON.stringify([c.project.title, c.project.vision, c.project.objective, c.project.deadline, Math.round(c.project.progress || 0), c.project.color, an && an.coach && an.coach.headline]);
            },
            build(c, body) {
                const p = c.project;
                const color = p.color || '#38bdf8';
                const banner = el('div', { class: 'lp-in-banner' });
                const ring = el('span', { class: 'lp-in-banner-ring' });
                ring.innerHTML = LP.ui.ring(p.progress || 0, { size: 58, stroke: 5, color: color });
                banner.appendChild(ring);
                const txt = el('div', { class: 'lp-in-banner-text' });
                txt.appendChild(el('strong', { text: (p.icon ? p.icon + ' ' : '') + p.title }));
                const sub = [p.pillarLabel];
                if (p.deadline) sub.push('Échéance : ' + U.formatShortFR(p.deadline, false) + ' (' + U.formatRelativeFR(p.deadline).toLowerCase() + ')');
                txt.appendChild(el('span', { text: sub.filter(Boolean).join(' · ') }));
                banner.appendChild(txt);
                body.appendChild(banner);

                if (p.vision) {
                    const q = el('blockquote', { class: 'lp-in-quote' });
                    q.appendChild(el('span', { class: 'lp-in-quote-mark', text: '“' }));
                    q.appendChild(el('p', { text: p.vision }));
                    body.appendChild(q);
                }
                if (p.objective) {
                    const o = el('div', { class: 'lp-in-objective' });
                    o.appendChild(ico('target', 15));
                    o.appendChild(el('span', { text: p.objective }));
                    body.appendChild(o);
                }
                if (!p.vision && !p.objective) {
                    body.appendChild(hintBox('Aucune vision ni objectif renseignés : précisez-les dans la fiche stratégique pour obtenir des rappels motivants sur chaque nœud.', 'lightbulb'));
                }
                const an = c.analysis;
                if (an && an.coach && an.coach.headline) {
                    const coach = el('div', { class: 'lp-in-coach is-' + (an.coach.tone || 'calm') });
                    coach.appendChild(el('strong', { text: an.coach.headline }));
                    if (an.coach.message) coach.appendChild(el('span', { text: an.coach.message }));
                    body.appendChild(coach);
                }
            }
        };
    }

    function secEmptyNext(host) {
        return {
            key: 'e:next', title: 'Prochain meilleur nœud', icon: 'sparkles',
            sig: c => {
                const an = c.analysis;
                const nb = an && an.nextBest;
                const node = nb ? LP.Graph.node(c.project, nb.nodeId) : null;
                return JSON.stringify([nb && nb.nodeId, nb && Math.round(nb.score), nb && nb.reasons, node && node.title, node && node.durationMin, node && node.priority]);
            },
            build(c, body) {
                const an = c.analysis;
                const nb = an && an.nextBest;
                const node = nb ? LP.Graph.node(c.project, nb.nodeId) : null;
                if (!node) {
                    body.appendChild(el('p', { class: 'lp-in-empty-line', text: LP.Engine ? 'Aucune étape à engager pour le moment : tout est terminé ou en attente d’un déblocage.' : 'Le moteur d’analyse n’est pas encore disponible.' }));
                    return;
                }
                const meta = LP.NODE_TYPES[node.type];
                const card = el('div', { class: 'lp-in-next', style: '--lp-in-c:' + meta.color });
                const head = el('div', { class: 'lp-in-next-head' });
                head.appendChild(typeBadge(node.type, 18));
                const t = el('div', { class: 'lp-in-next-title' });
                t.appendChild(el('strong', { text: nodeTitle(node) }));
                const chips = el('div', { class: 'lp-in-chips' });
                chips.appendChild(chipEl(meta.short, { color: meta.color, icon: meta.icon }));
                if (node.durationMin) chips.appendChild(chipEl(U.formatDuration(node.durationMin), { color: '#94a3b8', icon: 'clock' }));
                const pm = LP.PRIORITY_META[node.priority];
                if (pm && node.priority !== 'normal') chips.appendChild(chipEl(pm.label, { color: pm.color, icon: 'flag' }));
                t.appendChild(chips);
                head.appendChild(t);
                card.appendChild(head);
                if (nb.reasons && nb.reasons.length) {
                    const ul = el('ul', { class: 'lp-in-reasons' });
                    nb.reasons.slice(0, 4).forEach(r => ul.appendChild(el('li', { text: r })));
                    card.appendChild(ul);
                }
                card.appendChild(btn({
                    label: 'Ouvrir', icon: 'arrow-right', kind: 'primary', cls: 'lp-in-bigbtn', fk: 'next-open',
                    onClick: () => host.select([node.id])
                }));
                body.appendChild(card);
            }
        };
    }

    function secEmptyKeys(host) {
        return {
            key: 'e:keys', title: 'Raccourcis du canvas', icon: 'columns',
            sig: () => 'static',
            build(c, body) {
                const ul = el('ul', { class: 'lp-in-keys' });
                SHORTCUTS.forEach(s => {
                    const li = el('li');
                    const keys = el('span', { class: 'lp-in-keys-k' });
                    s.keys.forEach((k, i) => {
                        if (i > 0) keys.appendChild(el('span', { class: 'lp-in-keys-plus', text: '+' }));
                        keys.appendChild(el('kbd', { class: 'lp-kbd', text: k }));
                    });
                    li.appendChild(keys);
                    li.appendChild(el('span', { class: 'lp-in-keys-t', text: s.text }));
                    ul.appendChild(li);
                });
                body.appendChild(ul);
                body.appendChild(el('p', { class: 'lp-field-hint', text: 'Sélectionnez un nœud pour modifier ses paramètres ; plusieurs nœuds (Maj + clic, ou lasso) ouvrent les actions groupées.' }));
            }
        };
    }

    function secEmptyTypes(host) {
        return {
            key: 'e:types', title: 'Nœuds du projet', icon: 'layers',
            badge: c => String(c.project.graph.nodes.length),
            sig: c => JSON.stringify(c.project.graph.nodes.map(n => [n.id, n.type, n.title, n.status, effectiveOf(c.project, n)])),
            build(c, body) {
                const p = c.project;
                const nodes = p.graph.nodes;
                if (!nodes.length) {
                    body.appendChild(el('p', { class: 'lp-in-empty-line', text: 'Ce projet ne contient encore aucun nœud. Ajoutez-en depuis le canvas.' }));
                    return;
                }
                const defaultCollapsed = nodes.length > 24;
                LP.NODE_ORDER.forEach(type => {
                    const list = nodes.filter(n => n.type === type);
                    if (!list.length) return;
                    const meta = LP.NODE_TYPES[type];
                    const memoKey = 'e:type:' + type;
                    const collapsed = SECTION_COLLAPSED[memoKey] === undefined ? defaultCollapsed : SECTION_COLLAPSED[memoKey];
                    const doneCount = list.filter(n => effectiveOf(p, n) === 'done').length;
                    const group = el('div', { class: 'lp-in-tgroup' + (collapsed ? ' is-collapsed' : ''), style: '--lp-in-c:' + meta.color });
                    const head = el('button', { type: 'button', class: 'lp-in-tgroup-head', 'aria-expanded': collapsed ? 'false' : 'true', 'data-fk': 'tg-' + type });
                    head.appendChild(ico(meta.icon, 15));
                    head.appendChild(el('span', { class: 'lp-in-tgroup-label', text: meta.label }));
                    head.appendChild(el('span', { class: 'lp-in-tgroup-count', text: doneCount + '/' + list.length }));
                    head.appendChild(ico('chevron-down', 14, 'lp-in-chev'));
                    head.addEventListener('click', () => { SECTION_COLLAPSED[memoKey] = !collapsed; host.rebuild('e:types'); });
                    group.appendChild(head);
                    if (!collapsed) {
                        const ul = el('ul', { class: 'lp-in-tlist' });
                        list.forEach(n => {
                            const li = el('li');
                            li.appendChild(nodeLink(host, p, n));
                            ul.appendChild(li);
                        });
                        group.appendChild(ul);
                    }
                    body.appendChild(group);
                });
            }
        };
    }

    /* ----------------------------------------------------------------------
       5. SECTIONS — MULTI-SÉLECTION
       ---------------------------------------------------------------------- */
    function multiCtx(projectId, ids) {
        const project = LP.Store.get(projectId);
        const nodes = project ? ids.map(id => LP.Graph.node(project, id)).filter(Boolean) : [];
        return { project: project, node: null, state: null, effective: '', nodes: nodes };
    }

    function alignFallback(host, mode) {
        const p = host.project();
        if (!p) return;
        const nodes = host.nodeIds().map(id => LP.Graph.node(p, id)).filter(Boolean);
        if (nodes.length < 2) return;
        const W = LP.NODE_W;
        const H = n => LP.Graph.nodeHeight(n);
        const minX = Math.min.apply(null, nodes.map(n => n.x));
        const maxR = Math.max.apply(null, nodes.map(n => n.x + W));
        const minY = Math.min.apply(null, nodes.map(n => n.y));
        const maxB = Math.max.apply(null, nodes.map(n => n.y + H(n)));
        let moves = [];
        if (mode === 'distribute-h' || mode === 'distribute-v') {
            const horiz = mode === 'distribute-h';
            const sorted = nodes.slice().sort((a, b) => horiz ? a.x - b.x : a.y - b.y);
            const first = sorted[0], last = sorted[sorted.length - 1];
            const step = ((horiz ? last.x - first.x : last.y - first.y)) / (sorted.length - 1);
            moves = sorted.map((n, i) => horiz ? { id: n.id, x: first.x + step * i, y: n.y } : { id: n.id, x: n.x, y: first.y + step * i });
        } else {
            moves = nodes.map(n => {
                let x = n.x, y = n.y;
                if (mode === 'left') x = minX;
                else if (mode === 'right') x = maxR - W;
                else if (mode === 'center') x = (minX + maxR) / 2 - W / 2;
                else if (mode === 'top') y = minY;
                else if (mode === 'bottom') y = maxB - H(n);
                else if (mode === 'middle') y = (minY + maxB) / 2 - H(n) / 2;
                return { id: n.id, x: x, y: y };
            });
        }
        LP.History.record(host.pid(), 'Alignement');
        LP.Store.moveNodes(host.pid(), moves, { record: false, snap: false });
    }

    function secMultiSummary(host) {
        return {
            key: 'm:summary', title: 'Sélection', icon: 'layers',
            sig: c => JSON.stringify(c.nodes.map(n => [n.id, n.title, n.weight, n.durationMin, n.status, n.type, effectiveOf(c.project, n)])),
            build(c, body) {
                const nodes = c.nodes;
                const totalW = U.sum(nodes, n => n.weight);
                const totalD = U.sum(nodes, n => n.durationMin || 0);
                const doneN = nodes.filter(n => effectiveOf(c.project, n) === 'done').length;
                const tiles = el('div', { class: 'lp-in-stats lp-in-stats-2' });
                tiles.appendChild(statTile('Nœuds sélectionnés', String(nodes.length)));
                tiles.appendChild(statTile('Déjà terminés', doneN + ' / ' + nodes.length, 'is-ok'));
                tiles.appendChild(statTile('Poids total', totalW + ' %', 'is-gold'));
                tiles.appendChild(statTile('Durée totale', U.formatDuration(totalD)));
                body.appendChild(tiles);

                const chips = el('div', { class: 'lp-in-chips' });
                LP.NODE_ORDER.forEach(type => {
                    const k = nodes.filter(n => n.type === type).length;
                    if (k) chips.appendChild(chipEl(k + ' ' + LP.NODE_TYPES[type].short.toLowerCase() + (k > 1 && type !== 'action' ? 's' : k > 1 ? 's' : ''), { color: LP.NODE_TYPES[type].color, icon: LP.NODE_TYPES[type].icon, solid: true }));
                });
                body.appendChild(chips);

                const expanded = !!LIST_EXPANDED['multi'];
                const shown = expanded ? nodes : nodes.slice(0, 8);
                const ul = el('ul', { class: 'lp-in-tlist' });
                shown.forEach(n => { const li = el('li'); li.appendChild(nodeLink(host, c.project, n)); ul.appendChild(li); });
                body.appendChild(ul);
                if (nodes.length > 8) {
                    body.appendChild(btn({
                        label: expanded ? 'Réduire la liste' : 'Afficher les ' + nodes.length + ' nœuds', size: 'sm', kind: 'ghost', icon: expanded ? 'chevron-up' : 'chevron-down', fk: 'multi-more',
                        onClick: () => { LIST_EXPANDED['multi'] = !expanded; host.rebuild('m:summary'); }
                    }));
                }
            }
        };
    }

    function secMultiEdit(host) {
        return {
            key: 'm:edit', title: 'Actions groupées', icon: 'sliders',
            sig: c => JSON.stringify(c.nodes.map(n => [n.id, n.status, n.priority, n.durationMin])),
            build(c, body) {
                const nodes = c.nodes;

                /* Statut */
                let chosen = 'active';
                const statusSel = selectEl(STATUS_CHOICES, chosen, { aria: 'Statut à appliquer', fk: 'm-status', onChange: v => { chosen = v; } });
                const applyStatus = () => {
                    const pid = host.pid();
                    const ids = host.nodeIds().slice();
                    const v = statusSel.value;
                    if (v === 'done') {
                        const refused = [];
                        ids.forEach(id => {
                            const r = LP.Engine && LP.Engine.completeNode ? LP.Engine.completeNode(pid, id, { via: 'workflow' }) : null;
                            if (!LP.Engine) LP.Store.updateNode(pid, id, { status: 'done', doneAt: new Date().toISOString(), doneVia: 'workflow' }, { label: 'Terminer' });
                            if (r && r.ok === false) refused.push(id);
                        });
                        if (refused.length) {
                            LP.ui.toast(refused.length + ' nœud' + (refused.length > 1 ? 's' : '') + ' verrouillé' + (refused.length > 1 ? 's' : '') + ' : prérequis non terminés.', {
                                type: 'warn', duration: 9000,
                                action: { label: 'Terminer quand même', onClick: () => refused.forEach(id => LP.Engine.completeNode(pid, id, { via: 'workflow', force: true })) }
                            });
                        } else LP.ui.toast(ids.length + ' nœuds terminés.', { type: 'success' });
                        return;
                    }
                    ids.forEach(id => {
                        const proj = host.project();
                        const node = proj && LP.Graph.node(proj, id);
                        if (node && effectiveOf(proj, node) === 'done') reopenNode(host, id);
                    });
                    LP.Store.updateNodes(pid, ids.map(id => ({ id: id, patch: { status: v } })), { label: 'Statut groupé' });
                    LP.ui.toast('Statut « ' + (STATUS_CHOICES.find(s => s.value === v) || {}).label + ' » appliqué à ' + ids.length + ' nœuds.', { type: 'success' });
                };
                body.appendChild(field('Statut', el('div', { class: 'lp-in-addrow' }, [statusSel, btn({ label: 'Appliquer', kind: 'primary', size: 'sm', fk: 'm-status-go', onClick: applyStatus })])));

                /* Priorité */
                const common = nodes.length && nodes.every(n => n.priority === nodes[0].priority) ? nodes[0].priority : null;
                const prio = segmented(PRIORITY_ORDER.map(k => ({ value: k, label: LP.PRIORITY_META[k].label })), common, v => {
                    LP.Store.updateNodes(host.pid(), host.nodeIds().map(id => ({ id: id, patch: { priority: v } })), { label: 'Priorité groupée' });
                }, 'mprio', 'lp-in-prio');
                body.appendChild(field('Priorité', prio.el, common ? null : 'Priorités différentes dans la sélection.'));

                /* Durée */
                function shiftDuration(delta) {
                    if (!delta) return;
                    const proj = host.project();
                    if (!proj) return;
                    const patches = host.nodeIds().map(id => {
                        const node = LP.Graph.node(proj, id);
                        return node ? { id: id, patch: { durationMin: Math.max(0, (node.durationMin || 0) + delta) } } : null;
                    }).filter(Boolean);
                    LP.Store.updateNodes(host.pid(), patches, { label: 'Durée groupée' });
                    LP.ui.toast('Durée ' + (delta > 0 ? 'augmentée' : 'réduite') + ' de ' + Math.abs(delta) + ' min sur ' + patches.length + ' nœuds.', { type: 'success' });
                }
                const quick = el('div', { class: 'lp-in-quick' });
                [-30, -15, 15, 30].forEach(dv => quick.appendChild(btn({
                    label: (dv > 0 ? '+' : '−') + Math.abs(dv) + ' min', size: 'sm', kind: 'ghost', cls: 'lp-in-quickbtn', fk: 'm-dur-' + dv, onClick: () => shiftDuration(dv)
                })));
                const custom = textInput({ type: 'number', step: 5, placeholder: 'Ex. −20', aria: 'Décalage personnalisé en minutes', fk: 'm-dur-custom', onEnter: v => { shiftDuration(parseInt(v, 10) || 0); } });
                const customRow = el('div', { class: 'lp-in-addrow' }, [custom, btn({ label: 'Décaler', size: 'sm', kind: 'primary', fk: 'm-dur-go', onClick: () => shiftDuration(parseInt(custom.value, 10) || 0) })]);
                body.appendChild(field('Décaler la durée estimée', [quick, customRow], 'Valeur positive ou négative, en minutes (jamais en dessous de 0).'));

                /* Note */
                const note = textArea({ rows: 3, placeholder: 'Texte ajouté à la fin de la note de chaque nœud…', aria: 'Note à ajouter', fk: 'm-note', maxlength: 1000 });
                body.appendChild(field('Ajouter une note', [note, btn({
                    label: 'Ajouter à chaque nœud', icon: 'edit', size: 'sm', kind: 'primary', fk: 'm-note-go',
                    onClick: () => {
                        const t = note.value.trim();
                        if (!t) { note.focus(); return; }
                        const proj = host.project();
                        const patches = host.nodeIds().map(id => {
                            const node = proj && LP.Graph.node(proj, id);
                            return node ? { id: id, patch: { note: node.note ? node.note + '\n' + t : t } } : null;
                        }).filter(Boolean);
                        LP.Store.updateNodes(host.pid(), patches, { label: 'Note groupée' });
                        note.value = '';
                        LP.ui.toast('Note ajoutée à ' + patches.length + ' nœuds.', { type: 'success' });
                    }
                })]));
            }
        };
    }

    function secMultiLayout(host) {
        return {
            key: 'm:layout', title: 'Alignement', icon: 'layout',
            sig: () => 'static',
            build(c, body) {
                const modes = [
                    { v: 'left', l: 'Gauche', t: 'Aligner les bords gauches' }, { v: 'center', l: 'Centre', t: 'Centrer horizontalement' },
                    { v: 'right', l: 'Droite', t: 'Aligner les bords droits' }, { v: 'top', l: 'Haut', t: 'Aligner les bords hauts' },
                    { v: 'middle', l: 'Milieu', t: 'Centrer verticalement' }, { v: 'bottom', l: 'Bas', t: 'Aligner les bords bas' }
                ];
                const grid = el('div', { class: 'lp-in-align' });
                modes.forEach(m => grid.appendChild(btn({
                    label: m.l, size: 'sm', title: m.t, fk: 'al-' + m.v,
                    onClick: () => { if (host.api.onAlign) host.api.onAlign(m.v); else alignFallback(host, m.v); }
                })));
                body.appendChild(grid);
                if (host.nodeIds().length >= 3) {
                    const dist = el('div', { class: 'lp-in-align lp-in-align-2' });
                    dist.appendChild(btn({ label: 'Répartir en largeur', size: 'sm', title: 'Espacer régulièrement de gauche à droite', fk: 'al-dh', onClick: () => { if (host.api.onAlign) host.api.onAlign('distribute-h'); else alignFallback(host, 'distribute-h'); } }));
                    dist.appendChild(btn({ label: 'Répartir en hauteur', size: 'sm', title: 'Espacer régulièrement de haut en bas', fk: 'al-dv', onClick: () => { if (host.api.onAlign) host.api.onAlign('distribute-v'); else alignFallback(host, 'distribute-v'); } }));
                    body.appendChild(dist);
                }
            }
        };
    }

    function secMultiPlan(host) {
        return {
            key: 'm:plan', title: 'Planification', icon: 'calendar',
            sig: () => 'static',
            build(c, body) {
                body.appendChild(hintBox('Le planificateur en lot réserve des créneaux libres pour les prochaines étapes non planifiées du projet.', 'calendar-plus'));
                body.appendChild(btn({
                    label: 'Planifier en lot', icon: 'calendar-plus', kind: 'primary', cls: 'lp-in-bigbtn', fk: 'm-batch',
                    onClick: () => {
                        if (LP.AgendaView && LP.AgendaView.openBatchPlanner) LP.AgendaView.openBatchPlanner(host.pid());
                        else LP.ui.toast('Le planificateur en lot n’est pas disponible pour le moment.', { type: 'warn' });
                    }
                }));
            }
        };
    }

    function secMultiDanger(host) {
        return {
            key: 'm:danger', title: 'Gestion', icon: 'copy',
            sig: () => 'static',
            build(c, body) {
                const row = el('div', { class: 'lp-in-btnrow' });
                row.appendChild(btn({ label: 'Dupliquer', icon: 'copy', fk: 'm-dup', onClick: () => duplicateNodes(host, host.nodeIds().slice()) }));
                row.appendChild(btn({ label: 'Désélectionner', icon: 'x', kind: 'ghost', fk: 'm-clear', onClick: () => host.select([]) }));
                body.appendChild(row);
                body.appendChild(btn({ label: 'Supprimer la sélection', icon: 'trash', kind: 'danger', cls: 'lp-in-bigbtn', fk: 'm-del', onClick: () => deleteNodes(host, host.nodeIds().slice()) }));
            }
        };
    }

    /* ----------------------------------------------------------------------
       6. MONTAGE DU TIROIR
       ---------------------------------------------------------------------- */
    let sectionUid = 0;

    LP.Inspector = {
        version: '1.0.0',

        mount(container) {
            if (!container) throw new Error('LP.Inspector.mount : conteneur manquant.');
            let projectId = null;
            let nodeIds = [];
            let open = false;
            let mode = 'none';
            let renderKey = '';
            let sections = [];
            let topSig = '';
            let busyCount = 0;
            let pointerDown = false, pointerDownAt = 0, deferred = false;
            let destroyed = false;
            let closeTimer = null, enterTimer = null;
            const offs = [];

            /* --- DOM racine --- */
            const root = el('aside', { class: 'lp-root lp-in-root', role: 'complementary', 'aria-label': 'Inspecteur de nœud', 'aria-hidden': 'true' });
            const scroll = el('div', { class: 'lp-in-scroll lp-scroll' });
            const topbar = el('header', { class: 'lp-in-topbar' });
            const content = el('div', { class: 'lp-in-content' });
            scroll.appendChild(topbar);
            scroll.appendChild(content);
            root.appendChild(scroll);
            container.appendChild(root);

            /* --- Hôte commun aux sections --- */
            const host = {
                api: null,
                pid: () => projectId,
                nodeId: () => nodeIds[0],
                nodeIds: () => nodeIds,
                project: () => LP.Store.get(projectId),
                ctx: () => getCtx(projectId, nodeIds[0]),
                upd(patch, o) {
                    o = o || {};
                    const opts = o.discrete ? { label: o.label || 'Modification' } : { coalesceKey: 'inspector', label: o.label || 'Modification' };
                    return LP.Store.updateNode(projectId, nodeIds[0], patch, opts);
                },
                select(ids) {
                    const list = (ids || []).slice();
                    LP.bus.emit(LP.EV.SELECTION, { projectId: projectId, nodeIds: list, source: 'inspector' });
                    if (list.length === 1 && api.onRequestSelect) {
                        try { api.onRequestSelect(list[0]); } catch (e) { console.error('[LP] Inspector.onRequestSelect', e); }
                    } else api.show(projectId, list);
                },
                focus(id) {
                    if (api.onRequestFocus) {
                        try { api.onRequestFocus(id); } catch (e) { console.error('[LP] Inspector.onRequestFocus', e); }
                    } else if (LP.Shell && LP.Shell.startFocus) LP.Shell.startFocus(id);
                    else LP.ui.toast('Le Mode Focus n’est pas disponible pour le moment.', { type: 'warn' });
                },
                rebuild(key) {
                    const sec = sections.find(s => s.def.key === key);
                    if (!sec || destroyed) return;
                    const ctx = currentCtx();
                    if (!ctx.project || (mode === 'node' && !ctx.node)) return;
                    syncSection(sec, ctx, true);
                },
                reveal(key) {
                    const sec = sections.find(s => s.def.key === key);
                    if (!sec) return;
                    if (isCollapsed(sec)) {
                        SECTION_COLLAPSED[key] = false;
                        applyCollapsedUI(sec);
                        const ctx = currentCtx();
                        if (ctx.project) syncSection(sec, ctx, true);
                    }
                    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    try { sec.wrap.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } catch (e) { sec.wrap.scrollIntoView(); }
                },
                busy(delta) {
                    busyCount = Math.max(0, busyCount + delta);
                    if (busyCount === 0 && deferred) { deferred = false; setTimeout(scheduleRefresh, 30); }
                }
            };

            /* --- Contexte courant selon le mode --- */
            function currentCtx() {
                if (mode === 'node') return getCtx(projectId, nodeIds[0]);
                if (mode === 'multi') return multiCtx(projectId, nodeIds);
                return emptyCtx(projectId);
            }

            function defsFor(m) {
                if (m === 'node') return [secHead(host), secVision(host), secPilot(host), secDimensions(host), secSpec(host), secChecklist(host), secAgenda(host), secLinks(host), secMeta(host)];
                if (m === 'multi') return [secMultiSummary(host), secMultiEdit(host), secMultiLayout(host), secMultiPlan(host), secMultiDanger(host)];
                if (m === 'empty') return [secEmptyVision(host), secEmptyNext(host), secEmptyTypes(host), secEmptyKeys(host)];
                return [];
            }

            /* --- Sections repliables --- */
            function isCollapsed(sec) {
                if (sec.def.bare) return false;
                const v = SECTION_COLLAPSED[sec.def.key];
                return v === undefined ? !!sec.def.collapsed : !!v;
            }

            function applyCollapsedUI(sec) {
                if (sec.def.bare) return;
                const c = isCollapsed(sec);
                sec.wrap.classList.toggle('is-collapsed', c);
                sec.body.hidden = c;
                sec.toggle.setAttribute('aria-expanded', c ? 'false' : 'true');
            }

            function createSection(def) {
                const sec = { def: def, sig: null, built: false, iconName: null };
                const wrap = el('section', { class: 'lp-in-sec' + (def.bare ? ' is-bare' : '') + (def.cls ? ' ' + def.cls : ''), 'data-sec': def.key });
                const body = el('div', { class: 'lp-in-sec-body' });
                if (!def.bare) {
                    sectionUid++;
                    body.id = 'lp-in-sb-' + sectionUid;
                    const h = el('h3', { class: 'lp-in-sec-title' });
                    const toggle = el('button', { type: 'button', class: 'lp-in-sec-toggle', 'aria-expanded': 'true', 'aria-controls': body.id, 'data-fk': 'sec-' + def.key });
                    sec.iconHolder = el('span', { class: 'lp-in-sec-ico' });
                    sec.titleEl = el('span', { class: 'lp-in-sec-label' });
                    sec.badgeEl = el('span', { class: 'lp-in-sec-badge' });
                    sec.badgeEl.hidden = true;
                    toggle.appendChild(sec.iconHolder);
                    toggle.appendChild(sec.titleEl);
                    toggle.appendChild(sec.badgeEl);
                    toggle.appendChild(ico('chevron-down', 15, 'lp-in-chev'));
                    toggle.addEventListener('click', () => {
                        SECTION_COLLAPSED[def.key] = !isCollapsed(sec);
                        applyCollapsedUI(sec);
                        if (!isCollapsed(sec)) {
                            const ctx = currentCtx();
                            if (ctx.project && (mode !== 'node' || ctx.node)) syncSection(sec, ctx, true);
                        }
                    });
                    sec.toggle = toggle;
                    h.appendChild(toggle);
                    wrap.appendChild(h);
                }
                wrap.appendChild(body);
                sec.wrap = wrap;
                sec.body = body;
                return sec;
            }

            function updateSectionHead(sec, ctx) {
                const def = sec.def;
                if (def.bare) return;
                const title = typeof def.title === 'function' ? def.title(ctx) : def.title;
                if (sec.titleEl.textContent !== title) sec.titleEl.textContent = title;
                const iconName = typeof def.icon === 'function' ? def.icon(ctx) : def.icon;
                if (sec.iconName !== iconName) {
                    sec.iconName = iconName;
                    sec.iconHolder.textContent = '';
                    sec.iconHolder.appendChild(ico(iconName || 'info', 15));
                }
                const badge = def.badge ? def.badge(ctx) : null;
                sec.badgeEl.hidden = !badge;
                if (badge && sec.badgeEl.textContent !== badge) sec.badgeEl.textContent = badge;
            }

            /* Synchronise une section : reconstruction seulement si sa signature change
               et si aucun champ de saisie n'y a le focus. */
            function syncSection(sec, ctx, force) {
                const def = sec.def;
                updateSectionHead(sec, ctx);
                const visible = def.visible ? def.visible(ctx) : true;
                sec.wrap.hidden = !visible;
                if (!visible) { sec.sig = null; sec.built = false; return; }
                if (isCollapsed(sec)) return;
                const sig = def.sig(ctx);
                if (!force && sec.built) {
                    if (sig === sec.sig) { if (def.live) def.live(ctx, sec.body); return; }
                    const active = document.activeElement;
                    if (isTextEditing(active) && sec.body.contains(active)) { if (def.live) def.live(ctx, sec.body); return; }
                }
                const snap = captureFocus(sec.body);
                sec.body.textContent = '';
                sec.body._refs = null;
                try { def.build(ctx, sec.body); }
                catch (e) {
                    console.error('[LP] Inspector — section « ' + def.key + ' »', e);
                    sec.body.textContent = '';
                    sec.body.appendChild(el('p', { class: 'lp-in-empty-line', text: 'Cette section n’a pas pu être affichée.' }));
                }
                sec.sig = sig;
                sec.built = true;
                restoreFocus(sec.body, snap);
            }

            /* --- Barre supérieure collante --- */
            function renderTopbar(ctx) {
                let sig, badge, main, sub;
                if (mode === 'node' && ctx.node) {
                    const meta = LP.NODE_TYPES[ctx.node.type];
                    const sm = LP.STATUS_META[ctx.effective] || LP.STATUS_META.pending;
                    sig = 'n|' + ctx.node.type + '|' + ctx.effective;
                    main = meta.label; sub = sm.label;
                    badge = () => typeBadge(ctx.node.type, 17);
                } else if (mode === 'multi') {
                    sig = 'm|' + nodeIds.length;
                    main = nodeIds.length + ' nœuds sélectionnés'; sub = 'Actions groupées';
                    badge = () => { const b = el('span', { class: 'lp-in-typebadge is-neutral' }); b.appendChild(ico('layers', 17)); return b; };
                } else if (mode === 'empty' && ctx.project) {
                    sig = 'e|' + ctx.project.title;
                    main = 'Inspecteur'; sub = 'Aucune sélection · ' + U.truncate(ctx.project.title, 28);
                    badge = () => { const b = el('span', { class: 'lp-in-typebadge is-neutral' }); b.appendChild(ico('sliders', 17)); return b; };
                } else {
                    sig = 'x';
                    main = 'Inspecteur'; sub = 'Aucun projet';
                    badge = () => { const b = el('span', { class: 'lp-in-typebadge is-neutral' }); b.appendChild(ico('sliders', 17)); return b; };
                }
                if (sig === topSig) return;
                topSig = sig;
                topbar.textContent = '';
                topbar.appendChild(badge());
                const t = el('div', { class: 'lp-in-topbar-text' });
                t.appendChild(el('strong', { text: main }));
                const s = el('span');
                if (mode === 'node' && ctx.node) s.appendChild(stateDot(ctx.effective));
                s.appendChild(document.createTextNode(sub));
                t.appendChild(s);
                topbar.appendChild(t);
                topbar.appendChild(btn({
                    icon: 'x', iconOnly: true, kind: 'ghost', cls: 'lp-in-close', title: 'Fermer l’inspecteur', aria: 'Fermer l’inspecteur',
                    onClick: () => { api.hide(); if (api.onClose) { try { api.onClose(); } catch (e) { console.error('[LP] Inspector.onClose', e); } } }
                }));
            }

            /* --- Rendu complet / différentiel --- */
            function renderAll() {
                if (destroyed) return;
                const project = LP.Store.get(projectId);
                if (project) nodeIds = nodeIds.filter(id => LP.Graph.node(project, id));
                const m = !project ? 'none' : nodeIds.length === 0 ? 'empty' : nodeIds.length === 1 ? 'node' : 'multi';
                const key = m + '|' + projectId + '|' + nodeIds.join(',');
                const changed = key !== renderKey;
                mode = m;
                root.setAttribute('data-mode', m);
                const ctx = currentCtx();
                renderTopbar(ctx);
                if (changed) {
                    renderKey = key;
                    content.textContent = '';
                    sections = [];
                    if (m === 'none') {
                        const holder = el('div');
                        holder.innerHTML = LP.ui.emptyState({ icon: 'folder', title: 'Aucun projet sélectionné', text: 'Sélectionnez ou créez un projet de vie pour afficher son inspecteur.' });
                        content.appendChild(holder);
                    } else {
                        defsFor(m).forEach(def => {
                            const sec = createSection(def);
                            sections.push(sec);
                            content.appendChild(sec.wrap);
                            applyCollapsedUI(sec);
                        });
                    }
                    scroll.scrollTop = 0;
                    sections.forEach(sec => syncSection(sec, ctx, true));
                } else {
                    sections.forEach(sec => syncSection(sec, ctx, false));
                }
            }

            function doRefresh() {
                if (destroyed || !open) return;
                if (pointerDown && Date.now() - pointerDownAt > 4000) pointerDown = false;
                if (busyCount > 0 || pointerDown) { deferred = true; return; }
                try { renderAll(); } catch (e) { console.error('[LP] Inspector.refresh', e); }
            }
            const scheduleRefresh = U.raf(doRefresh);

            /* --- Suivi du pointeur : on ne remplace jamais un bouton entre mousedown et click --- */
            root.addEventListener('pointerdown', () => { pointerDown = true; pointerDownAt = Date.now(); }, true);
            const onPointerEnd = () => {
                if (!pointerDown) return;
                pointerDown = false;
                if (deferred && busyCount === 0) { deferred = false; setTimeout(scheduleRefresh, 40); }
            };
            window.addEventListener('pointerup', onPointerEnd, true);
            window.addEventListener('pointercancel', onPointerEnd, true);
            window.addEventListener('blur', onPointerEnd);
            root.addEventListener('focusout', () => { setTimeout(scheduleRefresh, 140); });

            /* --- Abonnements bus --- */
            const onData = payload => {
                if (payload && payload.projectId !== undefined && payload.projectId !== null && projectId !== null && String(payload.projectId) !== String(projectId)) return;
                if (open) scheduleRefresh();
            };
            [LP.EV.NODE_CHANGED, LP.EV.PROGRESS_CHANGED, LP.EV.GRAPH_CHANGED, LP.EV.NODES_REMOVED,
                LP.EV.PROJECT_CHANGED, LP.EV.PROJECTS_CHANGED, LP.EV.AGENDA_SYNCED].forEach(ev => offs.push(LP.bus.on(ev, onData)));

            /* --- Ouverture / fermeture animées (180 ms) --- */
            function openDrawer() {
                if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
                root.classList.remove('is-closing');
                if (open) return;
                open = true;
                root.classList.add('is-open', 'is-entering');
                root.setAttribute('aria-hidden', 'false');
                if (enterTimer) clearTimeout(enterTimer);
                enterTimer = setTimeout(() => { root.classList.remove('is-entering'); enterTimer = null; }, 220);
            }

            /* --- API publique --- */
            const api = {
                onRequestSelect: null,
                onRequestFocus: null,
                onAlign: null,
                onClose: null,
                el: root,

                show(pid, ids) {
                    if (destroyed) return api;
                    projectId = pid === undefined ? null : pid;
                    nodeIds = U.uniq(Array.isArray(ids) ? ids.slice() : (ids ? [ids] : []));
                    openDrawer();
                    renderAll();
                    return api;
                },
                hide() {
                    if (!open || destroyed) return api;
                    open = false;
                    root.classList.add('is-closing');
                    root.setAttribute('aria-hidden', 'true');
                    if (closeTimer) clearTimeout(closeTimer);
                    closeTimer = setTimeout(() => { root.classList.remove('is-open', 'is-closing', 'is-entering'); closeTimer = null; }, 180);
                    return api;
                },
                isOpen() { return open; },
                refresh() {
                    if (destroyed || !open) return api;
                    renderAll();
                    return api;
                },
                getState() { return { projectId: projectId, nodeIds: nodeIds.slice(), open: open, mode: mode }; },
                destroy() {
                    if (destroyed) return;
                    destroyed = true;
                    offs.forEach(off => { try { off(); } catch (e) { /* ignore */ } });
                    window.removeEventListener('pointerup', onPointerEnd, true);
                    window.removeEventListener('pointercancel', onPointerEnd, true);
                    window.removeEventListener('blur', onPointerEnd);
                    if (closeTimer) clearTimeout(closeTimer);
                    if (enterTimer) clearTimeout(enterTimer);
                    scheduleRefresh.cancel();
                    sections = [];
                    if (root.parentNode) root.parentNode.removeChild(root);
                }
            };
            host.api = api;
            return api;
        }
    };
})();
