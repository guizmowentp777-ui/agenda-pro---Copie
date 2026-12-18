/* ==========================================================================
   MY REALITY · STOCKAGE PRINCIPAL (CLOUD VAULT) — NOYAU
   - Icônes, utilitaires, stockage IndexedDB (médias & fichiers), chiffrement AES-GCM
   - État persistant, coque d'application (navigation, recherche globale, modales)
   - Vues : Aperçu, Corbeille, Résultats de recherche, Réglages & Sauvegarde
   Modules associés : vault-media.js · vault-secure.js · vault-data.js
   ========================================================================== */
(function () {
    'use strict';

    const V = window.MRVault = window.MRVault || {};
    const META_KEY = 'my_reality_vault_v1';
    const DB_NAME = 'my_reality_vault_blobs';
    const STORE = 'blobs';
    const TRASH_DAYS = 30;

    V.U = { view: 'overview', q: '', ready: false };
    V.views = {};
    V.state = null;
    V.session = { key: null, unlocked: new Set(), last: Date.now() };
    V.quota = { usage: 0, quota: 0 };

    // ======================================================================
    // 1. ICÔNES (SVG 24x24 trait fin)
    // ======================================================================
    const ICON = {
        home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
        image: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="M21 15l-5-5L5 21"/>',
        video: '<rect x="2" y="5" width="14" height="14" rx="2.5"/><path d="M16 10l6-3.5v11L16 14"/>',
        album: '<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M7 6V4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V6"/><circle cx="12" cy="13" r="3"/>',
        shield: '<path d="M12 2.5l8 3v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10v-6l8-3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
        lock: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.7" r="1.2"/>',
        unlock: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/><circle cx="12" cy="15.7" r="1.2"/>',
        users: '<path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
        user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
        folder: '<path d="M3 7a2 2 0 0 1 2-2h4.2l2 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
        file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
        link: '<path d="M10 13.5a4.5 4.5 0 0 0 6.4.4l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.7 1.7"/><path d="M14 10.5a4.5 4.5 0 0 0-6.4-.4l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.7-1.7"/>',
        bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/>',
        trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>',
        download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
        star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
        starfill: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
        check: '<path d="M20 6L9 17l-5-5"/>',
        x: '<path d="M18 6L6 18M6 6l12 12"/>',
        edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
        copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
        eye: '<path d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/>',
        eyeoff: '<path d="M17.9 17.9A10.1 10.1 0 0 1 12 19.5C5.5 19.5 1.5 12 1.5 12a18 18 0 0 1 4.6-5.4"/><path d="M9.9 4.7A9.4 9.4 0 0 1 12 4.5c6.5 0 10.5 7.5 10.5 7.5a18 18 0 0 1-2.2 3.2"/><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2"/><path d="M1 1l22 22"/>',
        play: '<path d="M7 4.5v15l12-7.5z"/>',
        pause: '<path d="M8 5v14M16 5v14"/>',
        grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
        list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
        filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
        sort: '<path d="M3 6h13M3 12h9M3 18h5"/><path d="M17 14l4 4 4-4" transform="translate(-4 0)"/><path d="M17 10v8" transform="translate(0 0)"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
        more: '<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>',
        chevr: '<path d="M9 18l6-6-6-6"/>',
        chevl: '<path d="M15 18l-6-6 6-6"/>',
        chevd: '<path d="M6 9l6 6 6-6"/>',
        key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2"/><path d="M16 7l3 3"/><path d="M14 9l2 2"/>',
        globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5a14 14 0 0 1 0 19 14 14 0 0 1 0-19z"/>',
        mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="M3 7l9 6.5L21 7"/>',
        phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
        move: '<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',
        tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.4"/>',
        clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',
        refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
        cloud: '<path d="M18 19a4.5 4.5 0 0 0 .6-8.96A6.5 6.5 0 0 0 6.1 8.6 5 5 0 0 0 6.5 19H18z"/>',
        info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".6"/>',
        zoom: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M8 11h6M11 8v6"/>',
        map: '<path d="M12 21s-7-5.8-7-11a7 7 0 0 1 14 0c0 5.2-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
        calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
        card: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/>',
        note: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
        wand: '<path d="M15 4V2M15 16v-2M8 9H6M24 9h-2M20.2 3.8l-1.4 1.4M9.2 3.8l1.4 1.4M3 21l12-12 3 3L6 24"/>',
        archive: '<rect x="3" y="3" width="18" height="5" rx="1.5"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"/>',
        undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
        kanban: '<rect x="3" y="4" width="5" height="16" rx="1.2"/><rect x="10" y="4" width="5" height="10" rx="1.2"/><rect x="17" y="4" width="4" height="13" rx="1.2"/>',
        music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
        sparkle: '<path d="M12 2l2.2 6.3L21 10.5l-6.8 2.2L12 19l-2.2-6.3L3 10.5l6.8-2.2z"/>'
    };

    function ic(name, size, cls) {
        const fill = /fill$/.test(name);
        const s = size || 18;
        return `<svg class="vlt-ic ${cls || ''}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ''}</svg>`;
    }
    V.ic = ic;

    // ======================================================================
    // 2. UTILITAIRES
    // ======================================================================
    const util = {
        esc(s) {
            return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        },
        uid(p) { return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
        jsq(s) { return util.esc(String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")); },
        now() { return new Date().toISOString(); },
        fmtBytes(n) {
            n = Number(n) || 0;
            if (n < 1024) return n + ' o';
            const u = ['Ko', 'Mo', 'Go', 'To'];
            let i = -1;
            do { n /= 1024; i++; } while (n >= 1024 && i < u.length - 1);
            return n.toFixed(n >= 100 ? 0 : 1).replace('.', ',') + ' ' + u[i];
        },
        fmtDate(iso) {
            if (!iso) return '—';
            const d = new Date(iso);
            if (isNaN(d)) return '—';
            return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
        },
        fmtDateTime(iso) {
            if (!iso) return '—';
            const d = new Date(iso);
            if (isNaN(d)) return '—';
            return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        },
        monthLabel(iso) {
            const d = new Date(iso);
            if (isNaN(d)) return 'Sans date';
            const s = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
            return s.charAt(0).toUpperCase() + s.slice(1);
        },
        fmtDuration(sec) {
            sec = Math.max(0, Math.round(Number(sec) || 0));
            const m = Math.floor(sec / 60), s = sec % 60;
            return m + ':' + String(s).padStart(2, '0');
        },
        ago(iso) {
            const d = new Date(iso);
            if (isNaN(d)) return '';
            const diff = (Date.now() - d.getTime()) / 1000;
            if (diff < 60) return 'à l’instant';
            if (diff < 3600) return 'il y a ' + Math.floor(diff / 60) + ' min';
            if (diff < 86400) return 'il y a ' + Math.floor(diff / 3600) + ' h';
            if (diff < 86400 * 30) return 'il y a ' + Math.floor(diff / 86400) + ' j';
            return util.fmtDate(iso);
        },
        initials(name) {
            const p = String(name || '?').trim().split(/\s+/).filter(Boolean);
            if (!p.length) return '?';
            return ((p[0][0] || '') + (p[1] ? p[1][0] : (p[0][1] || ''))).toUpperCase();
        },
        hashColor(str) {
            let h = 0;
            const s = String(str || '');
            for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
            return 'hsl(' + h + ',58%,56%)';
        },
        hostname(url) {
            try { return new URL(util.safeUrl(url)).hostname.replace(/^www\./, ''); } catch (e) { return String(url || ''); }
        },
        safeUrl(u) {
            const s = String(u || '').trim();
            if (!s) return '';
            if (/^(https?:|mailto:|tel:)/i.test(s)) return s;
            return 'https://' + s;
        },
        debounce(fn, ms) {
            let t = null;
            return function () {
                const a = arguments;
                clearTimeout(t);
                t = setTimeout(() => fn.apply(null, a), ms);
            };
        },
        download(blobOrText, filename, mime) {
            const blob = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type: mime || 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
        },
        async copy(text, clearAfterMs) {
            try {
                await navigator.clipboard.writeText(text);
                if (clearAfterMs) {
                    setTimeout(() => { try { navigator.clipboard.writeText(' '); } catch (e) {} }, clearAfterMs);
                }
                return true;
            } catch (e) {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                let ok = false;
                try { ok = document.execCommand('copy'); } catch (e2) {}
                ta.remove();
                return ok;
            }
        },
        b64(buf) {
            const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
            let s = '';
            for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
            return btoa(s);
        },
        unb64(str) {
            const s = atob(str);
            const u = new Uint8Array(s.length);
            for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
            return u;
        },
        randomB64(n) { return util.b64(crypto.getRandomValues(new Uint8Array(n || 16))); },
        splitTags(str) {
            return String(str || '').split(',').map(s => s.trim()).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
        },
        fileKind(file) {
            const t = (file.type || '').toLowerCase();
            const n = (file.name || '').toLowerCase();
            if (t.startsWith('image/')) return 'image';
            if (t.startsWith('video/')) return 'video';
            if (t.startsWith('audio/')) return 'audio';
            if (t === 'application/pdf' || /\.pdf$/.test(n)) return 'pdf';
            if (/\.(zip|rar|7z|tar|gz)$/.test(n)) return 'archive';
            if (/\.(doc|docx|odt|rtf|txt|md)$/.test(n) || t.startsWith('text/')) return 'doc';
            if (/\.(xls|xlsx|csv|ods)$/.test(n)) return 'sheet';
            if (/\.(ppt|pptx|odp|key)$/.test(n)) return 'slide';
            return 'other';
        },
        $(sel, root) { return (root || document).querySelector(sel); },
        $all(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
    };
    V.util = util;
    const { esc, uid, now, fmtBytes, fmtDate } = util;

    // ======================================================================
    // 3. STOCKAGE BINAIRE (IndexedDB) — photos, vidéos, fichiers, miniatures
    // ======================================================================
    let dbPromise = null;
    function openDb() {
        if (dbPromise) return dbPromise;
        dbPromise = new Promise((resolve, reject) => {
            if (!window.indexedDB) { reject(new Error('IndexedDB indisponible')); return; }
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
        return dbPromise;
    }
    function dbTx(mode, fn) {
        return openDb().then(db => new Promise((resolve, reject) => {
            const t = db.transaction(STORE, mode);
            const req = fn(t.objectStore(STORE));
            t.oncomplete = () => resolve(req ? req.result : undefined);
            t.onerror = () => reject(t.error);
            t.onabort = () => reject(t.error);
        }));
    }
    const blobs = {
        cache: new Map(),
        put(key, blob) { return dbTx('readwrite', s => s.put(blob, key)); },
        get(key) { return dbTx('readonly', s => s.get(key)); },
        async del(key) {
            if (this.cache.has(key)) { try { URL.revokeObjectURL(this.cache.get(key)); } catch (e) {} this.cache.delete(key); }
            try { await dbTx('readwrite', s => s.delete(key)); } catch (e) {}
        },
        async url(key) {
            if (!key) return '';
            if (this.cache.has(key)) return this.cache.get(key);
            try {
                const b = await this.get(key);
                if (!b) return '';
                const u = URL.createObjectURL(b);
                this.cache.set(key, u);
                return u;
            } catch (e) { return ''; }
        }
    };
    V.blobs = blobs;

    // Hydrate les éléments [data-bkey] avec l'URL objet correspondante
    V.hydrate = async function (root) {
        const nodes = util.$all('[data-bkey]', root || document).filter(n => !n.dataset.bdone);
        await Promise.all(nodes.map(async n => {
            n.dataset.bdone = '1';
            const u = await blobs.url(n.dataset.bkey);
            if (!u) return;
            if (n.tagName === 'IMG' || n.tagName === 'VIDEO' || n.tagName === 'AUDIO') n.src = u;
            else n.style.backgroundImage = 'url("' + u + '")';
            n.classList.add('is-loaded');
        }));
    };

    // ======================================================================
    // 4. CRYPTOGRAPHIE (PBKDF2 + AES-GCM) — mots de passe & verrous d'albums
    // ======================================================================
    const enc = new TextEncoder();
    const dec = new TextDecoder();
    const ITER = 210000;
    function needCrypto() {
        if (!window.crypto || !crypto.subtle) throw new Error('Chiffrement indisponible (contexte non sécurisé).');
    }
    const vcrypto = {
        async aesKey(password, saltB64) {
            needCrypto();
            const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
            return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: util.unb64(saltB64), iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
        },
        async encrypt(key, obj) {
            const iv = crypto.getRandomValues(new Uint8Array(12));
            const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
            return { iv: util.b64(iv), data: util.b64(ct) };
        },
        async decrypt(key, payload) {
            const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: util.unb64(payload.iv) }, key, util.unb64(payload.data));
            return JSON.parse(dec.decode(pt));
        },
        async hash(password, saltB64) {
            needCrypto();
            const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
            const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: util.unb64(saltB64), iterations: ITER, hash: 'SHA-256' }, base, 256);
            return util.b64(bits);
        },
        strength(pw) {
            pw = String(pw || '');
            if (!pw) return { score: 0, label: 'Vide', pct: 0, color: '#5f6368' };
            let pool = 0;
            if (/[a-z]/.test(pw)) pool += 26;
            if (/[A-Z]/.test(pw)) pool += 26;
            if (/\d/.test(pw)) pool += 10;
            if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
            let bits = pw.length * Math.log2(Math.max(pool, 2));
            if (/^(.)\1+$/.test(pw)) bits *= 0.2;
            if (/(0123|1234|2345|3456|4567|5678|6789|abcd|azerty|qwerty|password|motdepasse|admin|letmein)/i.test(pw)) bits *= 0.55;
            const uniq = new Set(pw.split('')).size;
            if (uniq < pw.length / 2) bits *= 0.75;
            let score = 0;
            if (bits >= 28) score = 1;
            if (bits >= 45) score = 2;
            if (bits >= 62) score = 3;
            if (bits >= 82) score = 4;
            const L = [['Très faible', '#f28b82'], ['Faible', '#f6a56b'], ['Moyen', '#fdd663'], ['Fort', '#a8d98a'], ['Excellent', '#81c995']];
            return { score, label: L[score][0], color: L[score][1], pct: Math.min(100, Math.round((score + 0.4) / 4.4 * 100)), bits: Math.round(bits) };
        }
    };
    V.crypto = vcrypto;

    // ======================================================================
    // 5. ÉTAT PERSISTANT
    // ======================================================================
    function seedState() {
        const t = now();
        return {
            version: 1,
            createdAt: t,
            albums: [],
            media: [],
            folders: [
                { id: 'fld_docs', name: 'Documents', parentId: null, color: '#8ab4f8', createdAt: t },
                { id: 'fld_contrats', name: 'Contrats & Administratif', parentId: null, color: '#fdd663', createdAt: t },
                { id: 'fld_factures', name: 'Factures', parentId: null, color: '#81c995', createdAt: t },
                { id: 'fld_modeles', name: 'Modèles & Templates', parentId: null, color: '#c58af9', createdAt: t }
            ],
            files: [],
            contacts: [
                { id: 'ctc_demo1', first: 'Camille', last: 'Laurent', company: 'Studio Horizon', role: 'Directrice', email: 'camille@studio-horizon.fr', phone: '+33 6 77 19 32 04', address: 'Paris 8e', website: 'studio-horizon.fr', birthday: '', group: 'Clients', tags: ['VIP'], notes: 'Contact principal du studio.', fav: true, createdAt: t },
                { id: 'ctc_demo2', first: 'Mehdi', last: 'Kassim', company: 'Atelier Nord', role: 'Fournisseur', email: 'm.kassim@atelier-nord.fr', phone: '+33 6 12 45 78 90', address: 'Lille', website: '', birthday: '', group: 'Fournisseurs', tags: [], notes: '', fav: false, createdAt: t }
            ],
            links: [
                { id: 'lnk_d1', title: 'Google Drive', url: 'https://drive.google.com', category: 'Cloud', tags: ['stockage'], notes: 'Documents partagés', pinned: true, clicks: 0, createdAt: t },
                { id: 'lnk_d2', title: 'Canva', url: 'https://www.canva.com', category: 'Design', tags: ['visuels'], notes: '', pinned: true, clicks: 0, createdAt: t },
                { id: 'lnk_d3', title: 'Figma', url: 'https://www.figma.com', category: 'Design', tags: [], notes: '', pinned: false, clicks: 0, createdAt: t },
                { id: 'lnk_d4', title: 'YouTube Studio', url: 'https://studio.youtube.com', category: 'Contenu', tags: [], notes: '', pinned: false, clicks: 0, createdAt: t }
            ],
            resources: [
                { id: 'res_d1', title: 'Guide complet du design system', type: 'Article', status: 'À explorer', priority: 2, url: 'https://m3.material.io', notes: 'Référence pour les composants.', tags: ['design'], createdAt: t },
                { id: 'res_d2', title: 'Deep Work — Cal Newport', type: 'Livre', status: 'En cours', priority: 3, url: '', notes: 'Chapitres 3 à 5 cette semaine.', tags: ['focus'], createdAt: t },
                { id: 'res_d3', title: 'Template devis premium', type: 'Template', status: 'Terminé', priority: 1, url: '', notes: '', tags: [], createdAt: t }
            ],
            vault: { setup: false, salt: '', verifier: null, entries: [] },
            prefs: { gridSize: 210, autoLockMin: 5, mediaSort: 'newest' },
            legacyMigrated: false
        };
    }

    function loadState() {
        let st = null;
        try { st = JSON.parse(localStorage.getItem(META_KEY) || 'null'); } catch (e) { st = null; }
        if (!st || typeof st !== 'object') st = seedState();
        ['albums', 'media', 'folders', 'files', 'contacts', 'links', 'resources'].forEach(k => { if (!Array.isArray(st[k])) st[k] = []; });
        if (!st.vault || typeof st.vault !== 'object') st.vault = { setup: false, salt: '', verifier: null, entries: [] };
        if (!Array.isArray(st.vault.entries)) st.vault.entries = [];
        st.prefs = Object.assign({ gridSize: 210, autoLockMin: 5, mediaSort: 'newest' }, st.prefs || {});
        return st;
    }

    function migrateLegacyGallery() {
        const st = V.state;
        if (st.legacyMigrated) return;
        st.legacyMigrated = true;
        let g = null;
        try { if (typeof appData !== 'undefined' && appData && appData.gallery) g = appData.gallery; } catch (e) {}
        if (g && Array.isArray(g.items) && g.items.length) {
            const map = {};
            (g.albums || []).forEach(a => {
                const id = 'alb_' + a.id;
                map[a.id] = id;
                if (!st.albums.some(x => x.id === id)) {
                    st.albums.push({ id, name: a.name, desc: a.desc || '', icon: '🖼️', color: '#8ab4f8', coverId: '', locked: false, createdAt: now() });
                }
            });
            g.items.forEach(it => {
                if (!it.url) return;
                st.media.push({
                    id: uid('med'), kind: it.type === 'video' ? 'video' : 'image', name: it.title || 'Média', ext: true, url: it.url,
                    size: 0, mime: '', albumIds: map[it.albumId] ? [map[it.albumId]] : [],
                    tags: util.splitTags(it.tags), fav: false, desc: it.desc || '', addedAt: now(), takenAt: it.date ? new Date(it.date).toISOString() : now()
                });
            });
        }
        if (!st.albums.length) {
            st.albums.push({ id: 'alb_voyages', name: 'Voyages & Souvenirs', desc: 'Vos plus beaux moments', icon: '✈️', color: '#8ab4f8', coverId: '', locked: false, createdAt: now() });
            st.albums.push({ id: 'alb_inspiration', name: 'Inspiration & Vision', desc: 'Idées, moodboards et objectifs', icon: '✨', color: '#c58af9', coverId: '', locked: false, createdAt: now() });
        }
    }

    V.save = function () {
        try {
            localStorage.setItem(META_KEY, JSON.stringify(V.state));
        } catch (e) {
            V.ui.toast('Mémoire locale pleine : exportez une sauvegarde puis libérez de la place.', 'error');
        }
    };

    V.commit = function (keepScroll) {
        V.save();
        V.renderNav();
        V.renderTop();
        V.renderContent(keepScroll !== false);
    };

    // Purge automatique de la corbeille (> 30 jours)
    async function purgeOldTrash() {
        const st = V.state;
        const limit = Date.now() - TRASH_DAYS * 86400000;
        const old = x => x.trashedAt && new Date(x.trashedAt).getTime() < limit;
        const oldMedia = st.media.filter(old);
        const oldFiles = st.files.filter(old);
        for (const m of oldMedia) { await blobs.del('m_' + m.id); await blobs.del('th_' + m.id); }
        for (const f of oldFiles) { await blobs.del('f_' + f.id); }
        if (oldMedia.length || oldFiles.length) {
            st.media = st.media.filter(x => !old(x));
            st.files = st.files.filter(x => !old(x));
        }
        st.folders = st.folders.filter(x => !old(x));
    }

    // ======================================================================
    // 6. INTERFACE : TOASTS, MODALES, CONFIRMATIONS, PROMPT MOT DE PASSE
    // ======================================================================
    const ui = { _cbs: {}, _toastTimer: null };
    V.ui = ui;

    function portal() {
        let p = document.getElementById('vltPortal');
        if (!p) {
            p = document.createElement('div');
            p.id = 'vltPortal';
            p.className = 'vlt-portal';
            document.body.appendChild(p);
        }
        return p;
    }
    ui.portal = portal;

    ui.toast = function (msg, type) {
        let host = document.getElementById('vltToastHost');
        if (!host) {
            host = document.createElement('div');
            host.id = 'vltToastHost';
            host.className = 'vlt-toast-host vlt-portal';
            document.body.appendChild(host);
        }
        const el = document.createElement('div');
        el.className = 'vlt-toast is-' + (type || 'success');
        el.innerHTML = ic(type === 'error' ? 'x' : (type === 'info' ? 'info' : 'check'), 15) + '<span>' + esc(msg) + '</span>';
        host.appendChild(el);
        requestAnimationFrame(() => el.classList.add('is-in'));
        setTimeout(() => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 260); }, 3200);
    };

    ui.cb = function (fn) {
        const id = uid('cb');
        ui._cbs[id] = fn;
        return id;
    };
    ui.run = function (id, arg) {
        const fn = ui._cbs[id];
        if (typeof fn === 'function') return fn(arg);
    };

    ui.modal = function (opts) {
        ui.closeModal();
        const p = portal();
        const wrap = document.createElement('div');
        wrap.id = 'vltModal';
        wrap.className = 'vlt-overlay';
        wrap.addEventListener('mousedown', ev => { if (ev.target === wrap && !opts.sticky) ui.closeModal(); });
        wrap.innerHTML = `
            <div class="vlt-modal ${opts.wide ? 'is-wide' : ''} ${opts.cls || ''}" role="dialog" aria-modal="true">
                <div class="vlt-modal-head">
                    <div class="vlt-modal-title">${opts.icon ? ic(opts.icon, 18) : ''}<span>${esc(opts.title || '')}</span></div>
                    <button type="button" class="vlt-icon-btn" onclick="MRVault.ui.closeModal()" title="Fermer (Échap)">${ic('x', 16)}</button>
                </div>
                <div class="vlt-modal-body">${opts.body || ''}</div>
                ${opts.footer ? `<div class="vlt-modal-foot">${opts.footer}</div>` : ''}
            </div>`;
        p.appendChild(wrap);
        requestAnimationFrame(() => wrap.classList.add('is-in'));
        const first = wrap.querySelector('[data-autofocus]') || wrap.querySelector('input:not([type=hidden]):not([type=checkbox]),textarea,select');
        if (first) setTimeout(() => { try { first.focus(); } catch (e) {} }, 60);
        if (typeof opts.onOpen === 'function') opts.onOpen(wrap);
        return wrap;
    };
    ui.closeModal = function () {
        const m = document.getElementById('vltModal');
        if (m) m.remove();
    };
    ui.isModalOpen = function () { return !!document.getElementById('vltModal'); };

    ui.confirm = function (o) {
        const id = ui.cb(() => { ui.closeModal(); if (o.onConfirm) o.onConfirm(); });
        ui.modal({
            title: o.title || 'Confirmer', icon: o.danger ? 'trash' : 'info', cls: 'is-small',
            body: `<p class="vlt-modal-text">${o.message || ''}</p>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button>
                     <button type="button" class="vlt-btn ${o.danger ? 'vlt-btn-danger-solid' : 'vlt-btn-primary'}" data-autofocus onclick="MRVault.ui.run('${id}')">${esc(o.confirmLabel || 'Confirmer')}</button>`
        });
    };

    // Fenêtre de saisie d'un mot de passe (déverrouillage / création)
    ui.askPassword = function (o) {
        const id = ui.cb(async () => {
            const pw = (document.getElementById('vltAskPw') || {}).value || '';
            const pw2 = document.getElementById('vltAskPw2');
            const err = document.getElementById('vltAskErr');
            if (!pw) { err.textContent = 'Saisissez un mot de passe.'; return; }
            if (o.confirm && pw2 && pw2.value !== pw) { err.textContent = 'Les deux mots de passe ne correspondent pas.'; return; }
            if (o.confirm && pw.length < 6) { err.textContent = 'Minimum 6 caractères.'; return; }
            err.textContent = '';
            const btn = document.getElementById('vltAskBtn');
            if (btn) { btn.disabled = true; btn.textContent = 'Vérification…'; }
            let ok = false;
            try { ok = await o.onSubmit(pw); } catch (e) { ok = false; }
            if (ok) {
                ui.closeModal();
                if (o.then) o.then(pw);
            } else {
                if (btn) { btn.disabled = false; btn.textContent = o.submitLabel || 'Valider'; }
                err.textContent = o.error || 'Mot de passe incorrect.';
                const inp = document.getElementById('vltAskPw');
                if (inp) { inp.value = ''; inp.focus(); }
            }
        });
        ui.modal({
            title: o.title || 'Mot de passe requis', icon: 'lock', cls: 'is-small',
            body: `
                ${o.message ? `<p class="vlt-modal-text">${o.message}</p>` : ''}
                <div class="vlt-field"><label class="vlt-label">${esc(o.label || 'Mot de passe')}</label>
                    <input id="vltAskPw" type="password" class="vlt-input" autocomplete="off" data-autofocus onkeydown="if(event.key==='Enter'){MRVault.ui.run('${id}')}"></div>
                ${o.confirm ? `<div class="vlt-field"><label class="vlt-label">Confirmer le mot de passe</label>
                    <input id="vltAskPw2" type="password" class="vlt-input" autocomplete="off" onkeydown="if(event.key==='Enter'){MRVault.ui.run('${id}')}"></div>` : ''}
                <div id="vltAskErr" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button>
                     <button type="button" id="vltAskBtn" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.run('${id}')">${esc(o.submitLabel || 'Valider')}</button>`
        });
    };

    ui.val = function (id) {
        const el = document.getElementById(id);
        return el ? String(el.value || '').trim() : '';
    };

    // Menu contextuel simple (dropdown ancré)
    ui.menu = function (ev, items) {
        if (ev) { ev.stopPropagation(); ev.preventDefault(); }
        ui.closeMenu();
        const m = document.createElement('div');
        m.id = 'vltCtxMenu';
        m.className = 'vlt-ctx';
        m.innerHTML = items.map(it => it === '-' ? '<div class="vlt-ctx-sep"></div>' :
            `<button type="button" class="vlt-ctx-item ${it.danger ? 'is-danger' : ''}" onclick="MRVault.ui.run('${ui.cb(it.fn)}');MRVault.ui.closeMenu();">${it.icon ? ic(it.icon, 15) : ''}<span>${esc(it.label)}</span></button>`).join('');
        portal().appendChild(m);
        const r = ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect ? ev.currentTarget.getBoundingClientRect() : { left: (ev && ev.clientX) || 200, bottom: (ev && ev.clientY) || 200, right: 0 };
        const mw = m.offsetWidth, mh = m.offsetHeight;
        let x = r.left, y = r.bottom + 4;
        if (x + mw > window.innerWidth - 8) x = window.innerWidth - mw - 8;
        if (y + mh > window.innerHeight - 8) y = Math.max(8, (r.top || y) - mh - 8);
        m.style.left = Math.max(8, x) + 'px';
        m.style.top = y + 'px';
    };
    ui.closeMenu = function () {
        const m = document.getElementById('vltCtxMenu');
        if (m) m.remove();
    };

    // Bandeau de progression d'import
    ui.progress = function (label, done, total) {
        let bar = document.getElementById('vltProgress');
        if (done >= total) { if (bar) bar.remove(); return; }
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'vltProgress';
            bar.className = 'vlt-progress vlt-portal';
            document.body.appendChild(bar);
        }
        const pct = Math.round((done / Math.max(1, total)) * 100);
        bar.innerHTML = `<div class="vlt-progress-top"><span>${esc(label)}</span><strong>${done}/${total}</strong></div>
            <div class="vlt-progress-track"><div class="vlt-progress-fill" style="width:${pct}%"></div></div>`;
    };

    // ======================================================================
    // 7. NAVIGATION & COQUE
    // ======================================================================
    const NAV = [
        { id: 'overview', label: 'Aperçu', icon: 'home', group: '' },
        { id: 'gallery', label: 'Photothèque', icon: 'image', group: 'Médias', count: () => V.state.media.filter(m => !m.trashedAt).length },
        { id: 'albums', label: 'Albums', icon: 'album', group: 'Médias', count: () => V.state.albums.length },
        { id: 'passwords', label: 'Coffre-fort', icon: 'shield', group: 'Sécurité', badge: () => (V.session.key ? 'ouvert' : 'verrouillé') },
        { id: 'contacts', label: 'Contacts', icon: 'users', group: 'Organisation', count: () => V.state.contacts.length },
        { id: 'drive', label: 'Fichiers & Dossiers', icon: 'folder', group: 'Organisation', count: () => V.state.files.filter(f => !f.trashedAt).length },
        { id: 'links', label: 'Liens', icon: 'link', group: 'Organisation', count: () => V.state.links.length },
        { id: 'resources', label: 'Ressources', icon: 'bookmark', group: 'Organisation', count: () => V.state.resources.length },
        { id: 'trash', label: 'Corbeille', icon: 'trash', group: 'Système', count: () => trashCount() }
    ];
    V.NAV = NAV;

    function trashCount() {
        const st = V.state;
        return st.media.filter(x => x.trashedAt).length + st.files.filter(x => x.trashedAt).length + st.folders.filter(x => x.trashedAt).length;
    }

    function storageBreakdown() {
        const st = V.state;
        const live = x => !x.trashedAt;
        const photos = st.media.filter(m => live(m) && m.kind === 'image').reduce((s, m) => s + (m.size || 0), 0);
        const videos = st.media.filter(m => live(m) && m.kind === 'video').reduce((s, m) => s + (m.size || 0), 0);
        const files = st.files.filter(live).reduce((s, f) => s + (f.size || 0), 0);
        const trash = st.media.filter(m => m.trashedAt).reduce((s, m) => s + (m.size || 0), 0) + st.files.filter(f => f.trashedAt).reduce((s, f) => s + (f.size || 0), 0);
        return { photos, videos, files, trash, total: photos + videos + files + trash };
    }
    V.storageBreakdown = storageBreakdown;

    function refreshQuota() {
        if (navigator.storage && navigator.storage.estimate) {
            navigator.storage.estimate().then(e => {
                V.quota = { usage: e.usage || 0, quota: e.quota || 0 };
                if (document.getElementById('vltSide')) V.renderNav();
            }).catch(() => {});
        }
    }

    function shellHtml() {
        return `
        <div class="vlt-root" id="vltRoot">
            <aside class="vlt-side" id="vltSide"></aside>
            <section class="vlt-main" id="vltMain">
                <header class="vlt-top">
                    <div class="vlt-top-title" id="vltTitle"></div>
                    <div class="vlt-search">
                        ${ic('search', 16)}
                        <input id="vltSearch" type="text" autocomplete="off" placeholder="Rechercher partout : photos, albums, mots de passe, contacts, fichiers, liens…" oninput="MRVault.setQuery(this.value)">
                        <button type="button" class="vlt-search-clear" id="vltSearchClear" onclick="MRVault.setQuery('', true)" title="Effacer la recherche" style="display:none;">${ic('x', 13)}</button>
                    </div>
                    <div class="vlt-top-actions" id="vltTopActions"></div>
                </header>
                <div class="vlt-content" id="vltContent"></div>
                <div class="vlt-dropzone" id="vltDrop">
                    <div class="vlt-dropzone-card">${ic('upload', 40)}<strong>Déposez vos fichiers ici</strong><span>Photos et vidéos → Photothèque · Autres fichiers → Dossiers</span></div>
                </div>
            </section>
            <input type="file" id="vltFileMedia" multiple accept="image/*,video/*" hidden>
            <input type="file" id="vltFileDrive" multiple hidden>
            <input type="file" id="vltFileContacts" accept=".vcf,.csv,text/vcard,text/csv" hidden>
            <input type="file" id="vltFileBackup" accept=".json,application/json" hidden>
        </div>`;
    }

    V.renderNav = function () {
        const el = document.getElementById('vltSide');
        if (!el) return;
        const U = V.U;
        const groups = [];
        NAV.forEach(n => {
            let g = groups.find(x => x.name === n.group);
            if (!g) { g = { name: n.group, items: [] }; groups.push(g); }
            g.items.push(n);
        });
        const sb = storageBreakdown();
        const total = V.quota.quota || (5 * 1024 * 1024 * 1024);
        const used = Math.max(V.quota.usage || 0, sb.total);
        const pct = Math.min(100, Math.max(sb.total > 0 ? 2 : 0, (used / total) * 100));
        const segPct = v => (sb.total ? (v / sb.total) * pct : 0);

        el.innerHTML = `
            <div class="vlt-brand">
                <div class="vlt-brand-mark">${ic('cloud', 20)}</div>
                <div><div class="vlt-brand-name">Stockage principal</div><div class="vlt-brand-sub">Cloud privé · My Reality</div></div>
            </div>
            <div class="vlt-new-wrap">
                <button type="button" class="vlt-new-btn" onclick="MRVault.toggleNew(event)">${ic('plus', 18)}<span>Nouveau</span></button>
                <div class="vlt-new-menu" id="vltNewMenu">
                    <button type="button" onclick="MRVault.newItem('media')">${ic('image', 16)}<span>Importer photos / vidéos</span></button>
                    <button type="button" onclick="MRVault.newItem('album')">${ic('album', 16)}<span>Nouvel album</span></button>
                    <div class="vlt-ctx-sep"></div>
                    <button type="button" onclick="MRVault.newItem('password')">${ic('key', 16)}<span>Nouveau mot de passe</span></button>
                    <button type="button" onclick="MRVault.newItem('contact')">${ic('user', 16)}<span>Nouveau contact</span></button>
                    <div class="vlt-ctx-sep"></div>
                    <button type="button" onclick="MRVault.newItem('folder')">${ic('folder', 16)}<span>Nouveau dossier</span></button>
                    <button type="button" onclick="MRVault.newItem('files')">${ic('upload', 16)}<span>Importer des fichiers</span></button>
                    <button type="button" onclick="MRVault.newItem('link')">${ic('link', 16)}<span>Nouveau lien</span></button>
                    <button type="button" onclick="MRVault.newItem('resource')">${ic('bookmark', 16)}<span>Nouvelle ressource</span></button>
                </div>
            </div>
            <nav class="vlt-nav">
                ${groups.map(g => `
                    ${g.name ? `<div class="vlt-nav-group">${esc(g.name)}</div>` : ''}
                    ${g.items.map(n => {
                        const cnt = n.count ? n.count() : null;
                        const bdg = n.badge ? n.badge() : null;
                        return `<button type="button" class="vlt-nav-item ${U.view === n.id ? 'is-active' : ''}" onclick="MRVault.go('${n.id}')">
                            ${ic(n.icon, 18)}<span class="vlt-nav-label">${esc(n.label)}</span>
                            ${bdg ? `<span class="vlt-nav-badge ${bdg === 'ouvert' ? 'is-open' : ''}">${esc(bdg)}</span>` : (cnt != null && cnt > 0 ? `<span class="vlt-nav-count">${cnt}</span>` : '')}
                        </button>`;
                    }).join('')}
                `).join('')}
            </nav>
            <div class="vlt-storage">
                <div class="vlt-storage-head">${ic('cloud', 15)}<span>Espace utilisé</span></div>
                <div class="vlt-storage-bar">
                    <span class="seg s-photos" style="width:${segPct(sb.photos)}%"></span>
                    <span class="seg s-videos" style="width:${segPct(sb.videos)}%"></span>
                    <span class="seg s-files" style="width:${segPct(sb.files)}%"></span>
                    <span class="seg s-trash" style="width:${segPct(sb.trash)}%"></span>
                </div>
                <div class="vlt-storage-text"><strong>${fmtBytes(sb.total)}</strong> de médias &amp; fichiers<br><span>Navigateur : ${fmtBytes(V.quota.usage || 0)} / ${V.quota.quota ? fmtBytes(V.quota.quota) : '—'}</span></div>
            </div>`;
    };

    V.renderTop = function () {
        const t = document.getElementById('vltTitle');
        const a = document.getElementById('vltTopActions');
        if (!t || !a) return;
        const view = V.views[V.U.q.trim() ? 'search' : V.U.view] || V.views.overview;
        const navItem = NAV.find(n => n.id === V.U.view);
        t.innerHTML = typeof view.title === 'function' ? view.title() : `<h1>${ic(navItem ? navItem.icon : 'home', 20)}<span>${esc(navItem ? navItem.label : 'Aperçu')}</span></h1>`;
        const locked = !!(V.session.key || V.session.unlocked.size);
        a.innerHTML = (typeof view.actions === 'function' ? view.actions() : '') + `
            <button type="button" class="vlt-icon-btn ${locked ? 'is-active' : ''}" onclick="MRVault.lockAll()" title="${locked ? 'Verrouiller le coffre et les albums' : 'Rien à verrouiller'}">${ic(locked ? 'unlock' : 'lock', 17)}</button>
            <button type="button" class="vlt-icon-btn" onclick="MRVault.openSettings()" title="Réglages & sauvegarde">${ic('settings', 17)}</button>`;
    };

    V.renderContent = function (keepScroll) {
        const el = document.getElementById('vltContent');
        if (!el) return;
        const sc = el.scrollTop;
        const searching = !!V.U.q.trim();
        const view = V.views[searching ? 'search' : V.U.view] || V.views.overview;
        el.innerHTML = view.render();
        V.hydrate(el);
        if (typeof view.after === 'function') view.after(el);
        el.scrollTop = keepScroll ? sc : 0;
    };

    V.render = async function () {
        const host = document.getElementById('tab-gallery');
        if (!host) return;
        if (!V.state) {
            V.state = loadState();
            migrateLegacyGallery();
            try { await purgeOldTrash(); } catch (e) {}
            V.save();
            refreshQuota();
        }
        if (!document.getElementById('vltRoot')) {
            host.innerHTML = shellHtml();
            bindShell();
        }
        V.renderNav();
        V.renderTop();
        V.renderContent(false);
    };

    V.go = function (view, opts) {
        const U = V.U;
        U.view = view;
        U.q = '';
        const inp = document.getElementById('vltSearch');
        if (inp) inp.value = '';
        const clr = document.getElementById('vltSearchClear');
        if (clr) clr.style.display = 'none';
        if (opts) Object.keys(opts).forEach(k => { U[k] = opts[k]; });
        if (view !== 'albums') U.albumId = null;
        if (V.media && V.media.resetSelection) V.media.resetSelection();
        ui.closeMenu();
        V.renderNav();
        V.renderTop();
        V.renderContent(false);
    };

    const runSearch = util.debounce(function () {
        V.renderTop();
        V.renderContent(false);
    }, 140);
    V.setQuery = function (q, clear) {
        V.U.q = String(q || '');
        const clr = document.getElementById('vltSearchClear');
        if (clr) clr.style.display = V.U.q ? 'flex' : 'none';
        if (clear) {
            const inp = document.getElementById('vltSearch');
            if (inp) inp.value = '';
        }
        runSearch();
    };

    V.toggleNew = function (ev) {
        if (ev) ev.stopPropagation();
        const m = document.getElementById('vltNewMenu');
        if (m) m.classList.toggle('is-open');
    };
    V.newItem = function (kind) {
        const m = document.getElementById('vltNewMenu');
        if (m) m.classList.remove('is-open');
        if (kind === 'media') { V.go('gallery'); V.media.pickFiles(); }
        else if (kind === 'album') { V.go('albums'); V.media.openAlbumModal(); }
        else if (kind === 'password') { V.go('passwords'); V.sec.newEntry(); }
        else if (kind === 'contact') { V.go('contacts'); V.contacts.openModal(); }
        else if (kind === 'folder') { V.go('drive'); V.drive.newFolder(); }
        else if (kind === 'files') { V.go('drive'); V.drive.pickFiles(); }
        else if (kind === 'link') { V.go('links'); V.links.openModal(); }
        else if (kind === 'resource') { V.go('resources'); V.res.openModal(); }
    };

    V.lockAll = function (auto) {
        const had = !!(V.session.key || V.session.unlocked.size);
        V.session.key = null;
        V.session.unlocked.clear();
        if (V.sec && V.sec.clearCache) V.sec.clearCache();
        if (V.media && V.media.closeLightbox) V.media.closeLightbox();
        ui.closeModal();
        if (document.getElementById('vltRoot')) {
            if (V.U.view === 'albums' && V.U.albumId) {
                const a = V.state.albums.find(x => x.id === V.U.albumId);
                if (a && a.locked) V.U.albumId = null;
            }
            V.commit(false);
        }
        if (auto) ui.toast('Verrouillage automatique après inactivité.', 'info');
        else ui.toast(had ? 'Coffre et albums verrouillés.' : 'Tout est déjà verrouillé.', 'info');
    };

    function bindShell() {
        const root = document.getElementById('vltRoot');
        const main = document.getElementById('vltMain');
        document.getElementById('vltFileMedia').addEventListener('change', e => { V.media.importFiles(e.target.files, { albumId: V.U.albumId }); e.target.value = ''; });
        document.getElementById('vltFileDrive').addEventListener('change', e => { V.drive.uploadFiles(e.target.files); e.target.value = ''; });
        document.getElementById('vltFileContacts').addEventListener('change', e => { V.contacts.importFile(e.target.files[0]); e.target.value = ''; });
        document.getElementById('vltFileBackup').addEventListener('change', e => { V.importBackup(e.target.files[0]); e.target.value = ''; });

        let dragDepth = 0;
        const hasFiles = ev => ev.dataTransfer && Array.from(ev.dataTransfer.types || []).indexOf('Files') >= 0;
        main.addEventListener('dragenter', ev => { if (!hasFiles(ev)) return; dragDepth++; document.getElementById('vltDrop').classList.add('is-on'); });
        main.addEventListener('dragover', ev => { if (hasFiles(ev)) ev.preventDefault(); });
        main.addEventListener('dragleave', ev => { if (!hasFiles(ev)) return; dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) document.getElementById('vltDrop').classList.remove('is-on'); });
        main.addEventListener('drop', ev => {
            if (!hasFiles(ev)) return;
            ev.preventDefault();
            dragDepth = 0;
            document.getElementById('vltDrop').classList.remove('is-on');
            const all = Array.from(ev.dataTransfer.files || []);
            const mediaFiles = all.filter(f => /^(image|video)\//.test(f.type));
            const others = all.filter(f => !/^(image|video)\//.test(f.type));
            if (V.U.view === 'drive') { V.drive.uploadFiles(all); return; }
            if (mediaFiles.length) V.media.importFiles(mediaFiles, { albumId: V.U.albumId });
            if (others.length) V.drive.uploadFiles(others, { root: true });
        });
    }

    // Clavier : Échap (capture pour devancer le plein écran), flèches du visualiseur
    window.addEventListener('keydown', function (ev) {
        const tab = document.getElementById('tab-gallery');
        if (!tab || !tab.classList.contains('active')) return;
        const lb = V.media && V.media.lbOpen && V.media.lbOpen();
        if (ev.key === 'Escape') {
            if (document.getElementById('vltCtxMenu')) { ui.closeMenu(); ev.stopPropagation(); return; }
            if (ui.isModalOpen()) { ui.closeModal(); ev.stopPropagation(); return; }
            if (lb) { V.media.closeLightbox(); ev.stopPropagation(); return; }
            return;
        }
        if (lb && !ui.isModalOpen()) {
            const tag = (document.activeElement && document.activeElement.tagName) || '';
            if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
            if (ev.key === 'ArrowRight') { V.media.lbNav(1); ev.preventDefault(); }
            else if (ev.key === 'ArrowLeft') { V.media.lbNav(-1); ev.preventDefault(); }
            else if (ev.key === ' ' && V.media.lbToggleSlideshow) { V.media.lbToggleSlideshow(); ev.preventDefault(); }
        }
    }, true);

    document.addEventListener('click', function (ev) {
        const m = document.getElementById('vltNewMenu');
        if (m && m.classList.contains('is-open') && !ev.target.closest('.vlt-new-wrap')) m.classList.remove('is-open');
        const c = document.getElementById('vltCtxMenu');
        if (c && !ev.target.closest('#vltCtxMenu')) c.remove();
    });

    // Verrouillage automatique sur inactivité
    ['mousemove', 'keydown', 'click', 'touchstart', 'wheel'].forEach(evn => document.addEventListener(evn, () => { V.session.last = Date.now(); }, { passive: true }));
    setInterval(function () {
        if (!V.state) return;
        const min = Number(V.state.prefs.autoLockMin) || 0;
        if (!min) return;
        if (!(V.session.key || V.session.unlocked.size)) return;
        if (Date.now() - V.session.last > min * 60000) V.lockAll(true);
    }, 10000);

    // ======================================================================
    // 8. VUE : APERÇU
    // ======================================================================
    V.views.overview = {
        title() { return `<h1>${ic('home', 20)}<span>Aperçu de votre espace</span></h1>`; },
        render() {
            const st = V.state;
            const liveMedia = st.media.filter(m => !m.trashedAt);
            const photos = liveMedia.filter(m => m.kind === 'image').length;
            const videos = liveMedia.filter(m => m.kind === 'video').length;
            const sb = storageBreakdown();
            const lockedAlbums = st.albums.filter(a => a.locked).length;
            const cards = [
                { v: 'gallery', label: 'Photos', val: photos, icon: 'image', c: '#8ab4f8' },
                { v: 'gallery', label: 'Vidéos', val: videos, icon: 'video', c: '#f28b82' },
                { v: 'albums', label: 'Albums', val: st.albums.length, icon: 'album', c: '#c58af9' },
                { v: 'passwords', label: 'Mots de passe', val: st.vault.entries.length, icon: 'key', c: '#81c995' },
                { v: 'contacts', label: 'Contacts', val: st.contacts.length, icon: 'users', c: '#fdd663' },
                { v: 'drive', label: 'Fichiers', val: st.files.filter(f => !f.trashedAt).length, icon: 'file', c: '#78d9ec' },
                { v: 'links', label: 'Liens', val: st.links.length, icon: 'link', c: '#f6a56b' },
                { v: 'resources', label: 'Ressources', val: st.resources.length, icon: 'bookmark', c: '#e8a0c8' }
            ];
            const recent = liveMedia.slice().sort((a, b) => String(b.addedAt).localeCompare(String(a.addedAt))).slice(0, 8)
                .filter(m => !(V.media && V.media.isHidden && V.media.isHidden(m)));
            const pinned = st.links.filter(l => l.pinned).slice(0, 6);
            const active = st.resources.filter(r => r.status === 'En cours').slice(0, 4);
            const favFiles = st.files.filter(f => f.fav && !f.trashedAt).slice(0, 4);
            const pct = v => (sb.total ? Math.round((v / sb.total) * 100) : 0);
            const vaultState = !st.vault.setup ? { t: 'Non configuré', d: 'Créez votre mot de passe maître pour chiffrer vos identifiants.', c: 'is-warn' } : (V.session.key ? { t: 'Déverrouillé', d: 'Session ouverte — se verrouille automatiquement après ' + (st.prefs.autoLockMin || '∞') + ' min d’inactivité.', c: 'is-ok' } : { t: 'Verrouillé', d: 'Chiffrement AES-256 actif — mot de passe maître requis.', c: 'is-ok' });

            return `
            <div class="vlt-page">
                <section class="vlt-hero">
                    <div class="vlt-hero-text">
                        <div class="vlt-hero-eyebrow">${ic('cloud', 14)}<span>Votre cloud personnel</span></div>
                        <h2>Tout votre univers, rangé et protégé au même endroit.</h2>
                        <p>Photos &amp; vidéos en albums personnalisés, coffre-fort chiffré, contacts, dossiers, liens et ressources — stockés localement sur votre appareil.</p>
                        <div class="vlt-hero-actions">
                            <button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.go('gallery');MRVault.media.pickFiles()">${ic('upload', 16)}<span>Importer des photos / vidéos</span></button>
                            <button type="button" class="vlt-btn" onclick="MRVault.go('passwords')">${ic('shield', 16)}<span>Ouvrir le coffre-fort</span></button>
                            <button type="button" class="vlt-btn" onclick="MRVault.go('drive');MRVault.drive.pickFiles()">${ic('folder', 16)}<span>Ajouter des fichiers</span></button>
                        </div>
                    </div>
                    <div class="vlt-hero-art" aria-hidden="true">
                        <div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div>
                        ${ic('cloud', 84, 'hero-cloud')}
                    </div>
                </section>

                <section class="vlt-stat-grid">
                    ${cards.map(c => `
                        <button type="button" class="vlt-stat" onclick="MRVault.go('${c.v}')" style="--c:${c.c}">
                            <span class="vlt-stat-ic">${ic(c.icon, 20)}</span>
                            <span class="vlt-stat-val">${c.val}</span>
                            <span class="vlt-stat-label">${c.label}</span>
                        </button>`).join('')}
                </section>

                <div class="vlt-grid-2">
                    <section class="vlt-card">
                        <div class="vlt-card-head"><h3>${ic('cloud', 17)}<span>Répartition du stockage</span></h3><span class="vlt-muted">${fmtBytes(sb.total)}</span></div>
                        <div class="vlt-bigbar">
                            <span class="seg s-photos" style="width:${pct(sb.photos)}%"></span>
                            <span class="seg s-videos" style="width:${pct(sb.videos)}%"></span>
                            <span class="seg s-files" style="width:${pct(sb.files)}%"></span>
                            <span class="seg s-trash" style="width:${pct(sb.trash)}%"></span>
                        </div>
                        <div class="vlt-legend">
                            <div><i class="dot s-photos"></i><span>Photos</span><b>${fmtBytes(sb.photos)}</b></div>
                            <div><i class="dot s-videos"></i><span>Vidéos</span><b>${fmtBytes(sb.videos)}</b></div>
                            <div><i class="dot s-files"></i><span>Fichiers</span><b>${fmtBytes(sb.files)}</b></div>
                            <div><i class="dot s-trash"></i><span>Corbeille</span><b>${fmtBytes(sb.trash)}</b></div>
                        </div>
                    </section>
                    <section class="vlt-card">
                        <div class="vlt-card-head"><h3>${ic('shield', 17)}<span>Sécurité</span></h3><button type="button" class="vlt-link-btn" onclick="MRVault.openSettings()">Réglages</button></div>
                        <div class="vlt-sec-row ${vaultState.c}">
                            <div class="vlt-sec-ic">${ic('shield', 20)}</div>
                            <div><strong>Coffre-fort : ${vaultState.t}</strong><p>${vaultState.d}</p></div>
                        </div>
                        <div class="vlt-sec-row is-ok">
                            <div class="vlt-sec-ic">${ic('lock', 20)}</div>
                            <div><strong>${lockedAlbums} album${lockedAlbums > 1 ? 's' : ''} protégé${lockedAlbums > 1 ? 's' : ''}</strong><p>Les albums verrouillés sont masqués de la photothèque tant qu’ils ne sont pas déverrouillés.</p></div>
                        </div>
                    </section>
                </div>

                <section class="vlt-card">
                    <div class="vlt-card-head"><h3>${ic('clock', 17)}<span>Ajouts récents</span></h3><button type="button" class="vlt-link-btn" onclick="MRVault.go('gallery')">Tout voir</button></div>
                    ${recent.length ? `<div class="vlt-strip">${recent.map(m => V.media.tileMini(m)).join('')}</div>` :
                        `<div class="vlt-empty-inline">${ic('image', 30)}<div><strong>Aucune photo ou vidéo pour l’instant</strong><span>Glissez-déposez vos fichiers n’importe où dans cette page.</span></div></div>`}
                </section>

                <div class="vlt-grid-3">
                    <section class="vlt-card">
                        <div class="vlt-card-head"><h3>${ic('link', 17)}<span>Liens épinglés</span></h3><button type="button" class="vlt-link-btn" onclick="MRVault.go('links')">Gérer</button></div>
                        <div class="vlt-mini-list">
                            ${pinned.map(l => `<a class="vlt-mini-row" href="${esc(util.safeUrl(l.url))}" target="_blank" rel="noopener noreferrer" onclick="MRVault.links.track('${l.id}')">${V.links.favicon(l, 22)}<span>${esc(l.title)}</span><em>${esc(util.hostname(l.url))}</em></a>`).join('') || '<div class="vlt-muted">Aucun lien épinglé.</div>'}
                        </div>
                    </section>
                    <section class="vlt-card">
                        <div class="vlt-card-head"><h3>${ic('bookmark', 17)}<span>Ressources en cours</span></h3><button type="button" class="vlt-link-btn" onclick="MRVault.go('resources')">Ouvrir</button></div>
                        <div class="vlt-mini-list">
                            ${active.map(r => `<div class="vlt-mini-row">${ic('bookmark', 16)}<span>${esc(r.title)}</span><em>${esc(r.type)}</em></div>`).join('') || '<div class="vlt-muted">Aucune ressource en cours.</div>'}
                        </div>
                    </section>
                    <section class="vlt-card">
                        <div class="vlt-card-head"><h3>${ic('star', 17)}<span>Fichiers favoris</span></h3><button type="button" class="vlt-link-btn" onclick="MRVault.go('drive')">Ouvrir</button></div>
                        <div class="vlt-mini-list">
                            ${favFiles.map(f => `<div class="vlt-mini-row">${V.drive.fileIcon(f, 16)}<span>${esc(f.name)}</span><em>${fmtBytes(f.size)}</em></div>`).join('') || '<div class="vlt-muted">Marquez des fichiers en favori pour les retrouver ici.</div>'}
                        </div>
                    </section>
                </div>
            </div>`;
        }
    };

    // ======================================================================
    // 9. VUE : RÉSULTATS DE RECHERCHE GLOBALE
    // ======================================================================
    V.views.search = {
        title() { return `<h1>${ic('search', 20)}<span>Résultats pour « ${esc(V.U.q.trim())} »</span></h1>`; },
        render() {
            const st = V.state;
            const q = V.U.q.trim().toLowerCase();
            const has = (...vals) => vals.some(v => String(v == null ? '' : v).toLowerCase().includes(q));
            const media = st.media.filter(m => !m.trashedAt && !V.media.isHidden(m) && has(m.name, m.desc, (m.tags || []).join(' '))).slice(0, 18);
            const albums = st.albums.filter(a => has(a.name, a.desc));
            const pw = (V.sec && V.sec.cacheList ? V.sec.cacheList() : []).filter(e => has(e.title, e.url, e.username, e.category));
            const contacts = st.contacts.filter(c => has(c.first, c.last, c.company, c.email, c.phone, c.group, (c.tags || []).join(' ')));
            const files = st.files.filter(f => !f.trashedAt && has(f.name, (f.tags || []).join(' ')));
            const folders = st.folders.filter(f => !f.trashedAt && has(f.name));
            const links = st.links.filter(l => has(l.title, l.url, l.category, l.notes, (l.tags || []).join(' ')));
            const res = st.resources.filter(r => has(r.title, r.type, r.notes, r.status, (r.tags || []).join(' ')));
            const total = media.length + albums.length + pw.length + contacts.length + files.length + folders.length + links.length + res.length;

            const section = (title, icon, body, count) => count ? `
                <section class="vlt-card"><div class="vlt-card-head"><h3>${ic(icon, 17)}<span>${title}</span></h3><span class="vlt-muted">${count}</span></div>${body}</section>` : '';

            return `
            <div class="vlt-page">
                ${total === 0 ? `<div class="vlt-empty">${ic('search', 44)}<strong>Aucun résultat</strong><span>Essayez un autre mot-clé. ${st.vault.setup && !V.session.key ? 'Déverrouillez le coffre-fort pour inclure vos mots de passe dans la recherche.' : ''}</span></div>` : ''}
                ${section('Photos & vidéos', 'image', `<div class="vlt-strip">${media.map(m => V.media.tileMini(m)).join('')}</div>`, media.length)}
                ${section('Albums', 'album', `<div class="vlt-mini-list">${albums.map(a => `<button type="button" class="vlt-mini-row is-btn" onclick="MRVault.media.openAlbum('${a.id}')"><span class="vlt-emoji">${esc(a.icon || '🖼️')}</span><span>${esc(a.name)}</span><em>${V.media.albumCount(a.id)} élément(s)</em></button>`).join('')}</div>`, albums.length)}
                ${section('Mots de passe', 'key', `<div class="vlt-mini-list">${pw.map(e => `<button type="button" class="vlt-mini-row is-btn" onclick="MRVault.go('passwords');MRVault.sec.select('${e.id}')">${ic(e.type === 'card' ? 'card' : (e.type === 'note' ? 'note' : 'key'), 16)}<span>${esc(e.title)}</span><em>${esc(e.username || util.hostname(e.url))}</em></button>`).join('')}</div>`, pw.length)}
                ${section('Contacts', 'users', `<div class="vlt-mini-list">${contacts.map(c => `<button type="button" class="vlt-mini-row is-btn" onclick="MRVault.go('contacts');MRVault.contacts.view('${c.id}')"><span class="vlt-av" style="background:${util.hashColor(c.first + c.last)}">${esc(util.initials(c.first + ' ' + c.last))}</span><span>${esc(c.first)} ${esc(c.last)}</span><em>${esc(c.company || c.email || '')}</em></button>`).join('')}</div>`, contacts.length)}
                ${section('Dossiers & fichiers', 'folder', `<div class="vlt-mini-list">${folders.map(f => `<button type="button" class="vlt-mini-row is-btn" onclick="MRVault.go('drive',{folderId:'${f.id}'})">${ic('folder', 16)}<span>${esc(f.name)}</span><em>Dossier</em></button>`).join('')}${files.map(f => `<button type="button" class="vlt-mini-row is-btn" onclick="MRVault.go('drive',{folderId:${f.folderId ? `'${f.folderId}'` : 'null'}})">${V.drive.fileIcon(f, 16)}<span>${esc(f.name)}</span><em>${fmtBytes(f.size)}</em></button>`).join('')}</div>`, folders.length + files.length)}
                ${section('Liens', 'link', `<div class="vlt-mini-list">${links.map(l => `<a class="vlt-mini-row" href="${esc(util.safeUrl(l.url))}" target="_blank" rel="noopener noreferrer" onclick="MRVault.links.track('${l.id}')">${V.links.favicon(l, 22)}<span>${esc(l.title)}</span><em>${esc(util.hostname(l.url))}</em></a>`).join('')}</div>`, links.length)}
                ${section('Ressources', 'bookmark', `<div class="vlt-mini-list">${res.map(r => `<button type="button" class="vlt-mini-row is-btn" onclick="MRVault.go('resources')">${ic('bookmark', 16)}<span>${esc(r.title)}</span><em>${esc(r.type)} · ${esc(r.status)}</em></button>`).join('')}</div>`, res.length)}
            </div>`;
        }
    };

    // ======================================================================
    // 10. VUE : CORBEILLE
    // ======================================================================
    V.trash = {
        restoreMedia(id) { const m = V.state.media.find(x => x.id === id); if (m) { delete m.trashedAt; V.commit(); ui.toast('Élément restauré.'); } },
        restoreFile(id) {
            const f = V.state.files.find(x => x.id === id);
            if (!f) return;
            delete f.trashedAt;
            if (f.folderId && !V.state.folders.some(x => x.id === f.folderId && !x.trashedAt)) f.folderId = null;
            V.commit();
            ui.toast('Fichier restauré.');
        },
        restoreFolder(id) {
            const f = V.state.folders.find(x => x.id === id);
            if (!f) return;
            delete f.trashedAt;
            if (f.parentId && !V.state.folders.some(x => x.id === f.parentId && !x.trashedAt)) f.parentId = null;
            V.commit();
            ui.toast('Dossier restauré.');
        },
        async purgeMedia(id) {
            await blobs.del('m_' + id); await blobs.del('th_' + id);
            V.state.media = V.state.media.filter(x => x.id !== id);
            V.state.albums.forEach(a => { if (a.coverId === id) a.coverId = ''; });
        },
        async purgeFile(id) { await blobs.del('f_' + id); V.state.files = V.state.files.filter(x => x.id !== id); },
        deleteOne(kind, id) {
            ui.confirm({
                title: 'Supprimer définitivement ?', danger: true, confirmLabel: 'Supprimer',
                message: 'Cet élément sera effacé pour toujours, sans possibilité de le récupérer.',
                onConfirm: async () => {
                    if (kind === 'media') await V.trash.purgeMedia(id);
                    else if (kind === 'file') await V.trash.purgeFile(id);
                    else V.state.folders = V.state.folders.filter(x => x.id !== id);
                    V.commit();
                    ui.toast('Supprimé définitivement.', 'info');
                }
            });
        },
        empty() {
            if (!trashCount()) return;
            ui.confirm({
                title: 'Vider la corbeille ?', danger: true, confirmLabel: 'Vider la corbeille',
                message: 'Tous les éléments de la corbeille seront supprimés définitivement.',
                onConfirm: async () => {
                    const st = V.state;
                    for (const m of st.media.filter(x => x.trashedAt)) await V.trash.purgeMedia(m.id);
                    for (const f of st.files.filter(x => x.trashedAt)) await V.trash.purgeFile(f.id);
                    st.folders = st.folders.filter(x => !x.trashedAt);
                    V.commit();
                    ui.toast('Corbeille vidée.', 'info');
                }
            });
        }
    };

    V.views.trash = {
        actions() {
            return trashCount() ? `<button type="button" class="vlt-btn vlt-btn-danger" onclick="MRVault.trash.empty()">${ic('trash', 15)}<span>Vider la corbeille</span></button>` : '';
        },
        render() {
            const st = V.state;
            const media = st.media.filter(x => x.trashedAt);
            const files = st.files.filter(x => x.trashedAt);
            const folders = st.folders.filter(x => x.trashedAt);
            if (!media.length && !files.length && !folders.length) {
                return `<div class="vlt-page"><div class="vlt-empty">${ic('trash', 48)}<strong>La corbeille est vide</strong><span>Les éléments supprimés restent récupérables ${TRASH_DAYS} jours avant effacement définitif.</span></div></div>`;
            }
            const daysLeft = x => Math.max(0, TRASH_DAYS - Math.floor((Date.now() - new Date(x.trashedAt).getTime()) / 86400000));
            const row = (icon, name, meta, x, kind, restoreFn) => `
                <div class="vlt-trash-row">
                    <div class="vlt-trash-ic">${icon}</div>
                    <div class="vlt-trash-main"><strong>${esc(name)}</strong><span>${meta} · supprimé ${util.ago(x.trashedAt)} · ${daysLeft(x)} j restants</span></div>
                    <button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.trash.${restoreFn}('${x.id}')">${ic('undo', 14)}<span>Restaurer</span></button>
                    <button type="button" class="vlt-btn vlt-btn-sm vlt-btn-danger" onclick="MRVault.trash.deleteOne('${kind}','${x.id}')">${ic('trash', 14)}<span>Supprimer</span></button>
                </div>`;
            return `
            <div class="vlt-page">
                <div class="vlt-banner">${ic('info', 16)}<span>Les éléments de la corbeille sont supprimés automatiquement après ${TRASH_DAYS} jours.</span></div>
                <div class="vlt-card vlt-card-flush">
                    ${folders.map(f => row(ic('folder', 20), f.name, 'Dossier', f, 'folder', 'restoreFolder')).join('')}
                    ${media.map(m => row(ic(m.kind === 'video' ? 'video' : 'image', 20), m.name, (m.kind === 'video' ? 'Vidéo' : 'Photo') + ' · ' + fmtBytes(m.size), m, 'media', 'restoreMedia')).join('')}
                    ${files.map(f => row(V.drive.fileIcon(f, 20), f.name, 'Fichier · ' + fmtBytes(f.size), f, 'file', 'restoreFile')).join('')}
                </div>
            </div>`;
        }
    };

    // ======================================================================
    // 11. RÉGLAGES & SAUVEGARDE
    // ======================================================================
    V.openSettings = function () {
        const p = V.state.prefs;
        const sb = storageBreakdown();
        ui.modal({
            title: 'Réglages du stockage', icon: 'settings', wide: true,
            body: `
                <div class="vlt-set-grid">
                    <section class="vlt-set-block">
                        <h4>${ic('lock', 16)}<span>Verrouillage automatique</span></h4>
                        <p>Le coffre-fort et les albums protégés se verrouillent après une période d’inactivité.</p>
                        <select id="vltSetLock" class="vlt-select" onchange="MRVault.setPref('autoLockMin', Number(this.value))">
                            ${[[1, '1 minute'], [5, '5 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, '1 heure'], [0, 'Jamais (déconseillé)']].map(o => `<option value="${o[0]}" ${Number(p.autoLockMin) === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}
                        </select>
                        <button type="button" class="vlt-btn vlt-btn-sm" onclick="MRVault.ui.closeModal();MRVault.lockAll()">${ic('lock', 14)}<span>Tout verrouiller maintenant</span></button>
                    </section>
                    <section class="vlt-set-block">
                        <h4>${ic('cloud', 16)}<span>Occupation</span></h4>
                        <p>${fmtBytes(sb.total)} de médias et fichiers stockés dans la base du navigateur (IndexedDB).</p>
                        <div class="vlt-set-stats">
                            <span><b>${V.state.media.length}</b> médias</span><span><b>${V.state.files.length}</b> fichiers</span><span><b>${V.state.vault.entries.length}</b> secrets chiffrés</span>
                        </div>
                    </section>
                    <section class="vlt-set-block">
                        <h4>${ic('download', 16)}<span>Sauvegarde</span></h4>
                        <p>Exporte toutes vos données organisées (albums, contacts, liens, ressources, dossiers, coffre-fort chiffré). Les fichiers binaires volumineux ne sont pas inclus.</p>
                        <div class="vlt-set-btns">
                            <button type="button" class="vlt-btn vlt-btn-sm vlt-btn-primary" onclick="MRVault.exportBackup()">${ic('download', 14)}<span>Exporter (.json)</span></button>
                            <button type="button" class="vlt-btn vlt-btn-sm" onclick="document.getElementById('vltFileBackup').click()">${ic('upload', 14)}<span>Importer une sauvegarde</span></button>
                        </div>
                    </section>
                    <section class="vlt-set-block is-danger">
                        <h4>${ic('trash', 16)}<span>Zone sensible</span></h4>
                        <p>Efface tout le contenu de ce module (médias, fichiers, contacts, liens, coffre-fort). Action irréversible.</p>
                        <button type="button" class="vlt-btn vlt-btn-sm vlt-btn-danger" onclick="MRVault.resetAll()">${ic('trash', 14)}<span>Réinitialiser le module</span></button>
                    </section>
                </div>`,
            footer: `<button type="button" class="vlt-btn vlt-btn-primary" onclick="MRVault.ui.closeModal()">Terminé</button>`
        });
    };

    V.setPref = function (k, v) {
        V.state.prefs[k] = v;
        V.save();
        ui.toast('Réglage enregistré.');
    };

    V.exportBackup = function () {
        const copy = JSON.parse(JSON.stringify(V.state));
        copy.media.forEach(m => { if (m.ext) return; });
        util.download(JSON.stringify({ app: 'my-reality-vault', exportedAt: now(), data: copy }, null, 2), 'my_reality_stockage_' + now().slice(0, 10) + '.json', 'application/json');
        ui.toast('Sauvegarde exportée.');
    };

    V.importBackup = function (file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(String(reader.result || '{}'));
                const data = parsed && parsed.data ? parsed.data : null;
                if (!data || !Array.isArray(data.albums)) throw new Error('format');
                ui.confirm({
                    title: 'Importer cette sauvegarde ?', confirmLabel: 'Remplacer mes données',
                    message: 'Vos données organisées actuelles seront remplacées. Les fichiers binaires déjà importés restent dans la base mais ne seront rattachés que s’ils portent les mêmes identifiants.',
                    onConfirm: () => {
                        V.state = Object.assign(seedState(), data);
                        ['albums', 'media', 'folders', 'files', 'contacts', 'links', 'resources'].forEach(k => { if (!Array.isArray(V.state[k])) V.state[k] = []; });
                        V.state.legacyMigrated = true;
                        V.lockAll();
                        V.commit(false);
                        ui.toast('Sauvegarde importée.');
                    }
                });
            } catch (e) {
                ui.toast('Fichier de sauvegarde invalide.', 'error');
            }
        };
        reader.readAsText(file);
    };

    V.resetAll = function () {
        ui.closeModal();
        const id = ui.cb(async () => {
            if (ui.val('vltResetConfirm') !== 'SUPPRIMER') { document.getElementById('vltResetErr').textContent = 'Tapez exactement SUPPRIMER pour confirmer.'; return; }
            ui.closeModal();
            for (const m of V.state.media) { await blobs.del('m_' + m.id); await blobs.del('th_' + m.id); }
            for (const f of V.state.files) { await blobs.del('f_' + f.id); }
            V.session.key = null;
            V.session.unlocked.clear();
            if (V.sec && V.sec.clearCache) V.sec.clearCache();
            V.state = seedState();
            V.state.legacyMigrated = false;
            migrateLegacyGallery();
            V.go('overview');
            V.commit(false);
            ui.toast('Module réinitialisé.', 'info');
        });
        ui.modal({
            title: 'Réinitialiser tout le module', icon: 'trash', cls: 'is-small',
            body: `<p class="vlt-modal-text">Cette action supprime <strong>définitivement</strong> toutes vos photos, vidéos, fichiers, contacts, liens, ressources et le coffre-fort chiffré.</p>
                   <div class="vlt-field"><label class="vlt-label">Tapez SUPPRIMER pour confirmer</label><input id="vltResetConfirm" class="vlt-input" autocomplete="off" data-autofocus></div>
                   <div id="vltResetErr" class="vlt-form-error"></div>`,
            footer: `<button type="button" class="vlt-btn" onclick="MRVault.ui.closeModal()">Annuler</button>
                     <button type="button" class="vlt-btn vlt-btn-danger-solid" onclick="MRVault.ui.run('${id}')">Tout supprimer</button>`
        });
    };

    // Raccourci public utilisé par l'application principale
    V.open = function () { return V.render(); };
})();
