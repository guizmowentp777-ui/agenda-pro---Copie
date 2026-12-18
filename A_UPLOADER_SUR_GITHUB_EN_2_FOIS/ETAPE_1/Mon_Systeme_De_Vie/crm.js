/* ==========================================================================
   CRM STUDIO ENTERPRISE — MOTEUR 2D STRATEGIC NOTION MAP & 346 BLOCS SAAS
   - Canevas spatial 2D à droite : placement libre (x, y), grille magnétique 12px,
     guides d'alignement intelligents, pan, zoom (45%-150%), auto-alignement & mini-map
   - Redimensionnement libre 8 directions (n, s, e, w, ne, nw, se, sw) au pixel près
   - Zones stratégiques d'arrière-plan (déplacement groupé des blocs contenus)
   - Connecteurs stratégiques SVG Bézier orientés avec étiquettes éditables
   - 20 moteurs interactifs couvrant les 346 blocs métiers + Inspecteur complet
   ========================================================================== */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'my_reality_saas_crm_studio_v3';
    const STAGE_W = 4400;
    const STAGE_H = 3200;
    const GRID_STEP = 12;

    const ACCENT_PALETTE = [
        '#2563EB', '#4F46E5', '#059669', '#0D9488',
        '#0284C7', '#D97706', '#DC2626', '#7C3AED', '#334155'
    ];

    const ZONE_THEMES = [
        { label: 'Bleu Acquisition', tint: 'rgba(37, 99, 235, 0.045)', border: '#93C5FD' },
        { label: 'Indigo Pipeline', tint: 'rgba(79, 70, 229, 0.045)', border: '#A5B4FC' },
        { label: 'Émeraude Revenus', tint: 'rgba(5, 150, 105, 0.045)', border: '#6EE7B7' },
        { label: 'Ambre Opérations', tint: 'rgba(217, 119, 6, 0.05)', border: '#FCD34D' },
        { label: 'Teal Service Client', tint: 'rgba(13, 148, 136, 0.045)', border: '#5EEAD4' },
        { label: 'Ardoise Direction', tint: 'rgba(51, 65, 85, 0.045)', border: '#CBD5E1' }
    ];

    let store = null;
    let ui = {
        sideTab: 'catalog', // 'catalog' | 'zones' | 'inspector'
        sidebarCollapsed: false,
        search: '',
        catId: 'all',
        selectedKind: null, // 'block' | 'zone' | null
        selectedId: null,
        linkingMode: false,
        linkFromId: null,
        paletteOpen: false,
        paletteQuery: '',
        paletteCat: 'all',
        paletteIdx: 0,
        minimapOpen: true,
        guides: [], // [{ x1,y1,x2,y2 }]
        tempLink: null, // { x1,y1,x2,y2 }
        voipTimer: null,
        scrollLeft: 0,
        scrollTop: 0
    };

    function catApi() {
        return global.CRMBlocksCatalog;
    }

    function uid(p) {
        return (p || 'id') + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36);
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtNum(n) {
        return (Number(n) || 0).toLocaleString('fr-FR');
    }

    function fmtEur(n) {
        return fmtNum(Math.round(Number(n) || 0)) + ' €';
    }

    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    function snap(v, enabled) {
        return enabled ? Math.round(v / GRID_STEP) * GRID_STEP : Math.round(v);
    }

    function createBlockInstance(type, opts) {
        const api = catApi();
        const def = api.getBlockDef(type);
        const cat = api.getCategory(def.catId);
        const o = opts || {};
        const w = clamp(Number(o.w) || def.defaultW || 480, 240, 1800);
        const h = clamp(Number(o.h) || def.defaultH || 320, 140, 1400);
        return {
            id: uid('blk'),
            type: def.type,
            customTitle: o.customTitle || def.title,
            subTag: o.subTag || def.sub || cat.num,
            accentColor: o.accentColor || cat.color || '#2563EB',
            x: clamp(Number(o.x != null ? o.x : 80), 12, STAGE_W - w - 20),
            y: clamp(Number(o.y != null ? o.y : 96), 12, STAGE_H - h - 20),
            w: w,
            h: h,
            z: Number(o.z) || 10,
            locked: !!o.locked,
            collapsed: false,
            expandedH: h,
            data: def.defaultData ? def.defaultData() : {}
        };
    }

    function createZoneInstance(opts, idx) {
        const o = opts || {};
        const theme = ZONE_THEMES[(idx || 0) % ZONE_THEMES.length];
        return {
            id: uid('zn'),
            title: o.title || ('ZONE STRATÉGIQUE ' + String((idx || 0) + 1).padStart(2, '0')),
            x: clamp(Number(o.x != null ? o.x : 60), 12, STAGE_W - 400),
            y: clamp(Number(o.y != null ? o.y : 60), 12, STAGE_H - 300),
            w: clamp(Number(o.w) || 640, 280, 2600),
            h: clamp(Number(o.h) || 540, 200, 2200),
            tint: o.tint || theme.tint,
            border: o.border || theme.border,
            locked: !!o.locked
        };
    }

    function buildPageFromTemplate(tplId, customName) {
        const api = catApi();
        const tpl = api.TEMPLATES.find(t => t.id === tplId) || api.TEMPLATES[0];
        const zones = (tpl.zones || []).map((z, i) => createZoneInstance(z, i));
        const blocks = (tpl.blocks || []).map((b, i) => createBlockInstance(b.type, {
            x: b.x, y: b.y, w: b.w, h: b.h, z: 10 + i
        }));
        const links = [];
        (tpl.links || []).forEach(lk => {
            const fb = blocks[lk.fromIdx];
            const tb = blocks[lk.toIdx];
            if (fb && tb) {
                links.push({
                    id: uid('lnk'),
                    fromId: fb.id,
                    toId: tb.id,
                    label: lk.label || 'Flux CRM'
                });
            }
        });
        return {
            id: uid('map'),
            name: customName || tpl.name,
            icon: tpl.icon || '🗺️',
            templateId: tpl.id,
            zoom: 1,
            snapGrid: true,
            zCounter: 20 + blocks.length,
            zones: zones,
            blocks: blocks,
            links: links
        };
    }

    function ensureStore() {
        if (store) return store;
        try {
            const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
                    store = parsed;
                    store.pages.forEach(p => {
                        if (!Array.isArray(p.zones)) p.zones = [];
                        if (!Array.isArray(p.blocks)) p.blocks = [];
                        if (!Array.isArray(p.links)) p.links = [];
                        if (!p.zoom) p.zoom = 1;
                        if (typeof p.snapGrid !== 'boolean') p.snapGrid = true;
                        if (!p.zCounter) p.zCounter = 30;
                    });
                    if (!store.pages.some(p => p.id === store.activePageId)) {
                        store.activePageId = store.pages[0].id;
                    }
                    return store;
                }
            }
        } catch (e) { }

        const m1 = buildPageFromTemplate('b2b_revops', 'CRM Vente B2B & RevOps');
        const m2 = buildPageFromTemplate('immo_agence', 'Agence Immobilière');
        const m3 = buildPageFromTemplate('concession_auto', 'Concession Auto');
        store = {
            activePageId: m1.id,
            pages: [m1, m2, m3]
        };
        saveStore();
        return store;
    }

    function saveStore() {
        if (!store) return;
        try {
            if (global.localStorage) {
                global.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
            }
        } catch (e) { }
    }

    function activePage() {
        ensureStore();
        return store.pages.find(p => p.id === store.activePageId) || store.pages[0];
    }

    function getBlock(id) {
        const p = activePage();
        return p ? p.blocks.find(b => b.id === id) : null;
    }

    function getZone(id) {
        const p = activePage();
        return p ? p.zones.find(z => z.id === id) : null;
    }

    /* ==================== SMART PLACEMENT ON THE 2D MAP ==================== */
    function findSmartSlot(w, h) {
        const p = activePage();
        const vp = getViewportEl();
        const zoom = p.zoom || 1;
        let baseX = 72;
        let baseY = 96;
        if (vp) {
            baseX = snap(Math.max(48, (vp.scrollLeft / zoom) + 60), true);
            baseY = snap(Math.max(72, (vp.scrollTop / zoom) + 72), true);
        }
        // Scan clean slots so blocks don't stack identically
        for (let row = 0; row < 12; row++) {
            for (let col = 0; col < 4; col++) {
                const cx = clamp(baseX + col * (w + 24), 24, STAGE_W - w - 24);
                const cy = clamp(baseY + row * 120, 24, STAGE_H - h - 24);
                const overlap = p.blocks.some(b =>
                    Math.abs(b.x - cx) < 60 && Math.abs(b.y - cy) < 60
                );
                if (!overlap) return { x: snap(cx, p.snapGrid), y: snap(cy, p.snapGrid) };
            }
        }
        return { x: snap(baseX + 36, p.snapGrid), y: snap(baseY + 36, p.snapGrid) };
    }

    function addBlockToMap(type, coords) {
        const p = activePage();
        const def = catApi().getBlockDef(type);
        const w = def.defaultW || 480;
        const h = def.defaultH || 320;
        const pos = coords || findSmartSlot(w, h);
        p.zCounter = (p.zCounter || 20) + 1;
        const inst = createBlockInstance(type, {
            x: snap(pos.x, p.snapGrid),
            y: snap(pos.y, p.snapGrid),
            w: w,
            h: h,
            z: p.zCounter
        });
        p.blocks.push(inst);
        ui.selectedKind = 'block';
        ui.selectedId = inst.id;
        saveStore();
        renderAll();
        return inst;
    }

    function addZoneToMap() {
        const p = activePage();
        const pos = findSmartSlot(680, 520);
        const zn = createZoneInstance({
            x: pos.x,
            y: pos.y,
            w: 680,
            h: 520
        }, p.zones.length);
        p.zones.push(zn);
        ui.selectedKind = 'zone';
        ui.selectedId = zn.id;
        ui.sideTab = 'inspector';
        saveStore();
        renderAll();
        return zn;
    }

    function autoArrangeMap() {
        const p = activePage();
        let curX = 60;
        let curY = 96;
        let rowH = 0;
        const maxRowW = 1980;
        p.blocks.forEach((b, idx) => {
            if (curX + b.w > maxRowW && idx > 0) {
                curX = 60;
                curY += rowH + 28;
                rowH = 0;
            }
            b.x = snap(curX, true);
            b.y = snap(curY, true);
            curX += b.w + 28;
            if (b.h > rowH) rowH = b.h;
        });
        saveStore();
        renderAll();
    }

    /* ==================== STRATEGIC SVG CONNECTORS ==================== */
    function computeConnectorGeometry(b1, b2) {
        const h1 = b1.collapsed ? 42 : b1.h;
        const h2 = b2.collapsed ? 42 : b2.h;
        const c1x = b1.x + b1.w / 2;
        const c1y = b1.y + h1 / 2;
        const c2x = b2.x + b2.w / 2;
        const c2y = b2.y + h2 / 2;
        const dx = c2x - c1x;
        const dy = c2y - c1y;

        let x1, y1, x2, y2, cpx1, cpy1, cpx2, cpy2;
        if (Math.abs(dx) >= Math.abs(dy) * 0.75) {
            if (dx >= 0) {
                x1 = b1.x + b1.w; y1 = c1y;
                x2 = b2.x; y2 = c2y;
            } else {
                x1 = b1.x; y1 = c1y;
                x2 = b2.x + b2.w; y2 = c2y;
            }
            const bend = Math.max(55, Math.min(180, Math.abs(x2 - x1) * 0.48));
            cpx1 = x1 + (dx >= 0 ? bend : -bend); cpy1 = y1;
            cpx2 = x2 + (dx >= 0 ? -bend : bend); cpy2 = y2;
        } else {
            if (dy >= 0) {
                x1 = c1x; y1 = b1.y + h1;
                x2 = c2x; y2 = b2.y;
            } else {
                x1 = c1x; y1 = b1.y;
                x2 = c2x; y2 = b2.y + h2;
            }
            const bend = Math.max(55, Math.min(160, Math.abs(y2 - y1) * 0.48));
            cpx1 = x1; cpy1 = y1 + (dy >= 0 ? bend : -bend);
            cpx2 = x2; cpy2 = y2 + (dy >= 0 ? -bend : bend);
        }

        const d = `M ${Math.round(x1)} ${Math.round(y1)} C ${Math.round(cpx1)} ${Math.round(cpy1)}, ${Math.round(cpx2)} ${Math.round(cpy2)}, ${Math.round(x2)} ${Math.round(y2)}`;
        const mx = Math.round(0.125 * x1 + 0.375 * cpx1 + 0.375 * cpx2 + 0.125 * x2);
        const my = Math.round(0.125 * y1 + 0.375 * cpy1 + 0.375 * cpy2 + 0.125 * y2);
        return { d, mx, my };
    }

    function buildSvgAndLabelsHtml(page) {
        let paths = '';
        let pills = '';
        (page.links || []).forEach(lk => {
            const b1 = page.blocks.find(b => b.id === lk.fromId);
            const b2 = page.blocks.find(b => b.id === lk.toId);
            if (!b1 || !b2) return;
            const g = computeConnectorGeometry(b1, b2);
            paths += `
                <g class="scrm-conn-group" data-link-id="${esc(lk.id)}">
                    <path class="scrm-conn-hit" d="${g.d}"></path>
                    <path class="scrm-conn-path" d="${g.d}" marker-end="url(#scrmArrow)"></path>
                </g>`;
            pills += `
                <div class="scrm-conn-label-pill" style="left:${g.mx}px;top:${g.my}px;" data-act="edit-link" data-link-id="${esc(lk.id)}" title="Cliquer pour renommer ou supprimer ce flux">
                    <span>${esc(lk.label || 'Flux')}</span>
                    <span data-act="del-link" data-link-id="${esc(lk.id)}" style="color:#94A3B8;font-weight:800;padding-left:3px;">✕</span>
                </div>`;
        });

        let guidesSvg = '';
        (ui.guides || []).forEach(ln => {
            guidesSvg += `<line class="scrm-guide-line" x1="${ln.x1}" y1="${ln.y1}" x2="${ln.x2}" y2="${ln.y2}"></line>`;
        });

        let tempSvg = '';
        if (ui.tempLink) {
            const t = ui.tempLink;
            tempSvg = `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="#2563EB" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#scrmArrow)"></line>`;
        }

        const svg = `
            <svg class="scrm-svg-layer" id="scrmSvgLayer" width="${STAGE_W}" height="${STAGE_H}" viewBox="0 0 ${STAGE_W} ${STAGE_H}">
                <defs>
                    <marker id="scrmArrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563EB"></path>
                    </marker>
                </defs>
                <g id="scrmSvgLinks">${paths}</g>
                <g id="scrmSvgGuides">${guidesSvg}</g>
                <g id="scrmSvgTemp">${tempSvg}</g>
            </svg>`;
        return { svg, pills };
    }

    function refreshConnectorsFast() {
        const page = activePage();
        const svgEl = global.document && global.document.getElementById('scrmSvgLayer');
        const pillsWrap = global.document && global.document.getElementById('scrmConnPillsLayer');
        if (!svgEl || !pillsWrap) return;
        const built = buildSvgAndLabelsHtml(page);
        const tmp = global.document.createElement('div');
        tmp.innerHTML = built.svg;
        const newSvg = tmp.querySelector('svg');
        if (newSvg) svgEl.innerHTML = newSvg.innerHTML;
        pillsWrap.innerHTML = built.pills;
    }

    /* ==================== 20 INTERACTIVE WIDGET ARCHETYPE RENDERERS ==================== */
    function pillClassForBadge(txt) {
        const s = String(txt || '').toLowerCase();
        if (/vip|payé|signé|gagné|ok|actif|confirmé|conforme|validé|résolu|on track|\+/.test(s)) return 'scrm-pill-green';
        if (/urgent|retard|risque|impayé|litige|expiré|perdu|p1/.test(s)) return 'scrm-pill-red';
        if (/attente|négo|devis|option|relancé|brouillon|moyen/.test(s)) return 'scrm-pill-amber';
        if (/ia|auto|match|exclusif|top/.test(s)) return 'scrm-pill-indigo';
        return 'scrm-pill-blue';
    }

    function renderBlockBody(inst) {
        const def = catApi().getBlockDef(inst.type);
        const d = inst.data || {};
        const arch = def.archetype;

        switch (arch) {
            case 'contact360':
                return `
                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <div style="width:38px;height:38px;border-radius:9px;background:${esc(inst.accentColor)};color:#FFF;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;flex-shrink:0;">
                                ${esc((d.name || 'C').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}
                            </div>
                            <div style="min-width:0;">
                                <input class="scrm-mini-input" style="font-weight:700;font-size:13px;border-color:transparent;background:transparent;padding:0 4px;width:100%;" value="${esc(d.name)}" data-act="field" data-id="${esc(inst.id)}" data-key="name">
                                <div style="font-size:11px;color:#64748B;padding-left:4px;">${esc(d.role)} · <strong style="color:#334155;">${esc(d.company)}</strong></div>
                            </div>
                        </div>
                        <span class="scrm-pill ${d.vip ? 'scrm-pill-amber' : 'scrm-pill-slate'}" data-act="toggle-vip" data-id="${esc(inst.id)}">${d.vip ? '★ VIP' : 'Standard'}</span>
                    </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                        <input class="scrm-mini-input" value="${esc(d.phone)}" placeholder="Téléphone" data-act="field" data-id="${esc(inst.id)}" data-key="phone">
                        <input class="scrm-mini-input" value="${esc(d.email)}" placeholder="Email" data-act="field" data-id="${esc(inst.id)}" data-key="email">
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                        <div style="display:flex;gap:4px;flex-wrap:wrap;">
                            ${(d.tags || []).map((t, ti) => `<span class="scrm-pill scrm-pill-blue" data-act="del-tag" data-id="${esc(inst.id)}" data-idx="${ti}" title="Cliquer pour retirer">${esc(t)} ×</span>`).join('')}
                            <button class="scrm-mini-btn" style="height:22px;padding:0 7px;font-size:10.5px;" data-act="add-tag" data-id="${esc(inst.id)}">+ Tag</button>
                        </div>
                        <div class="scrm-num" style="font-size:11.5px;font-weight:800;color:#059669;">Valeur : ${fmtEur(d.ltv || 0)}</div>
                    </div>
                    <textarea class="scrm-mini-input" style="flex:1 1 0;min-height:54px;padding:6px 8px;resize:none;line-height:1.35;" placeholder="Notes stratégiques..." data-act="field" data-id="${esc(inst.id)}" data-key="note">${esc(d.note)}</textarea>`;

            case 'kanban': {
                const stages = d.stages || ['Étape 1', 'Étape 2', 'Étape 3', 'Gagné'];
                const cards = d.cards || [];
                return `
                    <div class="scrm-w-toolbar">
                        <span style="font-size:11px;font-weight:700;color:#475569;" class="scrm-num">${cards.length} dossiers · Total ${fmtEur(cards.reduce((s, c) => s + (Number(c.amount) || 0), 0))}</span>
                        <button class="scrm-mini-btn is-primary" data-act="kb-add" data-id="${esc(inst.id)}">+ Ajouter carte</button>
                    </div>
                    <div class="scrm-kanban">
                        ${stages.map((st, si) => {
                            const colCards = cards.filter(c => c.stage === st);
                            const sum = colCards.reduce((s, c) => s + (Number(c.amount) || 0), 0);
                            return `
                                <div class="scrm-kb-col" data-kb-stage="${esc(st)}" data-id="${esc(inst.id)}">
                                    <div class="scrm-kb-hdr">
                                        <span>${esc(st)} (${colCards.length})</span>
                                        <span class="scrm-num" style="color:#2563EB;">${fmtEur(sum)}</span>
                                    </div>
                                    ${colCards.map(c => `
                                        <div class="scrm-kb-card" draggable="true" data-kb-card="${esc(c.id)}" data-id="${esc(inst.id)}">
                                            <div style="display:flex;justify-content:space-between;gap:4px;align-items:flex-start;">
                                                <strong style="font-size:11.5px;color:#0F172A;">${esc(c.title)}</strong>
                                                <button style="border:none;background:none;color:#94A3B8;cursor:pointer;font-size:11px;padding:0;" data-act="kb-del" data-id="${esc(inst.id)}" data-cid="${esc(c.id)}">✕</button>
                                            </div>
                                            <div style="font-size:10.5px;color:#64748B;">${esc(c.subtitle || '')}</div>
                                            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:2px;">
                                                <span class="scrm-num" style="font-size:11px;font-weight:700;color:#059669;">${fmtEur(c.amount)}</span>
                                                <div style="display:flex;gap:2px;">
                                                    ${si > 0 ? `<button class="scrm-mini-btn" style="height:20px;padding:0 5px;font-size:10px;" data-act="kb-move" data-id="${esc(inst.id)}" data-cid="${esc(c.id)}" data-dir="-1">◀</button>` : ''}
                                                    ${si < stages.length - 1 ? `<button class="scrm-mini-btn" style="height:20px;padding:0 5px;font-size:10px;" data-act="kb-move" data-id="${esc(inst.id)}" data-cid="${esc(c.id)}" data-dir="1">▶</button>` : ''}
                                                </div>
                                            </div>
                                        </div>`).join('')}
                                </div>`;
                        }).join('')}
                    </div>`;
            }

            case 'kpi_suite': {
                const kpis = d.kpis || [];
                const prog = clamp(Number(d.progress) || 75, 0, 100);
                return `
                    <div class="scrm-kpi-row">
                        ${kpis.map((k, ki) => `
                            <div class="scrm-kpi-box">
                                <div class="scrm-kpi-lbl">${esc(k.label)}</div>
                                <input class="scrm-mini-input scrm-num" style="font-size:17px;font-weight:800;border-color:transparent;background:transparent;padding:0;height:24px;" value="${esc(k.value)}" data-act="kpi-val" data-id="${esc(inst.id)}" data-idx="${ki}">
                                <span class="scrm-pill ${k.positive !== false ? 'scrm-pill-green' : 'scrm-pill-red'}" style="align-self:flex-start;">${esc(k.delta)}</span>
                            </div>`).join('')}
                    </div>
                    <div style="margin-top:auto;display:flex;flex-direction:column;gap:4px;">
                        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:600;color:#475569;">
                            <span>${esc(d.targetNote || 'Progression objectif')}</span>
                            <span class="scrm-num">${prog}%</span>
                        </div>
                        <div class="scrm-progress"><div class="scrm-progress-fill" style="width:${prog}%;background:${esc(inst.accentColor)};"></div></div>
                    </div>`;
            }

            case 'calculator': {
                const a = Number(d.valA) || 0;
                const b = Number(d.valB) || 0;
                const c = Math.max(1, Number(d.valC) || 1);
                const disc = Number(d.valD) || 0;
                const netBase = Math.max(0, a - disc);
                const marginOrInterest = netBase * (b / 100);
                const totalWithRate = netBase + marginOrInterest;
                const perUnit = totalWithRate / c;
                return `
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
                        <label class="scrm-field-lbl">${esc(d.labelA || 'Montant Base (€)')}
                            <input type="number" class="scrm-mini-input scrm-num" value="${a}" data-act="calc" data-id="${esc(inst.id)}" data-key="valA">
                        </label>
                        <label class="scrm-field-lbl">${esc(d.labelB || 'Taux / Marge (%)')}
                            <input type="number" step="0.5" class="scrm-mini-input scrm-num" value="${b}" data-act="calc" data-id="${esc(inst.id)}" data-key="valB">
                        </label>
                        <label class="scrm-field-lbl">${esc(d.labelC || 'Durée / Quantité')}
                            <input type="number" min="1" class="scrm-mini-input scrm-num" value="${c}" data-act="calc" data-id="${esc(inst.id)}" data-key="valC">
                        </label>
                        <label class="scrm-field-lbl">${esc(d.labelD || 'Apport / Remise (€)')}
                            <input type="number" class="scrm-mini-input scrm-num" value="${disc}" data-act="calc" data-id="${esc(inst.id)}" data-key="valD">
                        </label>
                    </div>
                    <div style="margin-top:auto;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;padding:9px 10px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
                        <div>
                            <div style="font-size:10px;color:#1E40AF;font-weight:700;">BASE NETTE</div>
                            <div class="scrm-num" style="font-size:13.5px;font-weight:800;color:#0F172A;">${fmtEur(netBase)}</div>
                        </div>
                        <div>
                            <div style="font-size:10px;color:#1E40AF;font-weight:700;">GAIN / INTÉRÊTS</div>
                            <div class="scrm-num" style="font-size:13.5px;font-weight:800;color:#059669;">${fmtEur(marginOrInterest)}</div>
                        </div>
                        <div>
                            <div style="font-size:10px;color:#1E40AF;font-weight:700;">ÉCHÉANCE / UNITÉ</div>
                            <div class="scrm-num" style="font-size:13.5px;font-weight:800;color:#2563EB;">${fmtEur(perUnit)}</div>
                        </div>
                    </div>`;
            }

            case 'quote_ledger': {
                const lines = d.lines || [];
                const rawHt = lines.reduce((s, l) => s + ((Number(l.qty) || 0) * (Number(l.pu) || 0)), 0);
                const disc = clamp(Number(d.discountPct) || 0, 0, 90);
                const netHt = rawHt * (1 - disc / 100);
                const ttc = netHt * (1 + ((Number(d.tvaPct) || 20) / 100));
                return `
                    <div class="scrm-w-toolbar">
                        <div style="display:flex;align-items:center;gap:6px;">
                            <strong class="scrm-num" style="font-size:11.5px;">${esc(d.ref || 'DEV-2026')}</strong>
                            <input class="scrm-mini-input" style="width:140px;" value="${esc(d.client || '')}" placeholder="Client" data-act="field" data-id="${esc(inst.id)}" data-key="client">
                        </div>
                        <div style="display:flex;align-items:center;gap:5px;">
                            <span class="scrm-pill ${pillClassForBadge(d.status)}" data-act="cycle-quote-status" data-id="${esc(inst.id)}">${esc(d.status || 'Brouillon')}</span>
                            <button class="scrm-mini-btn is-primary" data-act="ql-add" data-id="${esc(inst.id)}">+ Ligne</button>
                        </div>
                    </div>
                    <div style="flex:1 1 0;overflow:auto;">
                        <table class="scrm-table">
                            <thead><tr><th>Désignation</th><th style="width:52px;">Qté</th><th style="width:86px;">PU HT</th><th style="width:86px;">Total HT</th><th style="width:24px;"></th></tr></thead>
                            <tbody>
                                ${lines.map((l, li) => `
                                    <tr>
                                        <td><input class="scrm-mini-input" style="width:100%;" value="${esc(l.desc)}" data-act="ql-edit" data-id="${esc(inst.id)}" data-idx="${li}" data-k="desc"></td>
                                        <td><input type="number" class="scrm-mini-input scrm-num" style="width:48px;" value="${Number(l.qty) || 1}" data-act="ql-edit" data-id="${esc(inst.id)}" data-idx="${li}" data-k="qty"></td>
                                        <td><input type="number" class="scrm-mini-input scrm-num" style="width:80px;" value="${Number(l.pu) || 0}" data-act="ql-edit" data-id="${esc(inst.id)}" data-idx="${li}" data-k="pu"></td>
                                        <td class="scrm-num" style="font-weight:700;">${fmtEur((Number(l.qty) || 0) * (Number(l.pu) || 0))}</td>
                                        <td><button style="border:none;background:none;color:#94A3B8;cursor:pointer;" data-act="ql-del" data-id="${esc(inst.id)}" data-idx="${li}">✕</button></td>
                                    </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;padding-top:6px;border-top:1px solid #E2E8F0;font-size:11.5px;">
                        <label style="display:flex;align-items:center;gap:5px;color:#475569;">Remise %
                            <input type="number" min="0" max="90" class="scrm-mini-input scrm-num" style="width:52px;height:24px;" value="${disc}" data-act="calc" data-id="${esc(inst.id)}" data-key="discountPct">
                        </label>
                        <div class="scrm-num">HT : <strong>${fmtEur(netHt)}</strong> · TTC (20%) : <strong style="color:#2563EB;font-size:13px;">${fmtEur(ttc)}</strong></div>
                    </div>`;
            }

            case 'funnel_chart': {
                const bars = d.bars || [];
                const maxV = Math.max(1, ...bars.map(b => Number(b.value) || 1));
                return `
                    <div style="display:flex;flex-direction:column;gap:8px;flex:1 1 0;justify-content:center;">
                        ${bars.map((b, bi) => {
                            const wPct = clamp(Math.round(((Number(b.value) || 0) / maxV) * 100), 8, 100);
                            return `
                                <div style="display:flex;flex-direction:column;gap:3px;">
                                    <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:600;">
                                        <span style="color:#0F172A;">${esc(b.label)} <span style="color:#64748B;font-weight:500;">(${fmtNum(b.count)} doss.)</span></span>
                                        <span class="scrm-num" style="font-weight:800;color:#1E293B;">${fmtEur(b.value)} <button class="scrm-mini-btn" style="height:19px;padding:0 5px;margin-left:4px;" data-act="funnel-bump" data-id="${esc(inst.id)}" data-idx="${bi}">+10%</button></span>
                                    </div>
                                    <div class="scrm-progress" style="height:10px;">
                                        <div class="scrm-progress-fill" style="width:${wPct}%;background:${esc(inst.accentColor)};"></div>
                                    </div>
                                </div>`;
                        }).join('')}
                    </div>`;
            }

            case 'timeline': {
                const items = d.items || [];
                const filter = d.filter || 'Tous';
                const shown = filter === 'Tous' ? items : items.filter(i => i.channel === filter);
                return `
                    <div class="scrm-w-toolbar">
                        <div style="display:flex;gap:4px;">
                            ${['Tous', 'Appel', 'Email', 'RDV'].map(ch => `
                                <span class="scrm-pill ${filter === ch ? 'scrm-pill-blue' : 'scrm-pill-slate'}" data-act="tl-filter" data-id="${esc(inst.id)}" data-ch="${ch}">${ch}</span>
                            `).join('')}
                        </div>
                        <button class="scrm-mini-btn is-primary" data-act="tl-add" data-id="${esc(inst.id)}">+ Consigner</button>
                    </div>
                    <div style="flex:1 1 0;overflow:auto;display:flex;flex-direction:column;gap:6px;">
                        ${shown.map(it => `
                            <div style="padding:7px 9px;border-radius:7px;background:#F8FAFC;border-left:3px solid ${esc(inst.accentColor)};display:flex;flex-direction:column;gap:2px;">
                                <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#64748B;">
                                    <span><strong style="color:#0F172A;">${esc(it.channel)}</strong> · ${esc(it.author)}</span>
                                    <span>${esc(it.date)}</span>
                                </div>
                                <div style="font-size:11.5px;color:#334155;">${esc(it.text)}</div>
                            </div>`).join('')}
                    </div>`;
            }

            case 'checklist_playbook': {
                const items = d.items || [];
                const doneCount = items.filter(i => i.done).length;
                const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
                return `
                    <div class="scrm-w-toolbar">
                        <span class="scrm-num" style="font-size:11px;font-weight:700;color:#059669;">${doneCount}/${items.length} validés (${pct}%)</span>
                        <button class="scrm-mini-btn is-primary" data-act="chk-add" data-id="${esc(inst.id)}">+ Étape</button>
                    </div>
                    <div class="scrm-progress"><div class="scrm-progress-fill" style="width:${pct}%;background:#059669;"></div></div>
                    <div style="flex:1 1 0;overflow:auto;display:flex;flex-direction:column;gap:5px;">
                        ${items.map((it, ii) => `
                            <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:7px;border:1px solid #E2E8F0;background:${it.done ? '#F8FAFC' : '#FFFFFF'};cursor:pointer;">
                                <span style="display:flex;align-items:center;gap:7px;min-width:0;">
                                    <input type="checkbox" ${it.done ? 'checked' : ''} data-act="chk-toggle" data-id="${esc(inst.id)}" data-idx="${ii}">
                                    <span style="font-size:11.5px;${it.done ? 'text-decoration:line-through;color:#94A3B8;' : 'color:#0F172A;font-weight:500;'}">${esc(it.text)}</span>
                                </span>
                                <span class="scrm-pill scrm-pill-slate" style="font-size:9.5px;">${esc(it.owner || 'Équipe')}</span>
                            </label>`).join('')}
                    </div>`;
            }

            case 'workflow_rules': {
                const rules = d.rules || [];
                return `
                    <div class="scrm-w-toolbar">
                        <span style="font-size:11px;font-weight:700;color:#475569;">${rules.filter(r => r.active).length} règles actives</span>
                        <button class="scrm-mini-btn is-primary" data-act="wf-add" data-id="${esc(inst.id)}">+ Règle Auto</button>
                    </div>
                    <div style="flex:1 1 0;overflow:auto;display:flex;flex-direction:column;gap:6px;">
                        ${rules.map((r, ri) => `
                            <div style="padding:8px 9px;border-radius:8px;border:1px solid #E2E8F0;background:#F8FAFC;display:flex;flex-direction:column;gap:4px;">
                                <div style="display:flex;justify-content:space-between;align-items:center;">
                                    <span style="font-size:11px;font-weight:800;color:#1E40AF;">⚡ ${esc(r.trigger)}</span>
                                    <span class="scrm-pill ${r.active ? 'scrm-pill-green' : 'scrm-pill-slate'}" data-act="wf-toggle" data-id="${esc(inst.id)}" data-idx="${ri}">${r.active ? 'Actif' : 'Pause'} · ${fmtNum(r.runs)} exéc.</span>
                                </div>
                                <div style="font-size:11px;color:#475569;">Si <strong>${esc(r.cond)}</strong> → <span style="color:#059669;font-weight:600;">${esc(r.action)}</span></div>
                            </div>`).join('')}
                    </div>`;
            }

            case 'scoring_radar': {
                const crit = d.criteria || [];
                const avg = crit.length ? Math.round(crit.reduce((s, c) => s + (Number(c.score) || 0), 0) / crit.length) : 0;
                const grade = avg >= 85 ? 'A+ Prioritaire' : (avg >= 70 ? 'A Qualifié' : (avg >= 50 ? 'B À travailler' : 'C Risque'));
                return `
                    <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 10px;border-radius:8px;background:#F8FAFC;border:1px solid #E2E8F0;">
                        <div>
                            <div style="font-size:10.5px;color:#64748B;font-weight:600;">${esc(d.entity || 'Dossier évalué')}</div>
                            <span class="scrm-pill ${avg >= 70 ? 'scrm-pill-green' : 'scrm-pill-amber'}">${grade}</span>
                        </div>
                        <div class="scrm-num" style="font-size:24px;font-weight:800;color:${avg >= 70 ? '#059669' : '#D97706'};">${avg}<span style="font-size:12px;color:#94A3B8;">/100</span></div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;flex:1 1 0;justify-content:center;">
                        ${crit.map((c, ci) => `
                            <div style="display:flex;flex-direction:column;gap:2px;">
                                <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:600;color:#334155;">
                                    <span>${esc(c.label)}</span>
                                    <span class="scrm-num">${Number(c.score) || 0}/100</span>
                                </div>
                                <input type="range" min="0" max="100" value="${Number(c.score) || 0}" style="width:100%;accent-color:${esc(inst.accentColor)};cursor:pointer;" data-act="score-slide" data-id="${esc(inst.id)}" data-idx="${ci}">
                            </div>`).join('')}
                    </div>`;
            }

            case 'inbox_thread': {
                const threads = d.threads || [];
                const active = threads.find(t => t.id === d.activeId) || threads[0];
                return `
                    <div style="display:flex;flex-direction:column;gap:6px;flex:1 1 0;min-height:0;">
                        <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:2px;">
                            ${threads.map(t => `
                                <button class="scrm-mini-btn ${active && active.id === t.id ? 'is-primary' : ''}" data-act="inb-sel" data-id="${esc(inst.id)}" data-tid="${t.id}">
                                    ${t.unread ? '● ' : ''}${esc(t.sender)} (${esc(t.channel)})
                                </button>`).join('')}
                        </div>
                        ${active ? `
                            <div style="flex:1 1 0;padding:8px 10px;border-radius:8px;background:#F8FAFC;border:1px solid #E2E8F0;display:flex;flex-direction:column;justify-content:space-between;gap:6px;overflow:auto;">
                                <div>
                                    <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#64748B;margin-bottom:4px;">
                                        <strong>${esc(active.sender)} · ${esc(active.org)}</strong>
                                        <span class="scrm-pill scrm-pill-amber">SLA ${esc(active.sla)}</span>
                                    </div>
                                    <div style="font-size:12px;color:#0F172A;line-height:1.4;">${esc(active.msg)}</div>
                                </div>
                                <div style="display:flex;gap:6px;">
                                    <input class="scrm-mini-input" style="flex:1 1 0;" id="scrmReply_${esc(inst.id)}" placeholder="Répondre directement sur ${esc(active.channel)}...">
                                    <button class="scrm-mini-btn is-primary" data-act="inb-send" data-id="${esc(inst.id)}">Envoyer</button>
                                </div>
                            </div>` : ''}
                    </div>`;
            }

            case 'calendar_slots': {
                const slots = d.slots || [];
                return `
                    <div class="scrm-w-toolbar">
                        <span style="font-size:11px;font-weight:700;color:#475569;">📅 ${esc(d.dayLabel || 'Planning actif')}</span>
                        <button class="scrm-mini-btn is-primary" data-act="slot-add" data-id="${esc(inst.id)}">+ Créneau</button>
                    </div>
                    <div style="flex:1 1 0;overflow:auto;display:flex;flex-direction:column;gap:5px;">
                        ${slots.map((s, si) => `
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;border-radius:7px;border:1px solid #E2E8F0;background:#FFFFFF;">
                                <span class="scrm-num" style="font-size:11px;font-weight:800;color:#2563EB;white-space:nowrap;">${esc(s.time)}</span>
                                <div style="flex:1 1 0;min-width:0;">
                                    <div style="font-size:11.5px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(s.title)}</div>
                                    <div style="font-size:10.5px;color:#64748B;">${esc(s.resource)}</div>
                                </div>
                                <span class="scrm-pill ${pillClassForBadge(s.status)}" data-act="slot-cycle" data-id="${esc(inst.id)}" data-idx="${si}">${esc(s.status)}</span>
                            </div>`).join('')}
                    </div>`;
            }

            case 'matrix_grid': {
                const quads = d.quadrants || [];
                return `
                    <div class="scrm-matrix-2x2">
                        ${quads.map((q, qi) => `
                            <div class="scrm-quadrant" style="background:${esc(q.color || '#F8FAFC')};">
                                <div style="display:flex;justify-content:space-between;align-items:center;">
                                    <strong style="font-size:10.5px;color:#0F172A;">${esc(q.title)}</strong>
                                    <button class="scrm-mini-btn" style="height:19px;padding:0 5px;font-size:10px;" data-act="mat-add" data-id="${esc(inst.id)}" data-qidx="${qi}">+</button>
                                </div>
                                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                                    ${(q.items || []).map((it, ii) => `
                                        <span class="scrm-pill scrm-pill-slate" style="background:#FFFFFF;" data-act="mat-rot" data-id="${esc(inst.id)}" data-qidx="${qi}" data-iidx="${ii}" title="Cliquer pour déplacer de quadrant">${esc(it)} ↻</span>
                                    `).join('')}
                                </div>
                            </div>`).join('')}
                    </div>`;
            }

            case 'vault_docs': {
                const docs = d.docs || [];
                return `
                    <div class="scrm-w-toolbar">
                        <span style="font-size:11px;font-weight:700;color:#475569;">${docs.length} pièces contrôlées</span>
                        <button class="scrm-mini-btn is-primary" data-act="doc-add" data-id="${esc(inst.id)}">+ Ajouter pièce</button>
                    </div>
                    <div style="flex:1 1 0;overflow:auto;display:flex;flex-direction:column;gap:5px;">
                        ${docs.map((doc, di) => `
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:7px;border:1px solid #E2E8F0;background:#F8FAFC;">
                                <div style="min-width:0;flex:1 1 0;">
                                    <div style="font-size:11.5px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📄 ${esc(doc.name)}</div>
                                    <div class="scrm-num" style="font-size:10px;color:#64748B;">${esc(doc.size)} · ${esc(doc.date)}</div>
                                </div>
                                <span class="scrm-pill ${pillClassForBadge(doc.status)}" data-act="doc-sign" data-id="${esc(inst.id)}" data-idx="${di}" title="Cliquer pour signer / valider">✍ ${esc(doc.status)}</span>
                            </div>`).join('')}
                    </div>`;
            }

            case 'voip_script': {
                const sec = Number(d.seconds) || 0;
                const mm = String(Math.floor(sec / 60)).padStart(2, '0');
                const ss = String(sec % 60).padStart(2, '0');
                const tabs = Object.keys(d.scripts || { Accroche: '' });
                const curTab = d.activeTab || tabs[0];
                return `
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:8px;background:${d.calling ? '#ECFDF5' : '#F8FAFC'};border:1px solid ${d.calling ? '#6EE7B7' : '#E2E8F0'};">
                        <div style="min-width:0;">
                            <div style="font-size:11.5px;font-weight:700;color:#0F172A;">${esc(d.contact)}</div>
                            <div class="scrm-num" style="font-size:11px;color:#475569;">${esc(d.number)} · <strong>${mm}:${ss}</strong></div>
                        </div>
                        <button class="scrm-mini-btn ${d.calling ? '' : 'is-primary'}" style="${d.calling ? 'background:#DC2626;color:#FFF;border-color:#DC2626;' : ''}" data-act="voip-call" data-id="${esc(inst.id)}">
                            ${d.calling ? '⏹ Raccrocher' : '📞 Appeler'}
                        </button>
                    </div>
                    <div style="display:flex;gap:4px;">
                        ${tabs.map(t => `<span class="scrm-pill ${curTab === t ? 'scrm-pill-blue' : 'scrm-pill-slate'}" data-act="voip-tab" data-id="${esc(inst.id)}" data-tab="${esc(t)}">${esc(t)}</span>`).join('')}
                    </div>
                    <div style="padding:7px 9px;border-radius:7px;background:#EFF6FF;border:1px solid #BFDBFE;font-size:11.5px;color:#1E3A8A;line-height:1.38;">
                        ${esc((d.scripts && d.scripts[curTab]) || '')}
                    </div>
                    <input class="scrm-mini-input" placeholder="Notes prises en direct pendant l'appel..." value="${esc(d.note || '')}" data-act="field" data-id="${esc(inst.id)}" data-key="note">`;
            }

            case 'copilot_ai': {
                const modes = ['Synthèse', 'Relance Email', 'Audit Risques', 'Next Action'];
                return `
                    <div style="display:flex;gap:4px;flex-wrap:wrap;">
                        ${modes.map(m => `<span class="scrm-pill ${d.mode === m ? 'scrm-pill-indigo' : 'scrm-pill-slate'}" data-act="ai-mode" data-id="${esc(inst.id)}" data-mode="${esc(m)}">✦ ${esc(m)}</span>`).join('')}
                    </div>
                    <div style="flex:1 1 0;padding:9px 10px;border-radius:8px;background:#EEF2FF;border:1px solid #C7D2FE;font-size:11.5px;color:#1E1B4B;line-height:1.45;overflow:auto;">
                        ${esc(d.output || '')}
                    </div>
                    <div style="display:flex;gap:6px;">
                        <input class="scrm-mini-input" style="flex:1 1 0;" id="scrmAiPrompt_${esc(inst.id)}" placeholder="Demander une analyse ou relance sur mesure...">
                        <button class="scrm-mini-btn is-primary" data-act="ai-ask" data-id="${esc(inst.id)}">Générer</button>
                    </div>`;
            }

            case 'okr_quotas': {
                const goals = d.goals || [];
                const unit = d.unit || '€';
                return `
                    <div style="display:flex;flex-direction:column;gap:8px;flex:1 1 0;justify-content:center;">
                        ${goals.map((g, gi) => {
                            const pct = g.target > 0 ? clamp(Math.round((g.current / g.target) * 100), 0, 150) : 0;
                            return `
                                <div style="display:flex;flex-direction:column;gap:3px;">
                                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">
                                        <strong style="color:#0F172A;">${esc(g.label)}</strong>
                                        <span class="scrm-num" style="font-weight:700;color:#2563EB;">
                                            <input type="number" class="scrm-mini-input scrm-num" style="width:74px;height:22px;padding:0 5px;font-weight:700;" value="${g.current}" data-act="okr-cur" data-id="${esc(inst.id)}" data-idx="${gi}">
                                            / ${fmtNum(g.target)} ${esc(unit)} (${pct}%)
                                        </span>
                                    </div>
                                    <div class="scrm-progress">
                                        <div class="scrm-progress-fill" style="width:${Math.min(100, pct)}%;background:${pct >= 90 ? '#059669' : '#2563EB'};"></div>
                                    </div>
                                </div>`;
                        }).join('')}
                    </div>`;
            }

            case 'notion_doc': {
                const tones = {
                    blue: { bg: '#EFF6FF', br: '#BFDBFE', fg: '#1E40AF' },
                    green: { bg: '#ECFDF5', br: '#A7F3D0', fg: '#065F46' },
                    amber: { bg: '#FFFBEB', br: '#FDE68A', fg: '#92400E' },
                    slate: { bg: '#F1F5F9', br: '#CBD5E1', fg: '#1E293B' }
                };
                const t = tones[d.tone] || tones.blue;
                return `
                    <div style="padding:7px 10px;border-radius:7px;background:${t.bg};border:1px solid ${t.br};color:${t.fg};display:flex;align-items:center;justify-content:space-between;gap:6px;">
                        <input class="scrm-mini-input" style="font-weight:700;color:${t.fg};background:transparent;border:none;padding:0;flex:1 1 0;" value="${esc(d.callout || '')}" data-act="field" data-id="${esc(inst.id)}" data-key="callout">
                        <button class="scrm-mini-btn" style="height:20px;padding:0 6px;font-size:10px;" data-act="doc-tone" data-id="${esc(inst.id)}">Couleur</button>
                    </div>
                    <textarea class="scrm-mini-input" style="flex:1 1 0;width:100%;resize:none;padding:8px;line-height:1.5;font-size:12px;background:#FFFFFF;" data-act="field" data-id="${esc(inst.id)}" data-key="body">${esc(d.body || '')}</textarea>`;
            }

            case 'comparison_bench': {
                const opts = d.options || [];
                return `
                    <div class="scrm-w-toolbar">
                        <span style="font-size:11px;font-weight:700;color:#475569;">Matrice comparative</span>
                        <button class="scrm-mini-btn is-primary" data-act="cmp-add" data-id="${esc(inst.id)}">+ Option</button>
                    </div>
                    <div style="flex:1 1 0;overflow:auto;">
                        <table class="scrm-table">
                            <thead><tr><th>Option / Concurrent</th><th>Atout / Critère</th><th>Score</th><th>Tarif / Valeur</th><th>Choix</th></tr></thead>
                            <tbody>
                                ${opts.map((o, oi) => `
                                    <tr>
                                        <td style="font-weight:700;color:#0F172A;">${esc(o.name)}</td>
                                        <td>${esc(o.criteria1)}</td>
                                        <td class="scrm-num" style="font-weight:700;">${esc(o.score)}</td>
                                        <td class="scrm-num">${esc(o.price)}</td>
                                        <td><span class="scrm-pill ${o.recommended ? 'scrm-pill-green' : 'scrm-pill-slate'}" data-act="cmp-star" data-id="${esc(inst.id)}" data-idx="${oi}">${o.recommended ? '★ Retenu' : 'Comparer'}</span></td>
                                    </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>`;
            }

            case 'table':
            default: {
                const cols = d.columns || ['Élément', 'Contact', 'Statut', 'Valeur', 'Date'];
                const q = String(d.search || '').toLowerCase().trim();
                const rows = (d.rows || []).filter(r => !q ||
                    String(r.c1).toLowerCase().includes(q) ||
                    String(r.c2).toLowerCase().includes(q) ||
                    String(r.badge).toLowerCase().includes(q)
                );
                return `
                    <div class="scrm-w-toolbar">
                        <input class="scrm-mini-input" style="flex:1 1 140px;" placeholder="Filtrer (${(d.rows || []).length} lignes)..." value="${esc(d.search || '')}" data-act="tbl-search" data-id="${esc(inst.id)}">
                        <button class="scrm-mini-btn is-primary" data-act="tbl-add" data-id="${esc(inst.id)}">+ Ajouter</button>
                    </div>
                    <div style="flex:1 1 0;overflow:auto;">
                        <table class="scrm-table">
                            <thead>
                                <tr>
                                    ${cols.map(c => `<th>${esc(c)}</th>`).join('')}
                                    <th style="width:24px;"></th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rows.map(r => `
                                    <tr>
                                        <td style="font-weight:700;color:#0F172A;">${esc(r.c1)}</td>
                                        <td>${esc(r.c2)}</td>
                                        <td><span class="scrm-pill ${pillClassForBadge(r.badge)}" data-act="tbl-cycle" data-id="${esc(inst.id)}" data-rid="${r.id}" title="Cliquer pour changer le statut">${esc(r.badge)}</span></td>
                                        <td class="scrm-num" style="font-weight:700;">${esc(r.c4)}</td>
                                        <td style="color:#64748B;">${esc(r.c5)}</td>
                                        <td><button style="border:none;background:none;color:#94A3B8;cursor:pointer;" data-act="tbl-del" data-id="${esc(inst.id)}" data-rid="${r.id}">✕</button></td>
                                    </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>`;
            }
        }
    }

    /* ==================== RENDER SINGLE BLOCK & ZONE ON 2D STAGE ==================== */
    function renderZoneHtml(zn) {
        const isSel = ui.selectedKind === 'zone' && ui.selectedId === zn.id;
        return `
            <div class="scrm-zone ${isSel ? 'is-selected' : ''} ${zn.locked ? 'is-locked' : ''}"
                 data-zone-id="${esc(zn.id)}"
                 style="left:${zn.x}px;top:${zn.y}px;width:${zn.w}px;height:${zn.h}px;background:${esc(zn.tint)};border-color:${esc(zn.border)};">
                <div class="scrm-zone-hdr" data-drag-zone="${esc(zn.id)}" title="Glisser pour déplacer la zone et ses blocs (Alt = zone seule)">
                    <span class="scrm-zone-title">${esc(zn.title)}</span>
                    <span class="scrm-zone-actions">
                        <button class="scrm-zone-btn" data-act="zone-rename" data-zid="${esc(zn.id)}" title="Renommer">✎</button>
                        <button class="scrm-zone-btn" data-act="zone-color" data-zid="${esc(zn.id)}" title="Couleur">🎨</button>
                        <button class="scrm-zone-btn" data-act="zone-del" data-zid="${esc(zn.id)}" title="Supprimer la zone">✕</button>
                    </span>
                </div>
                <div class="scrm-rh scrm-rh-n" data-resize-zone="${esc(zn.id)}" data-dir="n"></div>
                <div class="scrm-rh scrm-rh-s" data-resize-zone="${esc(zn.id)}" data-dir="s"></div>
                <div class="scrm-rh scrm-rh-e" data-resize-zone="${esc(zn.id)}" data-dir="e"></div>
                <div class="scrm-rh scrm-rh-w" data-resize-zone="${esc(zn.id)}" data-dir="w"></div>
                <div class="scrm-rh scrm-rh-se" data-resize-zone="${esc(zn.id)}" data-dir="se"></div>
                <div class="scrm-rh scrm-rh-sw" data-resize-zone="${esc(zn.id)}" data-dir="sw"></div>
                <div class="scrm-rh scrm-rh-ne" data-resize-zone="${esc(zn.id)}" data-dir="ne"></div>
                <div class="scrm-rh scrm-rh-nw" data-resize-zone="${esc(zn.id)}" data-dir="nw"></div>
                <div class="scrm-dim-hud">${Math.round(zn.w)} × ${Math.round(zn.h)} px</div>
            </div>`;
    }

    function renderBlockHtml(inst) {
        const isSel = ui.selectedKind === 'block' && ui.selectedId === inst.id;
        const dispH = inst.collapsed ? 42 : inst.h;
        return `
            <div class="scrm-block ${isSel ? 'is-selected' : ''} ${inst.locked ? 'is-locked' : ''}"
                 data-block-id="${esc(inst.id)}"
                 style="left:${inst.x}px;top:${inst.y}px;width:${inst.w}px;height:${dispH}px;z-index:${inst.z || 10};">
                <div class="scrm-block-accent" style="background:${esc(inst.accentColor)};"></div>
                <div class="scrm-block-hdr" data-drag-block="${esc(inst.id)}">
                    <div class="scrm-block-hdr-left">
                        <span class="scrm-grip" title="Glisser sur la Map 2D">
                            <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor"><circle cx="2.5" cy="2.5" r="1.3"/><circle cx="7.5" cy="2.5" r="1.3"/><circle cx="2.5" cy="7" r="1.3"/><circle cx="7.5" cy="7" r="1.3"/><circle cx="2.5" cy="11.5" r="1.3"/><circle cx="7.5" cy="11.5" r="1.3"/></svg>
                        </span>
                        <span class="scrm-block-title" title="${esc(inst.customTitle)}">${esc(inst.customTitle)}</span>
                        <span class="scrm-block-tag">${esc(inst.subTag || '')}</span>
                    </div>
                    <div class="scrm-block-tools">
                        <button class="scrm-tool-btn" data-act="blk-inspect" data-id="${esc(inst.id)}" title="Inspecteur (Taille & Style)">⚙</button>
                        <button class="scrm-tool-btn" data-act="blk-dup" data-id="${esc(inst.id)}" title="Dupliquer">⧉</button>
                        <button class="scrm-tool-btn" data-act="blk-lock" data-id="${esc(inst.id)}" title="${inst.locked ? 'Déverrouiller' : 'Verrouiller'}">${inst.locked ? '🔒' : '🔓'}</button>
                        <button class="scrm-tool-btn" data-act="blk-collapse" data-id="${esc(inst.id)}" title="${inst.collapsed ? 'Déplier' : 'Réduire'}">${inst.collapsed ? '▸' : '▾'}</button>
                        <button class="scrm-tool-btn is-danger" data-act="blk-del" data-id="${esc(inst.id)}" title="Supprimer">✕</button>
                    </div>
                </div>
                ${inst.collapsed ? '' : `<div class="scrm-block-body">${renderBlockBody(inst)}</div>`}
                <div class="scrm-port scrm-port-n" data-port-block="${esc(inst.id)}" data-port-side="n" title="Tirer un lien stratégique depuis ce bloc"></div>
                <div class="scrm-port scrm-port-e" data-port-block="${esc(inst.id)}" data-port-side="e" title="Tirer un lien stratégique depuis ce bloc"></div>
                <div class="scrm-port scrm-port-s" data-port-block="${esc(inst.id)}" data-port-side="s" title="Tirer un lien stratégique depuis ce bloc"></div>
                <div class="scrm-port scrm-port-w" data-port-block="${esc(inst.id)}" data-port-side="w" title="Tirer un lien stratégique depuis ce bloc"></div>
                ${inst.collapsed ? '' : `
                    <div class="scrm-rh scrm-rh-n" data-resize-block="${esc(inst.id)}" data-dir="n"></div>
                    <div class="scrm-rh scrm-rh-s" data-resize-block="${esc(inst.id)}" data-dir="s"></div>
                    <div class="scrm-rh scrm-rh-e" data-resize-block="${esc(inst.id)}" data-dir="e"></div>
                    <div class="scrm-rh scrm-rh-w" data-resize-block="${esc(inst.id)}" data-dir="w"></div>
                    <div class="scrm-rh scrm-rh-se" data-resize-block="${esc(inst.id)}" data-dir="se" title="Étirer largeur & hauteur"></div>
                    <div class="scrm-rh scrm-rh-sw" data-resize-block="${esc(inst.id)}" data-dir="sw"></div>
                    <div class="scrm-rh scrm-rh-ne" data-resize-block="${esc(inst.id)}" data-dir="ne"></div>
                    <div class="scrm-rh scrm-rh-nw" data-resize-block="${esc(inst.id)}" data-dir="nw"></div>
                `}
                <div class="scrm-dim-hud">${Math.round(inst.w)} × ${Math.round(dispH)} px</div>
            </div>`;
    }

    function refreshBlockBodyOnly(instId) {
        const inst = getBlock(instId);
        if (!inst || !global.document) return;
        const doc = global.document;
        const card = doc.querySelector(`.scrm-block[data-block-id="${instId}"] .scrm-block-body`);
        if (!card) return;

        let focusMeta = null;
        const ae = doc.activeElement;
        if (ae && card.contains(ae)) {
            focusMeta = {
                act: ae.getAttribute('data-act'),
                key: ae.getAttribute('data-key'),
                idx: ae.getAttribute('data-idx'),
                k: ae.getAttribute('data-k'),
                sel: typeof ae.selectionStart === 'number' ? ae.selectionStart : null
            };
        }

        card.innerHTML = renderBlockBody(inst);

        if (focusMeta && focusMeta.act) {
            let sel = `[data-act="${focusMeta.act}"]`;
            if (focusMeta.key != null) sel += `[data-key="${focusMeta.key}"]`;
            if (focusMeta.idx != null) sel += `[data-idx="${focusMeta.idx}"]`;
            if (focusMeta.k != null) sel += `[data-k="${focusMeta.k}"]`;
            const target = card.querySelector(sel);
            if (target) {
                target.focus();
                if (focusMeta.sel != null) {
                    try { target.setSelectionRange(focusMeta.sel, focusMeta.sel); } catch (e) { }
                }
            }
        }
    }

    /* ==================== LEFT SIDEBAR TABS (CATALOG 346 / ZONES / INSPECTOR) ==================== */
    function getFilteredCatalog(query, catFilter) {
        const api = catApi();
        const q = String(query || '').toLowerCase().trim();
        return api.BLOCKS.filter(b => {
            if (catFilter && catFilter !== 'all' && b.catId !== catFilter) return false;
            if (!q) return true;
            return b.title.toLowerCase().includes(q) ||
                b.desc.toLowerCase().includes(q) ||
                (b.sub && b.sub.toLowerCase().includes(q)) ||
                b.type.toLowerCase().includes(q);
        });
    }

    function renderCatalogTab() {
        const api = catApi();
        const filtered = getFilteredCatalog(ui.search, ui.catId);
        const catCounts = Object.create(null);
        api.BLOCKS.forEach(b => { catCounts[b.catId] = (catCounts[b.catId] || 0) + 1; });

        // Group by category for clean SaaS scanning
        let listHtml = '';
        let lastCat = null;
        filtered.forEach(b => {
            const cat = api.getCategory(b.catId);
            if (b.catId !== lastCat) {
                lastCat = b.catId;
                listHtml += `<div class="scrm-cat-group-hdr"><span>${esc(cat.num)} · ${esc(cat.label)}</span></div>`;
            }
            listHtml += `
                <div class="scrm-cat-item" draggable="true" data-catalog-drag="${esc(b.type)}">
                    <span class="scrm-cat-dot" style="background:${esc(cat.color)};"></span>
                    <div class="scrm-cat-info">
                        <div class="scrm-cat-title">${esc(b.title)}</div>
                        <div class="scrm-cat-meta">
                            <span class="scrm-cat-sub">${esc(b.sub || cat.num)}</span>
                            <span class="scrm-cat-size">${b.defaultW}×${b.defaultH}</span>
                        </div>
                        <div class="scrm-cat-desc">${esc(b.desc)}</div>
                    </div>
                    <button class="scrm-cat-add-btn" data-act="add-block" data-type="${esc(b.type)}" title="Poser sur la Map">+</button>
                </div>`;
        });

        if (!filtered.length) {
            listHtml = `<div style="padding:24px 12px;text-align:center;color:#64748B;font-size:12px;">Aucun bloc trouvé pour « ${esc(ui.search)} ».</div>`;
        }

        return `
            <div class="scrm-cat-controls">
                <div class="scrm-search-wrap">
                    <svg class="scrm-search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input class="scrm-search-input" id="scrmCatalogSearch" placeholder="Rechercher parmi ${api.BLOCKS.length} blocs CRM..." value="${esc(ui.search)}">
                    ${ui.search ? `<button class="scrm-search-clear" data-act="clear-search">✕</button>` : ''}
                </div>
                <select class="scrm-cat-select" id="scrmCatalogCatSelect">
                    <option value="all" ${ui.catId === 'all' ? 'selected' : ''}>Toutes les 16 catégories (${api.BLOCKS.length} blocs)</option>
                    ${api.CATEGORIES.map(c => `<option value="${esc(c.id)}" ${ui.catId === c.id ? 'selected' : ''}>${esc(c.num)} · ${esc(c.label)} (${catCounts[c.id] || 0})</option>`).join('')}
                </select>
            </div>
            <div class="scrm-catalog-scroll" id="scrmCatalogScroll">${listHtml}</div>`;
    }

    function renderZonesAndFlowsTab(page) {
        return `
            <div class="scrm-inspector">
                <div class="scrm-insp-section">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span class="scrm-insp-title">Zones Stratégiques (${page.zones.length})</span>
                        <button class="scrm-mini-btn is-primary" data-act="add-zone">+ Nouvelle Zone</button>
                    </div>
                    <div style="font-size:11px;color:#64748B;">Les zones structurent votre map Notion en pôles métiers. Déplacez l'en-tête d'une zone pour déplacer tous ses blocs ensemble.</div>
                    ${page.zones.map(z => `
                        <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 8px;background:#FFF;border:1px solid #E2E8F0;border-radius:6px;cursor:pointer;" data-act="focus-zone" data-zid="${esc(z.id)}">
                            <span style="font-size:11.5px;font-weight:700;color:#0F172A;">${esc(z.title)}</span>
                            <span class="scrm-num" style="font-size:10.5px;color:#64748B;">${Math.round(z.w)}×${Math.round(z.h)}</span>
                        </div>`).join('')}
                </div>

                <div class="scrm-insp-section">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span class="scrm-insp-title">Flux & Liaisons (${page.links.length})</span>
                        <button class="scrm-mini-btn ${ui.linkingMode ? 'is-primary' : ''}" data-act="toggle-link-mode">${ui.linkingMode ? 'Liaison Active' : '🔗 Relier 2 blocs'}</button>
                    </div>
                    <div style="font-size:11px;color:#64748B;">Astuce : tirez directement depuis l'un des 4 points bleus (●) sur le bord d'un bloc vers un autre bloc.</div>
                    ${page.links.map(lk => {
                        const b1 = page.blocks.find(b => b.id === lk.fromId);
                        const b2 = page.blocks.find(b => b.id === lk.toId);
                        if (!b1 || !b2) return '';
                        return `
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;background:#FFF;border:1px solid #E2E8F0;border-radius:6px;font-size:11px;">
                                <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong>${esc(b1.customTitle)}</strong> → ${esc(b2.customTitle)} <em>(${esc(lk.label)})</em></span>
                                <button style="border:none;background:none;color:#DC2626;cursor:pointer;" data-act="del-link" data-link-id="${esc(lk.id)}">✕</button>
                            </div>`;
                    }).join('')}
                </div>

                <div class="scrm-insp-section">
                    <span class="scrm-insp-title">Organisation Automatique</span>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                        <button class="scrm-mini-btn" data-act="auto-align">✨ Auto-Aligner</button>
                        <button class="scrm-mini-btn" data-act="export-json">⬇ Export JSON</button>
                    </div>
                </div>
            </div>`;
    }

    function renderInspectorTab() {
        if (ui.selectedKind === 'zone') {
            const zn = getZone(ui.selectedId);
            if (!zn) return renderEmptyInspector();
            return `
                <div class="scrm-inspector">
                    <div class="scrm-insp-section">
                        <span class="scrm-insp-title">Zone Stratégique Sélectionnée</span>
                        <label class="scrm-field-lbl">Titre de la zone
                            <input class="scrm-input" value="${esc(zn.title)}" data-act="insp-zone" data-zid="${esc(zn.id)}" data-k="title">
                        </label>
                        <div class="scrm-insp-grid2">
                            <label class="scrm-field-lbl">Position X (px)
                                <input type="number" class="scrm-input scrm-num" value="${Math.round(zn.x)}" data-act="insp-zone" data-zid="${esc(zn.id)}" data-k="x">
                            </label>
                            <label class="scrm-field-lbl">Position Y (px)
                                <input type="number" class="scrm-input scrm-num" value="${Math.round(zn.y)}" data-act="insp-zone" data-zid="${esc(zn.id)}" data-k="y">
                            </label>
                            <label class="scrm-field-lbl">Largeur (px)
                                <input type="number" class="scrm-input scrm-num" value="${Math.round(zn.w)}" data-act="insp-zone" data-zid="${esc(zn.id)}" data-k="w">
                            </label>
                            <label class="scrm-field-lbl">Hauteur (px)
                                <input type="number" class="scrm-input scrm-num" value="${Math.round(zn.h)}" data-act="insp-zone" data-zid="${esc(zn.id)}" data-k="h">
                            </label>
                        </div>
                        <button class="scrm-mini-btn" style="color:#DC2626;" data-act="zone-del" data-zid="${esc(zn.id)}">Supprimer cette zone</button>
                    </div>
                </div>`;
        }

        const blk = ui.selectedKind === 'block' ? getBlock(ui.selectedId) : null;
        if (!blk) return renderEmptyInspector();
        const def = catApi().getBlockDef(blk.type);

        return `
            <div class="scrm-inspector">
                <div class="scrm-insp-section">
                    <span class="scrm-insp-title">Identité du Bloc</span>
                    <label class="scrm-field-lbl">Titre affiché
                        <input class="scrm-input" value="${esc(blk.customTitle)}" data-act="insp-blk" data-id="${esc(blk.id)}" data-k="customTitle">
                    </label>
                    <label class="scrm-field-lbl">Badge / Sous-catégorie
                        <input class="scrm-input" value="${esc(blk.subTag || '')}" data-act="insp-blk" data-id="${esc(blk.id)}" data-k="subTag">
                    </label>
                    <div style="font-size:10.5px;color:#64748B;">Composant : <code>${esc(def.type)}</code></div>
                </div>

                <div class="scrm-insp-section">
                    <span class="scrm-insp-title">Taille & Coordonnées 2D (Pixels)</span>
                    <div class="scrm-insp-grid2">
                        <label class="scrm-field-lbl">Largeur W (px)
                            <input type="number" min="240" max="1800" step="12" class="scrm-input scrm-num" id="scrmInspW" value="${Math.round(blk.w)}" data-act="insp-blk" data-id="${esc(blk.id)}" data-k="w">
                        </label>
                        <label class="scrm-field-lbl">Hauteur H (px)
                            <input type="number" min="140" max="1400" step="12" class="scrm-input scrm-num" id="scrmInspH" value="${Math.round(blk.h)}" data-act="insp-blk" data-id="${esc(blk.id)}" data-k="h">
                        </label>
                        <label class="scrm-field-lbl">Position X (px)
                            <input type="number" min="0" max="${STAGE_W}" step="12" class="scrm-input scrm-num" id="scrmInspX" value="${Math.round(blk.x)}" data-act="insp-blk" data-id="${esc(blk.id)}" data-k="x">
                        </label>
                        <label class="scrm-field-lbl">Position Y (px)
                            <input type="number" min="0" max="${STAGE_H}" step="12" class="scrm-input scrm-num" id="scrmInspY" value="${Math.round(blk.y)}" data-act="insp-blk" data-id="${esc(blk.id)}" data-k="y">
                        </label>
                    </div>
                    <span style="font-size:10.5px;font-weight:700;color:#475569;margin-top:2px;">Tailles rapides :</span>
                    <div class="scrm-size-presets">
                        <button class="scrm-preset-btn" data-act="blk-size" data-id="${esc(blk.id)}" data-w="336" data-h="228">Compact<br>336×228</button>
                        <button class="scrm-preset-btn" data-act="blk-size" data-id="${esc(blk.id)}" data-w="468" data-h="324">Standard<br>468×324</button>
                        <button class="scrm-preset-btn" data-act="blk-size" data-id="${esc(blk.id)}" data-w="648" data-h="360">Large<br>648×360</button>
                        <button class="scrm-preset-btn" data-act="blk-size" data-id="${esc(blk.id)}" data-w="888" data-h="444">XL Table<br>888×444</button>
                        <button class="scrm-preset-btn" data-act="blk-size" data-id="${esc(blk.id)}" data-w="444" data-h="564">Vertical<br>444×564</button>
                        <button class="scrm-preset-btn" data-act="blk-size" data-id="${esc(blk.id)}" data-w="1140" data-h="480">Panoramique<br>1140×480</button>
                    </div>
                </div>

                <div class="scrm-insp-section">
                    <span class="scrm-insp-title">Couleur d'Accentuation SaaS</span>
                    <div class="scrm-color-swatches">
                        ${ACCENT_PALETTE.map(c => `<button class="scrm-swatch ${blk.accentColor === c ? 'is-active' : ''}" style="background:${c};" data-act="blk-color" data-id="${esc(blk.id)}" data-color="${c}"></button>`).join('')}
                    </div>
                </div>

                <div class="scrm-insp-section">
                    <span class="scrm-insp-title">Actions sur le Bloc</span>
                    <div class="scrm-insp-grid2">
                        <button class="scrm-mini-btn" data-act="blk-front" data-id="${esc(blk.id)}">↑ Premier plan</button>
                        <button class="scrm-mini-btn" data-act="blk-dup" data-id="${esc(blk.id)}">⧉ Dupliquer</button>
                        <button class="scrm-mini-btn" data-act="blk-reset" data-id="${esc(blk.id)}">↺ Reset données</button>
                        <button class="scrm-mini-btn" style="color:#DC2626;" data-act="blk-del" data-id="${esc(blk.id)}">✕ Supprimer</button>
                    </div>
                </div>
            </div>`;
    }

    function renderEmptyInspector() {
        return `
            <div class="scrm-inspector">
                <div class="scrm-insp-section" style="text-align:center;padding:24px 14px;">
                    <div style="font-size:22px;margin-bottom:6px;">📐</div>
                    <strong style="font-size:12.5px;color:#0F172A;">Aucun bloc sélectionné</strong>
                    <div style="font-size:11.5px;color:#64748B;">Cliquez sur n'importe quel bloc ou zone stratégique sur la Map à droite pour modifier ses dimensions exactes (L × H), ses coordonnées (X, Y) ou sa couleur.</div>
                </div>
            </div>`;
    }

    /* ==================== MINI-MAP & SLASH PALETTE ==================== */
    function renderMinimapHtml(page) {
        if (!ui.minimapOpen) return '';
        const mw = 208;
        const mh = 128;
        const sx = mw / STAGE_W;
        const sy = mh / STAGE_H;
        const vp = getViewportEl();
        const zoom = page.zoom || 1;
        const vx = vp ? Math.round((vp.scrollLeft / zoom) * sx) : 0;
        const vy = vp ? Math.round((vp.scrollTop / zoom) * sy) : 0;
        const vw = vp ? Math.round((vp.clientWidth / zoom) * sx) : 55;
        const vh = vp ? Math.round((vp.clientHeight / zoom) * sy) : 38;

        return `
            <div class="scrm-minimap" id="scrmMinimap">
                <div class="scrm-minimap-hdr">
                    <span>Radar Map 2D (${page.blocks.length} blocs)</span>
                    <span data-act="toggle-minimap" style="cursor:pointer;">▾</span>
                </div>
                <div class="scrm-minimap-canvas" id="scrmMinimapCanvas">
                    ${page.zones.map(z => `<div class="scrm-mm-zone" style="left:${Math.round(z.x * sx)}px;top:${Math.round(z.y * sy)}px;width:${Math.max(4, Math.round(z.w * sx))}px;height:${Math.max(4, Math.round(z.h * sy))}px;"></div>`).join('')}
                    ${page.blocks.map(b => `<div class="scrm-mm-blk ${ui.selectedId === b.id ? 'is-selected' : ''}" style="left:${Math.round(b.x * sx)}px;top:${Math.round(b.y * sy)}px;width:${Math.max(4, Math.round(b.w * sx))}px;height:${Math.max(3, Math.round((b.collapsed ? 42 : b.h) * sy))}px;"></div>`).join('')}
                    <div class="scrm-mm-view" id="scrmMinimapView" style="left:${vx}px;top:${vy}px;width:${vw}px;height:${vh}px;"></div>
                </div>
            </div>`;
    }

    function updateMinimapViewportBox() {
        const vp = getViewportEl();
        const box = global.document && global.document.getElementById('scrmMinimapView');
        if (!vp || !box) return;
        const page = activePage();
        const zoom = page.zoom || 1;
        const sx = 208 / STAGE_W;
        const sy = 128 / STAGE_H;
        box.style.left = Math.round((vp.scrollLeft / zoom) * sx) + 'px';
        box.style.top = Math.round((vp.scrollTop / zoom) * sy) + 'px';
        box.style.width = Math.round((vp.clientWidth / zoom) * sx) + 'px';
        box.style.height = Math.round((vp.clientHeight / zoom) * sy) + 'px';
    }

    function renderPaletteModalHtml() {
        if (!ui.paletteOpen) return '';
        const api = catApi();
        const list = getFilteredCatalog(ui.paletteQuery, ui.paletteCat);
        const shown = list.slice(0, 80);
        return `
            <div class="scrm-modal-backdrop" data-act="close-palette-bg">
                <div class="scrm-palette" onclick="event.stopPropagation()">
                    <div class="scrm-palette-top">
                        <span style="font-size:16px;color:#2563EB;font-weight:800;">/</span>
                        <input class="scrm-palette-input" id="scrmPaletteInput" placeholder="Rechercher parmi les ${api.BLOCKS.length} blocs CRM (ex: Kanban, Devis, LOA, Immo, RFM, Qualiopi...)" value="${esc(ui.paletteQuery)}">
                        <span class="scrm-badge-count">${list.length} blocs</span>
                        <button class="scrm-mini-btn" data-act="close-palette">Échap</button>
                    </div>
                    <div class="scrm-palette-cats">
                        <button class="scrm-pal-cat ${ui.paletteCat === 'all' ? 'is-active' : ''}" data-act="pal-cat" data-cat="all">Tous (${api.BLOCKS.length})</button>
                        ${api.CATEGORIES.map(c => `<button class="scrm-pal-cat ${ui.paletteCat === c.id ? 'is-active' : ''}" data-act="pal-cat" data-cat="${esc(c.id)}">${esc(c.num)} · ${esc(c.label)}</button>`).join('')}
                    </div>
                    <div class="scrm-palette-list">
                        ${shown.map((b, i) => {
                            const cat = api.getCategory(b.catId);
                            return `
                                <div class="scrm-pal-item ${i === ui.paletteIdx ? 'is-focused' : ''}" data-act="pal-pick" data-type="${esc(b.type)}">
                                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                                        <strong style="font-size:12.5px;color:#0F172A;">${esc(b.title)}</strong>
                                        <span class="scrm-pill scrm-pill-slate" style="font-size:9.5px;">${esc(b.sub || cat.num)} · ${b.defaultW}×${b.defaultH}</span>
                                    </div>
                                    <div style="font-size:11px;color:#64748B;">${esc(b.desc)}</div>
                                </div>`;
                        }).join('')}
                    </div>
                </div>
            </div>`;
    }

    /* ==================== MAIN FULL WORKSPACE RENDER ==================== */
    function getMountEl() {
        return global.document ? global.document.getElementById('crmMount') : null;
    }

    function getViewportEl() {
        return global.document ? global.document.getElementById('scrmMapViewport') : null;
    }

    function renderAll() {
        const mount = getMountEl();
        if (!mount) return;
        const api = catApi();
        if (!api) return;

        const prevVp = getViewportEl();
        if (prevVp) {
            ui.scrollLeft = prevVp.scrollLeft;
            ui.scrollTop = prevVp.scrollTop;
        }

        const page = activePage();
        const zoom = clamp(Number(page.zoom) || 1, 0.45, 1.5);
        const sizerW = Math.round(STAGE_W * zoom);
        const sizerH = Math.round(STAGE_H * zoom);
        const svgAndPills = buildSvgAndLabelsHtml(page);

        mount.innerHTML = `
            <div class="scrm-root ${ui.linkingMode ? 'is-linking-mode' : ''}" id="scrmRoot">
                <!-- TOP ENTERPRISE SAAS HEADER -->
                <header class="scrm-topbar">
                    <div class="scrm-topbar-left">
                        <button class="scrm-exit-btn" data-act="exit-crm" title="Quitter le CRM et revenir à l'accueil">
                            ← Quitter
                        </button>
                        <button class="scrm-btn" data-act="toggle-sidebar" title="Afficher / Masquer la bibliothèque gauche">
                            ☰ Bibliothèque
                        </button>
                        <div class="scrm-brand">
                            <div class="scrm-brand-mark">CR</div>
                            <div class="scrm-brand-text">
                                <span class="scrm-brand-title">CRM Studio Enterprise</span>
                                <span class="scrm-brand-sub">${api.BLOCKS.length} Blocs · Map Stratégique 2D</span>
                            </div>
                        </div>
                        <input class="scrm-page-title-input" value="${esc(page.name)}" data-act="page-rename" title="Renommer cette Map CRM">
                        <select class="scrm-preset-select" id="scrmTemplateSelect" title="Charger un modèle sectoriel sur une nouvelle Map">
                            <option value="">+ Modèle sectoriel rapide...</option>
                            ${api.TEMPLATES.map(t => `<option value="${esc(t.id)}">${esc(t.icon)} ${esc(t.name)}</option>`).join('')}
                        </select>
                    </div>

                    <div class="scrm-topbar-right">
                        <button class="scrm-btn scrm-btn-primary" data-act="open-palette">
                            + Ajouter Bloc ( / )
                        </button>
                        <button class="scrm-btn" data-act="add-zone" title="Créer un cadre de Zone Stratégique sur la map">
                            ⬜ + Zone
                        </button>
                        <button class="scrm-btn ${ui.linkingMode ? 'is-active' : ''}" data-act="toggle-link-mode" title="Relier stratégiquement deux blocs par une flèche orientée">
                            🔗 Relier
                        </button>
                        <button class="scrm-btn" data-act="auto-align" title="Réorganiser et aligner proprement les blocs sur la grille">
                            ✨ Aligner
                        </button>
                        <button class="scrm-btn ${page.snapGrid ? 'is-active' : ''}" data-act="toggle-snap" title="Aimantation grille 12px & guides d'alignement">
                            ⊞ Grille
                        </button>
                        <div class="scrm-zoom-group">
                            <button class="scrm-zoom-btn" data-act="zoom-out" title="Dézoomer">−</button>
                            <span class="scrm-zoom-val" data-act="zoom-reset" title="Réinitialiser 100%">${Math.round(zoom * 100)}%</span>
                            <button class="scrm-zoom-btn" data-act="zoom-in" title="Zoomer">+</button>
                        </div>
                    </div>
                </header>

                <!-- MAIN WORKSPACE : LEFT LIBRARY/INSPECTOR + RIGHT 2D STRATEGIC NOTION MAP -->
                <div class="scrm-workspace">
                    <aside class="scrm-sidebar ${ui.sidebarCollapsed ? 'is-collapsed' : ''}">
                        <div class="scrm-maps-strip">
                            <div class="scrm-maps-head">
                                <span class="scrm-maps-label">Mes Maps CRM (${store.pages.length})</span>
                                <button class="scrm-maps-add" data-act="new-blank-map">+ Map vierge</button>
                            </div>
                            <div class="scrm-maps-list">
                                ${store.pages.map(p => `
                                    <div class="scrm-map-pill ${p.id === page.id ? 'is-active' : ''}" data-act="switch-map" data-pid="${esc(p.id)}">
                                        <span>${esc(p.icon || '🗺️')} ${esc(p.name)}</span>
                                        ${store.pages.length > 1 ? `<button class="scrm-map-pill-del" data-act="del-map" data-pid="${esc(p.id)}" title="Supprimer cette map">✕</button>` : ''}
                                    </div>`).join('')}
                            </div>
                        </div>

                        <div class="scrm-side-tabs">
                            <button class="scrm-side-tab ${ui.sideTab === 'catalog' ? 'is-active' : ''}" data-act="side-tab" data-tab="catalog">
                                Blocs <span class="scrm-badge-count">${api.BLOCKS.length}</span>
                            </button>
                            <button class="scrm-side-tab ${ui.sideTab === 'inspector' ? 'is-active' : ''}" data-act="side-tab" data-tab="inspector">
                                Taille & Style
                            </button>
                            <button class="scrm-side-tab ${ui.sideTab === 'zones' ? 'is-active' : ''}" data-act="side-tab" data-tab="zones">
                                Zones & Flux
                            </button>
                        </div>

                        ${ui.sideTab === 'catalog' ? renderCatalogTab() : (ui.sideTab === 'inspector' ? renderInspectorTab() : renderZonesAndFlowsTab(page))}
                    </aside>

                    <!-- RIGHT 2D STRATEGIC NOTION MAP -->
                    <section class="scrm-map-shell">
                        ${ui.linkingMode ? `
                            <div class="scrm-map-Banner">
                                <span>🔗 <strong>Mode Liaison Stratégique :</strong> ${ui.linkFromId ? 'Cliquez maintenant sur le bloc de destination' : 'Cliquez sur le bloc source (ou tirez un point bleu ●)'}</span>
                                <button class="scrm-mini-btn" data-act="toggle-link-mode">Terminer</button>
                            </div>` : ''}

                        <div class="scrm-map-viewport" id="scrmMapViewport">
                            <div class="scrm-map-stage-sizer" style="width:${sizerW}px;height:${sizerH}px;">
                                <div class="scrm-map-stage" id="scrmMapStage" style="transform:scale(${zoom});">
                                    ${page.zones.map(renderZoneHtml).join('')}
                                    ${svgAndPills.svg}
                                    <div id="scrmConnPillsLayer">${svgAndPills.pills}</div>
                                    ${page.blocks.map(renderBlockHtml).join('')}
                                </div>
                            </div>
                        </div>

                        ${ui.minimapOpen ? renderMinimapHtml(page) : `<button class="scrm-btn" style="position:absolute;right:16px;bottom:16px;z-index:32;" data-act="toggle-minimap">🗺️ Mini-Map</button>`}
                    </section>
                </div>

                ${renderPaletteModalHtml()}
            </div>`;

        bindDomListenersOnce();

        const newVp = getViewportEl();
        if (newVp) {
            newVp.scrollLeft = ui.scrollLeft;
            newVp.scrollTop = ui.scrollTop;
            updateMinimapViewportBox();
        }
        if (ui.paletteOpen && global.document) {
            const inp = global.document.getElementById('scrmPaletteInput');
            if (inp) inp.focus();
        }
    }

    /* ==================== EXIT STANDALONE CRM ==================== */
    function exitCrmStandalone() {
        if (ui.voipTimer) {
            clearInterval(ui.voipTimer);
            ui.voipTimer = null;
        }
        if (typeof global.exitModuleFullscreen === 'function' && global.document && global.document.body.classList.contains('mr-app-fullscreen')) {
            global.exitModuleFullscreen();
            return;
        }
        if (typeof global.switchTab === 'function') {
            global.switchTab('tab-agenda', true);
        }
    }

    /* ==================== HIGH-FPS 2D POINTER INTERACTIONS (MOVE / 8-WAY RESIZE / LINK / PAN) ==================== */
    let listenersBound = false;
    let activeDrag = null; // { mode: 'move-block'|'resize-block'|'move-zone'|'resize-zone'|'draw-link'|'pan', ... }
    let dragKanbanCard = null;

    function computeAlignmentSnap(movingBlk, rawX, rawY, page) {
        const guides = [];
        let x = rawX;
        let y = rawY;
        const h = movingBlk.collapsed ? 42 : movingBlk.h;
        const tol = 7;

        let snappedX = false;
        let snappedY = false;

        for (let i = 0; i < page.blocks.length; i++) {
            const o = page.blocks[i];
            if (o.id === movingBlk.id) continue;
            const oh = o.collapsed ? 42 : o.h;

            if (!snappedX) {
                const xPairs = [
                    [rawX, o.x],
                    [rawX, o.x + o.w],
                    [rawX + movingBlk.w, o.x + o.w],
                    [rawX + movingBlk.w, o.x],
                    [rawX + movingBlk.w / 2, o.x + o.w / 2]
                ];
                for (let p = 0; p < xPairs.length; p++) {
                    const diff = xPairs[p][1] - xPairs[p][0];
                    if (Math.abs(diff) <= tol) {
                        x = rawX + diff;
                        snappedX = true;
                        guides.push({
                            x1: xPairs[p][1],
                            y1: Math.min(y, o.y) - 24,
                            x2: xPairs[p][1],
                            y2: Math.max(y + h, o.y + oh) + 24
                        });
                        break;
                    }
                }
            }

            if (!snappedY) {
                const yPairs = [
                    [rawY, o.y],
                    [rawY, o.y + oh],
                    [rawY + h, o.y + oh],
                    [rawY + h, o.y],
                    [rawY + h / 2, o.y + oh / 2]
                ];
                for (let p = 0; p < yPairs.length; p++) {
                    const diff = yPairs[p][1] - yPairs[p][0];
                    if (Math.abs(diff) <= tol) {
                        y = rawY + diff;
                        snappedY = true;
                        guides.push({
                            x1: Math.min(x, o.x) - 24,
                            y1: yPairs[p][1],
                            x2: Math.max(x + movingBlk.w, o.x + o.w) + 24,
                            y2: yPairs[p][1]
                        });
                        break;
                    }
                }
            }
        }

        if (!snappedX) x = snap(x, page.snapGrid);
        if (!snappedY) y = snap(y, page.snapGrid);
        return { x, y, guides };
    }

    function apply8WayResize(orig, dir, dx, dy, minW, minH, snapOn) {
        let x = orig.x;
        let y = orig.y;
        let w = orig.w;
        let h = orig.h;

        if (dir.includes('e')) {
            w = clamp(snap(orig.w + dx, snapOn), minW, 2200);
        }
        if (dir.includes('s')) {
            h = clamp(snap(orig.h + dy, snapOn), minH, 1600);
        }
        if (dir.includes('w')) {
            const maxLeftShift = orig.w - minW;
            const shift = clamp(snap(dx, snapOn), -orig.x, maxLeftShift);
            x = orig.x + shift;
            w = orig.w - shift;
        }
        if (dir.includes('n')) {
            const maxTopShift = orig.h - minH;
            const shift = clamp(snap(dy, snapOn), -orig.y, maxTopShift);
            y = orig.y + shift;
            h = orig.h - shift;
        }
        return { x, y, w, h };
    }

    function stageCoordsFromEvent(ev) {
        const stage = global.document.getElementById('scrmMapStage');
        const page = activePage();
        const zoom = page.zoom || 1;
        if (!stage) return { x: 100, y: 100 };
        const rect = stage.getBoundingClientRect();
        return {
            x: clamp((ev.clientX - rect.left) / zoom, 12, STAGE_W - 100),
            y: clamp((ev.clientY - rect.top) / zoom, 12, STAGE_H - 100)
        };
    }

    function bindDomListenersOnce() {
        if (listenersBound || !global.document) return;
        listenersBound = true;
        const doc = global.document;

        /* ---- MOUSE DOWN: 8-WAY RESIZE, BLOCK MOVE, ZONE GROUP MOVE, PORT LINK, CANVAS PAN ---- */
        doc.addEventListener('mousedown', function (ev) {
            const mount = getMountEl();
            if (!mount || !mount.contains(ev.target)) return;
            if (ev.button !== 0) return;

            const page = activePage();
            const zoom = page.zoom || 1;

            // 1. Port link drag
            const portEl = ev.target.closest('[data-port-block]');
            if (portEl) {
                ev.preventDefault();
                ev.stopPropagation();
                const fromBlk = getBlock(portEl.getAttribute('data-port-block'));
                if (!fromBlk) return;
                const pt = stageCoordsFromEvent(ev);
                activeDrag = {
                    mode: 'draw-link',
                    fromId: fromBlk.id,
                    startX: pt.x,
                    startY: pt.y
                };
                ui.tempLink = { x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y };
                refreshConnectorsFast();
                return;
            }

            // 2. 8-way Block Resize
            const rhBlk = ev.target.closest('[data-resize-block]');
            if (rhBlk) {
                ev.preventDefault();
                ev.stopPropagation();
                const blk = getBlock(rhBlk.getAttribute('data-resize-block'));
                if (!blk || blk.locked) return;
                ui.selectedKind = 'block';
                ui.selectedId = blk.id;
                const domEl = doc.querySelector(`.scrm-block[data-block-id="${blk.id}"]`);
                if (domEl) domEl.classList.add('is-resizing', 'is-selected');
                activeDrag = {
                    mode: 'resize-block',
                    blk: blk,
                    domEl: domEl,
                    dir: rhBlk.getAttribute('data-dir'),
                    clientX0: ev.clientX,
                    clientY0: ev.clientY,
                    orig: { x: blk.x, y: blk.y, w: blk.w, h: blk.h },
                    zoom: zoom
                };
                return;
            }

            // 3. 8-way Zone Resize
            const rhZn = ev.target.closest('[data-resize-zone]');
            if (rhZn) {
                ev.preventDefault();
                ev.stopPropagation();
                const zn = getZone(rhZn.getAttribute('data-resize-zone'));
                if (!zn || zn.locked) return;
                ui.selectedKind = 'zone';
                ui.selectedId = zn.id;
                const domEl = doc.querySelector(`.scrm-zone[data-zone-id="${zn.id}"]`);
                if (domEl) domEl.classList.add('is-resizing', 'is-selected');
                activeDrag = {
                    mode: 'resize-zone',
                    zn: zn,
                    domEl: domEl,
                    dir: rhZn.getAttribute('data-dir'),
                    clientX0: ev.clientX,
                    clientY0: ev.clientY,
                    orig: { x: zn.x, y: zn.y, w: zn.w, h: zn.h },
                    zoom: zoom
                };
                return;
            }

            // 4. Block selection & linking mode click
            const blockCard = ev.target.closest('.scrm-block[data-block-id]');
            if (blockCard) {
                const bid = blockCard.getAttribute('data-block-id');
                if (ui.linkingMode) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    if (!ui.linkFromId) {
                        ui.linkFromId = bid;
                        renderAll();
                    } else if (ui.linkFromId !== bid) {
                        page.links.push({ id: uid('lnk'), fromId: ui.linkFromId, toId: bid, label: 'Flux CRM' });
                        ui.linkFromId = null;
                        ui.linkingMode = false;
                        saveStore();
                        renderAll();
                    }
                    return;
                }
                if (ui.selectedId !== bid || ui.selectedKind !== 'block') {
                    ui.selectedKind = 'block';
                    ui.selectedId = bid;
                    doc.querySelectorAll('.scrm-block.is-selected, .scrm-zone.is-selected').forEach(el => el.classList.remove('is-selected'));
                    blockCard.classList.add('is-selected');
                    if (ui.sideTab === 'inspector') {
                        const side = doc.querySelector('.scrm-inspector');
                        if (side) side.outerHTML = renderInspectorTab();
                    }
                }
            }

            // 5. Block Header Move
            const dragHdr = ev.target.closest('[data-drag-block]');
            if (dragHdr && !ev.target.closest('button, input, textarea, select')) {
                const blk = getBlock(dragHdr.getAttribute('data-drag-block'));
                if (!blk || blk.locked) return;
                ev.preventDefault();
                page.zCounter = (page.zCounter || 20) + 1;
                blk.z = page.zCounter;
                const domEl = doc.querySelector(`.scrm-block[data-block-id="${blk.id}"]`);
                if (domEl) {
                    domEl.style.zIndex = blk.z;
                    domEl.classList.add('is-dragging');
                }
                activeDrag = {
                    mode: 'move-block',
                    blk: blk,
                    domEl: domEl,
                    clientX0: ev.clientX,
                    clientY0: ev.clientY,
                    origX: blk.x,
                    origY: blk.y,
                    zoom: zoom,
                    moved: false
                };
                return;
            }

            // 6. Strategic Zone Header Move (moves contained blocks too unless Alt pressed!)
            const dragZn = ev.target.closest('[data-drag-zone]');
            if (dragZn && !ev.target.closest('button')) {
                const zn = getZone(dragZn.getAttribute('data-drag-zone'));
                if (!zn || zn.locked) return;
                ev.preventDefault();
                ui.selectedKind = 'zone';
                ui.selectedId = zn.id;
                const domEl = doc.querySelector(`.scrm-zone[data-zone-id="${zn.id}"]`);
                const childBlocks = ev.altKey ? [] : page.blocks.filter(b =>
                    b.x >= zn.x - 8 && (b.x + b.w) <= (zn.x + zn.w + 8) &&
                    b.y >= zn.y - 8 && (b.y + (b.collapsed ? 42 : b.h)) <= (zn.y + zn.h + 8) && !b.locked
                ).map(b => ({
                    blk: b,
                    origX: b.x,
                    origY: b.y,
                    domEl: doc.querySelector(`.scrm-block[data-block-id="${b.id}"]`)
                }));
                activeDrag = {
                    mode: 'move-zone',
                    zn: zn,
                    domEl: domEl,
                    children: childBlocks,
                    clientX0: ev.clientX,
                    clientY0: ev.clientY,
                    origX: zn.x,
                    origY: zn.y,
                    zoom: zoom
                };
                return;
            }

            // 7. Mini-map click-to-jump
            const mmCanvas = ev.target.closest('#scrmMinimapCanvas');
            if (mmCanvas) {
                const vp = getViewportEl();
                if (vp) {
                    const r = mmCanvas.getBoundingClientRect();
                    const rx = (ev.clientX - r.left) / r.width;
                    const ry = (ev.clientY - r.top) / r.height;
                    vp.scrollLeft = Math.max(0, rx * STAGE_W * zoom - vp.clientWidth / 2);
                    vp.scrollTop = Math.max(0, ry * STAGE_H * zoom - vp.clientHeight / 2);
                    updateMinimapViewportBox();
                }
                return;
            }

            // 8. Empty Canvas Drag-to-Pan
            if (ev.target.id === 'scrmMapStage' || ev.target.classList.contains('scrm-zone')) {
                const vp = getViewportEl();
                if (ev.target.id === 'scrmMapStage') {
                    ui.selectedKind = null;
                    ui.selectedId = null;
                    doc.querySelectorAll('.scrm-block.is-selected, .scrm-zone.is-selected').forEach(el => el.classList.remove('is-selected'));
                }
                if (vp && ev.target.id === 'scrmMapStage') {
                    vp.classList.add('is-panning');
                    activeDrag = {
                        mode: 'pan',
                        vp: vp,
                        clientX0: ev.clientX,
                        clientY0: ev.clientY,
                        sl0: vp.scrollLeft,
                        st0: vp.scrollTop
                    };
                }
            }
        });

        /* ---- MOUSE MOVE: 60FPS DIRECT DOM UPDATES ---- */
        doc.addEventListener('mousemove', function (ev) {
            if (!activeDrag) return;
            const page = activePage();

            if (activeDrag.mode === 'pan') {
                activeDrag.vp.scrollLeft = activeDrag.sl0 - (ev.clientX - activeDrag.clientX0);
                activeDrag.vp.scrollTop = activeDrag.st0 - (ev.clientY - activeDrag.clientY0);
                updateMinimapViewportBox();
                return;
            }

            if (activeDrag.mode === 'draw-link') {
                const pt = stageCoordsFromEvent(ev);
                ui.tempLink = { x1: activeDrag.startX, y1: activeDrag.startY, x2: pt.x, y2: pt.y };
                refreshConnectorsFast();
                return;
            }

            const dx = (ev.clientX - activeDrag.clientX0) / activeDrag.zoom;
            const dy = (ev.clientY - activeDrag.clientY0) / activeDrag.zoom;

            if (activeDrag.mode === 'move-block') {
                const blk = activeDrag.blk;
                const rawX = clamp(activeDrag.origX + dx, 12, STAGE_W - blk.w - 12);
                const rawY = clamp(activeDrag.origY + dy, 12, STAGE_H - (blk.collapsed ? 42 : blk.h) - 12);
                const aligned = computeAlignmentSnap(blk, rawX, rawY, page);
                blk.x = aligned.x;
                blk.y = aligned.y;
                ui.guides = aligned.guides;
                activeDrag.moved = true;
                if (activeDrag.domEl) {
                    activeDrag.domEl.style.left = blk.x + 'px';
                    activeDrag.domEl.style.top = blk.y + 'px';
                }
                refreshConnectorsFast();
                return;
            }

            if (activeDrag.mode === 'resize-block') {
                const blk = activeDrag.blk;
                const res = apply8WayResize(activeDrag.orig, activeDrag.dir, dx, dy, 240, 140, page.snapGrid);
                blk.x = res.x; blk.y = res.y; blk.w = res.w; blk.h = res.h;
                blk.expandedH = res.h;
                if (activeDrag.domEl) {
                    activeDrag.domEl.style.left = res.x + 'px';
                    activeDrag.domEl.style.top = res.y + 'px';
                    activeDrag.domEl.style.width = res.w + 'px';
                    activeDrag.domEl.style.height = res.h + 'px';
                    const hud = activeDrag.domEl.querySelector('.scrm-dim-hud');
                    if (hud) hud.textContent = `${Math.round(res.w)} × ${Math.round(res.h)} px`;
                }
                refreshConnectorsFast();
                return;
            }

            if (activeDrag.mode === 'move-zone') {
                const zn = activeDrag.zn;
                const nx = snap(clamp(activeDrag.origX + dx, 12, STAGE_W - zn.w - 12), page.snapGrid);
                const ny = snap(clamp(activeDrag.origY + dy, 12, STAGE_H - zn.h - 12), page.snapGrid);
                const sdx = nx - activeDrag.origX;
                const sdy = ny - activeDrag.origY;
                zn.x = nx; zn.y = ny;
                if (activeDrag.domEl) {
                    activeDrag.domEl.style.left = nx + 'px';
                    activeDrag.domEl.style.top = ny + 'px';
                }
                activeDrag.children.forEach(ch => {
                    ch.blk.x = ch.origX + sdx;
                    ch.blk.y = ch.origY + sdy;
                    if (ch.domEl) {
                        ch.domEl.style.left = ch.blk.x + 'px';
                        ch.domEl.style.top = ch.blk.y + 'px';
                    }
                });
                refreshConnectorsFast();
                return;
            }

            if (activeDrag.mode === 'resize-zone') {
                const zn = activeDrag.zn;
                const res = apply8WayResize(activeDrag.orig, activeDrag.dir, dx, dy, 280, 180, page.snapGrid);
                zn.x = res.x; zn.y = res.y; zn.w = res.w; zn.h = res.h;
                if (activeDrag.domEl) {
                    activeDrag.domEl.style.left = res.x + 'px';
                    activeDrag.domEl.style.top = res.y + 'px';
                    activeDrag.domEl.style.width = res.w + 'px';
                    activeDrag.domEl.style.height = res.h + 'px';
                    const hud = activeDrag.domEl.querySelector('.scrm-dim-hud');
                    if (hud) hud.textContent = `${Math.round(res.w)} × ${Math.round(res.h)} px`;
                }
            }
        });

        /* ---- MOUSE UP: COMMIT TO STORE ---- */
        doc.addEventListener('mouseup', function (ev) {
            if (!activeDrag) return;
            const d = activeDrag;
            activeDrag = null;

            if (d.mode === 'pan') {
                if (d.vp) d.vp.classList.remove('is-panning');
                return;
            }

            if (d.mode === 'draw-link') {
                ui.tempLink = null;
                const targetCard = ev.target && ev.target.closest ? ev.target.closest('.scrm-block[data-block-id]') : null;
                if (targetCard) {
                    const toId = targetCard.getAttribute('data-block-id');
                    if (toId && toId !== d.fromId) {
                        const page = activePage();
                        if (!page.links.some(l => l.fromId === d.fromId && l.toId === toId)) {
                            page.links.push({ id: uid('lnk'), fromId: d.fromId, toId: toId, label: 'Flux CRM' });
                            saveStore();
                        }
                    }
                }
                renderAll();
                return;
            }

            ui.guides = [];
            if (d.domEl) d.domEl.classList.remove('is-dragging', 'is-resizing');
            saveStore();
            refreshConnectorsFast();
            if (ui.sideTab === 'inspector') {
                const side = doc.querySelector('.scrm-inspector');
                if (side) side.outerHTML = renderInspectorTab();
            }
            const mm = doc.getElementById('scrmMinimap');
            if (mm) mm.outerHTML = renderMinimapHtml(activePage());
        });

        /* ---- HTML5 DRAG FROM LEFT CATALOG & KANBAN CARDS ---- */
        doc.addEventListener('dragstart', function (ev) {
            const catItem = ev.target.closest('[data-catalog-drag]');
            if (catItem) {
                ev.dataTransfer.setData('text/scrm-block-type', catItem.getAttribute('data-catalog-drag'));
                ev.dataTransfer.effectAllowed = 'copy';
                return;
            }
            const kbCard = ev.target.closest('[data-kb-card]');
            if (kbCard) {
                dragKanbanCard = {
                    instId: kbCard.getAttribute('data-id'),
                    cardId: kbCard.getAttribute('data-kb-card')
                };
                ev.dataTransfer.setData('text/plain', dragKanbanCard.cardId);
            }
        });

        doc.addEventListener('dragover', function (ev) {
            const mount = getMountEl();
            if (!mount || !mount.contains(ev.target)) return;
            if (ev.target.closest('#scrmMapViewport') || ev.target.closest('[data-kb-stage]')) {
                ev.preventDefault();
            }
        });

        doc.addEventListener('drop', function (ev) {
            const mount = getMountEl();
            if (!mount || !mount.contains(ev.target)) return;

            const kbCol = ev.target.closest('[data-kb-stage]');
            if (kbCol && dragKanbanCard) {
                ev.preventDefault();
                const inst = getBlock(dragKanbanCard.instId);
                if (inst && inst.data && Array.isArray(inst.data.cards)) {
                    const card = inst.data.cards.find(c => String(c.id) === String(dragKanbanCard.cardId));
                    if (card) {
                        card.stage = kbCol.getAttribute('data-kb-stage');
                        saveStore();
                        refreshBlockBodyOnly(inst.id);
                    }
                }
                dragKanbanCard = null;
                return;
            }

            const blockType = ev.dataTransfer && ev.dataTransfer.getData('text/scrm-block-type');
            if (blockType && ev.target.closest('#scrmMapViewport')) {
                ev.preventDefault();
                const pt = stageCoordsFromEvent(ev);
                const def = catApi().getBlockDef(blockType);
                addBlockToMap(blockType, {
                    x: Math.max(12, pt.x - (def.defaultW || 460) / 2),
                    y: Math.max(12, pt.y - 24)
                });
            }
        });

        /* ---- VIEWPORT SCROLL & CTRL+WHEEL ZOOM ---- */
        doc.addEventListener('scroll', function (ev) {
            if (ev.target && ev.target.id === 'scrmMapViewport') {
                ui.scrollLeft = ev.target.scrollLeft;
                ui.scrollTop = ev.target.scrollTop;
                updateMinimapViewportBox();
            }
        }, true);

        doc.addEventListener('wheel', function (ev) {
            const vp = ev.target && ev.target.closest ? ev.target.closest('#scrmMapViewport') : null;
            if (!vp || (!ev.ctrlKey && !ev.metaKey)) return;
            ev.preventDefault();
            const page = activePage();
            const delta = ev.deltaY < 0 ? 0.08 : -0.08;
            page.zoom = Math.round(clamp((page.zoom || 1) + delta, 0.45, 1.5) * 100) / 100;
            saveStore();
            renderAll();
        }, { passive: false });

        /* ---- KEYBOARD SHORTCUTS ("/" SLASH PALETTE, ARROWS, DELETE) ---- */
        doc.addEventListener('keydown', function (ev) {
            const tabCrm = doc.getElementById('tab-crm');
            if (!tabCrm || !tabCrm.classList.contains('active')) return;
            const inField = /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target && ev.target.tagName) || '') || (ev.target && ev.target.isContentEditable);

            if (ui.paletteOpen) {
                const list = getFilteredCatalog(ui.paletteQuery, ui.paletteCat).slice(0, 80);
                if (ev.key === 'Escape') {
                    ev.preventDefault();
                    ev.stopImmediatePropagation();
                    ui.paletteOpen = false;
                    renderAll();
                } else if (ev.key === 'ArrowDown') {
                    ev.preventDefault();
                    ui.paletteIdx = Math.min(Math.max(0, list.length - 1), ui.paletteIdx + 1);
                    renderAll();
                } else if (ev.key === 'ArrowUp') {
                    ev.preventDefault();
                    ui.paletteIdx = Math.max(0, ui.paletteIdx - 1);
                    renderAll();
                } else if (ev.key === 'Enter' && list[ui.paletteIdx]) {
                    ev.preventDefault();
                    const picked = list[ui.paletteIdx];
                    ui.paletteOpen = false;
                    addBlockToMap(picked.type);
                }
                return;
            }

            if (!inField && ev.key === '/') {
                ev.preventDefault();
                ui.paletteOpen = true;
                ui.paletteQuery = '';
                ui.paletteIdx = 0;
                renderAll();
            } else if (!inField && ev.key === 'Escape' && ui.linkingMode) {
                ev.preventDefault();
                ev.stopImmediatePropagation();
                ui.linkingMode = false;
                ui.linkFromId = null;
                renderAll();
            }
        }, true);

        /* ---- DELEGATED CLICKS FOR ALL TOOLBARS & 20 BLOCK WIDGET ENGINES ---- */
        doc.addEventListener('click', function (ev) {
            const mount = getMountEl();
            if (!mount || !mount.contains(ev.target)) return;
            const btn = ev.target.closest('[data-act]');
            if (!btn) return;
            const act = btn.getAttribute('data-act');
            const page = activePage();

            if (act === 'exit-crm') { exitCrmStandalone(); return; }
            if (act === 'toggle-sidebar') { ui.sidebarCollapsed = !ui.sidebarCollapsed; renderAll(); return; }
            if (act === 'side-tab') { ui.sideTab = btn.getAttribute('data-tab'); renderAll(); return; }
            if (act === 'clear-search') { ui.search = ''; renderAll(); return; }
            if (act === 'open-palette') { ui.paletteOpen = true; ui.paletteQuery = ''; ui.paletteIdx = 0; renderAll(); return; }
            if (act === 'close-palette' || act === 'close-palette-bg') {
                if (act === 'close-palette-bg' && ev.target !== btn) return;
                ui.paletteOpen = false; renderAll(); return;
            }
            if (act === 'pal-cat') { ui.paletteCat = btn.getAttribute('data-cat'); ui.paletteIdx = 0; renderAll(); return; }
            if (act === 'pal-pick') { ui.paletteOpen = false; addBlockToMap(btn.getAttribute('data-type')); return; }
            if (act === 'add-block') { addBlockToMap(btn.getAttribute('data-type')); return; }
            if (act === 'add-zone') { addZoneToMap(); return; }
            if (act === 'toggle-link-mode') { ui.linkingMode = !ui.linkingMode; ui.linkFromId = null; renderAll(); return; }
            if (act === 'auto-align') { autoArrangeMap(); return; }
            if (act === 'toggle-snap') { page.snapGrid = !page.snapGrid; saveStore(); renderAll(); return; }
            if (act === 'toggle-minimap') { ui.minimapOpen = !ui.minimapOpen; renderAll(); return; }
            if (act === 'zoom-in') { page.zoom = Math.round(clamp((page.zoom || 1) + 0.1, 0.45, 1.5) * 100) / 100; saveStore(); renderAll(); return; }
            if (act === 'zoom-out') { page.zoom = Math.round(clamp((page.zoom || 1) - 0.1, 0.45, 1.5) * 100) / 100; saveStore(); renderAll(); return; }
            if (act === 'zoom-reset') { page.zoom = 1; saveStore(); renderAll(); return; }

            // Maps management
            if (act === 'new-blank-map') {
                const np = buildPageFromTemplate('blank', 'Map CRM #' + (store.pages.length + 1));
                store.pages.push(np);
                store.activePageId = np.id;
                ui.scrollLeft = 0; ui.scrollTop = 0;
                saveStore(); renderAll(); return;
            }
            if (act === 'switch-map') {
                store.activePageId = btn.getAttribute('data-pid');
                ui.selectedId = null; ui.scrollLeft = 0; ui.scrollTop = 0;
                saveStore(); renderAll(); return;
            }
            if (act === 'del-map') {
                ev.stopPropagation();
                const pid = btn.getAttribute('data-pid');
                if (store.pages.length <= 1) return;
                store.pages = store.pages.filter(p => p.id !== pid);
                if (store.activePageId === pid) store.activePageId = store.pages[0].id;
                saveStore(); renderAll(); return;
            }

            // Connectors & Zones
            if (act === 'del-link') {
                ev.stopPropagation();
                const lid = btn.getAttribute('data-link-id');
                page.links = page.links.filter(l => l.id !== lid);
                saveStore(); renderAll(); return;
            }
            if (act === 'edit-link') {
                const lid = btn.getAttribute('data-link-id');
                const lk = page.links.find(l => l.id === lid);
                if (lk && typeof global.prompt === 'function') {
                    const nv = global.prompt('Nom du flux stratégique :', lk.label || 'Flux');
                    if (nv !== null) { lk.label = nv.trim() || 'Flux'; saveStore(); renderAll(); }
                }
                return;
            }
            if (act === 'zone-del') {
                const zid = btn.getAttribute('data-zid');
                page.zones = page.zones.filter(z => z.id !== zid);
                if (ui.selectedId === zid) { ui.selectedId = null; ui.selectedKind = null; }
                saveStore(); renderAll(); return;
            }
            if (act === 'zone-rename') {
                const zn = getZone(btn.getAttribute('data-zid'));
                if (zn && typeof global.prompt === 'function') {
                    const nv = global.prompt('Titre de la zone stratégique :', zn.title);
                    if (nv) { zn.title = nv; saveStore(); renderAll(); }
                }
                return;
            }
            if (act === 'zone-color') {
                const zn = getZone(btn.getAttribute('data-zid'));
                if (zn) {
                    const idx = (ZONE_THEMES.findIndex(t => t.border === zn.border) + 1) % ZONE_THEMES.length;
                    zn.tint = ZONE_THEMES[idx].tint;
                    zn.border = ZONE_THEMES[idx].border;
                    saveStore(); renderAll();
                }
                return;
            }
            if (act === 'focus-zone') {
                const zn = getZone(btn.getAttribute('data-zid'));
                const vp = getViewportEl();
                if (zn && vp) {
                    ui.selectedKind = 'zone'; ui.selectedId = zn.id;
                    vp.scrollLeft = Math.max(0, zn.x * (page.zoom || 1) - 40);
                    vp.scrollTop = Math.max(0, zn.y * (page.zoom || 1) - 40);
                    renderAll();
                }
                return;
            }
            if (act === 'export-json') {
                try {
                    const blob = new Blob([JSON.stringify(page, null, 2)], { type: 'application/json' });
                    const a = doc.createElement('a');
                    a.href = URL.createObjectURL(blob);
                    a.download = (page.name || 'crm-map').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.json';
                    a.click();
                } catch (e) { }
                return;
            }

            // Block Header & Inspector actions
            const id = btn.getAttribute('data-id');
            const blk = id ? getBlock(id) : null;

            if (act === 'blk-inspect' && blk) {
                ui.selectedKind = 'block'; ui.selectedId = blk.id; ui.sideTab = 'inspector'; ui.sidebarCollapsed = false;
                renderAll(); return;
            }
            if (act === 'blk-dup' && blk) {
                page.zCounter = (page.zCounter || 20) + 1;
                const copy = JSON.parse(JSON.stringify(blk));
                copy.id = uid('blk');
                copy.x = snap(blk.x + 36, page.snapGrid);
                copy.y = snap(blk.y + 36, page.snapGrid);
                copy.z = page.zCounter;
                page.blocks.push(copy);
                ui.selectedKind = 'block'; ui.selectedId = copy.id;
                saveStore(); renderAll(); return;
            }
            if (act === 'blk-lock' && blk) { blk.locked = !blk.locked; saveStore(); renderAll(); return; }
            if (act === 'blk-collapse' && blk) { blk.collapsed = !blk.collapsed; saveStore(); renderAll(); return; }
            if (act === 'blk-del' && blk) {
                page.blocks = page.blocks.filter(b => b.id !== blk.id);
                page.links = page.links.filter(l => l.fromId !== blk.id && l.toId !== blk.id);
                if (ui.selectedId === blk.id) { ui.selectedId = null; ui.selectedKind = null; }
                saveStore(); renderAll(); return;
            }
            if (act === 'blk-size' && blk) {
                blk.w = Number(btn.getAttribute('data-w')) || blk.w;
                blk.h = Number(btn.getAttribute('data-h')) || blk.h;
                blk.collapsed = false;
                saveStore(); renderAll(); return;
            }
            if (act === 'blk-color' && blk) {
                blk.accentColor = btn.getAttribute('data-color');
                saveStore(); renderAll(); return;
            }
            if (act === 'blk-front' && blk) {
                page.zCounter = (page.zCounter || 20) + 1;
                blk.z = page.zCounter;
                saveStore(); renderAll(); return;
            }
            if (act === 'blk-reset' && blk) {
                const def = catApi().getBlockDef(blk.type);
                blk.data = def.defaultData ? def.defaultData() : {};
                saveStore(); renderAll(); return;
            }

            if (!blk) return;
            const d = blk.data;

            // ---- Widget internal actions ----
            if (act === 'toggle-vip') { d.vip = !d.vip; saveStore(); refreshBlockBodyOnly(blk.id); return; }
            if (act === 'add-tag') {
                const t = typeof global.prompt === 'function' ? global.prompt('Nouveau tag :', 'Prioritaire') : 'Prioritaire';
                if (t) { (d.tags = d.tags || []).push(t); saveStore(); refreshBlockBodyOnly(blk.id); }
                return;
            }
            if (act === 'del-tag') {
                d.tags.splice(Number(btn.getAttribute('data-idx')), 1);
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'kb-add') {
                const st = (d.stages && d.stages[0]) || 'Nouveau';
                (d.cards = d.cards || []).unshift({ id: uid('k'), title: 'Nouveau dossier #' + (d.cards.length + 1), subtitle: 'Compte actif', amount: 12500, stage: st, tag: 'Nouveau' });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'kb-del') {
                const cid = btn.getAttribute('data-cid');
                d.cards = (d.cards || []).filter(c => String(c.id) !== String(cid));
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'kb-move') {
                const cid = btn.getAttribute('data-cid');
                const dir = Number(btn.getAttribute('data-dir')) || 1;
                const card = (d.cards || []).find(c => String(c.id) === String(cid));
                if (card && d.stages) {
                    const si = d.stages.indexOf(card.stage);
                    card.stage = d.stages[clamp(si + dir, 0, d.stages.length - 1)];
                    saveStore(); refreshBlockBodyOnly(blk.id);
                }
                return;
            }
            if (act === 'ql-add') {
                (d.lines = d.lines || []).push({ id: uid('l'), desc: 'Prestation complémentaire', qty: 1, pu: 1500 });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'ql-del') {
                d.lines.splice(Number(btn.getAttribute('data-idx')), 1);
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'cycle-quote-status') {
                const seq = ['Brouillon', 'Envoyé', 'Signé', 'Payé'];
                d.status = seq[(seq.indexOf(d.status) + 1) % seq.length];
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'funnel-bump') {
                const bar = d.bars && d.bars[Number(btn.getAttribute('data-idx'))];
                if (bar) { bar.value = Math.round((Number(bar.value) || 1000) * 1.1); bar.count = (Number(bar.count) || 1) + 2; saveStore(); refreshBlockBodyOnly(blk.id); }
                return;
            }
            if (act === 'tl-filter') { d.filter = btn.getAttribute('data-ch'); saveStore(); refreshBlockBodyOnly(blk.id); return; }
            if (act === 'tl-add') {
                (d.items = d.items || []).unshift({ id: Date.now(), channel: d.filter === 'Tous' ? 'Appel' : d.filter, date: 'À l’instant', author: 'Vous', text: 'Point stratégique consigné sur le dossier.' });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'chk-toggle') {
                const it = d.items && d.items[Number(btn.getAttribute('data-idx'))];
                if (it) { it.done = !it.done; saveStore(); refreshBlockBodyOnly(blk.id); }
                return;
            }
            if (act === 'chk-add') {
                (d.items = d.items || []).push({ id: Date.now(), text: 'Nouvelle étape de validation #' + (d.items.length + 1), owner: 'Équipe', done: false });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'wf-toggle') {
                const r = d.rules && d.rules[Number(btn.getAttribute('data-idx'))];
                if (r) { r.active = !r.active; if (r.active) r.runs = (Number(r.runs) || 0) + 1; saveStore(); refreshBlockBodyOnly(blk.id); }
                return;
            }
            if (act === 'wf-add') {
                (d.rules = d.rules || []).push({ id: Date.now(), trigger: 'Événement CRM détecté', cond: 'Critère prioritaire vérifié', action: 'Exécuter notification & mise à jour', runs: 1, active: true });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'inb-sel') {
                d.activeId = Number(btn.getAttribute('data-tid')) || btn.getAttribute('data-tid');
                const th = (d.threads || []).find(t => String(t.id) === String(d.activeId));
                if (th) th.unread = false;
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'inb-send') {
                const inp = doc.getElementById('scrmReply_' + blk.id);
                const th = (d.threads || []).find(t => String(t.id) === String(d.activeId)) || (d.threads && d.threads[0]);
                if (inp && inp.value.trim() && th) {
                    th.msg = 'Vous : « ' + inp.value.trim() + ' »';
                    th.unread = false;
                    saveStore(); refreshBlockBodyOnly(blk.id);
                }
                return;
            }
            if (act === 'slot-cycle') {
                const sl = d.slots && d.slots[Number(btn.getAttribute('data-idx'))];
                const seq = ['Planifié', 'Confirmé', 'En attente', 'Effectué'];
                if (sl) { sl.status = seq[(seq.indexOf(sl.status) + 1) % seq.length]; saveStore(); refreshBlockBodyOnly(blk.id); }
                return;
            }
            if (act === 'slot-add') {
                (d.slots = d.slots || []).push({ id: Date.now(), time: '17:30 - 18:15', title: 'Nouveau rendez-vous client', resource: 'Équipe CRM', status: 'Confirmé' });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'mat-add') {
                const q = d.quadrants && d.quadrants[Number(btn.getAttribute('data-qidx'))];
                if (q) { (q.items = q.items || []).push('Élément #' + (q.items.length + 1)); saveStore(); refreshBlockBodyOnly(blk.id); }
                return;
            }
            if (act === 'mat-rot') {
                const qi = Number(btn.getAttribute('data-qidx'));
                const ii = Number(btn.getAttribute('data-iidx'));
                if (d.quadrants && d.quadrants[qi]) {
                    const val = d.quadrants[qi].items.splice(ii, 1)[0];
                    const nextQ = d.quadrants[(qi + 1) % d.quadrants.length];
                    if (val && nextQ) nextQ.items.push(val);
                    saveStore(); refreshBlockBodyOnly(blk.id);
                }
                return;
            }
            if (act === 'doc-sign') {
                const docIt = d.docs && d.docs[Number(btn.getAttribute('data-idx'))];
                if (docIt) { docIt.status = docIt.status === 'Signé' ? 'Vérifié' : 'Signé'; saveStore(); refreshBlockBodyOnly(blk.id); }
                return;
            }
            if (act === 'doc-add') {
                (d.docs = d.docs || []).unshift({ id: Date.now(), name: 'Piece_Contractuelle_' + (d.docs.length + 1) + '.pdf', size: '950 Ko', status: 'À valider', date: 'Aujourd’hui' });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'voip-tab') { d.activeTab = btn.getAttribute('data-tab'); saveStore(); refreshBlockBodyOnly(blk.id); return; }
            if (act === 'voip-call') {
                d.calling = !d.calling;
                if (ui.voipTimer) { clearInterval(ui.voipTimer); ui.voipTimer = null; }
                if (d.calling) {
                    ui.voipTimer = setInterval(() => {
                        d.seconds = (Number(d.seconds) || 0) + 1;
                        refreshBlockBodyOnly(blk.id);
                    }, 1000);
                }
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'ai-mode') {
                const m = btn.getAttribute('data-mode');
                d.mode = m;
                const mapOut = {
                    'Synthèse': 'Synthèse Exécutive (' + blk.customTitle + ') : Dossier sain, interlocuteur engagé. Prioriser la validation du devis avant vendredi 16h.',
                    'Relance Email': 'Objet : Prochaine étape sur notre projet\n\nBonjour, suite à nos derniers échanges, je vous propose de bloquer 15 min jeudi à 10h30 pour finaliser ensemble le déploiement.',
                    'Audit Risques': 'Audit Risques : 1 point de vigilance identifié (validation financière direction non formalisée). Recommandation : joindre le simulateur ROI.',
                    'Next Action': 'Next Best Action : 1) Envoyer le récapitulatif chiffré · 2) Confirmer le signataire légal · 3) Planifier le kick-off J+7.'
                };
                d.output = mapOut[m] || d.output;
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'ai-ask') {
                const inp = doc.getElementById('scrmAiPrompt_' + blk.id);
                if (inp && inp.value.trim()) {
                    d.output = 'Réponse Copilote (« ' + inp.value.trim() + ' ») : Plan d’action structuré généré sur ' + blk.customTitle + ' — relance ciblée à J+2 avec proposition chiffrée.';
                    saveStore(); refreshBlockBodyOnly(blk.id);
                }
                return;
            }
            if (act === 'doc-tone') {
                const seq = ['blue', 'green', 'amber', 'slate'];
                d.tone = seq[(seq.indexOf(d.tone) + 1) % seq.length];
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'cmp-star') {
                const oi = Number(btn.getAttribute('data-idx'));
                (d.options || []).forEach((o, i) => { o.recommended = (i === oi); });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'cmp-add') {
                (d.options = d.options || []).push({ id: Date.now(), name: 'Option #' + (d.options.length + 1), criteria1: 'Offre standard', score: '84/100', price: '14 900 €', recommended: false });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'tbl-add') {
                (d.rows = d.rows || []).unshift({ id: Date.now(), c1: 'Nouvelle entrée #' + (d.rows.length + 1), c2: 'Responsable CRM', badge: 'Actif', c4: '9 500 €', c5: 'À l’instant' });
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'tbl-del') {
                const rid = btn.getAttribute('data-rid');
                d.rows = (d.rows || []).filter(r => String(r.id) !== String(rid));
                saveStore(); refreshBlockBodyOnly(blk.id); return;
            }
            if (act === 'tbl-cycle') {
                const rid = btn.getAttribute('data-rid');
                const row = (d.rows || []).find(r => String(r.id) === String(rid));
                const seq = ['Actif', 'VIP', 'En négo', 'Validé', 'Urgent P1'];
                if (row) { row.badge = seq[(seq.indexOf(row.badge) + 1) % seq.length]; saveStore(); refreshBlockBodyOnly(blk.id); }
                return;
            }
        });

        /* ---- LIVE INPUT / CHANGE EVENTS ---- */
        doc.addEventListener('input', function (ev) {
            const mount = getMountEl();
            if (!mount || !mount.contains(ev.target)) return;
            const el = ev.target;

            if (el.id === 'scrmCatalogSearch') {
                ui.search = el.value;
                const pos = el.selectionStart;
                renderAll();
                const ni = doc.getElementById('scrmCatalogSearch');
                if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) { } }
                return;
            }
            if (el.id === 'scrmPaletteInput') {
                ui.paletteQuery = el.value;
                ui.paletteIdx = 0;
                const pos = el.selectionStart;
                renderAll();
                const ni = doc.getElementById('scrmPaletteInput');
                if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) { } }
                return;
            }

            const act = el.getAttribute('data-act');
            if (!act) return;

            if (act === 'page-rename') {
                activePage().name = el.value;
                saveStore();
                return;
            }
            if (act === 'insp-blk') {
                const blk = getBlock(el.getAttribute('data-id'));
                const k = el.getAttribute('data-k');
                if (!blk) return;
                if (k === 'w' || k === 'h' || k === 'x' || k === 'y') {
                    const num = Number(el.value) || 0;
                    if (k === 'w') blk.w = clamp(num, 240, 2200);
                    if (k === 'h') { blk.h = clamp(num, 140, 1600); blk.collapsed = false; }
                    if (k === 'x') blk.x = clamp(num, 0, STAGE_W - 100);
                    if (k === 'y') blk.y = clamp(num, 0, STAGE_H - 100);
                    const dom = doc.querySelector(`.scrm-block[data-block-id="${blk.id}"]`);
                    if (dom) {
                        dom.style.left = blk.x + 'px';
                        dom.style.top = blk.y + 'px';
                        dom.style.width = blk.w + 'px';
                        dom.style.height = blk.h + 'px';
                    }
                    refreshConnectorsFast();
                } else {
                    blk[k] = el.value;
                    const dom = doc.querySelector(`.scrm-block[data-block-id="${blk.id}"]`);
                    if (dom && k === 'customTitle') {
                        const tEl = dom.querySelector('.scrm-block-title');
                        if (tEl) tEl.textContent = el.value;
                    }
                    if (dom && k === 'subTag') {
                        const sEl = dom.querySelector('.scrm-block-tag');
                        if (sEl) sEl.textContent = el.value;
                    }
                }
                saveStore();
                return;
            }
            if (act === 'insp-zone') {
                const zn = getZone(el.getAttribute('data-zid'));
                const k = el.getAttribute('data-k');
                if (!zn) return;
                if (k === 'title') zn.title = el.value;
                else zn[k] = Math.max(12, Number(el.value) || 200);
                saveStore();
                const dom = doc.querySelector(`.scrm-zone[data-zone-id="${zn.id}"]`);
                if (dom) {
                    dom.style.left = zn.x + 'px'; dom.style.top = zn.y + 'px';
                    dom.style.width = zn.w + 'px'; dom.style.height = zn.h + 'px';
                    const tEl = dom.querySelector('.scrm-zone-title');
                    if (tEl) tEl.textContent = zn.title;
                }
                return;
            }

            const blk = getBlock(el.getAttribute('data-id'));
            if (!blk) return;
            const d = blk.data;

            if (act === 'field') {
                d[el.getAttribute('data-key')] = el.value;
                saveStore();
            } else if (act === 'kpi-val') {
                const ki = Number(el.getAttribute('data-idx'));
                if (d.kpis && d.kpis[ki]) { d.kpis[ki].value = el.value; saveStore(); }
            } else if (act === 'calc') {
                d[el.getAttribute('data-key')] = Number(el.value) || 0;
                saveStore();
                refreshBlockBodyOnly(blk.id);
            } else if (act === 'ql-edit') {
                const li = Number(el.getAttribute('data-idx'));
                const k = el.getAttribute('data-k');
                if (d.lines && d.lines[li]) {
                    d.lines[li][k] = (k === 'desc') ? el.value : (Number(el.value) || 0);
                    saveStore();
                    if (k !== 'desc') refreshBlockBodyOnly(blk.id);
                }
            } else if (act === 'score-slide') {
                const ci = Number(el.getAttribute('data-idx'));
                if (d.criteria && d.criteria[ci]) {
                    d.criteria[ci].score = Number(el.value) || 0;
                    saveStore();
                    refreshBlockBodyOnly(blk.id);
                }
            } else if (act === 'okr-cur') {
                const gi = Number(el.getAttribute('data-idx'));
                if (d.goals && d.goals[gi]) {
                    d.goals[gi].current = Number(el.value) || 0;
                    saveStore();
                    refreshBlockBodyOnly(blk.id);
                }
            } else if (act === 'tbl-search') {
                const pos = el.selectionStart;
                d.search = el.value;
                saveStore();
                refreshBlockBodyOnly(blk.id);
                const card = doc.querySelector(`.scrm-block[data-block-id="${blk.id}"] [data-act="tbl-search"]`);
                if (card) { card.focus(); try { card.setSelectionRange(pos, pos); } catch (e) { } }
            }
        });

        doc.addEventListener('change', function (ev) {
            const mount = getMountEl();
            if (!mount || !mount.contains(ev.target)) return;
            const el = ev.target;
            if (el.id === 'scrmCatalogCatSelect') {
                ui.catId = el.value;
                renderAll();
                return;
            }
            if (el.id === 'scrmTemplateSelect' && el.value) {
                const tplId = el.value;
                const tpl = catApi().TEMPLATES.find(t => t.id === tplId);
                const np = buildPageFromTemplate(tplId, tpl ? tpl.name : 'Map CRM');
                store.pages.push(np);
                store.activePageId = np.id;
                ui.scrollLeft = 0; ui.scrollTop = 0;
                saveStore();
                renderAll();
            }
        });
    }

    /* ==================== PUBLIC API & AGENDA COMPATIBILITY ==================== */
    function renderCrmPage() {
        ensureStore();
        renderAll();
    }

    global.renderCrmPage = renderCrmPage;
    global.MyRealityCRMBuilder = {
        render: renderCrmPage,
        getStore: () => ensureStore(),
        addBlock: (type, coords) => addBlockToMap(type, coords),
        addZone: () => addZoneToMap(),
        autoArrange: () => autoArrangeMap(),
        exit: () => exitCrmStandalone()
    };
})(typeof window !== 'undefined' ? window : globalThis);
