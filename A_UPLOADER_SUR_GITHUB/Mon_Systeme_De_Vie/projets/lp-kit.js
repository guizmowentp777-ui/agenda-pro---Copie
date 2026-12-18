/* ==========================================================================
   LP KIT — composants d'interface partagés (toast, modale, menus, champs…)
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    const U = LP.util;
    const el = U.el;

    const ui = LP.ui = {};
    const modalStack = [];
    let toastHost = null;
    let tipEl = null;
    let openMenu = null;

    function overlayRoot(cls) {
        const d = document.createElement('div');
        d.className = 'lp-root lp-overlay ' + (cls || '');
        return d;
    }

    /* ---------------------------------------------------------------- TOAST */
    ui.toast = function (message, opts) {
        opts = opts || {};
        if (!toastHost) {
            toastHost = overlayRoot('lp-toast-host');
            toastHost.setAttribute('aria-live', 'polite');
            document.body.appendChild(toastHost);
        }
        const type = opts.type || 'info';
        const icons = { info: 'info', success: 'check-circle', warn: 'alert', error: 'alert' };
        const t = el('div', { class: 'lp-toast lp-toast-' + type, role: 'status' });
        t.innerHTML = '<span class="lp-toast-ico">' + LP.icon(opts.icon || icons[type] || 'info', { size: 16 }) + '</span>' +
            '<span class="lp-toast-msg">' + U.esc(message) + '</span>';
        if (opts.action && opts.action.label) {
            const b = el('button', { class: 'lp-toast-action', type: 'button', text: opts.action.label });
            b.addEventListener('click', () => { try { opts.action.onClick && opts.action.onClick(); } finally { remove(); } });
            t.appendChild(b);
        }
        const x = el('button', { class: 'lp-toast-x', type: 'button', 'aria-label': 'Fermer' });
        x.innerHTML = LP.icon('x', { size: 12 });
        x.addEventListener('click', () => remove());
        t.appendChild(x);
        toastHost.appendChild(t);
        requestAnimationFrame(() => t.classList.add('is-in'));
        let timer = null;
        function remove() {
            clearTimeout(timer);
            t.classList.remove('is-in');
            setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 220);
        }
        const dur = opts.duration === undefined ? (type === 'error' ? 6000 : 3600) : opts.duration;
        if (dur > 0) timer = setTimeout(remove, dur);
        while (toastHost.children.length > 4) toastHost.removeChild(toastHost.firstChild);
        return { close: remove };
    };

    /* ---------------------------------------------------------------- MODALE */
    ui.openModal = function (opts) {
        opts = opts || {};
        const root = overlayRoot('lp-modal-root');
        const back = el('div', { class: 'lp-modal-back' });
        const box = el('div', { class: 'lp-modal ' + (opts.className || ''), role: 'dialog', 'aria-modal': 'true' });
        if (opts.width) box.style.width = typeof opts.width === 'number' ? opts.width + 'px' : opts.width;
        const head = el('div', { class: 'lp-modal-head' });
        const titles = el('div', { class: 'lp-modal-titles' });
        const titleEl = el('h3', { class: 'lp-modal-title', text: opts.title || '' });
        const subEl = el('p', { class: 'lp-modal-sub', text: opts.subtitle || '' });
        titles.appendChild(titleEl);
        if (opts.subtitle) titles.appendChild(subEl);
        if (opts.icon) {
            const ic = el('span', { class: 'lp-modal-ico' });
            ic.innerHTML = LP.icon(opts.icon, { size: 18 });
            head.appendChild(ic);
        }
        head.appendChild(titles);
        if (opts.closable !== false) {
            const x = el('button', { class: 'lp-btn lp-btn-icon lp-btn-ghost', type: 'button', 'aria-label': 'Fermer' });
            x.innerHTML = LP.icon('x', { size: 16 });
            x.addEventListener('click', () => ctx.close('x'));
            head.appendChild(x);
        }
        const bodyEl = el('div', { class: 'lp-modal-body' });
        if (typeof opts.body === 'string') bodyEl.innerHTML = opts.body;
        else if (opts.body) bodyEl.appendChild(opts.body);
        box.appendChild(head);
        box.appendChild(bodyEl);
        let footEl = null;
        const ctx = {
            el: box, bodyEl: bodyEl, root: root, closed: false,
            setTitle(t) { titleEl.textContent = t; },
            setSubtitle(t) { subEl.textContent = t; },
            close(reason) {
                if (ctx.closed) return;
                ctx.closed = true;
                const i = modalStack.indexOf(ctx);
                if (i >= 0) modalStack.splice(i, 1);
                root.classList.remove('is-in');
                setTimeout(() => { if (root.parentNode) root.parentNode.removeChild(root); }, 160);
                if (opts.onClose) { try { opts.onClose(reason || 'close'); } catch (e) { console.error(e); } }
                if (ctx.returnFocus && ctx.returnFocus.focus) { try { ctx.returnFocus.focus(); } catch (e) { /* ignore */ } }
            },
            setFooter(buttons) {
                if (footEl && footEl.parentNode) footEl.parentNode.removeChild(footEl);
                if (!buttons || !buttons.length) { footEl = null; return; }
                footEl = el('div', { class: 'lp-modal-foot' });
                buttons.forEach(b => {
                    if (b.spacer) { footEl.appendChild(el('span', { class: 'lp-grow' })); return; }
                    const btn = el('button', { class: 'lp-btn lp-btn-' + (b.kind || 'ghost'), type: 'button' });
                    btn.innerHTML = (b.icon ? LP.icon(b.icon, { size: 15 }) : '') + '<span>' + U.esc(b.label) + '</span>';
                    if (b.disabled) btn.disabled = true;
                    btn.addEventListener('click', () => {
                        let res;
                        try { res = b.onClick ? b.onClick(ctx, btn) : undefined; } catch (e) { console.error(e); res = false; }
                        Promise.resolve(res).then(r => { if (r !== false && b.closeOnClick !== false) ctx.close(b.reason || 'action'); });
                    });
                    footEl.appendChild(btn);
                });
                box.appendChild(footEl);
            }
        };
        ctx.setFooter(opts.footer);
        back.addEventListener('mousedown', e => { if (e.target === back && opts.dismissOnBackdrop !== false && opts.closable !== false) ctx.close('backdrop'); });
        root.appendChild(back);
        root.appendChild(box);
        document.body.appendChild(root);
        ctx.returnFocus = document.activeElement;
        modalStack.push(ctx);
        requestAnimationFrame(() => {
            root.classList.add('is-in');
            const first = box.querySelector('[autofocus], input:not([type=hidden]), textarea, select');
            if (first && opts.autofocus !== false) { try { first.focus(); if (first.select && first.type === 'text') first.select(); } catch (e) { /* ignore */ } }
        });
        return ctx;
    };
    ui.hasOpenModal = function () { return modalStack.length > 0; };
    ui.closeTopModal = function () { const m = modalStack[modalStack.length - 1]; if (m) { m.close('escape'); return true; } return false; };

    ui.confirm = function (message, opts) {
        opts = opts || {};
        return new Promise(resolve => {
            let answered = false;
            const body = el('div', { class: 'lp-confirm-body' });
            body.innerHTML = '<p>' + U.esc(message).replace(/\n/g, '<br>') + '</p>' + (opts.detail ? '<p class="lp-muted">' + U.esc(opts.detail) + '</p>' : '');
            ui.openModal({
                title: opts.title || 'Confirmer', icon: opts.danger ? 'alert' : 'info', body: body, width: 440, className: 'lp-modal-sm',
                onClose: () => { if (!answered) resolve(false); },
                footer: [
                    { label: opts.cancelLabel || 'Annuler', kind: 'ghost', onClick: () => { answered = true; resolve(false); } },
                    { label: opts.okLabel || 'Confirmer', kind: opts.danger ? 'danger' : 'primary', onClick: () => { answered = true; resolve(true); } }
                ]
            });
        });
    };

    ui.prompt = function (message, opts) {
        opts = opts || {};
        return new Promise(resolve => {
            let answered = false;
            const wrap = el('div', { class: 'lp-prompt-body' });
            wrap.appendChild(el('p', { text: message }));
            const input = opts.multiline
                ? el('textarea', { class: 'lp-input lp-textarea', rows: 4, placeholder: opts.placeholder || '' })
                : el('input', { class: 'lp-input', type: 'text', placeholder: opts.placeholder || '' });
            input.value = opts.value || '';
            const err = el('p', { class: 'lp-field-error' });
            wrap.appendChild(input);
            wrap.appendChild(err);
            function submit(ctx) {
                const v = input.value.trim();
                if (opts.validate) {
                    const msg = opts.validate(v);
                    if (msg) { err.textContent = msg; return false; }
                }
                if (opts.required !== false && !v) { err.textContent = 'Ce champ est obligatoire.'; return false; }
                answered = true; resolve(v);
                return true;
            }
            const m = ui.openModal({
                title: opts.title || 'Saisie', icon: opts.icon || 'edit', body: wrap, width: 460, className: 'lp-modal-sm',
                onClose: () => { if (!answered) resolve(null); },
                footer: [
                    { label: 'Annuler', kind: 'ghost', onClick: () => { answered = true; resolve(null); } },
                    { label: opts.okLabel || 'Valider', kind: 'primary', onClick: ctx => submit(ctx) }
                ]
            });
            input.addEventListener('keydown', e => {
                if (e.key === 'Enter' && !opts.multiline) { e.preventDefault(); if (submit(m)) m.close('enter'); }
            });
        });
    };

    /* ----------------------------------------------------------- MENU CONTEXTUEL */
    ui.closeMenu = function () {
        if (openMenu) { openMenu.close(); }
    };
    ui.contextMenu = function (items, x, y, opts) {
        ui.closeMenu();
        opts = opts || {};
        const root = overlayRoot('lp-menu-root');
        const menu = el('div', { class: 'lp-menu', role: 'menu' });
        items.forEach(it => {
            if (!it) return;
            if (it.separator) { menu.appendChild(el('div', { class: 'lp-menu-sep' })); return; }
            if (it.heading) { menu.appendChild(el('div', { class: 'lp-menu-head', text: it.heading })); return; }
            const b = el('button', { class: 'lp-menu-item' + (it.danger ? ' is-danger' : '') + (it.active ? ' is-active' : ''), type: 'button', role: 'menuitem' });
            b.innerHTML = '<span class="lp-menu-ico">' + (it.icon ? LP.icon(it.icon, { size: 15 }) : '') + '</span>' +
                '<span class="lp-menu-label">' + U.esc(it.label) + '</span>' +
                (it.shortcut ? '<span class="lp-kbd">' + U.esc(it.shortcut) + '</span>' : '') +
                (it.color ? '<span class="lp-menu-dot" style="background:' + it.color + '"></span>' : '');
            if (it.disabled) b.disabled = true;
            b.addEventListener('click', () => { api.close(); try { it.onClick && it.onClick(); } catch (e) { console.error(e); } });
            menu.appendChild(b);
        });
        root.appendChild(menu);
        document.body.appendChild(root);
        const w = menu.offsetWidth, h = menu.offsetHeight;
        let px = x, py = y;
        if (opts.anchor) {
            const r = opts.anchor.getBoundingClientRect();
            px = opts.align === 'right' ? r.right - w : r.left;
            py = r.bottom + 6;
            if (py + h > window.innerHeight - 8) py = Math.max(8, r.top - h - 6);
        }
        px = Math.max(8, Math.min(px, window.innerWidth - w - 8));
        py = Math.max(8, Math.min(py, window.innerHeight - h - 8));
        menu.style.left = px + 'px';
        menu.style.top = py + 'px';
        requestAnimationFrame(() => root.classList.add('is-in'));
        const onDown = e => { if (!menu.contains(e.target)) api.close(); };
        const onKey = e => { if (e.key === 'Escape') { api.close(); e.stopPropagation(); } };
        setTimeout(() => {
            document.addEventListener('mousedown', onDown, true);
            document.addEventListener('keydown', onKey, true);
            window.addEventListener('blur', api.close);
            window.addEventListener('resize', api.close);
        }, 0);
        const api = {
            el: menu,
            close() {
                document.removeEventListener('mousedown', onDown, true);
                document.removeEventListener('keydown', onKey, true);
                window.removeEventListener('blur', api.close);
                window.removeEventListener('resize', api.close);
                if (root.parentNode) root.parentNode.removeChild(root);
                if (openMenu === api) openMenu = null;
            }
        };
        openMenu = api;
        const first = menu.querySelector('.lp-menu-item:not(:disabled)');
        if (first && opts.focus !== false) first.focus();
        menu.addEventListener('keydown', e => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            const btns = Array.from(menu.querySelectorAll('.lp-menu-item:not(:disabled)'));
            const i = btns.indexOf(document.activeElement);
            const n = e.key === 'ArrowDown' ? (i + 1) % btns.length : (i - 1 + btns.length) % btns.length;
            if (btns[n]) btns[n].focus();
            e.preventDefault();
        });
        return api;
    };
    ui.dropdown = function (anchor, items, opts) {
        return ui.contextMenu(items, 0, 0, Object.assign({ anchor: anchor }, opts || {}));
    };

    /* ------------------------------------------------------------------ CHAMPS */
    ui.field = function (o) {
        o = o || {};
        const wrap = el('label', { class: 'lp-field ' + (o.className || '') });
        if (o.label) wrap.appendChild(el('span', { class: 'lp-field-label', text: o.label }));
        let input;
        const type = o.type || 'text';
        if (type === 'textarea') {
            input = el('textarea', { class: 'lp-input lp-textarea', rows: o.rows || 3, placeholder: o.placeholder || '' });
            input.value = o.value || '';
        } else if (type === 'select') {
            input = el('select', { class: 'lp-input lp-select' });
            (o.options || []).forEach(op => {
                const opt = el('option', { value: op.value, text: op.label });
                input.appendChild(opt);
            });
            input.value = o.value !== undefined ? o.value : (o.options && o.options[0] ? o.options[0].value : '');
        } else if (type === 'checkbox') {
            input = el('input', { class: 'lp-check', type: 'checkbox' });
            input.checked = !!o.value;
            wrap.classList.add('lp-field-check');
        } else if (type === 'range') {
            input = el('input', { class: 'lp-range', type: 'range', min: o.min !== undefined ? o.min : 0, max: o.max !== undefined ? o.max : 100, step: o.step || 1 });
            input.value = o.value !== undefined ? o.value : 0;
        } else {
            input = el('input', { class: 'lp-input', type: type, placeholder: o.placeholder || '' });
            if (o.min !== undefined) input.min = o.min;
            if (o.max !== undefined) input.max = o.max;
            if (o.step !== undefined) input.step = o.step;
            input.value = o.value === undefined || o.value === null ? '' : o.value;
        }
        if (o.disabled) input.disabled = true;
        if (o.id) input.id = o.id;
        let readout = null;
        if (type === 'range') {
            const row = el('span', { class: 'lp-range-row' });
            readout = el('span', { class: 'lp-range-val', text: input.value + (o.suffix || '') });
            row.appendChild(input); row.appendChild(readout);
            wrap.appendChild(row);
        } else if (o.suffix) {
            const row = el('span', { class: 'lp-input-row' });
            row.appendChild(input);
            row.appendChild(el('span', { class: 'lp-input-suffix', text: o.suffix }));
            wrap.appendChild(row);
        } else wrap.appendChild(input);
        if (type === 'checkbox' && o.text) wrap.appendChild(el('span', { class: 'lp-field-text', text: o.text }));
        if (o.hint) wrap.appendChild(el('span', { class: 'lp-field-hint', text: o.hint }));
        function read() {
            if (type === 'checkbox') return input.checked;
            if (type === 'number' || type === 'range') { const n = parseFloat(input.value); return isNaN(n) ? 0 : n; }
            return input.value;
        }
        input.addEventListener('input', () => {
            if (readout) readout.textContent = input.value + (o.suffix || '');
            if (o.onInput) o.onInput(read(), input);
        });
        input.addEventListener('change', () => { if (o.onChange) o.onChange(read(), input); });
        return {
            el: wrap, input: input, get: read,
            set(v) { if (type === 'checkbox') input.checked = !!v; else input.value = v === undefined || v === null ? '' : v; if (readout) readout.textContent = input.value + (o.suffix || ''); }
        };
    };

    /* Contrôle segmenté (onglets compacts) */
    ui.segmented = function (options, value, onChange, opts) {
        opts = opts || {};
        const root = el('div', { class: 'lp-seg ' + (opts.className || ''), role: 'tablist' });
        let current = value;
        const btns = {};
        options.forEach(o => {
            const b = el('button', { class: 'lp-seg-btn', type: 'button', role: 'tab', 'data-value': o.value, title: o.title || '' });
            b.innerHTML = (o.icon ? LP.icon(o.icon, { size: 15 }) : '') + (o.label ? '<span>' + U.esc(o.label) + '</span>' : '');
            b.addEventListener('click', () => { if (current !== o.value) { set(o.value); onChange && onChange(o.value); } });
            btns[o.value] = b;
            root.appendChild(b);
        });
        function set(v) {
            current = v;
            Object.keys(btns).forEach(k => { btns[k].classList.toggle('is-active', k === String(v)); btns[k].setAttribute('aria-selected', k === String(v) ? 'true' : 'false'); });
        }
        set(value);
        return { el: root, set: set, get() { return current; } };
    };

    /* --------------------------------------------------- Rendus HTML réutilisables */
    ui.ring = function (pct, o) {
        o = o || {};
        const size = o.size || 56, stroke = o.stroke || 5;
        const r = (size - stroke) / 2, c = 2 * Math.PI * r;
        const v = U.clamp(Number(pct) || 0, 0, 100);
        const color = o.color || '#38bdf8';
        const label = o.label === false ? '' : '<span class="lp-ring-label" style="font-size:' + Math.round(size * (o.fontScale || 0.27)) + 'px">' + Math.round(v) + (o.unit === false ? '' : '<small>%</small>') + '</span>';
        return '<span class="lp-ring" style="width:' + size + 'px;height:' + size + 'px" role="img" aria-label="' + Math.round(v) + ' pour cent">' +
            '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
            '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="' + stroke + '"/>' +
            '<circle class="lp-ring-arc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (c * (1 - v / 100)).toFixed(2) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
            '</svg>' + label + '</span>';
    };
    ui.progressBar = function (pct, o) {
        o = o || {};
        const v = U.clamp(Number(pct) || 0, 0, 100);
        const color = o.color || '#38bdf8';
        return '<span class="lp-bar' + (o.thin ? ' lp-bar-thin' : '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(v) + '"' + (o.label ? ' aria-label="' + U.esc(o.label) + '"' : '') + '>' +
            '<span class="lp-bar-fill" style="width:' + v.toFixed(1) + '%;background:linear-gradient(90deg,' + U.hexToRgba(color, 0.55) + ',' + color + ')"></span></span>';
    };
    ui.chip = function (text, o) {
        o = o || {};
        const color = o.color || '#94a3b8';
        return '<span class="lp-chip' + (o.solid ? ' lp-chip-solid' : '') + '" style="--chip:' + color + '"' + (o.title ? ' title="' + U.esc(o.title) + '"' : '') + '>' +
            (o.icon ? LP.icon(o.icon, { size: o.iconSize || 12 }) : '') + '<span>' + U.esc(text) + '</span></span>';
    };
    ui.statusChip = function (status, o) {
        const m = LP.STATUS_META[status] || LP.STATUS_META.pending;
        return ui.chip(m.label, Object.assign({ color: m.color, icon: m.icon }, o || {}));
    };
    ui.emptyState = function (o) {
        o = o || {};
        return '<div class="lp-empty">' + (o.icon ? '<span class="lp-empty-ico">' + LP.icon(o.icon, { size: 28 }) + '</span>' : '') +
            '<h4>' + U.esc(o.title || '') + '</h4>' + (o.text ? '<p>' + U.esc(o.text) + '</p>' : '') + '</div>';
    };

    /* ------------------------------------------------------------- INFO-BULLES */
    function installTooltips() {
        if (tipEl) return;
        tipEl = overlayRoot('lp-tip');
        tipEl.setAttribute('role', 'tooltip');
        document.body.appendChild(tipEl);
        let timer = null;
        function show(target) {
            const text = target.getAttribute('data-lp-tip');
            if (!text) return;
            tipEl.textContent = text;
            tipEl.classList.add('is-on');
            const r = target.getBoundingClientRect();
            const tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
            let x = r.left + r.width / 2 - tw / 2;
            let y = r.bottom + 8;
            const pos = target.getAttribute('data-lp-tip-pos');
            if (pos === 'top' || y + th > window.innerHeight - 6) y = r.top - th - 8;
            if (pos === 'right') { x = r.right + 8; y = r.top + r.height / 2 - th / 2; }
            x = Math.max(6, Math.min(x, window.innerWidth - tw - 6));
            tipEl.style.left = x + 'px';
            tipEl.style.top = Math.max(6, y) + 'px';
        }
        function hide() { clearTimeout(timer); tipEl.classList.remove('is-on'); }
        document.addEventListener('mouseover', e => {
            const t = e.target.closest && e.target.closest('[data-lp-tip]');
            if (!t) return;
            clearTimeout(timer);
            timer = setTimeout(() => show(t), 380);
        });
        document.addEventListener('mouseout', e => { const t = e.target.closest && e.target.closest('[data-lp-tip]'); if (t) hide(); });
        document.addEventListener('mousedown', hide, true);
        document.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('[data-lp-tip]'); if (t) show(t); });
        document.addEventListener('focusout', hide);
    }

    /* ------------------------------------------------------------ CÉLÉBRATION */
    ui.celebrate = function (level, o) {
        o = o || {};
        const host = overlayRoot('lp-celebrate-root');
        const card = el('div', { class: 'lp-celebrate', role: 'status' });
        const tier = level >= 100 ? 'gold' : level >= 75 ? 'cyan' : level >= 50 ? 'green' : 'blue';
        card.classList.add('lp-celebrate-' + tier);
        card.innerHTML = '<span class="lp-celebrate-glow"></span>' +
            '<span class="lp-celebrate-ico">' + LP.icon(level >= 100 ? 'trophy' : 'sparkles', { size: 26 }) + '</span>' +
            '<div class="lp-celebrate-text"><strong>' + U.esc(o.title || ('Palier ' + level + '% atteint')) + '</strong><span>' + U.esc(o.message || '') + '</span></div>' +
            '<span class="lp-celebrate-pct">' + level + '<small>%</small></span>';
        host.appendChild(card);
        document.body.appendChild(host);
        requestAnimationFrame(() => card.classList.add('is-in'));
        setTimeout(() => { card.classList.remove('is-in'); setTimeout(() => { if (host.parentNode) host.parentNode.removeChild(host); }, 500); }, o.duration || 4200);
    };

    /* Échap : ferme la modale du dessus (priorité absolue) */
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modalStack.length) {
            e.stopPropagation();
            e.preventDefault();
            ui.closeTopModal();
        }
    }, true);

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installTooltips);
    else installTooltips();
})();
