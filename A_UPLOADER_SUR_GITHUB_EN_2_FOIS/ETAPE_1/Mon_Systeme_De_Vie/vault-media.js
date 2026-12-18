/* ==========================================================================
   MY REALITY · STOCKAGE PRINCIPAL — PHOTOTHÈQUE, ALBUMS & VISIONNEUSE
   Import photos/vidéos (IndexedDB) · miniatures · albums personnalisés
   (icône, couleur, couverture, verrouillage par mot de passe) · filtres, tri,
   sélection multiple · visionneuse plein écran avec diaporama et infos
   ========================================================================== */
(function () {
    'use strict';

    const V = window.MRVault;
    const { esc, uid, now, fmtBytes, fmtDate, fmtDuration, monthLabel, splitTags } = V.util;
    const ic = V.ic;
    const ui = V.ui;
    const M = V.media = {};

    const SMART = [
        { id: 'smart_fav', name: 'Favoris', icon: '⭐', color: '#fdd663' },
        { id: 'smart_video', name: 'Vidéos', icon: '🎬', color: '#f28b82' },
        { id: 'smart_recent', name: '30 derniers jours', icon: '🕒', color: '#78d9ec' },
        { id: 'smart_none', name: 'Sans album', icon: '📂', color: '#9aa0a6' }
    ];
    const EMOJIS = ['🖼️', '✈️', '🌴', '🏔️', '🏙️', '🎉', '👨‍👩‍👧', '🐶', '🍽️', '🚗', '🏠', '💼', '🎨', '📸', '🎬', '🎵', '⚽', '💪', '🌸', '🌅', '✨', '❤️', '🎓', '🛍️'];
    const COLORS = ['#8ab4f8', '#81c995', '#fdd663', '#f28b82', '#c58af9', '#78d9ec', '#f6a56b', '#e8a0c8', '#a8c7fa', '#9aa0a6'];

    const F = V.U.media = { type: 'all', album: 'all', fav: false, tag: '', sort: 'newest', group: true };
    const SEL = V.U.sel = { on: false, ids: new Set() };
    V.U.albumId = null;
    V.U.albumSort = 'recent';
    M._list = [];

    const st = () => V.state;
    const smartOf = id => SMART.find(s => s.id === id);

    // ----------------------------------------------------------------------
    // Accès aux données
    // ----------------------------------------------------------------------
    M.isHidden = function (m) {
        return (m.albumIds || []).some(id => {
            const a = st().albums.find(x => x.id === id);
            return a && a.locked && !V.session.unlocked.has(a.id);
        });
    };

    function liveMedia() { return st().media.filter(m => !m.trashedAt); }
    function visibleMedia() { return liveMedia().filter(m => !M.isHidden(m)); }

    function albumItemsRaw(id) {
        const live = liveMedia();
        if (id === 'smart_fav') return live.filter(m => m.fav && !M.isHidden(m));
        if (id === 'smart_video') return live.filter(m => m.kind === 'video' && !M.isHidden(m));
        if (id === 'smart_recent') { const lim = Date.now() - 30 * 86400000; return live.filter(m => new Date(m.addedAt).getTime() >= lim && !M.isHidden(m)); }
        if (id === 'smart_none') return live.filter(m => !(m.albumIds || []).length);
        return live.filter(m => (m.albumIds || []).includes(id));
    }
    M.albumCount = function (id) { return albumItemsRaw(id).length; };

    function sortItems(arr, sort) {
        const a = arr.slice();
        const t = m => String(m.takenAt || m.addedAt || '');
        if (sort === 'oldest') a.sort((x, y) => t(x).localeCompare(t(y)));
        else if (sort === 'name') a.sort((x, y) => x.name.localeCompare(y.name, 'fr', { sensitivity: 'base' }));
        else if (sort === 'size') a.sort((x, y) => (y.size || 0) - (x.size || 0));
        else if (sort === 'added') a.sort((x, y) => String(y.addedAt).localeCompare(String(x.addedAt)));
        else a.sort((x, y) => t(y).localeCompare(t(x)));
        return a;
    }

    function filterItems(base) {
        let r = base;
        if (F.type !== 'all') r = r.filter(m => m.kind === F.type);
        if (F.fav) r = r.filter(m => m.fav);
        if (F.tag) r = r.filter(m => (m.tags || []).includes(F.tag));
        return sortItems(r, F.sort);
    }

    function topTags(items) {
        const c = {};
        items.forEach(m => (m.tags || []).forEach(t => { c[t] = (c[t] || 0) + 1; }));
        return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 14).map(t => ({ t, n: c[t] }));
    }

    // ----------------------------------------------------------------------
    // Rendu des vignettes
    // ----------------------------------------------------------------------
    function thumbHtml(m, cls) {
        if (m.ext) {
            if (m.kind === 'video') return `<video class="${cls}" src="${esc(m.url)}#t=0.5" preload="metadata" muted playsinline></video>`;
            return `<img class="${cls}" src="${esc(m.url)}" loading="lazy" alt="${esc(m.name)}">`;
        }
        if (m.noThumb) {
            if (m.kind === 'image') return `<img class="${cls}" data-bkey="m_${m.id}" alt="${esc(m.name)}">`;
            return `<div class="${cls} vlt-thumb-ph">${ic('video', 28)}</div>`;
        }
        return `<img class="${cls}" data-bkey="th_${m.id}" alt="${esc(m.name)}">`;
    }

    function tileHtml(m) {
        const s = SEL.ids.has(m.id);
        return `
        <div class="vlt-tile ${s ? 'is-sel' : ''} ${SEL.on ? 'is-selmode' : ''}" data-id="${m.id}" onclick="MRVault.media.tileClick(event,'${m.id}')">
            <div class="vlt-tile-media">${thumbHtml(m, 'vlt-tile-img')}</div>
            ${m.kind === 'video' ? `<span class="vlt-tile-play">${ic('play', 14)}</span>${m.duration ? `<span class="vlt-tile-dur">${fmtDuration(m.duration)}</span>` : ''}` : ''}
            <button type="button" class="vlt-tile-check" onclick="MRVault.media.toggleSel(event,'${m.id}')" title="Sélectionner">${ic('check', 13)}</button>
            <button type="button" class="vlt-tile-fav ${m.fav ? 'is-on' : ''}" onclick="MRVault.media.toggleFav(event,'${m.id}')" title="Favori">${ic(m.fav ? 'starfill' : 'star', 15)}</button>
            <div class="vlt-tile-cap"><span>${esc(m.name)}</span></div>
        </div>`;
    }

    M.tileMini = function (m) {
        return `<button type="button" class="vlt-mini-tile" onclick="MRVault.media.openLightbox('${m.id}')" title="${esc(m.name)}">
            ${thumbHtml(m, 'vlt-tile-img')}${m.kind === 'video' ? `<span class="vlt-tile-play">${ic('play', 12)}</span>` : ''}</button>`;
    };

    function gridHtml(items, allowGroup) {
        M._list = items.map(m => m.id);
        if (!items.length) return '';
        const size = st().prefs.gridSize || 210;
        const grouped = allowGroup && F.group && (F.sort === 'newest' || F.sort === 'oldest');
        if (!grouped) {
            return `<div class="vlt-grid" data-media-grid style="--vlt-tile:${size}px">${items.map(tileHtml).join('')}</div>`;
        }
        const groups = [];
        items.forEach(m => {
            const label = monthLabel(m.takenAt || m.addedAt);
            let g = groups[groups.length - 1];
            if (!g || g.label !== label) { g = { label, items: [] }; groups.push(g); }
            g.items.push(m);
        });
        return groups.map(g => `
            <div class="vlt-group-head"><h4>${esc(g.label)}</h4><span>${g.items.length} élément${g.items.length > 1 ? 's' : ''}</span></div>
            <div class="vlt-grid" data-media-grid style="--vlt-tile:${size}px">${g.items.map(tileHtml).join('')}</div>`).join('');
    }

    function emptyMedia(msg) {
        return `<div class="vlt-empty vlt-empty-drop" onclick="MRVault.media.pickFiles()">
            ${ic('upload', 46)}<strong>${msg || 'Aucun média ici pour l’instant'}</strong>
            <span>Glissez-déposez vos photos et vidéos, ou cliquez pour les importer depuis votre appareil.</span>
            <button type="button" class="vlt-btn vlt-btn-primary">${ic('upload', 16)}<span>Importer des photos / vidéos</span></button>
        </div>`;
    }

    // ----------------------------------------------------------------------
    // Barre d'outils filtres
    // ----------------------------------------------------------------------
    function sortSelect() {
        const opts = [['newest', 'Plus récents'], ['oldest', 'Plus anciens'], ['added', 'Derniers ajoutés'], ['name', 'Nom (A → Z)'], ['size', 'Taille décroissante']];
        return `<select class="vlt-select vlt-select-sm" onchange="MRVault.media.setFilter('sort',this.value)">${opts.map(o => `<option value="${o[0]}" ${F.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>`;
    }

    function toolbarHtml(opts) {
        const base = opts.base;
        const tags = topTags(base);
        const albumSel = opts.withAlbumFilter ? `
            <select class="vlt-select vlt-select-sm" onchange="MRVault.media.setFilter('album',this.value)">
                <option value="all">Tous les albums</option>
                ${SMART.map(s => `<option value="${s.id}" ${F.album === s.id ? 'selected' : ''}>${s.icon} ${esc(s.name)}</option>`).join('')}
                ${st().albums.filter(a => !a.locked || V.session.unlocked.has(a.id)).map(a => `<option value="${a.id}" ${F.album === a.id ? 'selected' : ''}>${esc(a.icon || '🖼️')} ${esc(a.name)}</option>`).join('')}
            </select>` : '';
        return `
        <div class="vlt-toolbar">
            <div class="vlt-seg">
                <button type="button" class="${F.type === 'all' ? 'is-on' : ''}" onclick="MRVault.media.setFilter('type','all')">Tout</button>
                <button type="button" class="${F.type === 'image' ? 'is-on' : ''}" onclick="MRVault.media.setFilter('type','image')">${ic('image', 14)}<span>Photos</span></button>
                <button type="button" class="${F.type === 'video' ? 'is-on' : ''}" onclick="MRVault.media.setFilter('type','video')">${ic('video', 14)}<span>Vidéos</span></button>
            </div>
            ${albumSel}
            ${sortSelect()}
            <button type="button" class="vlt-chip ${F.fav ? 'is-on' : ''}" onclick="MRVault.media.setFilter('fav',${!F.fav})">${ic(F.fav ? 'starfill' : 'star', 14)}<span>Favoris</span></button>
            <button type="button" class="vlt-chip ${F.group ? 'is-on' : ''}" onclick="MRVault.media.setFilter('group',${!F.group})" title="Regrouper par mois">${ic('calendar', 14)}<span>Par mois</span></button>
            <div class="vlt-toolbar-spacer"></div>
            <label class="vlt-zoom" title="Taille des vignettes">${ic('grid', 14)}<input type="range" min="120" max="340" step="10" value="${st().prefs.gridSize || 210}" oninput="MRVault.media.setSize(this.value)" onchange="MRVault.media.saveSize()"></label>
            <button type="button" class="vlt-chip ${SEL.on ? 'is-on' : ''}" onclick="MRVault.media.toggleSelMode()">${ic('check', 14)}<span>Sélectionner</span></button>
        </div>
        ${tags.length ? `<div class="vlt-tagrow">${ic('tag', 14)}<button type="button" class="vlt-tag ${!F.tag ? 'is-on' : ''}" onclick="MRVault.media.setFilter('tag','')">Tous</button>${tags.map(t => `<button type="button" class="vlt-tag ${F.tag === t.t ? 'is-on' : ''}" onclick="MRVault.media.setFilter('tag','${V.util.jsq(t.t)}')">#${esc(t.t)} <i>${t.n}</i></button>`).join('')}</div>` : ''}
        <div id="vltBulk">${bulkHtml()}</div>`;
    }

    function bulkHtml() {
        const n = SEL.ids.size;
        if (!n) return '';
        const inAlbum = V.U.view === 'albums' && V.U.albumId && !smartOf(V.U.albumId);
        return `<div class="vlt-bulk">
            <span class="vlt-bulk-count"><b>${n}</b> sélectionné${n > 1 ? 's' : ''}</span>
            <button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.bulkSelectAll()">Tout sélectionner</button>
            <button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.bulkAlbum()">${ic('album', 14)}<span>Ajouter à un album</span></button>
            <button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.bulkFav()">${ic('star', 14)}<span>Favori</span></button>
            <button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.bulkTags()">${ic('tag', 14)}<span>Étiquettes</span></button>
            ${inAlbum ? `<button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.bulkRemoveFromAlbum()">${ic('x', 14)}<span>Retirer de l’album</span></button>` : ''}
            ${inAlbum && n === 1 ? `<button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.bulkCover()">${ic('image', 14)}<span>Définir comme couverture</span></button>` : ''}
            <button type="button" class="vlt-btn vlt-btn-sm vlt-btn-danger" onclick="MRVault.media.bulkTrash()">${ic('trash', 14)}<span>Corbeille</span></button>
            <button type="button" class="vlt-btn vlt-btn-sm vlt-btn-ghost" onclick="MRVault.media.clearSel()">Annuler</button>
        </div>`;
    }

    function updateBulk() {
        const b = document.getElementById('vltBulk');
        if (b) b.innerHTML = bulkHtml();
    }

    // ----------------------------------------------------------------------
    // Interactions grille
    // ----------------------------------------------------------------------
    M.resetSelection = function () { SEL.on = false; SEL.ids.clear(); };
    M.clearSel = function () { SEL.ids.clear(); SEL.on = false; V.commit(); };
    M.toggleSelMode = function () { SEL.on = !SEL.on; if (!SEL.on) SEL.ids.clear(); V.commit(); };
    M.setFilter = function (k, v) { F[k] = v; V.commit(false); };
    M.setSize = function (v) {
        st().prefs.gridSize = Number(v);
        document.querySelectorAll('[data-media-grid]').forEach(g => g.style.setProperty('--vlt-tile', v + 'px'));
    };
    M.saveSize = function () { V.save(); };

    M.toggleSel = function (ev, id) {
        if (ev) { ev.stopPropagation(); ev.preventDefault(); }
        if (SEL.ids.has(id)) SEL.ids.delete(id); else SEL.ids.add(id);
        if (SEL.ids.size && !SEL.on) { SEL.on = true; document.querySelectorAll('.vlt-tile').forEach(t => t.classList.add('is-selmode')); }
        const tile = document.querySelector('.vlt-tile[data-id="' + id + '"]');
        if (tile) tile.classList.toggle('is-sel', SEL.ids.has(id));
        updateBulk();
    };
    M.tileClick = function (ev, id) {
        if (SEL.on || ev.shiftKey || ev.ctrlKey || ev.metaKey) { M.toggleSel(ev, id); return; }
        M.openLightbox(id, M._list);
    };
    M.toggleFav = function (ev, id) {
        if (ev) { ev.stopPropagation(); ev.preventDefault(); }
        const m = st().media.find(x => x.id === id);
        if (!m) return;
        m.fav = !m.fav;
        V.save();
        const btn = ev && ev.currentTarget;
        if (btn && btn.classList.contains('vlt-tile-fav')) {
            btn.classList.toggle('is-on', m.fav);
            btn.innerHTML = ic(m.fav ? 'starfill' : 'star', 15);
        } else V.commit();
    };

    function selectedItems() { return st().media.filter(m => SEL.ids.has(m.id)); }

    M.bulkSelectAll = function () { M._list.forEach(id => SEL.ids.add(id)); SEL.on = true; V.commit(); };
    M.bulkFav = function () {
        const items = selectedItems();
        const allFav = items.every(m => m.fav);
        items.forEach(m => { m.fav = !allFav; });
        ui.toast(allFav ? 'Retiré des favoris.' : 'Ajouté aux favoris.');
        V.commit();
    };
    M.bulkTrash = function () {
        const items = selectedItems();
        items.forEach(m => { m.trashedAt = now(); });
        SEL.ids.clear();
        SEL.on = false;
        ui.toast(items.length + ' élément(s) déplacé(s) dans la corbeille.', 'info');
        V.commit();
    };
    M.bulkRemoveFromAlbum = function () {
        const aid = V.U.albumId;
        selectedItems().forEach(m => { m.albumIds = (m.albumIds || []).filter(x => x !== aid); });
        SEL.ids.clear();
        V.commit();
        ui.toast('Retiré de l’album.', 'info');
    };
    M.bulkCover = function () {
        const aid = V.U.albumId;
        const a = st().albums.find(x => x.id === aid);
        const first = selectedItems()[0];
        if (a && first) { a.coverId = first.id; SEL.ids.clear(); V.commit(); ui.toast('Couverture de l’album mise à jour.'); }
    };

    M.bulkTags = function () {
        const id = ui.cb(() => {
            const tags = splitTags(ui.val('vltBulkTags'));
            if (!tags.length) { ui.closeModal(); return; }
            selectedItems().forEach(m => { m.tags = Array.from(new Set((m.tags || []).concat(tags))); });
            ui.closeModal();
            V.commit();
            ui.toast('Étiquettes ajoutées.');
        });
        ui.modal({
            title: 'Ajouter des étiquettes', icon: 'tag', cls: 'is-small',
            body: `<p class="vlt-modal-text">Appliquées aux ${SEL.ids.size} éléments sélectionnés.</p>
                   <div class="vlt-field"><label class="vlt-label">Étiquettes (séparées par des virgules)</label>
                   <input id="vltBulkTags" class="vlt-input" placeholder="vacances, famille, 2026" data-autofocus onkeydown="if(event.key==='Enter')MRVault.ui.run('${id}')"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.run('${id}')">Appliquer</button>`
        });
    };

    // Ajout à des albums (modale multi-albums)
    M.bulkAlbum = function () { M.openAddToAlbum(Array.from(SEL.ids)); };
    M.openAddToAlbum = function (ids) {
        const single = ids.length === 1 ? st().media.find(m => m.id === ids[0]) : null;
        const cur = single ? (single.albumIds || []) : [];
        const apply = ui.cb(() => {
            const chosen = Array.from(document.querySelectorAll('.vlt-albchk:checked')).map(c => c.value);
            const newName = ui.val('vltQuickAlbum');
            if (newName) {
                const a = { id: uid('alb'), name: newName, desc: '', icon: '🖼️', color: COLORS[Math.floor(Math.random() * COLORS.length)], coverId: '', locked: false, createdAt: now() };
                st().albums.unshift(a);
                chosen.push(a.id);
            }
            ids.forEach(mid => {
                const m = st().media.find(x => x.id === mid);
                if (!m) return;
                if (single) m.albumIds = chosen.slice();
                else m.albumIds = Array.from(new Set((m.albumIds || []).concat(chosen)));
            });
            ui.closeModal();
            SEL.ids.clear();
            V.commit();
            ui.toast('Albums mis à jour.');
        });
        ui.modal({
            title: 'Ajouter à un album', icon: 'album', cls: 'is-small',
            body: `
                <div class="vlt-albchk-list">
                    ${st().albums.map(a => {
                        const disabled = a.locked && !V.session.unlocked.has(a.id);
                        return `<label class="vlt-albchk-row ${disabled ? 'is-disabled' : ''}">
                            <input type="checkbox" class="vlt-albchk" value="${a.id}" ${cur.includes(a.id) ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
                            <span class="vlt-emoji">${esc(a.icon || '🖼️')}</span><span class="vlt-albchk-name">${esc(a.name)}</span>
                            ${a.locked ? ic('lock', 13) : ''}<em>${M.albumCount(a.id)}</em></label>`;
                    }).join('') || '<div class="vlt-muted">Aucun album pour le moment.</div>'}
                </div>
                <div class="vlt-field"><label class="vlt-label">Ou créer un nouvel album</label><input id="vltQuickAlbum" class="vlt-input" placeholder="Nom du nouvel album"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.run('${apply}')">Enregistrer</button>`
        });
    };

    // ----------------------------------------------------------------------
    // Import de fichiers
    // ----------------------------------------------------------------------
    M.pickFiles = function () { const i = document.getElementById('vltFileMedia'); if (i) i.click(); };

    function drawThumb(src, w, h) {
        const max = 360;
        const r = Math.min(1, max / Math.max(w, h, 1));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * r));
        c.height = Math.max(1, Math.round(h * r));
        c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
        return new Promise(res => c.toBlob(b => res(b), 'image/jpeg', 0.8));
    }
    function probeImage(file) {
        return new Promise(resolve => {
            const u = URL.createObjectURL(file);
            const img = new Image();
            img.onload = async () => {
                let thumb = null;
                try { thumb = await drawThumb(img, img.naturalWidth, img.naturalHeight); } catch (e) {}
                URL.revokeObjectURL(u);
                resolve({ w: img.naturalWidth, h: img.naturalHeight, thumb });
            };
            img.onerror = () => { URL.revokeObjectURL(u); resolve({ w: 0, h: 0, thumb: null }); };
            img.src = u;
        });
    }
    function probeVideo(file) {
        return new Promise(resolve => {
            const u = URL.createObjectURL(file);
            const v = document.createElement('video');
            v.preload = 'metadata';
            v.muted = true;
            v.playsInline = true;
            let done = false;
            const finish = r => { if (done) return; done = true; clearTimeout(timer); URL.revokeObjectURL(u); resolve(r); };
            const timer = setTimeout(() => finish({ w: 0, h: 0, duration: 0, thumb: null }), 7000);
            v.onloadedmetadata = () => { try { v.currentTime = Math.min(1, (v.duration || 1) * 0.1) || 0.1; } catch (e) {} };
            v.onseeked = async () => {
                let thumb = null;
                try { thumb = await drawThumb(v, v.videoWidth, v.videoHeight); } catch (e) {}
                finish({ w: v.videoWidth, h: v.videoHeight, duration: v.duration || 0, thumb });
            };
            v.onerror = () => finish({ w: 0, h: 0, duration: 0, thumb: null });
            v.src = u;
        });
    }

    M.importFiles = async function (fileList, opts) {
        const files = Array.from(fileList || []).filter(f => /^(image|video)\//.test(f.type));
        if (!files.length) { ui.toast('Aucune photo ou vidéo détectée dans la sélection.', 'info'); return; }
        const albumId = opts && opts.albumId && !smartOf(opts.albumId) ? opts.albumId : null;
        let ok = 0;
        for (let i = 0; i < files.length; i++) {
            const f = files[i];
            ui.progress('Import en cours…', i, files.length);
            const id = uid('med');
            const kind = f.type.startsWith('video/') ? 'video' : 'image';
            try {
                await V.blobs.put('m_' + id, f);
                const info = kind === 'video' ? await probeVideo(f) : await probeImage(f);
                let noThumb = true;
                if (info.thumb) { await V.blobs.put('th_' + id, info.thumb); noThumb = false; }
                st().media.push({
                    id, kind, name: f.name.replace(/\.[^.]+$/, ''), filename: f.name, size: f.size, mime: f.type,
                    w: info.w || 0, h: info.h || 0, duration: info.duration || 0, noThumb,
                    albumIds: albumId ? [albumId] : [], tags: [], fav: false, desc: '',
                    addedAt: now(), takenAt: f.lastModified ? new Date(f.lastModified).toISOString() : now()
                });
                ok++;
            } catch (e) {
                await V.blobs.del('m_' + id);
                ui.toast('Impossible d’enregistrer « ' + f.name + ' » (espace insuffisant ?).', 'error');
            }
        }
        ui.progress('', files.length, files.length);
        if (ok) {
            if (V.U.view !== 'gallery' && V.U.view !== 'albums') V.U.view = 'gallery';
            V.commit(false);
            ui.toast(ok + ' élément' + (ok > 1 ? 's' : '') + ' importé' + (ok > 1 ? 's' : '') + '.');
        }
    };

    M.openAddByUrl = function () {
        const id = ui.cb(() => {
            const url = ui.val('vltUrlMedia');
            if (!url) { document.getElementById('vltUrlErr').textContent = 'Saisissez une adresse.'; return; }
            const clean = V.util.safeUrl(url);
            const kind = ui.val('vltUrlKind') === 'video' ? 'video' : 'image';
            const albumId = V.U.albumId && !smartOf(V.U.albumId) ? V.U.albumId : null;
            st().media.push({
                id: uid('med'), kind, name: ui.val('vltUrlName') || V.util.hostname(clean), ext: true, url: clean, size: 0, mime: '',
                albumIds: albumId ? [albumId] : [], tags: [], fav: false, desc: '', addedAt: now(), takenAt: now()
            });
            ui.closeModal();
            V.commit(false);
            ui.toast('Média ajouté par lien.');
        });
        ui.modal({
            title: 'Ajouter une photo ou vidéo par lien', icon: 'link', cls: 'is-small',
            body: `<div class="vlt-field"><label class="vlt-label">Adresse (URL) du fichier</label><input id="vltUrlMedia" class="vlt-input" placeholder="https://…/image.jpg" data-autofocus></div>
                   <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Nom</label><input id="vltUrlName" class="vlt-input" placeholder="Titre (optionnel)"></div>
                    <div class="vlt-field"><label class="vlt-label">Type</label><select id="vltUrlKind" class="vlt-select"><option value="image">Photo</option><option value="video">Vidéo</option></select></div>
                   </div><div id="vltUrlErr" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.run('${id}')">Ajouter</button>`
        });
    };

    // ----------------------------------------------------------------------
    // VUE : PHOTOTHÈQUE
    // ----------------------------------------------------------------------
    V.views.gallery = {
        actions() {
            return `<button type="button" class="vlt-btn" onclick="MRVault.media.openAddByUrl()">${ic('link', 15)}<span>Par lien</span></button>
                    <button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.media.pickFiles()">${ic('upload', 15)}<span>Importer</span></button>`;
        },
        render() {
            let base = visibleMedia();
            if (F.album !== 'all') {
                const ids = new Set(albumItemsRaw(F.album).map(m => m.id));
                base = base.filter(m => ids.has(m.id));
            }
            const items = filterItems(base);
            const total = items.reduce((s, m) => s + (m.size || 0), 0);
            const hidden = liveMedia().length - visibleMedia().length;
            return `
            <div class="vlt-page">
                ${toolbarHtml({ base, withAlbumFilter: true })}
                <div class="vlt-summary"><span><b>${items.length}</b> élément${items.length > 1 ? 's' : ''}${total ? ' · ' + fmtBytes(total) : ''}</span>
                    ${hidden ? `<span class="vlt-summary-lock">${ic('lock', 13)}${hidden} masqué${hidden > 1 ? 's' : ''} (albums verrouillés)</span>` : ''}</div>
                ${items.length ? gridHtml(items, true) : (liveMedia().length ? `<div class="vlt-empty">${ic('filter', 42)}<strong>Aucun résultat pour ces filtres</strong><span>Modifiez ou réinitialisez les filtres.</span><button type="button" class="vlt-btn" onclick="MRVault.media.resetFilters()">Réinitialiser les filtres</button></div>` : emptyMedia())}
            </div>`;
        }
    };
    M.resetFilters = function () { F.type = 'all'; F.album = 'all'; F.fav = false; F.tag = ''; F.sort = 'newest'; V.commit(false); };

    // ----------------------------------------------------------------------
    // ALBUMS : cartes, vue liste, vue détail
    // ----------------------------------------------------------------------
    function albumMeta(id) { return smartOf(id) || st().albums.find(a => a.id === id); }

    function albumCoverHtml(a, isSmart) {
        const locked = !isSmart && a.locked && !V.session.unlocked.has(a.id);
        const accent = a.color || '#8ab4f8';
        if (locked) {
            return `<div class="vlt-alb-cover is-locked" style="--ac:${accent}"><div class="vlt-alb-lockmark">${ic('lock', 30)}<span>Album protégé</span></div></div>`;
        }
        let items = sortItems(albumItemsRaw(a.id), 'newest');
        let cover = a.coverId ? items.find(m => m.id === a.coverId) : null;
        if (cover) return `<div class="vlt-alb-cover" style="--ac:${accent}">${thumbHtml(cover, 'vlt-alb-img')}</div>`;
        items = items.filter(m => !m.noThumb || m.ext || m.kind === 'image').slice(0, 4);
        if (items.length >= 4) return `<div class="vlt-alb-cover is-mosaic" style="--ac:${accent}">${items.map(m => thumbHtml(m, 'vlt-alb-img')).join('')}</div>`;
        if (items.length) return `<div class="vlt-alb-cover" style="--ac:${accent}">${thumbHtml(items[0], 'vlt-alb-img')}</div>`;
        return `<div class="vlt-alb-cover is-empty" style="--ac:${accent}"><span class="vlt-alb-emoji">${esc(a.icon || '🖼️')}</span></div>`;
    }

    function albumCardHtml(a, isSmart) {
        const n = M.albumCount(a.id);
        const locked = !isSmart && a.locked && !V.session.unlocked.has(a.id);
        return `
        <article class="vlt-alb" style="--ac:${a.color || '#8ab4f8'}" onclick="MRVault.media.openAlbum('${a.id}')">
            ${albumCoverHtml(a, isSmart)}
            ${!isSmart ? `<button type="button" class="vlt-alb-more" onclick="MRVault.media.albumMenu(event,'${a.id}')" title="Options de l’album">${ic('more', 16)}</button>` : ''}
            ${!isSmart && a.locked ? `<span class="vlt-alb-badge">${ic(locked ? 'lock' : 'unlock', 12)}</span>` : ''}
            <div class="vlt-alb-meta">
                <div class="vlt-alb-name"><span class="vlt-emoji">${esc(a.icon || '🖼️')}</span><strong>${esc(a.name)}</strong></div>
                <span>${locked ? 'Contenu masqué' : n + ' élément' + (n > 1 ? 's' : '')}${a.desc && !locked ? ' · ' + esc(a.desc.slice(0, 34)) : ''}</span>
            </div>
        </article>`;
    }

    M.openAlbum = function (id) {
        const a = albumMeta(id);
        if (!a) return;
        if (!smartOf(id) && a.locked && !V.session.unlocked.has(a.id)) {
            ui.askPassword({
                title: 'Album protégé : « ' + a.name + ' »', message: 'Saisissez le mot de passe pour afficher le contenu de cet album.', submitLabel: 'Déverrouiller',
                onSubmit: async pw => {
                    const h = await V.crypto.hash(pw, a.lockSalt);
                    if (h === a.lockHash) { V.session.unlocked.add(a.id); return true; }
                    return false;
                },
                then: () => { V.go('albums', { albumId: id }); }
            });
            return;
        }
        SEL.ids.clear();
        SEL.on = false;
        V.go('albums', { albumId: id });
    };

    M.albumMenu = function (ev, id) {
        const a = st().albums.find(x => x.id === id);
        if (!a) return;
        ui.menu(ev, [
            { icon: 'image', label: 'Ouvrir', fn: () => M.openAlbum(id) },
            { icon: 'edit', label: 'Modifier (nom, icône, couleur)', fn: () => M.openAlbumModal(id) },
            { icon: 'play', label: 'Lancer le diaporama', fn: () => M.slideshowAlbum(id) },
            a.locked ? { icon: 'unlock', label: 'Retirer la protection', fn: () => M.removeLock(id) } : { icon: 'lock', label: 'Protéger par mot de passe', fn: () => M.setLockPrompt(id) },
            '-',
            { icon: 'trash', label: 'Supprimer l’album', danger: true, fn: () => M.deleteAlbum(id) }
        ]);
    };

    M.setLockPrompt = function (id) {
        const a = st().albums.find(x => x.id === id);
        if (!a) return;
        ui.askPassword({
            title: 'Protéger « ' + a.name + ' »', message: 'Choisissez un mot de passe. Sans lui, impossible d’afficher cet album. Il ne peut pas être récupéré en cas d’oubli.', confirm: true, label: 'Nouveau mot de passe', submitLabel: 'Protéger',
            onSubmit: async pw => {
                a.lockSalt = V.util.randomB64(16);
                a.lockHash = await V.crypto.hash(pw, a.lockSalt);
                a.locked = true;
                V.session.unlocked.add(a.id);
                return true;
            },
            then: () => { V.commit(); ui.toast('Album protégé par mot de passe.'); }
        });
    };
    M.removeLock = function (id) {
        const a = st().albums.find(x => x.id === id);
        if (!a) return;
        ui.askPassword({
            title: 'Retirer la protection', message: 'Saisissez le mot de passe actuel pour supprimer le verrou de « ' + a.name + ' ».', submitLabel: 'Retirer le verrou',
            onSubmit: async pw => {
                const h = await V.crypto.hash(pw, a.lockSalt);
                if (h !== a.lockHash) return false;
                a.locked = false; delete a.lockSalt; delete a.lockHash;
                V.session.unlocked.delete(a.id);
                return true;
            },
            then: () => { V.commit(); ui.toast('Protection retirée.'); }
        });
    };
    M.relockAlbum = function (id) { V.session.unlocked.delete(id); V.go('albums', { albumId: null }); ui.toast('Album reverrouillé.', 'info'); };

    M.deleteAlbum = function (id) {
        const a = st().albums.find(x => x.id === id);
        if (!a) return;
        const doDelete = () => ui.confirm({
            title: 'Supprimer l’album ?', danger: true, confirmLabel: 'Supprimer l’album',
            message: 'L’album « ' + esc(a.name) + ' » sera supprimé. Les photos et vidéos qu’il contient <strong>ne sont pas supprimées</strong> : elles restent dans la photothèque.',
            onConfirm: () => {
                st().media.forEach(m => { m.albumIds = (m.albumIds || []).filter(x => x !== id); });
                st().albums = st().albums.filter(x => x.id !== id);
                if (V.U.albumId === id) V.U.albumId = null;
                V.session.unlocked.delete(id);
                V.commit(false);
                ui.toast('Album supprimé.', 'info');
            }
        });
        if (a.locked && !V.session.unlocked.has(id)) {
            ui.askPassword({
                title: 'Mot de passe requis', message: 'Confirmez le mot de passe de l’album pour le supprimer.', submitLabel: 'Continuer',
                onSubmit: async pw => (await V.crypto.hash(pw, a.lockSalt)) === a.lockHash,
                then: doDelete
            });
        } else doDelete();
    };

    M.slideshowAlbum = function (id) {
        const a = albumMeta(id);
        if (!a) return;
        if (!smartOf(id) && a.locked && !V.session.unlocked.has(id)) { M.openAlbum(id); return; }
        const items = sortItems(albumItemsRaw(id), 'oldest');
        if (!items.length) { ui.toast('Cet album est vide.', 'info'); return; }
        M.openLightbox(items[0].id, items.map(m => m.id), true);
    };

    // Modale création / édition d'album
    let pickedEmoji = '🖼️';
    let pickedColor = '#8ab4f8';
    M.openAlbumModal = function (id) {
        const a = id ? st().albums.find(x => x.id === id) : null;
        if (a && a.locked && !V.session.unlocked.has(a.id)) { M.openAlbum(id); return; }
        pickedEmoji = a ? (a.icon || '🖼️') : '🖼️';
        pickedColor = a ? (a.color || '#8ab4f8') : '#8ab4f8';
        const lockOpts = a && a.locked
            ? '<option value="keep">Conserver la protection actuelle</option><option value="set">Changer le mot de passe</option><option value="remove">Retirer la protection</option>'
            : '<option value="none">Aucune protection</option><option value="set">Protéger par mot de passe</option>';
        ui.modal({
            title: a ? 'Modifier l’album' : 'Nouvel album', icon: 'album',
            body: `
                <input type="hidden" id="vltAlbId" value="${a ? a.id : ''}">
                <div class="vlt-alb-preview" id="vltAlbPreview" style="--ac:${pickedColor}"><span class="vlt-alb-emoji" id="vltAlbPreviewEmoji">${esc(pickedEmoji)}</span><strong id="vltAlbPreviewName">${esc(a ? a.name : 'Nom de l’album')}</strong></div>
                <div class="vlt-field"><label class="vlt-label">Nom de l’album *</label>
                    <input id="vltAlbName" class="vlt-input" value="${esc(a ? a.name : '')}" placeholder="Ex : Vacances été 2026" data-autofocus oninput="document.getElementById('vltAlbPreviewName').textContent=this.value||'Nom de l’album'"></div>
                <div class="vlt-field"><label class="vlt-label">Description</label>
                    <input id="vltAlbDesc" class="vlt-input" value="${esc(a ? a.desc : '')}" placeholder="Quelques mots pour retrouver cet album"></div>
                <div class="vlt-field"><label class="vlt-label">Icône</label>
                    <div class="vlt-emoji-grid" id="vltEmojiGrid">${EMOJIS.map(e => `<button type="button" class="${e === pickedEmoji ? 'is-on' : ''}" onclick="MRVault.media.pickEmoji('${e}')">${e}</button>`).join('')}</div></div>
                <div class="vlt-field"><label class="vlt-label">Couleur d’accent</label>
                    <div class="vlt-swatches" id="vltSwatches">${COLORS.map(c => `<button type="button" class="${c === pickedColor ? 'is-on' : ''}" style="background:${c}" onclick="MRVault.media.pickColor('${c}')" aria-label="${c}"></button>`).join('')}</div></div>
                <div class="vlt-field"><label class="vlt-label">Sécurité</label>
                    <select id="vltAlbLockMode" class="vlt-select" onchange="document.getElementById('vltAlbLockFields').style.display=this.value==='set'?'block':'none'">${lockOpts}</select></div>
                <div id="vltAlbLockFields" style="display:none;">
                    <div class="vlt-form-row">
                        <div class="vlt-field"><label class="vlt-label">Mot de passe</label><input id="vltAlbPw" type="password" class="vlt-input" autocomplete="new-password"></div>
                        <div class="vlt-field"><label class="vlt-label">Confirmation</label><input id="vltAlbPw2" type="password" class="vlt-input" autocomplete="new-password"></div>
                    </div>
                    <div class="vlt-hint">${ic('info', 13)}<span>Les médias de cet album seront masqués de toute la photothèque tant qu’il n’est pas déverrouillé. Aucun moyen de récupérer un mot de passe oublié.</span></div>
                </div>
                <div id="vltAlbErr" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.media.saveAlbum()">${a ? 'Enregistrer' : 'Créer l’album'}</button>`
        });
    };
    M.pickEmoji = function (e) {
        pickedEmoji = e;
        document.querySelectorAll('#vltEmojiGrid button').forEach(b => b.classList.toggle('is-on', b.textContent === e));
        const p = document.getElementById('vltAlbPreviewEmoji');
        if (p) p.textContent = e;
    };
    M.pickColor = function (c) {
        pickedColor = c;
        document.querySelectorAll('#vltSwatches button').forEach(b => b.classList.toggle('is-on', b.getAttribute('aria-label') === c));
        const p = document.getElementById('vltAlbPreview');
        if (p) p.style.setProperty('--ac', c);
    };
    M.saveAlbum = async function () {
        const err = document.getElementById('vltAlbErr');
        const id = ui.val('vltAlbId');
        const name = ui.val('vltAlbName');
        if (!name) { err.textContent = 'Donnez un nom à votre album.'; return; }
        const mode = ui.val('vltAlbLockMode') || 'none';
        let pw = '';
        if (mode === 'set') {
            pw = (document.getElementById('vltAlbPw') || {}).value || '';
            const pw2 = (document.getElementById('vltAlbPw2') || {}).value || '';
            if (pw.length < 4) { err.textContent = 'Mot de passe : 4 caractères minimum.'; return; }
            if (pw !== pw2) { err.textContent = 'Les mots de passe ne correspondent pas.'; return; }
        }
        let a = id ? st().albums.find(x => x.id === id) : null;
        if (!a) {
            a = { id: uid('alb'), name, desc: '', icon: pickedEmoji, color: pickedColor, coverId: '', locked: false, createdAt: now() };
            st().albums.unshift(a);
        }
        a.name = name; a.desc = ui.val('vltAlbDesc'); a.icon = pickedEmoji; a.color = pickedColor;
        if (mode === 'set') {
            a.lockSalt = V.util.randomB64(16);
            a.lockHash = await V.crypto.hash(pw, a.lockSalt);
            a.locked = true;
            V.session.unlocked.add(a.id);
        } else if (mode === 'remove') {
            a.locked = false; delete a.lockSalt; delete a.lockHash;
            V.session.unlocked.delete(a.id);
        }
        ui.closeModal();
        V.commit(false);
        ui.toast(id ? 'Album mis à jour.' : 'Album « ' + name + ' » créé.');
    };

    // Vue Albums
    V.views.albums = {
        title() {
            const id = V.U.albumId;
            const a = id ? albumMeta(id) : null;
            if (!a) return `<h1>${ic('album', 20)}<span>Albums</span></h1>`;
            return `<h1 class="vlt-crumb"><button type="button" onclick="MRVault.go('albums')">Albums</button>${ic('chevr', 16)}<span>${esc(a.icon || '')} ${esc(a.name)}</span></h1>`;
        },
        actions() {
            const id = V.U.albumId;
            if (!id) return `<button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.media.openAlbumModal()">${ic('plus', 15)}<span>Nouvel album</span></button>`;
            const real = !smartOf(id);
            return `${real ? `<button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.media.pickFiles()">${ic('upload', 15)}<span>Importer ici</span></button>` : ''}
                    <button type="button" class="vlt-btn" onclick="MRVault.media.slideshowAlbum('${id}')">${ic('play', 15)}<span>Diaporama</span></button>`;
        },
        render() {
            const id = V.U.albumId;
            if (id) return renderAlbumDetail(id);
            const sorters = [['recent', 'Plus récents'], ['name', 'Nom (A → Z)'], ['count', 'Nombre d’éléments']];
            let albums = st().albums.slice();
            if (V.U.albumSort === 'name') albums.sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
            else if (V.U.albumSort === 'count') albums.sort((a, b) => M.albumCount(b.id) - M.albumCount(a.id));
            else albums.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
            return `
            <div class="vlt-page">
                <section>
                    <div class="vlt-section-head"><h3>Albums intelligents</h3><span class="vlt-muted">Automatiques</span></div>
                    <div class="vlt-smart-row">
                        ${SMART.map(s => `<button type="button" class="vlt-smart" style="--ac:${s.color}" onclick="MRVault.media.openAlbum('${s.id}')"><span class="vlt-smart-emoji">${s.icon}</span><span><strong>${esc(s.name)}</strong><em>${M.albumCount(s.id)} élément${M.albumCount(s.id) > 1 ? 's' : ''}</em></span></button>`).join('')}
                    </div>
                </section>
                <section>
                    <div class="vlt-section-head"><h3>Mes albums <span class="vlt-count-pill">${albums.length}</span></h3>
                        <select class="vlt-select vlt-select-sm" onchange="MRVault.media.setAlbumSort(this.value)">${sorters.map(o => `<option value="${o[0]}" ${V.U.albumSort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
                    <div class="vlt-alb-grid">
                        ${albums.map(a => albumCardHtml(a, false)).join('')}
                        <button type="button" class="vlt-alb-new" onclick="MRVault.media.openAlbumModal()">${ic('plus', 28)}<strong>Créer un album</strong><span>Nom, icône, couleur, mot de passe</span></button>
                    </div>
                </section>
            </div>`;
        }
    };
    M.setAlbumSort = function (v) { V.U.albumSort = v; V.commit(); };

    function renderAlbumDetail(id) {
        const a = albumMeta(id);
        if (!a) { V.U.albumId = null; return V.views.albums.render(); }
        const isSmart = !!smartOf(id);
        const base = albumItemsRaw(id);
        const items = filterItems(base);
        const total = base.reduce((s, m) => s + (m.size || 0), 0);
        const accent = a.color || '#8ab4f8';
        return `
        <div class="vlt-page">
            <section class="vlt-alb-hero" style="--ac:${accent}">
                <div class="vlt-alb-hero-emoji">${esc(a.icon || '🖼️')}</div>
                <div class="vlt-alb-hero-text">
                    <h2>${esc(a.name)}</h2>
                    <p>${esc(a.desc || (isSmart ? 'Album intelligent généré automatiquement.' : 'Aucune description.'))}</p>
                    <div class="vlt-alb-hero-stats"><span>${ic('image', 14)}${base.length} élément${base.length > 1 ? 's' : ''}</span>${total ? `<span>${ic('cloud', 14)}${fmtBytes(total)}</span>` : ''}${!isSmart && a.locked ? `<span class="is-lock">${ic('lock', 14)}Protégé par mot de passe</span>` : ''}</div>
                </div>
                ${!isSmart ? `<div class="vlt-alb-hero-actions">
                    <button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.openAlbumModal('${id}')">${ic('edit', 14)}<span>Personnaliser</span></button>
                    ${a.locked ? `<button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.relockAlbum('${id}')">${ic('lock', 14)}<span>Reverrouiller</span></button>` : `<button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.media.setLockPrompt('${id}')">${ic('lock', 14)}<span>Protéger</span></button>`}
                    <button type="button" class="vlt-btn vlt-btn-sm vlt-btn-danger" onclick="MRVault.media.deleteAlbum('${id}')">${ic('trash', 14)}<span>Supprimer</span></button>
                </div>` : ''}
            </section>
            ${toolbarHtml({ base, withAlbumFilter: false })}
            <div class="vlt-summary"><span><b>${items.length}</b> affiché${items.length > 1 ? 's' : ''} sur ${base.length}</span></div>
            ${items.length ? gridHtml(items, true) : emptyMedia(base.length ? 'Aucun résultat pour ces filtres' : 'Cet album est vide')}
        </div>`;
    }

    // ----------------------------------------------------------------------
    // VISIONNEUSE PLEIN ÉCRAN
    // ----------------------------------------------------------------------
    const LB = { ids: [], i: 0, info: false, timer: null, playing: false };

    M.lbOpen = function () { return !!document.getElementById('vltLightbox'); };

    M.openLightbox = function (id, list, autoplay) {
        let ids = Array.isArray(list) && list.length ? list.slice() : sortItems(visibleMedia(), 'newest').map(m => m.id);
        if (!ids.includes(id)) ids = [id];
        LB.ids = ids;
        LB.i = ids.indexOf(id);
        LB.playing = !!autoplay;
        renderLb();
        if (autoplay) startSlideshow();
    };

    function lbItem() { return st().media.find(m => m.id === LB.ids[LB.i]); }

    function renderLb() {
        const m = lbItem();
        if (!m) { M.closeLightbox(); return; }
        let host = document.getElementById('vltLightbox');
        if (!host) {
            host = document.createElement('div');
            host.id = 'vltLightbox';
            host.className = 'vlt-lb';
            ui.portal().appendChild(host);
        }
        const albums = st().albums.filter(a => (m.albumIds || []).includes(a.id));
        const dims = m.w && m.h ? m.w + ' × ' + m.h + ' px' : '—';
        const mediaEl = m.kind === 'video'
            ? `<video id="vltLbMedia" class="vlt-lb-media" controls autoplay playsinline ${m.ext ? `src="${esc(m.url)}"` : `data-bkey="m_${m.id}"`}></video>`
            : `<img id="vltLbMedia" class="vlt-lb-media" alt="${esc(m.name)}" ${m.ext ? `src="${esc(m.url)}"` : `data-bkey="m_${m.id}"`} onclick="this.classList.toggle('is-zoom')">`;
        host.className = 'vlt-lb' + (LB.info ? ' has-info' : '');
        host.innerHTML = `
            <div class="vlt-lb-top">
                <div class="vlt-lb-title"><strong>${esc(m.name)}</strong><span>${LB.i + 1} / ${LB.ids.length}</span></div>
                <div class="vlt-lb-tools">
                    <button type="button" class="vlt-lb-btn ${m.fav ? 'is-on' : ''}" onclick="MRVault.media.lbFav()" title="Favori">${ic(m.fav ? 'starfill' : 'star', 18)}</button>
                    <button type="button" class="vlt-lb-btn ${LB.playing ? 'is-on' : ''}" onclick="MRVault.media.lbToggleSlideshow()" title="Diaporama (Espace)">${ic(LB.playing ? 'pause' : 'play', 18)}</button>
                    <button type="button" class="vlt-lb-btn" onclick="MRVault.media.lbAlbums()" title="Albums">${ic('album', 18)}</button>
                    <button type="button" class="vlt-lb-btn" onclick="MRVault.media.lbDownload()" title="Télécharger">${ic('download', 18)}</button>
                    <button type="button" class="vlt-lb-btn ${LB.info ? 'is-on' : ''}" onclick="MRVault.media.lbToggleInfo()" title="Informations">${ic('info', 18)}</button>
                    <button type="button" class="vlt-lb-btn is-danger" onclick="MRVault.media.lbTrash()" title="Mettre à la corbeille">${ic('trash', 18)}</button>
                    <button type="button" class="vlt-lb-btn" onclick="MRVault.media.closeLightbox()" title="Fermer (Échap)">${ic('x', 20)}</button>
                </div>
            </div>
            ${LB.ids.length > 1 ? `<button type="button" class="vlt-lb-nav is-prev" onclick="MRVault.media.lbNav(-1)" aria-label="Précédent">${ic('chevl', 28)}</button><button type="button" class="vlt-lb-nav is-next" onclick="MRVault.media.lbNav(1)" aria-label="Suivant">${ic('chevr', 28)}</button>` : ''}
            <div class="vlt-lb-stage">${mediaEl}</div>
            <aside class="vlt-lb-info ${LB.info ? 'is-open' : ''}">
                <h4>Informations</h4>
                <div class="vlt-field"><label class="vlt-label">Nom</label><input class="vlt-input" value="${esc(m.name)}" onchange="MRVault.media.lbSet('name',this.value)"></div>
                <div class="vlt-field"><label class="vlt-label">Description</label><textarea class="vlt-textarea" rows="3" onchange="MRVault.media.lbSet('desc',this.value)" placeholder="Ajouter une description…">${esc(m.desc || '')}</textarea></div>
                <div class="vlt-field"><label class="vlt-label">Étiquettes</label><input class="vlt-input" value="${esc((m.tags || []).join(', '))}" placeholder="vacances, famille…" onchange="MRVault.media.lbSet('tags',this.value)"></div>
                <div class="vlt-field"><label class="vlt-label">Albums</label>
                    <div class="vlt-lb-albums">${albums.map(a => `<span class="vlt-tag is-on">${esc(a.icon || '')} ${esc(a.name)}</span>`).join('') || '<span class="vlt-muted">Aucun album</span>'}</div></div>
                ${albums.length ? `<div class="vlt-field"><label class="vlt-label">Couverture d’album</label><select class="vlt-select vlt-select-sm" onchange="MRVault.media.lbCover(this.value)"><option value="">Définir comme couverture de…</option>${albums.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></div>` : ''}
                <dl class="vlt-dl">
                    <div><dt>Type</dt><dd>${m.kind === 'video' ? 'Vidéo' : 'Photo'}${m.ext ? ' (lien externe)' : ''}</dd></div>
                    <div><dt>Taille</dt><dd>${m.size ? fmtBytes(m.size) : '—'}</dd></div>
                    <div><dt>Dimensions</dt><dd>${dims}</dd></div>
                    ${m.kind === 'video' && m.duration ? `<div><dt>Durée</dt><dd>${fmtDuration(m.duration)}</dd></div>` : ''}
                    <div><dt>Date de prise</dt><dd>${V.util.fmtDateTime(m.takenAt)}</dd></div>
                    <div><dt>Ajouté le</dt><dd>${V.util.fmtDateTime(m.addedAt)}</dd></div>
                </dl>
            </aside>`;
        V.hydrate(host);
        if (m.kind === 'video') {
            const v = document.getElementById('vltLbMedia');
            if (v) v.addEventListener('ended', () => { if (LB.playing) M.lbNav(1); });
        }
    }

    function startSlideshow() {
        stopSlideshow();
        LB.playing = true;
        LB.timer = setInterval(() => {
            const el = document.getElementById('vltLbMedia');
            if (el && el.tagName === 'VIDEO' && !el.paused && !el.ended) return;
            if (el && el.tagName === 'VIDEO') return;
            M.lbNav(1);
        }, 4000);
    }
    function stopSlideshow() { if (LB.timer) { clearInterval(LB.timer); LB.timer = null; } LB.playing = false; }

    M.lbToggleSlideshow = function () {
        if (LB.playing) stopSlideshow(); else startSlideshow();
        renderLb();
    };
    M.lbNav = function (dir) {
        if (!LB.ids.length) return;
        LB.i = (LB.i + dir + LB.ids.length) % LB.ids.length;
        renderLb();
    };
    M.lbToggleInfo = function () { LB.info = !LB.info; renderLb(); };
    M.closeLightbox = function () {
        stopSlideshow();
        const h = document.getElementById('vltLightbox');
        if (h) h.remove();
    };
    M.lbFav = function () { const m = lbItem(); if (!m) return; m.fav = !m.fav; V.save(); renderLb(); V.renderContent(true); };
    M.lbSet = function (k, v) {
        const m = lbItem();
        if (!m) return;
        if (k === 'tags') m.tags = splitTags(v);
        else if (k === 'name') m.name = String(v || '').trim() || m.name;
        else m[k] = v;
        V.save();
        V.renderContent(true);
        V.renderNav();
        if (k === 'name') { const t = document.querySelector('.vlt-lb-title strong'); if (t) t.textContent = m.name; }
    };
    M.lbCover = function (albumId) {
        const m = lbItem();
        const a = st().albums.find(x => x.id === albumId);
        if (!m || !a) return;
        a.coverId = m.id;
        V.save();
        V.renderContent(true);
        ui.toast('Couverture de « ' + a.name + ' » mise à jour.');
    };
    M.lbAlbums = function () {
        const m = lbItem();
        if (!m) return;
        M.openAddToAlbum([m.id]);
    };
    M.lbTrash = function () {
        const m = lbItem();
        if (!m) return;
        m.trashedAt = now();
        LB.ids.splice(LB.i, 1);
        V.save();
        V.renderNav();
        V.renderContent(true);
        ui.toast('Déplacé dans la corbeille.', 'info');
        if (!LB.ids.length) { M.closeLightbox(); return; }
        if (LB.i >= LB.ids.length) LB.i = 0;
        renderLb();
    };
    M.lbDownload = async function () {
        const m = lbItem();
        if (!m) return;
        if (m.ext) { window.open(m.url, '_blank', 'noopener'); return; }
        const b = await V.blobs.get('m_' + m.id);
        if (!b) { ui.toast('Fichier introuvable.', 'error'); return; }
        V.util.download(b, m.filename || (m.name + (m.kind === 'video' ? '.mp4' : '.jpg')));
    };
})();
