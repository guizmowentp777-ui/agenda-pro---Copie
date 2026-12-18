/* ==========================================================================
   MY REALITY · STOCKAGE PRINCIPAL — CONTACTS, FICHIERS & DOSSIERS, LIENS, RESSOURCES
   - Contacts : fiches, groupes, étiquettes, favoris, vCard / CSV
   - Fichiers : dossiers imbriqués, glisser-déposer, aperçu, déplacement, favoris
   - Liens : favicons, épingles, catégories, favoris HTML
   - Ressources : tableau Kanban (À explorer → Terminé), priorités, étiquettes
   ========================================================================== */
(function () {
    'use strict';

    const V = window.MRVault;
    const { esc, uid, now, fmtBytes, fmtDate, splitTags } = V.util;
    const ic = V.ic;
    const ui = V.ui;
    const st = () => V.state;

    // ======================================================================
    // A. CONTACTS
    // ======================================================================
    const C = V.contacts = {};
    const CU = V.U.contacts = { group: 'all', view: 'cards', sort: 'az', fav: false };
    const DEFAULT_GROUPS = ['Clients', 'Fournisseurs', 'Famille', 'Amis', 'Collègues', 'Autre'];

    const fullName = c => ((c.first || '') + ' ' + (c.last || '')).trim() || c.company || 'Sans nom';
    const groupsOf = () => Array.from(new Set(DEFAULT_GROUPS.concat(st().contacts.map(c => c.group).filter(Boolean))));
    const cleanPhone = p => String(p || '').replace(/[^\d+]/g, '');

    function contactAvatar(c, size) {
        return `<span class="vlt-av" style="background:${V.util.hashColor(fullName(c))};width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px">${esc(V.util.initials(fullName(c)))}</span>`;
    }

    function contactActions(c) {
        const ph = cleanPhone(c.phone);
        return `${c.email ? `<a class="vlt-icon-btn" href="mailto:${esc(c.email)}" onclick="event.stopPropagation()" title="Envoyer un e-mail">${ic('mail', 15)}</a>` : ''}
                ${ph ? `<a class="vlt-icon-btn" href="tel:${esc(ph)}" onclick="event.stopPropagation()" title="Appeler">${ic('phone', 15)}</a>` : ''}
                ${ph ? `<a class="vlt-icon-btn is-wa" href="https://wa.me/${esc(ph.replace(/^\+/, ''))}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" title="WhatsApp">${ic('users', 15)}</a>` : ''}`;
    }

    function filteredContacts() {
        let r = st().contacts.filter(c => {
            if (CU.fav && !c.fav) return false;
            if (CU.group !== 'all' && c.group !== CU.group) return false;
            return true;
        });
        if (CU.sort === 'recent') r.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        else if (CU.sort === 'company') r.sort((a, b) => (a.company || '~').localeCompare(b.company || '~', 'fr', { sensitivity: 'base' }));
        else r.sort((a, b) => fullName(a).localeCompare(fullName(b), 'fr', { sensitivity: 'base' }));
        return r;
    }

    function contactCard(c) {
        return `
        <article class="vlt-contact" onclick="MRVault.contacts.view('${c.id}')">
            <button type="button" class="vlt-contact-fav ${c.fav ? 'is-on' : ''}" onclick="MRVault.contacts.toggleFav(event,'${c.id}')" title="Favori">${ic(c.fav ? 'starfill' : 'star', 15)}</button>
            ${contactAvatar(c, 58)}
            <h4>${esc(fullName(c))}</h4>
            <p>${esc([c.role, c.company].filter(Boolean).join(' · ') || '—')}</p>
            ${c.group ? `<span class="vlt-badge is-soft">${esc(c.group)}</span>` : ''}
            <div class="vlt-contact-lines">
                ${c.email ? `<span>${ic('mail', 13)}${esc(c.email)}</span>` : ''}
                ${c.phone ? `<span>${ic('phone', 13)}${esc(c.phone)}</span>` : ''}
            </div>
            <div class="vlt-contact-actions">${contactActions(c)}</div>
        </article>`;
    }

    function contactRow(c) {
        return `
        <div class="vlt-crow" onclick="MRVault.contacts.view('${c.id}')">
            ${contactAvatar(c, 36)}
            <div class="vlt-crow-main"><strong>${esc(fullName(c))}</strong><span>${esc([c.role, c.company].filter(Boolean).join(' · '))}</span></div>
            <div class="vlt-crow-col">${esc(c.email || '')}</div>
            <div class="vlt-crow-col">${esc(c.phone || '')}</div>
            <div class="vlt-crow-col">${c.group ? `<span class="vlt-badge is-soft">${esc(c.group)}</span>` : ''}</div>
            <div class="vlt-crow-actions">${contactActions(c)}
                <button type="button" class="vlt-icon-btn ${c.fav ? 'is-fav' : ''}" onclick="MRVault.contacts.toggleFav(event,'${c.id}')">${ic(c.fav ? 'starfill' : 'star', 15)}</button></div>
        </div>`;
    }

    V.views.contacts = {
        actions() {
            return `<button type="button" class="vlt-btn" onclick="MRVault.contacts.menu(event)">${ic('more', 15)}<span>Import / Export</span></button>
                    <button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.contacts.openModal()">${ic('plus', 15)}<span>Nouveau contact</span></button>`;
        },
        render() {
            const all = st().contacts;
            const items = filteredContacts();
            const groups = groupsOf().filter(g => all.some(c => c.group === g));
            let body;
            if (!items.length) {
                body = `<div class="vlt-empty">${ic('users', 46)}<strong>${all.length ? 'Aucun contact dans ce filtre' : 'Aucun contact'}</strong><span>Centralisez vos clients, fournisseurs, proches et partenaires.</span><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.contacts.openModal()">${ic('plus', 15)}<span>Ajouter un contact</span></button></div>`;
            } else if (CU.view === 'cards') {
                body = `<div class="vlt-contact-grid">${items.map(contactCard).join('')}</div>`;
            } else {
                let last = '';
                const rows = [];
                items.forEach(c => {
                    const letter = CU.sort === 'az' ? fullName(c).charAt(0).toUpperCase() : '';
                    if (letter && letter !== last) { last = letter; rows.push(`<div class="vlt-letter">${esc(letter)}</div>`); }
                    rows.push(contactRow(c));
                });
                body = `<div class="vlt-card vlt-card-flush vlt-clist">${rows.join('')}</div>`;
            }
            return `
            <div class="vlt-page">
                <div class="vlt-toolbar">
                    <div class="vlt-chiprow">
                        <button type="button" class="vlt-chip ${CU.group === 'all' ? 'is-on' : ''}" onclick="MRVault.contacts.setFilter('group','all')">Tous <i>${all.length}</i></button>
                        ${groups.map(g => `<button type="button" class="vlt-chip ${CU.group === g ? 'is-on' : ''}" onclick="MRVault.contacts.setFilter('group','${V.util.jsq(g)}')">${esc(g)} <i>${all.filter(c => c.group === g).length}</i></button>`).join('')}
                    </div>
                    <div class="vlt-toolbar-spacer"></div>
                    <button type="button" class="vlt-chip ${CU.fav ? 'is-on' : ''}" onclick="MRVault.contacts.setFilter('fav',${!CU.fav})">${ic(CU.fav ? 'starfill' : 'star', 14)}<span>Favoris</span></button>
                    <select class="vlt-select vlt-select-sm" onchange="MRVault.contacts.setFilter('sort',this.value)">
                        <option value="az" ${CU.sort === 'az' ? 'selected' : ''}>Nom (A → Z)</option><option value="company" ${CU.sort === 'company' ? 'selected' : ''}>Entreprise</option><option value="recent" ${CU.sort === 'recent' ? 'selected' : ''}>Récents</option>
                    </select>
                    <div class="vlt-seg vlt-seg-icons">
                        <button type="button" class="${CU.view === 'cards' ? 'is-on' : ''}" onclick="MRVault.contacts.setFilter('view','cards')" title="Cartes">${ic('grid', 15)}</button>
                        <button type="button" class="${CU.view === 'list' ? 'is-on' : ''}" onclick="MRVault.contacts.setFilter('view','list')" title="Liste">${ic('list', 15)}</button>
                    </div>
                </div>
                ${body}
            </div>`;
        }
    };

    C.setFilter = function (k, v) { CU[k] = v; V.commit(false); };
    C.toggleFav = function (ev, id) {
        if (ev) ev.stopPropagation();
        const c = st().contacts.find(x => x.id === id);
        if (c) { c.fav = !c.fav; V.commit(); }
    };

    C.openModal = function (id) {
        const c = id ? st().contacts.find(x => x.id === id) : null;
        const v = k => esc(c && c[k] != null ? c[k] : '');
        ui.modal({
            title: c ? 'Modifier le contact' : 'Nouveau contact', icon: 'user', wide: true,
            body: `
                <input type="hidden" id="vltC_id" value="${c ? c.id : ''}">
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Prénom</label><input id="vltC_first" class="vlt-input" value="${v('first')}" data-autofocus></div>
                    <div class="vlt-field"><label class="vlt-label">Nom</label><input id="vltC_last" class="vlt-input" value="${v('last')}"></div>
                </div>
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Entreprise</label><input id="vltC_company" class="vlt-input" value="${v('company')}"></div>
                    <div class="vlt-field"><label class="vlt-label">Fonction</label><input id="vltC_role" class="vlt-input" value="${v('role')}"></div>
                </div>
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">E-mail</label><input id="vltC_email" type="email" class="vlt-input" value="${v('email')}"></div>
                    <div class="vlt-field"><label class="vlt-label">Téléphone</label><input id="vltC_phone" class="vlt-input" value="${v('phone')}" placeholder="+33 6 …"></div>
                </div>
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Adresse</label><input id="vltC_address" class="vlt-input" value="${v('address')}"></div>
                    <div class="vlt-field"><label class="vlt-label">Site web</label><input id="vltC_website" class="vlt-input" value="${v('website')}"></div>
                </div>
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Groupe</label><input id="vltC_group" class="vlt-input" list="vltGroupList" value="${v('group')}" placeholder="Clients, Famille…"><datalist id="vltGroupList">${groupsOf().map(g => `<option value="${esc(g)}">`).join('')}</datalist></div>
                    <div class="vlt-field"><label class="vlt-label">Anniversaire</label><input id="vltC_birthday" type="date" class="vlt-input" value="${v('birthday')}"></div>
                </div>
                <div class="vlt-field"><label class="vlt-label">Étiquettes</label><input id="vltC_tags" class="vlt-input" value="${esc(c && c.tags ? c.tags.join(', ') : '')}" placeholder="VIP, partenaire…"></div>
                <div class="vlt-field"><label class="vlt-label">Notes</label><textarea id="vltC_notes" class="vlt-textarea" rows="3">${v('notes')}</textarea></div>
                <div id="vltC_err" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.contacts.save()">Enregistrer</button>`
        });
    };
    C.save = function () {
        const id = ui.val('vltC_id');
        const first = ui.val('vltC_first'), last = ui.val('vltC_last'), company = ui.val('vltC_company');
        if (!first && !last && !company) { document.getElementById('vltC_err').textContent = 'Indiquez au moins un nom ou une entreprise.'; return; }
        const data = {
            first, last, company, role: ui.val('vltC_role'), email: ui.val('vltC_email'), phone: ui.val('vltC_phone'),
            address: ui.val('vltC_address'), website: ui.val('vltC_website'), group: ui.val('vltC_group'), birthday: ui.val('vltC_birthday'),
            tags: splitTags(ui.val('vltC_tags')), notes: ui.val('vltC_notes')
        };
        if (id) { const c = st().contacts.find(x => x.id === id); if (c) Object.assign(c, data); }
        else st().contacts.unshift(Object.assign({ id: uid('ctc'), fav: false, createdAt: now() }, data));
        ui.closeModal();
        V.commit();
        ui.toast('Contact enregistré.');
    };
    C.remove = function (id) {
        const c = st().contacts.find(x => x.id === id);
        if (!c) return;
        ui.confirm({
            title: 'Supprimer ce contact ?', danger: true, confirmLabel: 'Supprimer', message: esc(fullName(c)) + ' sera supprimé définitivement.',
            onConfirm: () => { st().contacts = st().contacts.filter(x => x.id !== id); ui.closeModal(); V.commit(); ui.toast('Contact supprimé.', 'info'); }
        });
    };

    C.view = function (id) {
        const c = st().contacts.find(x => x.id === id);
        if (!c) return;
        const ph = cleanPhone(c.phone);
        const row = (icon, label, val, href) => val ? `<div class="vlt-detail-row">${ic(icon, 16)}<div><span>${label}</span>${href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(val)}</a>` : `<strong>${esc(val)}</strong>`}</div></div>` : '';
        ui.modal({
            title: 'Fiche contact', icon: 'user',
            body: `
                <div class="vlt-contact-head">${contactAvatar(c, 72)}<div><h3>${esc(fullName(c))}</h3><p>${esc([c.role, c.company].filter(Boolean).join(' · ') || '—')}</p>${c.group ? `<span class="vlt-badge is-soft">${esc(c.group)}</span>` : ''}</div></div>
                <div class="vlt-detail-grid">
                    ${row('mail', 'E-mail', c.email, c.email ? 'mailto:' + c.email : '')}
                    ${row('phone', 'Téléphone', c.phone, ph ? 'tel:' + ph : '')}
                    ${row('map', 'Adresse', c.address, c.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address) : '')}
                    ${row('globe', 'Site web', c.website, c.website ? V.util.safeUrl(c.website) : '')}
                    ${row('calendar', 'Anniversaire', c.birthday ? fmtDate(c.birthday) : '', '')}
                </div>
                ${(c.tags || []).length ? `<div class="vlt-tagrow">${c.tags.map(t => `<span class="vlt-tag is-on">#${esc(t)}</span>`).join('')}</div>` : ''}
                ${c.notes ? `<div class="vlt-notes-box">${esc(c.notes).replace(/\n/g, '<br>')}</div>` : ''}`,
            footer: `<button type="button" class="vlt-btn vlt-btn-danger" onclick="MRVault.contacts.remove('${c.id}')">${ic('trash', 14)}<span>Supprimer</span></button>
                     <button type="button" class="vlt-btn" onclick="MRVault.contacts.exportOne('${c.id}')">${ic('download', 14)}<span>vCard</span></button>
                     <button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.contacts.openModal('${c.id}')">${ic('edit', 14)}<span>Modifier</span></button>`
        });
    };

    function toVcard(c) {
        const l = [];
        l.push('BEGIN:VCARD', 'VERSION:3.0', 'N:' + (c.last || '') + ';' + (c.first || '') + ';;;', 'FN:' + fullName(c));
        if (c.company) l.push('ORG:' + c.company);
        if (c.role) l.push('TITLE:' + c.role);
        if (c.phone) l.push('TEL;TYPE=CELL:' + c.phone);
        if (c.email) l.push('EMAIL:' + c.email);
        if (c.website) l.push('URL:' + c.website);
        if (c.address) l.push('ADR;TYPE=HOME:;;' + c.address + ';;;;');
        if (c.birthday) l.push('BDAY:' + c.birthday);
        if (c.group) l.push('CATEGORIES:' + c.group);
        if (c.notes) l.push('NOTE:' + String(c.notes).replace(/\n/g, '\\n'));
        l.push('END:VCARD');
        return l.join('\r\n');
    }
    C.exportOne = function (id) {
        const c = st().contacts.find(x => x.id === id);
        if (c) V.util.download(toVcard(c), fullName(c).replace(/\s+/g, '_') + '.vcf', 'text/vcard;charset=utf-8');
    };
    C.exportAll = function (fmt) {
        if (!st().contacts.length) { ui.toast('Aucun contact à exporter.', 'info'); return; }
        if (fmt === 'csv') {
            const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
            const lines = ['Prénom,Nom,Entreprise,Fonction,E-mail,Téléphone,Adresse,Site web,Groupe,Notes'];
            st().contacts.forEach(c => lines.push([c.first, c.last, c.company, c.role, c.email, c.phone, c.address, c.website, c.group, c.notes].map(q).join(',')));
            V.util.download('\uFEFF' + lines.join('\r\n'), 'contacts_my_reality.csv', 'text/csv;charset=utf-8');
        } else {
            V.util.download(st().contacts.map(toVcard).join('\r\n'), 'contacts_my_reality.vcf', 'text/vcard;charset=utf-8');
        }
        ui.toast('Export des contacts téléchargé.');
    };
    C.menu = function (ev) {
        ui.menu(ev, [
            { icon: 'upload', label: 'Importer (.vcf ou .csv)', fn: () => document.getElementById('vltFileContacts').click() },
            { icon: 'download', label: 'Exporter en vCard (.vcf)', fn: () => C.exportAll('vcf') },
            { icon: 'download', label: 'Exporter en CSV (Excel)', fn: () => C.exportAll('csv') }
        ]);
    };
    C.importFile = function (file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const text = String(reader.result || '');
            let added = 0;
            if (/BEGIN:VCARD/i.test(text)) {
                text.split(/BEGIN:VCARD/i).slice(1).forEach(block => {
                    const get = re => { const m = block.match(re); return m ? m[1].trim() : ''; };
                    const n = get(/^N[^:\r\n]*:(.*)$/mi).split(';');
                    const fn = get(/^FN[^:\r\n]*:(.*)$/mi);
                    const c = {
                        id: uid('ctc'), first: n[1] || fn.split(' ')[0] || '', last: n[0] || fn.split(' ').slice(1).join(' ') || '',
                        company: get(/^ORG[^:\r\n]*:(.*)$/mi).replace(/;/g, ' '), role: get(/^TITLE[^:\r\n]*:(.*)$/mi),
                        email: get(/^EMAIL[^:\r\n]*:(.*)$/mi), phone: get(/^TEL[^:\r\n]*:(.*)$/mi), address: get(/^ADR[^:\r\n]*:(.*)$/mi).replace(/;+/g, ' ').trim(),
                        website: get(/^URL[^:\r\n]*:(.*)$/mi), birthday: get(/^BDAY[^:\r\n]*:(.*)$/mi), group: get(/^CATEGORIES[^:\r\n]*:(.*)$/mi).split(',')[0] || '',
                        tags: [], notes: get(/^NOTE[^:\r\n]*:(.*)$/mi).replace(/\\n/g, '\n'), fav: false, createdAt: now()
                    };
                    if (c.first || c.last || c.company) { st().contacts.push(c); added++; }
                });
            } else {
                const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
                const delim = (lines[0] || '').split(';').length > (lines[0] || '').split(',').length ? ';' : ',';
                const split = l => { const out = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === delim) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
                if (lines.length > 1) {
                    const head = split(lines[0]).map(h => h.trim().toLowerCase());
                    const ix = (...names) => head.findIndex(h => names.some(n => h.includes(n)));
                    const iF = ix('prénom', 'prenom', 'first'), iL = ix('nom', 'last', 'surname'), iC = ix('entreprise', 'company', 'société', 'organization'), iR = ix('fonction', 'title', 'poste'), iE = ix('mail'), iP = ix('tél', 'tel', 'phone', 'mobile'), iA = ix('adresse', 'address'), iG = ix('groupe', 'group');
                    lines.slice(1).forEach(l => {
                        const r = split(l);
                        const g = i => (i >= 0 ? (r[i] || '').trim() : '');
                        const c = { id: uid('ctc'), first: g(iF), last: iL === iF ? '' : g(iL), company: g(iC), role: g(iR), email: g(iE), phone: g(iP), address: g(iA), website: '', birthday: '', group: g(iG), tags: [], notes: '', fav: false, createdAt: now() };
                        if (c.first || c.last || c.company) { st().contacts.push(c); added++; }
                    });
                }
            }
            V.commit(false);
            ui.toast(added ? added + ' contact(s) importé(s).' : 'Aucun contact reconnu dans ce fichier.', added ? 'success' : 'error');
        };
        reader.readAsText(file);
    };

    // ======================================================================
    // B. FICHIERS & DOSSIERS (type Drive)
    // ======================================================================
    const D = V.drive = {};
    const DU = V.U.drive = { view: 'grid', sort: 'name', type: 'all', fav: false };
    V.U.folderId = null;
    const FOLDER_COLORS = ['#8ab4f8', '#81c995', '#fdd663', '#f28b82', '#c58af9', '#78d9ec', '#f6a56b', '#9aa0a6'];
    const KIND_META = {
        image: { icon: 'image', label: 'Image', cls: 'is-image' }, video: { icon: 'video', label: 'Vidéo', cls: 'is-video' },
        audio: { icon: 'music', label: 'Audio', cls: 'is-audio' }, pdf: { icon: 'file', label: 'PDF', cls: 'is-pdf' },
        doc: { icon: 'file', label: 'Document', cls: 'is-doc' }, sheet: { icon: 'file', label: 'Tableur', cls: 'is-sheet' },
        slide: { icon: 'file', label: 'Présentation', cls: 'is-slide' }, archive: { icon: 'archive', label: 'Archive', cls: 'is-archive' },
        other: { icon: 'file', label: 'Fichier', cls: 'is-other' }
    };
    const TYPE_FILTERS = [['all', 'Tous'], ['doc', 'Documents'], ['image', 'Images'], ['video', 'Vidéos'], ['audio', 'Audio'], ['pdf', 'PDF'], ['sheet', 'Tableurs'], ['archive', 'Archives'], ['other', 'Autres']];
    let dragItem = null;

    D.fileIcon = function (f, size) {
        const m = KIND_META[f.kind] || KIND_META.other;
        return `<span class="vlt-fi ${m.cls}">${ic(m.icon, size || 18)}</span>`;
    };

    const curFolder = () => V.U.folderId || null;
    function folderPath(id) {
        const path = [];
        let cur = st().folders.find(f => f.id === id);
        let guard = 0;
        while (cur && guard++ < 30) { path.unshift(cur); cur = cur.parentId ? st().folders.find(f => f.id === cur.parentId) : null; }
        return path;
    }
    function descendants(id) {
        const out = [];
        const walk = pid => st().folders.filter(f => f.parentId === pid).forEach(f => { out.push(f.id); walk(f.id); });
        walk(id);
        return out;
    }
    function folderStats(id) {
        const files = st().files.filter(f => f.folderId === id && !f.trashedAt).length;
        const subs = st().folders.filter(f => f.parentId === id && !f.trashedAt).length;
        return files + subs;
    }

    D.pickFiles = function () { const i = document.getElementById('vltFileDrive'); if (i) i.click(); };

    D.uploadFiles = async function (fileList, opts) {
        const files = Array.from(fileList || []);
        if (!files.length) return;
        const folderId = opts && opts.folderId !== undefined ? opts.folderId : (opts && opts.root ? null : curFolder());
        let ok = 0;
        for (let i = 0; i < files.length; i++) {
            const f = files[i];
            ui.progress('Envoi des fichiers…', i, files.length);
            const id = uid('fil');
            try {
                await V.blobs.put('f_' + id, f);
                st().files.push({ id, name: f.name, size: f.size, mime: f.type || '', kind: V.util.fileKind(f), folderId: folderId || null, tags: [], fav: false, addedAt: now() });
                ok++;
            } catch (e) {
                await V.blobs.del('f_' + id);
                ui.toast('Impossible d’enregistrer « ' + f.name + ' » (espace insuffisant ?).', 'error');
            }
        }
        ui.progress('', files.length, files.length);
        if (ok) { V.commit(); ui.toast(ok + ' fichier' + (ok > 1 ? 's' : '') + ' ajouté' + (ok > 1 ? 's' : '') + '.'); }
    };

    D.newFolder = function () {
        const id = ui.cb(() => {
            const name = ui.val('vltFoldName');
            if (!name) { document.getElementById('vltFoldErr').textContent = 'Donnez un nom au dossier.'; return; }
            st().folders.push({ id: uid('fld'), name, parentId: curFolder(), color: ui.val('vltFoldColor') || '#8ab4f8', createdAt: now() });
            ui.closeModal();
            V.commit();
            ui.toast('Dossier créé.');
        });
        ui.modal({
            title: 'Nouveau dossier', icon: 'folder', cls: 'is-small',
            body: `<div class="vlt-field"><label class="vlt-label">Nom du dossier</label><input id="vltFoldName" class="vlt-input" placeholder="Ex : Contrats 2026" data-autofocus onkeydown="if(event.key==='Enter')MRVault.ui.run('${id}')"></div>
                   <div class="vlt-field"><label class="vlt-label">Couleur</label><input type="hidden" id="vltFoldColor" value="#8ab4f8"><div class="vlt-swatches" id="vltFoldSw">${FOLDER_COLORS.map((c, i) => `<button type="button" class="${i === 0 ? 'is-on' : ''}" style="background:${c}" onclick="MRVault.drive.pickColor('${c}')"></button>`).join('')}</div></div>
                   <div id="vltFoldErr" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.run('${id}')">Créer</button>`
        });
    };
    D.pickColor = function (c) {
        document.getElementById('vltFoldColor').value = c;
        document.querySelectorAll('#vltFoldSw button').forEach(b => b.classList.toggle('is-on', b.style.background.replace(/\s/g, '') === hexToRgb(c)));
    };
    function hexToRgb(h) {
        const n = parseInt(h.slice(1), 16);
        return 'rgb(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ')';
    }

    D.open = function (id) { V.go('drive', { folderId: id }); };

    D.rename = function (kind, id) {
        const item = kind === 'folder' ? st().folders.find(x => x.id === id) : st().files.find(x => x.id === id);
        if (!item) return;
        const cb = ui.cb(() => {
            const n = ui.val('vltRenameIn');
            if (!n) return;
            item.name = n;
            ui.closeModal();
            V.commit();
            ui.toast('Renommé.');
        });
        ui.modal({
            title: 'Renommer', icon: 'edit', cls: 'is-small',
            body: `<div class="vlt-field"><input id="vltRenameIn" class="vlt-input" value="${esc(item.name)}" data-autofocus onkeydown="if(event.key==='Enter')MRVault.ui.run('${cb}')"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.run('${cb}')">Renommer</button>`
        });
    };

    D.recolor = function (id) {
        const f = st().folders.find(x => x.id === id);
        if (!f) return;
        const idx = FOLDER_COLORS.indexOf(f.color);
        f.color = FOLDER_COLORS[(idx + 1) % FOLDER_COLORS.length];
        V.commit();
    };

    D.toggleFav = function (ev, id) {
        if (ev) ev.stopPropagation();
        const f = st().files.find(x => x.id === id);
        if (f) { f.fav = !f.fav; V.commit(); }
    };

    D.trashFile = function (id) {
        const f = st().files.find(x => x.id === id);
        if (f) { f.trashedAt = now(); V.commit(); ui.toast('Fichier déplacé dans la corbeille.', 'info'); }
    };
    D.trashFolder = function (id) {
        const f = st().folders.find(x => x.id === id);
        if (!f) return;
        ui.confirm({
            title: 'Supprimer le dossier ?', danger: true, confirmLabel: 'Mettre à la corbeille',
            message: 'Le dossier « ' + esc(f.name) + ' » et tout son contenu seront déplacés dans la corbeille (récupérables 30 jours).',
            onConfirm: () => {
                const ids = [id].concat(descendants(id));
                const t = now();
                st().folders.forEach(x => { if (ids.includes(x.id)) x.trashedAt = t; });
                st().files.forEach(x => { if (ids.includes(x.folderId) && !x.trashedAt) x.trashedAt = t; });
                if (ids.includes(V.U.folderId)) V.U.folderId = null;
                V.commit();
                ui.toast('Dossier déplacé dans la corbeille.', 'info');
            }
        });
    };

    D.download = async function (id) {
        const f = st().files.find(x => x.id === id);
        if (!f) return;
        const b = await V.blobs.get('f_' + id);
        if (!b) { ui.toast('Fichier introuvable.', 'error'); return; }
        V.util.download(b, f.name);
    };

    // Déplacement vers un dossier
    D.openMove = function (id) {
        const f = st().files.find(x => x.id === id);
        if (!f) return;
        const rows = [];
        const walk = (pid, depth) => st().folders.filter(x => x.parentId === pid && !x.trashedAt).sort((a, b) => a.name.localeCompare(b.name, 'fr')).forEach(x => {
            rows.push(`<label class="vlt-move-row" style="padding-left:${12 + depth * 18}px"><input type="radio" name="vltMoveTo" value="${x.id}" ${f.folderId === x.id ? 'checked' : ''}>${ic('folder', 16)}<span>${esc(x.name)}</span></label>`);
            walk(x.id, depth + 1);
        });
        walk(null, 0);
        const cb = ui.cb(() => {
            const r = document.querySelector('input[name="vltMoveTo"]:checked');
            f.folderId = r && r.value !== '__root' ? r.value : null;
            ui.closeModal();
            V.commit();
            ui.toast('Fichier déplacé.');
        });
        ui.modal({
            title: 'Déplacer « ' + f.name + ' »', icon: 'move', cls: 'is-small',
            body: `<div class="vlt-move-list"><label class="vlt-move-row"><input type="radio" name="vltMoveTo" value="__root" ${!f.folderId ? 'checked' : ''}>${ic('home', 16)}<span>Racine (Mes fichiers)</span></label>${rows.join('')}</div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.run('${cb}')">Déplacer ici</button>`
        });
    };

    // Aperçu
    D.preview = async function (id) {
        const f = st().files.find(x => x.id === id);
        if (!f) return;
        const key = 'f_' + id;
        let inner = '';
        if (f.kind === 'image') inner = `<img class="vlt-prev-media" data-bkey="${key}" alt="${esc(f.name)}">`;
        else if (f.kind === 'video') inner = `<video class="vlt-prev-media" data-bkey="${key}" controls></video>`;
        else if (f.kind === 'audio') inner = `<div class="vlt-prev-audio">${ic('music', 54)}<audio data-bkey="${key}" controls></audio></div>`;
        else if (f.kind === 'pdf') inner = `<iframe class="vlt-prev-pdf" id="vltPdfFrame" title="${esc(f.name)}"></iframe>`;
        else if (f.size < 400000 && (f.kind === 'doc' || /text|json|csv|xml|markdown/.test(f.mime))) inner = `<pre class="vlt-prev-text" id="vltPrevText">Chargement…</pre>`;
        else inner = `<div class="vlt-prev-none">${D.fileIcon(f, 40)}<strong>Aperçu indisponible pour ce format</strong><span>Téléchargez le fichier pour l’ouvrir avec l’application adaptée.</span></div>`;
        ui.modal({
            title: f.name, icon: 'file', wide: true, cls: 'is-preview',
            body: `<div class="vlt-prev">${inner}</div><div class="vlt-prev-meta"><span>${(KIND_META[f.kind] || KIND_META.other).label}</span><span>${fmtBytes(f.size)}</span><span>Ajouté le ${fmtDate(f.addedAt)}</span></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.drive.openMove('${id}')">${ic('move', 14)}<span>Déplacer</span></button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.drive.download('${id}')">${ic('download', 14)}<span>Télécharger</span></button>`,
            onOpen: async wrap => {
                V.hydrate(wrap);
                if (f.kind === 'pdf') { const u = await V.blobs.url(key); const fr = document.getElementById('vltPdfFrame'); if (fr && u) fr.src = u; }
                const pt = document.getElementById('vltPrevText');
                if (pt) { const b = await V.blobs.get(key); pt.textContent = b ? await b.text() : '(vide)'; }
            }
        });
    };

    D.fileMenu = function (ev, id) {
        ui.menu(ev, [
            { icon: 'eye', label: 'Aperçu', fn: () => D.preview(id) },
            { icon: 'download', label: 'Télécharger', fn: () => D.download(id) },
            { icon: 'edit', label: 'Renommer', fn: () => D.rename('file', id) },
            { icon: 'move', label: 'Déplacer vers…', fn: () => D.openMove(id) },
            '-',
            { icon: 'trash', label: 'Mettre à la corbeille', danger: true, fn: () => D.trashFile(id) }
        ]);
    };
    D.folderMenu = function (ev, id) {
        ui.menu(ev, [
            { icon: 'folder', label: 'Ouvrir', fn: () => D.open(id) },
            { icon: 'edit', label: 'Renommer', fn: () => D.rename('folder', id) },
            { icon: 'sparkle', label: 'Changer la couleur', fn: () => D.recolor(id) },
            '-',
            { icon: 'trash', label: 'Mettre à la corbeille', danger: true, fn: () => D.trashFolder(id) }
        ]);
    };

    // Glisser-déposer interne
    D.dragStart = function (ev, id) { dragItem = id; try { ev.dataTransfer.setData('text/plain', id); ev.dataTransfer.effectAllowed = 'move'; } catch (e) {} };
    D.dragEnd = function () { dragItem = null; document.querySelectorAll('.vlt-folder.is-over').forEach(n => n.classList.remove('is-over')); };
    D.folderOver = function (ev) { ev.preventDefault(); ev.currentTarget.classList.add('is-over'); };
    D.folderLeave = function (ev) { ev.currentTarget.classList.remove('is-over'); };
    D.folderDrop = function (ev, folderId) {
        ev.preventDefault();
        ev.stopPropagation();
        ev.currentTarget.classList.remove('is-over');
        const dtFiles = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length ? Array.from(ev.dataTransfer.files) : [];
        document.getElementById('vltDrop').classList.remove('is-on');
        if (dtFiles.length) { D.uploadFiles(dtFiles, { folderId }); return; }
        const f = st().files.find(x => x.id === dragItem);
        if (f) { f.folderId = folderId; V.commit(); ui.toast('Fichier déplacé.'); }
        dragItem = null;
    };
    D.crumbDrop = function (ev, folderId) {
        ev.preventDefault();
        ev.currentTarget.classList.remove('is-over');
        const f = st().files.find(x => x.id === dragItem);
        if (f) { f.folderId = folderId; V.commit(); ui.toast('Fichier déplacé.'); }
        dragItem = null;
    };

    function sortFiles(arr) {
        const a = arr.slice();
        if (DU.sort === 'date') a.sort((x, y) => String(y.addedAt).localeCompare(String(x.addedAt)));
        else if (DU.sort === 'size') a.sort((x, y) => (y.size || 0) - (x.size || 0));
        else if (DU.sort === 'type') a.sort((x, y) => x.kind.localeCompare(y.kind) || x.name.localeCompare(y.name, 'fr'));
        else a.sort((x, y) => x.name.localeCompare(y.name, 'fr', { sensitivity: 'base' }));
        return a;
    }

    function fileCard(f) {
        return `
        <article class="vlt-file" draggable="true" ondragstart="MRVault.drive.dragStart(event,'${f.id}')" ondragend="MRVault.drive.dragEnd()" ondblclick="MRVault.drive.preview('${f.id}')" onclick="MRVault.drive.preview('${f.id}')">
            <div class="vlt-file-thumb">${f.kind === 'image' ? `<img data-bkey="f_${f.id}" alt="">` : D.fileIcon(f, 34)}</div>
            <div class="vlt-file-info"><strong title="${esc(f.name)}">${esc(f.name)}</strong><span>${fmtBytes(f.size)} · ${(KIND_META[f.kind] || KIND_META.other).label}</span></div>
            <button type="button" class="vlt-file-fav ${f.fav ? 'is-on' : ''}" onclick="MRVault.drive.toggleFav(event,'${f.id}')">${ic(f.fav ? 'starfill' : 'star', 14)}</button>
            <button type="button" class="vlt-file-more" onclick="MRVault.drive.fileMenu(event,'${f.id}')">${ic('more', 16)}</button>
        </article>`;
    }
    function fileRow(f) {
        return `
        <div class="vlt-frow" draggable="true" ondragstart="MRVault.drive.dragStart(event,'${f.id}')" ondragend="MRVault.drive.dragEnd()" onclick="MRVault.drive.preview('${f.id}')">
            ${D.fileIcon(f, 18)}<strong class="vlt-frow-name">${esc(f.name)}</strong>
            <span class="vlt-frow-col">${(KIND_META[f.kind] || KIND_META.other).label}</span><span class="vlt-frow-col">${fmtBytes(f.size)}</span><span class="vlt-frow-col">${fmtDate(f.addedAt)}</span>
            <span class="vlt-frow-actions">
                <button type="button" class="vlt-icon-btn ${f.fav ? 'is-fav' : ''}" onclick="MRVault.drive.toggleFav(event,'${f.id}')">${ic(f.fav ? 'starfill' : 'star', 15)}</button>
                <button type="button" class="vlt-icon-btn" onclick="event.stopPropagation();MRVault.drive.download('${f.id}')" title="Télécharger">${ic('download', 15)}</button>
                <button type="button" class="vlt-icon-btn" onclick="MRVault.drive.fileMenu(event,'${f.id}')">${ic('more', 15)}</button>
            </span>
        </div>`;
    }

    V.views.drive = {
        title() {
            const path = folderPath(curFolder());
            return `<h1 class="vlt-crumb">${ic('folder', 20)}
                <button type="button" class="vlt-crumb-btn" ondragover="event.preventDefault();this.classList.add('is-over')" ondragleave="this.classList.remove('is-over')" ondrop="MRVault.drive.crumbDrop(event,null)" onclick="MRVault.go('drive',{folderId:null})">Mes fichiers</button>
                ${path.map(p => `${ic('chevr', 15)}<button type="button" class="vlt-crumb-btn" ondragover="event.preventDefault();this.classList.add('is-over')" ondragleave="this.classList.remove('is-over')" ondrop="MRVault.drive.crumbDrop(event,'${p.id}')" onclick="MRVault.go('drive',{folderId:'${p.id}'})">${esc(p.name)}</button>`).join('')}</h1>`;
        },
        actions() {
            return `<button type="button" class="vlt-btn" onclick="MRVault.drive.newFolder()">${ic('folder', 15)}<span>Nouveau dossier</span></button>
                    <button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.drive.pickFiles()">${ic('upload', 15)}<span>Importer</span></button>`;
        },
        render() {
            const fid = curFolder();
            if (fid && !st().folders.some(f => f.id === fid && !f.trashedAt)) V.U.folderId = null;
            const here = curFolder();
            const folders = st().folders.filter(f => (f.parentId || null) === here && !f.trashedAt).sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
            let files = st().files.filter(f => (f.folderId || null) === here && !f.trashedAt);
            if (DU.type !== 'all') files = files.filter(f => f.kind === DU.type);
            if (DU.fav) files = files.filter(f => f.fav);
            files = sortFiles(files);
            const totalHere = st().files.filter(f => (f.folderId || null) === here && !f.trashedAt).length;
            const foldersHtml = folders.length ? `
                <div class="vlt-section-head"><h3>Dossiers <span class="vlt-count-pill">${folders.length}</span></h3></div>
                <div class="vlt-folder-grid">${folders.map(f => `
                    <article class="vlt-folder" style="--fc:${f.color || '#8ab4f8'}" ondragover="MRVault.drive.folderOver(event)" ondragleave="MRVault.drive.folderLeave(event)" ondrop="MRVault.drive.folderDrop(event,'${f.id}')" onclick="MRVault.drive.open('${f.id}')">
                        <span class="vlt-folder-ic">${ic('folder', 26)}</span>
                        <div class="vlt-folder-info"><strong>${esc(f.name)}</strong><span>${folderStats(f.id)} élément${folderStats(f.id) > 1 ? 's' : ''}</span></div>
                        <button type="button" class="vlt-file-more" onclick="MRVault.drive.folderMenu(event,'${f.id}')">${ic('more', 16)}</button>
                    </article>`).join('')}</div>` : '';
            const filesHtml = files.length ? `
                <div class="vlt-section-head"><h3>Fichiers <span class="vlt-count-pill">${files.length}</span></h3></div>
                ${DU.view === 'grid' ? `<div class="vlt-file-grid">${files.map(fileCard).join('')}</div>` :
                    `<div class="vlt-card vlt-card-flush"><div class="vlt-frow is-head"><span></span><strong class="vlt-frow-name">Nom</strong><span class="vlt-frow-col">Type</span><span class="vlt-frow-col">Taille</span><span class="vlt-frow-col">Ajouté</span><span class="vlt-frow-actions"></span></div>${files.map(fileRow).join('')}</div>`}` : '';
            const empty = !folders.length && !files.length ? `
                <div class="vlt-empty vlt-empty-drop" onclick="MRVault.drive.pickFiles()">${ic('upload', 46)}<strong>${totalHere ? 'Aucun fichier pour ce filtre' : 'Ce dossier est vide'}</strong><span>Glissez-déposez des fichiers ici ou créez un sous-dossier pour vous organiser.</span><div class="vlt-empty-btns"><button type="button" class="vlt-btn vlt-btn-primary">${ic('upload', 15)}<span>Importer des fichiers</span></button></div></div>` : '';
            return `
            <div class="vlt-page">
                <div class="vlt-toolbar">
                    <div class="vlt-chiprow">${TYPE_FILTERS.map(t => `<button type="button" class="vlt-chip ${DU.type === t[0] ? 'is-on' : ''}" onclick="MRVault.drive.setFilter('type','${t[0]}')">${t[1]}</button>`).join('')}</div>
                    <div class="vlt-toolbar-spacer"></div>
                    <button type="button" class="vlt-chip ${DU.fav ? 'is-on' : ''}" onclick="MRVault.drive.setFilter('fav',${!DU.fav})">${ic(DU.fav ? 'starfill' : 'star', 14)}<span>Favoris</span></button>
                    <select class="vlt-select vlt-select-sm" onchange="MRVault.drive.setFilter('sort',this.value)">
                        <option value="name" ${DU.sort === 'name' ? 'selected' : ''}>Nom</option><option value="date" ${DU.sort === 'date' ? 'selected' : ''}>Date d’ajout</option><option value="size" ${DU.sort === 'size' ? 'selected' : ''}>Taille</option><option value="type" ${DU.sort === 'type' ? 'selected' : ''}>Type</option>
                    </select>
                    <div class="vlt-seg vlt-seg-icons">
                        <button type="button" class="${DU.view === 'grid' ? 'is-on' : ''}" onclick="MRVault.drive.setFilter('view','grid')">${ic('grid', 15)}</button>
                        <button type="button" class="${DU.view === 'list' ? 'is-on' : ''}" onclick="MRVault.drive.setFilter('view','list')">${ic('list', 15)}</button>
                    </div>
                </div>
                ${foldersHtml}${filesHtml}${empty}
            </div>`;
        }
    };
    D.setFilter = function (k, v) { DU[k] = v; V.commit(true); };

    // ======================================================================
    // C. LIENS
    // ======================================================================
    const L = V.links = {};
    const LU = V.U.links = { cat: 'all', sort: 'pinned', group: true, pinned: false };

    L.favicon = function (l, size) {
        const host = V.util.hostname(l.url);
        const letter = (l.title || host || '?').trim().charAt(0).toUpperCase();
        const s = size || 28;
        return `<span class="vlt-favwrap" style="width:${s}px;height:${s}px"><img class="vlt-fav" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><span class="vlt-fav-fb" style="background:${V.util.hashColor(host)};display:none;font-size:${Math.round(s * 0.45)}px">${esc(letter)}</span></span>`;
    };
    L.track = function (id) { const l = st().links.find(x => x.id === id); if (l) { l.clicks = (l.clicks || 0) + 1; V.save(); } };
    L.togglePin = function (ev, id) { if (ev) ev.stopPropagation(); const l = st().links.find(x => x.id === id); if (l) { l.pinned = !l.pinned; V.commit(); } };
    L.copy = async function (ev, id) { if (ev) ev.stopPropagation(); const l = st().links.find(x => x.id === id); if (l) { await V.util.copy(V.util.safeUrl(l.url)); ui.toast('Lien copié.'); } };
    L.remove = function (ev, id) {
        if (ev) ev.stopPropagation();
        const l = st().links.find(x => x.id === id);
        if (!l) return;
        ui.confirm({ title: 'Supprimer ce lien ?', danger: true, confirmLabel: 'Supprimer', message: '« ' + esc(l.title) + ' » sera supprimé.', onConfirm: () => { st().links = st().links.filter(x => x.id !== id); V.commit(); ui.toast('Lien supprimé.', 'info'); } });
    };
    L.setFilter = function (k, v) { LU[k] = v; V.commit(true); };
    L.quickAdd = function () {
        const inp = document.getElementById('vltQuickLink');
        const url = inp ? inp.value.trim() : '';
        if (!url) return;
        const clean = V.util.safeUrl(url);
        st().links.unshift({ id: uid('lnk'), title: V.util.hostname(clean).replace(/\.[a-z]+$/i, '').replace(/^./, c => c.toUpperCase()), url: clean, category: LU.cat !== 'all' ? LU.cat : 'Général', tags: [], notes: '', pinned: false, clicks: 0, createdAt: now() });
        V.commit(true);
        ui.toast('Lien ajouté. Cliquez sur ✎ pour le personnaliser.');
        const i2 = document.getElementById('vltQuickLink');
        if (i2) i2.focus();
    };
    const linkCats = () => Array.from(new Set(st().links.map(l => l.category || 'Général')));

    L.openModal = function (id) {
        const l = id ? st().links.find(x => x.id === id) : null;
        const v = k => esc(l && l[k] != null ? l[k] : '');
        ui.modal({
            title: l ? 'Modifier le lien' : 'Nouveau lien', icon: 'link',
            body: `
                <input type="hidden" id="vltL_id" value="${l ? l.id : ''}">
                <div class="vlt-field"><label class="vlt-label">Adresse (URL) *</label><input id="vltL_url" class="vlt-input" value="${v('url')}" placeholder="https://…" data-autofocus></div>
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Titre</label><input id="vltL_title" class="vlt-input" value="${v('title')}" placeholder="Nom affiché"></div>
                    <div class="vlt-field"><label class="vlt-label">Catégorie</label><input id="vltL_cat" class="vlt-input" list="vltLinkCats" value="${esc(l ? l.category : (LU.cat !== 'all' ? LU.cat : 'Général'))}"><datalist id="vltLinkCats">${linkCats().map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
                </div>
                <div class="vlt-field"><label class="vlt-label">Étiquettes</label><input id="vltL_tags" class="vlt-input" value="${esc(l && l.tags ? l.tags.join(', ') : '')}" placeholder="outil, inspiration…"></div>
                <div class="vlt-field"><label class="vlt-label">Notes</label><textarea id="vltL_notes" class="vlt-textarea" rows="3">${v('notes')}</textarea></div>
                <label class="vlt-check"><input type="checkbox" id="vltL_pin" ${l && l.pinned ? 'checked' : ''}><span>Épingler ce lien en haut</span></label>
                <div id="vltL_err" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.links.save()">Enregistrer</button>`
        });
    };
    L.save = function () {
        const id = ui.val('vltL_id');
        const url = ui.val('vltL_url');
        if (!url) { document.getElementById('vltL_err').textContent = 'Saisissez une adresse.'; return; }
        const clean = V.util.safeUrl(url);
        const data = {
            url: clean, title: ui.val('vltL_title') || V.util.hostname(clean), category: ui.val('vltL_cat') || 'Général',
            tags: splitTags(ui.val('vltL_tags')), notes: ui.val('vltL_notes'), pinned: !!document.getElementById('vltL_pin').checked
        };
        if (id) { const l = st().links.find(x => x.id === id); if (l) Object.assign(l, data); }
        else st().links.unshift(Object.assign({ id: uid('lnk'), clicks: 0, createdAt: now() }, data));
        ui.closeModal();
        V.commit();
        ui.toast('Lien enregistré.');
    };

    L.exportHtml = function () {
        if (!st().links.length) { ui.toast('Aucun lien à exporter.', 'info'); return; }
        const cats = linkCats();
        let html = '<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>Favoris My Reality</TITLE>\n<H1>Favoris My Reality</H1>\n<DL><p>\n';
        cats.forEach(c => {
            html += '  <DT><H3>' + esc(c) + '</H3>\n  <DL><p>\n';
            st().links.filter(l => (l.category || 'Général') === c).forEach(l => { html += '    <DT><A HREF="' + esc(V.util.safeUrl(l.url)) + '">' + esc(l.title) + '</A>\n'; });
            html += '  </DL><p>\n';
        });
        html += '</DL><p>\n';
        V.util.download(html, 'favoris_my_reality.html', 'text/html;charset=utf-8');
        ui.toast('Favoris exportés (compatible navigateurs).');
    };
    L.importHtml = function () {
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = '.html,.htm';
        inp.onchange = () => {
            const f = inp.files[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => {
                const doc = new DOMParser().parseFromString(String(r.result || ''), 'text/html');
                let n = 0;
                doc.querySelectorAll('a[href]').forEach(a => {
                    const href = a.getAttribute('href');
                    if (!/^https?:/i.test(href)) return;
                    let cat = 'Importés';
                    const dl = a.closest('dl');
                    const h3 = dl && dl.previousElementSibling && dl.previousElementSibling.querySelector ? dl.previousElementSibling.querySelector('h3') || (dl.parentElement && dl.parentElement.querySelector('h3')) : null;
                    if (h3 && h3.textContent.trim()) cat = h3.textContent.trim();
                    if (st().links.some(l => l.url === href)) return;
                    st().links.push({ id: uid('lnk'), title: (a.textContent || V.util.hostname(href)).trim(), url: href, category: cat, tags: [], notes: '', pinned: false, clicks: 0, createdAt: now() });
                    n++;
                });
                V.commit(false);
                ui.toast(n ? n + ' lien(s) importé(s).' : 'Aucun nouveau lien trouvé.', n ? 'success' : 'info');
            };
            r.readAsText(f);
        };
        inp.click();
    };
    L.menu = function (ev) {
        ui.menu(ev, [
            { icon: 'upload', label: 'Importer des favoris (.html)', fn: () => L.importHtml() },
            { icon: 'download', label: 'Exporter les favoris (.html)', fn: () => L.exportHtml() }
        ]);
    };

    function linkCard(l) {
        return `
        <article class="vlt-link ${l.pinned ? 'is-pinned' : ''}" onclick="MRVault.links.open('${l.id}')">
            ${L.favicon(l, 40)}
            <div class="vlt-link-main"><strong>${esc(l.title)}</strong><span>${esc(V.util.hostname(l.url))}</span>${l.notes ? `<p>${esc(l.notes.slice(0, 80))}</p>` : ''}
                ${(l.tags || []).length ? `<div class="vlt-link-tags">${l.tags.slice(0, 3).map(t => `<span class="vlt-tag">#${esc(t)}</span>`).join('')}</div>` : ''}</div>
            <div class="vlt-link-actions">
                <button type="button" class="vlt-icon-btn ${l.pinned ? 'is-fav' : ''}" onclick="MRVault.links.togglePin(event,'${l.id}')" title="Épingler">${ic(l.pinned ? 'starfill' : 'star', 15)}</button>
                <button type="button" class="vlt-icon-btn" onclick="MRVault.links.copy(event,'${l.id}')" title="Copier">${ic('copy', 15)}</button>
                <button type="button" class="vlt-icon-btn" onclick="event.stopPropagation();MRVault.links.openModal('${l.id}')" title="Modifier">${ic('edit', 15)}</button>
                <button type="button" class="vlt-icon-btn is-danger" onclick="MRVault.links.remove(event,'${l.id}')" title="Supprimer">${ic('trash', 15)}</button>
            </div>
            ${l.clicks ? `<span class="vlt-link-clicks">${l.clicks} ouverture${l.clicks > 1 ? 's' : ''}</span>` : ''}
        </article>`;
    }
    L.open = function (id) { const l = st().links.find(x => x.id === id); if (!l) return; L.track(id); window.open(V.util.safeUrl(l.url), '_blank', 'noopener,noreferrer'); };

    V.views.links = {
        actions() {
            return `<button type="button" class="vlt-btn" onclick="MRVault.links.menu(event)">${ic('more', 15)}<span>Import / Export</span></button>
                    <button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.links.openModal()">${ic('plus', 15)}<span>Nouveau lien</span></button>`;
        },
        render() {
            const all = st().links;
            let items = all.filter(l => (LU.cat === 'all' || (l.category || 'Général') === LU.cat) && (!LU.pinned || l.pinned));
            if (LU.sort === 'recent') items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
            else if (LU.sort === 'used') items.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
            else if (LU.sort === 'az') items.sort((a, b) => a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' }));
            else items.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' }));
            const cats = linkCats();
            let body = '';
            if (!items.length) {
                body = `<div class="vlt-empty">${ic('link', 46)}<strong>Aucun lien</strong><span>Collez une adresse ci-dessus pour créer votre bibliothèque de liens.</span></div>`;
            } else if (LU.group && LU.cat === 'all') {
                body = cats.filter(c => items.some(l => (l.category || 'Général') === c)).map(c => `
                    <div class="vlt-section-head"><h3>${esc(c)} <span class="vlt-count-pill">${items.filter(l => (l.category || 'Général') === c).length}</span></h3></div>
                    <div class="vlt-link-grid">${items.filter(l => (l.category || 'Général') === c).map(linkCard).join('')}</div>`).join('');
            } else body = `<div class="vlt-link-grid">${items.map(linkCard).join('')}</div>`;
            return `
            <div class="vlt-page">
                <div class="vlt-quickadd">${ic('link', 18)}<input id="vltQuickLink" placeholder="Collez une adresse web puis appuyez sur Entrée pour l’ajouter…" onkeydown="if(event.key==='Enter')MRVault.links.quickAdd()"><button type="button" class="vlt-btn vlt-btn-primary vlt-btn-sm" onclick="MRVault.links.quickAdd()">Ajouter</button></div>
                <div class="vlt-toolbar">
                    <div class="vlt-chiprow">
                        <button type="button" class="vlt-chip ${LU.cat === 'all' ? 'is-on' : ''}" onclick="MRVault.links.setFilter('cat','all')">Tous <i>${all.length}</i></button>
                        ${cats.map(c => `<button type="button" class="vlt-chip ${LU.cat === c ? 'is-on' : ''}" onclick="MRVault.links.setFilter('cat','${V.util.jsq(c)}')">${esc(c)} <i>${all.filter(l => (l.category || 'Général') === c).length}</i></button>`).join('')}
                    </div>
                    <div class="vlt-toolbar-spacer"></div>
                    <button type="button" class="vlt-chip ${LU.pinned ? 'is-on' : ''}" onclick="MRVault.links.setFilter('pinned',${!LU.pinned})">${ic('star', 14)}<span>Épinglés</span></button>
                    <button type="button" class="vlt-chip ${LU.group ? 'is-on' : ''}" onclick="MRVault.links.setFilter('group',${!LU.group})">${ic('folder', 14)}<span>Par catégorie</span></button>
                    <select class="vlt-select vlt-select-sm" onchange="MRVault.links.setFilter('sort',this.value)">
                        <option value="pinned" ${LU.sort === 'pinned' ? 'selected' : ''}>Épinglés d’abord</option><option value="az" ${LU.sort === 'az' ? 'selected' : ''}>A → Z</option><option value="recent" ${LU.sort === 'recent' ? 'selected' : ''}>Récents</option><option value="used" ${LU.sort === 'used' ? 'selected' : ''}>Plus utilisés</option>
                    </select>
                </div>
                ${body}
            </div>`;
        }
    };

    // ======================================================================
    // D. RESSOURCES (TABLEAU KANBAN)
    // ======================================================================
    const R = V.res = {};
    const RU = V.U.res = { view: 'board', type: 'all' };
    const R_TYPES = [['Article', 'note'], ['Vidéo', 'video'], ['Livre', 'bookmark'], ['Podcast', 'music'], ['Cours', 'sparkle'], ['Outil', 'wand'], ['Template', 'file'], ['Document', 'file'], ['Autre', 'bookmark']];
    const R_STATUS = [['À explorer', '#8ab4f8'], ['En cours', '#fdd663'], ['Terminé', '#81c995'], ['Archivé', '#9aa0a6']];
    let dragRes = null;
    const typeIcon = t => (R_TYPES.find(x => x[0] === t) || R_TYPES[8])[1];

    R.setFilter = function (k, v) { RU[k] = v; V.commit(true); };
    R.cycleStars = function (ev, id) {
        if (ev) ev.stopPropagation();
        const r = st().resources.find(x => x.id === id);
        if (r) { r.priority = ((Number(r.priority) || 0) % 3) + 1; V.commit(); }
    };
    R.setStatus = function (id, status) {
        const r = st().resources.find(x => x.id === id);
        if (r) { r.status = status; V.commit(); }
    };
    R.remove = function (ev, id) {
        if (ev) ev.stopPropagation();
        const r = st().resources.find(x => x.id === id);
        if (!r) return;
        ui.confirm({ title: 'Supprimer cette ressource ?', danger: true, confirmLabel: 'Supprimer', message: '« ' + esc(r.title) + ' » sera supprimée.', onConfirm: () => { st().resources = st().resources.filter(x => x.id !== id); V.commit(); ui.toast('Ressource supprimée.', 'info'); } });
    };
    R.dragStart = function (ev, id) { dragRes = id; try { ev.dataTransfer.setData('text/plain', id); } catch (e) {} };
    R.over = function (ev) { ev.preventDefault(); ev.currentTarget.classList.add('is-over'); };
    R.leave = function (ev) { ev.currentTarget.classList.remove('is-over'); };
    R.drop = function (ev, status) { ev.preventDefault(); ev.currentTarget.classList.remove('is-over'); if (dragRes) R.setStatus(dragRes, status); dragRes = null; };

    R.openModal = function (id) {
        const r = id ? st().resources.find(x => x.id === id) : null;
        const v = k => esc(r && r[k] != null ? r[k] : '');
        ui.modal({
            title: r ? 'Modifier la ressource' : 'Nouvelle ressource', icon: 'bookmark',
            body: `
                <input type="hidden" id="vltR_id" value="${r ? r.id : ''}">
                <div class="vlt-field"><label class="vlt-label">Titre *</label><input id="vltR_title" class="vlt-input" value="${v('title')}" placeholder="Ex : Guide SEO 2026" data-autofocus></div>
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Type</label><select id="vltR_type" class="vlt-select">${R_TYPES.map(t => `<option ${((r && r.type) || 'Article') === t[0] ? 'selected' : ''}>${t[0]}</option>`).join('')}</select></div>
                    <div class="vlt-field"><label class="vlt-label">Statut</label><select id="vltR_status" class="vlt-select">${R_STATUS.map(s => `<option ${((r && r.status) || 'À explorer') === s[0] ? 'selected' : ''}>${s[0]}</option>`).join('')}</select></div>
                </div>
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Lien (optionnel)</label><input id="vltR_url" class="vlt-input" value="${v('url')}" placeholder="https://…"></div>
                    <div class="vlt-field"><label class="vlt-label">Priorité</label><select id="vltR_prio" class="vlt-select"><option value="1" ${(r && r.priority) == 1 ? 'selected' : ''}>★ Basse</option><option value="2" ${!r || (r && r.priority == 2) ? 'selected' : ''}>★★ Normale</option><option value="3" ${(r && r.priority) == 3 ? 'selected' : ''}>★★★ Haute</option></select></div>
                </div>
                <div class="vlt-field"><label class="vlt-label">Étiquettes</label><input id="vltR_tags" class="vlt-input" value="${esc(r && r.tags ? r.tags.join(', ') : '')}"></div>
                <div class="vlt-field"><label class="vlt-label">Notes</label><textarea id="vltR_notes" class="vlt-textarea" rows="3">${v('notes')}</textarea></div>
                <div id="vltR_err" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.res.save()">Enregistrer</button>`
        });
    };
    R.save = function () {
        const id = ui.val('vltR_id');
        const title = ui.val('vltR_title');
        if (!title) { document.getElementById('vltR_err').textContent = 'Le titre est obligatoire.'; return; }
        const url = ui.val('vltR_url');
        const data = { title, type: ui.val('vltR_type'), status: ui.val('vltR_status'), url: url ? V.util.safeUrl(url) : '', priority: Number(ui.val('vltR_prio')) || 2, tags: splitTags(ui.val('vltR_tags')), notes: ui.val('vltR_notes') };
        if (id) { const r = st().resources.find(x => x.id === id); if (r) Object.assign(r, data); }
        else st().resources.unshift(Object.assign({ id: uid('res'), createdAt: now() }, data));
        ui.closeModal();
        V.commit();
        ui.toast('Ressource enregistrée.');
    };

    function resCard(r) {
        return `
        <article class="vlt-res" draggable="true" ondragstart="MRVault.res.dragStart(event,'${r.id}')" onclick="MRVault.res.openModal('${r.id}')">
            <div class="vlt-res-top"><span class="vlt-res-type">${ic(typeIcon(r.type), 13)}${esc(r.type)}</span>
                <button type="button" class="vlt-stars" onclick="MRVault.res.cycleStars(event,'${r.id}')" title="Priorité">${'★'.repeat(Number(r.priority) || 1)}<i>${'★'.repeat(3 - (Number(r.priority) || 1))}</i></button></div>
            <strong>${esc(r.title)}</strong>
            ${r.notes ? `<p>${esc(r.notes.slice(0, 90))}</p>` : ''}
            ${(r.tags || []).length ? `<div class="vlt-link-tags">${r.tags.slice(0, 3).map(t => `<span class="vlt-tag">#${esc(t)}</span>`).join('')}</div>` : ''}
            <div class="vlt-res-foot">
                ${r.url ? `<a class="vlt-btn vlt-btn-xs" href="${esc(V.util.safeUrl(r.url))}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${ic('link', 12)}<span>Ouvrir</span></a>` : '<span></span>'}
                <button type="button" class="vlt-icon-btn is-danger" onclick="MRVault.res.remove(event,'${r.id}')">${ic('trash', 14)}</button>
            </div>
        </article>`;
    }

    V.views.resources = {
        actions() { return `<button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.res.openModal()">${ic('plus', 15)}<span>Nouvelle ressource</span></button>`; },
        render() {
            const all = st().resources;
            const items = all.filter(r => RU.type === 'all' || r.type === RU.type);
            const types = Array.from(new Set(all.map(r => r.type)));
            let body;
            if (!all.length) body = `<div class="vlt-empty">${ic('bookmark', 46)}<strong>Aucune ressource</strong><span>Rangez articles, livres, vidéos, outils et templates à explorer.</span><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.res.openModal()">${ic('plus', 15)}<span>Ajouter une ressource</span></button></div>`;
            else if (RU.view === 'board') {
                body = `<div class="vlt-board">${R_STATUS.map(s => {
                    const col = items.filter(r => (r.status || 'À explorer') === s[0]).sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0));
                    return `<section class="vlt-col" style="--cc:${s[1]}" ondragover="MRVault.res.over(event)" ondragleave="MRVault.res.leave(event)" ondrop="MRVault.res.drop(event,'${s[0]}')">
                        <div class="vlt-col-head"><span class="vlt-col-dot"></span><strong>${s[0]}</strong><em>${col.length}</em></div>
                        <div class="vlt-col-body">${col.map(resCard).join('') || '<div class="vlt-col-empty">Déposez une carte ici</div>'}</div>
                    </section>`;
                }).join('')}</div>`;
            } else {
                body = `<div class="vlt-card vlt-card-flush">${items.map(r => `
                    <div class="vlt-rrow" onclick="MRVault.res.openModal('${r.id}')">
                        <span class="vlt-fi is-doc">${ic(typeIcon(r.type), 16)}</span>
                        <div class="vlt-rrow-main"><strong>${esc(r.title)}</strong><span>${esc(r.type)}${r.notes ? ' · ' + esc(r.notes.slice(0, 70)) : ''}</span></div>
                        <select class="vlt-select vlt-select-sm" onclick="event.stopPropagation()" onchange="MRVault.res.setStatus('${r.id}',this.value)">${R_STATUS.map(s => `<option ${r.status === s[0] ? 'selected' : ''}>${s[0]}</option>`).join('')}</select>
                        <button type="button" class="vlt-stars" onclick="MRVault.res.cycleStars(event,'${r.id}')">${'★'.repeat(Number(r.priority) || 1)}<i>${'★'.repeat(3 - (Number(r.priority) || 1))}</i></button>
                        ${r.url ? `<a class="vlt-icon-btn" href="${esc(V.util.safeUrl(r.url))}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${ic('link', 15)}</a>` : '<span class="vlt-icon-btn"></span>'}
                        <button type="button" class="vlt-icon-btn is-danger" onclick="MRVault.res.remove(event,'${r.id}')">${ic('trash', 15)}</button>
                    </div>`).join('') || '<div class="vlt-empty vlt-empty-sm"><strong>Aucune ressource pour ce filtre</strong></div>'}</div>`;
            }
            return `
            <div class="vlt-page">
                <div class="vlt-toolbar">
                    <div class="vlt-chiprow">
                        <button type="button" class="vlt-chip ${RU.type === 'all' ? 'is-on' : ''}" onclick="MRVault.res.setFilter('type','all')">Tous <i>${all.length}</i></button>
                        ${types.map(t => `<button type="button" class="vlt-chip ${RU.type === t ? 'is-on' : ''}" onclick="MRVault.res.setFilter('type','${V.util.jsq(t)}')">${ic(typeIcon(t), 13)}<span>${esc(t)}</span></button>`).join('')}
                    </div>
                    <div class="vlt-toolbar-spacer"></div>
                    <div class="vlt-seg vlt-seg-icons">
                        <button type="button" class="${RU.view === 'board' ? 'is-on' : ''}" onclick="MRVault.res.setFilter('view','board')" title="Tableau">${ic('kanban', 15)}</button>
                        <button type="button" class="${RU.view === 'list' ? 'is-on' : ''}" onclick="MRVault.res.setFilter('view','list')" title="Liste">${ic('list', 15)}</button>
                    </div>
                </div>
                ${body}
            </div>`;
        }
    };
})();
