/* ==========================================================================
   MY REALITY · STOCKAGE PRINCIPAL — COFFRE-FORT DE MOTS DE PASSE
   Chiffrement AES-256-GCM (clé dérivée du mot de passe maître via PBKDF2)
   Identifiants · cartes bancaires · notes sécurisées · générateur · audit
   Aucune donnée en clair n'est stockée : tout est chiffré avant écriture.
   ========================================================================== */
(function () {
    'use strict';

    const V = window.MRVault;
    const { esc, uid, now, fmtDate } = V.util;
    const ic = V.ic;
    const ui = V.ui;
    const S = V.sec = {};

    const CATS = ['Sites web', 'Banque & Finance', 'Email', 'Réseaux sociaux', 'Travail', 'Achats', 'Divertissement', 'Autre'];
    const TYPES = [
        { id: 'login', label: 'Identifiant', icon: 'key' },
        { id: 'card', label: 'Carte bancaire', icon: 'card' },
        { id: 'note', label: 'Note sécurisée', icon: 'note' }
    ];
    const U = V.U.sec = { q: '', cat: 'all', type: 'all', audit: '', sort: 'title' };

    let cache = [];
    let selId = null;
    let fails = 0;
    const revealed = new Set();

    const vault = () => V.state.vault;
    const typeOf = id => TYPES.find(t => t.id === id) || TYPES[0];

    S.clearCache = function () { cache = []; selId = null; revealed.clear(); };
    S.cacheList = function () { return V.session.key ? cache : []; };

    // ----------------------------------------------------------------------
    // Création du mot de passe maître / déverrouillage / verrouillage
    // ----------------------------------------------------------------------
    S.liveStrength = function (inputId, barId) {
        const el = document.getElementById(inputId);
        const bar = document.getElementById(barId);
        if (!el || !bar) return;
        const s = V.crypto.strength(el.value);
        bar.innerHTML = `<div class="vlt-meter"><span style="width:${s.pct}%;background:${s.color}"></span></div><div class="vlt-meter-label" style="color:${s.color}">${s.label}${s.bits ? ' · ≈ ' + s.bits + ' bits' : ''}</div>`;
    };

    S.createMaster = async function () {
        const pw = (document.getElementById('vltMasterPw') || {}).value || '';
        const pw2 = (document.getElementById('vltMasterPw2') || {}).value || '';
        const err = document.getElementById('vltMasterErr');
        if (pw.length < 8) { err.textContent = 'Le mot de passe maître doit contenir au moins 8 caractères.'; return; }
        if (V.crypto.strength(pw).score < 2) { err.textContent = 'Mot de passe trop faible : ajoutez de la longueur, des chiffres ou des symboles.'; return; }
        if (pw !== pw2) { err.textContent = 'Les deux mots de passe ne correspondent pas.'; return; }
        const btn = document.getElementById('vltMasterBtn');
        if (btn) { btn.disabled = true; btn.textContent = 'Création du coffre…'; }
        try {
            const salt = V.util.randomB64(16);
            const key = await V.crypto.aesKey(pw, salt);
            vault().salt = salt;
            vault().verifier = await V.crypto.encrypt(key, { ok: 'my-reality-vault' });
            vault().setup = true;
            vault().entries = [];
            V.session.key = key;
            cache = [];
            V.commit(false);
            ui.toast('Coffre-fort créé et déverrouillé.');
        } catch (e) {
            err.textContent = 'Erreur : ' + (e && e.message ? e.message : 'chiffrement indisponible.');
            if (btn) { btn.disabled = false; btn.textContent = 'Créer mon coffre-fort'; }
        }
    };

    S.unlock = async function () {
        const inp = document.getElementById('vltMasterPw');
        const err = document.getElementById('vltMasterErr');
        const btn = document.getElementById('vltMasterBtn');
        const pw = inp ? inp.value : '';
        if (!pw) { err.textContent = 'Saisissez votre mot de passe maître.'; return; }
        if (btn) { btn.disabled = true; btn.textContent = 'Déchiffrement…'; }
        if (fails >= 3) await new Promise(r => setTimeout(r, Math.min(8000, (fails - 2) * 1500)));
        try {
            const key = await V.crypto.aesKey(pw, vault().salt);
            const check = await V.crypto.decrypt(key, vault().verifier);
            if (!check || check.ok !== 'my-reality-vault') throw new Error('bad');
            const list = [];
            for (const raw of vault().entries) {
                try {
                    const payload = await V.crypto.decrypt(key, raw);
                    list.push(Object.assign({ id: raw.id, type: raw.type, category: raw.category, fav: !!raw.fav, createdAt: raw.createdAt, updatedAt: raw.updatedAt }, payload));
                } catch (e) { /* entrée corrompue ignorée */ }
            }
            V.session.key = key;
            cache = list;
            fails = 0;
            selId = null;
            V.commit(false);
            ui.toast('Coffre-fort déverrouillé.');
        } catch (e) {
            fails++;
            err.textContent = fails >= 3 ? 'Mot de passe incorrect. Délai de sécurité activé (' + fails + ' échecs).' : 'Mot de passe incorrect.';
            if (btn) { btn.disabled = false; btn.textContent = 'Déverrouiller'; }
            if (inp) { inp.value = ''; inp.focus(); }
        }
    };

    S.lock = function () {
        V.session.key = null;
        S.clearCache();
        V.commit(false);
        ui.toast('Coffre-fort verrouillé.', 'info');
    };

    S.forgotReset = function () {
        ui.confirm({
            title: 'Réinitialiser le coffre-fort ?', danger: true, confirmLabel: 'Effacer le coffre-fort',
            message: 'Votre mot de passe maître ne peut <strong>pas</strong> être récupéré (c’est ce qui garantit la sécurité). Vous pouvez uniquement effacer le coffre-fort et en recréer un : <strong>tous les identifiants enregistrés seront perdus</strong>.',
            onConfirm: () => {
                vault().setup = false; vault().salt = ''; vault().verifier = null; vault().entries = [];
                S.clearCache();
                V.session.key = null;
                fails = 0;
                V.commit(false);
                ui.toast('Coffre-fort effacé. Vous pouvez en créer un nouveau.', 'info');
            }
        });
    };

    // ----------------------------------------------------------------------
    // Générateur de mots de passe
    // ----------------------------------------------------------------------
    function randInt(max) {
        const lim = Math.floor(4294967296 / max) * max;
        const a = new Uint32Array(1);
        let x;
        do { crypto.getRandomValues(a); x = a[0]; } while (x >= lim);
        return x % max;
    }
    S.generate = function (o) {
        o = o || {};
        const len = Math.max(6, Math.min(80, Number(o.length) || 20));
        const sets = [];
        if (o.lower !== false) sets.push('abcdefghijkmnopqrstuvwxyz');
        if (o.upper !== false) sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
        if (o.digits !== false) sets.push('23456789');
        if (o.symbols !== false) sets.push('!@#$%^&*()-_=+[]{};:,.?');
        if (!sets.length) sets.push('abcdefghijkmnopqrstuvwxyz');
        const all = sets.join('');
        const out = sets.map(s => s[randInt(s.length)]);
        while (out.length < len) out.push(all[randInt(all.length)]);
        for (let i = out.length - 1; i > 0; i--) { const j = randInt(i + 1); const t = out[i]; out[i] = out[j]; out[j] = t; }
        return out.join('');
    };

    function genOptionsFromDom() {
        const g = id => { const e = document.getElementById(id); return e ? e.checked : true; };
        const l = document.getElementById('vltGenLen');
        return { length: l ? Number(l.value) : 20, lower: g('vltGenLower'), upper: g('vltGenUpper'), digits: g('vltGenDigits'), symbols: g('vltGenSymbols') };
    }
    function generatorPanel(targetId) {
        return `
        <div class="vlt-gen">
            <div class="vlt-gen-head"><strong>${ic('wand', 14)} Générateur</strong><span id="vltGenLenLabel">20 caractères</span></div>
            <input id="vltGenLen" type="range" min="8" max="48" value="20" oninput="document.getElementById('vltGenLenLabel').textContent=this.value+' caractères'">
            <div class="vlt-gen-opts">
                <label><input type="checkbox" id="vltGenLower" checked> a-z</label>
                <label><input type="checkbox" id="vltGenUpper" checked> A-Z</label>
                <label><input type="checkbox" id="vltGenDigits" checked> 0-9</label>
                <label><input type="checkbox" id="vltGenSymbols" checked> #$%&amp;</label>
            </div>
            <button type="button" class="vlt-btn vlt-btn-sm vlt-btn-tonal" onclick="MRVault.sec.fillGenerated('${targetId}')">${ic('refresh', 14)}<span>Générer un mot de passe</span></button>
        </div>`;
    }
    S.fillGenerated = function (targetId) {
        const pw = S.generate(genOptionsFromDom());
        const el = document.getElementById(targetId);
        if (el) {
            el.value = pw;
            el.type = 'text';
            if (targetId === 'vltE_pw') S.liveStrength('vltE_pw', 'vltE_strength');
        }
        const out = document.getElementById('vltGenOut');
        if (out) { out.textContent = pw; }
    };
    S.openGenerator = function () {
        ui.modal({
            title: 'Générateur de mots de passe', icon: 'wand', cls: 'is-small',
            body: `<div class="vlt-gen-result"><code id="vltGenOut">${esc(S.generate({ length: 20 }))}</code>
                    <button type="button" class="vlt-icon-btn" onclick="MRVault.util.copy(document.getElementById('vltGenOut').textContent,20000);MRVault.ui.toast('Copié (effacé dans 20 s).')" title="Copier">${ic('copy', 16)}</button></div>
                   ${generatorPanel('vltGenOutDummy')}
                   <div class="vlt-hint">${ic('info', 13)}<span>Généré localement avec le générateur aléatoire cryptographique de votre navigateur. Rien n’est enregistré.</span></div>`,
            footer: `<button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.closeModal()">Fermer</button>`
        });
    };

    // ----------------------------------------------------------------------
    // Audit de sécurité
    // ----------------------------------------------------------------------
    function auditData() {
        const logins = cache.filter(e => e.type === 'login' && e.password);
        const counts = {};
        logins.forEach(e => { counts[e.password] = (counts[e.password] || 0) + 1; });
        const weak = logins.filter(e => V.crypto.strength(e.password).score <= 1).map(e => e.id);
        const reused = logins.filter(e => counts[e.password] > 1).map(e => e.id);
        const old = logins.filter(e => Date.now() - new Date(e.updatedAt || e.createdAt).getTime() > 180 * 86400000).map(e => e.id);
        const bad = new Set(weak.concat(reused));
        const score = logins.length ? Math.max(0, Math.round(100 - (bad.size / logins.length) * 70 - (old.length / logins.length) * 20)) : 100;
        return { weak, reused, old, score, total: logins.length };
    }

    // ----------------------------------------------------------------------
    // Liste, détail et actions
    // ----------------------------------------------------------------------
    function filtered() {
        const a = auditData();
        const q = U.q.trim().toLowerCase();
        let r = cache.filter(e => {
            if (U.type !== 'all' && e.type !== U.type) return false;
            if (U.cat === 'fav') { if (!e.fav) return false; } else if (U.cat !== 'all' && e.category !== U.cat) return false;
            if (U.audit === 'weak' && !a.weak.includes(e.id)) return false;
            if (U.audit === 'reused' && !a.reused.includes(e.id)) return false;
            if (U.audit === 'old' && !a.old.includes(e.id)) return false;
            if (q && ![e.title, e.url, e.username, e.category].some(v => String(v || '').toLowerCase().includes(q))) return false;
            return true;
        });
        if (U.sort === 'recent') r.sort((x, y) => String(y.updatedAt).localeCompare(String(x.updatedAt)));
        else r.sort((x, y) => x.title.localeCompare(y.title, 'fr', { sensitivity: 'base' }));
        return r;
    }

    function avatar(e, size) {
        const letter = (e.title || '?').trim().charAt(0).toUpperCase();
        return `<span class="vlt-sec-av" style="background:${V.util.hashColor(e.title)};width:${size || 38}px;height:${size || 38}px;font-size:${Math.round((size || 38) * 0.42)}px">${esc(letter)}</span>`;
    }

    function listHtml() {
        const items = filtered();
        const a = auditData();
        if (!items.length) {
            return `<div class="vlt-empty vlt-empty-sm">${ic('key', 34)}<strong>${cache.length ? 'Aucun résultat' : 'Votre coffre est vide'}</strong><span>${cache.length ? 'Modifiez vos filtres.' : 'Ajoutez votre premier identifiant, carte ou note sécurisée.'}</span>${cache.length ? '' : `<button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.sec.newEntry()">${ic('plus', 15)}<span>Nouvel élément</span></button>`}</div>`;
        }
        return items.map(e => {
            const flags = [];
            if (a.weak.includes(e.id)) flags.push('<span class="vlt-flag is-bad">Faible</span>');
            if (a.reused.includes(e.id)) flags.push('<span class="vlt-flag is-warn">Réutilisé</span>');
            return `<button type="button" class="vlt-sec-item ${selId === e.id ? 'is-active' : ''}" onclick="MRVault.sec.select('${e.id}')">
                ${avatar(e, 36)}
                <span class="vlt-sec-item-main"><strong>${esc(e.title)}</strong><em>${esc(e.type === 'login' ? (e.username || V.util.hostname(e.url)) : typeOf(e.type).label)}</em></span>
                <span class="vlt-sec-item-side">${flags.join('')}${e.fav ? `<span class="vlt-fav-mark">${ic('starfill', 13)}</span>` : ''}</span>
            </button>`;
        }).join('');
    }

    function fieldRow(label, value, o) {
        o = o || {};
        const id = o.id;
        const shown = o.secret && !revealed.has(o.field) ? '•'.repeat(Math.min(14, Math.max(8, String(value).length))) : value;
        return `<div class="vlt-sec-field">
            <div class="vlt-sec-field-main"><span class="vlt-sec-field-label">${esc(label)}</span>
                <div class="vlt-sec-field-val ${o.secret ? 'is-secret' : ''} ${o.mono ? 'is-mono' : ''}">${o.link ? `<a href="${esc(V.util.safeUrl(value))}" target="_blank" rel="noopener noreferrer">${esc(shown)}</a>` : esc(shown)}</div></div>
            <div class="vlt-sec-field-actions">
                ${o.secret ? `<button type="button" class="vlt-icon-btn" onclick="MRVault.sec.toggleReveal('${o.field}')" title="${revealed.has(o.field) ? 'Masquer' : 'Afficher'}">${ic(revealed.has(o.field) ? 'eyeoff' : 'eye', 16)}</button>` : ''}
                <button type="button" class="vlt-icon-btn" onclick="MRVault.sec.copyField('${id}','${o.field}')" title="Copier">${ic('copy', 16)}</button>
            </div></div>`;
    }

    function detailHtml() {
        const e = cache.find(x => x.id === selId);
        if (!e) {
            return `<div class="vlt-sec-placeholder">${ic('shield', 54)}<strong>Sélectionnez un élément</strong><span>Vos identifiants sont chiffrés. Cliquez sur une ligne pour afficher son contenu.</span></div>`;
        }
        const a = auditData();
        const rows = [];
        if (e.type === 'login') {
            if (e.url) rows.push(fieldRow('Site web', e.url, { id: e.id, field: 'url', link: true }));
            if (e.username) rows.push(fieldRow('Identifiant', e.username, { id: e.id, field: 'username' }));
            if (e.password) rows.push(fieldRow('Mot de passe', e.password, { id: e.id, field: 'password', secret: true, mono: true }));
        } else if (e.type === 'card') {
            if (e.cardHolder) rows.push(fieldRow('Titulaire', e.cardHolder, { id: e.id, field: 'cardHolder' }));
            if (e.cardNumber) rows.push(fieldRow('Numéro de carte', e.cardNumber, { id: e.id, field: 'cardNumber', secret: true, mono: true }));
            if (e.cardExp) rows.push(fieldRow('Expiration', e.cardExp, { id: e.id, field: 'cardExp', mono: true }));
            if (e.cardCvv) rows.push(fieldRow('Cryptogramme', e.cardCvv, { id: e.id, field: 'cardCvv', secret: true, mono: true }));
        }
        const st = e.type === 'login' && e.password ? V.crypto.strength(e.password) : null;
        const warnings = [];
        if (a.reused.includes(e.id)) warnings.push(`<div class="vlt-warn is-warn">${ic('info', 14)}<span>Ce mot de passe est utilisé sur plusieurs comptes. Utilisez-en un unique par site.</span></div>`);
        if (a.weak.includes(e.id)) warnings.push(`<div class="vlt-warn is-bad">${ic('info', 14)}<span>Mot de passe faible. Générez-en un plus long et aléatoire.</span></div>`);
        if (a.old.includes(e.id)) warnings.push(`<div class="vlt-warn is-info">${ic('clock', 14)}<span>Non modifié depuis plus de 6 mois : pensez à le renouveler.</span></div>`);
        return `
        <div class="vlt-sec-detail-card">
            <div class="vlt-sec-detail-head">
                ${avatar(e, 52)}
                <div class="vlt-sec-detail-title"><h2>${esc(e.title)}</h2><span><span class="vlt-badge">${esc(typeOf(e.type).label)}</span> <span class="vlt-badge is-soft">${esc(e.category || 'Autre')}</span></span></div>
                <div class="vlt-sec-detail-actions">
                    <button type="button" class="vlt-icon-btn ${e.fav ? 'is-fav' : ''}" onclick="MRVault.sec.toggleFav('${e.id}')" title="Favori">${ic(e.fav ? 'starfill' : 'star', 17)}</button>
                    <button type="button" class="vlt-icon-btn" onclick="MRVault.sec.editEntry('${e.id}')" title="Modifier">${ic('edit', 17)}</button>
                    <button type="button" class="vlt-icon-btn is-danger" onclick="MRVault.sec.deleteEntry('${e.id}')" title="Supprimer">${ic('trash', 17)}</button>
                </div>
            </div>
            ${warnings.join('')}
            <div class="vlt-sec-fields">${rows.join('')}</div>
            ${st ? `<div class="vlt-sec-strength"><span>Robustesse du mot de passe</span><div class="vlt-meter"><span style="width:${st.pct}%;background:${st.color}"></span></div><b style="color:${st.color}">${st.label}</b></div>` : ''}
            ${e.notes ? `<div class="vlt-sec-notes"><span class="vlt-sec-field-label">Notes</span><p>${esc(e.notes).replace(/\n/g, '<br>')}</p></div>` : ''}
            <div class="vlt-sec-meta">Créé le ${fmtDate(e.createdAt)} · Modifié le ${fmtDate(e.updatedAt)} ${ic('lock', 12)} chiffré AES-256</div>
        </div>`;
    }

    function renderList() { const el = document.getElementById('vltSecList'); if (el) el.innerHTML = listHtml(); }
    function renderDetail() { const el = document.getElementById('vltSecDetail'); if (el) el.innerHTML = detailHtml(); }

    S.select = function (id) {
        selId = id;
        revealed.clear();
        if (V.U.view !== 'passwords') V.go('passwords');
        renderList();
        renderDetail();
    };
    S.toggleReveal = function (field) { if (revealed.has(field)) revealed.delete(field); else revealed.add(field); renderDetail(); };
    S.copyField = async function (id, field) {
        const e = cache.find(x => x.id === id);
        if (!e || !e[field]) return;
        const secret = field === 'password' || field === 'cardNumber' || field === 'cardCvv';
        await V.util.copy(String(e[field]), secret ? 20000 : 0);
        ui.toast(secret ? 'Copié — effacé du presse-papiers dans 20 s.' : 'Copié dans le presse-papiers.');
    };
    S.setQ = function (v) { U.q = v; renderList(); };
    S.setFilter = function (k, v) { U[k] = v; V.commit(true); };

    S.toggleFav = function (id) {
        const e = cache.find(x => x.id === id);
        const raw = vault().entries.find(x => x.id === id);
        if (!e || !raw) return;
        e.fav = !e.fav; raw.fav = e.fav;
        V.save();
        renderList();
        renderDetail();
    };

    // ----------------------------------------------------------------------
    // Création / modification d'un élément
    // ----------------------------------------------------------------------
    S.newEntry = function () {
        if (!vault().setup) { ui.toast('Créez d’abord votre mot de passe maître.', 'info'); return; }
        if (!V.session.key) { ui.toast('Déverrouillez le coffre-fort pour ajouter un élément.', 'info'); return; }
        openEntryModal(null);
    };
    S.editEntry = function (id) { const e = cache.find(x => x.id === id); if (e) openEntryModal(e); };

    S.modalType = function (t) {
        ['login', 'card', 'note'].forEach(k => { const g = document.getElementById('vltEG_' + k); if (g) g.style.display = k === t ? 'block' : 'none'; });
        const sel = document.getElementById('vltE_type');
        if (sel) sel.value = t;
        document.querySelectorAll('.vlt-type-btn').forEach(b => b.classList.toggle('is-on', b.getAttribute('data-t') === t));
    };

    function openEntryModal(e) {
        const type = e ? e.type : 'login';
        const v = (k) => esc(e && e[k] != null ? e[k] : '');
        ui.modal({
            title: e ? 'Modifier l’élément' : 'Nouvel élément du coffre-fort', icon: 'shield', wide: true,
            body: `
                <input type="hidden" id="vltE_id" value="${e ? e.id : ''}">
                <input type="hidden" id="vltE_type" value="${type}">
                ${e ? '' : `<div class="vlt-type-row">${TYPES.map(t => `<button type="button" class="vlt-type-btn ${t.id === type ? 'is-on' : ''}" data-t="${t.id}" onclick="MRVault.sec.modalType('${t.id}')">${ic(t.icon, 18)}<span>${t.label}</span></button>`).join('')}</div>`}
                <div class="vlt-form-row">
                    <div class="vlt-field"><label class="vlt-label">Titre *</label><input id="vltE_title" class="vlt-input" value="${v('title')}" placeholder="Ex : Netflix, Banque, Compte Google" data-autofocus></div>
                    <div class="vlt-field"><label class="vlt-label">Catégorie</label><select id="vltE_cat" class="vlt-select">${CATS.map(c => `<option ${((e && e.category) || 'Sites web') === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
                </div>
                <div id="vltEG_login" style="display:${type === 'login' ? 'block' : 'none'};">
                    <div class="vlt-field"><label class="vlt-label">Adresse du site</label><input id="vltE_url" class="vlt-input" value="${v('url')}" placeholder="https://exemple.com"></div>
                    <div class="vlt-form-row">
                        <div class="vlt-field"><label class="vlt-label">Identifiant / E-mail</label><input id="vltE_user" class="vlt-input" value="${v('username')}" autocomplete="off"></div>
                        <div class="vlt-field"><label class="vlt-label">Mot de passe</label>
                            <div class="vlt-pw-wrap"><input id="vltE_pw" type="password" class="vlt-input" value="${v('password')}" autocomplete="new-password" oninput="MRVault.sec.liveStrength('vltE_pw','vltE_strength')">
                            <button type="button" class="vlt-icon-btn" onclick="var i=document.getElementById('vltE_pw');i.type=i.type==='password'?'text':'password'" title="Afficher / masquer">${ic('eye', 16)}</button></div>
                            <div id="vltE_strength"></div></div>
                    </div>
                    ${generatorPanel('vltE_pw')}
                </div>
                <div id="vltEG_card" style="display:${type === 'card' ? 'block' : 'none'};">
                    <div class="vlt-form-row">
                        <div class="vlt-field"><label class="vlt-label">Titulaire de la carte</label><input id="vltE_holder" class="vlt-input" value="${v('cardHolder')}"></div>
                        <div class="vlt-field"><label class="vlt-label">Numéro de carte</label><input id="vltE_num" class="vlt-input" value="${v('cardNumber')}" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000"></div>
                    </div>
                    <div class="vlt-form-row">
                        <div class="vlt-field"><label class="vlt-label">Expiration</label><input id="vltE_exp" class="vlt-input" value="${v('cardExp')}" placeholder="MM/AA"></div>
                        <div class="vlt-field"><label class="vlt-label">Cryptogramme</label><input id="vltE_cvv" class="vlt-input" value="${v('cardCvv')}" inputmode="numeric" autocomplete="off" placeholder="000"></div>
                    </div>
                </div>
                <div id="vltEG_note" style="display:${type === 'note' ? 'block' : 'none'};"></div>
                <div class="vlt-field"><label class="vlt-label">${type === 'note' ? 'Contenu de la note sécurisée' : 'Notes'}</label><textarea id="vltE_notes" class="vlt-textarea" rows="${type === 'note' ? 6 : 3}" placeholder="Informations complémentaires chiffrées…">${v('notes')}</textarea></div>
                <div id="vltE_err" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.sec.saveEntry()">${ic('lock', 15)}<span>Chiffrer & enregistrer</span></button>`,
            onOpen: () => { S.liveStrength('vltE_pw', 'vltE_strength'); }
        });
    }

    S.saveEntry = async function () {
        if (!V.session.key) { ui.toast('Coffre verrouillé.', 'error'); return; }
        const err = document.getElementById('vltE_err');
        const id = ui.val('vltE_id');
        const type = ui.val('vltE_type') || 'login';
        const title = ui.val('vltE_title');
        if (!title) { err.textContent = 'Le titre est obligatoire.'; return; }
        const payload = {
            title,
            url: ui.val('vltE_url'),
            username: ui.val('vltE_user'),
            password: (document.getElementById('vltE_pw') || {}).value || '',
            cardHolder: ui.val('vltE_holder'),
            cardNumber: ui.val('vltE_num'),
            cardExp: ui.val('vltE_exp'),
            cardCvv: ui.val('vltE_cvv'),
            notes: ui.val('vltE_notes')
        };
        if (type !== 'login') { payload.url = ''; payload.username = ''; payload.password = ''; }
        if (type !== 'card') { payload.cardHolder = ''; payload.cardNumber = ''; payload.cardExp = ''; payload.cardCvv = ''; }
        const category = ui.val('vltE_cat') || 'Autre';
        const t = now();
        let plain = cache.find(x => x.id === id);
        let raw = vault().entries.find(x => x.id === id);
        if (!plain) {
            plain = { id: uid('sec'), type, category, fav: false, createdAt: t, updatedAt: t };
            cache.unshift(plain);
        }
        Object.assign(plain, payload, { type, category, updatedAt: t });
        const encd = await V.crypto.encrypt(V.session.key, payload);
        const meta = { id: plain.id, type, category, fav: !!plain.fav, createdAt: plain.createdAt, updatedAt: t, iv: encd.iv, data: encd.data };
        if (raw) Object.assign(raw, meta); else vault().entries.unshift(meta);
        selId = plain.id;
        ui.closeModal();
        revealed.clear();
        V.commit(true);
        ui.toast('Élément chiffré et enregistré.');
    };

    S.deleteEntry = function (id) {
        const e = cache.find(x => x.id === id);
        if (!e) return;
        ui.confirm({
            title: 'Supprimer cet élément ?', danger: true, confirmLabel: 'Supprimer',
            message: '« ' + esc(e.title) + ' » sera supprimé définitivement du coffre-fort.',
            onConfirm: () => {
                cache = cache.filter(x => x.id !== id);
                vault().entries = vault().entries.filter(x => x.id !== id);
                if (selId === id) selId = null;
                V.commit(true);
                ui.toast('Élément supprimé.', 'info');
            }
        });
    };

    // ----------------------------------------------------------------------
    // Changement du mot de passe maître
    // ----------------------------------------------------------------------
    S.openChangeMaster = function () {
        ui.modal({
            title: 'Changer le mot de passe maître', icon: 'key', cls: 'is-small',
            body: `<div class="vlt-field"><label class="vlt-label">Mot de passe actuel</label><input id="vltCm0" type="password" class="vlt-input" autocomplete="off" data-autofocus></div>
                   <div class="vlt-field"><label class="vlt-label">Nouveau mot de passe</label><input id="vltCm1" type="password" class="vlt-input" autocomplete="new-password" oninput="MRVault.sec.liveStrength('vltCm1','vltCmS')"><div id="vltCmS"></div></div>
                   <div class="vlt-field"><label class="vlt-label">Confirmer le nouveau mot de passe</label><input id="vltCm2" type="password" class="vlt-input" autocomplete="new-password"></div>
                   <div id="vltCmErr" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button><button type="button" id="vltCmBtn" class="vlt-btn vlt-btn-primary" onclick="MRVault.sec.changeMaster()">Mettre à jour</button>`
        });
    };
    S.changeMaster = async function () {
        const err = document.getElementById('vltCmErr');
        const cur = document.getElementById('vltCm0').value;
        const n1 = document.getElementById('vltCm1').value;
        const n2 = document.getElementById('vltCm2').value;
        if (n1.length < 8) { err.textContent = 'Minimum 8 caractères.'; return; }
        if (V.crypto.strength(n1).score < 2) { err.textContent = 'Nouveau mot de passe trop faible.'; return; }
        if (n1 !== n2) { err.textContent = 'La confirmation ne correspond pas.'; return; }
        const btn = document.getElementById('vltCmBtn');
        btn.disabled = true; btn.textContent = 'Rechiffrement…';
        try {
            const oldKey = await V.crypto.aesKey(cur, vault().salt);
            await V.crypto.decrypt(oldKey, vault().verifier);
        } catch (e) { err.textContent = 'Mot de passe actuel incorrect.'; btn.disabled = false; btn.textContent = 'Mettre à jour'; return; }
        const salt = V.util.randomB64(16);
        const key = await V.crypto.aesKey(n1, salt);
        const entries = [];
        for (const p of cache) {
            const payload = { title: p.title, url: p.url, username: p.username, password: p.password, cardHolder: p.cardHolder, cardNumber: p.cardNumber, cardExp: p.cardExp, cardCvv: p.cardCvv, notes: p.notes };
            const e = await V.crypto.encrypt(key, payload);
            entries.push({ id: p.id, type: p.type, category: p.category, fav: !!p.fav, createdAt: p.createdAt, updatedAt: p.updatedAt, iv: e.iv, data: e.data });
        }
        vault().salt = salt;
        vault().verifier = await V.crypto.encrypt(key, { ok: 'my-reality-vault' });
        vault().entries = entries;
        V.session.key = key;
        ui.closeModal();
        V.commit(true);
        ui.toast('Mot de passe maître mis à jour.');
    };

    // ----------------------------------------------------------------------
    // Import / export CSV
    // ----------------------------------------------------------------------
    function parseCsv(text) {
        const rows = [];
        let row = [], cur = '', q = false;
        const delim = (text.split('\n')[0].split(';').length > text.split('\n')[0].split(',').length) ? ';' : ',';
        for (let i = 0; i < text.length; i++) {
            const c = text[i];
            if (q) {
                if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
                else if (c === '"') q = false;
                else cur += c;
            } else if (c === '"') q = true;
            else if (c === delim) { row.push(cur); cur = ''; }
            else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
            else if (c !== '\r') cur += c;
        }
        if (cur.length || row.length) { row.push(cur); rows.push(row); }
        return rows.filter(r => r.some(x => String(x).trim()));
    }

    S.importCsv = function () {
        if (!V.session.key) { ui.toast('Déverrouillez le coffre-fort avant d’importer.', 'info'); return; }
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = '.csv,text/csv';
        inp.onchange = () => {
            const f = inp.files[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = async () => {
                const rows = parseCsv(String(reader.result || ''));
                if (rows.length < 2) { ui.toast('Fichier CSV vide ou invalide.', 'error'); return; }
                const head = rows[0].map(h => h.trim().toLowerCase());
                const col = (...names) => head.findIndex(h => names.some(n => h === n || h.includes(n)));
                const iT = col('name', 'title', 'titre', 'nom'), iU = col('url', 'website', 'site'), iL = col('username', 'login', 'identifiant', 'email'), iP = col('password', 'mot de passe', 'motdepasse'), iN = col('note');
                let n = 0;
                for (const r of rows.slice(1)) {
                    const pw = iP >= 0 ? r[iP] : '';
                    const title = (iT >= 0 ? r[iT] : '') || V.util.hostname(iU >= 0 ? r[iU] : '') || 'Sans titre';
                    const payload = { title, url: iU >= 0 ? r[iU] || '' : '', username: iL >= 0 ? r[iL] || '' : '', password: pw || '', cardHolder: '', cardNumber: '', cardExp: '', cardCvv: '', notes: iN >= 0 ? r[iN] || '' : '' };
                    const t = now();
                    const id = uid('sec');
                    const e = await V.crypto.encrypt(V.session.key, payload);
                    vault().entries.unshift({ id, type: 'login', category: 'Sites web', fav: false, createdAt: t, updatedAt: t, iv: e.iv, data: e.data });
                    cache.unshift(Object.assign({ id, type: 'login', category: 'Sites web', fav: false, createdAt: t, updatedAt: t }, payload));
                    n++;
                }
                V.commit(true);
                ui.toast(n + ' identifiant(s) importé(s) et chiffré(s).');
            };
            reader.readAsText(f);
        };
        inp.click();
    };

    S.exportCsv = function () {
        if (!V.session.key) return;
        ui.confirm({
            title: 'Exporter en clair ?', danger: true, confirmLabel: 'Exporter quand même',
            message: 'Le fichier CSV contiendra vos mots de passe <strong>non chiffrés</strong>. Conservez-le en lieu sûr et supprimez-le après usage. Pour une sauvegarde chiffrée, utilisez l’export dans les Réglages.',
            onConfirm: () => {
                const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
                const lines = ['name,url,username,password,note,category,type'];
                cache.forEach(e => lines.push([e.title, e.url, e.username, e.password, e.notes, e.category, e.type].map(q).join(',')));
                V.util.download('\uFEFF' + lines.join('\r\n'), 'my_reality_coffre_' + now().slice(0, 10) + '.csv', 'text/csv;charset=utf-8');
                ui.toast('Export CSV téléchargé (non chiffré).', 'info');
            }
        });
    };

    // ----------------------------------------------------------------------
    // VUE : COFFRE-FORT
    // ----------------------------------------------------------------------
    function setupHtml() {
        return `
        <div class="vlt-gate">
            <div class="vlt-gate-card">
                <div class="vlt-gate-icon">${ic('shield', 40)}</div>
                <h2>Créez votre coffre-fort</h2>
                <p>Définissez un <strong>mot de passe maître</strong>. Il chiffre localement tous vos identifiants, cartes et notes avec AES-256. Il n’est jamais enregistré : <strong>personne, pas même vous, ne peut le récupérer</strong>.</p>
                <div class="vlt-field"><label class="vlt-label">Mot de passe maître</label><input id="vltMasterPw" type="password" class="vlt-input vlt-input-lg" autocomplete="new-password" oninput="MRVault.sec.liveStrength('vltMasterPw','vltMasterS')"><div id="vltMasterS"></div></div>
                <div class="vlt-field"><label class="vlt-label">Confirmation</label><input id="vltMasterPw2" type="password" class="vlt-input vlt-input-lg" autocomplete="new-password" onkeydown="if(event.key==='Enter')MRVault.sec.createMaster()"></div>
                <div id="vltMasterErr" class="vlt-form-error"></div>
                <button type="button" id="vltMasterBtn" class="vlt-btn vlt-btn-primary vlt-btn-lg" onclick="MRVault.sec.createMaster()">Créer mon coffre-fort</button>
                <div class="vlt-gate-points">
                    <span>${ic('lock', 14)} AES-256-GCM</span><span>${ic('key', 14)} PBKDF2 · 210 000 itérations</span><span>${ic('cloud', 14)} 100 % local</span>
                </div>
            </div>
        </div>`;
    }

    function lockedHtml() {
        return `
        <div class="vlt-gate">
            <div class="vlt-gate-card">
                <div class="vlt-gate-icon is-locked">${ic('lock', 40)}</div>
                <h2>Coffre-fort verrouillé</h2>
                <p>Saisissez votre mot de passe maître pour déchiffrer vos ${vault().entries.length} élément${vault().entries.length > 1 ? 's' : ''}.</p>
                <div class="vlt-field"><input id="vltMasterPw" type="password" class="vlt-input vlt-input-lg" placeholder="Mot de passe maître" autocomplete="off" onkeydown="if(event.key==='Enter')MRVault.sec.unlock()"></div>
                <div id="vltMasterErr" class="vlt-form-error"></div>
                <button type="button" id="vltMasterBtn" class="vlt-btn vlt-btn-primary vlt-btn-lg" onclick="MRVault.sec.unlock()">Déverrouiller</button>
                <button type="button" class="vlt-link-btn" onclick="MRVault.sec.forgotReset()">Mot de passe oublié ? Réinitialiser le coffre</button>
                <div class="vlt-gate-points"><span>${ic('lock', 14)} Chiffré AES-256</span><span>${ic('clock', 14)} Verrouillage auto</span></div>
            </div>
        </div>`;
    }

    function unlockedHtml() {
        const a = auditData();
        const catChips = [['all', 'Tous'], ['fav', '★ Favoris']].concat(CATS.map(c => [c, c]));
        const scoreColor = a.score >= 80 ? '#81c995' : (a.score >= 55 ? '#fdd663' : '#f28b82');
        return `
        <div class="vlt-sec-layout">
            <div class="vlt-sec-col">
                <div class="vlt-sec-score">
                    <div class="vlt-score-ring" style="--p:${a.score};--c:${scoreColor}"><b>${a.score}</b></div>
                    <div class="vlt-score-text"><strong>Score de sécurité</strong>
                        <div class="vlt-score-chips">
                            <button type="button" class="vlt-flag is-bad ${U.audit === 'weak' ? 'is-on' : ''}" onclick="MRVault.sec.setFilter('audit','${U.audit === 'weak' ? '' : 'weak'}')">${a.weak.length} faible${a.weak.length > 1 ? 's' : ''}</button>
                            <button type="button" class="vlt-flag is-warn ${U.audit === 'reused' ? 'is-on' : ''}" onclick="MRVault.sec.setFilter('audit','${U.audit === 'reused' ? '' : 'reused'}')">${a.reused.length} réutilisé${a.reused.length > 1 ? 's' : ''}</button>
                            <button type="button" class="vlt-flag is-info ${U.audit === 'old' ? 'is-on' : ''}" onclick="MRVault.sec.setFilter('audit','${U.audit === 'old' ? '' : 'old'}')">${a.old.length} ancien${a.old.length > 1 ? 's' : ''}</button>
                        </div></div>
                </div>
                <div class="vlt-sec-search">${ic('search', 15)}<input value="${esc(U.q)}" placeholder="Filtrer le coffre…" oninput="MRVault.sec.setQ(this.value)"></div>
                <div class="vlt-sec-filters">
                    <select class="vlt-select vlt-select-sm" onchange="MRVault.sec.setFilter('cat',this.value)">${catChips.map(c => `<option value="${esc(c[0])}" ${U.cat === c[0] ? 'selected' : ''}>${esc(c[1])}</option>`).join('')}</select>
                    <select class="vlt-select vlt-select-sm" onchange="MRVault.sec.setFilter('type',this.value)"><option value="all">Tous types</option>${TYPES.map(t => `<option value="${t.id}" ${U.type === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}</select>
                    <select class="vlt-select vlt-select-sm" onchange="MRVault.sec.setFilter('sort',this.value)"><option value="title" ${U.sort === 'title' ? 'selected' : ''}>A → Z</option><option value="recent" ${U.sort === 'recent' ? 'selected' : ''}>Récents</option></select>
                </div>
                <div class="vlt-sec-list" id="vltSecList">${listHtml()}</div>
            </div>
            <div class="vlt-sec-detail" id="vltSecDetail">${detailHtml()}</div>
        </div>`;
    }

    V.views.passwords = {
        actions() {
            if (!vault().setup || !V.session.key) return '';
            return `<button type="button" class="vlt-btn" onclick="MRVault.sec.openGenerator()">${ic('wand', 15)}<span>Générateur</span></button>
                    <button type="button" class="vlt-btn" onclick="MRVault.sec.openMenu(event)">${ic('more', 15)}<span>Options</span></button>
                    <button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.sec.newEntry()">${ic('plus', 15)}<span>Nouvel élément</span></button>`;
        },
        render() {
            if (!vault().setup) return setupHtml();
            if (!V.session.key) return lockedHtml();
            return unlockedHtml();
        },
        after(el) {
            const i = el.querySelector('#vltMasterPw');
            if (i) setTimeout(() => i.focus(), 40);
        }
    };

    S.openMenu = function (ev) {
        ui.menu(ev, [
            { icon: 'lock', label: 'Verrouiller le coffre', fn: () => S.lock() },
            { icon: 'key', label: 'Changer le mot de passe maître', fn: () => S.openChangeMaster() },
            '-',
            { icon: 'upload', label: 'Importer un fichier CSV', fn: () => S.importCsv() },
            { icon: 'download', label: 'Exporter en CSV (non chiffré)', fn: () => S.exportCsv() }
        ]);
    };
})();
