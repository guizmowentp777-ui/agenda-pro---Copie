/* ==========================================================================
   LP-WIZARD.JS — Création Épurée de Projet en Blocs Connectés (Style n8n)
   Objectif + Contraintes + Ressources + Étapes + Cap/Risques (Thème Agenda)
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP;
    if (!LP) { console.error('[LP.Wizard] LP.Core requis'); return; }
    const U = LP.util;
    const esc = U.esc;
    const el = U.el;
    const icon = (name, size) => LP.icon ? LP.icon(name, { size: size || 16 }) : '';

    const STEP_DEFS = [
        { id: 'objective', num: 1, short: 'Objectif' },
        { id: 'constraints', num: 2, short: 'Contraintes' },
        { id: 'resources', num: 3, short: 'Ressources' },
        { id: 'actions', num: 4, short: 'Étapes' },
        { id: 'horizon', num: 5, short: 'Cap & Risques' }
    ];

    const HORIZON_PRESETS = [
        { days: 30, label: '30 j' },
        { days: 90, label: '90 j' },
        { days: 180, label: '6 mois' },
        { days: 365, label: '1 an' }
    ];

    const CONSTRAINT_IDEAS = [
        'Maximum 1h30 par jour disponible',
        'Budget strict : 0 € de dépense inutile au départ',
        'Livrer une V1 simple avant d’optimiser',
        'Aucune dispersion sur un autre projet'
    ];

    const RESOURCE_IDEAS = [
        'Outils IA & logiciels déjà prêts',
        'Budget / épargne dédiée disponible',
        'Compétences techniques & métier acquises',
        'Réseau & premiers contacts mobilisables'
    ];

    const ACTION_IDEAS = [
        { title: 'Cadrer le plan et valider le besoin', durationMin: 60, priority: 'high' },
        { title: 'Construire la première version (V1)', durationMin: 120, priority: 'critical' },
        { title: 'Tester en conditions réelles', durationMin: 90, priority: 'high' },
        { title: 'Lancer et mesurer les résultats', durationMin: 90, priority: 'critical' }
    ];

    function defaultDraft() {
        return {
            title: '',
            objective: '',
            vision: '',
            constraints: [],
            constraintLimit: '',
            resources: [],
            resourceBudget: '',
            actions: [],
            pillar: 'carriere',
            horizonDays: 90,
            deadline: U.addDays(U.todayISO(), 90),
            riskFriction: '',
            riskPlanB: '',
            skipped: {}
        };
    }

    /* ----------------------------------------------------------------------
       CONSTRUCTION DU GRAPHE EN BLOCS n8n AUTOUR DE L'OBJECTIF
       [Contraintes] ──► [OBJECTIF] ◄── [Ressources]
                              │
                              ▼
                        [Étapes / Actions] ──► [Résultat]
       ---------------------------------------------------------------------- */
    function buildCascadeGraph(draft) {
        const nodes = [];
        const edges = [];
        const title = (draft.title || '').trim() || 'Nouveau projet';
        const objective = (draft.objective || '').trim() || title;

        /* 1. Bloc central : Objectif */
        const objNode = LP.makeNode('objective', {
            title: U.truncate(objective, 68),
            note: (draft.vision || '').trim(),
            x: 0, y: 0,
            weight: 15,
            priority: 'critical',
            dueDate: U.isISO(draft.deadline) ? draft.deadline : '',
            data: {
                kpiLabel: 'Avancement cible',
                kpiTarget: 100,
                kpiCurrent: 0,
                kpiUnit: '%',
                vision: (draft.vision || '').trim()
            }
        });
        nodes.push(objNode);

        /* 2. Bloc latéral gauche : Contraintes (si renseignées) */
        const constraints = (draft.constraints || []).filter(Boolean);
        if (constraints.length || (draft.constraintLimit && draft.constraintLimit.trim())) {
            const conNode = LP.makeNode('constraint', {
                title: 'Contraintes & Règles',
                x: -380, y: 0,
                checklist: constraints.map(txt => ({ text: txt, done: false })),
                data: {
                    category: 'Temps & Budget',
                    limitValue: (draft.constraintLimit || '').trim(),
                    blocking: false
                }
            });
            nodes.push(conNode);
            edges.push(LP.makeEdge(conNode.id, 'right', objNode.id, 'left'));
        }

        /* 3. Bloc latéral droit : Ressources (si renseignées) */
        const resources = (draft.resources || []).filter(Boolean);
        if (resources.length || (draft.resourceBudget && draft.resourceBudget.trim())) {
            const resNode = LP.makeNode('resource', {
                title: 'Ressources & Moyens',
                x: 380, y: 0,
                checklist: resources.map(txt => ({ text: txt, done: false })),
                data: {
                    category: 'Outils & Moyens',
                    budget: (draft.resourceBudget || '').trim(),
                    link: '',
                    ready: false
                }
            });
            nodes.push(resNode);
            edges.push(LP.makeEdge(resNode.id, 'left', objNode.id, 'right'));
        }

        /* 4. Étages d'actions en dessous de l'Objectif */
        const actions = (draft.actions || []).filter(a => a && a.title && a.title.trim());
        const effectiveActions = actions.length ? actions : [
            { title: 'Première étape clé', durationMin: 60, priority: 'high' }
        ];
        const perWeight = Math.max(8, Math.min(30, Math.round(70 / effectiveActions.length)));
        const actionNodes = [];
        const maxPerRow = 3;

        effectiveActions.forEach(function (act, idx) {
            const n = LP.makeNode('action', {
                title: act.title.trim(),
                x: 0, y: 0,
                weight: perWeight,
                durationMin: Math.max(15, parseInt(act.durationMin, 10) || 60),
                priority: LP.PRIORITY_META[act.priority] ? act.priority : 'normal'
            });
            nodes.push(n);
            actionNodes.push(n);
            if (idx < maxPerRow) {
                edges.push(LP.makeEdge(objNode.id, 'bottom', n.id, 'top'));
            } else {
                const parent = actionNodes[idx - maxPerRow] || objNode;
                edges.push(LP.makeEdge(parent.id, 'bottom', n.id, 'top'));
            }
        });

        /* 5. Risque & Plan B éventuel */
        if (draft.riskFriction && draft.riskFriction.trim()) {
            const parent = actionNodes[0] || objNode;
            const bNode = LP.makeNode('blocker', {
                title: U.truncate(draft.riskFriction.trim(), 56),
                note: (draft.riskPlanB || '').trim(),
                x: 0, y: 0,
                weight: 5,
                durationMin: 30,
                priority: 'high',
                data: {
                    friction: draft.riskFriction.trim(),
                    mitigation: (draft.riskPlanB || '').trim(),
                    severity: 'medium'
                }
            });
            nodes.push(bNode);
            edges.push(LP.makeEdge(parent.id, 'bottom', bNode.id, 'top', 'Risque'));
        }

        /* 6. Résultat final */
        const coreIds = new Set([objNode.id].concat(actionNodes.map(a => a.id)));
        const hasOut = new Set(edges.filter(e => coreIds.has(e.from)).map(e => e.from));
        const leaves = actionNodes.filter(n => !hasOut.has(n.id));
        const outcomeNode = LP.makeNode('outcome', {
            title: 'Résultat : ' + U.truncate(title, 48),
            x: 0, y: 0,
            weight: 20,
            durationMin: 30,
            priority: 'critical',
            dueDate: U.isISO(draft.deadline) ? draft.deadline : '',
            data: {
                deliverable: objective,
                kpiLabel: 'Objectif atteint',
                kpiTarget: 100,
                kpiCurrent: 0,
                kpiUnit: '%'
            }
        });
        nodes.push(outcomeNode);
        (leaves.length ? leaves : [objNode]).forEach(function (lf) {
            edges.push(LP.makeEdge(lf.id, 'bottom', outcomeNode.id, 'top'));
        });

        const pos = LP.Graph.layout({ graph: { nodes: nodes, edges: edges } });
        nodes.forEach(function (n) {
            if (pos[n.id]) { n.x = pos[n.id].x; n.y = pos[n.id].y; }
        });

        return { nodes: nodes, edges: edges, viewport: { x: 60, y: 60, zoom: 1 } };
    }

    function createProjectFromDraft(draft) {
        const pillar = LP.pillarMeta(draft.pillar || 'carriere');
        const title = (draft.title || '').trim() || 'Nouveau projet';
        const graph = buildCascadeGraph(draft);
        return LP.Store.createProject({
            title: title,
            vision: (draft.vision || '').trim(),
            objective: (draft.objective || '').trim() || title,
            description: '',
            pillar: pillar.id,
            pillarLabel: pillar.label,
            color: pillar.color,
            icon: pillar.icon,
            deadline: U.isISO(draft.deadline) ? draft.deadline : '',
            graph: graph,
            settings: {
                autoCompleteFromAgenda: true,
                showVisionReminder: true,
                snap: false,
                grid: 24,
                canvasTheme: 'dark'
            }
        });
    }

    function createBlankProject() {
        const pillar = LP.pillarMeta('carriere');
        const startNode = LP.makeNode('objective', {
            title: 'Mon objectif principal',
            x: 0, y: 0,
            weight: 15,
            data: { kpiLabel: 'Avancement cible', kpiUnit: '%', kpiTarget: 100, kpiCurrent: 0, vision: '' }
        });
        return LP.Store.createProject({
            title: 'Nouveau projet',
            pillar: pillar.id,
            pillarLabel: pillar.label,
            color: '#2563eb',
            icon: '🎯',
            graph: { nodes: [startNode], edges: [], viewport: { x: 60, y: 60, zoom: 1 } },
            settings: { autoCompleteFromAgenda: true, showVisionReminder: true, snap: false, grid: 24, canvasTheme: 'dark' }
        });
    }

    function mountExperience(host, opts) {
        opts = opts || {};
        const closable = !!opts.closable;
        const onClose = typeof opts.onClose === 'function' ? opts.onClose : function () {};
        const onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : function () {};
        const onOpenImport = typeof opts.onOpenImport === 'function' ? opts.onOpenImport : function () {};

        const directWizard = opts.startMode === 'wizard';
        let screen = directWizard ? 'wizard' : 'hub';
        let step = 0;
        const visited = new Set([0]);
        let draft = defaultDraft();
        let destroyed = false;

        const wrap = el('div', { class: 'lp-wz' + (closable ? ' is-overlay' : ' is-inline') });
        host.innerHTML = '';
        host.appendChild(wrap);

        function destroy() {
            destroyed = true;
            if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        }

        function renderHub() {
            const nodePills = ['objective', 'constraint', 'resource', 'strategy', 'action', 'gate', 'blocker', 'outcome'].map(key => {
                const m = LP.NODE_TYPES[key];
                if (!m) return '';
                return '<span class="lp-wz-npill" style="--nc:' + m.color + '"><i>' + icon(m.icon, 13) + '</i>' + esc(m.short) + '</span>';
            }).join('');

            wrap.innerHTML =
                '<div class="lp-wz-scroll">' +
                    '<div class="lp-wz-hub">' +
                        '<div class="lp-wz-hub-head">' +
                            '<div>' +
                                '<h2>Nouveau projet en blocs</h2>' +
                                '<p>Créez votre map de blocs connectés (objectif, contraintes, ressources, actions).</p>' +
                            '</div>' +
                            (closable ? '<button type="button" class="lp-btn lp-btn-ghost lp-btn-sm" data-wz-act="close">' + icon('x', 15) + '<span>Fermer</span></button>' : '') +
                        '</div>' +
                        '<div class="lp-wz-hub-grid">' +
                            '<section class="lp-wz-card lp-wz-card-featured">' +
                                '<div class="lp-wz-card-head">' +
                                    '<h3>Partir d’un Objectif</h3>' +
                                    '<span class="lp-wz-tag">5 étapes rapides</span>' +
                                '</div>' +
                                '<p class="lp-wz-card-sub">Posez votre objectif, vos contraintes, vos ressources et vos premières étapes : la map se câble toute seule.</p>' +
                                '<div class="lp-wz-demo">' +
                                    '<span class="lp-wz-demo-lbl">Architecture générée sur la map</span>' +
                                    '<div class="lp-wz-demo-line">' +
                                        '<span class="lp-wz-dnode" style="--nc:#f59e0b">Contraintes</span>' +
                                        '<span class="lp-wz-darr">→</span>' +
                                        '<span class="lp-wz-dnode" style="--nc:#2563eb">Objectif</span>' +
                                        '<span class="lp-wz-darr">←</span>' +
                                        '<span class="lp-wz-dnode" style="--nc:#06b6d4">Ressources</span>' +
                                        '<span class="lp-wz-darr">→</span>' +
                                        '<span class="lp-wz-dnode" style="--nc:#0ea5e9">Actions</span>' +
                                    '</div>' +
                                '</div>' +
                                '<div class="lp-wz-npills">' + nodePills + '</div>' +
                                '<div class="lp-wz-card-actions">' +
                                    '<button type="button" class="lp-btn lp-btn-primary lp-wz-cta-main" data-wz-act="start-wizard">' +
                                        '<span>Construire mon projet</span>' + icon('arrow-right', 15) +
                                    '</button>' +
                                '</div>' +
                            '</section>' +
                            '<section class="lp-wz-card">' +
                                '<div class="lp-wz-card-head">' +
                                    '<h3>Canvas de blocs vierge</h3>' +
                                    '<span class="lp-wz-tag">Accès direct</span>' +
                                '</div>' +
                                '<p class="lp-wz-card-sub">Ouvrez immédiatement une map vierge façon n8n et ajoutez librement vos blocs.</p>' +
                                '<div class="lp-wz-card-actions">' +
                                    '<button type="button" class="lp-btn lp-btn-primary lp-wz-cta-main" data-wz-act="quick-blank">' +
                                        icon('plus', 15) + '<span>Ouvrir un canvas vierge</span>' +
                                    '</button>' +
                                    '<button type="button" class="lp-btn lp-btn-ghost lp-wz-cta-sub" data-wz-act="import">' +
                                        icon('upload', 14) + '<span>Importer une sauvegarde (.json)</span>' +
                                    '</button>' +
                                '</div>' +
                            '</section>' +
                        '</div>' +
                    '</div>' +
                '</div>';

            wrap.querySelectorAll('[data-wz-act]').forEach(btn => {
                btn.addEventListener('click', function () {
                    const act = btn.getAttribute('data-wz-act');
                    if (act === 'close') { destroy(); onClose(); }
                    else if (act === 'start-wizard') { screen = 'wizard'; step = 0; visited.add(0); renderWizard(); }
                    else if (act === 'quick-blank') {
                        const created = createBlankProject();
                        destroy();
                        onComplete(created);
                    } else if (act === 'import') {
                        if (closable) destroy();
                        onOpenImport();
                    }
                });
            });
        }

        function renderStepperHTML() {
            return '<div class="lp-wz-stepper" role="tablist">' +
                STEP_DEFS.map((st, idx) => {
                    const active = idx === step;
                    const done = idx < step && !draft.skipped[st.id];
                    const skipped = !!draft.skipped[st.id] && idx !== step;
                    const reachable = visited.has(idx) || idx <= step;
                    const cls = 'lp-wz-step-dot' + (active ? ' is-active' : '') + (done ? ' is-done' : '') + (skipped ? ' is-skipped' : '');
                    return '<button type="button" class="' + cls + '" data-wz-goto="' + idx + '"' + (reachable ? '' : ' disabled') + '>' +
                        '<span>' + esc(st.short) + '</span></button>';
                }).join('') +
            '</div>';
        }

        function bindSimpleStringList(bodyEl, arr, ideas, inputId, addBtnId, listId, chipAttr, placeholder) {
            const inp = bodyEl.querySelector('#' + inputId);
            const addBtn = bodyEl.querySelector('#' + addBtnId);
            const listEl = bodyEl.querySelector('#' + listId);

            function paint() {
                if (!arr.length) { listEl.innerHTML = ''; return; }
                listEl.innerHTML = arr.map((txt, idx) =>
                    '<div class="lp-wz-item">' +
                        '<span class="lp-wz-item-idx">' + String(idx + 1).padStart(2, '0') + '</span>' +
                        '<span class="lp-wz-item-title">' + esc(txt) + '</span>' +
                        '<button type="button" class="lp-wz-item-del" data-del-idx="' + idx + '">' + icon('x', 13) + '</button>' +
                    '</div>'
                ).join('');
                listEl.querySelectorAll('[data-del-idx]').forEach(b => {
                    b.addEventListener('click', () => { arr.splice(parseInt(b.getAttribute('data-del-idx'), 10), 1); paint(); });
                });
            }
            function push() {
                const v = inp.value.trim();
                if (!v) { inp.focus(); return; }
                arr.push(v);
                inp.value = '';
                paint();
                inp.focus();
            }
            addBtn.addEventListener('click', push);
            inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); push(); } });
            bodyEl.querySelectorAll('[' + chipAttr + ']').forEach(b => {
                b.addEventListener('click', () => {
                    const idea = ideas[parseInt(b.getAttribute(chipAttr), 10)];
                    if (idea && arr.indexOf(idea) < 0) { arr.push(idea); paint(); }
                });
            });
            paint();
            requestAnimationFrame(() => { try { inp.focus(); } catch (e) { /* ignore */ } });
        }

        function renderStepContent(bodyEl) {
            const def = STEP_DEFS[step];

            if (def.id === 'objective') {
                bodyEl.innerHTML =
                    '<div class="lp-wz-qhead">' +
                        '<span class="lp-wz-qnum">01 / 05</span>' +
                        '<h3>Nom du projet & Objectif</h3>' +
                        '<p>Ce sera le bloc central de votre map.</p>' +
                    '</div>' +
                    '<div class="lp-wz-field">' +
                        '<label class="lp-wz-label" for="wzTitle">Nom du projet</label>' +
                        '<input id="wzTitle" type="text" class="lp-wz-input lp-wz-input-lg" maxlength="110" placeholder="Ex. : Lancer mon offre, App mobile, Patrimoine…" value="' + esc(draft.title) + '">' +
                    '</div>' +
                    '<div class="lp-wz-field">' +
                        '<label class="lp-wz-label" for="wzObjective">Objectif concret à atteindre</label>' +
                        '<textarea id="wzObjective" class="lp-wz-textarea" rows="2" maxlength="400" placeholder="Ex. : Générer mes 20 premiers clients en 90 jours">' + esc(draft.objective) + '</textarea>' +
                    '</div>' +
                    '<div class="lp-wz-field">' +
                        '<label class="lp-wz-label" for="wzVision">Pourquoi / Motivation (optionnel)</label>' +
                        '<input id="wzVision" type="text" class="lp-wz-input" maxlength="300" placeholder="Ce que ce projet va débloquer…" value="' + esc(draft.vision) + '">' +
                    '</div>';
                const tIn = bodyEl.querySelector('#wzTitle');
                const oIn = bodyEl.querySelector('#wzObjective');
                const vIn = bodyEl.querySelector('#wzVision');
                tIn.addEventListener('input', () => { draft.title = tIn.value; });
                oIn.addEventListener('input', () => { draft.objective = oIn.value; });
                vIn.addEventListener('input', () => { draft.vision = vIn.value; });
                requestAnimationFrame(() => { try { tIn.focus(); } catch (e) { /* ignore */ } });
                return;
            }

            if (def.id === 'constraints') {
                bodyEl.innerHTML =
                    '<div class="lp-wz-qhead">' +
                        '<span class="lp-wz-qnum">02 / 05</span>' +
                        '<h3>Contraintes de votre objectif</h3>' +
                        '<p>Génère un bloc « Contraintes » relié directement à votre objectif (temps, budget, règles).</p>' +
                    '</div>' +
                    '<div class="lp-wz-field">' +
                        '<label class="lp-wz-label" for="wzConLimit">Limite principale (résumé court)</label>' +
                        '<input id="wzConLimit" type="text" class="lp-wz-input" maxlength="100" placeholder="Ex. : Max 500 € · 1h30 / jour" value="' + esc(draft.constraintLimit) + '">' +
                    '</div>' +
                    '<div class="lp-wz-addbar">' +
                        '<input id="wzConIn" type="text" class="lp-wz-input" maxlength="140" placeholder="Ajouter une contrainte ou règle…">' +
                        '<button type="button" class="lp-btn lp-btn-primary" id="wzConAdd">' + icon('plus', 14) + '<span>Ajouter</span></button>' +
                    '</div>' +
                    '<div class="lp-wz-chips">' +
                        CONSTRAINT_IDEAS.map((c, i) => '<button type="button" class="lp-wz-chip" data-idea-con="' + i + '">+ ' + esc(c) + '</button>').join('') +
                    '</div>' +
                    '<div class="lp-wz-items" id="wzConList"></div>';
                const limIn = bodyEl.querySelector('#wzConLimit');
                limIn.addEventListener('input', () => { draft.constraintLimit = limIn.value; });
                bindSimpleStringList(bodyEl, draft.constraints, CONSTRAINT_IDEAS, 'wzConIn', 'wzConAdd', 'wzConList', 'data-idea-con');
                return;
            }

            if (def.id === 'resources') {
                bodyEl.innerHTML =
                    '<div class="lp-wz-qhead">' +
                        '<span class="lp-wz-qnum">03 / 05</span>' +
                        '<h3>Ressources disponibles ou à réunir</h3>' +
                        '<p>Génère un bloc « Ressources » relié à votre objectif (outils, budget, compétences, contacts).</p>' +
                    '</div>' +
                    '<div class="lp-wz-field">' +
                        '<label class="lp-wz-label" for="wzResBud">Moyens / Budget disponible (optionnel)</label>' +
                        '<input id="wzResBud" type="text" class="lp-wz-input" maxlength="100" placeholder="Ex. : 1 000 € + Outils IA prêts" value="' + esc(draft.resourceBudget) + '">' +
                    '</div>' +
                    '<div class="lp-wz-addbar">' +
                        '<input id="wzResIn" type="text" class="lp-wz-input" maxlength="140" placeholder="Ajouter une ressource (outil, contact, compétence)…">' +
                        '<button type="button" class="lp-btn lp-btn-primary" id="wzResAdd">' + icon('plus', 14) + '<span>Ajouter</span></button>' +
                    '</div>' +
                    '<div class="lp-wz-chips">' +
                        RESOURCE_IDEAS.map((r, i) => '<button type="button" class="lp-wz-chip" data-idea-res="' + i + '">+ ' + esc(r) + '</button>').join('') +
                    '</div>' +
                    '<div class="lp-wz-items" id="wzResList"></div>';
                const budIn = bodyEl.querySelector('#wzResBud');
                budIn.addEventListener('input', () => { draft.resourceBudget = budIn.value; });
                bindSimpleStringList(bodyEl, draft.resources, RESOURCE_IDEAS, 'wzResIn', 'wzResAdd', 'wzResList', 'data-idea-res');
                return;
            }

            if (def.id === 'actions') {
                bodyEl.innerHTML =
                    '<div class="lp-wz-qhead">' +
                        '<span class="lp-wz-qnum">04 / 05</span>' +
                        '<h3>Premières étapes / blocs Action</h3>' +
                        '<p>Vous pourrez en ajouter et les relier librement sur la map ensuite.</p>' +
                    '</div>' +
                    '<div class="lp-wz-addbar">' +
                        '<input id="wzActTitle" type="text" class="lp-wz-input" maxlength="120" placeholder="Ajouter une étape concrète…">' +
                        '<select id="wzActDur" class="lp-wz-select" aria-label="Durée">' +
                            '<option value="30">30 min</option><option value="60" selected>1 h</option><option value="90">1 h 30</option><option value="120">2 h</option>' +
                        '</select>' +
                        '<button type="button" class="lp-btn lp-btn-primary" id="wzActAdd">' + icon('plus', 14) + '<span>Ajouter</span></button>' +
                    '</div>' +
                    '<div class="lp-wz-chips">' +
                        ACTION_IDEAS.map((a, i) => '<button type="button" class="lp-wz-chip" data-idea-act="' + i + '">+ ' + esc(a.title) + '</button>').join('') +
                    '</div>' +
                    '<div class="lp-wz-items" id="wzActList"></div>';

                const tIn = bodyEl.querySelector('#wzActTitle');
                const dSel = bodyEl.querySelector('#wzActDur');
                const addBtn = bodyEl.querySelector('#wzActAdd');
                const listEl = bodyEl.querySelector('#wzActList');

                function paintActions() {
                    if (!draft.actions.length) { listEl.innerHTML = ''; return; }
                    listEl.innerHTML = draft.actions.map((a, idx) =>
                        '<div class="lp-wz-item">' +
                            '<span class="lp-wz-item-idx">' + String(idx + 1).padStart(2, '0') + '</span>' +
                            '<span class="lp-wz-item-title">' + esc(a.title) + '</span>' +
                            '<span class="lp-wz-item-meta">' + U.formatDuration(a.durationMin) + '</span>' +
                            '<button type="button" class="lp-wz-item-del" data-del-act="' + idx + '">' + icon('x', 13) + '</button>' +
                        '</div>'
                    ).join('');
                    listEl.querySelectorAll('[data-del-act]').forEach(b => {
                        b.addEventListener('click', () => { draft.actions.splice(parseInt(b.getAttribute('data-del-act'), 10), 1); paintActions(); });
                    });
                }
                function pushAction() {
                    const txt = tIn.value.trim();
                    if (!txt) { tIn.focus(); return; }
                    draft.actions.push({ title: txt, durationMin: parseInt(dSel.value, 10) || 60, priority: 'high' });
                    tIn.value = '';
                    paintActions();
                    tIn.focus();
                }
                addBtn.addEventListener('click', pushAction);
                tIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); pushAction(); } });
                bodyEl.querySelectorAll('[data-idea-act]').forEach(b => {
                    b.addEventListener('click', () => {
                        const idea = ACTION_IDEAS[parseInt(b.getAttribute('data-idea-act'), 10)];
                        if (idea && !draft.actions.some(x => x.title === idea.title)) { draft.actions.push(Object.assign({}, idea)); paintActions(); }
                    });
                });
                paintActions();
                requestAnimationFrame(() => { try { tIn.focus(); } catch (e) { /* ignore */ } });
                return;
            }

            if (def.id === 'horizon') {
                bodyEl.innerHTML =
                    '<div class="lp-wz-qhead">' +
                        '<span class="lp-wz-qnum">05 / 05</span>' +
                        '<h3>Catégorie, Échéance & Risque principal</h3>' +
                    '</div>' +
                    '<div class="lp-wz-pillars">' +
                        LP.PILLARS.map(pl => {
                            const sel = draft.pillar === pl.id;
                            return '<button type="button" class="lp-wz-pillar' + (sel ? ' is-selected' : '') + '" data-pillar="' + esc(pl.id) + '" style="--pc:' + esc(pl.color) + '">' +
                                '<span class="lp-wz-pillar-ico">' + esc(pl.icon) + '</span>' +
                                '<strong>' + esc(pl.label) + '</strong>' +
                                '<span class="lp-wz-pillar-chk">' + icon('check', 12) + '</span>' +
                            '</button>';
                        }).join('') +
                    '</div>' +
                    '<div class="lp-wz-row-2">' +
                        '<div class="lp-wz-field">' +
                            '<label class="lp-wz-label">Horizon rapide</label>' +
                            '<div class="lp-wz-horizons">' +
                                HORIZON_PRESETS.map(h =>
                                    '<button type="button" class="lp-wz-hcard' + (draft.horizonDays === h.days ? ' is-selected' : '') + '" data-hdays="' + h.days + '">' + esc(h.label) + '</button>'
                                ).join('') +
                            '</div>' +
                        '</div>' +
                        '<div class="lp-wz-field">' +
                            '<label class="lp-wz-label" for="wzDeadline">Date cible</label>' +
                            '<input id="wzDeadline" type="date" class="lp-wz-input" value="' + esc(draft.deadline) + '">' +
                        '</div>' +
                    '</div>' +
                    '<div class="lp-wz-row-2">' +
                        '<div class="lp-wz-field"><label class="lp-wz-label" for="wzRk">Obstacle principal anticipé (optionnel)</label><input id="wzRk" type="text" class="lp-wz-input" placeholder="Ex. Manque de régularité…" value="' + esc(draft.riskFriction) + '"></div>' +
                        '<div class="lp-wz-field"><label class="lp-wz-label" for="wzPb">Plan B / Parade (optionnel)</label><input id="wzPb" type="text" class="lp-wz-input" placeholder="Ex. 2 créneaux bloqués dans l’Agenda" value="' + esc(draft.riskPlanB) + '"></div>' +
                    '</div>';

                const dIn = bodyEl.querySelector('#wzDeadline');
                const rkIn = bodyEl.querySelector('#wzRk');
                const pbIn = bodyEl.querySelector('#wzPb');
                rkIn.addEventListener('input', () => { draft.riskFriction = rkIn.value; });
                pbIn.addEventListener('input', () => { draft.riskPlanB = pbIn.value; });
                bodyEl.querySelectorAll('[data-pillar]').forEach(b => {
                    b.addEventListener('click', () => {
                        draft.pillar = b.getAttribute('data-pillar');
                        bodyEl.querySelectorAll('.lp-wz-pillar').forEach(x => x.classList.toggle('is-selected', x === b));
                    });
                });
                bodyEl.querySelectorAll('[data-hdays]').forEach(b => {
                    b.addEventListener('click', () => {
                        const d = parseInt(b.getAttribute('data-hdays'), 10);
                        draft.horizonDays = d;
                        draft.deadline = U.addDays(U.todayISO(), d);
                        dIn.value = draft.deadline;
                        bodyEl.querySelectorAll('[data-hdays]').forEach(x => x.classList.toggle('is-selected', x === b));
                    });
                });
                dIn.addEventListener('change', () => {
                    draft.deadline = dIn.value;
                    draft.horizonDays = 0;
                    bodyEl.querySelectorAll('[data-hdays]').forEach(x => x.classList.remove('is-selected'));
                });
            }
        }

        function renderWizard() {
            const isLast = step === STEP_DEFS.length - 1;
            const pctBar = Math.round(((step + 1) / STEP_DEFS.length) * 100);
            wrap.innerHTML =
                '<div class="lp-wz-scroll">' +
                    '<div class="lp-wz-flow">' +
                        '<div class="lp-wz-flow-top">' +
                            '<button type="button" class="lp-btn lp-btn-ghost lp-btn-sm" data-wz-nav="hub">' + icon('chevron-left', 14) + '<span>Retour</span></button>' +
                            renderStepperHTML() +
                            (closable ? '<button type="button" class="lp-btn lp-btn-ghost lp-btn-sm" data-wz-nav="close">' + icon('x', 14) + '</button>' : '<span class="lp-wz-spacer"></span>') +
                        '</div>' +
                        '<div class="lp-wz-stage-card">' +
                            '<div class="lp-wz-progress"><div style="width:' + pctBar + '%"></div></div>' +
                            '<div class="lp-wz-stage-body" id="wzStepBody"></div>' +
                            '<div class="lp-wz-stage-foot">' +
                                '<button type="button" class="lp-btn lp-btn-ghost" data-wz-nav="prev">' + icon('chevron-left', 14) + '<span>Précédent</span></button>' +
                                '<div class="lp-wz-foot-right">' +
                                    '<button type="button" class="lp-btn lp-btn-ghost lp-wz-skip-btn" data-wz-nav="skip"><span>Passer</span></button>' +
                                    '<button type="button" class="lp-btn lp-btn-primary lp-wz-next-btn" data-wz-nav="next">' +
                                        (isLast ? '<span>Générer la map de blocs</span>' : '<span>Continuer</span>' + icon('arrow-right', 14)) +
                                    '</button>' +
                                '</div>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>';

            renderStepContent(wrap.querySelector('#wzStepBody'));

            wrap.querySelectorAll('[data-wz-goto]').forEach(b => {
                b.addEventListener('click', () => {
                    const idx = parseInt(b.getAttribute('data-wz-goto'), 10);
                    if (!isNaN(idx) && idx >= 0 && idx < STEP_DEFS.length) { step = idx; visited.add(idx); renderWizard(); }
                });
            });

            function finishWizard() {
                if (destroyed) return;
                const created = createProjectFromDraft(draft);
                destroy();
                onComplete(created);
            }

            wrap.querySelectorAll('[data-wz-nav]').forEach(b => {
                b.addEventListener('click', () => {
                    const nav = b.getAttribute('data-wz-nav');
                    const curId = STEP_DEFS[step].id;
                    if (nav === 'close') { destroy(); onClose(); }
                    else if (nav === 'hub') {
                        if (directWizard && closable) { destroy(); onClose(); }
                        else { screen = 'hub'; renderHub(); }
                    } else if (nav === 'prev') {
                        if (step === 0) {
                            if (directWizard && closable) { destroy(); onClose(); }
                            else { screen = 'hub'; renderHub(); }
                        } else { step--; renderWizard(); }
                    }
                    else if (nav === 'skip') { draft.skipped[curId] = true; if (isLast) finishWizard(); else { step++; visited.add(step); renderWizard(); } }
                    else if (nav === 'next') { delete draft.skipped[curId]; if (isLast) finishWizard(); else { step++; visited.add(step); renderWizard(); } }
                });
            });
        }

        if (screen === 'wizard') renderWizard();
        else renderHub();

        return { destroy: destroy };
    }

    LP.Wizard = {
        renderHub: function (container, opts) {
            return mountExperience(container, Object.assign({ closable: false }, opts || {}));
        },
        open: function (hostContainer, opts) {
            const overlay = el('div', { class: 'lp-wz-overlay-host' });
            hostContainer.appendChild(overlay);
            let ctrl = null;
            const cleanup = function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); };
            ctrl = mountExperience(overlay, Object.assign({}, opts || {}, {
                closable: true,
                onClose: function () { cleanup(); if (opts && opts.onClose) opts.onClose(); },
                onComplete: function (project) { cleanup(); if (opts && opts.onComplete) opts.onComplete(project); },
                onOpenTemplates: function () { cleanup(); if (opts && opts.onOpenTemplates) opts.onOpenTemplates(); },
                onOpenImport: function () { cleanup(); if (opts && opts.onOpenImport) opts.onOpenImport(); }
            }));
            return { close: function () { if (ctrl) ctrl.destroy(); cleanup(); } };
        },
        buildCascadeGraph: buildCascadeGraph
    };
})();
