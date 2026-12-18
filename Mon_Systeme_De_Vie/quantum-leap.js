// ==========================================================================
// MY REALITY · PROFIL STATS & PILOTAGE — STUDIO « SAUT QUANTIQUE »
// Protocole structuré en 4 étapes claires, énergisantes et sans surcharge :
//   01 · Ancienne Version (Conscientiser blocages, peurs & conditionnements à relâcher)
//   02 · Nouvelle Version (Mindset, Parole, Alimentation, Relations, Vision, Actions)
//   03 · Le Portail de Verre (Rite de passage · Lâcher-prise de l'égo · Saut Quantique)
//   04 · Stabilisation Quotidienne (Actions, Décisions, Façons de faire, Perspectives + Recentrage va-et-vient)
// Stockage 100 % local : my_reality_quantum_leap_v1 (inclus automatiquement dans la sauvegarde USB)
// ==========================================================================
(function (global) {
    'use strict';

    const STORAGE_KEY = 'my_reality_quantum_leap_v1';

    const OLD_CATEGORIES = ['Blocage', 'Peur', 'Conditionnement', 'Habitude', 'Égo'];
    const NEW_DIMENSIONS = ['Mindset', 'Parole', 'Alimentation', 'Relations', 'Vision', 'Actions'];

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function todayIso() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function fmtDateShort(iso) {
        if (!iso) return '';
        try {
            const p = String(iso).slice(0, 10).split('-').map(Number);
            const d = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
            return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch (e) {
            return iso;
        }
    }

    function uid(prefix) {
        return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    }

    function defaultState() {
        return {
            oldTraits: [
                { id: 'old_1', cat: 'Peur', text: 'Hésiter ou repousser le lancement par crainte du regard extérieur', released: false },
                { id: 'old_2', cat: 'Conditionnement', text: 'Se disperser dès qu’une tâche demande un effort profond', released: false },
                { id: 'old_3', cat: 'Égo', text: 'S’attacher aux anciennes limites au lieu d’agir simplement', released: true },
                { id: 'old_4', cat: 'Habitude', text: 'Alimentation ou sommeil irréguliers qui baissent mon énergie', released: false }
            ],
            newTraits: [
                { id: 'new_1', dim: 'Mindset', text: 'Pense avec calme, clarté et certitude orientée solution', state: 'integrated' },
                { id: 'new_2', dim: 'Parole', text: 'Parle avec précision, présence et bienveillance ferme', state: 'practicing' },
                { id: 'new_3', dim: 'Alimentation', text: 'Se nourrit d’aliments vivants, propres et hydratants pour une haute énergie', state: 'practicing' },
                { id: 'new_4', dim: 'Relations', text: 'Cultive uniquement des relations saines, sincères et inspirantes', state: 'integrated' },
                { id: 'new_5', dim: 'Vision', text: 'Voit chaque défi comme un levier d’élévation immédiat', state: 'practicing' },
                { id: 'new_6', dim: 'Actions', text: 'Exécute ses priorités du jour sans négocier avec l’ancien soi', state: 'todo' }
            ],
            portal: {
                egoAttachment: 'Le besoin de rester dans le connu et l’ancien réflexe d’hésitation',
                leapCount: 0,
                lastLeapDate: ''
            },
            stabilization: {
                anchors: {
                    actions: 'J’exécute mes actions clés du jour comme ma nouvelle version.',
                    decisions: 'Je tranche depuis ma nouvelle identité, jamais depuis une ancienne peur.',
                    ways: 'Je garde mes nouveaux standards (parole, énergie, alimentation, calme).',
                    perspectives: 'Je regarde cette journée avec hauteur, confiance et gratitude.'
                },
                dailyChecks: {},
                stabilizedDays: [],
                recenterCount: 0
            }
        };
    }

    function loadState() {
        try {
            const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultState();
            const parsed = JSON.parse(raw);
            const def = defaultState();
            if (!parsed || typeof parsed !== 'object') return def;
            if (!Array.isArray(parsed.oldTraits)) parsed.oldTraits = def.oldTraits;
            if (!Array.isArray(parsed.newTraits)) parsed.newTraits = def.newTraits;
            if (!parsed.portal || typeof parsed.portal !== 'object') parsed.portal = def.portal;
            if (typeof parsed.portal.egoAttachment !== 'string') parsed.portal.egoAttachment = def.portal.egoAttachment;
            if (typeof parsed.portal.leapCount !== 'number') parsed.portal.leapCount = 0;
            if (typeof parsed.portal.lastLeapDate !== 'string') parsed.portal.lastLeapDate = '';
            if (!parsed.stabilization || typeof parsed.stabilization !== 'object') parsed.stabilization = def.stabilization;
            if (!parsed.stabilization.anchors || typeof parsed.stabilization.anchors !== 'object') {
                parsed.stabilization.anchors = def.stabilization.anchors;
            }
            if (!parsed.stabilization.dailyChecks || typeof parsed.stabilization.dailyChecks !== 'object') {
                parsed.stabilization.dailyChecks = {};
            }
            if (!Array.isArray(parsed.stabilization.stabilizedDays)) parsed.stabilization.stabilizedDays = [];
            if (typeof parsed.stabilization.recenterCount !== 'number') parsed.stabilization.recenterCount = 0;
            return parsed;
        } catch (e) {
            return defaultState();
        }
    }

    let state = loadState();
    const ui = {
        focusStep: 'all', // 'all' | 'old' | 'new' | 'stabilize'
        dimFilter: 'all',
        justLeaped: false,
        toastText: ''
    };
    let _toastTimer = null;

    function saveState() {
        try {
            if (global.localStorage) {
                global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            }
        } catch (e) { }
    }

    // Son harmonique doux Web Audio lors du Saut Quantique ou d'un Recentrage (zéro dépendance)
    function playHarmonicChime(kind) {
        try {
            const Ctx = global.AudioContext || global.webkitAudioContext;
            if (!Ctx) return;
            const ctx = new Ctx();
            const now = ctx.currentTime;
            const freqs = kind === 'leap' ? [432, 540, 648, 864] : [528, 660];
            freqs.forEach((f, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(f, now + idx * 0.055);
                gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
                gain.gain.exponentialRampToValueAtTime(kind === 'leap' ? 0.045 : 0.03, now + idx * 0.055 + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + (kind === 'leap' ? 0.85 : 0.4));
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + idx * 0.055);
                osc.stop(now + idx * 0.055 + (kind === 'leap' ? 0.9 : 0.45));
            });
            setTimeout(() => { try { ctx.close(); } catch (e) { } }, 1200);
        } catch (e) { }
    }

    function computePortalMetrics() {
        const oldTotal = state.oldTraits.length;
        const oldReleased = state.oldTraits.filter(t => t.released).length;
        const oldRatio = oldTotal ? (oldReleased / oldTotal) : 0;

        const newTotal = state.newTraits.length;
        let newPoints = 0;
        let newIntegrated = 0;
        state.newTraits.forEach(t => {
            if (t.state === 'integrated') { newPoints += 1; newIntegrated += 1; }
            else if (t.state === 'practicing') { newPoints += 0.5; }
        });
        const newRatio = newTotal ? (newPoints / newTotal) : 0;

        const portalPct = Math.min(100, Math.round((oldRatio * 38) + (newRatio * 62)));
        let portalLabel = 'Conscientisation';
        if (state.portal.leapCount > 0 && portalPct >= 75) portalLabel = 'Portail Franchi ✦';
        else if (portalPct >= 70) portalLabel = 'Portail Ouvert';
        else if (portalPct >= 35) portalLabel = 'Intégration Active';

        return {
            oldTotal,
            oldReleased,
            newTotal,
            newIntegrated,
            portalPct,
            portalLabel
        };
    }

    function render() {
        const mount = typeof document !== 'undefined' ? document.getElementById('quantumLeapMount') : null;
        if (!mount) return;

        const m = computePortalMetrics();
        const tIso = todayIso();
        const todayChecks = state.stabilization.dailyChecks[tIso] || {};
        const anchorDefs = [
            { key: 'actions', label: '01 · ACTIONS' },
            { key: 'decisions', label: '02 · PRISES DE DÉCISION' },
            { key: 'ways', label: '03 · FAÇONS DE FAIRE' },
            { key: 'perspectives', label: '04 · PERSPECTIVES' }
        ];
        const checkedTodayCount = anchorDefs.filter(a => !!todayChecks[a.key]).length;
        const isDayComplete = checkedTodayCount === 4;

        // SVG anneau du portail de verre
        const r = 58;
        const circ = +(2 * Math.PI * r).toFixed(2);
        const dashOffset = +(circ * (1 - m.portalPct / 100)).toFixed(2);

        // Liste Feuille I : Ancienne version
        const oldListHtml = state.oldTraits.length
            ? state.oldTraits.map(t => `
                <div class="ql-trait-row ${t.released ? 'is-released' : ''}">
                    <button type="button" class="ql-state-btn ${t.released ? 'is-released' : ''}"
                        onclick="QuantumLeapStudio.toggleOld('${esc(t.id)}')"
                        title="Cliquer pour conscientiser et relâcher">
                        ${t.released ? 'Relâché ✓' : 'À relâcher'}
                    </button>
                    <span class="ql-cat-tag">${esc(t.cat || 'Blocage')}</span>
                    <input type="text" class="ql-trait-inp" value="${esc(t.text)}"
                        oninput="QuantumLeapStudio.editOld('${esc(t.id)}', this.value)">
                    <button type="button" class="ql-del-btn" onclick="QuantumLeapStudio.deleteOld('${esc(t.id)}')" title="Supprimer">×</button>
                </div>
            `).join('')
            : '<div class="ql-empty">Note ici les peurs, blocages ou habitudes de l’ancienne version à dissoudre.</div>';

        // Liste Feuille II : Nouvelle version
        const visibleNew = ui.dimFilter === 'all'
            ? state.newTraits
            : state.newTraits.filter(t => t.dim === ui.dimFilter);

        const stateLabels = {
            todo: 'À intégrer',
            practicing: 'En cours',
            integrated: 'Intégré ✦'
        };

        const newListHtml = visibleNew.length
            ? visibleNew.map(t => {
                const st = ['todo', 'practicing', 'integrated'].includes(t.state) ? t.state : 'todo';
                return `
                    <div class="ql-trait-row ${st === 'integrated' ? 'is-integrated' : (st === 'practicing' ? 'is-practicing' : '')}">
                        <button type="button" class="ql-state-btn ${st === 'integrated' ? 'is-integrated' : (st === 'practicing' ? 'is-practicing' : '')}"
                            onclick="QuantumLeapStudio.cycleNew('${esc(t.id)}')"
                            title="Cliquer pour faire évoluer l'intégration (À intégrer → En cours → Intégré)">
                            ${stateLabels[st]}
                        </button>
                        <span class="ql-cat-tag">${esc(t.dim || 'Mindset')}</span>
                        <input type="text" class="ql-trait-inp" value="${esc(t.text)}"
                            oninput="QuantumLeapStudio.editNew('${esc(t.id)}', this.value)">
                        <button type="button" class="ql-del-btn" onclick="QuantumLeapStudio.deleteNew('${esc(t.id)}')" title="Supprimer">×</button>
                    </div>
                `;
            }).join('')
            : '<div class="ql-empty">Ajoute une caractéristique dans cette dimension pour nourrir ta nouvelle version.</div>';

        const showOld = ui.focusStep === 'all' || ui.focusStep === 'old';
        const showPortal = ui.focusStep === 'all';
        const showNew = ui.focusStep === 'all' || ui.focusStep === 'new';
        const showTriptych = ui.focusStep !== 'stabilize';
        const showStabilize = ui.focusStep === 'all' || ui.focusStep === 'stabilize';

        mount.innerHTML = `
            <!-- RUBAN DES 4 ÉTAPES DU SAUT QUANTIQUE -->
            <div class="ql-steps-bar">
                <div class="ql-steps-pills">
                    <button type="button" class="ql-step-pill ${ui.focusStep === 'all' ? 'is-active' : ''}"
                        onclick="QuantumLeapStudio.setFocus('all')">
                        <span class="ql-step-num">VUE</span>
                        <span>Parcours Complet</span>
                    </button>
                    <span class="ql-step-sep">→</span>
                    <button type="button" class="ql-step-pill ${ui.focusStep === 'old' ? 'is-active' : ''}"
                        onclick="QuantumLeapStudio.setFocus('old')">
                        <span class="ql-step-num">01</span>
                        <span>Ancienne Version</span>
                        <span class="ql-step-cnt">${m.oldReleased}/${m.oldTotal}</span>
                    </button>
                    <span class="ql-step-sep">→</span>
                    <button type="button" class="ql-step-pill ${ui.focusStep === 'new' ? 'is-active' : ''}"
                        onclick="QuantumLeapStudio.setFocus('new')">
                        <span class="ql-step-num">02</span>
                        <span>Nouvelle Version</span>
                        <span class="ql-step-cnt">${m.newIntegrated}/${m.newTotal}</span>
                    </button>
                    <span class="ql-step-sep">→</span>
                    <button type="button" class="ql-step-pill ${ui.focusStep === 'stabilize' ? 'is-active' : ''}"
                        onclick="QuantumLeapStudio.setFocus('stabilize')">
                        <span class="ql-step-num">04</span>
                        <span>Stabilisation</span>
                        <span class="ql-step-cnt">${checkedTodayCount}/4</span>
                    </button>
                </div>
                <div class="ql-energy-quote">
                    <span class="ql-energy-dot"></span>
                    <span>${ui.toastText ? `<span class="ql-toast-msg">${esc(ui.toastText)}</span>` : 'Lâcher l’ancien l’espace d’un instant · Stabiliser le nouveau par l’action.'}</span>
                </div>
            </div>

            ${showTriptych ? `
            <!-- TRIPTYQUE : FEUILLE I ⇄ PORTAIL DE VERRE ⇄ FEUILLE II -->
            <div class="ql-triptych ${ui.focusStep !== 'all' ? 'is-single-focus' : ''}">
                ${showOld ? `
                <section class="ql-sheet is-old-self">
                    <div class="ql-sheet-head">
                        <div>
                            <span class="ql-sheet-kicker">FEUILLE I · CONSCIENTISER &amp; ARRÊTER</span>
                            <h4 class="ql-sheet-title">01 · Ancienne Version de Moi</h4>
                            <p class="ql-sheet-cue">Peurs, blocages &amp; conditionnements dont je me détache.</p>
                        </div>
                        <span class="ql-sheet-badge">${m.oldReleased} / ${m.oldTotal} relâchés</span>
                    </div>

                    <div class="ql-add-bar">
                        <select id="qlOldCatSel" class="ql-select" aria-label="Catégorie ancienne version">
                            ${OLD_CATEGORIES.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
                        </select>
                        <input type="text" id="qlOldInp" class="ql-input" autocomplete="off"
                            placeholder="Ce que je choisis d’arrêter…"
                            onkeydown="if(event.key==='Enter'){ event.preventDefault(); QuantumLeapStudio.addOld(); }">
                        <button type="button" class="ql-add-btn" onclick="QuantumLeapStudio.addOld()" title="Ajouter">+</button>
                    </div>

                    <div class="ql-trait-list">${oldListHtml}</div>
                </section>
                ` : ''}

                ${showPortal ? `
                <section class="ql-portal-card ${state.portal.leapCount > 0 ? 'is-crossed' : ''} ${ui.justLeaped ? 'is-leaping' : ''}">
                    <span class="ql-portal-kicker">03 · PORTAIL &amp; RITE DE PASSAGE</span>

                    <div class="ql-portal-ring-wrap">
                        <svg class="ql-portal-svg" viewBox="0 0 140 140">
                            <defs>
                                <linearGradient id="qlPortalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stop-color="#c9a66b"/>
                                    <stop offset="52%" stop-color="#fff1cc"/>
                                    <stop offset="100%" stop-color="#7dd3fc"/>
                                </linearGradient>
                            </defs>
                            <circle cx="70" cy="70" r="${r}" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="6"/>
                            <circle cx="70" cy="70" r="46" fill="none" stroke="rgba(237,212,161,0.16)" stroke-width="1" stroke-dasharray="3 4"/>
                            <circle cx="70" cy="70" r="${r}" fill="none" stroke="url(#qlPortalGrad)" stroke-width="6"
                                stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${dashOffset}"/>
                        </svg>
                        <div class="ql-portal-center">
                            <span class="ql-portal-pct">${m.portalPct}%</span>
                            <span class="ql-portal-state">${esc(m.portalLabel)}</span>
                        </div>
                    </div>

                    <div class="ql-ego-box">
                        <label class="ql-ego-lbl" for="qlEgoInp">Attachement de l’égo que je lâche</label>
                        <input type="text" id="qlEgoInp" class="ql-ego-inp" value="${esc(state.portal.egoAttachment)}"
                            placeholder="Ce que mon égo retenait jusqu’ici…"
                            oninput="QuantumLeapStudio.setEgoAttachment(this.value)">
                    </div>

                    <button type="button" class="ql-leap-btn" onclick="QuantumLeapStudio.triggerQuantumLeap()">
                        ✦ Franchir le Portail
                    </button>

                    <div class="ql-leap-meta">
                        ${state.portal.leapCount > 0
                            ? `<strong>${state.portal.leapCount} saut${state.portal.leapCount > 1 ? 's' : ''} franchi${state.portal.leapCount > 1 ? 's' : ''}</strong> · Dernier : ${esc(fmtDateShort(state.portal.lastLeapDate))}`
                            : 'Lâche prise l’espace d’un instant pour basculer.'}
                    </div>
                </section>
                ` : ''}

                ${showNew ? `
                <section class="ql-sheet is-new-self">
                    <div class="ql-sheet-head">
                        <div>
                            <span class="ql-sheet-kicker">FEUILLE II · INTÉGRER &amp; INCARNER</span>
                            <h4 class="ql-sheet-title">02 · Nouvelle Version à Incarner</h4>
                            <p class="ql-sheet-cue">Mindset, parole, alimentation, relations, vision &amp; actions.</p>
                        </div>
                        <span class="ql-sheet-badge">${m.newIntegrated} / ${m.newTotal} intégrés</span>
                    </div>

                    <div class="ql-dim-chips">
                        <button type="button" class="ql-dim-chip ${ui.dimFilter === 'all' ? 'is-active' : ''}"
                            onclick="QuantumLeapStudio.setDimFilter('all')">Tout (${state.newTraits.length})</button>
                        ${NEW_DIMENSIONS.map(d => {
                            const cnt = state.newTraits.filter(x => x.dim === d).length;
                            return `<button type="button" class="ql-dim-chip ${ui.dimFilter === d ? 'is-active' : ''}"
                                onclick="QuantumLeapStudio.setDimFilter('${esc(d)}')">${esc(d)}${cnt ? ' · ' + cnt : ''}</button>`;
                        }).join('')}
                    </div>

                    <div class="ql-add-bar">
                        <select id="qlNewDimSel" class="ql-select" aria-label="Dimension nouvelle version">
                            ${NEW_DIMENSIONS.map(d => `<option value="${esc(d)}" ${ui.dimFilter === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}
                        </select>
                        <input type="text" id="qlNewInp" class="ql-input" autocomplete="off"
                            placeholder="Caractéristique précise de ma nouvelle version…"
                            onkeydown="if(event.key==='Enter'){ event.preventDefault(); QuantumLeapStudio.addNew(); }">
                        <button type="button" class="ql-add-btn" onclick="QuantumLeapStudio.addNew()" title="Ajouter">+</button>
                    </div>

                    <div class="ql-trait-list">${newListHtml}</div>
                </section>
                ` : ''}
            </div>
            ` : ''}

            ${showStabilize ? `
            <!-- ÉTAPE 04 : STABILISATION RAPIDE DANS LA NOUVELLE RÉALITÉ -->
            <section class="ql-stab-panel ${isDayComplete ? 'is-day-complete' : ''}">
                <div class="ql-stab-head">
                    <div class="ql-stab-title-wrap">
                        <div class="ql-stab-title-row">
                            <span class="ql-sheet-kicker" style="margin:0;color:#e6cc98;">ÉTAPE 04 · ANCRER MALGRÉ LES VA-ET-VIENT</span>
                            <h4 class="ql-sheet-title">Stabilisation dans la Nouvelle Réalité</h4>
                            ${isDayComplete ? '<span class="ql-stab-complete-pill">✦ Nouvelle réalité ancrée aujourd’hui</span>' : ''}
                        </div>
                        <p class="ql-sheet-cue">Mêmes actions, mêmes décisions, mêmes façons de faire, mêmes perspectives — jusqu’à stabilisation complète.</p>
                    </div>

                    <div class="ql-stab-right">
                        <button type="button" class="ql-recenter-btn" onclick="QuantumLeapStudio.recenterNow()"
                            title="Un petit va-et-vient vers l'ancien soi ? Clique pour activer un retour immédiat dans ta nouvelle version">
                            ⚡ Va-et-vient → Me recentrer (${state.stabilization.recenterCount})
                        </button>
                        <span class="ql-stab-stat">Jours stabilisés : <strong>${state.stabilization.stabilizedDays.length}</strong></span>
                    </div>
                </div>

                <div class="ql-stab-grid">
                    ${anchorDefs.map(a => {
                        const checked = !!todayChecks[a.key];
                        return `
                            <div class="ql-anchor-card ${checked ? 'is-checked' : ''}">
                                <div class="ql-anchor-top">
                                    <span class="ql-anchor-name">${a.label}</span>
                                    <button type="button" class="ql-anchor-chk"
                                        onclick="QuantumLeapStudio.toggleAnchor('${a.key}')">
                                        ${checked ? 'Aligné ✓' : 'Valider'}
                                    </button>
                                </div>
                                <input type="text" class="ql-anchor-inp"
                                    value="${esc(state.stabilization.anchors[a.key] || '')}"
                                    placeholder="Ton standard concret…"
                                    oninput="QuantumLeapStudio.editAnchor('${a.key}', this.value)">
                            </div>
                        `;
                    }).join('')}
                </div>
            </section>
            ` : ''}
        `;
    }

    function flashToast(msg) {
        ui.toastText = msg;
        if (_toastTimer) clearTimeout(_toastTimer);
        _toastTimer = setTimeout(() => {
            ui.toastText = '';
            render();
        }, 3200);
    }

    global.QuantumLeapStudio = {
        render: render,

        setFocus: function (step) {
            ui.focusStep = ['all', 'old', 'new', 'stabilize'].includes(step) ? step : 'all';
            render();
        },

        setDimFilter: function (dim) {
            ui.dimFilter = (dim === 'all' || NEW_DIMENSIONS.includes(dim)) ? dim : 'all';
            render();
        },

        addOld: function () {
            const inp = document.getElementById('qlOldInp');
            const sel = document.getElementById('qlOldCatSel');
            const text = inp ? inp.value.trim() : '';
            if (!text) { if (inp) inp.focus(); return; }
            const cat = sel && OLD_CATEGORIES.includes(sel.value) ? sel.value : 'Blocage';
            state.oldTraits.unshift({ id: uid('old'), cat, text, released: false });
            saveState();
            render();
            setTimeout(() => { const el = document.getElementById('qlOldInp'); if (el) el.focus(); }, 15);
        },

        toggleOld: function (id) {
            const item = state.oldTraits.find(x => x.id === id);
            if (!item) return;
            item.released = !item.released;
            saveState();
            if (item.released) playHarmonicChime('soft');
            render();
        },

        editOld: function (id, val) {
            const item = state.oldTraits.find(x => x.id === id);
            if (!item) return;
            item.text = String(val || '');
            saveState();
        },

        deleteOld: function (id) {
            state.oldTraits = state.oldTraits.filter(x => x.id !== id);
            saveState();
            render();
        },

        addNew: function () {
            const inp = document.getElementById('qlNewInp');
            const sel = document.getElementById('qlNewDimSel');
            const text = inp ? inp.value.trim() : '';
            if (!text) { if (inp) inp.focus(); return; }
            const dim = sel && NEW_DIMENSIONS.includes(sel.value) ? sel.value : 'Mindset';
            state.newTraits.unshift({ id: uid('new'), dim, text, state: 'practicing' });
            saveState();
            render();
            setTimeout(() => { const el = document.getElementById('qlNewInp'); if (el) el.focus(); }, 15);
        },

        cycleNew: function (id) {
            const item = state.newTraits.find(x => x.id === id);
            if (!item) return;
            const order = ['todo', 'practicing', 'integrated'];
            const next = order[(order.indexOf(item.state) + 1) % order.length];
            item.state = next;
            saveState();
            if (next === 'integrated') playHarmonicChime('soft');
            render();
        },

        editNew: function (id, val) {
            const item = state.newTraits.find(x => x.id === id);
            if (!item) return;
            item.text = String(val || '');
            saveState();
        },

        deleteNew: function (id) {
            state.newTraits = state.newTraits.filter(x => x.id !== id);
            saveState();
            render();
        },

        setEgoAttachment: function (val) {
            state.portal.egoAttachment = String(val || '');
            saveState();
        },

        triggerQuantumLeap: function () {
            state.portal.leapCount = (Number(state.portal.leapCount) || 0) + 1;
            state.portal.lastLeapDate = todayIso();
            ui.justLeaped = true;
            saveState();
            playHarmonicChime('leap');
            flashToast('✦ Portail franchi : tu agis désormais depuis ta nouvelle version.');
            render();
            setTimeout(() => { ui.justLeaped = false; }, 1000);
        },

        toggleAnchor: function (key) {
            if (!['actions', 'decisions', 'ways', 'perspectives'].includes(key)) return;
            const tIso = todayIso();
            if (!state.stabilization.dailyChecks[tIso]) state.stabilization.dailyChecks[tIso] = {};
            const cur = !!state.stabilization.dailyChecks[tIso][key];
            state.stabilization.dailyChecks[tIso][key] = !cur;

            const c = state.stabilization.dailyChecks[tIso];
            const allFour = !!(c.actions && c.decisions && c.ways && c.perspectives);
            const hasDay = state.stabilization.stabilizedDays.includes(tIso);
            if (allFour && !hasDay) {
                state.stabilization.stabilizedDays.push(tIso);
                playHarmonicChime('leap');
                flashToast('✦ Journée 100 % stabilisée dans ta nouvelle réalité : tu y es.');
            } else if (!allFour && hasDay) {
                state.stabilization.stabilizedDays = state.stabilization.stabilizedDays.filter(d => d !== tIso);
            } else if (!cur) {
                playHarmonicChime('soft');
            }
            saveState();
            render();
        },

        editAnchor: function (key, val) {
            if (!['actions', 'decisions', 'ways', 'perspectives'].includes(key)) return;
            state.stabilization.anchors[key] = String(val || '');
            saveState();
        },

        recenterNow: function () {
            state.stabilization.recenterCount = (Number(state.stabilization.recenterCount) || 0) + 1;
            saveState();
            playHarmonicChime('soft');
            flashToast('⚡ Va-et-vient stoppé : retour immédiat dans ta nouvelle identité.');
            render();
        }
    };
})(typeof window !== 'undefined' ? window : globalThis);
