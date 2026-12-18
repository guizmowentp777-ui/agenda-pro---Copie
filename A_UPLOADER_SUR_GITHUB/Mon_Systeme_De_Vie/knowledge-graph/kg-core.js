/* ==========================================================================
   MY REALITY · KNOWLEDGE GRAPH CORE ENGINE (kg-core.js)
   - Base de données persistante (IndexedDB + miroir localStorage synchrone)
   - Synchronisation temps réel bidirectionnelle avec tous les modules My Reality :
     Notes, Projets & Workflows (LP), To-Do HQ, Idées, Stockage Principal (MRVault),
     CRM Studio, Objectifs/Piliers, Habitudes, Journal de Gratitude/Décisions,
     Agenda/Réunions, Séances, Dépenses
   - Moteur IA sémantique local (Embeddings vectoriels 128D + Ontologie FR + Cosinus)
   - Détection de communautés Louvain (maximisation de modularité ΔQ)
   - Théorie des graphes : Degree, Brandes Betweenness, Closeness, Composantes, Redondances
   - Historique temporel réel & Contrôle de confidentialité strict
   ========================================================================== */
(function (global) {
    'use strict';

    const KG = global.MRKnowledgeGraph = global.MRKnowledgeGraph || {};

    const LS_KEY = 'my_reality_knowledge_graph_v1';
    const IDB_NAME = 'MyReality_KnowledgeGraph_DB';
    const IDB_STORE = 'kg_state';
    const CURRENT_USER_ID = 'local_owner';

    // Couleurs par type personnalisables (conformes au cahier des charges)
    const DEFAULT_TYPE_COLORS = {
        note: '#FFFFFF',
        page: '#E2E8F0',
        project: '#3B82F6',
        idea: '#A855F7',
        document: '#F97316',
        image: '#FB923C',
        video: '#F43F5E',
        contact: '#22C55E',
        company: '#10B981',
        task: '#EF4444',
        objective: '#38BDF8',
        meeting: '#6366F1',
        decision: '#EAB308',
        concept: '#14B8A6',
        ai_insight: '#C084FC',
        crm: '#0EA5E9',
        workflow: '#60A5FA'
    };

    const TYPE_LABELS = {
        note: 'Note',
        page: 'Page',
        project: 'Projet',
        idea: 'Idée',
        document: 'Document PDF',
        image: 'Image',
        video: 'Vidéo',
        contact: 'Contact',
        company: 'Entreprise',
        task: 'Tâche',
        objective: 'Objectif',
        meeting: 'Réunion / Créneau',
        decision: 'Décision',
        concept: 'Concept',
        ai_insight: 'Extraction IA',
        crm: 'Élément CRM',
        workflow: 'Workflow'
    };

    // Palette de clusters inspirée de la capture de référence Obsidian
    const CLUSTER_PALETTE = [
        '#A3B838', // Olive-lime (grand cluster gauche)
        '#2563EB', // Bleu royal (cluster central)
        '#DC2626', // Rouge vif (cluster droite)
        '#D946EF', // Magenta-violet (cluster centre-bas)
        '#F59E0B', // Ambre-or (cluster haut-droite)
        '#22C55E', // Vert vif (cluster bas)
        '#14B8A6', // Turquoise (cluster bas-droite)
        '#F97316', // Orange (cluster sommet)
        '#EAB308', // Jaune lumineux
        '#EC4899', // Rose
        '#38BDF8', // Cyan
        '#E2E8F0'  // Blanc / Argent
    ];

    const DEFAULT_FOLDERS = [
        { id: 'fld_perso', name: 'Personnel', parentId: null, color: '#a855f7', collapsed: false },
        { id: 'fld_pro', name: 'Professionnel', parentId: null, color: '#3b82f6', collapsed: false },
        { id: 'fld_projets', name: 'Projets', parentId: null, color: '#2563eb', collapsed: false },
        { id: 'fld_idees', name: 'Idées', parentId: null, color: '#d946ef', collapsed: false },
        { id: 'fld_formation', name: 'Formation', parentId: null, color: '#14b8a6', collapsed: false },
        { id: 'fld_entreprise', name: 'Entreprise', parentId: null, color: '#10b981', collapsed: false },
        { id: 'fld_documents', name: 'Documents', parentId: null, color: '#f97316', collapsed: false },
        { id: 'fld_recherche', name: 'Recherche', parentId: null, color: '#eab308', collapsed: false }
    ];

    // Ontologie sémantique française pour rapprocher les concepts sans mots-clés identiques
    const SEMANTIC_CONCEPTS = [
        ['finance', 'financier', 'revenu', 'revenus', 'tresorerie', 'budget', 'epargne', 'investissement', 'patrimoine', 'argent', 'facture', 'devis', 'ca', 'marge', 'prix', 'depense', 'euro', 'passif'],
        ['sante', 'sport', 'entrainement', 'musculation', 'course', 'energie', 'vitalite', 'sommeil', 'nutrition', 'corps', 'physique', 'recuperation', 'douche', 'hydratation', 'seance'],
        ['entreprise', 'client', 'prospect', 'crm', 'pipeline', 'vente', 'commercial', 'contrat', 'offre', 'societe', 'b2b', 'partenaire', 'fournisseur', 'studio', 'agence'],
        ['focus', 'deep', 'work', 'concentration', 'discipline', 'habitude', 'routine', 'rituel', 'matinal', 'productivite', 'priorite', 'victoire', 'objectif', 'execution'],
        ['mental', 'meditation', 'gratitude', 'ego', 'serenite', 'calme', 'stoicisme', 'introspection', 'conscience', 'vision', 'alignement', 'philosophie', 'paix'],
        ['produit', 'logiciel', 'code', 'developpement', 'application', 'workflow', 'automatisation', 'ia', 'intelligence', 'systeme', 'architecture', 'prototype', 'design', 'interface'],
        ['formation', 'lecture', 'livre', 'apprentissage', 'competence', 'etude', 'connaissance', 'recherche', 'cours', 'methode', 'principe']
    ];

    const STOPWORDS_FR = new Set([
        'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'dans', 'sur', 'pour', 'par', 'avec', 'sans',
        'et', 'ou', 'mais', 'donc', 'car', 'ni', 'que', 'qui', 'quoi', 'dont', 'ou', 'ce', 'cet', 'cette',
        'ces', 'mon', 'ton', 'son', 'mes', 'tes', 'ses', 'nos', 'vos', 'leurs', 'aux', 'est', 'sont', 'etre',
        'avoir', 'fait', 'faire', 'plus', 'moins', 'tres', 'tout', 'tous', 'toute', 'toutes', 'comme', 'meme',
        'etre', 'cest', 'cela', 'elle', 'elles', 'ils', 'nous', 'vous', 'leur', 'vers', 'chez', 'entre', 'jour'
    ]);

    function nowIso() {
        return new Date().toISOString();
    }

    function uid(prefix) {
        return (prefix || 'kg') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    }

    function stripAccents(s) {
        return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    function tokenize(text) {
        const clean = stripAccents(String(text || '').toLowerCase())
            .replace(/[^a-z0-9_+#]+/g, ' ')
            .trim();
        if (!clean) return [];
        return clean.split(/\s+/).filter(w => w.length >= 3 && !STOPWORDS_FR.has(w));
    }

    // ==========================================================================
    // 1. EMBEDDINGS VECTORIELS 128D (N-GRAMMES + TF + ONTOLOGIE CONCEPTUELLE)
    // ==========================================================================
    const VEC_DIM = 128;

    function hashStr(str, seed) {
        let h = (seed || 2166136261) >>> 0;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function computeEmbedding(text, tags, category) {
        const vec = new Float32Array(VEC_DIM);
        const full = [text || '', (tags || []).join(' '), category || ''].join(' ');
        const tokens = tokenize(full);
        if (!tokens.length) return vec;

        for (let i = 0; i < tokens.length; i++) {
            const tok = tokens[i];
            const h1 = hashStr(tok, 2166136261) % VEC_DIM;
            const sign1 = (hashStr(tok, 1315423911) & 1) ? 1 : -1;
            vec[h1] += 1.6 * sign1;

            // Racinisation légère (préfixe 5 lettres)
            if (tok.length >= 5) {
                const stem = tok.slice(0, 5);
                const hs = hashStr(stem, 2654435761) % VEC_DIM;
                vec[hs] += 1.15;
            }

            // Trigrammes de caractères pour tolérance orthographique
            for (let j = 0; j <= tok.length - 3; j++) {
                const tri = tok.slice(j, j + 3);
                const ht = hashStr(tri, 3266489917) % VEC_DIM;
                vec[ht] += 0.28;
            }

            // Projection sur les dimensions conceptuelles sémantiques (0..13)
            for (let c = 0; c < SEMANTIC_CONCEPTS.length; c++) {
                const group = SEMANTIC_CONCEPTS[c];
                for (let k = 0; k < group.length; k++) {
                    if (tok.startsWith(group[k]) || group[k].startsWith(tok)) {
                        vec[c * 2] += 2.8;
                        vec[c * 2 + 1] += 1.9;
                        break;
                    }
                }
            }
        }

        // Normalisation L2
        let norm = 0;
        for (let i = 0; i < VEC_DIM; i++) norm += vec[i] * vec[i];
        norm = Math.sqrt(norm);
        if (norm > 1e-6) {
            for (let i = 0; i < VEC_DIM; i++) vec[i] /= norm;
        }
        return vec;
    }

    function cosineSimilarity(vecA, vecB) {
        if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
        let dot = 0;
        for (let i = 0; i < vecA.length; i++) dot += vecA[i] * vecB[i];
        return Math.max(0, Math.min(1, dot));
    }

    // ==========================================================================
    // 2. STOCKAGE PERSISTANT (LOCALSTORAGE + INDEXEDDB ASYNCHRONE)
    // ==========================================================================
    function createDefaultPersistedState() {
        return {
            version: 1,
            userId: CURRENT_USER_ID,
            updatedAt: nowIso(),
            folders: JSON.parse(JSON.stringify(DEFAULT_FOLDERS)),
            customNodes: [],     // KnowledgeNode créés ou enrichis manuellement
            nodeOverrides: {},   // { [nodeId]: { folder_id, tags, color, favorite, archived, description, title, x, y, pinned } }
            deletedNodeIds: {},  // { [customNodeId]: timestamp }
            explicitEdges: [],   // KnowledgeEdge explicites / validés par l'utilisateur
            rejectedAiPairs: {}, // { "idA::idB": true } pour ne jamais réimposer une suggestion refusée
            clusterOverrides: {},// { [clusterKey]: { name, color, description } }
            recentNodeIds: [],
            historyLog: [],      // Journal d'audit horodaté des créations / modifications / suppressions
            settings: {
                themeMode: 'dark',
                colorBy: 'cluster', // 'cluster' | 'type'
                typeColors: { ...DEFAULT_TYPE_COLORS },
                nodeSizeScale: 1.0,
                edgeWidthScale: 1.0,
                repulsionScale: 1.0,
                labelDensity: 0.65,
                showAiSuggestedEdgesOnGraph: false,
                aiMinConfidence: 0.64,
                privacyAllowAiAnalysis: true,
                privacyExcludeLockedVault: true
            }
        };
    }

    let persisted = null;
    let idbHandle = null;

    function openIdb() {
        return new Promise((resolve) => {
            if (idbHandle) { resolve(idbHandle); return; }
            if (typeof indexedDB === 'undefined' || !indexedDB) { resolve(null); return; }
            try {
                const req = indexedDB.open(IDB_NAME, 1);
                req.onupgradeneeded = (ev) => {
                    const db = ev.target.result;
                    if (!db.objectStoreNames.contains(IDB_STORE)) {
                        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
                    }
                };
                req.onsuccess = (ev) => { idbHandle = ev.target.result; resolve(idbHandle); };
                req.onerror = () => resolve(null);
            } catch (e) { resolve(null); }
        });
    }

    function loadPersisted() {
        if (persisted) return persisted;
        const base = createDefaultPersistedState();
        try {
            const raw = global.localStorage && global.localStorage.getItem(LS_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && (!parsed.userId || parsed.userId === CURRENT_USER_ID)) {
                    persisted = Object.assign(base, parsed);
                    persisted.settings = Object.assign(createDefaultPersistedState().settings, parsed.settings || {});
                    persisted.settings.typeColors = Object.assign({ ...DEFAULT_TYPE_COLORS }, (parsed.settings && parsed.settings.typeColors) || {});
                    if (!Array.isArray(persisted.folders) || !persisted.folders.length) {
                        persisted.folders = JSON.parse(JSON.stringify(DEFAULT_FOLDERS));
                    }
                    return persisted;
                }
            }
        } catch (e) { /* ignore */ }
        persisted = base;
        return persisted;
    }

    function savePersisted(auditAction) {
        const st = loadPersisted();
        st.updatedAt = nowIso();
        if (auditAction) {
            st.historyLog = st.historyLog || [];
            st.historyLog.unshift({
                id: uid('aud'),
                timestamp: st.updatedAt,
                userId: CURRENT_USER_ID,
                action: String(auditAction)
            });
            if (st.historyLog.length > 250) st.historyLog.length = 250;
        }
        try {
            if (global.localStorage) {
                global.localStorage.setItem(LS_KEY, JSON.stringify(st));
            }
        } catch (e) { /* ignore quota */ }

        // Sauvegarde asynchrone IndexedDB
        openIdb().then((db) => {
            if (!db) return;
            try {
                const tx = db.transaction([IDB_STORE], 'readwrite');
                tx.objectStore(IDB_STORE).put({ id: CURRENT_USER_ID, payload: st });
            } catch (e) { /* ignore */ }
        });
    }

    // Hydratation éventuelle depuis IndexedDB si localStorage était vide
    function hydrateFromIdbIfEmpty(onHydrated) {
        try {
            if (global.localStorage && global.localStorage.getItem(LS_KEY)) return;
        } catch (e) { /* ignore */ }
        openIdb().then((db) => {
            if (!db) return;
            try {
                const tx = db.transaction([IDB_STORE], 'readonly');
                const req = tx.objectStore(IDB_STORE).get(CURRENT_USER_ID);
                req.onsuccess = () => {
                    if (req.result && req.result.payload) {
                        persisted = Object.assign(createDefaultPersistedState(), req.result.payload);
                        try { global.localStorage.setItem(LS_KEY, JSON.stringify(persisted)); } catch (e) { }
                        if (typeof onHydrated === 'function') onHydrated();
                    }
                };
            } catch (e) { /* ignore */ }
        });
    }

    // ==========================================================================
    // 3. COLLECTE TEMPS RÉEL DES DONNÉES DE TOUS LES MODULES MY REALITY
    // ==========================================================================
    function inferFolderForType(type, rawFolder) {
        const s = stripAccents(String(rawFolder || '').toLowerCase());
        if (s.includes('idee')) return 'fld_idees';
        if (s.includes('projet')) return 'fld_projets';
        if (s.includes('doc') || s.includes('contrat') || s.includes('facture')) return 'fld_documents';
        if (s.includes('entr') || s.includes('client') || s.includes('crm')) return 'fld_entreprise';
        if (s.includes('form') || s.includes('livre') || s.includes('etud')) return 'fld_formation';
        if (type === 'project' || type === 'workflow') return 'fld_projets';
        if (type === 'idea' || type === 'concept') return 'fld_idees';
        if (type === 'document' || type === 'image' || type === 'video') return 'fld_documents';
        if (type === 'contact' || type === 'company' || type === 'crm') return 'fld_entreprise';
        if (type === 'task' || type === 'meeting' || type === 'decision') return 'fld_pro';
        return 'fld_perso';
    }

    function safeJsonLS(key) {
        try {
            const raw = global.localStorage && global.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function extractHtmlText(html) {
        return String(html || '')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/&nbsp;/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function buildLiveGraphDataset() {
        const st = loadPersisted();
        const typeColors = st.settings.typeColors || DEFAULT_TYPE_COLORS;
        const nodesMap = new Map();
        const edgesMap = new Map();

        function addNode(raw) {
            if (!raw || !raw.id || !raw.title) return null;
            const id = String(raw.id);
            if (st.deletedNodeIds && st.deletedNodeIds[id]) return null;
            const ov = (st.nodeOverrides && st.nodeOverrides[id]) || {};
            const type = ov.type || raw.type || 'note';
            const tags = Array.from(new Set([...(Array.isArray(raw.tags) ? raw.tags : []), ...(Array.isArray(ov.tags) ? ov.tags : [])]))
                .map(t => String(t || '').trim())
                .filter(Boolean);

            const created = raw.created_at || ov.created_at || '2026-12-01T09:00:00.000Z';
            const updated = ov.updated_at || raw.updated_at || created;
            const node = {
                id,
                user_id: CURRENT_USER_ID,
                title: String(ov.title || raw.title).trim(),
                description: String(ov.description !== undefined ? ov.description : (raw.description || '')).trim(),
                content_reference: raw.content_reference || { module: 'kg', refId: id },
                type,
                category: ov.category || raw.category || TYPE_LABELS[type] || 'Connaissance',
                color: ov.color || raw.color || typeColors[type] || '#FFFFFF',
                tags,
                folder_id: ov.folder_id || raw.folder_id || inferFolderForType(type, raw.rawFolder),
                favorite: ov.favorite !== undefined ? !!ov.favorite : !!raw.favorite,
                archived: ov.archived !== undefined ? !!ov.archived : !!raw.archived,
                created_at: created,
                updated_at: updated,
                metadata: Object.assign({}, raw.metadata || {}, ov.metadata || {}),
                isCustom: !!raw.isCustom
            };
            nodesMap.set(id, node);
            return node;
        }

        function addEdge(sourceId, targetId, relType, origin, confidence, meta, customId, createdAt) {
            const s = String(sourceId || '');
            const t = String(targetId || '');
            if (!s || !t || s === t) return null;
            if (!nodesMap.has(s) || !nodesMap.has(t)) return null;
            const pairKey = s < t ? `${s}::${t}::${origin}` : `${t}::${s}::${origin}`;
            if (edgesMap.has(pairKey)) return edgesMap.get(pairKey);
            const edge = {
                id: customId || ('edge_' + hashStr(pairKey, 2166136261).toString(36)),
                user_id: CURRENT_USER_ID,
                source_node_id: s,
                target_node_id: t,
                relationship_type: relType || 'lié à',
                origin: origin || 'structural', // 'explicit' | 'structural' | 'ai_semantic'
                confidence: typeof confidence === 'number' ? confidence : 1.0,
                created_at: createdAt || nowIso(),
                metadata: meta || {}
            };
            edgesMap.set(pairKey, edge);
            return edge;
        }

        // --- A. Lecture de appData (Agenda, Notes, Projets, Piliers, Habitudes, To-Do) ---
        const app = (typeof global.getAppData === 'function' && global.getAppData())
            || safeJsonLS('my_life_os_data')
            || {};
        const baseDateIso = (app.currentDate || new Date().toISOString().slice(0, 10)) + 'T08:00:00.000Z';

        // 1. Piliers / Objectifs de vie
        const pillarByName = new Map();
        const pillarBySlug = new Map();
        (Array.isArray(app.pillars) ? app.pillars : []).forEach((p) => {
            if (!p || !p.name) return;
            const nid = 'pillar:' + (p.id || stripAccents(p.name.toLowerCase()).replace(/\W+/g, '_'));
            addNode({
                id: nid,
                title: p.name,
                description: `Pilier stratégique & Objectif de maîtrise — Score actuel : ${p.score != null ? p.score : 7}/10.`,
                type: 'objective',
                category: 'Objectif & Pilier',
                tags: ['pilier', 'objectif'],
                folder_id: 'fld_perso',
                created_at: '2026-11-01T08:00:00.000Z',
                updated_at: baseDateIso,
                content_reference: { module: 'cockpit', refId: p.id },
                metadata: { score: p.score }
            });
            pillarByName.set(stripAccents(p.name.toLowerCase()), nid);
            if (p.id) pillarBySlug.set(String(p.id).toLowerCase(), nid);
        });

        // 2. Projets & Workflows (app.projects + LP.Store graph nodes & edges)
        const projectNodeIds = [];
        (Array.isArray(app.projects) ? app.projects : []).forEach((proj) => {
            if (!proj || !(proj.title || proj.name)) return;
            const pid = 'project:' + proj.id;
            const pTitle = proj.title || proj.name;
            const pCreated = proj.createdAt || '2026-11-10T09:00:00.000Z';
            addNode({
                id: pid,
                title: pTitle,
                description: [proj.description, proj.objective ? ('Objectif : ' + proj.objective) : '', proj.vision ? ('Vision : ' + proj.vision) : ''].filter(Boolean).join(' — '),
                type: 'project',
                category: proj.pillarLabel || 'Projet',
                tags: ['projet', proj.pillar || 'strategie'].filter(Boolean),
                folder_id: 'fld_projets',
                archived: !!proj.archived,
                created_at: pCreated,
                updated_at: proj.updatedAt || baseDateIso,
                content_reference: { module: 'projects', projectId: proj.id },
                metadata: { deadline: proj.deadline || '', priority: proj.priority || 1 }
            });
            projectNodeIds.push({ id: pid, title: pTitle.toLowerCase() });

            // Relation structurelle Projet -> Pilier
            const pKey = stripAccents(String(proj.pillarLabel || proj.pillar || '').toLowerCase());
            for (const [k, pilId] of pillarByName.entries()) {
                if (pKey && (k.includes(pKey) || pKey.includes(k))) {
                    addEdge(pid, pilId, 'soutient l’objectif', 'structural', 1.0);
                    break;
                }
            }

            // Sous-workflows classiques
            (Array.isArray(proj.workflows) ? proj.workflows : []).forEach((wf) => {
                if (!wf || !wf.title) return;
                const wid = `workflow:${proj.id}:${wf.id}`;
                addNode({
                    id: wid,
                    title: wf.title,
                    description: `Étape de workflow du projet « ${pTitle} » (${wf.done ? 'Terminé' : 'En cours'}).`,
                    type: 'workflow',
                    category: 'Workflow',
                    tags: ['workflow', wf.done ? 'terminé' : 'actif'],
                    folder_id: 'fld_projets',
                    created_at: pCreated,
                    updated_at: baseDateIso,
                    content_reference: { module: 'projects', projectId: proj.id, workflowId: wf.id }
                });
                addEdge(wid, pid, 'étape du projet', 'structural', 1.0);
            });

            // Graphe interne LP (Projets de Vie & Workflows + Blocs CRM intégrés)
            if (proj.graph && Array.isArray(proj.graph.nodes)) {
                proj.graph.nodes.forEach((gn) => {
                    if (!gn || !(gn.title || gn.label)) return;
                    const gnId = `lpnode:${proj.id}:${gn.id}`;
                    const isCrmBlk = String(gn.kind || gn.type || '').toLowerCase().includes('crm') || !!gn.crmType;
                    addNode({
                        id: gnId,
                        title: gn.title || gn.label,
                        description: gn.notes || gn.description || `Carte du canevas « ${pTitle} »`,
                        type: isCrmBlk ? 'crm' : (gn.kind === 'milestone' ? 'objective' : 'workflow'),
                        category: isCrmBlk ? 'Bloc CRM Projet' : 'Carte Workflow',
                        tags: Array.isArray(gn.tags) ? gn.tags : ['canvas'],
                        folder_id: isCrmBlk ? 'fld_entreprise' : 'fld_projets',
                        created_at: gn.createdAt || pCreated,
                        updated_at: gn.updatedAt || baseDateIso,
                        content_reference: { module: 'projects', projectId: proj.id, lpNodeId: gn.id }
                    });
                    addEdge(gnId, pid, 'appartient au projet', 'structural', 1.0);
                });
                (Array.isArray(proj.graph.edges) ? proj.graph.edges : []).forEach((ge) => {
                    if (!ge || !ge.from || !ge.to) return;
                    addEdge(`lpnode:${proj.id}:${ge.from}`, `lpnode:${proj.id}:${ge.to}`, ge.label || 'dépend de', 'explicit', 1.0);
                });
            }
        });

        // 3. Notes & Carnets (app.notes.pages)
        const notesPages = (app.notes && Array.isArray(app.notes.pages)) ? app.notes.pages : [];
        const noteTitleIndex = new Map();
        notesPages.forEach((pg) => {
            if (!pg || (!pg.title && !pg.content)) return;
            const nid = 'note:' + pg.id;
            const plain = extractHtmlText(pg.content || pg.body || '');
            const title = (pg.title || 'Note sans titre').trim();
            const isSheetPage = pg.paperStyle && pg.paperStyle !== 'blank';
            addNode({
                id: nid,
                title,
                description: plain.slice(0, 420) || `Page du dossier ${pg.folder || 'Notes'}`,
                type: isSheetPage ? 'page' : 'note',
                category: pg.folder || 'Notes',
                rawFolder: pg.folder,
                tags: Array.isArray(pg.tags) ? pg.tags : [stripAccents(String(pg.folder || 'note').replace(/[^\w]+/g, '')).toLowerCase()].filter(Boolean),
                created_at: pg.createdAt || pg.updatedAt || baseDateIso,
                updated_at: pg.updatedAt || baseDateIso,
                content_reference: { module: 'notes', pageId: pg.id },
                metadata: { paperStyle: pg.paperStyle || 'blank', wordCount: plain ? plain.split(/\s+/).length : 0, fullText: plain.slice(0, 1500) }
            });
            noteTitleIndex.set(title.toLowerCase(), nid);
        });

        // Détection explicite des [[WikiLinks]] entre notes/projets
        notesPages.forEach((pg) => {
            if (!pg) return;
            const nid = 'note:' + pg.id;
            const plain = extractHtmlText(pg.content || '');
            const matches = plain.matchAll(/\[\[([^\]]+)\]\]/g);
            for (const m of matches) {
                const targetTitle = String(m[1] || '').trim().toLowerCase();
                if (noteTitleIndex.has(targetTitle)) {
                    addEdge(nid, noteTitleIndex.get(targetTitle), 'référence [[lien]]', 'explicit', 1.0);
                }
            }
        });

        // 4. Tâches To-Do HQ (app.generalTodos) + Victoires + Créneaux/Réunions Agenda
        (Array.isArray(app.generalTodos) ? app.generalTodos : []).forEach((td) => {
            if (!td || !(td.text || td.title)) return;
            const tid = 'todo:' + td.id;
            const txt = td.text || td.title;
            const tags = ['todo'];
            if (td.pole) tags.push(String(td.pole).toLowerCase());
            if (td.priority === 'critical' || td.importance === 'urgent') tags.push('urgent');
            if (Array.isArray(td.labels)) tags.push(...td.labels);
            addNode({
                id: tid,
                title: txt,
                description: td.description || td.notes || `Ticket To-Do HQ (${td.done ? 'Terminé' : 'Actif'}${td.code ? ' · ' + td.code : ''})`,
                type: 'task',
                category: td.pole ? ('Pôle ' + td.pole) : 'To-Do HQ',
                tags,
                folder_id: 'fld_pro',
                favorite: !!td.flagged,
                archived: !!td.trashed,
                created_at: td.createdAt || baseDateIso,
                updated_at: td.updatedAt || td.createdAt || baseDateIso,
                content_reference: { module: 'todo', todoId: td.id },
                metadata: { done: !!td.done, priority: td.priority || 'normal', dueDate: td.dueDate || '' }
            });
        });

        (Array.isArray(app.ruleOfThree) ? app.ruleOfThree : []).forEach((vic, idx) => {
            if (!vic || !vic.text) return;
            const vid = 'victory:today:' + idx;
            addNode({
                id: vid,
                title: vic.text,
                description: `Victoire du Jour #${idx + 1} (${vic.done ? 'Accomplie' : 'Prioritaire'})`,
                type: 'objective',
                category: 'Victoire du Jour',
                tags: ['victoire', 'priorite'],
                folder_id: 'fld_pro',
                created_at: baseDateIso,
                updated_at: baseDateIso,
                content_reference: { module: 'cockpit', victoryIdx: idx }
            });
        });

        (Array.isArray(app.schedule) ? app.schedule : []).forEach((ev, idx) => {
            if (!ev || !ev.title) return;
            const mid = 'schedule:' + (ev.id || idx);
            const isMeeting = /r[ée]union|appel|call|client|rdv|meeting|point/i.test(ev.title + ' ' + (ev.desc || ''));
            addNode({
                id: mid,
                title: `${ev.time ? '[' + ev.time + '] ' : ''}${ev.title}`,
                description: ev.desc || 'Créneau planifié dans l’agenda',
                type: isMeeting ? 'meeting' : 'task',
                category: isMeeting ? 'Réunion Agenda' : 'Créneau Agenda',
                tags: [isMeeting ? 'reunion' : 'creneau', 'agenda'],
                folder_id: 'fld_pro',
                created_at: baseDateIso,
                updated_at: baseDateIso,
                content_reference: { module: 'agenda', dateStr: app.currentDate, scheduleId: ev.id }
            });
        });

        // 5. Habitudes (app.habits) -> reliées à leurs Piliers
        (Array.isArray(app.habits) ? app.habits : []).forEach((hb) => {
            if (!hb || !hb.name) return;
            const hid = 'habit:' + hb.id;
            addNode({
                id: hid,
                title: `${hb.emoji ? hb.emoji + ' ' : ''}${hb.name}`,
                description: hb.description || hb.note || `Habitude suivie — Série actuelle : ${hb.streak || 0} jours.`,
                type: 'concept',
                category: 'Habitude & Discipline',
                tags: ['habitude', 'discipline'],
                folder_id: 'fld_perso',
                created_at: '2026-11-15T07:00:00.000Z',
                updated_at: baseDateIso,
                content_reference: { module: 'devperso', subtab: 'habits', habitId: hb.id }
            });
            if (hb.pillar) {
                const pk = stripAccents(hb.pillar.toLowerCase());
                if (pillarByName.has(pk)) {
                    addEdge(hid, pillarByName.get(pk), 'renforce le pilier', 'structural', 1.0);
                }
            }
        });

        // --- B. Carnet d'Inspiration / Idées (todo-kanban.js) ---
        const sparks = safeJsonLS('my_reality_todo_inspirations_v1');
        (Array.isArray(sparks) ? sparks : []).forEach((sp) => {
            if (!sp || !sp.text) return;
            const sid = 'idea:' + sp.id;
            addNode({
                id: sid,
                title: sp.text.length > 68 ? sp.text.slice(0, 65) + '…' : sp.text,
                description: sp.text,
                type: sp.tag === 'Principe' ? 'concept' : 'idea',
                category: sp.tag || 'Carnet d’Inspiration',
                tags: ['inspiration', String(sp.tag || 'idee').toLowerCase()],
                folder_id: 'fld_idees',
                created_at: (sp.date || '2026-12-10') + 'T10:00:00.000Z',
                updated_at: (sp.date || '2026-12-10') + 'T10:00:00.000Z',
                content_reference: { module: 'todo', view: 'inspiration', sparkId: sp.id }
            });
        });

        // --- C. Stockage Principal / Cloud Vault (Fichiers PDF, Images, Vidéos, Contacts, Entreprises, Ressources) ---
        // RESPECT STRICT DE LA CONFIDENTIALITÉ : on n'extrait JAMAIS `vault.entries` (coffre chiffré AES-GCM) !
        const vault = (global.MRVault && global.MRVault.state) || safeJsonLS('my_reality_vault_v1');
        const companyNodeByName = new Map();

        function ensureCompanyNode(companyName, createdAt) {
            const clean = String(companyName || '').trim();
            if (!clean) return null;
            const key = stripAccents(clean.toLowerCase());
            if (companyNodeByName.has(key)) return companyNodeByName.get(key);
            const cid = 'company:' + key.replace(/\W+/g, '_');
            addNode({
                id: cid,
                title: clean,
                description: `Entreprise enregistrée dans l’écosystème My Reality.`,
                type: 'company',
                category: 'Entreprise',
                tags: ['entreprise', 'b2b'],
                folder_id: 'fld_entreprise',
                created_at: createdAt || '2026-11-20T09:00:00.000Z',
                updated_at: createdAt || baseDateIso,
                content_reference: { module: 'vault', view: 'contacts', company: clean }
            });
            companyNodeByName.set(key, cid);
            return cid;
        }

        if (vault && typeof vault === 'object') {
            // Contacts + Entreprises associées
            (Array.isArray(vault.contacts) ? vault.contacts : []).forEach((c) => {
                if (!c || c.trashedAt) return;
                const fullName = [c.first, c.last].filter(Boolean).join(' ').trim() || c.email || 'Contact';
                const ctcId = 'contact:' + c.id;
                const cIso = c.createdAt ? new Date(c.createdAt).toISOString() : baseDateIso;
                addNode({
                    id: ctcId,
                    title: fullName,
                    description: [c.role, c.company, c.email, c.phone, c.notes].filter(Boolean).join(' · '),
                    type: 'contact',
                    category: c.group || 'Contacts',
                    tags: ['contact', ...(Array.isArray(c.tags) ? c.tags : [])],
                    folder_id: 'fld_entreprise',
                    favorite: !!c.fav,
                    created_at: cIso,
                    updated_at: cIso,
                    content_reference: { module: 'vault', view: 'contacts', contactId: c.id }
                });
                if (c.company) {
                    const compId = ensureCompanyNode(c.company, cIso);
                    if (compId) addEdge(ctcId, compId, 'travaille chez', 'structural', 1.0);
                }
            });

            // Fichiers & Documents PDF
            (Array.isArray(vault.files) ? vault.files : []).forEach((f) => {
                if (!f || f.trashedAt) return;
                if (st.settings.privacyExcludeLockedVault && f.locked) return;
                const fid = 'file:' + f.id;
                const mime = String(f.type || f.mime || '').toLowerCase();
                const name = f.name || f.title || 'Document';
                const isImg = mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(name);
                const isVid = mime.startsWith('video/') || /\.(mp4|webm|mov|mkv)$/i.test(name);
                const fIso = f.createdAt ? new Date(f.createdAt).toISOString() : baseDateIso;
                addNode({
                    id: fid,
                    title: name,
                    description: f.notes || f.desc || `Fichier stocké dans Stockage principal (${f.size ? Math.round(f.size / 1024) + ' Ko' : 'Document'})`,
                    type: isImg ? 'image' : (isVid ? 'video' : 'document'),
                    category: isImg ? 'Image' : (isVid ? 'Vidéo' : 'Document PDF / Fichier'),
                    tags: Array.isArray(f.tags) ? f.tags : ['stockage', isImg ? 'image' : (isVid ? 'video' : 'pdf')],
                    folder_id: 'fld_documents',
                    favorite: !!f.fav,
                    created_at: fIso,
                    updated_at: fIso,
                    content_reference: { module: 'vault', view: 'files', fileId: f.id }
                });
            });

            // Médias Galerie (Images & Vidéos)
            (Array.isArray(vault.media) ? vault.media : []).forEach((m) => {
                if (!m || m.trashedAt) return;
                if (st.settings.privacyExcludeLockedVault && m.locked) return;
                const mid = 'media:' + m.id;
                const isVid = String(m.kind || m.type || '').includes('video');
                const mIso = m.createdAt ? new Date(m.createdAt).toISOString() : baseDateIso;
                addNode({
                    id: mid,
                    title: m.name || m.title || (isVid ? 'Vidéo Galerie' : 'Image Galerie'),
                    description: m.caption || m.notes || 'Média enregistré dans le Stockage principal',
                    type: isVid ? 'video' : 'image',
                    category: isVid ? 'Vidéo' : 'Image',
                    tags: Array.isArray(m.tags) ? m.tags : [isVid ? 'video' : 'photo'],
                    folder_id: 'fld_documents',
                    favorite: !!m.fav,
                    created_at: mIso,
                    updated_at: mIso,
                    content_reference: { module: 'vault', view: 'photos', mediaId: m.id }
                });
            });

            // Ressources & Bibliothèque de recherche
            (Array.isArray(vault.resources) ? vault.resources : []).forEach((r) => {
                if (!r || !r.title) return;
                const rid = 'resource:' + r.id;
                const rIso = r.createdAt ? new Date(r.createdAt).toISOString() : baseDateIso;
                addNode({
                    id: rid,
                    title: r.title,
                    description: [r.type, r.status, r.notes, r.url].filter(Boolean).join(' · '),
                    type: r.type === 'Livre' ? 'concept' : 'document',
                    category: r.type || 'Ressource',
                    tags: ['ressource', ...(Array.isArray(r.tags) ? r.tags : [])],
                    folder_id: 'fld_formation',
                    created_at: rIso,
                    updated_at: rIso,
                    content_reference: { module: 'vault', view: 'resources', resourceId: r.id }
                });
            });
        }

        // --- D. CRM Studio Enterprise (my_reality_saas_crm_studio_v3) ---
        const crmStore = safeJsonLS('my_reality_saas_crm_studio_v3');
        if (crmStore && Array.isArray(crmStore.pages)) {
            crmStore.pages.forEach((page) => {
                if (!page) return;
                const pageNodeId = 'crmpage:' + page.id;
                addNode({
                    id: pageNodeId,
                    title: 'CRM · ' + (page.name || 'Espace CRM'),
                    description: `Architecture CRM modulaire (${(page.blocks || []).length} blocs actifs).`,
                    type: 'crm',
                    category: 'Espace CRM',
                    tags: ['crm', 'pipeline'],
                    folder_id: 'fld_entreprise',
                    created_at: '2026-12-05T10:00:00.000Z',
                    updated_at: baseDateIso,
                    content_reference: { module: 'crm', pageId: page.id }
                });
                (Array.isArray(page.blocks) ? page.blocks : []).forEach((blk) => {
                    if (!blk) return;
                    const bid = `crmblk:${page.id}:${blk.id}`;
                    addNode({
                        id: bid,
                        title: blk.title || blk.type || 'Bloc CRM',
                        description: blk.subtitle || `Module CRM (${blk.catLabel || 'Métier'})`,
                        type: 'crm',
                        category: blk.catLabel || 'Bloc CRM',
                        tags: ['crm', stripAccents(String(blk.catId || 'vente').toLowerCase())],
                        folder_id: 'fld_entreprise',
                        created_at: '2026-12-05T10:00:00.000Z',
                        updated_at: baseDateIso,
                        content_reference: { module: 'crm', pageId: page.id, blockId: blk.id }
                    });
                    addEdge(bid, pageNodeId, 'composant CRM de', 'structural', 1.0);
                });
                (Array.isArray(page.links) ? page.links : []).forEach((lnk) => {
                    if (!lnk || !lnk.from || !lnk.to) return;
                    addEdge(`crmblk:${page.id}:${lnk.from}`, `crmblk:${page.id}:${lnk.to}`, lnk.label || 'flux CRM', 'explicit', 1.0);
                });
            });
        }

        // --- E. Journal de Gratitude, Décisions & Introspection ---
        const grat = safeJsonLS('my_reality_gratitude_journal_v1');
        if (grat && grat.entries && typeof grat.entries === 'object') {
            Object.keys(grat.entries).sort().slice(-30).forEach((dateKey) => {
                const ent = grat.entries[dateKey];
                if (!ent || typeof ent !== 'object') return;
                const dIso = dateKey + 'T20:00:00.000Z';
                if (ent.hardDecision && String(ent.hardDecision).trim()) {
                    addNode({
                        id: 'decision:' + dateKey,
                        title: String(ent.hardDecision).trim().slice(0, 80),
                        description: `Décision stratégique du ${dateKey} : ${ent.hardDecision}`,
                        type: 'decision',
                        category: 'Décision Radicale',
                        tags: ['decision', 'strategie'],
                        folder_id: 'fld_pro',
                        created_at: dIso,
                        updated_at: dIso,
                        content_reference: { module: 'devperso', subtab: 'gratitude', date: dateKey }
                    });
                }
                if (ent.doBetter && String(ent.doBetter).trim()) {
                    addNode({
                        id: 'improve:' + dateKey,
                        title: '+1% · ' + String(ent.doBetter).trim().slice(0, 72),
                        description: `Axe d'amélioration quotidienne (${dateKey}) : ${ent.doBetter}`,
                        type: 'concept',
                        category: 'Amélioration +1%',
                        tags: ['amelioration', 'gratitude'],
                        folder_id: 'fld_perso',
                        created_at: dIso,
                        updated_at: dIso,
                        content_reference: { module: 'devperso', subtab: 'gratitude', date: dateKey }
                    });
                }
            });
        }

        // --- F. Conversations Assistant IA Mathias (Insights IA) ---
        const chatStore = safeJsonLS('lifeos_ollama_chat_v1');
        if (chatStore && Array.isArray(chatStore.threads)) {
            chatStore.threads.slice(0, 15).forEach((th) => {
                if (!th || !Array.isArray(th.messages) || th.messages.length === 0) return;
                const aid = 'ai_thread:' + th.id;
                const lastMsg = th.messages[th.messages.length - 1];
                addNode({
                    id: aid,
                    title: th.title || 'Analyse IA Mathias',
                    description: String(lastMsg && lastMsg.content || '').slice(0, 300),
                    type: 'ai_insight',
                    category: 'Intelligence Artificielle',
                    tags: ['ia', 'mathias'],
                    folder_id: 'fld_recherche',
                    created_at: th.updatedAt ? new Date(th.updatedAt).toISOString() : baseDateIso,
                    updated_at: th.updatedAt ? new Date(th.updatedAt).toISOString() : baseDateIso,
                    content_reference: { module: 'chatbot', threadId: th.id }
                });
            });
        }

        // --- G. Nœuds créés manuellement dans le Knowledge Graph ---
        (Array.isArray(st.customNodes) ? st.customNodes : []).forEach((cn) => {
            addNode(Object.assign({}, cn, { isCustom: true }));
        });

        // --- H. Relations structurelles de co-appartenance intelligente (tags partagés & mentions d'entreprises/projets) ---
        const allNodes = Array.from(nodesMap.values()).filter(n => !n.archived || true);
        const tagBuckets = new Map();
        allNodes.forEach((n) => {
            (n.tags || []).forEach((tg) => {
                const clean = stripAccents(tg.toLowerCase());
                if (clean === 'todo' || clean === 'note' || clean === 'projet' || clean === 'stockage') return;
                if (!tagBuckets.has(clean)) tagBuckets.set(clean, []);
                tagBuckets.get(clean).push(n.id);
            });
        });
        for (const [tg, ids] of tagBuckets.entries()) {
            if (ids.length >= 2 && ids.length <= 14) {
                for (let i = 1; i < ids.length; i++) {
                    addEdge(ids[0], ids[i], `tag #${tg}`, 'structural', 0.95);
                }
            }
        }

        // Mention directe du nom d'une entreprise ou d'un projet dans le titre/description d'une note, tâche ou document
        const companyEntries = Array.from(companyNodeByName.entries()).filter(([name]) => name.length >= 4);
        allNodes.forEach((n) => {
            const hay = stripAccents((n.title + ' ' + n.description).toLowerCase());
            companyEntries.forEach(([compName, compId]) => {
                if (n.id !== compId && hay.includes(compName)) {
                    addEdge(n.id, compId, 'mentionne l’entreprise', 'structural', 0.96);
                }
            });
            projectNodeIds.forEach((pr) => {
                const shortTitle = stripAccents(pr.title).slice(0, 22);
                if (shortTitle.length >= 6 && n.id !== pr.id && !n.id.startsWith('workflow:') && hay.includes(shortTitle)) {
                    addEdge(n.id, pr.id, 'lié au projet', 'structural', 0.94);
                }
            });
        });

        // --- I. Relations explicites enregistrées par l'utilisateur ---
        (Array.isArray(st.explicitEdges) ? st.explicitEdges : []).forEach((ee) => {
            if (!ee || !ee.source_node_id || !ee.target_node_id) return;
            addEdge(
                ee.source_node_id,
                ee.target_node_id,
                ee.relationship_type || 'lié à',
                ee.origin || 'explicit',
                ee.confidence != null ? ee.confidence : 1.0,
                ee.metadata || {},
                ee.id,
                ee.created_at
            );
        });

        // --- J. Calcul des embeddings vectoriels 128D + Suggestions Sémantiques IA (Niveau 3) ---
        allNodes.forEach((n) => {
            n._embedding = computeEmbedding(
                n.title + ' ' + n.description + ' ' + (n.metadata && n.metadata.fullText ? n.metadata.fullText : ''),
                n.tags,
                n.category
            );
        });

        const aiSuggestions = [];
        if (st.settings.privacyAllowAiAnalysis && allNodes.length >= 2) {
            const existingUndirected = new Set();
            edgesMap.forEach((e) => {
                const k = e.source_node_id < e.target_node_id
                    ? `${e.source_node_id}::${e.target_node_id}`
                    : `${e.target_node_id}::${e.source_node_id}`;
                existingUndirected.add(k);
            });

            // Échantillonnage borné si > 900 nœuds pour garantir < 20 ms
            const maxScan = Math.min(allNodes.length, 450);
            const minConf = st.settings.aiMinConfidence || 0.64;

            for (let i = 0; i < maxScan; i++) {
                const a = allNodes[i];
                if (a.archived) continue;
                for (let j = i + 1; j < maxScan; j++) {
                    const b = allNodes[j];
                    if (b.archived) continue;
                    const pairKey = a.id < b.id ? `${a.id}::${b.id}` : `${b.id}::${a.id}`;
                    if (existingUndirected.has(pairKey)) continue;
                    if (st.rejectedAiPairs && st.rejectedAiPairs[pairKey]) continue;

                    const sim = cosineSimilarity(a._embedding, b._embedding);
                    if (sim >= minConf) {
                        const sharedConcepts = findSharedConceptsExplanation(a, b);
                        aiSuggestions.push({
                            id: 'aisug_' + hashStr(pairKey, 2166136261).toString(36),
                            pairKey,
                            source_node_id: a.id,
                            target_node_id: b.id,
                            sourceTitle: a.title,
                            targetTitle: b.title,
                            relationship_type: inferSemanticRelationLabel(a, b),
                            origin: 'ai_semantic',
                            confidence: Number(sim.toFixed(2)),
                            reason: sharedConcepts
                        });
                    }
                }
            }
            aiSuggestions.sort((x, y) => y.confidence - x.confidence);
            if (aiSuggestions.length > 45) aiSuggestions.length = 45;

            // Si l'utilisateur active l'aperçu des liens IA sur le graphe, afficher les meilleures propositions en pointillés
            if (st.settings.showAiSuggestedEdgesOnGraph) {
                aiSuggestions.slice(0, 28).forEach((sug) => {
                    addEdge(sug.source_node_id, sug.target_node_id, sug.relationship_type, 'ai_semantic', sug.confidence, {
                        suggested: true,
                        pairKey: sug.pairKey,
                        reason: sug.reason
                    }, sug.id);
                });
            }
        }

        const edges = Array.from(edgesMap.values());

        // --- K. Détection automatique des Clusters (Algorithme de Louvain) ---
        const clusters = detectClustersLouvain(allNodes, edges, st.clusterOverrides || {});

        return {
            nodes: allNodes,
            edges,
            clusters,
            aiSuggestions,
            folders: st.folders,
            settings: st.settings
        };
    }

    function inferSemanticRelationLabel(a, b) {
        if (a.type === 'task' && b.type === 'project') return 'contribue potentiellement à';
        if (b.type === 'task' && a.type === 'project') return 'inclut potentiellement';
        if (a.type === 'idea' || b.type === 'idea') return 'inspire / prolonge';
        if (a.type === 'decision' || b.type === 'decision') return 'impacte la décision';
        if (a.type === 'document' || b.type === 'document') return 'documente le même sujet';
        return 'proximité sémantique';
    }

    function findSharedConceptsExplanation(a, b) {
        const tokA = new Set(tokenize(a.title + ' ' + a.description));
        const tokB = new Set(tokenize(b.title + ' ' + b.description));
        const sharedWords = [];
        tokA.forEach((w) => { if (tokB.has(w) && sharedWords.length < 3) sharedWords.push(w); });
        if (sharedWords.length) {
            return `Concepts partagés : « ${sharedWords.join(', ')} »`;
        }
        const themes = ['Finances & Revenus', 'Santé & Énergie', 'Entreprise & CRM', 'Focus & Exécution', 'Maîtrise Mentale', 'Produit & Tech', 'Formation & Savoir'];
        for (let c = 0; c < SEMANTIC_CONCEPTS.length; c++) {
            const grp = SEMANTIC_CONCEPTS[c];
            const hitA = Array.from(tokA).some(t => grp.some(g => t.startsWith(g)));
            const hitB = Array.from(tokB).some(t => grp.some(g => t.startsWith(g)));
            if (hitA && hitB) return `Thématique sémantique commune : ${themes[c] || 'Domaine connexe'}`;
        }
        return 'Convergence vectorielle détectée sur le sens global';
    }

    // ==========================================================================
    // 4. CLUSTERING INTELLIGENT DE LOUVAIN (MAXIMISATION DE MODULARITÉ ΔQ)
    // ==========================================================================
    function detectClustersLouvain(nodes, edges, overrides) {
        const n = nodes.length;
        if (n === 0) return [];

        const idxById = new Map();
        nodes.forEach((nd, i) => idxById.set(nd.id, i));

        const adj = Array.from({ length: n }, () => []);
        const degree = new Float64Array(n);
        let m2 = 0; // 2 * somme des poids des arêtes

        edges.forEach((e) => {
            const u = idxById.get(e.source_node_id);
            const v = idxById.get(e.target_node_id);
            if (u === undefined || v === undefined || u === v) return;
            const w = e.origin === 'ai_semantic' ? (e.confidence * 0.65) : 1.0;
            adj[u].push({ to: v, w });
            adj[v].push({ to: u, w });
            degree[u] += w;
            degree[v] += w;
            m2 += 2 * w;
        });

        const comm = new Int32Array(n);
        const sigmaTot = new Float64Array(n);
        for (let i = 0; i < n; i++) {
            comm[i] = i;
            sigmaTot[i] = degree[i];
        }

        // Optimisation gloutonne de modularité (Louvain)
        if (m2 > 0) {
            const maxPasses = 10;
            for (let pass = 0; pass < maxPasses; pass++) {
                let moved = false;
                for (let i = 0; i < n; i++) {
                    if (degree[i] === 0) continue;
                    const oldC = comm[i];
                    const ki = degree[i];
                    sigmaTot[oldC] -= ki;

                    // Calcul des poids k_{i, in} vers chaque communauté voisine
                    const neighWeights = new Map();
                    const list = adj[i];
                    for (let j = 0; j < list.length; j++) {
                        const nb = list[j];
                        const c = comm[nb.to];
                        neighWeights.set(c, (neighWeights.get(c) || 0) + nb.w);
                    }

                    let bestC = oldC;
                    const kiOld = neighWeights.get(oldC) || 0;
                    let bestGain = kiOld - (sigmaTot[oldC] * ki) / m2;

                    for (const [candC, kiIn] of neighWeights.entries()) {
                        const gain = kiIn - (sigmaTot[candC] * ki) / m2;
                        if (gain > bestGain + 1e-9) {
                            bestGain = gain;
                            bestC = candC;
                        }
                    }

                    comm[i] = bestC;
                    sigmaTot[bestC] += ki;
                    if (bestC !== oldC) moved = true;
                }
                if (!moved) break;
            }
        }

        // Regroupement des communautés non isolées vs nœuds isolés
        const groups = new Map();
        for (let i = 0; i < n; i++) {
            const nd = nodes[i];
            nd._degree = adj[i].length;
            if (adj[i].length === 0) {
                nd.clusterId = 'cluster_isolated';
                continue;
            }
            const c = comm[i];
            if (!groups.has(c)) groups.set(c, []);
            groups.get(c).push(i);
        }

        const sortedGroups = Array.from(groups.values()).sort((a, b) => b.length - a.length);
        const clusters = [];

        sortedGroups.forEach((memberIndices, rank) => {
            // Identifiant stable basé sur le nœud hub principal du groupe
            let hubIdx = memberIndices[0];
            memberIndices.forEach((idx) => {
                if (degree[idx] > degree[hubIdx]) hubIdx = idx;
            });
            const hubNode = nodes[hubIdx];
            const clusterKey = 'cl_' + hashStr(hubNode.id, 2166136261).toString(36);
            const ov = overrides[clusterKey] || {};
            const color = ov.color || CLUSTER_PALETTE[rank % CLUSTER_PALETTE.length];

            // Comptage des connexions internes
            const memberSet = new Set(memberIndices);
            let internalEdges = 0;
            memberIndices.forEach((u) => {
                adj[u].forEach((nb) => { if (nb.to > u && memberSet.has(nb.to)) internalEdges++; });
                nodes[u].clusterId = clusterKey;
                nodes[u].clusterColor = color;
            });

            // Nom & résumé IA automatiques basés sur le hub et les termes dominants
            const autoName = buildAutoClusterName(memberIndices.map(idx => nodes[idx]), hubNode);
            const autoDesc = buildAutoClusterSummary(memberIndices.map(idx => nodes[idx]), internalEdges);

            clusters.push({
                id: clusterKey,
                user_id: CURRENT_USER_ID,
                name: ov.name || autoName,
                description: ov.description || autoDesc,
                color,
                nodeCount: memberIndices.length,
                edgeCount: internalEdges,
                hubNodeId: hubNode.id,
                nodeIds: memberIndices.map(idx => nodes[idx].id),
                created_at: hubNode.created_at,
                updated_at: nowIso()
            });
        });

        // Couleur blanc/argent doux pour les nœuds périphériques isolés (comme l'anneau externe de la capture Obsidian)
        nodes.forEach((nd) => {
            if (nd.clusterId === 'cluster_isolated') {
                nd.clusterColor = '#DCE1EB';
            }
        });

        return clusters;
    }

    function buildAutoClusterName(memberNodes, hubNode) {
        if (memberNodes.length === 1) return hubNode.title.slice(0, 28);
        const freq = new Map();
        memberNodes.forEach((nd) => {
            tokenize(nd.title + ' ' + nd.category).forEach((w) => {
                freq.set(w, (freq.get(w) || 0) + 1);
            });
        });
        const top = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]);
        const shortHub = hubNode.title.replace(/^\[[^\]]+\]\s*/, '').slice(0, 26);
        if (shortHub.length >= 4) return shortHub;
        if (top.length) return top.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' & ');
        return 'Groupe de connaissances';
    }

    function buildAutoClusterSummary(memberNodes, edgeCount) {
        const types = {};
        memberNodes.forEach((n) => { types[TYPE_LABELS[n.type] || n.type] = (types[TYPE_LABELS[n.type] || n.type] || 0) + 1; });
        const parts = Object.entries(types).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${v} ${k.toLowerCase()}${v > 1 ? 's' : ''}`);
        return `${memberNodes.length} éléments (${parts.join(', ')}) reliés par ${edgeCount} connexion${edgeCount > 1 ? 's' : ''}.`;
    }

    // ==========================================================================
    // 5. ANALYSE THÉORIE DES GRAPHES (DEGREE, BRANDES BETWEENNESS, CLOSENESS, REDONDANCES)
    // ==========================================================================
    function computeNetworkAnalytics(nodes, edges, clusters) {
        const n = nodes.length;
        const idxById = new Map();
        nodes.forEach((nd, i) => idxById.set(nd.id, i));
        const adj = Array.from({ length: n }, () => []);
        const relTypeCounts = {};

        edges.forEach((e) => {
            const u = idxById.get(e.source_node_id);
            const v = idxById.get(e.target_node_id);
            if (u === undefined || v === undefined || u === v) return;
            adj[u].push(v);
            adj[v].push(u);
            const rt = e.relationship_type || 'lié à';
            relTypeCounts[rt] = (relTypeCounts[rt] || 0) + 1;
        });

        // 1. Degree Centrality
        const degreeCent = new Float64Array(n);
        const denom = Math.max(1, n - 1);
        for (let i = 0; i < n; i++) degreeCent[i] = adj[i].length / denom;

        // 2. Composantes connexes + Isolés
        const compId = new Int32Array(n).fill(-1);
        const components = [];
        const isolatedNodes = [];
        for (let i = 0; i < n; i++) {
            if (adj[i].length === 0) isolatedNodes.push(nodes[i]);
            if (compId[i] !== -1) continue;
            const cid = components.length;
            const queue = [i];
            compId[i] = cid;
            let head = 0;
            while (head < queue.length) {
                const u = queue[head++];
                const list = adj[u];
                for (let j = 0; j < list.length; j++) {
                    const w = list[j];
                    if (compId[w] === -1) {
                        compId[w] = cid;
                        queue.push(w);
                    }
                }
            }
            components.push(queue.length);
        }

        // 3. Brandes' Betweenness Centrality + Harmonic Closeness Centrality
        // (Échantillonnage exact sur tous les sommets jusqu'à 450 nœuds, pivots échantillonnés au-delà pour rester instantané)
        const betweenness = new Float64Array(n);
        const closeness = new Float64Array(n);
        const maxSources = Math.min(n, 380);
        const step = Math.max(1, Math.floor(n / Math.max(1, maxSources)));

        for (let s = 0; s < n; s += step) {
            const stack = [];
            const pred = Array.from({ length: n }, () => []);
            const sigma = new Float64Array(n);
            const dist = new Int32Array(n).fill(-1);
            sigma[s] = 1;
            dist[s] = 0;
            const q = [s];
            let qh = 0;

            let harmonicSum = 0;
            while (qh < q.length) {
                const v = q[qh++];
                stack.push(v);
                if (v !== s && dist[v] > 0) harmonicSum += 1 / dist[v];
                const list = adj[v];
                for (let j = 0; j < list.length; j++) {
                    const w = list[j];
                    if (dist[w] < 0) {
                        q.push(w);
                        dist[w] = dist[v] + 1;
                    }
                    if (dist[w] === dist[v] + 1) {
                        sigma[w] += sigma[v];
                        pred[w].push(v);
                    }
                }
            }
            closeness[s] = denom > 0 ? (harmonicSum / denom) : 0;

            const delta = new Float64Array(n);
            while (stack.length) {
                const w = stack.pop();
                const pw = pred[w];
                for (let j = 0; j < pw.length; j++) {
                    const v = pw[j];
                    if (sigma[w] > 0) {
                        delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]);
                    }
                }
                if (w !== s) betweenness[w] += delta[w];
            }
        }

        const scaleFactor = n > 2 ? (step / ((n - 1) * (n - 2))) : 1;
        for (let i = 0; i < n; i++) {
            betweenness[i] *= scaleFactor;
            nodes[i]._metrics = {
                degree: adj[i].length,
                degreeCentrality: Number(degreeCent[i].toFixed(3)),
                betweenness: Number(betweenness[i].toFixed(4)),
                closeness: Number(closeness[i].toFixed(3))
            };
        }

        // 4. Détection des informations potentiellement redondantes (cosinus >= 0.86)
        const redundancies = [];
        const scanLim = Math.min(n, 350);
        for (let i = 0; i < scanLim; i++) {
            for (let j = i + 1; j < scanLim; j++) {
                if (!nodes[i]._embedding || !nodes[j]._embedding) continue;
                const sim = cosineSimilarity(nodes[i]._embedding, nodes[j]._embedding);
                if (sim >= 0.86) {
                    redundancies.push({
                        nodeA: nodes[i],
                        nodeB: nodes[j],
                        similarity: Math.round(sim * 100)
                    });
                }
            }
        }
        redundancies.sort((a, b) => b.similarity - a.similarity);

        // 5. Groupes en croissance rapide (créés/modifiés sur les 14 derniers jours)
        const cutoff = Date.now() - 14 * 86400000;
        const growingClusters = (clusters || []).map((cl) => {
            const recentCount = cl.nodeIds.filter((id) => {
                const idx = idxById.get(id);
                if (idx === undefined) return false;
                const t = Date.parse(nodes[idx].updated_at || nodes[idx].created_at);
                return !isNaN(t) && t >= cutoff;
            }).length;
            return { cluster: cl, recentCount, growthPct: Math.round((recentCount / Math.max(1, cl.nodeCount)) * 100) };
        }).sort((a, b) => b.recentCount - a.recentCount);

        const topHubs = nodes.slice().sort((a, b) => (b._metrics.degree - a._metrics.degree)).slice(0, 8);
        const topBridges = nodes.slice().sort((a, b) => (b._metrics.betweenness - a._metrics.betweenness)).slice(0, 8);
        const topCloseness = nodes.slice().sort((a, b) => (b._metrics.closeness - a._metrics.closeness)).slice(0, 8);
        const topRelations = Object.entries(relTypeCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

        return {
            nodeCount: n,
            edgeCount: edges.length,
            clusterCount: (clusters || []).length,
            componentCount: components.length,
            largestComponentSize: components.length ? Math.max(...components) : 0,
            isolatedNodes,
            topHubs,
            topBridges,
            topCloseness,
            topRelations,
            growingClusters: growingClusters.slice(0, 6),
            redundancies: redundancies.slice(0, 8)
        };
    }

    // ==========================================================================
    // 6. RECHERCHE UNIVERSELLE (CLASSIQUE + SÉMANTIQUE VECTORIELLE)
    // ==========================================================================
    function searchGraph(nodes, query, mode) {
        const q = String(query || '').trim();
        if (!q) return [];
        const qNorm = stripAccents(q.toLowerCase());

        if (mode === 'semantic') {
            const qVec = computeEmbedding(q, [], '');
            const scored = [];
            for (let i = 0; i < nodes.length; i++) {
                const nd = nodes[i];
                const vecSim = nd._embedding ? cosineSimilarity(qVec, nd._embedding) : 0;
                const hay = stripAccents((nd.title + ' ' + nd.description + ' ' + nd.tags.join(' ')).toLowerCase());
                const lexBoost = hay.includes(qNorm) ? 0.28 : 0;
                const score = Math.min(0.99, vecSim + lexBoost);
                if (score >= 0.22) {
                    scored.push({ node: nd, score: Math.round(score * 100) });
                }
            }
            scored.sort((a, b) => b.score - a.score);
            return scored.slice(0, 25);
        }

        // Recherche classique (titre, contenu, tags, catégorie, type)
        const terms = qNorm.split(/\s+/).filter(Boolean);
        const results = [];
        for (let i = 0; i < nodes.length; i++) {
            const nd = nodes[i];
            const titleN = stripAccents(nd.title.toLowerCase());
            const descN = stripAccents((nd.description + ' ' + (nd.metadata && nd.metadata.fullText || '')).toLowerCase());
            const tagsN = stripAccents(nd.tags.join(' ').toLowerCase());
            const catN = stripAccents((nd.category + ' ' + (TYPE_LABELS[nd.type] || '')).toLowerCase());
            const all = `${titleN} ${tagsN} ${catN} ${descN}`;

            if (!terms.every(t => all.includes(t))) continue;
            let score = 60;
            if (titleN === qNorm) score = 100;
            else if (titleN.startsWith(qNorm)) score = 95;
            else if (titleN.includes(qNorm)) score = 88;
            else if (tagsN.includes(qNorm)) score = 80;
            results.push({ node: nd, score });
        }
        results.sort((a, b) => b.score - a.score);
        return results.slice(0, 25);
    }

    // ==========================================================================
    // 7. MUTATIONS CRUD & ÉCRITURE BIDIRECTIONNELLE VERS LES MODULES D'ORIGINE
    // ==========================================================================
    function createKnowledgeItem(payload) {
        const st = loadPersisted();
        const type = payload.type || 'note';
        const title = String(payload.title || '').trim();
        if (!title) return null;
        const description = String(payload.description || '').trim();
        const tags = Array.isArray(payload.tags)
            ? payload.tags
            : String(payload.tags || '').split(',').map(s => s.trim()).filter(Boolean);
        const folderId = payload.folder_id || inferFolderForType(type, '');
        const now = nowIso();

        // Pont d'écriture réelle dans les modules natifs My Reality !
        if (type === 'note' && typeof global.createNotePageWith === 'function' && payload.syncNative !== false) {
            const page = global.createNotePageWith(title, '📝 Notes', {
                content: `<p>${description.replace(/</g, '&lt;') || title}</p>`
            });
            if (page && page.id) {
                const nid = 'note:' + page.id;
                st.nodeOverrides[nid] = { folder_id: folderId, tags, updated_at: now };
                savePersisted(`Création note « ${title} »`);
                return nid;
            }
        }

        if (type === 'task' && typeof global.getAppData === 'function' && payload.syncNative !== false) {
            const app = global.getAppData();
            if (app) {
                if (!Array.isArray(app.generalTodos)) app.generalTodos = [];
                const tidNum = Date.now();
                app.generalTodos.unshift({
                    id: tidNum,
                    text: title,
                    description,
                    done: false,
                    priority: 'normal',
                    createdAt: now
                });
                if (typeof global.saveToStorage === 'function') global.saveToStorage();
                const nid = 'todo:' + tidNum;
                st.nodeOverrides[nid] = { folder_id: folderId, tags, updated_at: now };
                savePersisted(`Création tâche « ${title} »`);
                return nid;
            }
        }

        if (type === 'idea' && global.localStorage && payload.syncNative !== false) {
            const sparks = safeJsonLS('my_reality_todo_inspirations_v1') || [];
            const spId = uid('sp');
            sparks.unshift({
                id: spId,
                tag: 'Idée',
                text: description ? `${title} — ${description}` : title,
                date: now.slice(0, 10),
                converted: false
            });
            try { global.localStorage.setItem('my_reality_todo_inspirations_v1', JSON.stringify(sparks)); } catch (e) { }
            const nid = 'idea:' + spId;
            st.nodeOverrides[nid] = { folder_id: folderId, tags, updated_at: now };
            savePersisted(`Création idée « ${title} »`);
            return nid;
        }

        // Création dans KnowledgeNode persistant (Concept, Document, Décision, Contact, Nœud libre...)
        const id = uid('knode');
        st.customNodes.push({
            id,
            user_id: CURRENT_USER_ID,
            title,
            description,
            type,
            category: payload.category || TYPE_LABELS[type] || 'Connaissance',
            color: payload.color || (st.settings.typeColors && st.settings.typeColors[type]) || DEFAULT_TYPE_COLORS[type] || '#FFFFFF',
            tags,
            folder_id: folderId,
            favorite: !!payload.favorite,
            archived: false,
            created_at: now,
            updated_at: now,
            content_reference: { module: 'kg', refId: id },
            metadata: payload.metadata || {}
        });
        savePersisted(`Création connaissance « ${title} » (${TYPE_LABELS[type] || type})`);
        return id;
    }

    function updateNodeOverride(nodeId, patch) {
        const st = loadPersisted();
        const id = String(nodeId);
        st.nodeOverrides[id] = Object.assign({}, st.nodeOverrides[id] || {}, patch, { updated_at: nowIso() });

        // Si c'est un customNode, mettre aussi à jour l'objet source
        const cn = st.customNodes.find(x => x.id === id);
        if (cn) Object.assign(cn, patch, { updated_at: nowIso() });
        savePersisted(`Mise à jour nœud ${id}`);
    }

    function deleteCustomOrArchiveNode(nodeId) {
        const st = loadPersisted();
        const id = String(nodeId);
        const idx = st.customNodes.findIndex(x => x.id === id);
        if (idx !== -1) {
            const removed = st.customNodes.splice(idx, 1)[0];
            st.explicitEdges = st.explicitEdges.filter(e => e.source_node_id !== id && e.target_node_id !== id);
            savePersisted(`Suppression nœud « ${removed.title} »`);
            return 'deleted';
        }
        // Pour un nœud issu d'un autre module, on l'archive proprement sans détruire la donnée métier d'origine
        st.nodeOverrides[id] = Object.assign({}, st.nodeOverrides[id] || {}, { archived: true, updated_at: nowIso() });
        savePersisted(`Archivage nœud ${id}`);
        return 'archived';
    }

    function createExplicitEdge(sourceId, targetId, relType, origin, confidence, meta) {
        if (!sourceId || !targetId || sourceId === targetId) return null;
        const st = loadPersisted();
        const existing = st.explicitEdges.find(e =>
            (e.source_node_id === sourceId && e.target_node_id === targetId) ||
            (e.source_node_id === targetId && e.target_node_id === sourceId)
        );
        if (existing) {
            existing.relationship_type = relType || existing.relationship_type;
            existing.origin = origin || existing.origin;
            if (typeof confidence === 'number') existing.confidence = confidence;
            savePersisted(`Modification relation ${existing.relationship_type}`);
            return existing;
        }
        const edge = {
            id: uid('kedge'),
            user_id: CURRENT_USER_ID,
            source_node_id: String(sourceId),
            target_node_id: String(targetId),
            relationship_type: String(relType || 'lié à').trim(),
            origin: origin || 'explicit',
            confidence: typeof confidence === 'number' ? confidence : 1.0,
            created_at: nowIso(),
            metadata: meta || {}
        };
        st.explicitEdges.push(edge);
        savePersisted(`Création relation « ${edge.relationship_type} »`);
        return edge;
    }

    function updateEdgeRelation(edgeId, newRelType) {
        const st = loadPersisted();
        const e = st.explicitEdges.find(x => x.id === edgeId);
        if (e) {
            e.relationship_type = String(newRelType || 'lié à').trim();
            savePersisted(`Renommage relation → « ${e.relationship_type} »`);
            return true;
        }
        return false;
    }

    function deleteEdgeById(edgeId, pairKeyIfAi) {
        const st = loadPersisted();
        const before = st.explicitEdges.length;
        st.explicitEdges = st.explicitEdges.filter(x => x.id !== edgeId);
        if (pairKeyIfAi) {
            st.rejectedAiPairs[pairKeyIfAi] = true;
        }
        savePersisted(`Suppression relation ${edgeId}`);
        return st.explicitEdges.length < before || !!pairKeyIfAi;
    }

    function acceptAiSuggestion(sug, customRelType) {
        if (!sug) return null;
        return createExplicitEdge(
            sug.source_node_id,
            sug.target_node_id,
            customRelType || sug.relationship_type || 'proximité sémantique',
            'ai_semantic',
            sug.confidence,
            { validatedByUser: true, reason: sug.reason, validatedAt: nowIso() }
        );
    }

    function rejectAiSuggestion(pairKey) {
        if (!pairKey) return;
        const st = loadPersisted();
        st.rejectedAiPairs[pairKey] = true;
        savePersisted(`Refus suggestion IA (${pairKey})`);
    }

    // Dossiers (création, sous-dossiers illimités, renommage, couleur, déplacement, suppression)
    function createFolder(name, parentId, color) {
        const clean = String(name || '').trim();
        if (!clean) return null;
        const st = loadPersisted();
        const fld = {
            id: uid('kfld'),
            name: clean,
            parentId: parentId || null,
            color: color || '#818cf8',
            collapsed: false
        };
        st.folders.push(fld);
        savePersisted(`Création dossier « ${clean} »`);
        return fld;
    }

    function updateFolder(folderId, patch) {
        const st = loadPersisted();
        const f = st.folders.find(x => x.id === folderId);
        if (!f) return false;
        // Empêcher un cycle parent -> enfant
        if (patch.parentId !== undefined) {
            let cur = patch.parentId;
            while (cur) {
                if (cur === folderId) return false;
                const p = st.folders.find(x => x.id === cur);
                cur = p ? p.parentId : null;
            }
        }
        Object.assign(f, patch);
        savePersisted(`Modification dossier « ${f.name} »`);
        return true;
    }

    function deleteFolder(folderId) {
        const st = loadPersisted();
        if (st.folders.length <= 1) return false;
        const target = st.folders.find(x => x.id === folderId);
        if (!target) return false;
        const fallbackId = target.parentId || (st.folders.find(x => x.id !== folderId)?.id) || 'fld_perso';
        // Rattacher les sous-dossiers au parent
        st.folders.forEach((f) => { if (f.parentId === folderId) f.parentId = target.parentId || null; });
        // Réaffecter les nœuds
        Object.keys(st.nodeOverrides).forEach((nid) => {
            if (st.nodeOverrides[nid].folder_id === folderId) st.nodeOverrides[nid].folder_id = fallbackId;
        });
        st.customNodes.forEach((cn) => { if (cn.folder_id === folderId) cn.folder_id = fallbackId; });
        st.folders = st.folders.filter(x => x.id !== folderId);
        savePersisted(`Suppression dossier « ${target.name} »`);
        return true;
    }

    function recordRecentNode(nodeId) {
        if (!nodeId) return;
        const st = loadPersisted();
        st.recentNodeIds = [nodeId, ...(st.recentNodeIds || []).filter(x => x !== nodeId)].slice(0, 30);
        savePersisted();
    }

    function updateClusterCustomization(clusterId, patch) {
        const st = loadPersisted();
        st.clusterOverrides[clusterId] = Object.assign({}, st.clusterOverrides[clusterId] || {}, patch);
        savePersisted(`Personnalisation cluster ${clusterId}`);
    }

    function updateSettings(patch) {
        const st = loadPersisted();
        if (patch.typeColors) {
            st.settings.typeColors = Object.assign({}, st.settings.typeColors, patch.typeColors);
            delete patch.typeColors;
        }
        Object.assign(st.settings, patch);
        savePersisted();
    }

    // Navigation directe vers le module d'origine d'un nœud réel
    function openNodeInOriginModule(node) {
        if (!node || !node.content_reference) return false;
        const ref = node.content_reference;
        if (typeof global.closeKnowledgeGraphDrawer === 'function') {
            global.closeKnowledgeGraphDrawer();
        }
        if (document.body && document.body.classList.contains('kg-fullscreen')) {
            document.body.classList.remove('kg-fullscreen');
        }

        if (ref.module === 'notes') {
            const app = typeof global.getAppData === 'function' ? global.getAppData() : null;
            if (app && app.notes && ref.pageId) app.notes.activePageId = ref.pageId;
            if (typeof global.switchTab === 'function') global.switchTab('tab-notes', true);
            if (typeof global.selectNotePage === 'function' && ref.pageId) {
                try { global.selectNotePage(ref.pageId); } catch (e) { }
            }
            return true;
        }
        if (ref.module === 'projects') {
            if (global.LP && global.LP.Store && ref.projectId) {
                try { global.LP.Store.setActive(ref.projectId); } catch (e) { }
            }
            if (typeof global.switchTab === 'function') global.switchTab('tab-projects', true);
            return true;
        }
        if (ref.module === 'todo') {
            if (typeof global.openCalendarGeneralTodo === 'function') global.openCalendarGeneralTodo(false);
            return true;
        }
        if (ref.module === 'agenda') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-agenda', true);
            return true;
        }
        if (ref.module === 'cockpit') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-cockpit', true);
            return true;
        }
        if (ref.module === 'vault') {
            if (global.MRVault && ref.view) {
                global.MRVault.U.view = ref.view;
            }
            if (typeof global.openGalleryDrawer === 'function') global.openGalleryDrawer();
            else if (typeof global.switchTab === 'function') global.switchTab('tab-gallery', true);
            return true;
        }
        if (ref.module === 'crm') {
            if (typeof global.openCrmPage === 'function') global.openCrmPage();
            return true;
        }
        if (ref.module === 'devperso') {
            if (ref.subtab && global.localStorage) {
                try { global.localStorage.setItem('my_reality_devperso_section_v1', ref.subtab); } catch (e) { }
            }
            if (typeof global.switchTab === 'function') global.switchTab('tab-devperso', true);
            return true;
        }
        if (ref.module === 'chatbot') {
            if (typeof global.openChatbotMainPage === 'function') global.openChatbotMainPage();
            return true;
        }
        return false;
    }

    // Générateur de benchmark non-destructif (100 / 1 000 / 10 000 nœuds en mémoire uniquement)
    function generateBenchmarkDataset(count) {
        const N = Math.max(100, Math.min(12000, Number(count) || 1000));
        const clusterCount = Math.min(12, Math.max(6, Math.round(Math.sqrt(N) / 3)));
        const types = Object.keys(DEFAULT_TYPE_COLORS);
        const nodes = new Array(N);
        const edges = [];

        for (let i = 0; i < N; i++) {
            const cIdx = i < Math.floor(N * 0.88) ? (i % clusterCount) : -1;
            const tp = types[i % types.length];
            const col = cIdx >= 0 ? CLUSTER_PALETTE[cIdx % CLUSTER_PALETTE.length] : '#DCE1EB';
            nodes[i] = {
                id: 'bench_' + i,
                user_id: CURRENT_USER_ID,
                title: cIdx >= 0 ? `Connaissance #${i + 1} (Cluster ${cIdx + 1})` : `Note périphérique #${i + 1}`,
                description: 'Nœud de test de charge haute performance (en mémoire, non sauvegardé).',
                type: tp,
                category: TYPE_LABELS[tp],
                color: DEFAULT_TYPE_COLORS[tp],
                clusterColor: col,
                clusterId: cIdx >= 0 ? ('bcl_' + cIdx) : 'cluster_isolated',
                tags: ['benchmark'],
                folder_id: 'fld_recherche',
                created_at: nowIso(),
                updated_at: nowIso(),
                _degree: 0,
                isBenchmark: true
            };
        }

        // Structure scale-free intra-cluster + ponts inter-clusters
        for (let i = clusterCount; i < Math.floor(N * 0.88); i++) {
            const cIdx = i % clusterCount;
            const hub = cIdx; // hub principal du cluster
            edges.push({
                id: 'be_' + edges.length,
                source_node_id: nodes[i].id,
                target_node_id: nodes[hub].id,
                relationship_type: 'lié au hub',
                origin: 'structural',
                confidence: 1
            });
            nodes[i]._degree++;
            nodes[hub]._degree++;

            if (i % 3 === 0 && i - clusterCount >= clusterCount) {
                const peer = i - clusterCount;
                edges.push({
                    id: 'be_' + edges.length,
                    source_node_id: nodes[i].id,
                    target_node_id: nodes[peer].id,
                    relationship_type: 'connexion interne',
                    origin: 'explicit',
                    confidence: 1
                });
                nodes[i]._degree++;
                nodes[peer]._degree++;
            }
            if (i % 29 === 0) {
                const otherHub = (cIdx + 1) % clusterCount;
                edges.push({
                    id: 'be_' + edges.length,
                    source_node_id: nodes[i].id,
                    target_node_id: nodes[otherHub].id,
                    relationship_type: 'pont inter-domaine',
                    origin: 'ai_semantic',
                    confidence: 0.82
                });
                nodes[i]._degree++;
                nodes[otherHub]._degree++;
            }
        }

        const clusters = Array.from({ length: clusterCount }, (_, cIdx) => ({
            id: 'bcl_' + cIdx,
            name: `Cluster Benchmark ${cIdx + 1}`,
            description: `Communauté simulée haute densité`,
            color: CLUSTER_PALETTE[cIdx % CLUSTER_PALETTE.length],
            nodeCount: Math.floor((N * 0.88) / clusterCount),
            edgeCount: Math.floor(edges.length / clusterCount),
            hubNodeId: nodes[cIdx].id,
            nodeIds: nodes.filter(nd => nd.clusterId === 'bcl_' + cIdx).map(nd => nd.id)
        }));

        return { nodes, edges, clusters, aiSuggestions: [], isBenchmark: true };
    }

    KG.Core = {
        DEFAULT_TYPE_COLORS,
        TYPE_LABELS,
        CLUSTER_PALETTE,
        loadPersisted,
        savePersisted,
        hydrateFromIdbIfEmpty,
        buildLiveGraphDataset,
        computeNetworkAnalytics,
        searchGraph,
        createKnowledgeItem,
        updateNodeOverride,
        deleteCustomOrArchiveNode,
        createExplicitEdge,
        updateEdgeRelation,
        deleteEdgeById,
        acceptAiSuggestion,
        rejectAiSuggestion,
        createFolder,
        updateFolder,
        deleteFolder,
        recordRecentNode,
        updateClusterCustomization,
        updateSettings,
        openNodeInOriginModule,
        generateBenchmarkDataset,
        computeEmbedding,
        cosineSimilarity
    };
})(typeof window !== 'undefined' ? window : globalThis);
