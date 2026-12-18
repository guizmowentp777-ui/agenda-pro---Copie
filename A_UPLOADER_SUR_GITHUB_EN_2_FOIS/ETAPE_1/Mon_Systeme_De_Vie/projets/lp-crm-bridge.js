/* ==========================================================================
   LP CRM BRIDGE — Intégration unifiée Projet de Vie & Workflows + 346 Blocs CRM
   - Tiroir gauche intégré directement dans la Map existante (11 cartes Projet +
     346 cartes CRM réparties en 16 catégories métiers + Zones stratégiques + Packs)
   - 20 moteurs UI CRM interactifs rendus nativement dans le thème sombre luxe
     de Projets de Vie & Workflows (.lp-node) avec câbles Bézier & Undo/Redo
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    const U = LP.util;

    function catApi() {
        return window.CRMBlocksCatalog || null;
    }

    function esc(s) {
        return U && U.esc ? U.esc(s) : String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function fmtNum(n) {
        return (Number(n) || 0).toLocaleString('fr-FR');
    }

    function fmtEur(n) {
        return fmtNum(Math.round(Number(n) || 0)) + ' €';
    }

    function clamp(v, a, b) {
        return Math.max(a, Math.min(b, v));
    }

    const LP_NATIVE_ORDER = [
        'objective', 'constraint', 'resource', 'strategy', 'note',
        'trigger', 'action', 'gate', 'loop', 'blocker', 'outcome'
    ];

    const ZONE_THEMES = [
        { label: 'Cyan Stratégie', tint: 'rgba(56, 189, 248, 0.055)', border: 'rgba(56, 189, 248, 0.36)' },
        { label: 'Bleu Royal', tint: 'rgba(37, 99, 235, 0.065)', border: 'rgba(96, 165, 250, 0.38)' },
        { label: 'Émeraude Exécution', tint: 'rgba(16, 185, 129, 0.055)', border: 'rgba(52, 211, 153, 0.36)' },
        { label: 'Or & Finance', tint: 'rgba(245, 194, 107, 0.055)', border: 'rgba(245, 194, 107, 0.38)' },
        { label: 'Violet Pipeline', tint: 'rgba(139, 92, 246, 0.06)', border: 'rgba(167, 139, 250, 0.38)' },
        { label: 'Corail Vigilance', tint: 'rgba(239, 68, 68, 0.05)', border: 'rgba(248, 113, 113, 0.36)' }
    ];

    let voipTimers = Object.create(null);
    let dragKanbanPayload = null;

    function ensureCrmNodeInitialized(node) {
        if (!node || node.type !== 'crm') return;
        const api = catApi();
        if (!api) return;
        const d = node.data || (node.data = {});
        const def = api.getBlockDef(d.crmType || 'Bloc_Fiche_Contact_360');
        const cat = api.getCategory(def.catId);
        d.crmType = def.type;
        if (!d.subTag) d.subTag = def.sub || cat.num;
        if (!d.catLabel) d.catLabel = cat.label;
        if (!d.accentColor) d.accentColor = cat.color || '#38bdf8';
        if (!d.defaultW) d.defaultW = def.defaultW || 450;
        if (!d.defaultH) d.defaultH = def.defaultH || 320;
        if (!d.crmState || typeof d.crmState !== 'object') {
            d.crmState = def.defaultData ? def.defaultData() : {};
        }
    }

    function createCrmNodePartial(crmType, coords) {
        const api = catApi();
        const def = api ? api.getBlockDef(crmType) : {
            type: crmType || 'CRM_Custom',
            title: 'Carte CRM',
            sub: 'CRM',
            catId: 'c01',
            defaultW: 460,
            defaultH: 320,
            defaultData: () => ({})
        };
        const cat = api ? api.getCategory(def.catId) : { num: '01', label: 'CRM', color: '#38bdf8' };
        const pos = coords || {};
        const arch = def.archetype || '';
        const idealW = arch === 'kanban'
            ? Math.max(def.defaultW || 0, 620)
            : (arch === 'quote_ledger' || arch === 'table' || arch === 'comparison_bench')
                ? Math.max(def.defaultW || 0, 500)
                : Math.max(def.defaultW || 0, 460);
        return {
            type: 'crm',
            title: def.title,
            note: def.desc || '',
            x: Number.isFinite(pos.x) ? Math.round(pos.x) : 0,
            y: Number.isFinite(pos.y) ? Math.round(pos.y) : 0,
            w: idealW,
            weight: 10,
            durationMin: 30,
            data: {
                crmType: def.type,
                subTag: def.sub || cat.num,
                catLabel: cat.label,
                accentColor: cat.color || '#38bdf8',
                defaultW: idealW,
                crmState: def.defaultData ? def.defaultData() : {}
            }
        };
    }

    function pillTone(txt) {
        const s = String(txt || '').toLowerCase();
        if (/vip|payé|signé|gagné|ok|actif|confirmé|conforme|validé|résolu|on track|\+/.test(s)) return 'is-ok';
        if (/urgent|retard|risque|impayé|litige|expiré|perdu|p1/.test(s)) return 'is-danger';
        if (/attente|négo|devis|option|relancé|brouillon|moyen/.test(s)) return 'is-warn';
        if (/ia|auto|match|exclusif|top/.test(s)) return 'is-indigo';
        return 'is-cyan';
    }

    /* ==========================================================================
       20 MOTEURS UI CRM INTERACTIFS (THÈME SOMBRE LUXE PROJETS & WORKFLOWS)
       ========================================================================== */
    function renderNodeWidget(node, readOnly) {
        ensureCrmNodeInitialized(node);
        const api = catApi();
        if (!api) return '<div class="lp-crm-empty">Catalogue CRM non chargé.</div>';
        const def = api.getBlockDef(node.data.crmType);
        const d = node.data.crmState || {};
        const nid = esc(node.id);
        const accent = esc(node.data.accentColor || '#38bdf8');
        const dis = readOnly ? 'disabled' : '';

        switch (def.archetype) {
            case 'contact360': {
                const initials = (d.name || 'C').split(' ').map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <div class="lp-crm-contact-id">
                                <span class="lp-crm-avatar" style="background:${accent};">${esc(initials)}</span>
                                <div class="lp-crm-contact-meta">
                                    <input class="lp-crm-in is-bold" ${dis} value="${esc(d.name)}" data-crm-act="field" data-nid="${nid}" data-key="name">
                                    <span class="lp-crm-sub">${esc(d.role)} · <b>${esc(d.company)}</b></span>
                                </div>
                            </div>
                            <button type="button" class="lp-crm-pill ${d.vip ? 'is-warn' : 'is-muted'}" data-crm-act="toggle-vip" data-nid="${nid}">${d.vip ? '★ VIP' : 'Standard'}</button>
                        </div>
                        <div class="lp-crm-grid2">
                            <input class="lp-crm-in" ${dis} value="${esc(d.phone)}" placeholder="Téléphone" data-crm-act="field" data-nid="${nid}" data-key="phone">
                            <input class="lp-crm-in" ${dis} value="${esc(d.email)}" placeholder="Email" data-crm-act="field" data-nid="${nid}" data-key="email">
                        </div>
                        <div class="lp-crm-row-between">
                            <div class="lp-crm-tags">
                                ${(d.tags || []).map((t, ti) => `<span class="lp-crm-pill is-cyan" data-crm-act="del-tag" data-nid="${nid}" data-idx="${ti}" title="Retirer">${esc(t)} ×</span>`).join('')}
                                ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-xs" data-crm-act="add-tag" data-nid="${nid}">+ Tag</button>`}
                            </div>
                            <span class="lp-crm-val-ok">LTV ${fmtEur(d.ltv || 0)}</span>
                        </div>
                        <textarea class="lp-crm-in lp-crm-area" ${dis} rows="2" placeholder="Notes client..." data-crm-act="field" data-nid="${nid}" data-key="note">${esc(d.note)}</textarea>
                    </div>`;
            }

            case 'kanban': {
                const stages = d.stages || ['Étape 1', 'Étape 2', 'Étape 3', 'Gagné'];
                const cards = d.cards || [];
                const total = cards.reduce((s, c) => s + (Number(c.amount) || 0), 0);
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <span class="lp-crm-sub"><b>${cards.length}</b> dossiers · Pipe <b>${fmtEur(total)}</b></span>
                            ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="kb-add" data-nid="${nid}">+ Carte</button>`}
                        </div>
                        <div class="lp-crm-kb lp-crm-scroll">
                            ${stages.map((st, si) => {
                                const list = cards.filter(c => c.stage === st);
                                const sum = list.reduce((s, c) => s + (Number(c.amount) || 0), 0);
                                return `
                                    <div class="lp-crm-kb-col" data-crm-kb-stage="${esc(st)}" data-nid="${nid}">
                                        <div class="lp-crm-kb-hdr">
                                            <span>${esc(st)} (${list.length})</span>
                                            <b>${fmtEur(sum)}</b>
                                        </div>
                                        ${list.map(c => `
                                            <div class="lp-crm-kb-card" draggable="${!readOnly}" data-crm-kb-card="${esc(c.id)}" data-nid="${nid}">
                                                <div class="lp-crm-row-between">
                                                    <strong class="lp-crm-kb-t">${esc(c.title)}</strong>
                                                    ${readOnly ? '' : `<button type="button" class="lp-crm-x" data-crm-act="kb-del" data-nid="${nid}" data-cid="${esc(c.id)}">✕</button>`}
                                                </div>
                                                <span class="lp-crm-sub">${esc(c.subtitle || '')}</span>
                                                <div class="lp-crm-row-between">
                                                    <span class="lp-crm-val-ok">${fmtEur(c.amount)}</span>
                                                    <span class="lp-crm-btn-grp">
                                                        ${(!readOnly && si > 0) ? `<button type="button" class="lp-crm-btn is-xs" data-crm-act="kb-move" data-nid="${nid}" data-cid="${esc(c.id)}" data-dir="-1">◀</button>` : ''}
                                                        ${(!readOnly && si < stages.length - 1) ? `<button type="button" class="lp-crm-btn is-xs" data-crm-act="kb-move" data-nid="${nid}" data-cid="${esc(c.id)}" data-dir="1">▶</button>` : ''}
                                                    </span>
                                                </div>
                                            </div>`).join('')}
                                    </div>`;
                            }).join('')}
                        </div>
                    </div>`;
            }

            case 'kpi_suite': {
                const kpis = d.kpis || [];
                const prog = clamp(Number(d.progress) || 75, 0, 100);
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-kpis">
                            ${kpis.map((k, ki) => `
                                <div class="lp-crm-kpi">
                                    <span class="lp-crm-sub">${esc(k.label)}</span>
                                    <input class="lp-crm-in lp-crm-kpi-in" ${dis} value="${esc(k.value)}" data-crm-act="kpi-val" data-nid="${nid}" data-idx="${ki}">
                                    <span class="lp-crm-pill ${k.positive !== false ? 'is-ok' : 'is-danger'}">${esc(k.delta)}</span>
                                </div>`).join('')}
                        </div>
                        <div class="lp-crm-prog-block">
                            <div class="lp-crm-row-between">
                                <span class="lp-crm-sub">${esc(d.targetNote || 'Progression cible')}</span>
                                <b class="lp-crm-num">${prog}%</b>
                            </div>
                            <div class="lp-crm-bar"><i style="width:${prog}%;background:${accent};"></i></div>
                        </div>
                    </div>`;
            }

            case 'calculator': {
                const a = Number(d.valA) || 0;
                const b = Number(d.valB) || 0;
                const c = Math.max(1, Number(d.valC) || 1);
                const disc = Number(d.valD) || 0;
                const netBase = Math.max(0, a - disc);
                const gain = netBase * (b / 100);
                const perUnit = (netBase + gain) / c;
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-grid2">
                            <label class="lp-crm-lbl">${esc(d.labelA || 'Montant Base (€)')}
                                <input type="number" class="lp-crm-in lp-crm-num" ${dis} value="${a}" data-crm-act="calc" data-nid="${nid}" data-key="valA">
                            </label>
                            <label class="lp-crm-lbl">${esc(d.labelB || 'Taux / Marge (%)')}
                                <input type="number" step="0.5" class="lp-crm-in lp-crm-num" ${dis} value="${b}" data-crm-act="calc" data-nid="${nid}" data-key="valB">
                            </label>
                            <label class="lp-crm-lbl">${esc(d.labelC || 'Durée / Quantité')}
                                <input type="number" min="1" class="lp-crm-in lp-crm-num" ${dis} value="${c}" data-crm-act="calc" data-nid="${nid}" data-key="valC">
                            </label>
                            <label class="lp-crm-lbl">${esc(d.labelD || 'Apport / Remise (€)')}
                                <input type="number" class="lp-crm-in lp-crm-num" ${dis} value="${disc}" data-crm-act="calc" data-nid="${nid}" data-key="valD">
                            </label>
                        </div>
                        <div class="lp-crm-calc-res">
                            <div><span>BASE NETTE</span><b>${fmtEur(netBase)}</b></div>
                            <div><span>MARGE / INTÉRÊTS</span><b class="is-ok">${fmtEur(gain)}</b></div>
                            <div><span>ÉCHÉANCE / UNITÉ</span><b class="is-cyan">${fmtEur(perUnit)}</b></div>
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
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <div class="lp-crm-row-gap">
                                <b class="lp-crm-num">${esc(d.ref || 'DEV-2026')}</b>
                                <input class="lp-crm-in" style="width:130px;" ${dis} value="${esc(d.client || '')}" placeholder="Client" data-crm-act="field" data-nid="${nid}" data-key="client">
                            </div>
                            <div class="lp-crm-row-gap">
                                <button type="button" class="lp-crm-pill ${pillTone(d.status)}" data-crm-act="cycle-quote-status" data-nid="${nid}">${esc(d.status || 'Brouillon')}</button>
                                ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="ql-add" data-nid="${nid}">+ Ligne</button>`}
                            </div>
                        </div>
                        <div class="lp-crm-scroll">
                            <table class="lp-crm-tbl">
                                <thead><tr><th>Désignation</th><th style="width:48px;">Qté</th><th style="width:78px;">PU HT</th><th style="width:82px;">Total</th><th style="width:20px;"></th></tr></thead>
                                <tbody>
                                    ${lines.map((l, li) => `
                                        <tr>
                                            <td><input class="lp-crm-in" ${dis} value="${esc(l.desc)}" data-crm-act="ql-edit" data-nid="${nid}" data-idx="${li}" data-k="desc"></td>
                                            <td><input type="number" class="lp-crm-in lp-crm-num" ${dis} value="${Number(l.qty) || 1}" data-crm-act="ql-edit" data-nid="${nid}" data-idx="${li}" data-k="qty"></td>
                                            <td><input type="number" class="lp-crm-in lp-crm-num" ${dis} value="${Number(l.pu) || 0}" data-crm-act="ql-edit" data-nid="${nid}" data-idx="${li}" data-k="pu"></td>
                                            <td class="lp-crm-num"><b>${fmtEur((Number(l.qty) || 0) * (Number(l.pu) || 0))}</b></td>
                                            <td>${readOnly ? '' : `<button type="button" class="lp-crm-x" data-crm-act="ql-del" data-nid="${nid}" data-idx="${li}">✕</button>`}</td>
                                        </tr>`).join('')}
                                </tbody>
                            </table>
                        </div>
                        <div class="lp-crm-foot-sum">
                            <label class="lp-crm-row-gap lp-crm-sub">Remise %
                                <input type="number" min="0" max="90" class="lp-crm-in lp-crm-num" style="width:48px;" ${dis} value="${disc}" data-crm-act="calc" data-nid="${nid}" data-key="discountPct">
                            </label>
                            <span class="lp-crm-num">HT <b>${fmtEur(netHt)}</b> · TTC <b class="lp-crm-val-cyan">${fmtEur(ttc)}</b></span>
                        </div>
                    </div>`;
            }

            case 'funnel_chart': {
                const bars = d.bars || [];
                const maxV = Math.max(1, ...bars.map(b => Number(b.value) || 1));
                return `
                    <div class="lp-crm-w">
                        ${bars.map((b, bi) => {
                            const wPct = clamp(Math.round(((Number(b.value) || 0) / maxV) * 100), 8, 100);
                            return `
                                <div class="lp-crm-funnel-row">
                                    <div class="lp-crm-row-between">
                                        <span><b>${esc(b.label)}</b> <small class="lp-crm-sub">(${fmtNum(b.count)})</small></span>
                                        <span class="lp-crm-num"><b>${fmtEur(b.value)}</b> ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-xs" data-crm-act="funnel-bump" data-nid="${nid}" data-idx="${bi}">+10%</button>`}</span>
                                    </div>
                                    <div class="lp-crm-bar"><i style="width:${wPct}%;background:${accent};"></i></div>
                                </div>`;
                        }).join('')}
                    </div>`;
            }

            case 'timeline': {
                const items = d.items || [];
                const filter = d.filter || 'Tous';
                const shown = filter === 'Tous' ? items : items.filter(i => i.channel === filter);
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <div class="lp-crm-tags">
                                ${['Tous', 'Appel', 'Email', 'RDV'].map(ch => `<button type="button" class="lp-crm-pill ${filter === ch ? 'is-cyan' : 'is-muted'}" data-crm-act="tl-filter" data-nid="${nid}" data-ch="${ch}">${ch}</button>`).join('')}
                            </div>
                            ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="tl-add" data-nid="${nid}">+ Note</button>`}
                        </div>
                        <div class="lp-crm-scroll lp-crm-stack">
                            ${shown.map(it => `
                                <div class="lp-crm-tl-item" style="border-left-color:${accent};">
                                    <div class="lp-crm-row-between lp-crm-sub">
                                        <span><b>${esc(it.channel)}</b> · ${esc(it.author)}</span>
                                        <span>${esc(it.date)}</span>
                                    </div>
                                    <div>${esc(it.text)}</div>
                                </div>`).join('')}
                        </div>
                    </div>`;
            }

            case 'checklist_playbook': {
                const items = d.items || [];
                const doneCount = items.filter(i => i.done).length;
                const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <span class="lp-crm-val-ok">${doneCount}/${items.length} validés (${pct}%)</span>
                            ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="chk-add" data-nid="${nid}">+ Étape</button>`}
                        </div>
                        <div class="lp-crm-bar"><i style="width:${pct}%;background:#34d399;"></i></div>
                        <div class="lp-crm-scroll lp-crm-stack">
                            ${items.map((it, ii) => `
                                <label class="lp-crm-chk-row ${it.done ? 'is-done' : ''}">
                                    <input type="checkbox" ${it.done ? 'checked' : ''} ${dis} data-crm-act="chk-toggle" data-nid="${nid}" data-idx="${ii}">
                                    <span class="lp-crm-chk-txt">${esc(it.text)}</span>
                                    <span class="lp-crm-pill is-muted">${esc(it.owner || 'Équipe')}</span>
                                </label>`).join('')}
                        </div>
                    </div>`;
            }

            case 'workflow_rules': {
                const rules = d.rules || [];
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <span class="lp-crm-sub"><b>${rules.filter(r => r.active).length}</b> règles actives</span>
                            ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="wf-add" data-nid="${nid}">+ Règle</button>`}
                        </div>
                        <div class="lp-crm-scroll lp-crm-stack">
                            ${rules.map((r, ri) => `
                                <div class="lp-crm-card-sub">
                                    <div class="lp-crm-row-between">
                                        <b class="lp-crm-val-cyan">⚡ ${esc(r.trigger)}</b>
                                        <button type="button" class="lp-crm-pill ${r.active ? 'is-ok' : 'is-muted'}" data-crm-act="wf-toggle" data-nid="${nid}" data-idx="${ri}">${r.active ? 'Actif' : 'Pause'} · ${fmtNum(r.runs)}</button>
                                    </div>
                                    <div class="lp-crm-sub">Si <b>${esc(r.cond)}</b> → <span class="lp-crm-val-ok">${esc(r.action)}</span></div>
                                </div>`).join('')}
                        </div>
                    </div>`;
            }

            case 'scoring_radar': {
                const crit = d.criteria || [];
                const avg = crit.length ? Math.round(crit.reduce((s, c) => s + (Number(c.score) || 0), 0) / crit.length) : 0;
                const grade = avg >= 85 ? 'A+ Prioritaire' : (avg >= 70 ? 'A Qualifié' : (avg >= 50 ? 'B Moyen' : 'C Risque'));
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-card-sub lp-crm-row-between">
                            <div>
                                <div class="lp-crm-sub">${esc(d.entity || 'Évaluation')}</div>
                                <span class="lp-crm-pill ${avg >= 70 ? 'is-ok' : 'is-warn'}">${grade}</span>
                            </div>
                            <div class="lp-crm-score-big ${avg >= 70 ? 'is-ok' : 'is-warn'}">${avg}<small>/100</small></div>
                        </div>
                        <div class="lp-crm-stack">
                            ${crit.map((c, ci) => `
                                <div class="lp-crm-slider-row">
                                    <div class="lp-crm-row-between lp-crm-sub"><span>${esc(c.label)}</span><b class="lp-crm-num">${Number(c.score) || 0}/100</b></div>
                                    <input type="range" min="0" max="100" ${dis} value="${Number(c.score) || 0}" style="accent-color:${accent};" data-crm-act="score-slide" data-nid="${nid}" data-idx="${ci}">
                                </div>`).join('')}
                        </div>
                    </div>`;
            }

            case 'inbox_thread': {
                const threads = d.threads || [];
                const active = threads.find(t => String(t.id) === String(d.activeId)) || threads[0];
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-tags">
                            ${threads.map(t => `<button type="button" class="lp-crm-btn ${active && active.id === t.id ? 'is-primary' : ''}" data-crm-act="inb-sel" data-nid="${nid}" data-tid="${t.id}">${t.unread ? '● ' : ''}${esc(t.sender)}</button>`).join('')}
                        </div>
                        ${active ? `
                            <div class="lp-crm-card-sub lp-crm-grow">
                                <div class="lp-crm-row-between lp-crm-sub">
                                    <b>${esc(active.sender)} · ${esc(active.channel)}</b>
                                    <span class="lp-crm-pill is-warn">SLA ${esc(active.sla)}</span>
                                </div>
                                <div style="margin:6px 0;">${esc(active.msg)}</div>
                                ${readOnly ? '' : `
                                    <div class="lp-crm-row-gap" style="margin-top:auto;">
                                        <input class="lp-crm-in" id="lpCrmReply_${nid}" placeholder="Répondre sur ${esc(active.channel)}...">
                                        <button type="button" class="lp-crm-btn is-primary" data-crm-act="inb-send" data-nid="${nid}">Envoyer</button>
                                    </div>`}
                            </div>` : ''}
                    </div>`;
            }

            case 'calendar_slots': {
                const slots = d.slots || [];
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <span class="lp-crm-sub">📅 <b>${esc(d.dayLabel || 'Planning')}</b></span>
                            ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="slot-add" data-nid="${nid}">+ Créneau</button>`}
                        </div>
                        <div class="lp-crm-scroll lp-crm-stack">
                            ${slots.map((s, si) => `
                                <div class="lp-crm-card-sub lp-crm-row-between">
                                    <div>
                                        <span class="lp-crm-val-cyan lp-crm-num">${esc(s.time)}</span> · <b>${esc(s.title)}</b>
                                        <div class="lp-crm-sub">${esc(s.resource)}</div>
                                    </div>
                                    <button type="button" class="lp-crm-pill ${pillTone(s.status)}" data-crm-act="slot-cycle" data-nid="${nid}" data-idx="${si}">${esc(s.status)}</button>
                                </div>`).join('')}
                        </div>
                    </div>`;
            }

            case 'matrix_grid': {
                const quads = d.quadrants || [];
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-matrix">
                            ${quads.map((q, qi) => `
                                <div class="lp-crm-quad">
                                    <div class="lp-crm-row-between">
                                        <b style="font-size:0.68rem;">${esc(q.title)}</b>
                                        ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-xs" data-crm-act="mat-add" data-nid="${nid}" data-qidx="${qi}">+</button>`}
                                    </div>
                                    <div class="lp-crm-tags">
                                        ${(q.items || []).map((it, ii) => `<span class="lp-crm-pill is-cyan" data-crm-act="mat-rot" data-nid="${nid}" data-qidx="${qi}" data-iidx="${ii}" title="Déplacer de quadrant">${esc(it)} ↻</span>`).join('')}
                                    </div>
                                </div>`).join('')}
                        </div>
                    </div>`;
            }

            case 'vault_docs': {
                const docs = d.docs || [];
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <span class="lp-crm-sub"><b>${docs.length}</b> pièces au coffre</span>
                            ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="doc-add" data-nid="${nid}">+ Pièce</button>`}
                        </div>
                        <div class="lp-crm-scroll lp-crm-stack">
                            ${docs.map((doc, di) => `
                                <div class="lp-crm-card-sub lp-crm-row-between">
                                    <div style="min-width:0;">
                                        <div class="lp-crm-trunc">📄 <b>${esc(doc.name)}</b></div>
                                        <div class="lp-crm-sub lp-crm-num">${esc(doc.size)} · ${esc(doc.date)}</div>
                                    </div>
                                    <button type="button" class="lp-crm-pill ${pillTone(doc.status)}" data-crm-act="doc-sign" data-nid="${nid}" data-idx="${di}">✍ ${esc(doc.status)}</button>
                                </div>`).join('')}
                        </div>
                    </div>`;
            }

            case 'voip_script': {
                const sec = Number(d.seconds) || 0;
                const mm = String(Math.floor(sec / 60)).padStart(2, '0');
                const ss = String(sec % 60).padStart(2, '0');
                const tabs = Object.keys(d.scripts || { Accroche: '' });
                const curTab = d.activeTab || tabs[0];
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-card-sub lp-crm-row-between">
                            <div>
                                <b>${esc(d.contact)}</b>
                                <div class="lp-crm-sub lp-crm-num">${esc(d.number)} · <b class="lp-crm-val-cyan">${mm}:${ss}</b></div>
                            </div>
                            <button type="button" class="lp-crm-btn ${d.calling ? 'is-danger' : 'is-primary'}" data-crm-act="voip-call" data-nid="${nid}">${d.calling ? '⏹ Fin' : '📞 Appeler'}</button>
                        </div>
                        <div class="lp-crm-tags">
                            ${tabs.map(t => `<button type="button" class="lp-crm-pill ${curTab === t ? 'is-cyan' : 'is-muted'}" data-crm-act="voip-tab" data-nid="${nid}" data-tab="${esc(t)}">${esc(t)}</button>`).join('')}
                        </div>
                        <div class="lp-crm-callout">${esc((d.scripts && d.scripts[curTab]) || '')}</div>
                        <input class="lp-crm-in" ${dis} placeholder="Notes d'appel en direct..." value="${esc(d.note || '')}" data-crm-act="field" data-nid="${nid}" data-key="note">
                    </div>`;
            }

            case 'copilot_ai': {
                const modes = ['Synthèse', 'Relance Email', 'Audit Risques', 'Next Action'];
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-tags">
                            ${modes.map(m => `<button type="button" class="lp-crm-pill ${d.mode === m ? 'is-indigo' : 'is-muted'}" data-crm-act="ai-mode" data-nid="${nid}" data-mode="${esc(m)}">✦ ${esc(m)}</button>`).join('')}
                        </div>
                        <div class="lp-crm-callout lp-crm-grow lp-crm-scroll">${esc(d.output || '')}</div>
                        ${readOnly ? '' : `
                            <div class="lp-crm-row-gap">
                                <input class="lp-crm-in" id="lpCrmAi_${nid}" placeholder="Instruction IA sur ce bloc...">
                                <button type="button" class="lp-crm-btn is-primary" data-crm-act="ai-ask" data-nid="${nid}">Générer</button>
                            </div>`}
                    </div>`;
            }

            case 'okr_quotas': {
                const goals = d.goals || [];
                const unit = d.unit || '€';
                return `
                    <div class="lp-crm-w lp-crm-stack">
                        ${goals.map((g, gi) => {
                            const pct = g.target > 0 ? clamp(Math.round((g.current / g.target) * 100), 0, 150) : 0;
                            return `
                                <div class="lp-crm-funnel-row">
                                    <div class="lp-crm-row-between">
                                        <b class="lp-crm-trunc">${esc(g.label)}</b>
                                        <span class="lp-crm-num lp-crm-row-gap">
                                            <input type="number" class="lp-crm-in lp-crm-num" style="width:70px;" ${dis} value="${g.current}" data-crm-act="okr-cur" data-nid="${nid}" data-idx="${gi}">
                                            <small>/ ${fmtNum(g.target)} ${esc(unit)} (${pct}%)</small>
                                        </span>
                                    </div>
                                    <div class="lp-crm-bar"><i style="width:${Math.min(100, pct)}%;background:${pct >= 90 ? '#34d399' : accent};"></i></div>
                                </div>`;
                        }).join('')}
                    </div>`;
            }

            case 'notion_doc': {
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-callout">
                            <input class="lp-crm-in is-bold" style="background:transparent;border:none;padding:0;" ${dis} value="${esc(d.callout || '')}" data-crm-act="field" data-nid="${nid}" data-key="callout">
                        </div>
                        <textarea class="lp-crm-in lp-crm-area lp-crm-grow" ${dis} rows="4" data-crm-act="field" data-nid="${nid}" data-key="body">${esc(d.body || '')}</textarea>
                    </div>`;
            }

            case 'comparison_bench': {
                const opts = d.options || [];
                return `
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-between">
                            <span class="lp-crm-sub">Benchmark & Comparatif</span>
                            ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="cmp-add" data-nid="${nid}">+ Option</button>`}
                        </div>
                        <div class="lp-crm-scroll">
                            <table class="lp-crm-tbl">
                                <thead><tr><th>Option</th><th>Critère</th><th>Score</th><th>Valeur</th><th>Choix</th></tr></thead>
                                <tbody>
                                    ${opts.map((o, oi) => `
                                        <tr>
                                            <td><b>${esc(o.name)}</b></td>
                                            <td>${esc(o.criteria1)}</td>
                                            <td class="lp-crm-num"><b>${esc(o.score)}</b></td>
                                            <td class="lp-crm-num">${esc(o.price)}</td>
                                            <td><button type="button" class="lp-crm-pill ${o.recommended ? 'is-ok' : 'is-muted'}" data-crm-act="cmp-star" data-nid="${nid}" data-idx="${oi}">${o.recommended ? '★ Retenu' : 'Choisir'}</button></td>
                                        </tr>`).join('')}
                                </tbody>
                            </table>
                        </div>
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
                    <div class="lp-crm-w">
                        <div class="lp-crm-row-gap">
                            <input class="lp-crm-in" placeholder="Filtrer (${(d.rows || []).length} lignes)..." value="${esc(d.search || '')}" data-crm-act="tbl-search" data-nid="${nid}">
                            ${readOnly ? '' : `<button type="button" class="lp-crm-btn is-primary" data-crm-act="tbl-add" data-nid="${nid}">+ Ajouter</button>`}
                        </div>
                        <div class="lp-crm-scroll">
                            <table class="lp-crm-tbl">
                                <thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}<th style="width:20px;"></th></tr></thead>
                                <tbody>
                                    ${rows.map(r => `
                                        <tr>
                                            <td><b>${esc(r.c1)}</b></td>
                                            <td>${esc(r.c2)}</td>
                                            <td><button type="button" class="lp-crm-pill ${pillTone(r.badge)}" data-crm-act="tbl-cycle" data-nid="${nid}" data-rid="${r.id}">${esc(r.badge)}</button></td>
                                            <td class="lp-crm-num"><b>${esc(r.c4)}</b></td>
                                            <td class="lp-crm-sub">${esc(r.c5)}</td>
                                            <td>${readOnly ? '' : `<button type="button" class="lp-crm-x" data-crm-act="tbl-del" data-nid="${nid}" data-rid="${r.id}">✕</button>`}</td>
                                        </tr>`).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>`;
            }
        }
    }

    /* ==========================================================================
       MUTATIONS INTERACTIVES EN DIRECT SUR LES CARTES CRM DU CANVAS
       ========================================================================== */
    function bindCanvasInteractions(canvasRoot, helpers) {
        if (!canvasRoot || canvasRoot._lpCrmBound) return;
        canvasRoot._lpCrmBound = true;

        function commitCrmData(node, silent) {
            const pid = helpers.getProjectId();
            if (!pid || !node) return;
            LP.Store.updateNode(pid, node.id, { data: node.data }, {
                silentHistory: !!silent,
                noEngine: true,
                source: 'crm-widget',
                label: 'Mise à jour bloc CRM'
            });
        }

        function getNode(nid) {
            const pid = helpers.getProjectId();
            const p = pid ? LP.Store.get(pid) : null;
            const n = p && nid ? LP.Graph.node(p, nid) : null;
            if (n) ensureCrmNodeInitialized(n);
            return n;
        }

        canvasRoot.addEventListener('click', function (ev) {
            const btn = ev.target.closest('[data-crm-act]');
            if (!btn || btn.tagName === 'INPUT' && btn.type !== 'checkbox') return;
            if (btn.tagName === 'TEXTAREA') return;
            const act = btn.getAttribute('data-crm-act');
            if (act === 'field' || act === 'kpi-val' || act === 'calc' || act === 'ql-edit' || act === 'score-slide' || act === 'okr-cur' || act === 'tbl-search') return;

            const n = getNode(btn.getAttribute('data-nid'));
            if (!n || helpers.isReadOnly()) return;
            const d = n.data.crmState;

            if (act !== 'chk-toggle') {
                ev.preventDefault();
                ev.stopPropagation();
            } else {
                ev.stopPropagation();
            }

            if (act === 'toggle-vip') { d.vip = !d.vip; commitCrmData(n); return; }
            if (act === 'add-tag') {
                if (LP.ui && LP.ui.prompt) {
                    LP.ui.prompt('Libellé du nouveau tag client :', { title: 'Ajouter un tag', value: 'Prioritaire', okLabel: 'Ajouter' }).then(v => {
                        if (v) { (d.tags = d.tags || []).push(v); commitCrmData(n); }
                    });
                } else {
                    (d.tags = d.tags || []).push('VIP'); commitCrmData(n);
                }
                return;
            }
            if (act === 'del-tag') { d.tags.splice(Number(btn.getAttribute('data-idx')), 1); commitCrmData(n); return; }
            if (act === 'kb-add') {
                const st = (d.stages && d.stages[0]) || 'Nouveau';
                (d.cards = d.cards || []).unshift({ id: U.uid('k'), title: 'Dossier #' + (d.cards.length + 1), subtitle: 'Compte actif', amount: 12500, stage: st });
                commitCrmData(n); return;
            }
            if (act === 'kb-del') {
                const cid = btn.getAttribute('data-cid');
                d.cards = (d.cards || []).filter(c => String(c.id) !== String(cid));
                commitCrmData(n); return;
            }
            if (act === 'kb-move') {
                const cid = btn.getAttribute('data-cid');
                const dir = Number(btn.getAttribute('data-dir')) || 1;
                const card = (d.cards || []).find(c => String(c.id) === String(cid));
                if (card && d.stages) {
                    const si = d.stages.indexOf(card.stage);
                    card.stage = d.stages[clamp(si + dir, 0, d.stages.length - 1)];
                    commitCrmData(n);
                }
                return;
            }
            if (act === 'ql-add') { (d.lines = d.lines || []).push({ id: U.uid('l'), desc: 'Prestation', qty: 1, pu: 1200 }); commitCrmData(n); return; }
            if (act === 'ql-del') { d.lines.splice(Number(btn.getAttribute('data-idx')), 1); commitCrmData(n); return; }
            if (act === 'cycle-quote-status') {
                const seq = ['Brouillon', 'Envoyé', 'Signé', 'Payé'];
                d.status = seq[(seq.indexOf(d.status) + 1) % seq.length];
                commitCrmData(n); return;
            }
            if (act === 'funnel-bump') {
                const bar = d.bars && d.bars[Number(btn.getAttribute('data-idx'))];
                if (bar) { bar.value = Math.round((Number(bar.value) || 1000) * 1.1); bar.count = (Number(bar.count) || 1) + 2; commitCrmData(n); }
                return;
            }
            if (act === 'tl-filter') { d.filter = btn.getAttribute('data-ch'); commitCrmData(n, true); return; }
            if (act === 'tl-add') {
                (d.items = d.items || []).unshift({ id: Date.now(), channel: d.filter === 'Tous' ? 'Appel' : d.filter, date: 'À l’instant', author: 'Vous', text: 'Action stratégique enregistrée.' });
                commitCrmData(n); return;
            }
            if (act === 'chk-toggle') {
                const it = d.items && d.items[Number(btn.getAttribute('data-idx'))];
                if (it) { it.done = !it.done; commitCrmData(n); }
                return;
            }
            if (act === 'chk-add') {
                (d.items = d.items || []).push({ id: Date.now(), text: 'Étape #' + (d.items.length + 1), owner: 'Équipe', done: false });
                commitCrmData(n); return;
            }
            if (act === 'wf-toggle') {
                const r = d.rules && d.rules[Number(btn.getAttribute('data-idx'))];
                if (r) { r.active = !r.active; if (r.active) r.runs = (Number(r.runs) || 0) + 1; commitCrmData(n); }
                return;
            }
            if (act === 'wf-add') {
                (d.rules = d.rules || []).push({ id: Date.now(), trigger: 'Événement CRM', cond: 'Condition validée', action: 'Exécuter workflow auto', runs: 1, active: true });
                commitCrmData(n); return;
            }
            if (act === 'inb-sel') {
                d.activeId = btn.getAttribute('data-tid');
                const th = (d.threads || []).find(t => String(t.id) === String(d.activeId));
                if (th) th.unread = false;
                commitCrmData(n, true); return;
            }
            if (act === 'inb-send') {
                const inp = canvasRoot.querySelector('#lpCrmReply_' + n.id);
                const th = (d.threads || []).find(t => String(t.id) === String(d.activeId)) || (d.threads && d.threads[0]);
                if (inp && inp.value.trim() && th) {
                    th.msg = 'Vous : « ' + inp.value.trim() + ' »';
                    th.unread = false;
                    commitCrmData(n);
                }
                return;
            }
            if (act === 'slot-cycle') {
                const sl = d.slots && d.slots[Number(btn.getAttribute('data-idx'))];
                const seq = ['Planifié', 'Confirmé', 'En attente', 'Effectué'];
                if (sl) { sl.status = seq[(seq.indexOf(sl.status) + 1) % seq.length]; commitCrmData(n); }
                return;
            }
            if (act === 'slot-add') {
                (d.slots = d.slots || []).push({ id: Date.now(), time: '17:00 - 18:00', title: 'Rendez-vous client', resource: 'Équipe', status: 'Confirmé' });
                commitCrmData(n); return;
            }
            if (act === 'mat-add') {
                const q = d.quadrants && d.quadrants[Number(btn.getAttribute('data-qidx'))];
                if (q) { (q.items = q.items || []).push('Élément #' + (q.items.length + 1)); commitCrmData(n); }
                return;
            }
            if (act === 'mat-rot') {
                const qi = Number(btn.getAttribute('data-qidx'));
                const ii = Number(btn.getAttribute('data-iidx'));
                if (d.quadrants && d.quadrants[qi]) {
                    const val = d.quadrants[qi].items.splice(ii, 1)[0];
                    const nextQ = d.quadrants[(qi + 1) % d.quadrants.length];
                    if (val && nextQ) nextQ.items.push(val);
                    commitCrmData(n);
                }
                return;
            }
            if (act === 'doc-sign') {
                const docIt = d.docs && d.docs[Number(btn.getAttribute('data-idx'))];
                if (docIt) { docIt.status = docIt.status === 'Signé' ? 'Vérifié' : 'Signé'; commitCrmData(n); }
                return;
            }
            if (act === 'doc-add') {
                (d.docs = d.docs || []).unshift({ id: Date.now(), name: 'Document_' + (d.docs.length + 1) + '.pdf', size: '920 Ko', status: 'À valider', date: 'Aujourd’hui' });
                commitCrmData(n); return;
            }
            if (act === 'voip-tab') { d.activeTab = btn.getAttribute('data-tab'); commitCrmData(n, true); return; }
            if (act === 'voip-call') {
                d.calling = !d.calling;
                if (voipTimers[n.id]) { clearInterval(voipTimers[n.id]); delete voipTimers[n.id]; }
                if (d.calling) {
                    voipTimers[n.id] = setInterval(() => {
                        const live = getNode(n.id);
                        if (!live || !live.data.crmState.calling) { clearInterval(voipTimers[n.id]); delete voipTimers[n.id]; return; }
                        live.data.crmState.seconds = (Number(live.data.crmState.seconds) || 0) + 1;
                        commitCrmData(live, true);
                    }, 1000);
                }
                commitCrmData(n, true); return;
            }
            if (act === 'ai-mode') {
                const m = btn.getAttribute('data-mode');
                d.mode = m;
                const mapOut = {
                    'Synthèse': 'Synthèse IA (' + n.title + ') : Dossier aligné avec votre objectif. Prochaine étape : sécuriser la validation finale sous 48h.',
                    'Relance Email': 'Objet : Avancement de notre projet\nBonjour, je vous propose un point de 15 min jeudi matin pour valider ensemble le déploiement.',
                    'Audit Risques': 'Vigilance IA : Vérifier le décideur budgétaire et verrouiller l’échéance dans l’Agenda.',
                    'Next Action': 'Action prioritaire : 1) Envoyer le chiffrage · 2) Relier cette carte à une étape Action du workflow.'
                };
                d.output = mapOut[m] || d.output;
                commitCrmData(n, true); return;
            }
            if (act === 'ai-ask') {
                const inp = canvasRoot.querySelector('#lpCrmAi_' + n.id);
                if (inp && inp.value.trim()) {
                    d.output = 'Plan IA (« ' + inp.value.trim() + ' ») : Recommandation appliquée sur ' + n.title + ' — prioriser le closing et planifier un créneau dédié.';
                    commitCrmData(n);
                }
                return;
            }
            if (act === 'cmp-star') {
                const oi = Number(btn.getAttribute('data-idx'));
                (d.options || []).forEach((o, i) => { o.recommended = (i === oi); });
                commitCrmData(n); return;
            }
            if (act === 'cmp-add') {
                (d.options = d.options || []).push({ id: Date.now(), name: 'Option #' + (d.options.length + 1), criteria1: 'Standard', score: '85/100', price: '12 900 €', recommended: false });
                commitCrmData(n); return;
            }
            if (act === 'tbl-add') {
                (d.rows = d.rows || []).unshift({ id: Date.now(), c1: 'Entrée #' + (d.rows.length + 1), c2: 'Contact CRM', badge: 'Actif', c4: '8 400 €', c5: 'Aujourd’hui' });
                commitCrmData(n); return;
            }
            if (act === 'tbl-del') {
                const rid = btn.getAttribute('data-rid');
                d.rows = (d.rows || []).filter(r => String(r.id) !== String(rid));
                commitCrmData(n); return;
            }
            if (act === 'tbl-cycle') {
                const rid = btn.getAttribute('data-rid');
                const row = (d.rows || []).find(r => String(r.id) === String(rid));
                const seq = ['Actif', 'VIP', 'En négo', 'Validé', 'Urgent P1'];
                if (row) { row.badge = seq[(seq.indexOf(row.badge) + 1) % seq.length]; commitCrmData(n); }
            }
        });

        canvasRoot.addEventListener('input', function (ev) {
            const el = ev.target;
            const act = el && el.getAttribute && el.getAttribute('data-crm-act');
            if (!act) return;
            const n = getNode(el.getAttribute('data-nid'));
            if (!n || helpers.isReadOnly()) return;
            const d = n.data.crmState;

            if (act === 'field') {
                d[el.getAttribute('data-key')] = el.value;
                commitCrmData(n, true);
            } else if (act === 'kpi-val') {
                const ki = Number(el.getAttribute('data-idx'));
                if (d.kpis && d.kpis[ki]) { d.kpis[ki].value = el.value; commitCrmData(n, true); }
            } else if (act === 'calc') {
                d[el.getAttribute('data-key')] = Number(el.value) || 0;
                commitCrmData(n, true);
            } else if (act === 'ql-edit') {
                const li = Number(el.getAttribute('data-idx'));
                const k = el.getAttribute('data-k');
                if (d.lines && d.lines[li]) {
                    d.lines[li][k] = (k === 'desc') ? el.value : (Number(el.value) || 0);
                    commitCrmData(n, true);
                }
            } else if (act === 'score-slide') {
                const ci = Number(el.getAttribute('data-idx'));
                if (d.criteria && d.criteria[ci]) { d.criteria[ci].score = Number(el.value) || 0; commitCrmData(n, true); }
            } else if (act === 'okr-cur') {
                const gi = Number(el.getAttribute('data-idx'));
                if (d.goals && d.goals[gi]) { d.goals[gi].current = Number(el.value) || 0; commitCrmData(n, true); }
            } else if (act === 'tbl-search') {
                d.search = el.value;
                commitCrmData(n, true);
            }
        });

        canvasRoot.addEventListener('dragstart', function (ev) {
            const kb = ev.target.closest && ev.target.closest('[data-crm-kb-card]');
            if (!kb) return;
            ev.stopPropagation();
            dragKanbanPayload = { nid: kb.getAttribute('data-nid'), cid: kb.getAttribute('data-crm-kb-card') };
            if (ev.dataTransfer) ev.dataTransfer.setData('text/plain', dragKanbanPayload.cid);
        });

        canvasRoot.addEventListener('dragover', function (ev) {
            if (dragKanbanPayload && ev.target.closest && ev.target.closest('[data-crm-kb-stage]')) {
                ev.preventDefault();
            }
        });

        canvasRoot.addEventListener('drop', function (ev) {
            const col = ev.target.closest && ev.target.closest('[data-crm-kb-stage]');
            if (col && dragKanbanPayload) {
                ev.preventDefault();
                ev.stopPropagation();
                const n = getNode(dragKanbanPayload.nid);
                if (n && n.data.crmState && Array.isArray(n.data.crmState.cards)) {
                    const card = n.data.crmState.cards.find(c => String(c.id) === String(dragKanbanPayload.cid));
                    if (card) {
                        card.stage = col.getAttribute('data-crm-kb-stage');
                        commitCrmData(n);
                    }
                }
                dragKanbanPayload = null;
            }
        });
    }

    /* ==========================================================================
       TIROIR GAUCHE DANS LA MAP : 11 CARTES PROJET DE VIE + 346 CARTES CRM
       ========================================================================== */
    function mountLeftDrawer(canvasRoot, helpers) {
        const state = {
            open: false,
            tab: 'all', // 'all' | 'lp' | 'crm'
            cat: 'all',
            query: ''
        };

        const panel = U.el('aside', {
            class: 'lp-cv-lib lp-cv-ui',
            'aria-label': 'Bibliothèque Cartes Projet de Vie & CRM'
        });
        canvasRoot.appendChild(panel);

        function setOpen(v) {
            state.open = v === undefined ? !state.open : !!v;
            panel.classList.toggle('is-open', state.open);
            canvasRoot.classList.toggle('has-lib-open', state.open);
            if (state.open) renderDrawer();
            return state.open;
        }

        function insertTemplatePack(tplId) {
            const api = catApi();
            const pid = helpers.getProjectId();
            const p = pid ? LP.Store.get(pid) : null;
            if (!api || !p || !tplId) return;
            const tpl = api.TEMPLATES.find(t => t.id === tplId);
            if (!tpl) return;

            const bounds = p.graph.nodes.length ? LP.Graph.bounds(p.graph.nodes) : { maxX: -120, minY: 0 };
            const baseX = p.graph.nodes.length ? (bounds.maxX + 140) : 0;
            const baseY = p.graph.nodes.length ? bounds.minY : 0;

            LP.History.record(pid, 'Insertion du pack CRM ' + tpl.name);
            LP.History.suspend();
            let firstNodeId = null;
            try {
                if (!Array.isArray(p.graph.zones)) p.graph.zones = [];
                (tpl.zones || []).forEach((z, zi) => {
                    const th = ZONE_THEMES[zi % ZONE_THEMES.length];
                    p.graph.zones.push({
                        id: U.uid('zn'),
                        title: z.title,
                        x: baseX + z.x,
                        y: baseY + z.y,
                        w: z.w,
                        h: z.h,
                        tint: th.tint,
                        border: th.border
                    });
                });

                const createdNodes = [];
                (tpl.blocks || []).forEach(b => {
                    const partial = createCrmNodePartial(b.type, { x: baseX + b.x, y: baseY + b.y });
                    partial.w = b.w || partial.w;
                    partial.h = b.h || partial.h;
                    const created = LP.Store.addNode(pid, partial, { record: false, source: 'crm-pack' });
                    createdNodes.push(created);
                    if (!firstNodeId && created) firstNodeId = created.id;
                });

                (tpl.links || []).forEach(lk => {
                    const a = createdNodes[lk.fromIdx];
                    const b = createdNodes[lk.toIdx];
                    if (a && b) {
                        LP.Store.addEdge(pid, { from: a.id, fromPort: 'right', to: b.id, toPort: 'left', label: lk.label || '' }, { record: false, source: 'crm-pack' });
                    }
                });
            } finally {
                LP.History.resume();
            }
            LP.Store._afterGraph(pid, 'crm-pack');
            if (helpers.onZonesChanged) helpers.onZonesChanged();
            if (helpers.fit) helpers.fit();
            if (LP.ui && LP.ui.toast) LP.ui.toast('Pack « ' + tpl.name + ' » posé sur la map.', { type: 'success', icon: 'layers' });
        }

        function renderDrawer() {
            const api = catApi();
            const crmBlocks = api ? api.BLOCKS : [];
            const crmCats = api ? api.CATEGORIES : [];
            const totalCount = LP_NATIVE_ORDER.length + crmBlocks.length;
            const q = state.query.trim().toLowerCase();

            const catCounts = Object.create(null);
            crmBlocks.forEach(b => { catCounts[b.catId] = (catCounts[b.catId] || 0) + 1; });

            let itemsHtml = '';
            let matchCount = 0;

            // 1. Cartes natives Projet de Vie & Workflow (11)
            const showLp = (state.tab === 'all' || state.tab === 'lp') && (state.cat === 'all' || state.cat === 'lp_strategy' || state.cat === 'lp_execution');
            if (showLp) {
                const stratList = LP_NATIVE_ORDER.filter(k => LP.NODE_TYPES[k] && LP.NODE_TYPES[k].group === 'strategy');
                const execList = LP_NATIVE_ORDER.filter(k => LP.NODE_TYPES[k] && LP.NODE_TYPES[k].group === 'execution');

                function renderLpGroup(heading, keys) {
                    const filtered = keys.filter(k => {
                        const m = LP.NODE_TYPES[k];
                        if (!q) return true;
                        return m.label.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.short.toLowerCase().includes(q);
                    });
                    if (!filtered.length) return '';
                    matchCount += filtered.length;
                    let h = `<div class="lp-cv-lib-sec"><span>${esc(heading)}</span><em>${filtered.length}</em></div>`;
                    filtered.forEach(k => {
                        const m = LP.NODE_TYPES[k];
                        h += `
                            <div class="lp-cv-lib-card" draggable="true" data-lib-drag-kind="lp" data-lib-drag-type="${esc(k)}" style="--lc:${esc(m.color)};">
                                <span class="lp-cv-lib-ico">${LP.icon(m.icon, { size: 15 })}</span>
                                <div class="lp-cv-lib-info">
                                    <div class="lp-cv-lib-title">${esc(m.label)}</div>
                                    <div class="lp-cv-lib-desc">${esc(m.description)}</div>
                                </div>
                                <div class="lp-cv-lib-acts">
                                    <button type="button" class="lp-cv-lib-btn" data-lib-act="cfg-lp" data-type="${esc(k)}" title="Configurer puis ajouter">${LP.icon('sliders', { size: 12 })}</button>
                                    <button type="button" class="lp-cv-lib-btn is-add" data-lib-act="add-lp" data-type="${esc(k)}" title="Poser sur la map">+</button>
                                </div>
                            </div>`;
                    });
                    return h;
                }

                if (state.cat === 'all' || state.cat === 'lp_strategy') {
                    itemsHtml += renderLpGroup('🎯 Projet de Vie · Cadrage & Objectif', stratList);
                }
                if (state.cat === 'all' || state.cat === 'lp_execution') {
                    itemsHtml += renderLpGroup('⚡ Projet de Vie · Exécution & Flux', execList);
                }
            }

            // 2. Cartes CRM Métiers (346 blocs répartis en 16 catégories)
            const showCrm = (state.tab === 'all' || state.tab === 'crm') && state.cat !== 'lp_strategy' && state.cat !== 'lp_execution';
            if (showCrm && api) {
                const filteredCrm = crmBlocks.filter(b => {
                    if (state.cat !== 'all' && b.catId !== state.cat) return false;
                    if (!q) return true;
                    return b.title.toLowerCase().includes(q) ||
                        b.desc.toLowerCase().includes(q) ||
                        (b.sub && b.sub.toLowerCase().includes(q)) ||
                        b.type.toLowerCase().includes(q);
                });
                matchCount += filteredCrm.length;

                let lastCat = null;
                filteredCrm.forEach(b => {
                    const cat = api.getCategory(b.catId);
                    if (b.catId !== lastCat) {
                        lastCat = b.catId;
                        itemsHtml += `<div class="lp-cv-lib-sec"><span>💼 ${esc(cat.num)} · ${esc(cat.label)}</span></div>`;
                    }
                    itemsHtml += `
                        <div class="lp-cv-lib-card" draggable="true" data-lib-drag-kind="crm" data-lib-drag-type="${esc(b.type)}" style="--lc:${esc(cat.color)};">
                            <span class="lp-cv-lib-dot" style="background:${esc(cat.color)};"></span>
                            <div class="lp-cv-lib-info">
                                <div class="lp-cv-lib-title">${esc(b.title)}</div>
                                <div class="lp-cv-lib-tags">
                                    <span class="lp-cv-lib-tag">${esc(b.sub || cat.num)}</span>
                                    <span class="lp-cv-lib-dim">${b.defaultW}×${b.defaultH}</span>
                                </div>
                                <div class="lp-cv-lib-desc">${esc(b.desc)}</div>
                            </div>
                            <button type="button" class="lp-cv-lib-btn is-add" data-lib-act="add-crm" data-type="${esc(b.type)}" title="Poser cette carte CRM sur la map">+</button>
                        </div>`;
                });
            }

            if (!matchCount) {
                itemsHtml = `<div class="lp-cv-lib-empty">Aucune carte trouvée pour « ${esc(state.query)} ».</div>`;
            }

            panel.innerHTML = `
                <div class="lp-cv-lib-head">
                    <div class="lp-cv-lib-htitle">
                        ${LP.icon('layers', { size: 15 })}
                        <span>Cartes Projet &amp; CRM</span>
                        <em class="lp-cv-lib-count">${totalCount}</em>
                    </div>
                    <button type="button" class="lp-cv-lib-close" data-lib-act="close" title="Replier le panneau gauche">${LP.icon('chevron-left', { size: 16 })}</button>
                </div>

                <div class="lp-cv-lib-tabs">
                    <button type="button" class="lp-cv-lib-tab ${state.tab === 'all' ? 'is-active' : ''}" data-lib-act="tab" data-tab="all">Tout (${totalCount})</button>
                    <button type="button" class="lp-cv-lib-tab ${state.tab === 'lp' ? 'is-active' : ''}" data-lib-act="tab" data-tab="lp">🎯 Projet (${LP_NATIVE_ORDER.length})</button>
                    <button type="button" class="lp-cv-lib-tab ${state.tab === 'crm' ? 'is-active' : ''}" data-lib-act="tab" data-tab="crm">💼 CRM (${crmBlocks.length})</button>
                </div>

                <div class="lp-cv-lib-tools">
                    <div class="lp-cv-lib-search">
                        ${LP.icon('search', { size: 13 })}
                        <input type="search" id="lpCvLibSearchInput" placeholder="Rechercher parmi ${totalCount} cartes ( / )..." value="${esc(state.query)}" autocomplete="off">
                    </div>
                    <select class="lp-cv-lib-select" id="lpCvLibCatSelect" aria-label="Filtrer par catégorie">
                        <option value="all" ${state.cat === 'all' ? 'selected' : ''}>Toutes les catégories (${totalCount} cartes)</option>
                        <optgroup label="Projet de Vie &amp; Workflows (11)">
                            <option value="lp_strategy" ${state.cat === 'lp_strategy' ? 'selected' : ''}>🎯 Cadrage, Objectif, Contraintes &amp; Ressources (5)</option>
                            <option value="lp_execution" ${state.cat === 'lp_execution' ? 'selected' : ''}>⚡ Exécution, Actions, Décisions &amp; Habitudes (6)</option>
                        </optgroup>
                        <optgroup label="Catégories CRM Métiers (${crmBlocks.length})">
                            ${crmCats.map(c => `<option value="${esc(c.id)}" ${state.cat === c.id ? 'selected' : ''}>${esc(c.num)} · ${esc(c.label)} (${catCounts[c.id] || 0})</option>`).join('')}
                        </optgroup>
                    </select>
                    <div class="lp-cv-lib-quickrow">
                        <button type="button" class="lp-cv-lib-qbtn" data-lib-act="add-zone" title="Poser un cadre de Zone Stratégique redimensionnable en arrière-plan">⬜ + Zone</button>
                        <select class="lp-cv-lib-pack" id="lpCvLibPackSelect" aria-label="Insérer un modèle CRM complet">
                            <option value="">+ Insérer un Pack CRM relié…</option>
                            ${(api ? api.TEMPLATES.filter(t => t.id !== 'blank') : []).map(t => `<option value="${esc(t.id)}">${esc(t.icon)} ${esc(t.name)}</option>`).join('')}
                        </select>
                    </div>
                </div>

                <div class="lp-cv-lib-list lp-scroll">${itemsHtml}</div>`;

            const sIn = panel.querySelector('#lpCvLibSearchInput');
            if (sIn && state._focusSearch) {
                state._focusSearch = false;
                sIn.focus();
                try { sIn.setSelectionRange(sIn.value.length, sIn.value.length); } catch (e) { }
            }
        }

        panel.addEventListener('click', function (ev) {
            const b = ev.target.closest('[data-lib-act]');
            if (!b) return;
            ev.stopPropagation();
            const act = b.getAttribute('data-lib-act');
            if (act === 'close') { setOpen(false); return; }
            if (act === 'tab') {
                state.tab = b.getAttribute('data-tab');
                if (state.tab === 'lp' && state.cat !== 'lp_strategy' && state.cat !== 'lp_execution') state.cat = 'all';
                if (state.tab === 'crm' && (state.cat === 'lp_strategy' || state.cat === 'lp_execution')) state.cat = 'all';
                renderDrawer(); return;
            }
            if (act === 'add-lp') { helpers.addNativeNode(b.getAttribute('data-type'), false); return; }
            if (act === 'cfg-lp') { helpers.addNativeNode(b.getAttribute('data-type'), true); return; }
            if (act === 'add-crm') { helpers.addCrmNode(b.getAttribute('data-type')); return; }
            if (act === 'add-zone') { helpers.addStrategicZone(); }
        });

        panel.addEventListener('input', function (ev) {
            if (ev.target && ev.target.id === 'lpCvLibSearchInput') {
                state.query = ev.target.value;
                state._focusSearch = true;
                renderDrawer();
            }
        });

        panel.addEventListener('change', function (ev) {
            if (ev.target && ev.target.id === 'lpCvLibCatSelect') {
                state.cat = ev.target.value;
                if (state.cat === 'lp_strategy' || state.cat === 'lp_execution') state.tab = 'lp';
                else if (state.cat !== 'all') state.tab = 'crm';
                renderDrawer();
                return;
            }
            if (ev.target && ev.target.id === 'lpCvLibPackSelect' && ev.target.value) {
                const tplId = ev.target.value;
                ev.target.value = '';
                insertTemplatePack(tplId);
            }
        });

        panel.addEventListener('dragstart', function (ev) {
            const card = ev.target.closest('[data-lib-drag-kind]');
            if (!card || !ev.dataTransfer) return;
            ev.dataTransfer.setData('text/lp-lib-kind', card.getAttribute('data-lib-drag-kind'));
            ev.dataTransfer.setData('text/lp-lib-type', card.getAttribute('data-lib-drag-type'));
            ev.dataTransfer.effectAllowed = 'copy';
        });

        panel.addEventListener('wheel', function (ev) { ev.stopPropagation(); });
        panel.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });

        return {
            el: panel,
            open: (focusTab) => {
                if (focusTab) state.tab = focusTab;
                state._focusSearch = true;
                setOpen(true);
            },
            close: () => setOpen(false),
            toggle: (focusTab) => {
                if (!state.open && focusTab) state.tab = focusTab;
                if (!state.open) state._focusSearch = true;
                return setOpen(!state.open);
            },
            isOpen: () => state.open
        };
    }

    LP.CRM = {
        ZONE_THEMES,
        ensureCrmNodeInitialized,
        createCrmNodePartial,
        renderNodeWidget,
        bindCanvasInteractions,
        mountLeftDrawer
    };
})();
