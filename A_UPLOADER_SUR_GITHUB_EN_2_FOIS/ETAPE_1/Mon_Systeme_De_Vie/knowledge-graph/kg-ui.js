/* ==========================================================================
   MY REALITY · KNOWLEDGE GRAPH STUDIO UI (kg-ui.js)
   - Interface 3 zones fidèle à la référence Obsidian + toutes les interactions :
     * Barre gauche (245 px) : Navigation, Explorateur de dossiers (sous-dossiers
       illimités, drag & drop, couleurs, renommage, suppression), Récents
     * Zone centrale : Knowledge Graph interactif, Historique navigation ← →,
       Filtres combinables, Mode Édition / Création de liens, Timeline temporelle
       & comparaison de périodes, Réglages visuels & couleurs par type
     * Barre droite : Mini-calendrier interactif + événements Agenda + Inspecteur
       contextuel (Stats globales / Clusters Louvain / Tags & Suggestions IA /
       Détail Nœud + saut relationnel + ouverture module d'origine / Détail Lien)
     * Modales : Création de connaissances, Liaison glisser-déposer, Analyse
       Théorie des Graphes & Benchmark 100 / 1 000 / 10 000 nœuds & Confidentialité
   ========================================================================== */
(function (global) {
    'use strict';

    const KG = global.MRKnowledgeGraph = global.MRKnowledgeGraph || {};

    const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

    const IC = {
        graph: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.8"/><circle cx="19" cy="17" r="2"/><line x1="8.2" y1="7.2" x2="10.8" y2="15.5"/><line x1="15.8" y1="7.2" x2="13.2" y2="15.5"/><line x1="8.5" y1="6" x2="15.5" y2="6"/><line x1="14.7" y1="17.6" x2="17" y2="17.2"/></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
        plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
        link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
        wand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M15 4V2m0 14v-2M8 9H6m16 0h-2m-2.2-5.2-1.4 1.4M9.2 3.8l1.4 1.4M3 21l12-12 2 2L5 23z"/></svg>',
        filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
        clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
        chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
        settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
        sidebarL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/></svg>',
        sidebarR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>',
        sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>',
        expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
        home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z"/></svg>',
        star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><line x1="10" y1="13" x2="14" y2="13"/></svg>',
        folderPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>',
        shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
        x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
    };

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtDateShort(iso) {
        if (!iso) return '—';
        try {
            const d = new Date(iso);
            if (isNaN(d.getTime())) return String(iso).slice(0, 10);
            return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch (e) {
            return String(iso).slice(0, 10);
        }
    }

    function isoWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    }

    // État UI complet du studio Knowledge Graph
    const state = {
        mounted: false,
        dataset: null,        // { nodes, edges, clusters, aiSuggestions, folders, settings }
        filteredNodes: [],
        filteredEdges: [],
        analytics: null,
        benchmarkMode: false,

        navSection: 'global', // 'home' | 'all' | 'global' | 'favorites' | 'recent' | 'archived'
        leftCollapsed: false,
        rightCollapsed: false,
        rightTab: 'overview', // 'overview' | 'clusters' | 'tags_ai'

        searchQuery: '',
        searchMode: 'classic', // 'classic' | 'semantic'
        searchResults: [],

        // Filtres combinables
        filters: {
            type: 'all',
            folderId: 'all',
            clusterId: 'all',
            tag: 'all',
            origin: 'all',       // 'all' | 'explicit' | 'structural' | 'ai_semantic'
            minDegree: 0,
            favoritesOnly: false,
            dateFrom: '',
            dateTo: '',
            neighborDepth: 'all' // 'all' | 'direct' | 'indirect'
        },

        // Timeline temporelle & comparaison
        timelineOpen: false,
        timelineCutoffDays: 0, // 0 = Tout, sinon N jours en arrière? Non : curseur 0..100 % sur la plage de dates réelle
        timelineMaxDate: '',
        comparePeriodDays: 0,  // ex: 7 ou 30 jours -> surligne les nouveautés

        // Sélection & Historique de parcours relationnel (← →)
        selectedNodeId: null,
        selectedEdgeId: null,
        navHistory: [],
        navHistoryIdx: -1,

        // Tiroir flottant ouvert ('display' | 'filters' | null)
        openDrawer: null,

        // Mini-calendrier droite
        calYear: new Date().getFullYear(),
        calMonth: new Date().getMonth(),
        calSelectedIso: new Date().toISOString().slice(0, 10),

        // Drag & drop dossiers / nœuds
        dragPayload: null,

        // Modales
        pendingLinkPair: null // { source, target }
    };

    let renderer = null;

    function getAllDescendantFolderIds(folders, rootFolderId) {
        const set = new Set([rootFolderId]);
        let added = true;
        while (added) {
            added = false;
            folders.forEach((f) => {
                if (f.parentId && set.has(f.parentId) && !set.has(f.id)) {
                    set.add(f.id);
                    added = true;
                }
            });
        }
        return set;
    }

    function hasActiveFilters() {
        const f = state.filters;
        return f.type !== 'all' || f.folderId !== 'all' || f.clusterId !== 'all' ||
            f.tag !== 'all' || f.origin !== 'all' || f.minDegree > 0 ||
            f.favoritesOnly || !!f.dateFrom || !!f.dateTo || f.neighborDepth !== 'all' ||
            state.navSection === 'favorites' || state.navSection === 'archived' ||
            !!state.timelineMaxDate;
    }

    function resetAllFilters() {
        state.filters = {
            type: 'all',
            folderId: 'all',
            clusterId: 'all',
            tag: 'all',
            origin: 'all',
            minDegree: 0,
            favoritesOnly: false,
            dateFrom: '',
            dateTo: '',
            neighborDepth: 'all'
        };
        if (state.navSection === 'favorites' || state.navSection === 'archived') {
            state.navSection = 'global';
        }
        state.timelineMaxDate = '';
        state.comparePeriodDays = 0;
        if (renderer) renderer.setComparisonHighlights(null, null);
        applyFiltersAndRefresh(true);
    }

    function applyFiltersAndRefresh(preserveCamera = true) {
        if (!state.dataset) return;
        const ds = state.dataset;
        const f = state.filters;
        const showArchived = state.navSection === 'archived';

        const allowedFolders = f.folderId !== 'all'
            ? getAllDescendantFolderIds(ds.folders || [], f.folderId)
            : null;

        let nodes = ds.nodes.filter((n) => {
            if (showArchived ? !n.archived : !!n.archived) return false;
            if ((state.navSection === 'favorites' || f.favoritesOnly) && !n.favorite) return false;
            if (state.navSection === 'recent') {
                const rec = KG.Core.loadPersisted().recentNodeIds || [];
                if (rec.length && !rec.includes(n.id)) return false;
            }
            if (f.type !== 'all' && n.type !== f.type) return false;
            if (allowedFolders && !allowedFolders.has(n.folder_id)) return false;
            if (f.clusterId !== 'all' && n.clusterId !== f.clusterId) return false;
            if (f.tag !== 'all' && !(n.tags || []).some(t => t.toLowerCase() === f.tag.toLowerCase())) return false;
            if (f.minDegree > 0 && (n._degree || 0) < f.minDegree) return false;

            const cIso = String(n.created_at || '').slice(0, 10);
            if (f.dateFrom && cIso && cIso < f.dateFrom) return false;
            if (f.dateTo && cIso && cIso > f.dateTo) return false;
            if (state.timelineMaxDate && cIso && cIso > state.timelineMaxDate) return false;
            return true;
        });

        let nodeIdSet = new Set(nodes.map(n => n.id));

        let edges = ds.edges.filter((e) => {
            if (!nodeIdSet.has(e.source_node_id) || !nodeIdSet.has(e.target_node_id)) return false;
            if (f.origin !== 'all' && e.origin !== f.origin) return false;
            if (state.timelineMaxDate) {
                const eIso = String(e.created_at || '').slice(0, 10);
                if (eIso && eIso > state.timelineMaxDate) return false;
            }
            return true;
        });

        // Filtre de voisinage direct (1 saut) ou indirect (2 sauts) autour du nœud sélectionné
        if (state.selectedNodeId && f.neighborDepth !== 'all' && nodeIdSet.has(state.selectedNodeId)) {
            const hop1 = new Set([state.selectedNodeId]);
            edges.forEach((e) => {
                if (e.source_node_id === state.selectedNodeId) hop1.add(e.target_node_id);
                if (e.target_node_id === state.selectedNodeId) hop1.add(e.source_node_id);
            });
            let keep = hop1;
            if (f.neighborDepth === 'indirect') {
                const hop2 = new Set(hop1);
                edges.forEach((e) => {
                    if (hop1.has(e.source_node_id)) hop2.add(e.target_node_id);
                    if (hop1.has(e.target_node_id)) hop2.add(e.source_node_id);
                });
                keep = hop2;
            }
            nodes = nodes.filter(n => keep.has(n.id));
            nodeIdSet = new Set(nodes.map(n => n.id));
            edges = edges.filter(e => nodeIdSet.has(e.source_node_id) && nodeIdSet.has(e.target_node_id));
        }

        state.filteredNodes = nodes;
        state.filteredEdges = edges;

        // Surlignage comparaison temporelle entre 2 périodes
        if (state.comparePeriodDays > 0 && renderer) {
            const cutoffMs = Date.now() - state.comparePeriodDays * 86400000;
            const newNodes = new Set();
            const newEdges = new Set();
            nodes.forEach((n) => {
                const t = Date.parse(n.created_at);
                if (!isNaN(t) && t >= cutoffMs) newNodes.add(n.id);
            });
            edges.forEach((e) => {
                const t = Date.parse(e.created_at);
                if (!isNaN(t) && t >= cutoffMs) newEdges.add(e.id);
            });
            renderer.setComparisonHighlights(newNodes, newEdges);
        } else if (renderer) {
            renderer.setComparisonHighlights(null, null);
        }

        if (renderer) {
            renderer.setOptions({
                themeMode: ds.settings.themeMode,
                colorBy: ds.settings.colorBy,
                nodeSizeScale: ds.settings.nodeSizeScale,
                edgeWidthScale: ds.settings.edgeWidthScale,
                repulsionScale: ds.settings.repulsionScale,
                labelDensity: ds.settings.labelDensity
            });
            renderer.setData(nodes, edges, ds.clusters, preserveCamera);
            renderer.selectNode(state.selectedNodeId);
            renderer.selectEdge(state.selectedEdgeId);
        }

        renderSidebarsAndOverlays();
    }

    function reloadLiveGraph(preserveCamera = true) {
        state.benchmarkMode = false;
        state.dataset = KG.Core.buildLiveGraphDataset();
        state.analytics = KG.Core.computeNetworkAnalytics(
            state.dataset.nodes,
            state.dataset.edges,
            state.dataset.clusters
        );
        applyFiltersAndRefresh(preserveCamera);
    }

    // ==========================================================================
    // CONSTRUCTION DU SHELL HTML PRINCIPAL (3 ZONES)
    // ==========================================================================
    function mountShellIfNeeded() {
        const container = document.getElementById('tab-knowledge-graph');
        if (!container) return false;
        if (state.mounted && document.getElementById('kgShellRoot')) return true;

        container.innerHTML = `
            <div class="kg-shell" id="kgShellRoot">
                <!-- BARRE SUPÉRIEURE -->
                <header class="kg-topbar">
                    <div class="kg-topbar-left">
                        <button type="button" class="kg-icon-btn" id="kgToggleLeftBtn" title="Afficher / masquer l'explorateur gauche">${IC.sidebarL}</button>
                        <div class="kg-tab-pill">
                            ${IC.graph}
                            <span>Knowledge Graph · Cerveau Numérique</span>
                        </div>
                        <button type="button" class="kg-btn is-primary is-sm" id="kgTopNewBtn" title="Créer une connaissance ou une relation">
                            ${IC.plus}<span>Nouveau</span>
                        </button>
                    </div>

                    <div class="kg-topbar-center">
                        <div class="kg-search-box">
                            ${IC.search}
                            <input type="text" class="kg-search-input" id="kgSearchInput" placeholder="Rechercher une note, idée, concept, projet, document, tag…" autocomplete="off">
                            <button type="button" class="kg-search-mode-btn" id="kgSearchModeBtn" title="Basculer Recherche Classique / Recherche Sémantique IA">Classique</button>
                            <div class="kg-search-results-pop" id="kgSearchResultsPop"></div>
                        </div>
                    </div>

                    <div class="kg-topbar-right">
                        <button type="button" class="kg-icon-btn" id="kgLinkModeBtn" title="Mode Édition de liens (glisser d'un nœud vers un autre)">${IC.link}</button>
                        <button type="button" class="kg-icon-btn" id="kgFiltersBtn" title="Filtres avancés combinables">${IC.filter}</button>
                        <button type="button" class="kg-icon-btn" id="kgTimelineBtn" title="Historique & Évolution temporelle">${IC.clock}</button>
                        <button type="button" class="kg-icon-btn" id="kgAnalyticsBtn" title="Analyse intelligente du réseau (Théorie des graphes)">${IC.chart}</button>
                        <button type="button" class="kg-icon-btn" id="kgThemeToggleBtn" title="Basculer Mode Sombre / Mode Clair">${IC.sun}</button>
                        <button type="button" class="kg-icon-btn" id="kgFullscreenBtn" title="Mode plein écran">${IC.expand}</button>
                        <button type="button" class="kg-icon-btn" id="kgToggleRightBtn" title="Afficher / masquer le panneau droit">${IC.sidebarR}</button>
                        <button type="button" class="kg-icon-btn" id="kgCloseDrawerBtn" title="Fermer et revenir">${IC.x}</button>
                    </div>
                </header>

                <!-- ESPACE DE TRAVAIL 3 ZONES -->
                <div class="kg-workspace">
                    <!-- RAIL D'ICÔNES VERTICAL (STYLE OBSIDIAN) -->
                    <aside class="kg-ribbon">
                        <div class="kg-ribbon-group">
                            <button type="button" class="kg-icon-btn is-active" data-rib="global" title="Graphique global">${IC.graph}</button>
                            <button type="button" class="kg-icon-btn" data-rib="new" title="Nouvelle connaissance">${IC.plus}</button>
                            <button type="button" class="kg-icon-btn" data-rib="link" title="Relier deux connaissances">${IC.link}</button>
                            <button type="button" class="kg-icon-btn" data-rib="ai" title="Suggestions sémantiques IA">${IC.wand}<span class="kg-badge-dot" id="kgRibbonAiBadge" style="display:none;">0</span></button>
                            <button type="button" class="kg-icon-btn" data-rib="analytics" title="Analyse Théorie des Graphes">${IC.chart}</button>
                            <button type="button" class="kg-icon-btn" data-rib="timeline" title="Timeline & évolution">${IC.clock}</button>
                        </div>
                        <div class="kg-ribbon-group">
                            <button type="button" class="kg-icon-btn" data-rib="privacy" title="Confidentialité & Sécurité">${IC.shield}</button>
                            <button type="button" class="kg-icon-btn" data-rib="display" title="Réglages d'affichage">${IC.settings}</button>
                        </div>
                    </aside>

                    <!-- A. BARRE LATÉRALE GAUCHE (245 PX) -->
                    <aside class="kg-left-sidebar" id="kgLeftSidebar">
                        <div class="kg-left-toolbar">
                            <button type="button" class="kg-icon-btn" id="kgNewNoteQuickBtn" title="Nouvelle connaissance">${IC.plus}</button>
                            <button type="button" class="kg-icon-btn" id="kgNewFolderBtn" title="Nouveau dossier">${IC.folderPlus}</button>
                            <button type="button" class="kg-icon-btn" id="kgResetLeftFiltersBtn" title="Tout afficher (Graphique global)">${IC.graph}</button>
                        </div>
                        <div class="kg-left-upper" id="kgLeftUpper"></div>
                        <div class="kg-left-lower">
                            <div class="kg-recent-header">${IC.clock}<span>Récemment consultés</span></div>
                            <div class="kg-recent-list" id="kgRecentList"></div>
                        </div>
                        <div class="kg-left-footer">
                            <span id="kgVaultSummaryLabel">Cerveau Numérique</span>
                            <span id="kgFpsStatus" style="color:var(--kg-success);font-weight:700;">● Synchronisé</span>
                        </div>
                    </aside>

                    <!-- B. ZONE CENTRALE : LE KNOWLEDGE GRAPH -->
                    <section class="kg-center-stage">
                        <div class="kg-canvas-wrap">
                            <canvas id="kgMainCanvas"></canvas>

                            <div class="kg-stage-top-bar">
                                <div class="kg-stage-nav-arrows">
                                    <button type="button" class="kg-float-btn" id="kgNavBackBtn" title="Précédent dans le parcours relationnel">←</button>
                                    <button type="button" class="kg-float-btn" id="kgNavFwdBtn" title="Suivant dans le parcours relationnel">→</button>
                                    <div class="kg-active-filters-strip" id="kgActiveFiltersStrip"></div>
                                </div>
                                <div class="kg-stage-title-label" id="kgStageTitleLabel">Graph view</div>
                                <div style="width:64px;"></div>
                            </div>

                            <div class="kg-mode-banner" id="kgModeBanner"></div>

                            <div class="kg-float-right-col">
                                <button type="button" class="kg-float-btn" id="kgFloatDisplayBtn" title="Affichage, couleurs & physique">${IC.settings}</button>
                                <button type="button" class="kg-float-btn" id="kgFloatAiBtn" title="Découverte de connexions IA">${IC.wand}</button>
                            </div>

                            <div class="kg-floating-drawer" id="kgFloatingDrawer"></div>

                            <div class="kg-zoom-dock">
                                <button type="button" class="kg-icon-btn" id="kgZoomOutBtn" title="Zoom arrière">−</button>
                                <span class="kg-zoom-pct" id="kgZoomPct">100%</span>
                                <button type="button" class="kg-icon-btn" id="kgZoomInBtn" title="Zoom avant">+</button>
                                <button type="button" class="kg-btn is-sm" id="kgFitViewBtn" title="Centrer automatiquement le graphe">Centrer</button>
                                <button type="button" class="kg-btn is-sm" id="kgResetSimBtn" title="Réorganiser doucement la disposition">Réorganiser</button>
                            </div>

                            <div class="kg-hover-tooltip" id="kgHoverTooltip"></div>
                        </div>

                        <!-- TIMELINE TEMPORELLE INTERACTIVE -->
                        <div class="kg-timeline-bar" id="kgTimelineBar"></div>
                    </section>

                    <!-- C. BARRE LATÉRALE DROITE CONTEXTUELLE -->
                    <aside class="kg-right-sidebar" id="kgRightSidebar">
                        <div class="kg-cal-card" id="kgMiniCalCard"></div>
                        <div class="kg-right-tabs" id="kgRightTabs"></div>
                        <div class="kg-right-body" id="kgRightBody"></div>
                    </aside>
                </div>

                <!-- MODALE UNIVERSELLE KNOWLEDGE GRAPH -->
                <div class="kg-modal-backdrop" id="kgModalBackdrop">
                    <div class="kg-modal-card" id="kgModalCard"></div>
                </div>
            </div>
        `;

        const canvas = document.getElementById('kgMainCanvas');
        renderer = new KG.Renderer(canvas, {
            onSelectNode: (node) => selectNodeWithHistory(node.id, false),
            onSelectEdge: (edge) => {
                state.selectedEdgeId = edge.id;
                state.selectedNodeId = null;
                renderRightPanel();
            },
            onClearSelection: () => {
                state.selectedNodeId = null;
                state.selectedEdgeId = null;
                renderRightPanel();
            },
            onDoubleClickNode: (node) => {
                KG.Core.openNodeInOriginModule(node);
            },
            onCreateLinkRequest: (srcNode, dstNode) => {
                openCreateLinkModal(srcNode, dstNode);
            },
            onNodeDragged: (node, x, y) => {
                if (!node.isBenchmark) {
                    KG.Core.updateNodeOverride(node.id, {
                        metadata: Object.assign({}, node.metadata || {}, { fx: Math.round(x), fy: Math.round(y) })
                    });
                }
            },
            onHover: (node, edge, sx, sy) => updateHoverTooltip(node, edge, sx, sy),
            onZoomChange: (z) => {
                const el = document.getElementById('kgZoomPct');
                if (el) el.textContent = Math.round(z * 100) + '%';
            }
        });

        bindTopAndGlobalControls();
        state.mounted = true;
        KG.Core.hydrateFromIdbIfEmpty(() => reloadLiveGraph(true));
        return true;
    }

    function pushNavHistory(nodeId) {
        if (!nodeId) return;
        if (state.navHistory[state.navHistoryIdx] === nodeId) return;
        state.navHistory = state.navHistory.slice(0, state.navHistoryIdx + 1);
        state.navHistory.push(nodeId);
        state.navHistoryIdx = state.navHistory.length - 1;
    }

    function selectNodeWithHistory(nodeId, centerCamera = true, recordHist = true) {
        state.selectedNodeId = nodeId || null;
        state.selectedEdgeId = null;
        if (nodeId) {
            KG.Core.recordRecentNode(nodeId);
            if (recordHist) pushNavHistory(nodeId);
            if (renderer) {
                renderer.selectNode(nodeId);
                if (centerCamera) renderer.focusOnNode(nodeId, 1.45);
            }
        } else if (renderer) {
            renderer.selectNode(null);
        }
        renderLeftRecentList();
        renderRightPanel();
        syncNavArrows();
    }

    function syncNavArrows() {
        const b = document.getElementById('kgNavBackBtn');
        const f = document.getElementById('kgNavFwdBtn');
        if (b) b.style.opacity = state.navHistoryIdx > 0 ? '1' : '0.38';
        if (f) f.style.opacity = (state.navHistoryIdx >= 0 && state.navHistoryIdx < state.navHistory.length - 1) ? '1' : '0.38';
    }

    function updateHoverTooltip(node, edge, sx, sy) {
        const tip = document.getElementById('kgHoverTooltip');
        if (!tip) return;
        if (!node && !edge) {
            tip.style.display = 'none';
            return;
        }
        if (node) {
            const typeLbl = KG.Core.TYPE_LABELS[node.type] || node.type;
            tip.innerHTML = `
                <div style="font-weight:700;color:#fff;margin-bottom:2px;">${esc(node.title)}</div>
                <div style="color:#a5b4fc;font-size:10.5px;">${esc(typeLbl)} · ${node._degree || 0} connexion${(node._degree || 0) > 1 ? 's' : ''}</div>
                ${node.description ? `<div style="color:#9ca3af;font-size:10.5px;margin-top:3px;">${esc(node.description.slice(0, 95))}${node.description.length > 95 ? '…' : ''}</div>` : ''}
            `;
        } else if (edge) {
            const isAi = edge.origin === 'ai_semantic';
            tip.innerHTML = `
                <div style="font-weight:700;color:#c4b5fd;">Relation : ${esc(edge.relationship_type)}</div>
                <div style="color:#9ca3af;font-size:10.5px;">Origine : ${isAi ? `IA Sémantique (${Math.round((edge.confidence || 0.75) * 100)}%)` : (edge.origin === 'explicit' ? 'Explicite' : 'Structurelle')}</div>
            `;
        }
        tip.style.display = 'block';
        tip.style.left = Math.min(sx + 14, (renderer ? renderer.width - 250 : sx)) + 'px';
        tip.style.top = Math.max(10, sy + 14) + 'px';
    }

    // ==========================================================================
    // RENDU DES PANNEAUX GAUCHE, CENTRE & DROITE
    // ==========================================================================
    function renderSidebarsAndOverlays() {
        const shell = document.getElementById('kgShellRoot');
        const container = document.getElementById('tab-knowledge-graph');
        if (!shell || !state.dataset) return;

        const isLight = state.dataset.settings.themeMode === 'light';
        shell.classList.toggle('is-light-mode', isLight);
        if (container) container.classList.toggle('is-light-mode', isLight);
        shell.classList.toggle('is-left-collapsed', state.leftCollapsed);
        shell.classList.toggle('is-right-collapsed', state.rightCollapsed);

        const aiCount = (state.dataset.aiSuggestions || []).length;
        const badge = document.getElementById('kgRibbonAiBadge');
        if (badge) {
            badge.style.display = aiCount > 0 ? 'block' : 'none';
            badge.textContent = aiCount > 99 ? '99+' : String(aiCount);
        }

        const sumLbl = document.getElementById('kgVaultSummaryLabel');
        if (sumLbl) {
            sumLbl.textContent = `${state.filteredNodes.length} nœuds · ${state.filteredEdges.length} liens`;
        }

        const stageTitle = document.getElementById('kgStageTitleLabel');
        if (stageTitle) {
            stageTitle.innerHTML = state.benchmarkMode
                ? `<span style="color:#fbbf24;font-weight:700;">⚡ Mode Benchmark (${state.filteredNodes.length} nœuds)</span> <button type="button" class="kg-btn is-sm" id="kgExitBenchBtn">Revenir à mes données</button>`
                : `<span>Graph view · ${state.filteredNodes.length} connaissances</span>`;
            const exitBtn = document.getElementById('kgExitBenchBtn');
            if (exitBtn) exitBtn.onclick = () => reloadLiveGraph(false);
        }

        const banner = document.getElementById('kgModeBanner');
        if (banner) {
            if (renderer && renderer.linkMode) {
                banner.className = 'kg-mode-banner is-visible';
                banner.innerHTML = `<span>🔗 Mode Liaison actif : glissez d'un nœud vers un autre pour créer une relation</span><button type="button" class="kg-btn is-sm" id="kgExitLinkModeInline">Quitter</button>`;
                const b = document.getElementById('kgExitLinkModeInline');
                if (b) b.onclick = () => toggleLinkMode(false);
            } else if (state.comparePeriodDays > 0) {
                banner.className = 'kg-mode-banner is-visible';
                banner.innerHTML = `<span>⏱ Comparaison active : éléments créés ces ${state.comparePeriodDays} derniers jours illuminés en cyan</span>`;
            } else {
                banner.className = 'kg-mode-banner';
            }
        }

        renderActiveFilterPills();
        renderLeftUpperExplorer();
        renderLeftRecentList();
        renderMiniCalendar();
        renderRightPanel();
        renderTimelineBar();
        if (state.openDrawer) renderFloatingDrawer();
        syncNavArrows();
    }

    function renderActiveFilterPills() {
        const strip = document.getElementById('kgActiveFiltersStrip');
        if (!strip) return;
        if (!hasActiveFilters()) {
            strip.innerHTML = '';
            return;
        }
        const pills = [];
        const f = state.filters;
        if (f.type !== 'all') pills.push(`Type: ${KG.Core.TYPE_LABELS[f.type] || f.type}`);
        if (f.folderId !== 'all') {
            const fld = (state.dataset.folders || []).find(x => x.id === f.folderId);
            if (fld) pills.push(`Dossier: ${fld.name}`);
        }
        if (f.clusterId !== 'all') {
            const cl = (state.dataset.clusters || []).find(x => x.id === f.clusterId);
            pills.push(`Groupe: ${cl ? cl.name : f.clusterId}`);
        }
        if (f.tag !== 'all') pills.push(`#${f.tag}`);
        if (f.origin !== 'all') pills.push(`Relation: ${f.origin}`);
        if (f.minDegree > 0) pills.push(`≥ ${f.minDegree} liens`);
        if (state.timelineMaxDate) pills.push(`Jusqu'au ${state.timelineMaxDate}`);

        strip.innerHTML = `
            ${pills.map(p => `<span class="kg-tag-chip" style="background:var(--kg-accent-soft);color:#e0e7ff;">${esc(p)}</span>`).join('')}
            <button type="button" class="kg-btn is-sm" id="kgResetFiltersInlineBtn">↺ Réinitialiser les filtres</button>
        `;
        const btn = document.getElementById('kgResetFiltersInlineBtn');
        if (btn) btn.onclick = resetAllFilters;
    }

    function renderLeftUpperExplorer() {
        const el = document.getElementById('kgLeftUpper');
        if (!el || !state.dataset) return;

        const allActive = state.dataset.nodes.filter(n => !n.archived);
        const favCount = allActive.filter(n => n.favorite).length;
        const archCount = state.dataset.nodes.filter(n => n.archived).length;
        const recCount = (KG.Core.loadPersisted().recentNodeIds || []).filter(id => state.dataset.nodes.some(n => n.id === id)).length;

        const navItems = [
            { id: 'home', label: 'Accueil', count: state.dataset.clusters.length + ' gr.', ico: IC.home },
            { id: 'all', label: 'Toutes les connaissances', count: allActive.length, ico: IC.graph },
            { id: 'global', label: 'Graphique global', count: allActive.length, ico: IC.graph },
            { id: 'favorites', label: 'Favoris', count: favCount, ico: IC.star },
            { id: 'recent', label: 'Récemment consultés', count: recCount, ico: IC.clock },
            { id: 'archived', label: 'Éléments archivés', count: archCount, ico: IC.archive }
        ];

        // Comptage des nœuds par dossier
        const folderCounts = {};
        allActive.forEach((n) => {
            folderCounts[n.folder_id] = (folderCounts[n.folder_id] || 0) + 1;
        });

        const folders = state.dataset.folders || [];
        function renderFolderTree(parentId, depth) {
            const children = folders.filter(f => (f.parentId || null) === (parentId || null));
            if (!children.length) return '';
            return children.map((fld) => {
                const hasSub = folders.some(x => x.parentId === fld.id);
                const isSelected = state.filters.folderId === fld.id;
                const cnt = folderCounts[fld.id] || 0;
                return `
                    <div class="kg-folder-row ${isSelected ? 'is-active' : ''}"
                         style="padding-left:${6 + depth * 13}px;"
                         draggable="true"
                         data-fld-id="${esc(fld.id)}">
                        <span class="kg-folder-chev ${!fld.collapsed ? 'is-open' : ''}" data-fld-toggle="${esc(fld.id)}">${hasSub ? '▶' : '•'}</span>
                        <span class="kg-folder-dot" style="background:${esc(fld.color || '#818cf8')};"></span>
                        <span class="kg-folder-name">${esc(fld.name)}</span>
                        <span class="kg-count-pill">${cnt}</span>
                        <span class="kg-folder-acts">
                            <button type="button" class="kg-mini-btn" data-fld-sub="${esc(fld.id)}" title="Créer un sous-dossier">+</button>
                            <button type="button" class="kg-mini-btn" data-fld-edit="${esc(fld.id)}" title="Renommer / Couleur">✎</button>
                            <button type="button" class="kg-mini-btn" data-fld-del="${esc(fld.id)}" title="Supprimer">×</button>
                        </span>
                    </div>
                    ${!fld.collapsed ? renderFolderTree(fld.id, depth + 1) : ''}
                `;
            }).join('');
        }

        el.innerHTML = `
            <div class="kg-sec-title"><span>Navigation</span></div>
            ${navItems.map(it => `
                <div class="kg-nav-row ${state.navSection === it.id && state.filters.folderId === 'all' ? 'is-active' : ''}" data-nav-sec="${it.id}">
                    <span class="kg-nav-row-left">${it.ico}<span class="kg-nav-row-label">${esc(it.label)}</span></span>
                    <span class="kg-count-pill">${it.count}</span>
                </div>
            `).join('')}

            <div class="kg-sec-title" style="margin-top:10px;">
                <span>Dossiers &amp; Espaces</span>
                <button type="button" class="kg-mini-btn" id="kgAddRootFolderInline" title="Nouveau dossier racine">＋</button>
            </div>
            <div id="kgFolderTreeRoot">
                ${renderFolderTree(null, 0)}
            </div>
        `;

        // Événements Navigation
        el.querySelectorAll('[data-nav-sec]').forEach((row) => {
            row.onclick = () => {
                const sec = row.getAttribute('data-nav-sec');
                state.navSection = sec;
                state.filters.folderId = 'all';
                if (sec === 'home') {
                    state.selectedNodeId = null;
                    state.selectedEdgeId = null;
                    state.rightTab = 'overview';
                    state.rightCollapsed = false;
                }
                applyFiltersAndRefresh(sec !== 'global');
                if (sec === 'global' && renderer) renderer.fitToView(true);
            };
        });

        const addRootBtn = document.getElementById('kgAddRootFolderInline');
        if (addRootBtn) addRootBtn.onclick = () => openFolderModal(null, null);

        // Événements Dossiers (clic, pliage, sous-dossier, édition, suppression, drag-and-drop)
        el.querySelectorAll('.kg-folder-row').forEach((row) => {
            const fid = row.getAttribute('data-fld-id');
            row.onclick = (e) => {
                if (e.target.closest('[data-fld-toggle]') || e.target.closest('.kg-folder-acts')) return;
                state.filters.folderId = (state.filters.folderId === fid) ? 'all' : fid;
                applyFiltersAndRefresh(false);
            };

            row.ondragstart = (e) => {
                state.dragPayload = { kind: 'folder', id: fid };
                if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
            };
            row.ondragover = (e) => {
                if (!state.dragPayload) return;
                if (state.dragPayload.kind === 'folder' && state.dragPayload.id === fid) return;
                e.preventDefault();
                row.classList.add('is-drop-target');
            };
            row.ondragleave = () => row.classList.remove('is-drop-target');
            row.ondrop = (e) => {
                e.preventDefault();
                row.classList.remove('is-drop-target');
                if (!state.dragPayload) return;
                if (state.dragPayload.kind === 'folder' && state.dragPayload.id !== fid) {
                    KG.Core.updateFolder(state.dragPayload.id, { parentId: fid });
                    reloadLiveGraph(true);
                } else if (state.dragPayload.kind === 'node') {
                    KG.Core.updateNodeOverride(state.dragPayload.id, { folder_id: fid });
                    reloadLiveGraph(true);
                }
                state.dragPayload = null;
            };
        });

        el.querySelectorAll('[data-fld-toggle]').forEach((btn) => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const fid = btn.getAttribute('data-fld-toggle');
                const fld = (state.dataset.folders || []).find(x => x.id === fid);
                if (fld) {
                    KG.Core.updateFolder(fid, { collapsed: !fld.collapsed });
                    state.dataset.folders = KG.Core.loadPersisted().folders;
                    renderLeftUpperExplorer();
                }
            };
        });

        el.querySelectorAll('[data-fld-sub]').forEach((btn) => {
            btn.onclick = (e) => {
                e.stopPropagation();
                openFolderModal(null, btn.getAttribute('data-fld-sub'));
            };
        });

        el.querySelectorAll('[data-fld-edit]').forEach((btn) => {
            btn.onclick = (e) => {
                e.stopPropagation();
                openFolderModal(btn.getAttribute('data-fld-edit'), null);
            };
        });

        el.querySelectorAll('[data-fld-del]').forEach((btn) => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const fid = btn.getAttribute('data-fld-del');
                KG.Core.deleteFolder(fid);
                if (state.filters.folderId === fid) state.filters.folderId = 'all';
                reloadLiveGraph(true);
            };
        });
    }

    function renderLeftRecentList() {
        const listEl = document.getElementById('kgRecentList');
        if (!listEl || !state.dataset) return;
        const recIds = KG.Core.loadPersisted().recentNodeIds || [];
        const byId = new Map(state.dataset.nodes.map(n => [n.id, n]));
        let items = recIds.map(id => byId.get(id)).filter(Boolean);
        if (items.length < 14) {
            const extra = state.dataset.nodes
                .filter(n => !n.archived && !recIds.includes(n.id))
                .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))
                .slice(0, 18 - items.length);
            items = items.concat(extra);
        }

        listEl.innerHTML = items.map((nd) => `
            <div class="kg-recent-item ${state.selectedNodeId === nd.id ? 'is-active' : ''}"
                 draggable="true"
                 data-rec-id="${esc(nd.id)}"
                 title="${esc(nd.title)} — Glisser vers un dossier ou double-cliquer pour ouvrir">
                <span class="kg-sr-dot" style="background:${esc(nd.clusterColor || nd.color)};"></span>
                <span class="kg-nav-row-label">${esc(nd.title)}</span>
            </div>
        `).join('');

        listEl.querySelectorAll('[data-rec-id]').forEach((row) => {
            const nid = row.getAttribute('data-rec-id');
            row.onclick = () => selectNodeWithHistory(nid, true);
            row.ondblclick = () => {
                const nd = byId.get(nid);
                if (nd) KG.Core.openNodeInOriginModule(nd);
            };
            row.ondragstart = (e) => {
                state.dragPayload = { kind: 'node', id: nid };
                if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
            };
        });
    }

    // ==========================================================================
    // MINI-CALENDRIER CONTEXTUEL DROITE (STYLE CAPTURE "May 2025 < TODAY >")
    // ==========================================================================
    function renderMiniCalendar() {
        const card = document.getElementById('kgMiniCalCard');
        if (!card || !state.dataset) return;

        const y = state.calYear;
        const m = state.calMonth;
        const todayIso = new Date().toISOString().slice(0, 10);
        const first = new Date(y, m, 1);
        const startOffset = (first.getDay() + 6) % 7; // Lun = 0
        const daysInCur = new Date(y, m + 1, 0).getDate();
        const daysInPrev = new Date(y, m, 0).getDate();

        // Jours ayant des connaissances créées ou créneaux
        const activeDates = new Set();
        state.dataset.nodes.forEach((n) => {
            const d = String(n.created_at || '').slice(0, 10);
            if (d) activeDates.add(d);
        });

        const cells = [];
        for (let i = startOffset - 1; i >= 0; i--) {
            const d = daysInPrev - i;
            const pm = m === 0 ? 11 : m - 1;
            const py = m === 0 ? y - 1 : y;
            const iso = `${py}-${String(pm + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            cells.push({ d, iso, other: true });
        }
        for (let d = 1; d <= daysInCur; d++) {
            const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            cells.push({ d, iso, other: false });
        }
        while (cells.length % 7 !== 0) {
            const d = cells.length - (startOffset + daysInCur) + 1;
            const nm = m === 11 ? 0 : m + 1;
            const ny = m === 11 ? y + 1 : y;
            const iso = `${ny}-${String(nm + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            cells.push({ d, iso, other: true });
        }

        let gridHtml = `<div class="kg-cal-dow">W</div>` +
            ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'].map(d => `<div class="kg-cal-dow">${d}</div>`).join('');

        for (let r = 0; r < cells.length; r += 7) {
            const wkDate = new Date(cells[r].iso + 'T12:00:00');
            gridHtml += `<div class="kg-cal-wk">${isoWeekNumber(wkDate)}</div>`;
            for (let c = 0; c < 7; c++) {
                const cell = cells[r + c];
                const isToday = cell.iso === todayIso;
                const isSel = state.filters.dateFrom === cell.iso && state.filters.dateTo === cell.iso;
                const hasDot = activeDates.has(cell.iso);
                gridHtml += `
                    <div class="kg-cal-day ${cell.other ? 'is-other' : ''} ${isToday ? 'is-today' : ''} ${isSel ? 'is-selected' : ''}"
                         data-cal-iso="${cell.iso}" title="Filtrer les connaissances du ${cell.iso}">
                        <span>${cell.d}</span>
                        ${hasDot ? '<span class="kg-cal-dot"></span>' : ''}
                    </div>
                `;
            }
        }

        // Événements importants de l'agenda
        const app = (typeof global.getAppData === 'function' && global.getAppData()) || {};
        const events = (Array.isArray(app.schedule) ? app.schedule : []).slice(0, 3);

        card.innerHTML = `
            <div class="kg-cal-head">
                <div class="kg-cal-title">${MONTHS_FR[m].slice(0, 4)} <span>${y}</span></div>
                <div class="kg-cal-nav">
                    <button type="button" class="kg-cal-btn" id="kgCalPrev">‹</button>
                    <button type="button" class="kg-cal-btn" id="kgCalToday">AUJ.</button>
                    <button type="button" class="kg-cal-btn" id="kgCalNext">›</button>
                    <button type="button" class="kg-cal-btn" id="kgJumpAgendaBtn" title="Ouvrir l'Agenda My Reality" style="color:#818cf8;">↗ Agenda</button>
                </div>
            </div>
            <div class="kg-cal-grid">${gridHtml}</div>
            ${events.length ? `
                <div class="kg-cal-events-strip">
                    ${events.map(ev => `
                        <div class="kg-cal-ev-row" data-jump-agenda="1" title="Ouvrir dans l'Agenda">
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">• ${esc(ev.title)}</span>
                            <span style="font-size:10px;color:var(--kg-text-dim);flex-shrink:0;">${esc((ev.time || '').split('-')[0].trim())}</span>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        `;

        document.getElementById('kgCalPrev').onclick = () => {
            state.calMonth--;
            if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
            renderMiniCalendar();
        };
        document.getElementById('kgCalNext').onclick = () => {
            state.calMonth++;
            if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
            renderMiniCalendar();
        };
        document.getElementById('kgCalToday').onclick = () => {
            const now = new Date();
            state.calYear = now.getFullYear();
            state.calMonth = now.getMonth();
            state.filters.dateFrom = '';
            state.filters.dateTo = '';
            applyFiltersAndRefresh(true);
        };
        const jumpAgenda = () => {
            if (typeof global.closeKnowledgeGraphDrawer === 'function') global.closeKnowledgeGraphDrawer();
            if (typeof global.switchTab === 'function') global.switchTab('tab-agenda', true);
        };
        document.getElementById('kgJumpAgendaBtn').onclick = jumpAgenda;
        card.querySelectorAll('[data-jump-agenda]').forEach(el => { el.onclick = jumpAgenda; });
        card.querySelectorAll('[data-cal-iso]').forEach((el) => {
            el.onclick = () => {
                const iso = el.getAttribute('data-cal-iso');
                if (state.filters.dateFrom === iso && state.filters.dateTo === iso) {
                    state.filters.dateFrom = '';
                    state.filters.dateTo = '';
                } else {
                    state.filters.dateFrom = iso;
                    state.filters.dateTo = iso;
                }
                applyFiltersAndRefresh(false);
            };
        });
    }

    // ==========================================================================
    // PANNEAU CONTEXTUEL DROIT (VUE GLOBALE / NŒUD SÉLECTIONNÉ / CONNEXION)
    // ==========================================================================
    function renderRightPanel() {
        const tabsEl = document.getElementById('kgRightTabs');
        const bodyEl = document.getElementById('kgRightBody');
        if (!tabsEl || !bodyEl || !state.dataset) return;

        // CAS 1 : UN NŒUD EST SÉLECTIONNÉ
        if (state.selectedNodeId) {
            const node = state.dataset.nodes.find(n => n.id === state.selectedNodeId);
            if (!node) {
                state.selectedNodeId = null;
                renderRightPanel();
                return;
            }
            tabsEl.innerHTML = `
                <button type="button" class="kg-rtab-btn is-active">Détails du nœud</button>
                <button type="button" class="kg-rtab-btn" id="kgClearSelBtn">✕ Désélectionner</button>
            `;
            document.getElementById('kgClearSelBtn').onclick = () => selectNodeWithHistory(null, false, false);

            const incEdges = state.dataset.edges.filter(e => e.source_node_id === node.id || e.target_node_id === node.id);
            const byId = new Map(state.dataset.nodes.map(n => [n.id, n]));
            const folders = state.dataset.folders || [];
            const m = node._metrics || { degree: incEdges.length, degreeCentrality: 0, betweenness: 0, closeness: 0 };

            bodyEl.innerHTML = `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px;">
                    <span class="kg-tag-chip" style="border-color:${esc(node.color)};color:var(--kg-text);font-weight:700;">
                        <span class="kg-sr-dot" style="background:${esc(node.clusterColor || node.color)};"></span>
                        ${esc(KG.Core.TYPE_LABELS[node.type] || node.type)}
                    </span>
                    <div style="display:flex;gap:4px;">
                        <button type="button" class="kg-btn is-sm" id="kgNodeFavBtn" title="Favori">${node.favorite ? '★ Favori' : '☆ Favori'}</button>
                        <button type="button" class="kg-btn is-sm is-danger" id="kgNodeDelBtn" title="${node.isCustom ? 'Supprimer' : 'Archiver'}">${node.isCustom ? 'Supprimer' : (node.archived ? 'Restaurer' : 'Archiver')}</button>
                    </div>
                </div>

                <div class="kg-field">
                    <label class="kg-field-lbl">Nom</label>
                    <input type="text" class="kg-input" id="kgNodeTitleInp" value="${esc(node.title)}">
                </div>

                <div class="kg-field">
                    <label class="kg-field-lbl">Description / Contenu</label>
                    <textarea class="kg-textarea" id="kgNodeDescInp">${esc(node.description)}</textarea>
                </div>

                <div style="display:flex;gap:6px;margin-bottom:10px;">
                    <button type="button" class="kg-btn is-primary" style="flex:1;" id="kgOpenOriginBtn">↗ Ouvrir dans son module</button>
                    <button type="button" class="kg-btn" id="kgSaveNodeEditsBtn">Enregistrer</button>
                </div>

                <div class="kg-field">
                    <label class="kg-field-lbl">Dossier d'origine</label>
                    <select class="kg-select" id="kgNodeFolderSel">
                        ${folders.map(f => `<option value="${esc(f.id)}" ${f.id === node.folder_id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}
                    </select>
                </div>

                <div class="kg-field">
                    <label class="kg-field-lbl">Tags (cliquer pour filtrer)</label>
                    <div class="kg-tag-list">
                        ${(node.tags || []).map(t => `<span class="kg-tag-chip" data-filter-tag="${esc(t)}">#${esc(t)} <b data-rem-tag="${esc(t)}" style="margin-left:3px;">×</b></span>`).join('')}
                    </div>
                    <div style="display:flex;gap:4px;margin-top:5px;">
                        <input type="text" class="kg-input" id="kgNewTagInp" placeholder="Ajouter un tag…" style="height:24px;">
                        <button type="button" class="kg-btn is-sm" id="kgAddTagBtn">+</button>
                    </div>
                </div>

                <div class="kg-stat-grid" style="margin-top:10px;">
                    <div class="kg-stat-box"><div class="kg-stat-val">${incEdges.length}</div><div class="kg-stat-lbl">Connexions</div></div>
                    <div class="kg-stat-box"><div class="kg-stat-val">${m.betweenness}</div><div class="kg-stat-lbl">Intermédiarité</div></div>
                </div>

                <div style="font-size:10.5px;color:var(--kg-text-muted);margin-bottom:10px;line-height:1.5;">
                    <div>Catégorie : <strong style="color:var(--kg-text);">${esc(node.category)}</strong></div>
                    <div>Créé le : ${fmtDateShort(node.created_at)} · Modifié : ${fmtDateShort(node.updated_at)}</div>
                </div>

                <div class="kg-sec-title" style="padding:4px 0;">
                    <span>Relations associées (${incEdges.length})</span>
                    <button type="button" class="kg-btn is-sm" id="kgAddRelFromNodeBtn">+ Relier</button>
                </div>
                <div>
                    ${incEdges.length === 0 ? `<div style="color:var(--kg-text-dim);font-size:11px;padding:6px 0;">Aucune connexion directe.</div>` : incEdges.map((e) => {
                        const otherId = e.source_node_id === node.id ? e.target_node_id : e.source_node_id;
                        const other = byId.get(otherId);
                        if (!other) return '';
                        const badge = e.origin === 'ai_semantic' ? `IA ${Math.round((e.confidence || 0.75) * 100)}%` : (e.origin === 'explicit' ? 'Explicite' : 'Auto');
                        return `
                            <div class="kg-rel-row" data-hop-id="${esc(other.id)}" title="Cliquer pour naviguer vers ce nœud">
                                <div style="min-width:0;flex:1;">
                                    <div style="font-size:10px;color:#a5b4fc;">${esc(e.relationship_type)} · <span style="opacity:0.75;">${badge}</span></div>
                                    <div style="font-size:11.5px;font-weight:600;color:var(--kg-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(other.title)}</div>
                                </div>
                                <button type="button" class="kg-mini-btn" data-insp-edge="${esc(e.id)}" title="Inspecter cette connexion">⋯</button>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;

            document.getElementById('kgNodeFavBtn').onclick = () => {
                KG.Core.updateNodeOverride(node.id, { favorite: !node.favorite });
                reloadLiveGraph(true);
            };
            document.getElementById('kgNodeDelBtn').onclick = () => {
                if (!node.isCustom && node.archived) {
                    KG.Core.updateNodeOverride(node.id, { archived: false });
                } else {
                    KG.Core.deleteCustomOrArchiveNode(node.id);
                    state.selectedNodeId = null;
                }
                reloadLiveGraph(true);
            };
            document.getElementById('kgSaveNodeEditsBtn').onclick = () => {
                const t = document.getElementById('kgNodeTitleInp').value.trim();
                const d = document.getElementById('kgNodeDescInp').value.trim();
                if (t) {
                    KG.Core.updateNodeOverride(node.id, { title: t, description: d });
                    reloadLiveGraph(true);
                }
            };
            document.getElementById('kgOpenOriginBtn').onclick = () => KG.Core.openNodeInOriginModule(node);
            document.getElementById('kgNodeFolderSel').onchange = (ev) => {
                KG.Core.updateNodeOverride(node.id, { folder_id: ev.target.value });
                reloadLiveGraph(true);
            };
            document.getElementById('kgAddTagBtn').onclick = () => {
                const v = document.getElementById('kgNewTagInp').value.trim().replace(/^#/, '');
                if (!v) return;
                const next = Array.from(new Set([...(node.tags || []), v]));
                KG.Core.updateNodeOverride(node.id, { tags: next });
                reloadLiveGraph(true);
            };
            bodyEl.querySelectorAll('[data-filter-tag]').forEach((chip) => {
                chip.onclick = (e) => {
                    if (e.target.hasAttribute('data-rem-tag')) {
                        const rem = e.target.getAttribute('data-rem-tag');
                        KG.Core.updateNodeOverride(node.id, { tags: (node.tags || []).filter(x => x !== rem) });
                        reloadLiveGraph(true);
                        return;
                    }
                    state.filters.tag = chip.getAttribute('data-filter-tag');
                    applyFiltersAndRefresh(false);
                };
            });
            bodyEl.querySelectorAll('[data-hop-id]').forEach((row) => {
                row.onclick = (e) => {
                    if (e.target.closest('[data-insp-edge]')) return;
                    selectNodeWithHistory(row.getAttribute('data-hop-id'), true);
                };
            });
            bodyEl.querySelectorAll('[data-insp-edge]').forEach((btn) => {
                btn.onclick = (e) => {
                    e.stopPropagation();
                    state.selectedEdgeId = btn.getAttribute('data-insp-edge');
                    state.selectedNodeId = null;
                    if (renderer) renderer.selectEdge(state.selectedEdgeId);
                    renderRightPanel();
                };
            });
            document.getElementById('kgAddRelFromNodeBtn').onclick = () => openNewRelationModalFrom(node);
            return;
        }

        // CAS 2 : UNE CONNEXION (RELATION) EST SÉLECTIONNÉE
        if (state.selectedEdgeId) {
            const edge = state.dataset.edges.find(e => e.id === state.selectedEdgeId);
            if (!edge) {
                state.selectedEdgeId = null;
                renderRightPanel();
                return;
            }
            const src = state.dataset.nodes.find(n => n.id === edge.source_node_id);
            const dst = state.dataset.nodes.find(n => n.id === edge.target_node_id);
            const isAi = edge.origin === 'ai_semantic';

            tabsEl.innerHTML = `
                <button type="button" class="kg-rtab-btn is-active">Détails de la connexion</button>
                <button type="button" class="kg-rtab-btn" id="kgClearEdgeBtn">✕ Fermer</button>
            `;
            document.getElementById('kgClearEdgeBtn').onclick = () => {
                state.selectedEdgeId = null;
                if (renderer) renderer.selectEdge(null);
                renderRightPanel();
            };

            bodyEl.innerHTML = `
                <div class="kg-field">
                    <label class="kg-field-lbl">Élément source</label>
                    <div class="kg-rel-row" id="kgEdgeJumpSrc"><strong>${esc(src ? src.title : edge.source_node_id)}</strong><span>→</span></div>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Élément destination</label>
                    <div class="kg-rel-row" id="kgEdgeJumpDst"><strong>${esc(dst ? dst.title : edge.target_node_id)}</strong><span>→</span></div>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Nature de la relation</label>
                    <input type="text" class="kg-input" id="kgEdgeRelInp" value="${esc(edge.relationship_type)}">
                </div>
                <div style="font-size:11px;color:var(--kg-text-muted);line-height:1.6;margin-bottom:12px;">
                    <div>Origine : <strong style="color:var(--kg-text);">${isAi ? 'IA Sémantique (Niveau 3)' : (edge.origin === 'explicit' ? 'Explicite utilisateur (Niveau 1)' : 'Structurelle application (Niveau 2)')}</strong></div>
                    ${isAi ? `<div>Niveau de confiance IA : <strong style="color:#c4b5fd;">${Math.round((edge.confidence || 0.75) * 100)} %</strong></div>` : ''}
                    ${edge.metadata && edge.metadata.reason ? `<div>Analyse : ${esc(edge.metadata.reason)}</div>` : ''}
                    <div>Date de création : ${fmtDateShort(edge.created_at)}</div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="kg-btn is-primary" id="kgSaveEdgeRelBtn">Valider / Modifier</button>
                    <button type="button" class="kg-btn is-danger" id="kgDeleteEdgeBtn">Supprimer la relation</button>
                </div>
            `;

            if (src) document.getElementById('kgEdgeJumpSrc').onclick = () => selectNodeWithHistory(src.id, true);
            if (dst) document.getElementById('kgEdgeJumpDst').onclick = () => selectNodeWithHistory(dst.id, true);
            document.getElementById('kgSaveEdgeRelBtn').onclick = () => {
                const val = document.getElementById('kgEdgeRelInp').value.trim() || 'lié à';
                if (!KG.Core.updateEdgeRelation(edge.id, val)) {
                    KG.Core.createExplicitEdge(edge.source_node_id, edge.target_node_id, val, 'explicit', 1.0);
                }
                reloadLiveGraph(true);
            };
            document.getElementById('kgDeleteEdgeBtn').onclick = () => {
                KG.Core.deleteEdgeById(edge.id, edge.metadata && edge.metadata.pairKey);
                state.selectedEdgeId = null;
                reloadLiveGraph(true);
            };
            return;
        }

        // CAS 3 : AUCUN ÉLÉMENT SÉLECTIONNÉ -> VUE GLOBALE / CLUSTERS / PROPRIÉTÉS & IA
        tabsEl.innerHTML = `
            <button type="button" class="kg-rtab-btn ${state.rightTab === 'overview' ? 'is-active' : ''}" data-rt="overview">Global</button>
            <button type="button" class="kg-rtab-btn ${state.rightTab === 'clusters' ? 'is-active' : ''}" data-rt="clusters">Clusters (${state.dataset.clusters.length})</button>
            <button type="button" class="kg-rtab-btn ${state.rightTab === 'tags_ai' ? 'is-active' : ''}" data-rt="tags_ai">IA &amp; Tags</button>
        `;
        tabsEl.querySelectorAll('[data-rt]').forEach((b) => {
            b.onclick = () => { state.rightTab = b.getAttribute('data-rt'); renderRightPanel(); };
        });

        if (state.rightTab === 'clusters') {
            bodyEl.innerHTML = `
                <div class="kg-sec-title" style="padding:0 0 6px;"><span>Groupes Louvain détectés</span></div>
                ${state.dataset.clusters.map(cl => `
                    <div class="kg-cluster-chip" data-cl-zoom="${esc(cl.id)}">
                        <div style="min-width:0;flex:1;">
                            <div style="display:flex;align-items:center;gap:6px;font-weight:700;color:var(--kg-text);">
                                <span class="kg-sr-dot" style="background:${esc(cl.color)};"></span>
                                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(cl.name)}</span>
                            </div>
                            <div style="font-size:10.5px;color:var(--kg-text-muted);margin-top:2px;">${esc(cl.description)}</div>
                        </div>
                        <button type="button" class="kg-mini-btn" data-cl-edit="${esc(cl.id)}" title="Personnaliser nom & couleur">✎</button>
                    </div>
                `).join('') || '<div style="color:var(--kg-text-dim);">Aucun cluster connecté.</div>'}
            `;
            bodyEl.querySelectorAll('[data-cl-zoom]').forEach((el) => {
                el.onclick = (e) => {
                    if (e.target.closest('[data-cl-edit]')) return;
                    const cl = state.dataset.clusters.find(x => x.id === el.getAttribute('data-cl-zoom'));
                    if (cl && renderer) renderer.focusOnCluster(cl.nodeIds);
                };
            });
            bodyEl.querySelectorAll('[data-cl-edit]').forEach((btn) => {
                btn.onclick = (e) => {
                    e.stopPropagation();
                    openClusterEditModal(btn.getAttribute('data-cl-edit'));
                };
            });
            return;
        }

        if (state.rightTab === 'tags_ai') {
            const sugs = state.dataset.aiSuggestions || [];
            const tagFreq = {};
            state.dataset.nodes.forEach(n => (n.tags || []).forEach(t => { tagFreq[t] = (tagFreq[t] || 0) + 1; }));
            const topTags = Object.entries(tagFreq).sort((a, b) => b[1] - a[1]).slice(0, 20);

            bodyEl.innerHTML = `
                <div class="kg-sec-title" style="padding:0 0 6px;">
                    <span>Suggestions Sémantiques IA (${sugs.length})</span>
                </div>
                ${sugs.slice(0, 8).map((s) => `
                    <div class="kg-ai-card">
                        <div class="kg-ai-pair">${esc(s.sourceTitle)} ↔ ${esc(s.targetTitle)}</div>
                        <div class="kg-ai-meta">${esc(s.relationship_type)} · <strong style="color:#c4b5fd;">${Math.round(s.confidence * 100)}%</strong><br>${esc(s.reason)}</div>
                        <div class="kg-ai-btns">
                            <button type="button" class="kg-btn is-sm is-primary" data-ai-acc="${esc(s.pairKey)}">✓ Accepter</button>
                            <button type="button" class="kg-btn is-sm" data-ai-edit="${esc(s.pairKey)}">✎ Corriger</button>
                            <button type="button" class="kg-btn is-sm is-danger" data-ai-rej="${esc(s.pairKey)}">✕ Refuser</button>
                        </div>
                    </div>
                `).join('') || '<div style="font-size:11px;color:var(--kg-text-dim);margin-bottom:10px;">Aucune nouvelle suggestion en attente.</div>'}

                <div class="kg-sec-title" style="margin-top:10px;padding:4px 0;"><span>Propriétés &amp; Tags actifs</span></div>
                ${topTags.map(([tg, cnt]) => `
                    <div class="kg-prop-row" data-tag-click="${esc(tg)}">
                        <span class="kg-prop-left"><span>#</span><span>${esc(tg)}</span></span>
                        <span class="kg-count-pill">${cnt}</span>
                    </div>
                `).join('')}
            `;

            bodyEl.querySelectorAll('[data-ai-acc]').forEach((b) => {
                b.onclick = () => {
                    const sug = sugs.find(x => x.pairKey === b.getAttribute('data-ai-acc'));
                    if (sug) { KG.Core.acceptAiSuggestion(sug); reloadLiveGraph(true); }
                };
            });
            bodyEl.querySelectorAll('[data-ai-rej]').forEach((b) => {
                b.onclick = () => {
                    KG.Core.rejectAiSuggestion(b.getAttribute('data-ai-rej'));
                    reloadLiveGraph(true);
                };
            });
            bodyEl.querySelectorAll('[data-ai-edit]').forEach((b) => {
                b.onclick = () => {
                    const sug = sugs.find(x => x.pairKey === b.getAttribute('data-ai-edit'));
                    if (!sug) return;
                    const src = state.dataset.nodes.find(n => n.id === sug.source_node_id);
                    const dst = state.dataset.nodes.find(n => n.id === sug.target_node_id);
                    if (src && dst) openCreateLinkModal(src, dst, sug.relationship_type);
                };
            });
            bodyEl.querySelectorAll('[data-tag-click]').forEach((r) => {
                r.onclick = () => {
                    const tg = r.getAttribute('data-tag-click');
                    state.filters.tag = state.filters.tag === tg ? 'all' : tg;
                    applyFiltersAndRefresh(false);
                };
            });
            return;
        }

        // Onglet Vue Globale par défaut (Stats + Répartition par type façon liste de propriétés Obsidian + Dernières créations + Top suggestions IA)
        const typeCounts = {};
        state.dataset.nodes.filter(n => !n.archived).forEach((n) => {
            typeCounts[n.type] = (typeCounts[n.type] || 0) + 1;
        });
        const sortedTypes = Object.entries(typeCounts).sort((a, b) => b[1] - a[1]);
        const latest = state.dataset.nodes
            .filter(n => !n.archived)
            .slice()
            .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
            .slice(0, 6);
        const topSugs = (state.dataset.aiSuggestions || []).slice(0, 3);

        bodyEl.innerHTML = `
            <div class="kg-stat-grid">
                <div class="kg-stat-box"><div class="kg-stat-val">${state.dataset.nodes.filter(n => !n.archived).length}</div><div class="kg-stat-lbl">Connaissances</div></div>
                <div class="kg-stat-box"><div class="kg-stat-val">${state.dataset.edges.length}</div><div class="kg-stat-lbl">Connexions</div></div>
                <div class="kg-stat-box"><div class="kg-stat-val">${state.dataset.clusters.length}</div><div class="kg-stat-lbl">Clusters Louvain</div></div>
                <div class="kg-stat-box"><div class="kg-stat-val">${(state.dataset.aiSuggestions || []).length}</div><div class="kg-stat-lbl">Suggestions IA</div></div>
            </div>

            <div class="kg-sec-title" style="padding:2px 0 4px;"><span>Types de connaissances</span></div>
            <div style="margin-bottom:10px;">
                ${sortedTypes.map(([tp, cnt]) => `
                    <div class="kg-prop-row ${state.filters.type === tp ? 'is-active' : ''}" data-type-filter="${esc(tp)}">
                        <span class="kg-prop-left">
                            <span class="kg-sr-dot" style="background:${esc((state.dataset.settings.typeColors || {})[tp] || '#fff')};"></span>
                            <span>${esc(KG.Core.TYPE_LABELS[tp] || tp)}</span>
                        </span>
                        <span class="kg-count-pill">${cnt}</span>
                    </div>
                `).join('')}
            </div>

            ${topSugs.length ? `
                <div class="kg-sec-title" style="padding:2px 0 5px;">
                    <span>Suggestions IA</span>
                    <button type="button" class="kg-mini-btn" id="kgSeeAllAiBtn" title="Voir tout">→</button>
                </div>
                ${topSugs.map(s => `
                    <div class="kg-ai-card">
                        <div class="kg-ai-pair">${esc(s.sourceTitle)} ↔ ${esc(s.targetTitle)}</div>
                        <div class="kg-ai-meta">${esc(s.relationship_type)} (${Math.round(s.confidence * 100)}%)</div>
                        <div class="kg-ai-btns">
                            <button type="button" class="kg-btn is-sm is-primary" data-qai-acc="${esc(s.pairKey)}">✓ Relier</button>
                            <button type="button" class="kg-btn is-sm" data-qai-rej="${esc(s.pairKey)}">Ignorer</button>
                        </div>
                    </div>
                `).join('')}
            ` : ''}

            <div class="kg-sec-title" style="padding:4px 0;"><span>Dernières connaissances</span></div>
            ${latest.map(n => `
                <div class="kg-prop-row" data-focus-node="${esc(n.id)}">
                    <span class="kg-prop-left">
                        <span class="kg-sr-dot" style="background:${esc(n.clusterColor || n.color)};"></span>
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(n.title)}</span>
                    </span>
                    <span class="kg-count-pill">${esc(String(n.created_at || '').slice(5, 10))}</span>
                </div>
            `).join('')}
        `;

        bodyEl.querySelectorAll('[data-type-filter]').forEach((r) => {
            r.onclick = () => {
                const tp = r.getAttribute('data-type-filter');
                state.filters.type = state.filters.type === tp ? 'all' : tp;
                applyFiltersAndRefresh(false);
            };
        });
        bodyEl.querySelectorAll('[data-focus-node]').forEach((r) => {
            r.onclick = () => selectNodeWithHistory(r.getAttribute('data-focus-node'), true);
        });
        const seeAllBtn = document.getElementById('kgSeeAllAiBtn');
        if (seeAllBtn) seeAllBtn.onclick = () => { state.rightTab = 'tags_ai'; renderRightPanel(); };
        bodyEl.querySelectorAll('[data-qai-acc]').forEach((b) => {
            b.onclick = () => {
                const sug = topSugs.find(x => x.pairKey === b.getAttribute('data-qai-acc'));
                if (sug) { KG.Core.acceptAiSuggestion(sug); reloadLiveGraph(true); }
            };
        });
        bodyEl.querySelectorAll('[data-qai-rej]').forEach((b) => {
            b.onclick = () => { KG.Core.rejectAiSuggestion(b.getAttribute('data-qai-rej')); reloadLiveGraph(true); };
        });
    }

    // ==========================================================================
    // TIMELINE TEMPORELLE & COMPARAISON DE PÉRIODES
    // ==========================================================================
    function renderTimelineBar() {
        const bar = document.getElementById('kgTimelineBar');
        if (!bar || !state.dataset) return;
        bar.classList.toggle('is-open', state.timelineOpen);
        if (!state.timelineOpen) return;

        const dates = state.dataset.nodes
            .map(n => String(n.created_at || '').slice(0, 10))
            .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d))
            .sort();
        const uniqueDates = Array.from(new Set(dates));
        const curIdx = state.timelineMaxDate
            ? Math.max(0, uniqueDates.findIndex(d => d >= state.timelineMaxDate))
            : Math.max(0, uniqueDates.length - 1);

        bar.innerHTML = `
            <strong style="font-size:11.5px;white-space:nowrap;">⏱ Évolution du réseau :</strong>
            <input type="range" id="kgTimelineRange" min="0" max="${Math.max(0, uniqueDates.length - 1)}" value="${curIdx}" style="flex:1;accent-color:var(--kg-accent);">
            <span style="font-size:11.5px;font-weight:700;min-width:92px;text-align:center;">${esc(state.timelineMaxDate || 'Aujourd’hui')}</span>
            <button type="button" class="kg-btn is-sm ${state.comparePeriodDays === 7 ? 'is-primary' : ''}" data-cmp-days="7">+7 jours</button>
            <button type="button" class="kg-btn is-sm ${state.comparePeriodDays === 30 ? 'is-primary' : ''}" data-cmp-days="30">+30 jours</button>
            <button type="button" class="kg-btn is-sm ${state.comparePeriodDays === 90 ? 'is-primary' : ''}" data-cmp-days="90">+3 mois</button>
            <button type="button" class="kg-btn is-sm" id="kgTimelineResetBtn">Tout</button>
        `;

        const rng = document.getElementById('kgTimelineRange');
        if (rng) {
            rng.oninput = () => {
                const idx = Number(rng.value);
                state.timelineMaxDate = idx >= uniqueDates.length - 1 ? '' : uniqueDates[idx];
                applyFiltersAndRefresh(true);
            };
        }
        bar.querySelectorAll('[data-cmp-days]').forEach((btn) => {
            btn.onclick = () => {
                const d = Number(btn.getAttribute('data-cmp-days'));
                state.comparePeriodDays = state.comparePeriodDays === d ? 0 : d;
                applyFiltersAndRefresh(true);
            };
        });
        document.getElementById('kgTimelineResetBtn').onclick = () => {
            state.timelineMaxDate = '';
            state.comparePeriodDays = 0;
            applyFiltersAndRefresh(true);
        };
    }

    // ==========================================================================
    // TIROIRS FLOTTANTS : AFFICHAGE / COULEURS & FILTRES AVANCÉS COMBINABLES
    // ==========================================================================
    function renderFloatingDrawer() {
        const dr = document.getElementById('kgFloatingDrawer');
        if (!dr || !state.dataset) return;
        if (!state.openDrawer) {
            dr.classList.remove('is-open');
            return;
        }
        dr.classList.add('is-open');
        const s = state.dataset.settings;

        if (state.openDrawer === 'display') {
            const mainTypes = ['note', 'project', 'idea', 'document', 'contact', 'task', 'concept', 'decision'];
            dr.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <strong style="font-size:12.5px;">Affichage &amp; Couleurs</strong>
                    <button type="button" class="kg-mini-btn" id="kgCloseFloatBtn">✕</button>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Coloration des nœuds</label>
                    <select class="kg-select" id="kgColorBySel">
                        <option value="cluster" ${s.colorBy === 'cluster' ? 'selected' : ''}>Par Cluster intelligent (Louvain)</option>
                        <option value="type" ${s.colorBy === 'type' ? 'selected' : ''}>Par Type de connaissance</option>
                    </select>
                </div>
                <div class="kg-slider-row"><span>Taille des nœuds</span><input type="range" id="kgNodeSzRng" min="0.5" max="2.2" step="0.1" value="${s.nodeSizeScale}"></div>
                <div class="kg-slider-row"><span>Épaisseur des liens</span><input type="range" id="kgEdgeWdhRng" min="0.4" max="2.5" step="0.1" value="${s.edgeWidthScale}"></div>
                <div class="kg-slider-row"><span>Espacement physique</span><input type="range" id="kgRepRng" min="0.5" max="2.2" step="0.1" value="${s.repulsionScale}"></div>
                <div class="kg-slider-row"><span>Densité étiquettes</span><input type="range" id="kgLblRng" min="0" max="1" step="0.05" value="${s.labelDensity}"></div>
                <label style="display:flex;align-items:center;gap:7px;font-size:11.5px;margin:8px 0;cursor:pointer;">
                    <input type="checkbox" id="kgShowAiEdgesChk" ${s.showAiSuggestedEdgesOnGraph ? 'checked' : ''}>
                    <span>Prévisualiser les connexions IA en pointillés</span>
                </label>
                <div class="kg-sec-title" style="padding:6px 0 4px;"><span>Couleurs personnalisées par type</span></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
                    ${mainTypes.map(tp => `
                        <label style="display:flex;align-items:center;gap:6px;font-size:11px;cursor:pointer;">
                            <input type="color" data-tp-col="${tp}" value="${esc((s.typeColors && s.typeColors[tp]) || '#ffffff')}" style="width:20px;height:20px;border:none;background:none;padding:0;cursor:pointer;">
                            <span>${esc(KG.Core.TYPE_LABELS[tp])}</span>
                        </label>
                    `).join('')}
                </div>
            `;

            document.getElementById('kgCloseFloatBtn').onclick = () => { state.openDrawer = null; dr.classList.remove('is-open'); };
            document.getElementById('kgColorBySel').onchange = (e) => {
                KG.Core.updateSettings({ colorBy: e.target.value });
                reloadLiveGraph(true);
            };
            document.getElementById('kgNodeSzRng').oninput = (e) => {
                const v = Number(e.target.value);
                KG.Core.updateSettings({ nodeSizeScale: v });
                state.dataset.settings.nodeSizeScale = v;
                if (renderer) renderer.setOptions({ nodeSizeScale: v });
            };
            document.getElementById('kgEdgeWdhRng').oninput = (e) => {
                const v = Number(e.target.value);
                KG.Core.updateSettings({ edgeWidthScale: v });
                state.dataset.settings.edgeWidthScale = v;
                if (renderer) renderer.setOptions({ edgeWidthScale: v });
            };
            document.getElementById('kgRepRng').oninput = (e) => {
                const v = Number(e.target.value);
                KG.Core.updateSettings({ repulsionScale: v });
                state.dataset.settings.repulsionScale = v;
                if (renderer) renderer.setOptions({ repulsionScale: v });
            };
            document.getElementById('kgLblRng').oninput = (e) => {
                const v = Number(e.target.value);
                KG.Core.updateSettings({ labelDensity: v });
                state.dataset.settings.labelDensity = v;
                if (renderer) renderer.setOptions({ labelDensity: v });
            };
            document.getElementById('kgShowAiEdgesChk').onchange = (e) => {
                KG.Core.updateSettings({ showAiSuggestedEdgesOnGraph: e.target.checked });
                reloadLiveGraph(true);
            };
            dr.querySelectorAll('[data-tp-col]').forEach((inp) => {
                inp.onchange = () => {
                    const tp = inp.getAttribute('data-tp-col');
                    KG.Core.updateSettings({ colorBy: 'type', typeColors: { [tp]: inp.value } });
                    reloadLiveGraph(true);
                };
            });
            return;
        }

        if (state.openDrawer === 'filters') {
            const f = state.filters;
            const types = Object.keys(KG.Core.TYPE_LABELS);
            dr.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <strong style="font-size:12.5px;">Filtres avancés combinables</strong>
                    <button type="button" class="kg-mini-btn" id="kgCloseFloatBtn">✕</button>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Type de connaissance</label>
                    <select class="kg-select" id="kgFltType">
                        <option value="all">Tous les types</option>
                        ${types.map(tp => `<option value="${tp}" ${f.type === tp ? 'selected' : ''}>${esc(KG.Core.TYPE_LABELS[tp])}</option>`).join('')}
                    </select>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Cluster / Groupe</label>
                    <select class="kg-select" id="kgFltCluster">
                        <option value="all">Tous les groupes</option>
                        ${(state.dataset.clusters || []).map(cl => `<option value="${esc(cl.id)}" ${f.clusterId === cl.id ? 'selected' : ''}>${esc(cl.name)} (${cl.nodeCount})</option>`).join('')}
                    </select>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Origine des relations</label>
                    <select class="kg-select" id="kgFltOrigin">
                        <option value="all" ${f.origin === 'all' ? 'selected' : ''}>Toutes (Manuelles + Structurelles + IA)</option>
                        <option value="explicit" ${f.origin === 'explicit' ? 'selected' : ''}>Manuelles / Explicites uniquement</option>
                        <option value="structural" ${f.origin === 'structural' ? 'selected' : ''}>Structurelles uniquement</option>
                        <option value="ai_semantic" ${f.origin === 'ai_semantic' ? 'selected' : ''}>Détectées par l'IA uniquement</option>
                    </select>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Voisinage du nœud sélectionné</label>
                    <select class="kg-select" id="kgFltDepth">
                        <option value="all" ${f.neighborDepth === 'all' ? 'selected' : ''}>Graphe complet</option>
                        <option value="direct" ${f.neighborDepth === 'direct' ? 'selected' : ''}>Relations directes (1 saut)</option>
                        <option value="indirect" ${f.neighborDepth === 'indirect' ? 'selected' : ''}>Relations indirectes (2 sauts)</option>
                    </select>
                </div>
                <div class="kg-slider-row">
                    <span>Connexions min : <strong id="kgMinDegLbl">${f.minDegree}</strong></span>
                    <input type="range" id="kgFltMinDeg" min="0" max="10" step="1" value="${f.minDegree}">
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;" class="kg-field">
                    <div><label class="kg-field-lbl">Créé depuis</label><input type="date" class="kg-input" id="kgFltFrom" value="${esc(f.dateFrom)}"></div>
                    <div><label class="kg-field-lbl">Jusqu'au</label><input type="date" class="kg-input" id="kgFltTo" value="${esc(f.dateTo)}"></div>
                </div>
                <label style="display:flex;align-items:center;gap:7px;font-size:11.5px;margin-bottom:10px;cursor:pointer;">
                    <input type="checkbox" id="kgFltFavOnly" ${f.favoritesOnly ? 'checked' : ''}>
                    <span>Afficher uniquement les favoris ★</span>
                </label>
                <button type="button" class="kg-btn" style="width:100%;" id="kgFltResetAllBtn">↺ Réinitialiser les filtres</button>
            `;

            document.getElementById('kgCloseFloatBtn').onclick = () => { state.openDrawer = null; dr.classList.remove('is-open'); };
            document.getElementById('kgFltType').onchange = (e) => { state.filters.type = e.target.value; applyFiltersAndRefresh(false); };
            document.getElementById('kgFltCluster').onchange = (e) => { state.filters.clusterId = e.target.value; applyFiltersAndRefresh(false); };
            document.getElementById('kgFltOrigin').onchange = (e) => { state.filters.origin = e.target.value; applyFiltersAndRefresh(false); };
            document.getElementById('kgFltDepth').onchange = (e) => { state.filters.neighborDepth = e.target.value; applyFiltersAndRefresh(false); };
            document.getElementById('kgFltMinDeg').oninput = (e) => {
                state.filters.minDegree = Number(e.target.value);
                document.getElementById('kgMinDegLbl').textContent = e.target.value;
                applyFiltersAndRefresh(true);
            };
            document.getElementById('kgFltFrom').onchange = (e) => { state.filters.dateFrom = e.target.value; applyFiltersAndRefresh(false); };
            document.getElementById('kgFltTo').onchange = (e) => { state.filters.dateTo = e.target.value; applyFiltersAndRefresh(false); };
            document.getElementById('kgFltFavOnly').onchange = (e) => { state.filters.favoritesOnly = e.target.checked; applyFiltersAndRefresh(false); };
            document.getElementById('kgFltResetAllBtn').onclick = resetAllFilters;
        }
    }

    // ==========================================================================
    // MODALES : CRÉATION DE CONNAISSANCES, RELATIONS, DOSSIERS, ANALYSE & CONFIDENTIALITÉ
    // ==========================================================================
    function openModalHtml(html, wide = false) {
        const back = document.getElementById('kgModalBackdrop');
        const card = document.getElementById('kgModalCard');
        if (!back || !card) return;
        card.className = 'kg-modal-card' + (wide ? ' is-wide' : '');
        card.innerHTML = html;
        back.classList.add('is-open');
    }

    function closeModal() {
        const back = document.getElementById('kgModalBackdrop');
        if (back) back.classList.remove('is-open');
    }

    function openCreateKnowledgeModal(defaultType) {
        if (!state.dataset) return;
        const types = Object.keys(KG.Core.TYPE_LABELS);
        const folders = state.dataset.folders || [];
        const nodes = state.dataset.nodes.filter(n => !n.archived);

        openModalHtml(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="margin:0;font-size:15px;">+ Nouvelle connaissance</h3>
                <button type="button" class="kg-mini-btn" id="kgModalCloseX">✕</button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="kg-field">
                    <label class="kg-field-lbl">Type</label>
                    <select class="kg-select" id="kgNewTypeSel">
                        ${types.map(tp => `<option value="${tp}" ${tp === (defaultType || 'note') ? 'selected' : ''}>${esc(KG.Core.TYPE_LABELS[tp])}</option>`).join('')}
                    </select>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Dossier</label>
                    <select class="kg-select" id="kgNewFolderSel">
                        ${folders.map(f => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Titre</label>
                <input type="text" class="kg-input" id="kgNewTitleInp" placeholder="Ex : Architecture SaaS, Idée offre B2B, Synthèse réunion…">
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Description / Contenu</label>
                <textarea class="kg-textarea" id="kgNewDescInp" placeholder="Détails, notes, enseignements… (synchronisé avec Notes / To-Do / Idées si applicable)"></textarea>
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Tags (séparés par des virgules)</label>
                <input type="text" class="kg-input" id="kgNewTagsInp" placeholder="strategie, ia, finance">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="kg-field">
                    <label class="kg-field-lbl">Relier immédiatement à (facultatif)</label>
                    <select class="kg-select" id="kgNewLinkTargetSel">
                        <option value="">— Aucun lien initial —</option>
                        ${nodes.map(n => `<option value="${esc(n.id)}" ${state.selectedNodeId === n.id ? 'selected' : ''}>${esc(n.title.slice(0, 48))}</option>`).join('')}
                    </select>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Nature de la relation</label>
                    <input type="text" class="kg-input" id="kgNewLinkTypeInp" value="lié à">
                </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
                <button type="button" class="kg-btn" id="kgModalCancelBtn">Annuler</button>
                <button type="button" class="kg-btn is-primary" id="kgModalCreateSubmit">Créer dans le Cerveau Numérique</button>
            </div>
        `);

        document.getElementById('kgModalCloseX').onclick = closeModal;
        document.getElementById('kgModalCancelBtn').onclick = closeModal;
        setTimeout(() => document.getElementById('kgNewTitleInp')?.focus(), 20);

        document.getElementById('kgModalCreateSubmit').onclick = () => {
            const title = document.getElementById('kgNewTitleInp').value.trim();
            if (!title) { document.getElementById('kgNewTitleInp').focus(); return; }
            const newId = KG.Core.createKnowledgeItem({
                type: document.getElementById('kgNewTypeSel').value,
                folder_id: document.getElementById('kgNewFolderSel').value,
                title,
                description: document.getElementById('kgNewDescInp').value.trim(),
                tags: document.getElementById('kgNewTagsInp').value
            });
            const targetId = document.getElementById('kgNewLinkTargetSel').value;
            const relType = document.getElementById('kgNewLinkTypeInp').value.trim() || 'lié à';
            if (newId && targetId) {
                KG.Core.createExplicitEdge(newId, targetId, relType, 'explicit', 1.0);
            }
            closeModal();
            reloadLiveGraph(true);
            if (newId) selectNodeWithHistory(newId, true);
        };
    }

    function openCreateLinkModal(srcNode, dstNode, prefillRel) {
        const presets = ['appartient à', 'dépend de', 'concerne', 'inspire', 'décide pour', 'documente', 'même sujet que', 'lié à'];
        openModalHtml(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="margin:0;font-size:15px;">🔗 Créer une connexion</h3>
                <button type="button" class="kg-mini-btn" id="kgModalCloseX">✕</button>
            </div>
            <div style="font-size:12px;margin-bottom:10px;padding:8px;border-radius:6px;background:var(--kg-bg-panel-alt);border:1px solid var(--kg-border);">
                <strong>${esc(srcNode.title)}</strong> <span style="color:var(--kg-accent);">⟶</span> <strong>${esc(dstNode.title)}</strong>
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Nature de la relation</label>
                <input type="text" class="kg-input" id="kgLinkNatureInp" value="${esc(prefillRel || 'lié à')}">
                <div class="kg-tag-list" style="margin-top:6px;">
                    ${presets.map(p => `<span class="kg-tag-chip" data-rel-preset="${esc(p)}">${esc(p)}</span>`).join('')}
                </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
                <button type="button" class="kg-btn" id="kgModalCancelBtn">Annuler</button>
                <button type="button" class="kg-btn is-primary" id="kgModalLinkSubmit">Enregistrer la relation</button>
            </div>
        `);

        document.getElementById('kgModalCloseX').onclick = closeModal;
        document.getElementById('kgModalCancelBtn').onclick = closeModal;
        document.querySelectorAll('[data-rel-preset]').forEach((c) => {
            c.onclick = () => { document.getElementById('kgLinkNatureInp').value = c.getAttribute('data-rel-preset'); };
        });
        document.getElementById('kgModalLinkSubmit').onclick = () => {
            const rel = document.getElementById('kgLinkNatureInp').value.trim() || 'lié à';
            KG.Core.createExplicitEdge(srcNode.id, dstNode.id, rel, 'explicit', 1.0);
            closeModal();
            reloadLiveGraph(true);
        };
    }

    function openNewRelationModalFrom(srcNode) {
        const others = state.dataset.nodes.filter(n => !n.archived && n.id !== srcNode.id);
        openModalHtml(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="margin:0;font-size:15px;">Relier « ${esc(srcNode.title.slice(0, 34))} »</h3>
                <button type="button" class="kg-mini-btn" id="kgModalCloseX">✕</button>
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Élément cible</label>
                <select class="kg-select" id="kgRelTargetPick">
                    ${others.map(n => `<option value="${esc(n.id)}">${esc(n.title)} (${esc(KG.Core.TYPE_LABELS[n.type] || n.type)})</option>`).join('')}
                </select>
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Nature de la relation</label>
                <input type="text" class="kg-input" id="kgRelTypePick" value="lié à">
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
                <button type="button" class="kg-btn" id="kgModalCancelBtn">Annuler</button>
                <button type="button" class="kg-btn is-primary" id="kgRelPickSubmit">Créer la relation</button>
            </div>
        `);
        document.getElementById('kgModalCloseX').onclick = closeModal;
        document.getElementById('kgModalCancelBtn').onclick = closeModal;
        document.getElementById('kgRelPickSubmit').onclick = () => {
            const tid = document.getElementById('kgRelTargetPick').value;
            const rel = document.getElementById('kgRelTypePick').value.trim() || 'lié à';
            if (tid) KG.Core.createExplicitEdge(srcNode.id, tid, rel, 'explicit', 1.0);
            closeModal();
            reloadLiveGraph(true);
        };
    }

    function openFolderModal(editFolderId, parentId) {
        const folders = state.dataset.folders || [];
        const existing = editFolderId ? folders.find(f => f.id === editFolderId) : null;
        openModalHtml(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="margin:0;font-size:15px;">${existing ? 'Modifier le dossier' : 'Nouveau dossier'}</h3>
                <button type="button" class="kg-mini-btn" id="kgModalCloseX">✕</button>
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Nom du dossier</label>
                <input type="text" class="kg-input" id="kgFldNameInp" value="${esc(existing ? existing.name : '')}" placeholder="Ex : Immobilier, Clients VIP, R&D…">
            </div>
            <div style="display:grid;grid-template-columns:1fr 110px;gap:8px;">
                <div class="kg-field">
                    <label class="kg-field-lbl">Dossier parent</label>
                    <select class="kg-select" id="kgFldParentSel">
                        <option value="">— Racine —</option>
                        ${folders.filter(f => f.id !== editFolderId).map(f => `<option value="${esc(f.id)}" ${(existing ? existing.parentId : parentId) === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}
                    </select>
                </div>
                <div class="kg-field">
                    <label class="kg-field-lbl">Couleur</label>
                    <input type="color" class="kg-input" id="kgFldColorInp" value="${esc(existing ? existing.color : '#818cf8')}" style="height:31px;padding:2px;">
                </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
                <button type="button" class="kg-btn" id="kgModalCancelBtn">Annuler</button>
                <button type="button" class="kg-btn is-primary" id="kgFldSaveBtn">Enregistrer</button>
            </div>
        `);
        document.getElementById('kgModalCloseX').onclick = closeModal;
        document.getElementById('kgModalCancelBtn').onclick = closeModal;
        setTimeout(() => document.getElementById('kgFldNameInp')?.focus(), 20);
        document.getElementById('kgFldSaveBtn').onclick = () => {
            const name = document.getElementById('kgFldNameInp').value.trim();
            if (!name) return;
            const pId = document.getElementById('kgFldParentSel').value || null;
            const col = document.getElementById('kgFldColorInp').value;
            if (existing) KG.Core.updateFolder(existing.id, { name, parentId: pId, color: col });
            else KG.Core.createFolder(name, pId, col);
            closeModal();
            reloadLiveGraph(true);
        };
    }

    function openClusterEditModal(clusterId) {
        const cl = (state.dataset.clusters || []).find(x => x.id === clusterId);
        if (!cl) return;
        openModalHtml(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="margin:0;font-size:15px;">Personnaliser le Cluster</h3>
                <button type="button" class="kg-mini-btn" id="kgModalCloseX">✕</button>
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Nom du groupe</label>
                <input type="text" class="kg-input" id="kgClNameInp" value="${esc(cl.name)}">
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Description</label>
                <textarea class="kg-textarea" id="kgClDescInp">${esc(cl.description)}</textarea>
            </div>
            <div class="kg-field">
                <label class="kg-field-lbl">Couleur du groupe</label>
                <input type="color" class="kg-input" id="kgClColInp" value="${esc(cl.color)}" style="height:34px;width:90px;padding:2px;">
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
                <button type="button" class="kg-btn" id="kgModalCancelBtn">Annuler</button>
                <button type="button" class="kg-btn is-primary" id="kgClSaveBtn">Enregistrer</button>
            </div>
        `);
        document.getElementById('kgModalCloseX').onclick = closeModal;
        document.getElementById('kgModalCancelBtn').onclick = closeModal;
        document.getElementById('kgClSaveBtn').onclick = () => {
            KG.Core.updateClusterCustomization(clusterId, {
                name: document.getElementById('kgClNameInp').value.trim() || cl.name,
                description: document.getElementById('kgClDescInp').value.trim(),
                color: document.getElementById('kgClColInp').value
            });
            closeModal();
            reloadLiveGraph(true);
        };
    }

    function openAnalyticsModal() {
        if (!state.dataset) return;
        const an = KG.Core.computeNetworkAnalytics(state.dataset.nodes, state.dataset.edges, state.dataset.clusters);
        state.analytics = an;

        openModalHtml(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="margin:0;font-size:16px;">📊 Analyse Intelligente du Réseau (Théorie des Graphes)</h3>
                <button type="button" class="kg-mini-btn" id="kgModalCloseX">✕</button>
            </div>
            <div class="kg-stat-grid" style="grid-template-columns:repeat(4,1fr);">
                <div class="kg-stat-box"><div class="kg-stat-val">${an.nodeCount}</div><div class="kg-stat-lbl">Nœuds totaux</div></div>
                <div class="kg-stat-box"><div class="kg-stat-val">${an.edgeCount}</div><div class="kg-stat-lbl">Connexions</div></div>
                <div class="kg-stat-box"><div class="kg-stat-val">${an.componentCount}</div><div class="kg-stat-lbl">Composantes connexes</div></div>
                <div class="kg-stat-box"><div class="kg-stat-val">${an.isolatedNodes.length}</div><div class="kg-stat-lbl">Connaissances isolées</div></div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px;">
                <div>
                    <div class="kg-sec-title" style="padding:2px 0;"><span>Hubs majeurs (Degree Centrality)</span></div>
                    ${an.topHubs.slice(0, 5).map(n => `
                        <div class="kg-prop-row" data-an-jump="${esc(n.id)}">
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(n.title)}</span>
                            <span class="kg-count-pill">${n._metrics.degree} liens (${Math.round(n._metrics.degreeCentrality * 100)}%)</span>
                        </div>
                    `).join('')}

                    <div class="kg-sec-title" style="padding:8px 0 2px;"><span>Ponts stratégiques (Betweenness)</span></div>
                    ${an.topBridges.slice(0, 5).map(n => `
                        <div class="kg-prop-row" data-an-jump="${esc(n.id)}">
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(n.title)}</span>
                            <span class="kg-count-pill">${n._metrics.betweenness}</span>
                        </div>
                    `).join('')}
                </div>

                <div>
                    <div class="kg-sec-title" style="padding:2px 0;"><span>Cœur du réseau (Closeness Centrality)</span></div>
                    ${an.topCloseness.slice(0, 5).map(n => `
                        <div class="kg-prop-row" data-an-jump="${esc(n.id)}">
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(n.title)}</span>
                            <span class="kg-count-pill">${n._metrics.closeness}</span>
                        </div>
                    `).join('')}

                    <div class="kg-sec-title" style="padding:8px 0 2px;"><span>Relations les plus fréquentes</span></div>
                    ${an.topRelations.slice(0, 5).map(([rel, cnt]) => `
                        <div class="kg-prop-row"><span>${esc(rel)}</span><span class="kg-count-pill">${cnt}</span></div>
                    `).join('') || '<div style="color:var(--kg-text-dim);font-size:11px;">Aucune relation.</div>'}
                </div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px;">
                <div>
                    <div class="kg-sec-title" style="padding:2px 0;"><span>Groupes en croissance rapide (14 j)</span></div>
                    ${an.growingClusters.slice(0, 4).map(g => `
                        <div class="kg-prop-row"><span>${esc(g.cluster.name)}</span><span class="kg-count-pill">+${g.recentCount} (${g.growthPct}%)</span></div>
                    `).join('') || '<div style="color:var(--kg-text-dim);font-size:11px;">Aucun groupe.</div>'}
                </div>
                <div>
                    <div class="kg-sec-title" style="padding:2px 0;"><span>Informations potentiellement redondantes</span></div>
                    ${an.redundancies.slice(0, 4).map(r => `
                        <div class="kg-prop-row" data-an-jump="${esc(r.nodeA.id)}">
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(r.nodeA.title)} ≈ ${esc(r.nodeB.title)}</span>
                            <span class="kg-count-pill" style="color:#fbbf24;">${r.similarity}%</span>
                        </div>
                    `).join('') || '<div style="color:var(--kg-text-dim);font-size:11px;">Aucune redondance critique détectée.</div>'}
                </div>
            </div>

            <div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--kg-border);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                <div style="display:flex;align-items:center;gap:6px;">
                    <span style="font-size:11px;color:var(--kg-text-muted);">Banc d'essai fluidité moteur Barnes-Hut (en mémoire, sans toucher vos données) :</span>
                    <button type="button" class="kg-btn is-sm" data-bench="100">100 nœuds</button>
                    <button type="button" class="kg-btn is-sm" data-bench="1000">1 000 nœuds</button>
                    <button type="button" class="kg-btn is-sm" data-bench="10000">10 000 nœuds</button>
                </div>
                <button type="button" class="kg-btn is-primary" id="kgAnCloseBtn">Fermer</button>
            </div>
        `, true);

        document.getElementById('kgModalCloseX').onclick = closeModal;
        document.getElementById('kgAnCloseBtn').onclick = closeModal;
        document.querySelectorAll('[data-an-jump]').forEach((r) => {
            r.onclick = () => {
                closeModal();
                selectNodeWithHistory(r.getAttribute('data-an-jump'), true);
            };
        });
        document.querySelectorAll('[data-bench]').forEach((b) => {
            b.onclick = () => {
                const count = Number(b.getAttribute('data-bench'));
                closeModal();
                const bench = KG.Core.generateBenchmarkDataset(count);
                state.benchmarkMode = true;
                state.filteredNodes = bench.nodes;
                state.filteredEdges = bench.edges;
                if (renderer) renderer.setData(bench.nodes, bench.edges, bench.clusters, false);
                renderSidebarsAndOverlays();
            };
        });
    }

    function openPrivacyAndAuditModal() {
        const st = KG.Core.loadPersisted();
        const s = st.settings;
        const logs = (st.historyLog || []).slice(0, 18);

        openModalHtml(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="margin:0;font-size:15px;">🛡️ Sécurité, Confidentialité &amp; Journal d'Audit</h3>
                <button type="button" class="kg-mini-btn" id="kgModalCloseX">✕</button>
            </div>
            <div style="font-size:11.5px;color:var(--kg-text-muted);line-height:1.5;margin-bottom:12px;">
                Toutes les analyses sémantiques et vectorielles sont exécutées <strong>100 % localement sur votre appareil</strong>. Aucune donnée privée n'est transmise vers un serveur externe.
            </div>
            <label style="display:flex;align-items:center;gap:8px;margin-bottom:8px;cursor:pointer;font-size:12px;">
                <input type="checkbox" id="kgPrivAiChk" ${s.privacyAllowAiAnalysis ? 'checked' : ''}>
                <span>Autoriser l'analyse sémantique IA locale des connaissances</span>
            </label>
            <label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;cursor:pointer;font-size:12px;">
                <input type="checkbox" id="kgPrivVaultChk" ${s.privacyExcludeLockedVault ? 'checked' : ''}>
                <span>Exclure strictement les éléments verrouillés / chiffrés du Coffre-Fort</span>
            </label>
            <div class="kg-sec-title" style="padding:4px 0;"><span>Traçabilité des dernières modifications (${logs.length})</span></div>
            <div style="max-height:180px;overflow-y:auto;border:1px solid var(--kg-border);border-radius:6px;padding:6px;background:var(--kg-bg-panel-alt);font-size:11px;">
                ${logs.map(l => `<div style="padding:3px 0;border-bottom:1px solid var(--kg-border);display:flex;justify-content:space-between;gap:8px;"><span>${esc(l.action)}</span><span style="color:var(--kg-text-dim);flex-shrink:0;">${esc(String(l.timestamp).slice(0, 16).replace('T', ' '))}</span></div>`).join('') || '<div style="color:var(--kg-text-dim);">Aucune modification enregistrée.</div>'}
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:12px;">
                <button type="button" class="kg-btn is-primary" id="kgPrivSaveBtn">Enregistrer</button>
            </div>
        `);

        document.getElementById('kgModalCloseX').onclick = closeModal;
        document.getElementById('kgPrivSaveBtn').onclick = () => {
            KG.Core.updateSettings({
                privacyAllowAiAnalysis: document.getElementById('kgPrivAiChk').checked,
                privacyExcludeLockedVault: document.getElementById('kgPrivVaultChk').checked
            });
            closeModal();
            reloadLiveGraph(true);
        };
    }

    // ==========================================================================
    // ÉVÉNEMENTS GLOBAUX & BARRE DE RECHERCHE UNIVERSELLE
    // ==========================================================================
    function toggleLinkMode(force) {
        if (!renderer) return;
        const next = force !== undefined ? !!force : !renderer.linkMode;
        renderer.setLinkMode(next);
        document.getElementById('kgLinkModeBtn')?.classList.toggle('is-active', next);
        renderSidebarsAndOverlays();
    }

    function bindTopAndGlobalControls() {
        document.getElementById('kgToggleLeftBtn').onclick = () => {
            state.leftCollapsed = !state.leftCollapsed;
            renderSidebarsAndOverlays();
            setTimeout(() => renderer && renderer.resize(), 230);
        };
        document.getElementById('kgToggleRightBtn').onclick = () => {
            state.rightCollapsed = !state.rightCollapsed;
            renderSidebarsAndOverlays();
            setTimeout(() => renderer && renderer.resize(), 230);
        };
        document.getElementById('kgTopNewBtn').onclick = () => openCreateKnowledgeModal('note');
        document.getElementById('kgNewNoteQuickBtn').onclick = () => openCreateKnowledgeModal('note');
        document.getElementById('kgNewFolderBtn').onclick = () => openFolderModal(null, null);
        document.getElementById('kgResetLeftFiltersBtn').onclick = () => {
            resetAllFilters();
            if (renderer) renderer.fitToView(true);
        };

        document.getElementById('kgLinkModeBtn').onclick = () => toggleLinkMode();
        document.getElementById('kgFiltersBtn').onclick = () => {
            state.openDrawer = state.openDrawer === 'filters' ? null : 'filters';
            renderFloatingDrawer();
        };
        document.getElementById('kgFloatDisplayBtn').onclick = () => {
            state.openDrawer = state.openDrawer === 'display' ? null : 'display';
            renderFloatingDrawer();
        };
        document.getElementById('kgFloatAiBtn').onclick = () => {
            state.rightCollapsed = false;
            state.selectedNodeId = null;
            state.selectedEdgeId = null;
            state.rightTab = 'tags_ai';
            renderSidebarsAndOverlays();
        };
        document.getElementById('kgTimelineBtn').onclick = () => {
            state.timelineOpen = !state.timelineOpen;
            document.getElementById('kgTimelineBtn').classList.toggle('is-active', state.timelineOpen);
            renderTimelineBar();
            setTimeout(() => renderer && renderer.resize(), 60);
        };
        document.getElementById('kgAnalyticsBtn').onclick = () => openAnalyticsModal();
        document.getElementById('kgThemeToggleBtn').onclick = () => {
            const cur = state.dataset?.settings?.themeMode || 'dark';
            KG.Core.updateSettings({ themeMode: cur === 'dark' ? 'light' : 'dark' });
            reloadLiveGraph(true);
        };
        document.getElementById('kgFullscreenBtn').onclick = () => {
            document.body.classList.toggle('kg-fullscreen');
            setTimeout(() => renderer && renderer.resize(), 60);
        };
        document.getElementById('kgCloseDrawerBtn').onclick = () => {
            document.body.classList.remove('kg-fullscreen');
            if (typeof global.closeKnowledgeGraphDrawer === 'function') global.closeKnowledgeGraphDrawer();
        };

        // Contrôles Zoom & Navigation ← →
        document.getElementById('kgZoomInBtn').onclick = () => renderer && renderer.zoomBy(1.22);
        document.getElementById('kgZoomOutBtn').onclick = () => renderer && renderer.zoomBy(0.82);
        document.getElementById('kgFitViewBtn').onclick = () => renderer && renderer.fitToView(true);
        document.getElementById('kgResetSimBtn').onclick = () => renderer && renderer.reheat(0.75);

        document.getElementById('kgNavBackBtn').onclick = () => {
            if (state.navHistoryIdx > 0) {
                state.navHistoryIdx--;
                selectNodeWithHistory(state.navHistory[state.navHistoryIdx], true, false);
            }
        };
        document.getElementById('kgNavFwdBtn').onclick = () => {
            if (state.navHistoryIdx < state.navHistory.length - 1) {
                state.navHistoryIdx++;
                selectNodeWithHistory(state.navHistory[state.navHistoryIdx], true, false);
            }
        };

        // Rail vertical d'icônes à gauche
        document.querySelectorAll('[data-rib]').forEach((btn) => {
            btn.onclick = () => {
                const act = btn.getAttribute('data-rib');
                if (act === 'global') { resetAllFilters(); renderer && renderer.fitToView(true); }
                else if (act === 'new') openCreateKnowledgeModal('note');
                else if (act === 'link') toggleLinkMode();
                else if (act === 'ai') { state.rightCollapsed = false; state.selectedNodeId = null; state.selectedEdgeId = null; state.rightTab = 'tags_ai'; renderSidebarsAndOverlays(); }
                else if (act === 'analytics') openAnalyticsModal();
                else if (act === 'timeline') document.getElementById('kgTimelineBtn').click();
                else if (act === 'privacy') openPrivacyAndAuditModal();
                else if (act === 'display') document.getElementById('kgFloatDisplayBtn').click();
            };
        });

        // Recherche Universelle (Classique + Sémantique IA)
        const sInp = document.getElementById('kgSearchInput');
        const sMode = document.getElementById('kgSearchModeBtn');
        const sPop = document.getElementById('kgSearchResultsPop');

        const runSearch = () => {
            const q = sInp.value.trim();
            state.searchQuery = q;
            if (!q || !state.dataset) {
                sPop.classList.remove('is-open');
                if (renderer) { renderer.highlightedSet = null; renderer.needsDraw = true; }
                return;
            }
            const res = KG.Core.searchGraph(state.filteredNodes, q, state.searchMode);
            state.searchResults = res;
            if (renderer) {
                renderer.highlightedSet = new Set(res.slice(0, 12).map(r => r.node.id));
                renderer.needsDraw = true;
            }
            sPop.innerHTML = res.length
                ? res.map(r => `
                    <div class="kg-sr-item" data-sr-id="${esc(r.node.id)}">
                        <span class="kg-sr-dot" style="background:${esc(r.node.clusterColor || r.node.color)};"></span>
                        <div class="kg-sr-body">
                            <div class="kg-sr-title">${esc(r.node.title)}</div>
                            <div class="kg-sr-sub">${esc(KG.Core.TYPE_LABELS[r.node.type] || r.node.type)} · ${esc(r.node.category)}</div>
                        </div>
                        <span class="kg-sr-score">${r.score}%</span>
                    </div>
                `).join('')
                : `<div style="padding:10px;color:var(--kg-text-dim);font-size:11.5px;">Aucun résultat pour « ${esc(q)} ».</div>`;
            sPop.classList.add('is-open');

            sPop.querySelectorAll('[data-sr-id]').forEach((item) => {
                item.onclick = () => {
                    const id = item.getAttribute('data-sr-id');
                    sPop.classList.remove('is-open');
                    if (renderer) renderer.highlightedSet = null;
                    selectNodeWithHistory(id, true);
                };
            });
        };

        sInp.addEventListener('input', runSearch);
        sInp.addEventListener('focus', () => { if (sInp.value.trim()) runSearch(); });
        sMode.onclick = () => {
            state.searchMode = state.searchMode === 'classic' ? 'semantic' : 'classic';
            sMode.textContent = state.searchMode === 'semantic' ? '✨ IA Sémantique' : 'Classique';
            sMode.classList.toggle('is-semantic', state.searchMode === 'semantic');
            runSearch();
        };

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.kg-search-box')) sPop.classList.remove('is-open');
        });

        document.getElementById('kgModalBackdrop').addEventListener('click', (e) => {
            if (e.target.id === 'kgModalBackdrop') closeModal();
        });
    }

    // ==========================================================================
    // OUVERTURE / FERMETURE TIROIR FLUIDE DEPUIS LA SIDEBAR MY REALITY
    // ==========================================================================
    let kgDrawerOpen = false;

    function syncSidebarButtonState() {
        const navEl = document.getElementById('fbNavKnowledgeGraph');
        if (!navEl) return;
        navEl.classList.toggle('is-kg-open', kgDrawerOpen);
        navEl.classList.toggle('active', kgDrawerOpen);
        navEl.setAttribute('aria-expanded', kgDrawerOpen ? 'true' : 'false');
    }

    function openKnowledgeGraphDrawer() {
        if (typeof global.gcalGeneralTodoOpen !== 'undefined' && global.gcalGeneralTodoOpen && typeof global.closeCalendarGeneralTodo === 'function') {
            global.closeCalendarGeneralTodo();
        }
        if (typeof global.aiServicesDrawerOpen !== 'undefined' && global.aiServicesDrawerOpen && typeof global.closeAiServicesDrawer === 'function') {
            global.closeAiServicesDrawer();
        }
        if (typeof global.galleryDrawerOpen !== 'undefined' && global.galleryDrawerOpen && typeof global.closeGalleryDrawer === 'function') {
            global.closeGalleryDrawer();
        }
        if (document.body.classList.contains('mr-app-fullscreen')) {
            document.body.classList.remove('mr-app-fullscreen');
            const bar = document.getElementById('mrFullscreenBar');
            if (bar) bar.setAttribute('aria-hidden', 'true');
        }

        const drawer = document.getElementById('tab-knowledge-graph');
        if (!drawer) return;

        mountShellIfNeeded();
        reloadLiveGraph(kgDrawerOpen);

        kgDrawerOpen = true;
        drawer.classList.add('is-kg-drawer');
        drawer.setAttribute('aria-hidden', 'false');
        void drawer.offsetWidth;
        requestAnimationFrame(() => {
            if (!kgDrawerOpen) return;
            drawer.classList.add('is-open');
            if (renderer) {
                renderer.resize();
                renderer.fitToView(false);
            }
        });
        setTimeout(() => {
            if (kgDrawerOpen && renderer) {
                renderer.resize();
                renderer.fitToView(true);
            }
        }, 120);
        syncSidebarButtonState();
    }

    function closeKnowledgeGraphDrawer() {
        const drawer = document.getElementById('tab-knowledge-graph');
        kgDrawerOpen = false;
        if (document.body) document.body.classList.remove('kg-fullscreen');
        if (drawer) {
            drawer.classList.remove('is-open');
            drawer.setAttribute('aria-hidden', 'true');
        }
        syncSidebarButtonState();
    }

    function toggleKnowledgeGraphDrawer() {
        if (kgDrawerOpen) closeKnowledgeGraphDrawer();
        else openKnowledgeGraphDrawer();
    }

    // Écoute non-destructive des sauvegardes applicatives pour garder le graphe synchronisé en temps réel
    function installLiveSyncHooks() {
        if (typeof global.addEventListener === 'function') {
            global.addEventListener('storage', () => {
                if (kgDrawerOpen) reloadLiveGraph(true);
            });
        }
    }
    installLiveSyncHooks();

    global.openKnowledgeGraphDrawer = openKnowledgeGraphDrawer;
    global.closeKnowledgeGraphDrawer = closeKnowledgeGraphDrawer;
    global.toggleKnowledgeGraphDrawer = toggleKnowledgeGraphDrawer;
    global.isKnowledgeGraphOpen = () => kgDrawerOpen;

    KG.UI = {
        mountShellIfNeeded,
        reloadLiveGraph,
        openKnowledgeGraphDrawer,
        closeKnowledgeGraphDrawer,
        toggleKnowledgeGraphDrawer,
        getState: () => state,
        getRenderer: () => renderer
    };
})(typeof window !== 'undefined' ? window : globalThis);
