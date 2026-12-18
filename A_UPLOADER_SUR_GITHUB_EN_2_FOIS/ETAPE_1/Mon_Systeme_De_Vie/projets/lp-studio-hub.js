/* ==========================================================================
   LP STUDIO HUB — Catalogue Stratégique Pleine Page, Constructeur de Cartes
   Sur-Mesure, Mode Pose Fantôme sur la Map & Cartes Enrichies SaaS
   ========================================================================== */
(function () {
    'use strict';

    const LP = window.LP = window.LP || {};
    const U = LP.util;
    const CUSTOM_CARDS_STORAGE_KEY = 'mr_lp_custom_cards_v1';

    function esc(s) {
        return U && U.esc ? U.esc(s) : String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function uid(prefix) {
        return U && U.uid ? U.uid(prefix || 'cb') : ((prefix || 'cb') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
    }

    function deepClone(obj) {
        return obj === undefined ? undefined : JSON.parse(JSON.stringify(obj));
    }

    function fmtNum(n) {
        const v = Number(n);
        if (!isFinite(v)) return '0';
        return v.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
    }

    /* ----------------------------------------------------------------------
       1. PÔLES STRATÉGIQUES CLAIRS & EXPLICATIFS (PROJET DE VIE & WORKFLOWS)
       ---------------------------------------------------------------------- */
    const STRATEGIC_POLES = [
        {
            id: 'pole_vision',
            num: '01',
            label: 'Vision, Cap & Cadrage',
            color: '#2563eb',
            summary: 'Définissez clairement où vous allez, pourquoi ce projet compte, vos ressources mobilisables et vos limites non négociables.'
        },
        {
            id: 'pole_strategy',
            num: '02',
            label: 'Stratégie, Plan & Finance',
            color: '#6366f1',
            summary: 'Structurez votre plan d\'attaque, vos objectifs trimestriels (OKR), votre budget prévisionnel et vos comparatifs.'
        },
        {
            id: 'pole_execution',
            num: '03',
            label: 'Exécution, Actions & Flux',
            color: '#0ea5e9',
            summary: 'Transformez la stratégie en actions concrètes, jalons datés, embranchements Oui/Non, sprints Kanban et routines reliées à l\'Agenda.'
        },
        {
            id: 'pole_pilotage',
            num: '04',
            label: 'Pilotage, Risques & Résultats',
            color: '#10b981',
            summary: 'Mesurez vos indicateurs chiffrés (KPI), anticipez les blocages avec un Plan B et consignez vos décisions clés.'
        }
    ];

    const NATIVE_ROLE_SUBTITLES = {
        objective: 'Cap mesurable & étoile polaire du projet',
        constraint: 'Limite stricte (temps, budget, règle) à respecter',
        resource: 'Moyen financier, outil, contact ou levier disponible',
        strategy: 'Axe d\'attaque principal et scénario de repli (Plan B)',
        note: 'Mémo stratégique, idées clés et synthèse directe',
        trigger: 'Point de départ ou jalon daté déclenchant la suite',
        action: 'Tâche exécutable reliée à la To-Do Liste et à l\'Agenda',
        gate: 'Condition logique débloquant la branche Oui ou Non',
        loop: 'Habitude ou processus récurrent avec suivi de série',
        blocker: 'Obstacle identifié + solution de contournement',
        outcome: 'Livrable final validé par un indicateur chiffré (KPI)'
    };

    /* 24 Cartes Stratégiques Projet de Vie & Business (11 natives enrichies + 13 presets modulaires) */
    const STRATEGIC_CARDS = [
        /* PÔLE 01 — VISION & CADRAGE */
        {
            specId: 'lp:objective', kind: 'lp', lpType: 'objective', poleId: 'pole_vision',
            title: 'Objectif Central (Étoile Polaire)', badge: 'Cap & Vision', color: '#2563eb', w: 360, h: 250, previewKind: 'kpi',
            desc: 'Définit l\'objectif principal mesurable du projet, la vision directrice et la jauge de progression globale.'
        },
        {
            specId: 'lp:constraint', kind: 'lp', lpType: 'constraint', poleId: 'pole_vision',
            title: 'Contraintes & Garde-fous', badge: 'Cadre & Limites', color: '#f59e0b', w: 350, h: 230, previewKind: 'checklist',
            desc: 'Cadre le temps maximal, le plafond budgétaire et les règles strictes à ne jamais dépasser.'
        },
        {
            specId: 'lp:resource', kind: 'lp', lpType: 'resource', poleId: 'pole_vision',
            title: 'Ressources, Budget & Moyens', badge: 'Moyens & Outils', color: '#06b6d4', w: 350, h: 230, previewKind: 'fields',
            desc: 'Centralise le budget alloué, les outils logiciels, les compétences et les contacts mobilisables.'
        },
        {
            specId: 'preset:vision_manifesto', kind: 'preset', poleId: 'pole_vision',
            title: 'Manifeste & Vision Long Terme', badge: 'Vision 1–5 ans', color: '#3b82f6', w: 450, h: 310, previewKind: 'notes',
            desc: 'Clarifie le « Pourquoi » profond, l\'impact visé à 1–5 ans et les critères non négociables de réussite.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'fields', title: 'Cap Directeur', items: [
                        { id: uid('f'), label: 'Horizon cible', value: '12 mois — Transformation complète' },
                        { id: uid('f'), label: 'Priorité vitale', value: 'N°1 — Focus absolu' }
                    ]},
                    { id: uid('b'), type: 'notes', title: 'Vision & Pourquoi profond', text: 'Décrire concrètement le résultat final attendu et ce qu\'il change dans le quotidien...' },
                    { id: uid('b'), type: 'checklist', title: 'Critères de réussite', items: [
                        { id: uid('c'), text: 'Résultat mesurable et vérifiable atteint', done: false },
                        { id: uid('c'), text: 'Système durable sans surcharge quotidienne', done: false }
                    ]}
                ];
            }
        },
        {
            specId: 'preset:swot_matrix', kind: 'preset', poleId: 'pole_vision',
            title: 'Matrice Stratégique SWOT', badge: 'Diagnostic 360°', color: '#8b5cf6', w: 540, h: 320, previewKind: 'table',
            desc: 'Analyse claire des Forces, Faiblesses, Opportunités et Menaces avant de lancer l\'exécution.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'table', title: 'Diagnostic SWOT', columns: ['Axe', 'Élément clé identifié', 'Action / Levier'], rows: [
                        { id: uid('r'), cells: ['Force', 'Expertise métier & rapidité d\'exécution', 'Capitaliser dessus'] },
                        { id: uid('r'), cells: ['Faiblesse', 'Temps hebdomadaire limité (10h/sem)', 'Automatiser & déléguer'] },
                        { id: uid('r'), cells: ['Opportunité', 'Forte demande sur ce segment', 'Lancer offre pilote'] },
                        { id: uid('r'), cells: ['Menace', 'Dispersion sur trop de sujets', 'Verrouiller 1 seul focus'] }
                    ]}
                ];
            }
        },
        {
            specId: 'preset:scope_charter', kind: 'preset', poleId: 'pole_vision',
            title: 'Cahier des Charges & Périmètre', badge: 'Cadrage Pro', color: '#0284c7', w: 470, h: 320, previewKind: 'checklist',
            desc: 'Définit exactement ce qui est inclus dans le projet, ce qui est hors-périmètre et les livrables attendus.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'fields', title: 'Fiche Périmètre', items: [
                        { id: uid('f'), label: 'Responsable', value: 'Direction Projet' },
                        { id: uid('f'), label: 'Hors-périmètre (Exclu)', value: 'Fonctionnalités secondaires non essentielles' }
                    ]},
                    { id: uid('b'), type: 'checklist', title: 'Livrables obligatoires V1', items: [
                        { id: uid('c'), text: 'Architecture fonctionnelle validée', done: true },
                        { id: uid('c'), text: 'Prototype opérationnel testé', done: false },
                        { id: uid('c'), text: 'Mise en production & documentation', done: false }
                    ]}
                ];
            }
        },

        /* PÔLE 02 — STRATÉGIE, PLAN & FINANCE */
        {
            specId: 'lp:strategy', kind: 'lp', lpType: 'strategy', poleId: 'pole_strategy',
            title: 'Axe Stratégique & Plan d\'Action', badge: 'Stratégie', color: '#6366f1', w: 360, h: 250, previewKind: 'checklist',
            desc: 'Définit le levier principal, les grandes étapes du plan (convertibles en blocs Action) et le Plan B.'
        },
        {
            specId: 'preset:okr_quarter', kind: 'preset', poleId: 'pole_strategy',
            title: 'Roadmap Trimestrielle (OKR)', badge: 'Objectifs & KR', color: '#4f46e5', w: 480, h: 330, previewKind: 'kpi',
            desc: 'Suit un objectif trimestriel majeur à travers 2 résultats clés chiffrés et les jalons associés.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'kpi', title: 'Key Result 1 — Acquisition / Avancement', current: 35, target: 100, unit: '%' },
                    { id: uid('b'), type: 'kpi', title: 'Key Result 2 — Objectif Chiffré', current: 4200, target: 10000, unit: '€' },
                    { id: uid('b'), type: 'checklist', title: 'Jalons du trimestre', items: [
                        { id: uid('c'), text: 'Mois 1 : Fondations & offre validées', done: true },
                        { id: uid('c'), text: 'Mois 2 : Déploiement & premiers résultats', done: false },
                        { id: uid('c'), text: 'Mois 3 : Optimisation & passage à l\'échelle', done: false }
                    ]}
                ];
            }
        },
        {
            specId: 'preset:budget_profit', kind: 'preset', poleId: 'pole_strategy',
            title: 'Budget Projet & Calculateur de Marge', badge: 'Finance & ROI', color: '#059669', w: 460, h: 320, previewKind: 'calc',
            desc: 'Calcule automatiquement la marge nette et l\'équilibre financier entre revenus/budget et coûts engagés.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'calc', title: 'Calculateur Financier Direct', labelA: 'Revenus / Budget prévu', valA: 15000, op: '-', labelB: 'Coûts & Dépenses', valB: 4200, resultLabel: 'Marge Nette Disponible', unit: '€' },
                    { id: uid('b'), type: 'table', title: 'Postes budgétaires', columns: ['Poste', 'Montant', 'Statut'], rows: [
                        { id: uid('r'), cells: ['Outils & Infrastructure', '650 €', 'Validé'] },
                        { id: uid('r'), cells: ['Marketing & Lancement', '2 000 €', 'Planifié'] },
                        { id: uid('r'), cells: ['Réserve sécurité', '1 550 €', 'Disponible'] }
                    ]}
                ];
            }
        },
        {
            specId: 'preset:benchmark_options', kind: 'preset', poleId: 'pole_strategy',
            title: 'Comparateur & Benchmark d\'Options', badge: 'Aide Décision', color: '#0ea5e9', w: 540, h: 300, previewKind: 'table',
            desc: 'Compare objectivement plusieurs solutions, prestataires, outils ou stratégies sur critères clairs.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'table', title: 'Matrice Comparative', columns: ['Option / Scénario', 'Coût', 'Délai', 'Note /10'], rows: [
                        { id: uid('r'), cells: ['Scénario A — Interne agile', '800 €', '2 semaines', '9 / 10'] },
                        { id: uid('r'), cells: ['Scénario B — Prestataire externe', '4 500 €', '4 semaines', '7 / 10'] },
                        { id: uid('r'), cells: ['Scénario C — Solution hybride', '1 900 €', '3 semaines', '8,5 / 10'] }
                    ]}
                ];
            }
        },
        {
            specId: 'preset:acquisition_funnel', kind: 'preset', poleId: 'pole_strategy',
            title: 'Entonnoir d\'Acquisition & Conversion', badge: 'Growth & Funnel', color: '#7c3aed', w: 480, h: 310, previewKind: 'table',
            desc: 'Modélise les étapes clés d\'un tunnel (Visiteurs → Prospects → Rendez-vous → Clients signés).',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'kpi', title: 'Objectif Clients Signés', current: 8, target: 25, unit: 'clients' },
                    { id: uid('b'), type: 'table', title: 'Étapes du Funnel', columns: ['Étape', 'Volume cible', 'Conversion'], rows: [
                        { id: uid('r'), cells: ['1. Audience / Trafic qualifié', '2 500', '100 %'] },
                        { id: uid('r'), cells: ['2. Leads / Contacts captés', '250', '10 %'] },
                        { id: uid('r'), cells: ['3. Appels / Démos réalisés', '65', '26 %'] },
                        { id: uid('r'), cells: ['4. Clients signés', '25', '38 %'] }
                    ]}
                ];
            }
        },
        {
            specId: 'lp:note', kind: 'lp', lpType: 'note', poleId: 'pole_strategy',
            title: 'Note Stratégique & Idées Clés', badge: 'Brief & Mémo', color: '#94a3b8', w: 350, h: 230, previewKind: 'notes',
            desc: 'Zone d\'écriture directe sur la map pour documenter une idée, un compte-rendu, un lien ou une synthèse.'
        },

        /* PÔLE 03 — EXÉCUTION, ACTIONS & FLUX */
        {
            specId: 'lp:action', kind: 'lp', lpType: 'action', poleId: 'pole_execution',
            title: 'Action / Tâche Exécutable', badge: 'Exécution', color: '#0ea5e9', w: 360, h: 250, previewKind: 'checklist',
            desc: 'Étape concrète avec priorité, durée, sous-tâches, envoi en 1 clic vers la To-Do Liste ou l\'Agenda.'
        },
        {
            specId: 'lp:trigger', kind: 'lp', lpType: 'trigger', poleId: 'pole_execution',
            title: 'Déclencheur / Jalon Clé', badge: 'Jalon Daté', color: '#38bdf8', w: 340, h: 220, previewKind: 'fields',
            desc: 'Point de départ d\'une séquence ou jalon charnière avec date cible et validation immédiate.'
        },
        {
            specId: 'lp:gate', kind: 'lp', lpType: 'gate', poleId: 'pole_execution',
            title: 'Décision / Condition (Oui / Non)', badge: 'Embranchement', color: '#8b5cf6', w: 360, h: 250, previewKind: 'decision',
            desc: 'Porte logique de validation : oriente le workflow vers la branche « Oui » ou la branche « Non ».'
        },
        {
            specId: 'lp:loop', kind: 'lp', lpType: 'loop', poleId: 'pole_execution',
            title: 'Boucle / Habitude Récurrente', badge: 'Routine & Série', color: '#10b981', w: 360, h: 245, previewKind: 'kpi',
            desc: 'Action répétitive quotidienne ou hebdomadaire avec compteur d\'exécutions et suivi de discipline.'
        },
        {
            specId: 'preset:sprint_kanban', kind: 'preset', poleId: 'pole_execution',
            title: 'Tableau Kanban — Sprint d\'Exécution', badge: 'Sprint Agile', color: '#2563eb', w: 620, h: 330, previewKind: 'kanban',
            desc: 'Mini-tableau Kanban interactif intégré sur la Map pour faire avancer vos tâches (À faire → En cours → Fait).',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'kanban', title: 'Sprint en cours', stages: ['À faire', 'En cours', 'Terminé'], cards: [
                        { id: uid('k'), title: 'Finaliser la structure de l\'offre', stage: 'Terminé' },
                        { id: uid('k'), title: 'Préparer les supports de lancement', stage: 'En cours' },
                        { id: uid('k'), title: 'Planifier les 5 premiers rendez-vous', stage: 'À faire' }
                    ]}
                ];
            }
        },
        {
            specId: 'preset:sop_checklist', kind: 'preset', poleId: 'pole_execution',
            title: 'Procédure & Checklist Opérationnelle (SOP)', badge: 'Processus', color: '#14b8a6', w: 430, h: 300, previewKind: 'checklist',
            desc: 'Liste de contrôle standardisée étape par étape pour exécuter un processus sans erreur.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'checklist', title: 'Protocole d\'exécution', items: [
                        { id: uid('c'), text: '1. Vérifier les prérequis et accès nécessaires', done: true },
                        { id: uid('c'), text: '2. Exécuter le bloc Deep Work dédié (90 min)', done: false },
                        { id: uid('c'), text: '3. Contrôler la qualité du livrable', done: false },
                        { id: uid('c'), text: '4. Publier / envoyer et archiver la preuve', done: false }
                    ]}
                ];
            }
        },

        /* PÔLE 04 — PILOTAGE, RISQUES & RÉSULTATS */
        {
            specId: 'lp:blocker', kind: 'lp', lpType: 'blocker', poleId: 'pole_pilotage',
            title: 'Risque / Blocage & Plan de Parade', badge: 'Gestion Risque', color: '#ef4444', w: 360, h: 250, previewKind: 'fields',
            desc: 'Identifie un obstacle critique, son niveau de gravité et la parade immédiate pour débloquer le flux.'
        },
        {
            specId: 'lp:outcome', kind: 'lp', lpType: 'outcome', poleId: 'pole_pilotage',
            title: 'Résultat Final & Livrable KPI', badge: 'Résultat Clé', color: '#f59e0b', w: 360, h: 245, previewKind: 'kpi',
            desc: 'Matérialise l\'aboutissement d\'une branche du workflow avec son livrable concret et sa mesure chiffrée.'
        },
        {
            specId: 'preset:kpi_dashboard', kind: 'preset', poleId: 'pole_pilotage',
            title: 'Cockpit Multi-Indicateurs (3 KPI)', badge: 'Scorecard', color: '#10b981', w: 450, h: 320, previewKind: 'kpi',
            desc: 'Regroupe 3 jauges chiffrées essentielles sur une seule carte pour piloter la santé du projet d\'un coup d\'œil.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'kpi', title: 'Avancement Livrables', current: 60, target: 100, unit: '%' },
                    { id: uid('b'), type: 'kpi', title: 'Chiffre / Impact généré', current: 7500, target: 15000, unit: '€' },
                    { id: uid('b'), type: 'kpi', title: 'Heures Deep Work investies', current: 24, target: 40, unit: 'h' }
                ];
            }
        },
        {
            specId: 'preset:decision_adr', kind: 'preset', poleId: 'pole_pilotage',
            title: 'Registre des Décisions Clés', badge: 'Gouvernance', color: '#6366f1', w: 520, h: 290, previewKind: 'table',
            desc: ' Garde une trace claire et datée des décisions stratégiques prises, du motif et de leur impact.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'table', title: 'Journal des Décisions', columns: ['Date', 'Décision actée', 'Justification / Impact'], rows: [
                        { id: uid('r'), cells: ['Aujourd\'hui', 'Prioriser l\'offre principale à forte marge', 'Focus 80/20 immédiat'] },
                        { id: uid('r'), cells: ['Cette sem.', 'Automatiser le suivi client dans le workflow', 'Gain estimé : 4h / semaine'] }
                    ]}
                ];
            }
        },
        {
            specId: 'preset:stakeholders_table', kind: 'preset', poleId: 'pole_pilotage',
            title: 'Équipe, Intervenants & Responsabilités', badge: 'Organisation', color: '#0891b2', w: 520, h: 290, previewKind: 'table',
            desc: 'Clarifie qui fait quoi sur le projet : partenaires, prestataires, contacts clés et livrables attendus.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'table', title: 'Répartition des Rôles', columns: ['Intervenant', 'Rôle / Mission', 'Statut'], rows: [
                        { id: uid('r'), cells: ['Pilote Principal', 'Direction, architecture & validation', 'Actif'] },
                        { id: uid('r'), cells: ['Partenaire / Expert', 'Support technique & relecture', 'Mobilisé'] }
                    ]}
                ];
            }
        },
        {
            specId: 'preset:retro_bilan', kind: 'preset', poleId: 'pole_pilotage',
            title: 'Bilan & Rétrospective d\'Étape', badge: 'Amélioration', color: '#d97706', w: 450, h: 310, previewKind: 'notes',
            desc: 'Synthétise les victoires acquises, les points de friction rencontrés et l\'ajustement immédiat.',
            buildBlocks: function () {
                return [
                    { id: uid('b'), type: 'fields', title: 'Synthèse Période', items: [
                        { id: uid('f'), label: 'Ce qui fonctionne fort', value: 'Blocs focus matinaux & clarté de la map' },
                        { id: uid('f'), label: 'À corriger dès demain', value: 'Réduire le temps passé sur les tâches secondaires' }
                    ]},
                    { id: uid('b'), type: 'notes', title: 'Décision d\'ajustement', text: 'Noter ici le prochain levier prioritaire pour accélérer...' }
                ];
            }
        }
    ];

    /* ----------------------------------------------------------------------
       2. STOCKAGE DES CARTES SUR-MESURE CRÉÉES PAR L'UTILISATEUR
       ---------------------------------------------------------------------- */
    function loadCustomTemplates() {
        try {
            const raw = localStorage.getItem(CUSTOM_CARDS_STORAGE_KEY);
            if (raw) {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr)) return arr;
            }
        } catch (e) { }
        return [];
    }

    function saveCustomTemplates(list) {
        try {
            localStorage.setItem(CUSTOM_CARDS_STORAGE_KEY, JSON.stringify(list || []));
        } catch (e) { }
    }

    function sizePresetToDims(sizeKey) {
        switch (String(sizeKey || 'M').toUpperCase()) {
            case 'S': return { w: 340, h: 240 };
            case 'L': return { w: 560, h: 420 };
            case 'XL': return { w: 720, h: 520 };
            default: return { w: 450, h: 320 }; // M
        }
    }

    function createDefaultBlockByType(bType) {
        switch (bType) {
            case 'kpi':
                return { id: uid('blk'), type: 'kpi', title: 'Indicateur Clé (KPI)', current: 25, target: 100, unit: '%' };
            case 'checklist':
                return { id: uid('blk'), type: 'checklist', title: 'Liste d\'actions', items: [
                    { id: uid('ci'), text: 'Première étape à valider', done: false },
                    { id: uid('ci'), text: 'Deuxième étape clé', done: false }
                ]};
            case 'fields':
                return { id: uid('blk'), type: 'fields', title: 'Informations clés', items: [
                    { id: uid('fi'), label: 'Responsable', value: 'Moi' },
                    { id: uid('fi'), label: 'Statut / Priorité', value: 'Haute priorité' }
                ]};
            case 'table':
                return { id: uid('blk'), type: 'table', title: 'Tableau de suivi', columns: ['Élément', 'Valeur', 'Statut'], rows: [
                    { id: uid('ri'), cells: ['Ligne 1', '1 200 €', 'En cours'] },
                    { id: uid('ri'), cells: ['Ligne 2', '3 500 €', 'Validé'] }
                ]};
            case 'kanban':
                return { id: uid('blk'), type: 'kanban', title: 'Suivi par étapes', stages: ['À faire', 'En cours', 'Terminé'], cards: [
                    { id: uid('ki'), title: 'Tâche prioritaire #1', stage: 'En cours' },
                    { id: uid('ki'), title: 'Tâche suivante #2', stage: 'À faire' }
                ]};
            case 'calc':
                return { id: uid('blk'), type: 'calc', title: 'Calculateur automatique', labelA: 'Entrée A (ex: CA)', valA: 5000, op: '-', labelB: 'Entrée B (ex: Coûts)', valB: 1500, resultLabel: 'Résultat net', unit: '€' };
            default:
                return { id: uid('blk'), type: 'notes', title: 'Notes & Brief', text: '' };
        }
    }

    /* ----------------------------------------------------------------------
       3. MINIATURES SCHÉMATIQUES VISUELLES POUR LE CATALOGUE PLEINE PAGE
       ---------------------------------------------------------------------- */
    function mapArchetypeToPreviewKind(arch) {
        if (!arch) return 'fields';
        if (arch === 'kanban') return 'kanban';
        if (arch === 'table' || arch === 'quote_ledger' || arch === 'comparison_bench' || arch === 'matrix_grid') return 'table';
        if (arch === 'kpi_suite' || arch === 'okr_quotas' || arch === 'scoring_radar' || arch === 'funnel_chart') return 'kpi';
        if (arch === 'calculator') return 'calc';
        if (arch === 'checklist_playbook' || arch === 'calendar_slots') return 'checklist';
        if (arch === 'workflow_rules') return 'decision';
        if (arch === 'notion_doc' || arch === 'copilot_ai') return 'notes';
        return 'fields';
    }

    function renderMiniPreviewHtml(previewKind, accentColor) {
        const c = esc(accentColor || '#3b82f6');
        if (previewKind === 'kanban') {
            return '' +
                '<div class="lph-mini-preview" style="--lph-c:' + c + ';">' +
                    '<div class="lph-mp-row"><span style="font-size:9.5px;color:#cbd5e1;font-weight:700;">PIPELINE KANBAN</span><span class="lph-mp-tag">3 colonnes</span></div>' +
                    '<div class="lph-mp-cols">' +
                        '<div class="lph-mp-col"><div class="lph-mp-chip" style="width:85%;"></div><div class="lph-mp-chip" style="width:65%;"></div></div>' +
                        '<div class="lph-mp-col"><div class="lph-mp-chip" style="background:' + c + ';opacity:0.65;"></div></div>' +
                        '<div class="lph-mp-col"><div class="lph-mp-chip" style="background:#10b981;opacity:0.55;width:75%;"></div></div>' +
                    '</div>' +
                '</div>';
        }
        if (previewKind === 'table') {
            return '' +
                '<div class="lph-mini-preview" style="--lph-c:' + c + ';">' +
                    '<div class="lph-mp-tbl-row" style="color:#e2e8f0;font-weight:700;"><span>Élément</span><span>Valeur</span><span>Statut</span></div>' +
                    '<div class="lph-mp-tbl-row"><span>Dossier #01</span><span>12 400 €</span><span style="color:#34d399;">Actif</span></div>' +
                    '<div class="lph-mp-tbl-row" style="border-bottom:none;"><span>Dossier #02</span><span>8 900 €</span><span style="color:#93c5fd;">En cours</span></div>' +
                '</div>';
        }
        if (previewKind === 'kpi') {
            return '' +
                '<div class="lph-mini-preview" style="--lph-c:' + c + ';">' +
                    '<div class="lph-mp-row"><span style="font-size:10px;color:#94a3b8;">Progression cible</span><strong style="font-size:12.5px;color:#fff;">72 %</strong></div>' +
                    '<div class="lph-mp-bar"><i style="width:72%;"></i></div>' +
                    '<div class="lph-mp-row" style="font-size:9.8px;color:#64748b;"><span>Actuel : 7 200</span><span>Objectif : 10 000</span></div>' +
                '</div>';
        }
        if (previewKind === 'calc') {
            return '' +
                '<div class="lph-mini-preview" style="--lph-c:' + c + ';">' +
                    '<div class="lph-mp-row" style="font-size:10px;color:#94a3b8;"><span>Entrée A : 15 000 €</span><span>− Coûts : 4 200 €</span></div>' +
                    '<div class="lph-mp-row" style="background:rgba(37,99,235,0.14);padding:5px 8px;border-radius:5px;border:1px solid rgba(59,130,246,0.28);">' +
                        '<span style="font-size:10px;color:#bfdbfe;">Résultat calculé</span><strong style="font-size:12px;color:#fff;">+10 800 €</strong>' +
                    '</div>' +
                '</div>';
        }
        if (previewKind === 'decision') {
            return '' +
                '<div class="lph-mini-preview" style="--lph-c:' + c + ';">' +
                    '<div style="font-size:10px;color:#cbd5e1;font-weight:600;">Condition de validation ?</div>' +
                    '<div class="lph-mp-row" style="gap:8px;">' +
                        '<span style="flex:1;text-align:center;padding:4px;border-radius:4px;background:rgba(16,185,129,0.16);color:#6ee7b7;font-size:9.8px;font-weight:700;">Branche OUI →</span>' +
                        '<span style="flex:1;text-align:center;padding:4px;border-radius:4px;background:rgba(239,68,68,0.15);color:#fca5a5;font-size:9.8px;font-weight:700;">Branche NON →</span>' +
                    '</div>' +
                '</div>';
        }
        if (previewKind === 'checklist') {
            return '' +
                '<div class="lph-mini-preview" style="--lph-c:' + c + ';">' +
                    '<div class="lph-mp-row" style="font-size:10px;color:#cbd5e1;"><span>✓ Étape validée</span><span style="color:#34d399;">2/3</span></div>' +
                    '<div class="lph-mp-row" style="font-size:10px;color:#94a3b8;"><span>○ Action exécutable + Agenda</span></div>' +
                    '<div class="lph-mp-bar"><i style="width:66%;"></i></div>' +
                '</div>';
        }
        if (previewKind === 'notes') {
            return '' +
                '<div class="lph-mini-preview" style="--lph-c:' + c + ';">' +
                    '<div class="lph-mp-row"><span class="lph-mp-tag">Brief &amp; Synthèse</span><span style="font-size:9.5px;color:#64748b;">Édition directe</span></div>' +
                    '<div style="font-size:10px;color:#94a3b8;line-height:1.4;">Zone de texte structurée directement éditable sur la carte...</div>' +
                '</div>';
        }
        return '' +
            '<div class="lph-mini-preview" style="--lph-c:' + c + ';">' +
                '<div class="lph-mp-row" style="font-size:10px;"><span style="color:#64748b;">Responsable</span><span style="color:#e2e8f0;font-weight:600;">Direction</span></div>' +
                '<div class="lph-mp-row" style="font-size:10px;"><span style="color:#64748b;">Statut &amp; Suivi</span><span class="lph-mp-tag">Interactif</span></div>' +
                '<div class="lph-mp-bar"><i style="width:55%;"></i></div>' +
            '</div>';
    }

    /* ----------------------------------------------------------------------
       4. RENDU INTERACTIF DES CARTES SUR LA MAP (CUSTOM + NATIVES ENRICHIES)
       ---------------------------------------------------------------------- */
    function evalCalcBlock(blk) {
        const a = Number(blk.valA) || 0;
        const b = Number(blk.valB) || 0;
        switch (blk.op) {
            case '+': return a + b;
            case '*': return a * b;
            case '/': return b !== 0 ? (a / b) : 0;
            case '%': return a !== 0 ? (((a - b) / a) * 100) : 0;
            default: return a - b;
        }
    }

    function renderCustomBlocksHtml(blocks, nid, accent, readOnly) {
        const dis = readOnly ? 'disabled' : '';
        const list = Array.isArray(blocks) ? blocks : [];
        if (!list.length) {
            return '<div class="lp-enh-box"><span style="font-size:11.5px;color:#94a3b8;">Carte vierge — cliquez sur « Structurer » pour ajouter des blocs (KPI, Tableau, Checklist, Kanban, Calculateur…).</span></div>';
        }
        return '<div class="lp-cust-stack">' + list.map(function (blk, bi) {
            const bTitle = esc(blk.title || 'Bloc');
            if (blk.type === 'kpi') {
                const cur = Number(blk.current) || 0;
                const tgt = Number(blk.target) || 100;
                const pct = tgt > 0 ? Math.max(0, Math.min(100, Math.round((cur / tgt) * 100))) : 0;
                return '' +
                    '<div class="lp-cust-blk">' +
                        '<div class="lp-cust-blk-head"><span class="lp-cust-blk-title">' + bTitle + '</span><strong style="font-size:11.5px;color:#fff;">' + pct + ' %</strong></div>' +
                        '<div class="lp-enh-grid2" style="margin-bottom:6px;">' +
                            '<div><span class="lp-enh-lbl">Actuel (' + esc(blk.unit || '') + ')</span><input type="number" step="any" class="lp-enh-in" ' + dis + ' value="' + esc(cur) + '" data-sh-act="cblk-kpi" data-nid="' + nid + '" data-bi="' + bi + '" data-field="current"></div>' +
                            '<div><span class="lp-enh-lbl">Cible (' + esc(blk.unit || '') + ')</span><input type="number" step="any" class="lp-enh-in" ' + dis + ' value="' + esc(tgt) + '" data-sh-act="cblk-kpi" data-nid="' + nid + '" data-bi="' + bi + '" data-field="target"></div>' +
                        '</div>' +
                        '<div class="lph-mp-bar" style="--lph-c:' + esc(accent) + ';"><i style="width:' + pct + '%;"></i></div>' +
                    '</div>';
            }

            if (blk.type === 'checklist') {
                const items = Array.isArray(blk.items) ? blk.items : [];
                const doneCnt = items.filter(x => x.done).length;
                const pct = items.length ? Math.round((doneCnt / items.length) * 100) : 0;
                return '' +
                    '<div class="lp-cust-blk">' +
                        '<div class="lp-cust-blk-head">' +
                            '<span class="lp-cust-blk-title">' + bTitle + ' (' + doneCnt + '/' + items.length + ')</span>' +
                            (readOnly ? '' : '<button type="button" class="lp-enh-pill-btn" data-sh-click="cblk-chk-add" data-nid="' + nid + '" data-bi="' + bi + '">+ Étape</button>') +
                        '</div>' +
                        '<div style="display:flex;flex-direction:column;gap:4px;margin-bottom:6px;">' +
                            items.map(function (it, ii) {
                                return '<div class="lp-enh-row">' +
                                    '<button type="button" class="lp-enh-pill-btn ' + (it.done ? 'is-ok' : '') + '" style="padding:2px 6px;" data-sh-click="cblk-chk-tog" data-nid="' + nid + '" data-bi="' + bi + '" data-ii="' + ii + '">' + (it.done ? '✓' : '○') + '</button>' +
                                    '<input type="text" class="lp-enh-in" style="' + (it.done ? 'text-decoration:line-through;opacity:0.65;' : '') + '" ' + dis + ' value="' + esc(it.text) + '" data-sh-act="cblk-chk-txt" data-nid="' + nid + '" data-bi="' + bi + '" data-ii="' + ii + '">' +
                                    (readOnly ? '' : '<button type="button" class="lp-enh-pill-btn" style="padding:2px 6px;" data-sh-click="cblk-chk-del" data-nid="' + nid + '" data-bi="' + bi + '" data-ii="' + ii + '">×</button>') +
                                '</div>';
                            }).join('') +
                        '</div>' +
                        '<div class="lph-mp-bar" style="--lph-c:' + esc(accent) + ';"><i style="width:' + pct + '%;"></i></div>' +
                    '</div>';
            }

            if (blk.type === 'fields') {
                const items = Array.isArray(blk.items) ? blk.items : [];
                return '' +
                    '<div class="lp-cust-blk">' +
                        '<div class="lp-cust-blk-head">' +
                            '<span class="lp-cust-blk-title">' + bTitle + '</span>' +
                            (readOnly ? '' : '<button type="button" class="lp-enh-pill-btn" data-sh-click="cblk-fld-add" data-nid="' + nid + '" data-bi="' + bi + '">+ Champ</button>') +
                        '</div>' +
                        '<div style="display:flex;flex-direction:column;gap:5px;">' +
                            items.map(function (f, fi) {
                                return '<div class="lp-enh-grid2" style="grid-template-columns:0.85fr 1.15fr;">' +
                                    '<input type="text" class="lp-enh-in" style="color:#94a3b8;font-weight:600;" ' + dis + ' value="' + esc(f.label) + '" data-sh-act="cblk-fld" data-nid="' + nid + '" data-bi="' + bi + '" data-fi="' + fi + '" data-k="label">' +
                                    '<input type="text" class="lp-enh-in" ' + dis + ' value="' + esc(f.value) + '" data-sh-act="cblk-fld" data-nid="' + nid + '" data-bi="' + bi + '" data-fi="' + fi + '" data-k="value">' +
                                '</div>';
                            }).join('') +
                        '</div>' +
                    '</div>';
            }

            if (blk.type === 'table') {
                const cols = Array.isArray(blk.columns) && blk.columns.length ? blk.columns : ['Colonne 1', 'Colonne 2', 'Statut'];
                const rows = Array.isArray(blk.rows) ? blk.rows : [];
                return '' +
                    '<div class="lp-cust-blk">' +
                        '<div class="lp-cust-blk-head">' +
                            '<span class="lp-cust-blk-title">' + bTitle + '</span>' +
                            (readOnly ? '' : '<button type="button" class="lp-enh-pill-btn" data-sh-click="cblk-tbl-add" data-nid="' + nid + '" data-bi="' + bi + '">+ Ligne</button>') +
                        '</div>' +
                        '<div style="overflow-x:auto;">' +
                            '<table class="lp-cust-table">' +
                                '<thead><tr>' + cols.map(c => '<th>' + esc(c) + '</th>').join('') + (readOnly ? '' : '<th style="width:22px;"></th>') + '</tr></thead>' +
                                '<tbody>' +
                                    rows.map(function (r, ri) {
                                        const cells = Array.isArray(r.cells) ? r.cells : [];
                                        return '<tr>' +
                                            cols.map(function (_, ci) {
                                                return '<td><input type="text" ' + dis + ' value="' + esc(cells[ci] !== undefined ? cells[ci] : '') + '" data-sh-act="cblk-tbl-cell" data-nid="' + nid + '" data-bi="' + bi + '" data-ri="' + ri + '" data-ci="' + ci + '"></td>';
                                            }).join('') +
                                            (readOnly ? '' : '<td><button type="button" class="lp-enh-pill-btn" style="padding:1px 5px;" data-sh-click="cblk-tbl-del" data-nid="' + nid + '" data-bi="' + bi + '" data-ri="' + ri + '">×</button></td>') +
                                        '</tr>';
                                    }).join('') +
                                '</tbody>' +
                            '</table>' +
                        '</div>' +
                    '</div>';
            }

            if (blk.type === 'kanban') {
                const stages = Array.isArray(blk.stages) && blk.stages.length ? blk.stages : ['À faire', 'En cours', 'Terminé'];
                const cards = Array.isArray(blk.cards) ? blk.cards : [];
                return '' +
                    '<div class="lp-cust-blk">' +
                        '<div class="lp-cust-blk-head">' +
                            '<span class="lp-cust-blk-title">' + bTitle + '</span>' +
                            (readOnly ? '' : '<button type="button" class="lp-enh-pill-btn" data-sh-click="cblk-kb-add" data-nid="' + nid + '" data-bi="' + bi + '">+ Carte</button>') +
                        '</div>' +
                        '<div class="lp-cust-kb">' +
                            stages.map(function (stName, si) {
                                const listSt = cards.filter(c => c.stage === stName);
                                return '<div class="lp-cust-kb-col">' +
                                    '<div class="lp-cust-kb-col-h"><span>' + esc(stName) + '</span><span>' + listSt.length + '</span></div>' +
                                    listSt.map(function (c) {
                                        return '<div class="lp-cust-kb-item">' +
                                            '<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;">' + esc(c.title) + '</span>' +
                                            (readOnly ? '' :
                                                '<div style="display:flex;gap:2px;flex-shrink:0;">' +
                                                    (si > 0 ? '<button type="button" class="lp-enh-pill-btn" style="padding:1px 4px;" data-sh-click="cblk-kb-mv" data-nid="' + nid + '" data-bi="' + bi + '" data-cid="' + esc(c.id) + '" data-dir="-1" title="Reculer">‹</button>' : '') +
                                                    (si < stages.length - 1 ? '<button type="button" class="lp-enh-pill-btn" style="padding:1px 4px;" data-sh-click="cblk-kb-mv" data-nid="' + nid + '" data-bi="' + bi + '" data-cid="' + esc(c.id) + '" data-dir="1" title="Avancer">›</button>' : '') +
                                                    '<button type="button" class="lp-enh-pill-btn" style="padding:1px 4px;" data-sh-click="cblk-kb-del" data-nid="' + nid + '" data-bi="' + bi + '" data-cid="' + esc(c.id) + '" title="Supprimer">×</button>' +
                                                '</div>') +
                                        '</div>';
                                    }).join('') +
                                '</div>';
                            }).join('') +
                        '</div>' +
                    '</div>';
            }

            if (blk.type === 'calc') {
                const res = evalCalcBlock(blk);
                const unit = blk.op === '%' ? '%' : (blk.unit || '€');
                return '' +
                    '<div class="lp-cust-blk">' +
                        '<div class="lp-cust-blk-head"><span class="lp-cust-blk-title">' + bTitle + '</span></div>' +
                        '<div class="lp-enh-grid2">' +
                            '<div><span class="lp-enh-lbl">' + esc(blk.labelA || 'Valeur A') + '</span><input type="number" step="any" class="lp-enh-in" ' + dis + ' value="' + esc(blk.valA) + '" data-sh-act="cblk-calc" data-nid="' + nid + '" data-bi="' + bi + '" data-field="valA"></div>' +
                            '<div><span class="lp-enh-lbl">' + esc(blk.labelB || 'Valeur B') + '</span><input type="number" step="any" class="lp-enh-in" ' + dis + ' value="' + esc(blk.valB) + '" data-sh-act="cblk-calc" data-nid="' + nid + '" data-bi="' + bi + '" data-field="valB"></div>' +
                        '</div>' +
                        '<div class="lp-cust-calc-res">' +
                            '<span>' + esc(blk.resultLabel || 'Résultat') + '</span>' +
                            '<strong data-calc-out="' + nid + '_' + bi + '">' + fmtNum(res) + ' ' + esc(unit) + '</strong>' +
                        '</div>' +
                    '</div>';
            }

            // Default: notes
            return '' +
                '<div class="lp-cust-blk">' +
                    '<div class="lp-cust-blk-head"><span class="lp-cust-blk-title">' + bTitle + '</span></div>' +
                    '<textarea class="lp-enh-area" rows="3" ' + dis + ' placeholder="Écrire une note, un brief ou une synthèse..." data-sh-act="cblk-note" data-nid="' + nid + '" data-bi="' + bi + '">' + esc(blk.text || '') + '</textarea>' +
                '</div>';
        }).join('') + '</div>';
    }

    function renderCustomNodeBody(node, readOnly) {
        const d = node.data || {};
        const sub = d.subtitle ? '<div class="lp-enh-role-sub">' + esc(d.subtitle) + '</div>' : '';
        return sub + renderCustomBlocksHtml(d.blocks || [], esc(node.id), d.accentColor || '#3b82f6', readOnly);
    }

    /* Enrichissement interactif direct sur les 11 cartes natives Projet de Vie */
    function renderEnhancedNativeSection(n, readOnly) {
        const d = n.data || {};
        const nid = esc(n.id);
        const dis = readOnly ? 'disabled' : '';
        const roleSub = NATIVE_ROLE_SUBTITLES[n.type]
            ? '<div class="lp-enh-role-sub">' + esc(NATIVE_ROLE_SUBTITLES[n.type]) + '</div>'
            : '';

        if (n.type === 'objective' || n.type === 'outcome') {
            const cur = Number(d.kpiCurrent) || 0;
            const tgt = Number(d.kpiTarget) || 100;
            const unit = d.kpiUnit || '%';
            const pct = tgt > 0 ? Math.max(0, Math.min(100, Math.round((cur / tgt) * 100))) : 0;
            const textKey = n.type === 'objective' ? 'vision' : 'deliverable';
            const textPh = n.type === 'objective' ? 'Vision directrice / résultat concret visé...' : 'Livrable concret attendu à l\'arrivée...';
            const barCol = n.type === 'objective' ? '#f59e0b' : '#fb923c';
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<div class="lp-enh-grid2">' +
                        '<div><span class="lp-enh-lbl">Actuel (' + esc(unit) + ')</span><input type="number" step="any" class="lp-enh-in" ' + dis + ' value="' + esc(cur) + '" data-sh-act="nat-data-num" data-nid="' + nid + '" data-k="kpiCurrent"></div>' +
                        '<div><span class="lp-enh-lbl">Cible (' + esc(unit) + ')</span><input type="number" step="any" class="lp-enh-in" ' + dis + ' value="' + esc(tgt) + '" data-sh-act="nat-data-num" data-nid="' + nid + '" data-k="kpiTarget"></div>' +
                    '</div>' +
                    '<div class="lph-mp-bar" style="--lph-c:' + barCol + ';margin:2px 0 4px;"><i style="width:' + pct + '%;"></i></div>' +
                    '<input type="text" class="lp-enh-in" ' + dis + ' placeholder="' + esc(textPh) + '" value="' + esc(d[textKey] || n.note || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="' + textKey + '">' +
                '</div>';
        }

        if (n.type === 'constraint') {
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<div class="lp-enh-row">' +
                        '<input type="text" class="lp-enh-in" ' + dis + ' placeholder="Catégorie (Temps, Budget, Règle...)" value="' + esc(d.category || 'Temps & Budget') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="category">' +
                        '<button type="button" class="lp-enh-pill-btn ' + (d.blocking ? 'is-danger' : 'is-warn') + '" data-sh-click="nat-tog-bool" data-nid="' + nid + '" data-k="blocking">' + (d.blocking ? 'Stricte' : 'Garde-fou') + '</button>' +
                    '</div>' +
                    '<input type="text" class="lp-enh-in" ' + dis + ' placeholder="Plafond / Règle (ex: Max 1 500 € · 2h/jour)" value="' + esc(d.limitValue || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="limitValue">' +
                '</div>';
        }

        if (n.type === 'resource') {
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<div class="lp-enh-row">' +
                        '<input type="text" class="lp-enh-in" ' + dis + ' placeholder="Budget / Moyen (ex: 2 500 € · Outil SaaS)" value="' + esc(d.budget || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="budget">' +
                        '<button type="button" class="lp-enh-pill-btn ' + (d.ready ? 'is-ok' : '') + '" data-sh-click="nat-tog-bool" data-nid="' + nid + '" data-k="ready">' + (d.ready ? 'Disponible' : 'À mobiliser') + '</button>' +
                    '</div>' +
                    '<input type="text" class="lp-enh-in" ' + dis + ' placeholder="Lien URL, outil ou contact référent..." value="' + esc(d.link || n.note || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="link">' +
                '</div>';
        }

        if (n.type === 'strategy') {
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<div><span class="lp-enh-lbl">Levier stratégique principal</span><input type="text" class="lp-enh-in" ' + dis + ' placeholder="Ex: Offre directe B2B à haute valeur" value="' + esc(d.lever || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="lever"></div>' +
                    '<div><span class="lp-enh-lbl">Plan B (Scénario de secours)</span><input type="text" class="lp-enh-in" ' + dis + ' placeholder="Solution de repli si blocage..." value="' + esc(d.planB || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="planB"></div>' +
                '</div>';
        }

        if (n.type === 'action') {
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<div class="lp-enh-grid2">' +
                        '<div><span class="lp-enh-lbl">Priorité</span>' +
                            '<select class="lp-enh-sel" ' + dis + ' data-sh-act="nat-prop-str" data-nid="' + nid + '" data-k="priority">' +
                                '<option value="low" ' + (n.priority === 'low' ? 'selected' : '') + '>Basse</option>' +
                                '<option value="normal" ' + (!n.priority || n.priority === 'normal' ? 'selected' : '') + '>Normale</option>' +
                                '<option value="high" ' + (n.priority === 'high' ? 'selected' : '') + '>Haute</option>' +
                                '<option value="critical" ' + (n.priority === 'critical' ? 'selected' : '') + '>Critique</option>' +
                            '</select>' +
                        '</div>' +
                        '<div><span class="lp-enh-lbl">Échéance</span><input type="date" class="lp-enh-in" ' + dis + ' value="' + esc(n.dueDate || '') + '" data-sh-act="nat-prop-str" data-nid="' + nid + '" data-k="dueDate"></div>' +
                    '</div>' +
                    '<input type="text" class="lp-enh-in" ' + dis + ' placeholder="Livrable précis ou note d\'exécution..." value="' + esc(n.note || '') + '" data-sh-act="nat-prop-str" data-nid="' + nid + '" data-k="note">' +
                '</div>';
        }

        if (n.type === 'trigger') {
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<div class="lp-enh-grid2">' +
                        '<div><span class="lp-enh-lbl">Nom du jalon</span><input type="text" class="lp-enh-in" ' + dis + ' placeholder="Ex: Lancement V1" value="' + esc(d.milestoneLabel || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="milestoneLabel"></div>' +
                        '<div><span class="lp-enh-lbl">Date cible</span><input type="date" class="lp-enh-in" ' + dis + ' value="' + esc(d.targetDate || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="targetDate"></div>' +
                    '</div>' +
                '</div>';
        }

        if (n.type === 'gate') {
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<div><span class="lp-enh-lbl">Condition à valider (Question Oui / Non)</span><input type="text" class="lp-enh-in" ' + dis + ' placeholder="Ex: Le prototype est-il validé par 3 clients ?" value="' + esc(d.question || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="question"></div>' +
                '</div>';
        }

        if (n.type === 'blocker') {
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<div class="lp-enh-row">' +
                        '<span class="lp-enh-lbl">Obstacle &amp; Parade</span>' +
                        '<button type="button" class="lp-enh-pill-btn ' + (d.resolved ? 'is-ok' : 'is-danger') + '" data-sh-click="nat-blocker-res" data-nid="' + nid + '">' + (d.resolved ? '✓ Risque levé' : '● Risque actif') + '</button>' +
                    '</div>' +
                    '<input type="text" class="lp-enh-in" ' + dis + ' placeholder="Obstacle / friction identifiée..." value="' + esc(d.friction || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="friction">' +
                    '<input type="text" class="lp-enh-in" ' + dis + ' placeholder="Plan d\'atténuation / solution concrète..." value="' + esc(d.mitigation || '') + '" data-sh-act="nat-data-str" data-nid="' + nid + '" data-k="mitigation">' +
                '</div>';
        }

        if (n.type === 'note') {
            return roleSub +
                '<div class="lp-enh-box">' +
                    '<textarea class="lp-enh-area" rows="3" ' + dis + ' placeholder="Saisissez vos idées, notes, liens ou décisions directement ici..." data-sh-act="nat-prop-str" data-nid="' + nid + '" data-k="note">' + esc(n.note || '') + '</textarea>' +
                '</div>';
        }

        return roleSub;
    }

    function renderQuickSizeButtonsHtml() {
        return '<span class="lp-nc-sizes" title="Redimensionner rapidement la carte">' +
            '<button type="button" class="lp-nc-sz" data-card-act="quick-size" data-sz="S">S</button>' +
            '<button type="button" class="lp-nc-sz" data-card-act="quick-size" data-sz="M">M</button>' +
            '<button type="button" class="lp-nc-sz" data-card-act="quick-size" data-sz="L">L</button>' +
            '<button type="button" class="lp-nc-sz" data-card-act="quick-size" data-sz="XL">XL</button>' +
        '</span>';
    }
    /* ----------------------------------------------------------------------
       5. DÉLÉGATION D'ÉVÉNEMENTS SUR LE CANVAS (ÉDITION INLINE SANS PERTE DE FOCUS)
       ---------------------------------------------------------------------- */
    function bindCanvasDelegation(canvasRoot, helpers) {
        function getProjAndNode(nid) {
            const pid = helpers.getProjectId();
            const p = pid ? LP.Store.get(pid) : null;
            const n = (p && nid) ? LP.Graph.node(p, nid) : null;
            return { pid: pid, p: p, n: n };
        }

        function commitNodeMutation(pid, n, label, coalesceKey) {
            if (!pid || !n) return;
            LP.Store.updateNode(pid, n.id, {
                note: n.note,
                priority: n.priority,
                dueDate: n.dueDate,
                data: n.data
            }, coalesceKey ? { coalesceKey: coalesceKey } : {});
        }

        // Empêcher le pan du canvas quand on interagit avec un champ de carte
        canvasRoot.addEventListener('pointerdown', function (ev) {
            if (ev.target && ev.target.closest && ev.target.closest('.lp-enh-in, .lp-enh-sel, .lp-enh-area, .lp-enh-pill-btn, .lp-cust-table input, .lp-nc-sizes')) {
                ev.stopPropagation();
            }
        });

        canvasRoot.addEventListener('click', function (ev) {
            const btn = ev.target && ev.target.closest ? ev.target.closest('[data-sh-click]') : null;
            if (!btn || helpers.isReadOnly()) return;
            ev.stopPropagation();
            const act = btn.getAttribute('data-sh-click');
            const nid = btn.getAttribute('data-nid');
            const ctx = getProjAndNode(nid);
            if (!ctx.n) return;
            const d = ctx.n.data || (ctx.n.data = {});
            const bi = Number(btn.getAttribute('data-bi'));
            const blk = (Array.isArray(d.blocks) && d.blocks[bi]) ? d.blocks[bi] : null;

            if (act === 'nat-tog-bool') {
                const k = btn.getAttribute('data-k');
                d[k] = !d[k];
                commitNodeMutation(ctx.pid, ctx.n, 'Option carte');
                return;
            }
            if (act === 'nat-blocker-res') {
                if (LP.Engine && LP.Engine.setBlockerResolved) {
                    LP.Engine.setBlockerResolved(ctx.pid, ctx.n.id, !d.resolved);
                } else {
                    d.resolved = !d.resolved;
                    commitNodeMutation(ctx.pid, ctx.n, 'Statut risque');
                }
                return;
            }
            if (act === 'edit-custom-card') {
                openHub({ mode: 'builder', editNodeId: ctx.n.id });
                return;
            }
            if (!blk) return;

            if (act === 'cblk-chk-add') {
                (blk.items = blk.items || []).push({ id: uid('ci'), text: 'Nouvelle étape', done: false });
                commitNodeMutation(ctx.pid, ctx.n, 'Ajout étape');
            } else if (act === 'cblk-chk-tog') {
                const ii = Number(btn.getAttribute('data-ii'));
                if (blk.items && blk.items[ii]) {
                    blk.items[ii].done = !blk.items[ii].done;
                    commitNodeMutation(ctx.pid, ctx.n, 'Cocher étape');
                }
            } else if (act === 'cblk-chk-del') {
                const ii = Number(btn.getAttribute('data-ii'));
                if (blk.items) {
                    blk.items.splice(ii, 1);
                    commitNodeMutation(ctx.pid, ctx.n, 'Supprimer étape');
                }
            } else if (act === 'cblk-fld-add') {
                (blk.items = blk.items || []).push({ id: uid('fi'), label: 'Champ', value: 'Valeur' });
                commitNodeMutation(ctx.pid, ctx.n, 'Ajout champ');
            } else if (act === 'cblk-tbl-add') {
                const cols = Array.isArray(blk.columns) ? blk.columns : ['Col 1', 'Col 2', 'Col 3'];
                (blk.rows = blk.rows || []).push({ id: uid('ri'), cells: cols.map((_, i) => i === 0 ? 'Nouvelle entrée' : '—') });
                commitNodeMutation(ctx.pid, ctx.n, 'Ajout ligne');
            } else if (act === 'cblk-tbl-del') {
                const ri = Number(btn.getAttribute('data-ri'));
                if (blk.rows) {
                    blk.rows.splice(ri, 1);
                    commitNodeMutation(ctx.pid, ctx.n, 'Suppression ligne');
                }
            } else if (act === 'cblk-kb-add') {
                const st0 = (blk.stages && blk.stages[0]) || 'À faire';
                (blk.cards = blk.cards || []).push({ id: uid('ki'), title: 'Tâche #' + ((blk.cards.length || 0) + 1), stage: st0 });
                commitNodeMutation(ctx.pid, ctx.n, 'Ajout carte Kanban');
            } else if (act === 'cblk-kb-mv') {
                const cid = btn.getAttribute('data-cid');
                const dir = Number(btn.getAttribute('data-dir')) || 1;
                const stages = blk.stages || ['À faire', 'En cours', 'Terminé'];
                const card = (blk.cards || []).find(c => String(c.id) === String(cid));
                if (card) {
                    const curIdx = Math.max(0, stages.indexOf(card.stage));
                    const nextIdx = Math.max(0, Math.min(stages.length - 1, curIdx + dir));
                    card.stage = stages[nextIdx];
                    commitNodeMutation(ctx.pid, ctx.n, 'Déplacement Kanban');
                }
            } else if (act === 'cblk-kb-del') {
                const cid = btn.getAttribute('data-cid');
                blk.cards = (blk.cards || []).filter(c => String(c.id) !== String(cid));
                commitNodeMutation(ctx.pid, ctx.n, 'Suppression carte Kanban');
            }
        });

        // Sauvegarde silencieuse pendant la frappe (préserve le curseur dans l'input) + commit complet au blur/change
        function applyFieldEdit(el, isFinal) {
            const act = el && el.getAttribute ? el.getAttribute('data-sh-act') : null;
            if (!act || helpers.isReadOnly()) return;
            const nid = el.getAttribute('data-nid');
            const ctx = getProjAndNode(nid);
            if (!ctx.n) return;
            const d = ctx.n.data || (ctx.n.data = {});
            const bi = Number(el.getAttribute('data-bi'));
            const blk = (Array.isArray(d.blocks) && d.blocks[bi]) ? d.blocks[bi] : null;

            if (act === 'nat-data-num') {
                d[el.getAttribute('data-k')] = Number(el.value) || 0;
            } else if (act === 'nat-data-str') {
                d[el.getAttribute('data-k')] = el.value;
            } else if (act === 'nat-prop-str') {
                ctx.n[el.getAttribute('data-k')] = el.value;
            } else if (blk) {
                if (act === 'cblk-kpi') {
                    blk[el.getAttribute('data-field')] = Number(el.value) || 0;
                } else if (act === 'cblk-chk-txt') {
                    const ii = Number(el.getAttribute('data-ii'));
                    if (blk.items && blk.items[ii]) blk.items[ii].text = el.value;
                } else if (act === 'cblk-fld') {
                    const fi = Number(el.getAttribute('data-fi'));
                    const k = el.getAttribute('data-k');
                    if (blk.items && blk.items[fi]) blk.items[fi][k] = el.value;
                } else if (act === 'cblk-tbl-cell') {
                    const ri = Number(el.getAttribute('data-ri'));
                    const ci = Number(el.getAttribute('data-ci'));
                    if (blk.rows && blk.rows[ri]) {
                        if (!Array.isArray(blk.rows[ri].cells)) blk.rows[ri].cells = [];
                        blk.rows[ri].cells[ci] = el.value;
                    }
                } else if (act === 'cblk-calc') {
                    blk[el.getAttribute('data-field')] = Number(el.value) || 0;
                    const outEl = canvasRoot.querySelector('[data-calc-out="' + nid + '_' + bi + '"]');
                    if (outEl) {
                        const unit = blk.op === '%' ? '%' : (blk.unit || '€');
                        outEl.textContent = fmtNum(evalCalcBlock(blk)) + ' ' + unit;
                    }
                } else if (act === 'cblk-note') {
                    blk.text = el.value;
                }
            }

            if (isFinal) {
                commitNodeMutation(ctx.pid, ctx.n, 'Mise à jour carte', 'sh_' + nid + '_' + act);
            } else {
                ctx.n.updatedAt = new Date().toISOString();
                if (LP.Storage && LP.Storage.save) LP.Storage.save();
            }
        }

        canvasRoot.addEventListener('input', function (ev) {
            if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-sh-act')) {
                applyFieldEdit(ev.target, false);
            }
        });

        canvasRoot.addEventListener('change', function (ev) {
            if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-sh-act')) {
                applyFieldEdit(ev.target, true);
            }
        });
    }

    /* ----------------------------------------------------------------------
       6. MOTEUR DE POSE FANTÔME INTERACTIF SUR LA MAP (GHOST PLACEMENT)
       ---------------------------------------------------------------------- */
    let activeCanvasBinding = null;
    let pendingPlaceSpec = null;

    function buildNodePartialFromSpec(spec, worldX, worldY) {
        if (spec.kind === 'lp') {
            const meta = LP.NODE_TYPES[spec.lpType] || LP.NODE_TYPES.action;
            return {
                kind: 'lp',
                lpType: spec.lpType,
                x: Math.round(worldX),
                y: Math.round(worldY),
                w: spec.w || 350,
                h: spec.h || 240,
                title: meta.defaultTitle
            };
        }
        if (spec.kind === 'crm') {
            return {
                kind: 'crm',
                crmType: spec.crmType,
                x: Math.round(worldX),
                y: Math.round(worldY)
            };
        }
        if (spec.kind === 'zone') {
            return {
                kind: 'zone',
                title: spec.title || '01 · PÔLE STRATÉGIQUE',
                themeIdx: spec.themeIdx || 0,
                x: Math.round(worldX),
                y: Math.round(worldY),
                w: spec.w || 680,
                h: spec.h || 460
            };
        }
        // Preset ou Custom user template -> node.type = 'custom'
        let blocks = [];
        if (typeof spec.buildBlocks === 'function') {
            blocks = spec.buildBlocks();
        } else if (Array.isArray(spec.blocks)) {
            blocks = deepClone(spec.blocks);
        }
        return {
            kind: 'custom',
            partial: {
                type: 'custom',
                title: spec.title || 'Carte Sur-Mesure',
                note: spec.desc || '',
                x: Math.round(worldX),
                y: Math.round(worldY),
                w: spec.w || 450,
                h: spec.h || 310,
                weight: 12,
                durationMin: 45,
                data: {
                    customId: spec.customId || spec.specId || uid('cust'),
                    badge: spec.badge || 'Module',
                    subtitle: spec.subtitle || spec.desc || '',
                    accentColor: spec.color || '#3b82f6',
                    iconName: spec.iconName || 'layers',
                    defaultW: spec.w || 450,
                    defaultH: spec.h || 310,
                    blocks: blocks
                }
            }
        };
    }

    function registerCanvasForPlacement(canvasRoot, helpers) {
        const hud = document.createElement('div');
        hud.className = 'lp-place-hud lp-cv-ui';
        canvasRoot.appendChild(hud);

        const ghost = document.createElement('div');
        ghost.className = 'lp-place-ghost';
        canvasRoot.appendChild(ghost);

        let lastClientX = 0;
        let lastClientY = 0;

        function cancelPlacement() {
            pendingPlaceSpec = null;
            canvasRoot.classList.remove('is-placing-card');
            hud.classList.remove('is-active');
            ghost.classList.remove('is-active');
        }

        function updateGhostPosition(clientX, clientY) {
            if (!pendingPlaceSpec) return;
            lastClientX = clientX;
            lastClientY = clientY;
            const rect = canvasRoot.getBoundingClientRect();
            const zoom = helpers.getZoom ? helpers.getZoom() : 1;
            const gw = pendingPlaceSpec.w || 360;
            const gh = pendingPlaceSpec.h || 240;
            const localX = clientX - rect.left - (gw * zoom) / 2;
            const localY = clientY - rect.top - 24 * zoom;

            ghost.style.width = gw + 'px';
            ghost.style.height = gh + 'px';
            ghost.style.transform = 'translate3d(' + Math.round(localX) + 'px,' + Math.round(localY) + 'px,0) scale(' + zoom.toFixed(3) + ')';

            if (helpers.toWorld) {
                const w = helpers.toWorld(clientX, clientY);
                const coordsEl = ghost.querySelector('.lp-place-ghost-coords');
                if (coordsEl) {
                    coordsEl.textContent = 'X:' + Math.round(w.x - gw / 2) + ' · Y:' + Math.round(w.y - 24);
                }
            }
        }

        function activatePlacement(spec) {
            pendingPlaceSpec = spec;
            canvasRoot.classList.add('is-placing-card');
            const c = spec.color || '#3b82f6';

            hud.innerHTML = '' +
                '<span class="lp-place-hud-dot" style="background:' + esc(c) + ';box-shadow:0 0 10px ' + esc(c) + ';"></span>' +
                '<span>Pose sur la Map : <strong>« ' + esc(spec.title) + ' »</strong> — Cliquez où vous voulez pour poser la carte <span style="color:#94a3b8;">(Maj+Clic : poser en série)</span></span>' +
                '<button type="button" class="lp-place-hud-btn" data-place-act="reopen">Changer de carte</button>' +
                '<button type="button" class="lp-place-hud-btn" data-place-act="cancel">Annuler (Échap)</button>';
            hud.classList.add('is-active');

            ghost.style.setProperty('--ghost-c', c);
            ghost.classList.toggle('is-notion-crm', spec.kind === 'crm');
            const ghostSubColor = spec.kind === 'crm' ? '#5a5955' : '#cbd5e1';
            ghost.innerHTML = '' +
                '<div>' +
                    '<div class="lp-place-ghost-top">' +
                        '<span class="lp-place-ghost-badge" style="color:#fff;background:' + esc(c) + ';">' + esc(spec.badge || 'Carte') + '</span>' +
                        '<span class="lp-place-ghost-coords">' + (spec.w || 360) + '×' + (spec.h || 240) + '</span>' +
                    '</div>' +
                    '<div class="lp-place-ghost-title">' + esc(spec.title) + '</div>' +
                    '<div style="font-size:11.5px;color:' + ghostSubColor + ';line-height:1.4;">' + esc(spec.desc || '') + '</div>' +
                '</div>' +
                '<div class="lp-place-ghost-hint">Cliquez ici pour poser cette carte sur la Map</div>';
            ghost.classList.add('is-active');

            const r = canvasRoot.getBoundingClientRect();
            updateGhostPosition(lastClientX || (r.left + r.width / 2), lastClientY || (r.top + r.height / 2));
        }

        hud.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
        hud.addEventListener('click', function (ev) {
            const b = ev.target.closest('[data-place-act]');
            if (!b) return;
            ev.stopPropagation();
            const act = b.getAttribute('data-place-act');
            if (act === 'cancel') cancelPlacement();
            else if (act === 'reopen') {
                cancelPlacement();
                openHub({ mode: 'catalog' });
            }
        });

        canvasRoot.addEventListener('pointermove', function (ev) {
            if (!pendingPlaceSpec) return;
            updateGhostPosition(ev.clientX, ev.clientY);
        });

        // Capture du clic pour poser exactement à l'emplacement choisi
        canvasRoot.addEventListener('pointerdown', function (ev) {
            if (!pendingPlaceSpec || ev.button !== 0) return;
            if (ev.target.closest && ev.target.closest('.lp-cv-ui, .lp-place-hud')) return;
            ev.preventDefault();
            ev.stopPropagation();

            const spec = pendingPlaceSpec;
            const gw = spec.w || 360;
            const wPos = helpers.toWorld ? helpers.toWorld(ev.clientX, ev.clientY) : { x: 0, y: 0 };
            const targetX = Math.round((wPos.x - gw / 2) / 12) * 12;
            const targetY = Math.round((wPos.y - 24) / 12) * 12;

            placeSpecAtCoords(spec, targetX, targetY, helpers);

            if (!ev.shiftKey) {
                cancelPlacement();
            }
        }, true);

        window.addEventListener('keydown', function (ev) {
            if (ev.key === 'Escape' && pendingPlaceSpec) {
                ev.preventDefault();
                cancelPlacement();
            }
        });

        activeCanvasBinding = {
            root: canvasRoot,
            helpers: helpers,
            activatePlacement: activatePlacement,
            cancelPlacement: cancelPlacement
        };

        return activeCanvasBinding;
    }

    function placeSpecAtCoords(spec, x, y, helpers) {
        const h = helpers || (activeCanvasBinding && activeCanvasBinding.helpers);
        if (!h) return null;
        const pid = h.getProjectId();
        const p = pid ? LP.Store.get(pid) : null;
        if (!p) return null;

        const built = buildNodePartialFromSpec(spec, x, y);
        if (built.kind === 'lp') {
            const created = LP.Store.addNode(pid, {
                type: built.lpType,
                x: built.x,
                y: built.y,
                w: built.w
            }, { source: 'studio-hub' });
            if (created && h.selectNode) h.selectNode(created.id);
            if (LP.ui && LP.ui.toast) LP.ui.toast('Carte « ' + spec.title + ' » posée sur la Map.', { type: 'success' });
            return created;
        }
        if (built.kind === 'crm') {
            if (h.addCrmNodeAt) {
                return h.addCrmNodeAt(built.crmType, { x: built.x, y: built.y });
            }
            return null;
        }
        if (built.kind === 'zone') {
            const themes = (LP.CRM && LP.CRM.ZONE_THEMES) || [{ tint: 'rgba(56,189,248,0.06)', border: 'rgba(56,189,248,0.38)' }];
            const th = themes[(built.themeIdx || 0) % themes.length];
            LP.History.record(pid, 'Pose de zone stratégique');
            if (!Array.isArray(p.graph.zones)) p.graph.zones = [];
            p.graph.zones.push({
                id: uid('zn'),
                title: built.title,
                x: built.x,
                y: built.y,
                w: built.w,
                h: built.h,
                tint: th.tint,
                border: th.border
            });
            LP.Store.touch(pid);
            if (h.onZonesChanged) h.onZonesChanged();
            if (LP.ui && LP.ui.toast) LP.ui.toast('Zone stratégique posée en arrière-plan.', { type: 'success' });
            return null;
        }
        // Custom / Preset card
        const created = LP.Store.addNode(pid, built.partial, { source: 'studio-hub' });
        if (created && h.selectNode) h.selectNode(created.id);
        if (LP.ui && LP.ui.toast) LP.ui.toast('Carte « ' + created.title + ' » posée sur la Map.', { type: 'success' });
        return created;
    }

    function beginMapPlacement(spec) {
        closeHub();
        let switchedView = false;
        if (LP.Shell && typeof LP.Shell.setView === 'function' && !activeCanvasBinding) {
            try { LP.Shell.setView('canvas'); switchedView = true; } catch (e) { }
        }
        if (!switchedView && activeCanvasBinding) {
            activeCanvasBinding.activatePlacement(spec);
        } else {
            setTimeout(function () {
                if (activeCanvasBinding) {
                    activeCanvasBinding.activatePlacement(spec);
                }
            }, 40);
        }
    }

    /* ----------------------------------------------------------------------
       7. CATALOGUE PLEINE PAGE, STUDIO NO-CODE & GALERIE TEMPLATES
       ---------------------------------------------------------------------- */
    const BUILDER_COLORS = ['#2563eb', '#0ea5e9', '#10b981', '#059669', '#6366f1', '#8b5cf6', '#f59e0b', '#d97706', '#ef4444', '#ec4899'];

    const ARCHETYPE_NOTION_META = {
        contact360:         { icon: '👤', label: 'Fiche Contact 360°' },
        table:              { icon: '🗂️', label: 'Base Table Notion' },
        kanban:             { icon: '📋', label: 'Pipeline Kanban' },
        kpi_suite:          { icon: '📊', label: 'Cockpit KPI' },
        calculator:         { icon: '🧮', label: 'Simulateur & Calcul' },
        quote_ledger:       { icon: '🧾', label: 'Devis & Facturation' },
        funnel_chart:       { icon: '📈', label: 'Entonnoir & Volumes' },
        timeline:           { icon: '🕒', label: 'Journal Chronologique' },
        checklist_playbook: { icon: '☑️', label: 'Playbook & Checklist' },
        workflow_rules:     { icon: '⚡', label: 'Automate Si / Alors' },
        scoring_radar:      { icon: '🎯', label: 'Grille de Scoring' },
        inbox_thread:       { icon: '💬', label: 'Boîte de Réception' },
        calendar_slots:     { icon: '📅', label: 'Planning & Créneaux' },
        matrix_grid:        { icon: '⊞', label: 'Matrice 4 Quadrants' },
        vault_docs:         { icon: '📁', label: 'Coffre Documentaire' },
        voip_script:        { icon: '📞', label: 'Téléphonie & Script' },
        copilot_ai:         { icon: '✦', label: 'Assistant & Synthèse IA' },
        okr_quotas:         { icon: '🏆', label: 'Objectifs & Quotas' },
        notion_doc:         { icon: '📄', label: 'Page Document Notion' },
        comparison_bench:   { icon: '⚖️', label: 'Benchmark Comparatif' }
    };

    const crmPreviewCache = Object.create(null);

    function describeCrmSeedExample(def, d) {
        d = d || {};
        switch (def.archetype) {
            case 'contact360':
                return 'Fiche complète de ' + (d.name || 'contact clé') + ' (' + (d.role || 'Décideur') + ' · ' + (d.company || 'Compte B2B') + ') avec téléphone, email, tags métiers, LTV chiffrée et bloc-notes.';
            case 'kanban': {
                const st = Array.isArray(d.stages) ? d.stages : [];
                const cnt = Array.isArray(d.cards) ? d.cards.length : 0;
                return 'Pipeline ' + st.length + ' étapes (' + st.slice(0, 4).join(' → ') + ') pré-rempli avec ' + cnt + ' dossiers chiffrés déplaçables et cumul financier par colonne.';
            }
            case 'kpi_suite': {
                const kp = Array.isArray(d.kpis) ? d.kpis.map(k => k.label + ' : ' + k.value).join(' · ') : '';
                return 'Indicateurs opérationnels en direct (' + (kp || def.title) + ') avec évolution %, jauge d\'avancement et cible périodique.';
            }
            case 'calculator':
                return 'Simulateur interactif à 4 entrées (' + (d.labelA || 'Base') + ', ' + (d.labelB || 'Taux %') + ', ' + (d.labelC || 'Durée/Qté') + ', ' + (d.labelD || 'Remise') + ') calculant automatiquement Base nette, Marge et Échéance.';
            case 'quote_ledger': {
                const lCnt = Array.isArray(d.lines) ? d.lines.length : 0;
                return 'Chiffrage multi-lignes (' + (d.ref || 'DEV-2026') + ' · ' + (d.client || 'Client') + ') avec ' + lCnt + ' postes détaillés, quantités, PU HT, remise % et total HT / TTC automatique.';
            }
            case 'funnel_chart': {
                const b = Array.isArray(d.bars) ? d.bars.map(x => x.label).join(' → ') : '';
                return ' Répartition visuelle et volumes chiffrés sur chaque palier (' + (b || 'Étapes clés') + ') avec ajustement rapide.';
            }
            case 'timeline': {
                const tCnt = Array.isArray(d.items) ? d.items.length : 0;
                return 'Fil chronologique filtrable par canal (Appel, Email, RDV) comprenant ' + tCnt + ' échanges horodatés et ajout de note en direct.';
            }
            case 'checklist_playbook': {
                const cCnt = Array.isArray(d.items) ? d.items.length : 0;
                return 'Protocole opérationnel en ' + cCnt + ' étapes cochables avec responsable assigné, barre de complétion % et ajout d\'actions.';
            }
            case 'workflow_rules': {
                const rCnt = Array.isArray(d.rules) ? d.rules.length : 0;
                return rCnt + ' règles conditionnelles actives (Déclencheur ⚡ → Condition → Action automatique) avec compteur d\'exécutions et bouton Actif/Pause.';
            }
            case 'scoring_radar': {
                const cr = Array.isArray(d.criteria) ? d.criteria.map(c => c.label).join(', ') : '';
                return 'Notation pondérée /100 sur ' + (d.entity || 'le dossier') + ' avec curseurs interactifs (' + (cr || 'Critères clés') + ') et grade automatique A+/A/B/C.';
            }
            case 'inbox_thread':
                return 'Boîte de réception multi-canaux avec conversations clients pré-chargées, compteur SLA et champ de réponse rapide.';
            case 'calendar_slots': {
                const sCnt = Array.isArray(d.slots) ? d.slots.length : 0;
                return 'Agenda opérationnel (' + (d.dayLabel || 'Planning') + ') avec ' + sCnt + ' créneaux horaires affectés, ressources et statuts cliquables.';
            }
            case 'matrix_grid': {
                const qNames = Array.isArray(d.quadrants) ? d.quadrants.map(q => q.title).join(' · ') : '';
                return 'Matrice stratégique à 4 quadrants (' + (qNames || 'Segmentation') + ') permettant de classer et faire pivoter chaque élément en un clic.';
            }
            case 'vault_docs': {
                const dCnt = Array.isArray(d.docs) ? d.docs.length : 0;
                return 'Coffre documentaire contenant ' + dCnt + ' pièces métiers horodatées avec poids, date et cycle de validation / signature.';
            }
            case 'voip_script':
                return 'Poste d\'appel intégré pour ' + (d.contact || 'le contact') + ' avec chronomètre live, trames d\'argumentaire par onglet et prise de notes.';
            case 'copilot_ai':
                return 'Module d\'analyse et rédaction assistée (Synthèse, Relance Email, Audit Risques, Next Action) pré-rempli sur le contexte du dossier.';
            case 'okr_quotas': {
                const gNames = Array.isArray(d.goals) ? d.goals.map(g => g.label).join(' · ') : '';
                return 'Suivi d\'objectifs chiffrés et quotas (' + (gNames || 'Objectifs') + ') avec saisie directe du réalisé et barres d\'atteinte %.';
            }
            case 'notion_doc':
                return 'Page structurée façon Notion avec encadré Callout éditable en tête et corps de document prêt à compléter.';
            case 'comparison_bench': {
                const oNames = Array.isArray(d.options) ? d.options.map(o => o.name).join(' vs ') : '';
                return 'Tableau comparatif multicritères (' + (oNames || 'Options') + ') avec score, tarif/valeur et sélection de l\'option retenue.';
            }
            case 'table':
            default: {
                const cols = Array.isArray(d.columns) ? d.columns.join(', ') : 'Colonnes métiers';
                const rCnt = Array.isArray(d.rows) ? d.rows.length : 0;
                const sample1 = (Array.isArray(d.rows) && d.rows[0] && d.rows[0].c1) ? ' (ex : ' + d.rows[0].c1 + ')' : '';
                return 'Base de données Notion à ' + (Array.isArray(d.columns) ? d.columns.length : 5) + ' colonnes (' + cols + ') pré-remplie avec ' + rCnt + ' entrées réalistes' + sample1 + ', recherche instantanée et statuts cliquables.';
            }
        }
    }

    function getCrmFullPreviewBundle(crmType) {
        if (crmPreviewCache[crmType]) return crmPreviewCache[crmType];
        const api = window.CRMBlocksCatalog;
        if (!api || !LP.CRM || !LP.CRM.createCrmNodePartial || !LP.CRM.renderNodeWidget) {
            return { widgetHtml: '', exampleText: '', archLabel: 'Module Notion', archIcon: '📄' };
        }
        const def = api.getBlockDef(crmType);
        const partial = LP.CRM.createCrmNodePartial(crmType, { x: 0, y: 0 });
        const virtualNode = Object.assign({ id: 'prev_' + crmType }, partial);
        const widgetHtml = LP.CRM.renderNodeWidget(virtualNode, true);
        const exampleText = describeCrmSeedExample(def, virtualNode.data && virtualNode.data.crmState);
        const meta = ARCHETYPE_NOTION_META[def.archetype] || { icon: '📄', label: 'Module Notion' };
        const bundle = {
            widgetHtml: widgetHtml,
            exampleText: exampleText,
            archLabel: meta.label,
            archIcon: meta.icon
        };
        crmPreviewCache[crmType] = bundle;
        return bundle;
    }

    const hubState = {
        open: false,
        mode: 'catalog', // 'catalog' | 'builder' | 'templates' | 'guide'
        cat: 'pole_all', // 'pole_all' | 'custom_mine' | 'zones' | 'crm_all' | 'pole_vision'... | 'c01'...'c16'
        engineFilter: 'all', // 'all' | 'kpi' | 'table' | 'kanban' | 'checklist' | 'calc' | 'decision' | 'notes'
        query: '',
        crmLimit: 36,
        zoomCrmSpecId: null,
        editNodeId: null,
        editTemplateId: null,
        draft: null
    };

    function resetBuilderDraft(fromTemplate, fromNode) {
        if (fromNode) {
            const d = fromNode.data || {};
            hubState.draft = {
                title: fromNode.title || 'Ma Carte Sur-Mesure',
                subtitle: d.subtitle || fromNode.note || '',
                badge: d.badge || 'Sur-Mesure',
                color: d.accentColor || '#2563eb',
                sizeKey: 'M',
                w: fromNode.w || d.defaultW || 450,
                h: fromNode.h || d.defaultH || 310,
                blocks: deepClone(Array.isArray(d.blocks) ? d.blocks : [])
            };
            return;
        }
        if (fromTemplate) {
            hubState.draft = deepClone(fromTemplate);
            return;
        }
        hubState.draft = {
            title: 'Nouvelle Carte Stratégique',
            subtitle: 'Objectif, indicateurs et suivi opérationnel',
            badge: 'Sur-Mesure',
            color: '#2563eb',
            sizeKey: 'M',
            w: 450,
            h: 310,
            blocks: [
                createDefaultBlockByType('kpi'),
                createDefaultBlockByType('checklist')
            ]
        };
    }

    function ensureHubDom() {
        let ov = document.getElementById('lpStudioHubOverlay');
        if (!ov) {
            ov = document.createElement('div');
            ov.id = 'lpStudioHubOverlay';
            ov.setAttribute('role', 'dialog');
            ov.setAttribute('aria-modal', 'true');
            document.body.appendChild(ov);
            bindHubEvents(ov);
        }
        return ov;
    }

    function openHub(opts) {
        opts = opts || {};
        if (activeCanvasBinding) activeCanvasBinding.cancelPlacement();
        hubState.open = true;
        if (opts.mode) hubState.mode = opts.mode;
        if (opts.cat) hubState.cat = opts.cat;
        hubState.editNodeId = opts.editNodeId || null;
        hubState.editTemplateId = opts.editTemplateId || null;

        if (hubState.mode === 'builder') {
            if (hubState.editNodeId && activeCanvasBinding) {
                const pid = activeCanvasBinding.helpers.getProjectId();
                const p = pid ? LP.Store.get(pid) : null;
                const n = p ? LP.Graph.node(p, hubState.editNodeId) : null;
                resetBuilderDraft(null, n);
            } else if (hubState.editTemplateId) {
                const tpl = loadCustomTemplates().find(t => t.customId === hubState.editTemplateId);
                resetBuilderDraft(tpl, null);
            } else if (!hubState.draft) {
                resetBuilderDraft();
            }
        }

        const ov = ensureHubDom();
        ov.classList.add('is-open');
        renderHub();
    }

    function closeHub() {
        hubState.open = false;
        const ov = document.getElementById('lpStudioHubOverlay');
        if (ov) ov.classList.remove('is-open');
    }

    function collectCatalogItems() {
        const items = [];
        const customList = loadCustomTemplates();

        // 1. Cartes créées par l'utilisateur
        customList.forEach(function (ct) {
            const firstBlk = (ct.blocks && ct.blocks[0] && ct.blocks[0].type) || 'fields';
            items.push({
                specId: 'custom:' + ct.customId,
                customId: ct.customId,
                isUserCustom: true,
                kind: 'custom',
                groupKey: 'custom_mine',
                groupLabel: 'Mes Cartes Sur-Mesure',
                title: ct.title,
                subtitle: ct.subtitle,
                desc: ct.subtitle || 'Carte personnalisée composée de ' + ((ct.blocks && ct.blocks.length) || 0) + ' bloc(s) interactif(s).',
                badge: ct.badge || 'Sur-Mesure',
                color: ct.color || '#10b981',
                w: ct.w || 450,
                h: ct.h || 310,
                previewKind: firstBlk === 'fields' ? 'fields' : firstBlk,
                blocks: ct.blocks || []
            });
        });

        // 2. 24 Cartes Stratégiques Projet de Vie & Workflows
        STRATEGIC_CARDS.forEach(function (sc) {
            const pole = STRATEGIC_POLES.find(p => p.id === sc.poleId) || STRATEGIC_POLES[0];
            items.push(Object.assign({}, sc, {
                groupKey: sc.poleId,
                groupLabel: 'Pôle ' + pole.num + ' · ' + pole.label
            }));
        });

        // 3. Cadres de Zones Stratégiques d'arrière-plan
        const zoneThemes = (LP.CRM && LP.CRM.ZONE_THEMES) || [];
        [
            { title: '01 · VISION, OBJECTIFS & CADRAGE', idx: 0, c: '#38bdf8', desc: 'Grand cadre d\'arrière-plan redimensionnable pour regrouper votre Vision, vos Objectifs et vos Ressources.' },
            { title: '02 · STRATÉGIE, PLAN & BUDGET', idx: 1, c: '#3b82f6', desc: 'Zone structurante pour organiser votre Roadmap OKR, votre Budget et vos Comparatifs.' },
            { title: '03 · EXÉCUTION, ACTIONS & SPRINT', idx: 2, c: '#10b981', desc: 'Zone dédiée aux blocs Action, Jalons, Sprints Kanban et Routines reliées à l\'Agenda.' },
            { title: '04 · PIPELINE MÉTIER, RISQUES & KPI', idx: 4, c: '#8b5cf6', desc: 'Zone de pilotage regroupant vos cartes CRM, vos indicateurs chiffrés et la maîtrise des risques.' }
        ].forEach(function (z, zi) {
            items.push({
                specId: 'zone:' + zi,
                kind: 'zone',
                themeIdx: z.idx % Math.max(1, zoneThemes.length),
                groupKey: 'zones',
                groupLabel: 'Zones Stratégiques d\'Arrière-Plan',
                title: z.title,
                badge: 'Zone Map',
                color: z.c,
                w: 720,
                h: 460,
                previewKind: 'kanban',
                desc: z.desc
            });
        });

        // 4. 346 Modules Métiers & SaaS CRM
        const api = window.CRMBlocksCatalog;
        if (api && Array.isArray(api.BLOCKS)) {
            api.BLOCKS.forEach(function (b) {
                const cat = api.getCategory(b.catId);
                const archMeta = ARCHETYPE_NOTION_META[b.archetype] || { icon: '📄', label: 'Module Notion' };
                items.push({
                    specId: 'crm:' + b.type,
                    kind: 'crm',
                    crmType: b.type,
                    archetype: b.archetype,
                    archLabel: archMeta.label,
                    archIcon: archMeta.icon,
                    groupKey: b.catId,
                    groupLabel: cat.num + ' · ' + cat.label,
                    title: b.title,
                    badge: b.sub || cat.label,
                    color: cat.color || '#2563eb',
                    w: b.defaultW || 460,
                    h: b.defaultH || 320,
                    previewKind: mapArchetypeToPreviewKind(b.archetype),
                    desc: b.desc
                });
            });
        }

        return items;
    }

    function deployArchitecture360OnCurrentMap() {
        if (!activeCanvasBinding) return;
        const h = activeCanvasBinding.helpers;
        const pid = h.getProjectId();
        const p = pid ? LP.Store.get(pid) : null;
        if (!p) return;

        const bounds = p.graph.nodes.length ? LP.Graph.bounds(p.graph.nodes) : { maxX: -120, minY: 0 };
        const bx = p.graph.nodes.length ? (bounds.maxX + 180) : 40;
        const by = p.graph.nodes.length ? bounds.minY : 40;

        LP.History.record(pid, 'Déploiement Architecture Stratégique 360°');
        LP.History.suspend();
        try {
            if (!Array.isArray(p.graph.zones)) p.graph.zones = [];
            const zDefs = [
                { title: '01 · VISION & CADRAGE', x: bx - 30, y: by - 40, w: 820, h: 360, tint: 'rgba(37,99,235,0.06)', border: 'rgba(96,165,250,0.38)' },
                { title: '02 · STRATÉGIE & BUDGET', x: bx + 830, y: by - 40, w: 560, h: 360, tint: 'rgba(99,102,241,0.06)', border: 'rgba(165,180,252,0.38)' },
                { title: '03 · EXÉCUTION & SPRINT', x: bx - 30, y: by + 360, w: 820, h: 410, tint: 'rgba(16,185,129,0.055)', border: 'rgba(52,211,153,0.38)' },
                { title: '04 · PILOTAGE & RÉSULTATS KPI', x: bx + 830, y: by + 360, w: 560, h: 410, tint: 'rgba(245,158,11,0.055)', border: 'rgba(251,191,36,0.38)' }
            ];
            zDefs.forEach(z => p.graph.zones.push(Object.assign({ id: uid('zn') }, z)));

            const nObj = LP.Store.addNode(pid, { type: 'objective', title: 'Objectif Majeur 90 Jours', x: bx, y: by + 10, w: 370, data: { kpiLabel: 'Avancement global', kpiUnit: '%', kpiTarget: 100, kpiCurrent: 20, vision: 'Construire un système structuré, rentable et maîtrisé.' } }, { record: false });
            const nRes = LP.Store.addNode(pid, { type: 'resource', title: 'Ressources & Levier Mobilisés', x: bx + 410, y: by + 10, w: 350, data: { budget: '3 500 € · Stack SaaS', link: 'Équipe & Outils prêts', ready: true } }, { record: false });

            const budgetSpec = STRATEGIC_CARDS.find(s => s.specId === 'preset:budget_profit');
            const nBud = LP.Store.addNode(pid, buildNodePartialFromSpec(budgetSpec, bx + 860, by + 5).partial, { record: false });

            const kanbanSpec = STRATEGIC_CARDS.find(s => s.specId === 'preset:sprint_kanban');
            const nKan = LP.Store.addNode(pid, buildNodePartialFromSpec(kanbanSpec, bx, by + 410).partial, { record: false });

            const kpiSpec = STRATEGIC_CARDS.find(s => s.specId === 'preset:kpi_dashboard');
            const nKpi = LP.Store.addNode(pid, buildNodePartialFromSpec(kpiSpec, bx + 860, by + 410).partial, { record: false });

            if (nObj && nRes) LP.Store.addEdge(pid, { from: nObj.id, fromPort: 'right', to: nRes.id, toPort: 'left' }, { record: false });
            if (nRes && nBud) LP.Store.addEdge(pid, { from: nRes.id, fromPort: 'right', to: nBud.id, toPort: 'left' }, { record: false });
            if (nObj && nKan) LP.Store.addEdge(pid, { from: nObj.id, fromPort: 'bottom', to: nKan.id, toPort: 'top' }, { record: false });
            if (nKan && nKpi) LP.Store.addEdge(pid, { from: nKan.id, fromPort: 'right', to: nKpi.id, toPort: 'left' }, { record: false });
        } finally {
            LP.History.resume();
        }
        LP.Store._afterGraph(pid, 'studio-template');
        if (h.onZonesChanged) h.onZonesChanged();
        closeHub();
        if (h.fit) setTimeout(function () { h.fit(); }, 60);
        if (LP.ui && LP.ui.toast) LP.ui.toast('Architecture Stratégique 360° déployée sur la Map.', { type: 'success' });
    }

    function deployCrmPackOnCurrentMap(tplId) {
        const api = window.CRMBlocksCatalog;
        if (!api || !activeCanvasBinding) return;
        const h = activeCanvasBinding.helpers;
        const pid = h.getProjectId();
        const p = pid ? LP.Store.get(pid) : null;
        const tpl = api.TEMPLATES.find(t => t.id === tplId);
        if (!p || !tpl) return;

        const bounds = p.graph.nodes.length ? LP.Graph.bounds(p.graph.nodes) : { maxX: -120, minY: 0 };
        const baseX = p.graph.nodes.length ? (bounds.maxX + 160) : 40;
        const baseY = p.graph.nodes.length ? bounds.minY : 40;
        const themes = (LP.CRM && LP.CRM.ZONE_THEMES) || [{ tint: 'rgba(56,189,248,0.06)', border: 'rgba(56,189,248,0.38)' }];

        LP.History.record(pid, 'Déploiement Template ' + tpl.name);
        LP.History.suspend();
        try {
            if (!Array.isArray(p.graph.zones)) p.graph.zones = [];
            (tpl.zones || []).forEach(function (z, zi) {
                const th = themes[zi % themes.length];
                p.graph.zones.push({ id: uid('zn'), title: z.title, x: baseX + z.x, y: baseY + z.y, w: z.w, h: z.h, tint: th.tint, border: th.border });
            });
            const createdNodes = [];
            (tpl.blocks || []).forEach(function (b) {
                const partial = LP.CRM.createCrmNodePartial(b.type, { x: baseX + b.x, y: baseY + b.y });
                partial.w = b.w || partial.w;
                partial.h = b.h || partial.h;
                createdNodes.push(LP.Store.addNode(pid, partial, { record: false }));
            });
            (tpl.links || []).forEach(function (lk) {
                const a = createdNodes[lk.fromIdx], b = createdNodes[lk.toIdx];
                if (a && b) LP.Store.addEdge(pid, { from: a.id, fromPort: 'right', to: b.id, toPort: 'left', label: lk.label || '' }, { record: false });
            });
        } finally {
            LP.History.resume();
        }
        LP.Store._afterGraph(pid, 'crm-pack');
        if (h.onZonesChanged) h.onZonesChanged();
        closeHub();
        if (h.fit) setTimeout(function () { h.fit(); }, 60);
        if (LP.ui && LP.ui.toast) LP.ui.toast('Système « ' + tpl.name + ' » déployé sur la Map.', { type: 'success' });
    }

    function renderCatalogModeHtml(allItems) {
        const customList = loadCustomTemplates();
        const api = window.CRMBlocksCatalog;
        const crmCats = (api && api.CATEGORIES) ? api.CATEGORIES : [];
        const q = hubState.query.trim().toLowerCase();

        const counts = Object.create(null);
        allItems.forEach(it => { counts[it.groupKey] = (counts[it.groupKey] || 0) + 1; });
        const stratTotal = STRATEGIC_CARDS.length;

        // Sidebar navigation claire par univers
        const sbHtml = '' +
            '<aside class="lph-sidebar">' +
                '<div class="lph-sb-group-title">Vue Stratégique</div>' +
                '<button type="button" class="lph-sb-item ' + (hubState.cat === 'pole_all' ? 'is-active' : '') + '" data-hub-cat="pole_all">' +
                    '<span class="lph-sb-left"><span class="lph-sb-dot" style="background:#3b82f6;"></span><span class="lph-sb-lbl">Projet de Vie &amp; Stratégie</span></span>' +
                    '<span class="lph-sb-cnt">' + stratTotal + '</span>' +
                '</button>' +
                '<button type="button" class="lph-sb-item ' + (hubState.cat === 'custom_mine' ? 'is-active' : '') + '" data-hub-cat="custom_mine">' +
                    '<span class="lph-sb-left"><span class="lph-sb-dot" style="background:#10b981;"></span><span class="lph-sb-lbl">Mes Cartes Sur-Mesure</span></span>' +
                    '<span class="lph-sb-cnt">' + customList.length + '</span>' +
                '</button>' +
                '<button type="button" class="lph-sb-item ' + (hubState.cat === 'zones' ? 'is-active' : '') + '" data-hub-cat="zones">' +
                    '<span class="lph-sb-left"><span class="lph-sb-dot" style="background:#38bdf8;"></span><span class="lph-sb-lbl">Cadres de Zones Map</span></span>' +
                    '<span class="lph-sb-cnt">4</span>' +
                '</button>' +
                '<button type="button" class="lph-sb-item ' + (hubState.cat === 'everything' ? 'is-active' : '') + '" data-hub-cat="everything">' +
                    '<span class="lph-sb-left"><span class="lph-sb-dot" style="background:#94a3b8;"></span><span class="lph-sb-lbl">Tout le Catalogue</span></span>' +
                    '<span class="lph-sb-cnt">' + allItems.length + '</span>' +
                '</button>' +

                '<div class="lph-sb-group-title">4 Pôles Projet de Vie</div>' +
                STRATEGIC_POLES.map(function (p) {
                    return '<button type="button" class="lph-sb-item ' + (hubState.cat === p.id ? 'is-active' : '') + '" data-hub-cat="' + esc(p.id) + '">' +
                        '<span class="lph-sb-left"><span class="lph-sb-dot" style="background:' + esc(p.color) + ';"></span><span class="lph-sb-lbl">' + esc(p.num + ' · ' + p.label) + '</span></span>' +
                        '<span class="lph-sb-cnt">' + (counts[p.id] || 0) + '</span>' +
                    '</button>';
                }).join('') +

                '<div class="lph-sb-group-title">Modules Métiers &amp; CRM (' + (api ? api.BLOCKS.length : 0) + ')</div>' +
                '<button type="button" class="lph-sb-item ' + (hubState.cat === 'crm_all' ? 'is-active' : '') + '" data-hub-cat="crm_all">' +
                    '<span class="lph-sb-left"><span class="lph-sb-dot" style="background:#ffffff;border:1px solid #cbd5e1;"></span><span class="lph-sb-lbl">Tous les Modules CRM (Notion)</span></span>' +
                    '<span class="lph-sb-cnt">' + (api ? api.BLOCKS.length : 0) + '</span>' +
                '</button>' +
                crmCats.map(function (c) {
                    return '<button type="button" class="lph-sb-item ' + (hubState.cat === c.id ? 'is-active' : '') + '" data-hub-cat="' + esc(c.id) + '">' +
                        '<span class="lph-sb-left"><span class="lph-sb-dot" style="background:' + esc(c.color) + ';"></span><span class="lph-sb-lbl">' + esc(c.num + ' · ' + c.label) + '</span></span>' +
                        '<span class="lph-sb-cnt">' + (counts[c.id] || 0) + '</span>' +
                    '</button>';
                }).join('') +
            '</aside>';

        // Filtrage
        const filtered = allItems.filter(function (it) {
            if (!q) {
                if (hubState.cat === 'pole_all') {
                    if (it.groupKey.indexOf('pole_') !== 0) return false;
                } else if (hubState.cat === 'crm_all') {
                    if (it.kind !== 'crm') return false;
                } else if (hubState.cat !== 'everything') {
                    if (it.groupKey !== hubState.cat) return false;
                }
            } else {
                if (hubState.cat === 'crm_all') {
                    if (it.kind !== 'crm') return false;
                } else if (hubState.cat !== 'pole_all' && hubState.cat !== 'everything' && it.groupKey !== hubState.cat) {
                    return false;
                }
                const hay = (it.title + ' ' + it.desc + ' ' + it.badge + ' ' + it.groupLabel + ' ' + (it.archLabel || '')).toLowerCase();
                if (hay.indexOf(q) < 0) return false;
            }
            if (hubState.engineFilter !== 'all' && it.previewKind !== hubState.engineFilter) return false;
            return true;
        });

        // Bannière explicative contextuelle
        let bannerTitle = 'Architecture Projet de Vie & Workflows — Sélection Stratégique';
        let bannerDesc = 'Cliquez sur n\'importe quelle carte ci-dessous : le catalogue se referme aussitôt et la carte suit votre souris pour que vous puissiez la poser exactement à l\'endroit souhaité sur votre Map.';
        const activePole = STRATEGIC_POLES.find(p => p.id === hubState.cat);
        if (activePole) {
            bannerTitle = 'Pôle ' + activePole.num + ' — ' + activePole.label;
            bannerDesc = activePole.summary;
        } else if (hubState.cat === 'custom_mine') {
            bannerTitle = 'Mes Cartes & Blocs Créés Sur-Mesure';
            bannerDesc = 'Retrouvez ici toutes vos cartes personnalisées. Vous pouvez les poser sur la Map, les modifier ou en assembler une nouvelle en quelques secondes.';
        } else if (hubState.cat === 'zones') {
            bannerTitle = 'Cadres de Zones Stratégiques (Arrière-Plan de la Map)';
            bannerDesc = 'Posez de grands cadres visuels colorés en arrière-plan de votre Map pour séparer visuellement vos pôles (Vision, Exécution, Pipeline, Finance).';
        } else if (hubState.cat === 'crm_all') {
            bannerTitle = '346 Modules Métiers & CRM — Style Blanc Notion avec Aperçu Complet';
            bannerDesc = 'Chaque carte CRM est présentée en blanc type Notion avec sa description détaillée et un aperçu complet pré-rempli avec un exemple métier concret. Choisissez une carte pour la poser directement sur votre Map.';
        } else if (api && /^c\d+/.test(hubState.cat)) {
            const cc = api.getCategory(hubState.cat);
            if (cc) {
                bannerTitle = 'Secteur Métier ' + cc.num + ' — ' + cc.label + ' (Cartes Blanches Notion)';
                bannerDesc = 'Chaque module ci-dessous affiche sa description métier complète et son aperçu réel pré-rempli avec des données d\'exemple concrètes. Cliquez sur « Choisir & Poser » pour l\'installer sur la Map.';
            }
        }

        const engineFilters = [
            { id: 'all', label: 'Tous les formats' },
            { id: 'kpi', label: 'KPI & Jauges' },
            { id: 'checklist', label: 'Actions & Checklists' },
            { id: 'table', label: 'Tableaux de suivi' },
            { id: 'kanban', label: 'Tableaux Kanban' },
            { id: 'calc', label: 'Calculateurs & Budget' },
            { id: 'decision', label: 'Décisions & Flux' },
            { id: 'notes', label: 'Notes & Synthèses' }
        ];

        // Pagination fluide uniquement quand on affiche les 346 cartes CRM d'un coup sans recherche
        const useCrmPagination = !q && (hubState.cat === 'crm_all' || hubState.cat === 'everything') && filtered.length > hubState.crmLimit;
        const visibleList = useCrmPagination ? filtered.slice(0, hubState.crmLimit) : filtered;

        // Groupement visuel propre par section
        const grouped = [];
        const gMap = Object.create(null);
        visibleList.forEach(function (it) {
            if (!gMap[it.groupKey]) {
                gMap[it.groupKey] = { key: it.groupKey, label: it.groupLabel, list: [] };
                grouped.push(gMap[it.groupKey]);
            }
            gMap[it.groupKey].list.push(it);
        });

        let gridContent = '';
        if (!filtered.length) {
            gridContent = '<div class="lph-b-card" style="text-align:center;padding:42px 20px;">' +
                '<h4 style="font-size:15px;">Aucune carte ne correspond à ce filtre</h4>' +
                '<p style="color:#94a3b8;font-size:12.8px;margin-bottom:16px;">Essayez un autre mot-clé, réinitialisez le filtre ou créez directement votre propre carte sur-mesure.</p>' +
                '<button type="button" class="lph-cta-btn is-primary" data-hub-act="open-builder">+ Créer ma propre carte sur-mesure</button>' +
            '</div>';
        } else {
            gridContent = grouped.map(function (grp) {
                const isCrmGroup = grp.list.some(x => x.kind === 'crm');
                return '' +
                    '<div class="lph-sec-heading">' +
                        '<h4>' + esc(grp.label) + '</h4>' +
                        '<span>' + grp.list.length + ' carte' + (grp.list.length > 1 ? 's' : '') + (isCrmGroup ? ' · Style Blanc Notion' : '') + '</span>' +
                    '</div>' +
                    '<div class="lph-cards-grid' + (isCrmGroup ? ' is-crm-notion-grid' : '') + '">' +
                        grp.list.map(function (it) {
                            if (it.kind === 'crm') {
                                const bundle = getCrmFullPreviewBundle(it.crmType);
                                return '' +
                                    '<article class="lph-card is-notion-crm" style="--lph-c:' + esc(it.color) + ';">' +
                                        '<div class="lph-ncrm-top">' +
                                            '<span class="lph-ncrm-bread"><span class="lph-ncrm-dot"></span><span>' + esc(it.groupLabel) + ' · ' + esc(it.badge) + '</span></span>' +
                                            '<span class="lph-ncrm-badges">' +
                                                '<span class="lph-ncrm-arch">' + esc(bundle.archLabel) + '</span>' +
                                                '<span class="lph-ncrm-dim">' + (it.w || 460) + '×' + (it.h || 320) + '</span>' +
                                            '</span>' +
                                        '</div>' +
                                        '<div class="lph-ncrm-title-row">' +
                                            '<span class="lph-ncrm-emoji">' + esc(bundle.archIcon) + '</span>' +
                                            '<h5 class="lph-ncrm-title">' + esc(it.title) + '</h5>' +
                                        '</div>' +
                                        '<div class="lph-ncrm-desc-box">' +
                                            '<p class="lph-ncrm-desc-main">' + esc(it.desc) + '</p>' +
                                            '<p class="lph-ncrm-desc-example"><strong>Exemple &amp; structure inclus :</strong> ' + esc(bundle.exampleText) + '</p>' +
                                        '</div>' +
                                        '<div class="lph-ncrm-preview-wrap">' +
                                            '<div class="lph-ncrm-preview-bar">' +
                                                '<span>Aperçu complet de la carte (Exemple pré-rempli)</span>' +
                                                '<span class="lph-ncrm-preview-live">100% Interactif sur la Map</span>' +
                                            '</div>' +
                                            '<div class="lph-ncrm-preview-body">' +
                                                bundle.widgetHtml +
                                            '</div>' +
                                        '</div>' +
                                        '<div class="lph-ncrm-foot">' +
                                            '<button type="button" class="lph-ncrm-pick-btn" data-pick-spec="' + esc(it.specId) + '">Choisir &amp; Poser sur la Map →</button>' +
                                            '<button type="button" class="lph-ncrm-zoom-btn" data-zoom-crm="' + esc(it.specId) + '" title="Ouvrir cette carte en plein format 1:1">🔍 Aperçu 1:1</button>' +
                                        '</div>' +
                                    '</article>';
                            }
                            return '' +
                                '<article class="lph-card" style="--lph-c:' + esc(it.color) + ';" data-pick-spec="' + esc(it.specId) + '">' +
                                    '<div class="lph-card-top">' +
                                        '<span class="lph-card-pole">' + esc(it.badge) + '</span>' +
                                        '<span class="lph-card-dim">' + (it.w || 360) + '×' + (it.h || 240) + '</span>' +
                                    '</div>' +
                                    renderMiniPreviewHtml(it.previewKind, it.color) +
                                    '<h5 class="lph-card-title">' + esc(it.title) + '</h5>' +
                                    '<p class="lph-card-desc">' + esc(it.desc) + '</p>' +
                                    '<div class="lph-card-foot">' +
                                        '<button type="button" class="lph-pick-btn" data-pick-spec="' + esc(it.specId) + '">Choisir &amp; Poser sur la Map →</button>' +
                                        (it.isUserCustom
                                            ? '<button type="button" class="lph-icon-btn" data-edit-cust="' + esc(it.customId) + '" title="Modifier ce modèle">✎</button>' +
                                              '<button type="button" class="lph-icon-btn is-danger" data-del-cust="' + esc(it.customId) + '" title="Supprimer ce modèle">✕</button>'
                                            : '') +
                                    '</div>' +
                                '</article>';
                        }).join('') +
                    '</div>';
            }).join('');

            if (useCrmPagination) {
                const rem = filtered.length - visibleList.length;
                gridContent += '<div class="lph-ncrm-more-wrap">' +
                    '<button type="button" class="lph-cta-btn is-primary" data-hub-act="crm-load-more">Afficher +48 cartes suivantes (' + visibleList.length + ' / ' + filtered.length + ')</button>' +
                    '<button type="button" class="lph-cta-btn" data-hub-act="crm-load-all">Tout afficher sur la page (+' + rem + ' cartes)</button>' +
                '</div>';
            }
        }

        return '' +
            '<div class="lph-body">' +
                sbHtml +
                '<main class="lph-main">' +
                    '<div class="lph-context-banner">' +
                        '<div class="lph-ctx-info">' +
                            '<h3>' + esc(bannerTitle) + '</h3>' +
                            '<p>' + esc(bannerDesc) + '</p>' +
                        '</div>' +
                        '<div class="lph-ctx-actions">' +
                            '<button type="button" class="lph-cta-btn" data-hub-mode="templates">Templates Clés-en-Main</button>' +
                            '<button type="button" class="lph-cta-btn is-primary" data-hub-act="open-builder">+ Créer ma Carte / Bloc Sur-Mesure</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="lph-filter-pills">' +
                        engineFilters.map(f => '<button type="button" class="lph-fpill ' + (hubState.engineFilter === f.id ? 'is-active' : '') + '" data-hub-efilter="' + f.id + '">' + esc(f.label) + '</button>').join('') +
                    '</div>' +
                    gridContent +
                '</main>' +
            '</div>';
    }

    function renderBuilderModeHtml() {
        if (!hubState.draft) resetBuilderDraft();
        const dr = hubState.draft;
        const blockPalette = [
            { t: 'kpi', name: '+ Indicateur KPI', sub: 'Cible chiffrée + barre %' },
            { t: 'checklist', name: '+ Checklist d\'actions', sub: 'Étapes à cocher + jauge' },
            { t: 'table', name: '+ Tableau sur-mesure', sub: 'Colonnes & lignes libres' },
            { t: 'kanban', name: '+ Mini-Kanban', sub: 'Colonnes d\'avancement' },
            { t: 'fields', name: '+ Champs Clé / Valeur', sub: 'Infos structurées' },
            { t: 'calc', name: '+ Calculateur Auto', sub: 'CA − Coûts = Marge, ROI…' },
            { t: 'notes', name: '+ Zone Brief / Texte', sub: 'Notes éditables en direct' }
        ];

        const typeLabels = {
            kpi: 'Bloc Indicateur KPI',
            checklist: 'Bloc Checklist Interactive',
            table: 'Bloc Tableau Dynamique',
            kanban: 'Bloc Mini-Kanban',
            fields: 'Bloc Champs Structurés',
            calc: 'Bloc Calculateur Automatique',
            notes: 'Bloc Notes & Brief'
        };

        return '' +
            '<div class="lph-builder-layout">' +
                '<div class="lph-builder-form">' +
                    '<div class="lph-b-card">' +
                        '<h4>1. Identité &amp; Format de votre Carte</h4>' +
                        '<div class="lph-b-grid2">' +
                            '<div class="lph-b-field">' +
                                '<label>Nom de la carte *</label>' +
                                '<input type="text" class="lph-b-in" id="lphBTitle" value="' + esc(dr.title) + '" placeholder="Ex: Suivi Lancement Offre SaaS">' +
                            '</div>' +
                            '<div class="lph-b-field">' +
                                '<label>Badge / Catégorie</label>' +
                                '<input type="text" class="lph-b-in" id="lphBBadge" value="' + esc(dr.badge) + '" placeholder="Ex: Pilotage, Finance, Client...">' +
                            '</div>' +
                            '<div class="lph-b-field is-full">' +
                                '<label>Sous-titre explicatif (affiché sous le titre)</label>' +
                                '<input type="text" class="lph-b-in" id="lphBSub" value="' + esc(dr.subtitle) + '" placeholder="Décrivez en une phrase à quoi sert cette carte...">' +
                            '</div>' +
                            '<div class="lph-b-field">' +
                                '<label>Taille par défaut sur la Map</label>' +
                                '<select class="lph-b-sel" id="lphBSize">' +
                                    '<option value="S" ' + (dr.w <= 360 ? 'selected' : '') + '>Compacte S (340 × 240 px)</option>' +
                                    '<option value="M" ' + (dr.w > 360 && dr.w <= 490 ? 'selected' : '') + '>Standard M (450 × 310 px)</option>' +
                                    '<option value="L" ' + (dr.w > 490 && dr.w <= 620 ? 'selected' : '') + '>Large L (560 × 350 px)</option>' +
                                    '<option value="XL" ' + (dr.w > 620 ? 'selected' : '') + '>Tableau XL (720 × 390 px)</option>' +
                                '</select>' +
                            '</div>' +
                            '<div class="lph-b-field">' +
                                '<label>Couleur d\'accentuation</label>' +
                                '<div class="lph-color-swatches">' +
                                    BUILDER_COLORS.map(c => '<button type="button" class="lph-swatch ' + (dr.color === c ? 'is-active' : '') + '" style="background:' + c + ';" data-b-color="' + c + '"></button>').join('') +
                                '</div>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +

                    '<div class="lph-b-card">' +
                        '<h4>2. Ajouter des Blocs Fonctionnels dans cette Carte</h4>' +
                        '<div style="font-size:12px;color:#94a3b8;">Assemblez librement un ou plusieurs blocs interactifs à l\'intérieur de votre carte :</div>' +
                        '<div class="lph-add-block-palette">' +
                            blockPalette.map(bp => '<button type="button" class="lph-add-blk-btn" data-b-addblk="' + bp.t + '"><span>' + esc(bp.name) + '</span><small>' + esc(bp.sub) + '</small></button>').join('') +
                        '</div>' +
                    '</div>' +

                    '<div class="lph-b-card">' +
                        '<h4>3. Configuration des Blocs Internes (' + dr.blocks.length + ')</h4>' +
                        (!dr.blocks.length
                            ? '<div style="font-size:12px;color:#64748b;padding:12px 0;">Aucun bloc ajouté pour l\'instant. Cliquez sur un des boutons ci-dessus pour composer votre carte.</div>'
                            : dr.blocks.map(function (blk, bi) {
                                let extraCfg = '';
                                if (blk.type === 'kpi') {
                                    extraCfg = '<div class="lph-b-grid2" style="margin-top:8px;">' +
                                        '<div class="lph-b-field"><label>Cible par défaut</label><input type="number" class="lph-b-in" value="' + esc(blk.target) + '" data-b-blk-prop="target" data-bi="' + bi + '"></div>' +
                                        '<div class="lph-b-field"><label>Unité (€, %, clients, h...)</label><input type="text" class="lph-b-in" value="' + esc(blk.unit || '') + '" data-b-blk-prop="unit" data-bi="' + bi + '"></div>' +
                                    '</div>';
                                } else if (blk.type === 'table') {
                                    extraCfg = '<div class="lph-b-field" style="margin-top:8px;"><label>Colonnes du tableau (séparées par une virgule)</label>' +
                                        '<input type="text" class="lph-b-in" value="' + esc((blk.columns || []).join(', ')) + '" data-b-blk-cols="' + bi + '"></div>';
                                } else if (blk.type === 'kanban') {
                                    extraCfg = '<div class="lph-b-field" style="margin-top:8px;"><label>Colonnes du Kanban (séparées par une virgule)</label>' +
                                        '<input type="text" class="lph-b-in" value="' + esc((blk.stages || []).join(', ')) + '" data-b-blk-stages="' + bi + '"></div>';
                                } else if (blk.type === 'calc') {
                                    extraCfg = '<div class="lph-b-grid2" style="margin-top:8px;">' +
                                        '<div class="lph-b-field"><label>Nom Entrée A</label><input type="text" class="lph-b-in" value="' + esc(blk.labelA || '') + '" data-b-blk-prop="labelA" data-bi="' + bi + '"></div>' +
                                        '<div class="lph-b-field"><label>Nom Entrée B</label><input type="text" class="lph-b-in" value="' + esc(blk.labelB || '') + '" data-b-blk-prop="labelB" data-bi="' + bi + '"></div>' +
                                        '<div class="lph-b-field"><label>Opération</label><select class="lph-b-sel" data-b-blk-prop="op" data-bi="' + bi + '">' +
                                            '<option value="-" ' + (blk.op === '-' ? 'selected' : '') + '>Soustraction (A − B, ex: Marge)</option>' +
                                            '<option value="+" ' + (blk.op === '+' ? 'selected' : '') + '>Addition (A + B, ex: Total)</option>' +
                                            '<option value="*" ' + (blk.op === '*' ? 'selected' : '') + '>Multiplication (A × B, ex: Prix × Qté)</option>' +
                                            '<option value="/" ' + (blk.op === '/' ? 'selected' : '') + '>Division (A ÷ B)</option>' +
                                            '<option value="%" ' + (blk.op === '%' ? 'selected' : '') + '>Taux de marge ((A − B) / A en %)</option>' +
                                        '</select></div>' +
                                        '<div class="lph-b-field"><label>Libellé du résultat</label><input type="text" class="lph-b-in" value="' + esc(blk.resultLabel || '') + '" data-b-blk-prop="resultLabel" data-bi="' + bi + '"></div>' +
                                    '</div>';
                                }
                                return '' +
                                    '<div class="lph-blk-editor-item">' +
                                        '<div class="lph-blk-editor-head">' +
                                            '<span class="lph-blk-type-tag">' + (bi + 1) + '. ' + esc(typeLabels[blk.type] || blk.type) + '</span>' +
                                            '<div style="display:flex;gap:4px;">' +
                                                (bi > 0 ? '<button type="button" class="lph-icon-btn" style="width:25px;height:25px;" data-b-mvblk="' + bi + '" data-dir="-1" title="Monter">↑</button>' : '') +
                                                (bi < dr.blocks.length - 1 ? '<button type="button" class="lph-icon-btn" style="width:25px;height:25px;" data-b-mvblk="' + bi + '" data-dir="1" title="Descendre">↓</button>' : '') +
                                                '<button type="button" class="lph-icon-btn is-danger" style="width:25px;height:25px;" data-b-delblk="' + bi + '" title="Supprimer ce bloc">✕</button>' +
                                            '</div>' +
                                        '</div>' +
                                        '<div class="lph-b-field"><label>Titre du bloc</label><input type="text" class="lph-b-in" value="' + esc(blk.title || '') + '" data-b-blk-prop="title" data-bi="' + bi + '"></div>' +
                                        extraCfg +
                                    '</div>';
                            }).join('')) +
                    '</div>' +
                '</div>' +

                '<div class="lph-builder-preview-pane">' +
                    '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
                        '<div>' +
                            '<div style="font-size:13px;font-weight:700;color:#fff;">Aperçu en direct sur la Map</div>' +
                            '<div style="font-size:11.5px;color:#94a3b8;">Dimensions : ' + dr.w + ' × ' + dr.h + ' px (redimensionnable librement)</div>' +
                        '</div>' +
                        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                            (hubState.editNodeId
                                ? '<button type="button" class="lph-cta-btn is-primary" data-hub-act="apply-edit-node">✓ Appliquer les modifications à la carte</button>'
                                : '<button type="button" class="lph-cta-btn" data-hub-act="save-custom-only">Enregistrer dans Mes Cartes</button>' +
                                  '<button type="button" class="lph-cta-btn is-primary" data-hub-act="save-and-place">Enregistrer &amp; Poser sur la Map →</button>') +
                        '</div>' +
                    '</div>' +

                    '<div class="lph-live-card-frame" id="lphLivePreviewFrame" style="--lph-prev-c:' + esc(dr.color) + ';max-width:' + Math.min(680, dr.w + 20) + 'px;">' +
                        '<div class="lph-live-card-head">' +
                            '<span style="font-size:11px;font-weight:700;color:' + esc(dr.color) + ';text-transform:uppercase;">' + esc(dr.badge || 'Module') + '</span>' +
                            '<span style="font-size:10.5px;color:#94a3b8;">En attente</span>' +
                        '</div>' +
                        '<div class="lph-live-card-body">' +
                            '<div style="font-size:15px;font-weight:700;color:#fff;margin-bottom:4px;">' + esc(dr.title || 'Sans titre') + '</div>' +
                            (dr.subtitle ? '<div class="lp-enh-role-sub">' + esc(dr.subtitle) + '</div>' : '') +
                            renderCustomBlocksHtml(dr.blocks, 'preview', dr.color, true) +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    function renderTemplatesModeHtml() {
        const lpTpls = (LP.Templates && LP.Templates.list) ? LP.Templates.list() : [];
        const crmApi = window.CRMBlocksCatalog;
        const crmTpls = (crmApi && Array.isArray(crmApi.TEMPLATES)) ? crmApi.TEMPLATES.filter(t => t.id !== 'blank') : [];

        return '' +
            '<div class="lph-main" style="flex:1;">' +
                '<div class="lph-context-banner">' +
                    '<div class="lph-ctx-info">' +
                        '<h3>Templates &amp; Systèmes Stratégiques Clés-en-Main</h3>' +
                        '<p>Déployez en un clic une architecture complète (zones d\'arrière-plan + cartes pré-configurées + liaisons de workflow) sur votre Map actuelle ou dans un nouveau projet.</p>' +
                    '</div>' +
                '</div>' +

                '<div class="lph-sec-heading"><h4>Système Phare — Architecture Projet de Vie &amp; Business 360°</h4><span>Recommandé</span></div>' +
                '<div class="lph-cards-grid" style="margin-bottom:24px;">' +
                    '<article class="lph-card" style="--lph-c:#2563eb;grid-column:1 / -1;">' +
                        '<div class="lph-card-top"><span class="lph-card-pole">Architecture Complète 4 Pôles</span><span class="lph-card-dim">4 Zones + 5 Cartes reliées</span></div>' +
                        '<h5 class="lph-card-title" style="font-size:15.5px;">Système Directeur 360° (Vision &amp; Cap → Budget &amp; Marge → Sprint Kanban → Cockpit 3 KPI)</h5>' +
                        '<p class="lph-card-desc">Pose instantanément sur votre Map les 4 grandes zones stratégiques (Vision, Stratégie &amp; Budget, Exécution Agile, Pilotage KPI) avec les cartes essentielles déjà reliées entre elles.</p>' +
                        '<div class="lph-card-foot">' +
                            '<button type="button" class="lph-pick-btn" style="max-width:320px;" data-hub-act="deploy-arch360">Déployer ce système sur la Map actuelle →</button>' +
                        '</div>' +
                    '</article>' +
                '</div>' +

                '<div class="lph-sec-heading"><h4>Maps Métiers &amp; Systèmes CRM Multi-Zones</h4><span>' + crmTpls.length + ' systèmes</span></div>' +
                '<div class="lph-cards-grid" style="margin-bottom:26px;">' +
                    crmTpls.map(function (t) {
                        return '<article class="lph-card" style="--lph-c:#6366f1;">' +
                            '<div class="lph-card-top"><span class="lph-card-pole">Map Métier Reliée</span><span class="lph-card-dim">' + ((t.blocks && t.blocks.length) || 0) + ' cartes · ' + ((t.zones && t.zones.length) || 0) + ' zones</span></div>' +
                            renderMiniPreviewHtml('kanban', '#6366f1') +
                            '<h5 class="lph-card-title">' + esc(t.name) + '</h5>' +
                            '<p class="lph-card-desc">' + esc(t.desc || 'Architecture métier complète avec zones thématiques et flux connectés.') + '</p>' +
                            '<div class="lph-card-foot">' +
                                '<button type="button" class="lph-pick-btn" data-deploy-crm-tpl="' + esc(t.id) + '">Déployer sur la Map actuelle →</button>' +
                            '</div>' +
                        '</article>';
                    }).join('') +
                '</div>' +

                '<div class="lph-sec-heading"><h4>Projets de Vie Guidés (Nouveau Projet Complet)</h4><span>' + lpTpls.length + ' modèles</span></div>' +
                '<div class="lph-cards-grid">' +
                    lpTpls.map(function (t) {
                        return '<article class="lph-card" style="--lph-c:' + esc(t.color || '#10b981') + ';">' +
                            '<div class="lph-card-top"><span class="lph-card-pole">' + esc(t.subtitle || 'Workflow Complet') + '</span><span class="lph-card-dim">' + (t.nodeCount || 12) + ' étapes</span></div>' +
                            renderMiniPreviewHtml('checklist', t.color || '#10b981') +
                            '<h5 class="lph-card-title">' + esc(t.title) + '</h5>' +
                            '<p class="lph-card-desc">' + esc(t.description || '') + '</p>' +
                            '<div class="lph-card-foot">' +
                                '<button type="button" class="lph-pick-btn" data-create-lp-tpl="' + esc(t.id) + '">Créer un Nouveau Projet avec ce modèle →</button>' +
                            '</div>' +
                        '</article>';
                    }).join('') +
                '</div>' +
            '</div>';
    }

    function renderGuideModeHtml() {
        return '' +
            '<div class="lph-main" style="flex:1;">' +
                '<div class="lph-context-banner">' +
                    '<div class="lph-ctx-info">' +
                        '<h3>Méthode d\'Organisation Stratégique sur la Map</h3>' +
                        '<p>Comment structurer n\'importe quel Projet de Vie, entreprise ou workflow complexe de façon claire, lisible et immédiatement actionnable.</p>' +
                    '</div>' +
                    '<div class="lph-ctx-actions">' +
                        '<button type="button" class="lph-cta-btn is-primary" data-hub-act="deploy-arch360">Poser la structure 4 Pôles prête à l\'emploi</button>' +
                    '</div>' +
                '</div>' +
                '<div class="lph-cards-grid">' +
                    STRATEGIC_POLES.map(function (p) {
                        return '<div class="lph-b-card" style="border-top:3px solid ' + esc(p.color) + ';margin:0;">' +
                            '<div style="font-size:11px;font-weight:700;color:' + esc(p.color) + ';margin-bottom:6px;">ÉTAPE ' + esc(p.num) + '</div>' +
                            '<h4 style="font-size:15px;margin-bottom:8px;">' + esc(p.label) + '</h4>' +
                            '<p style="font-size:12.5px;color:#94a3b8;line-height:1.5;margin-bottom:14px;">' + esc(p.summary) + '</p>' +
                            '<button type="button" class="lph-cta-btn" data-jump-pole="' + esc(p.id) + '">Voir les cartes du Pôle ' + esc(p.num) + ' →</button>' +
                        '</div>';
                    }).join('') +
                '</div>' +
            '</div>';
    }

    function renderHub() {
        const ov = ensureHubDom();
        if (!hubState.open) return;
        const allItems = collectCatalogItems();
        const customCount = loadCustomTemplates().length;

        let mainViewHtml = '';
        if (hubState.mode === 'builder') mainViewHtml = renderBuilderModeHtml();
        else if (hubState.mode === 'templates') mainViewHtml = renderTemplatesModeHtml();
        else if (hubState.mode === 'guide') mainViewHtml = renderGuideModeHtml();
        else mainViewHtml = renderCatalogModeHtml(allItems);

        ov.innerHTML = '' +
            '<header class="lph-topbar">' +
                '<div class="lph-brand">' +
                    '<div class="lph-brand-badge">' + (LP.icon ? LP.icon('layers', { size: 18 }) : '■') + '</div>' +
                    '<div class="lph-brand-text">' +
                        '<h2>Studio Stratégique — Projets de Vie &amp; Workflows</h2>' +
                        '<span>Sélectionnez une carte pour la poser où vous voulez sur la Map, ou créez vos propres blocs</span>' +
                    '</div>' +
                '</div>' +

                '<nav class="lph-modes" role="tablist">' +
                    '<button type="button" class="lph-mode-btn ' + (hubState.mode === 'catalog' ? 'is-active' : '') + '" data-hub-mode="catalog">' +
                        '<span>Catalogue de Cartes</span><span class="lph-mode-count">' + allItems.length + '</span>' +
                    '</button>' +
                    '<button type="button" class="lph-mode-btn ' + (hubState.mode === 'builder' ? 'is-active' : '') + '" data-hub-mode="builder">' +
                        '<span>+ Créer Carte / Bloc</span>' + (customCount ? '<span class="lph-mode-count">' + customCount + '</span>' : '') +
                    '</button>' +
                    '<button type="button" class="lph-mode-btn ' + (hubState.mode === 'templates' ? 'is-active' : '') + '" data-hub-mode="templates">' +
                        '<span>Templates &amp; Systèmes</span>' +
                    '</button>' +
                    '<button type="button" class="lph-mode-btn ' + (hubState.mode === 'guide' ? 'is-active' : '') + '" data-hub-mode="guide">' +
                        '<span>Méthode 4 Pôles</span>' +
                    '</button>' +
                '</nav>' +

                '<div class="lph-top-right">' +
                    (hubState.mode === 'catalog'
                        ? '<div class="lph-search-wrap">' +
                            (LP.icon ? LP.icon('search', { size: 15 }) : '') +
                            '<input type="search" id="lphGlobalSearch" class="lph-search-input" placeholder="Rechercher une carte, un métier, un KPI..." value="' + esc(hubState.query) + '" autocomplete="off">' +
                          '</div>'
                        : '') +
                    '<button type="button" class="lph-close-btn" data-hub-act="close">✕ Retour à la Map</button>' +
                '</div>' +
            '</header>' +
            mainViewHtml +
            renderNotionZoomModalHtml(allItems);

        if (hubState._refocusSearch) {
            hubState._refocusSearch = false;
            const inp = document.getElementById('lphGlobalSearch');
            if (inp) {
                inp.focus();
                try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { }
            }
        }
    }

    function renderNotionZoomModalHtml(allItems) {
        if (!hubState.zoomCrmSpecId) return '';
        const it = (allItems || collectCatalogItems()).find(x => x.specId === hubState.zoomCrmSpecId);
        if (!it || it.kind !== 'crm') return '';
        const bundle = getCrmFullPreviewBundle(it.crmType);
        return '' +
            '<div class="lph-notion-zoom-backdrop" data-hub-act="close-zoom-backdrop">' +
                '<div class="lph-notion-zoom-card" style="--lph-c:' + esc(it.color) + ';" role="dialog" aria-label="' + esc(it.title) + '">' +
                    '<div class="lph-notion-zoom-head">' +
                        '<div style="display:flex;flex-direction:column;gap:5px;">' +
                            '<span class="lph-ncrm-bread"><span class="lph-ncrm-dot"></span><span>' + esc(it.groupLabel) + ' · ' + esc(it.badge) + ' · ' + esc(bundle.archLabel) + '</span></span>' +
                            '<div class="lph-ncrm-title-row">' +
                                '<span class="lph-ncrm-emoji">' + esc(bundle.archIcon) + '</span>' +
                                '<h3 class="lph-ncrm-title" style="font-size:19px;">' + esc(it.title) + '</h3>' +
                            '</div>' +
                        '</div>' +
                        '<button type="button" class="lph-ncrm-zoom-btn" data-hub-act="close-zoom">✕ Fermer l\'aperçu</button>' +
                    '</div>' +
                    '<div class="lph-notion-zoom-body">' +
                        '<div class="lph-ncrm-desc-box">' +
                            '<p class="lph-ncrm-desc-main" style="font-size:13.2px;"><strong>Description de la carte :</strong> ' + esc(it.desc) + '</p>' +
                            '<p class="lph-ncrm-desc-example" style="font-size:12px;"><strong>Exemple métier complet pré-intégré :</strong> ' + esc(bundle.exampleText) + '</p>' +
                        '</div>' +
                        '<div class="lph-ncrm-preview-wrap">' +
                            '<div class="lph-ncrm-preview-bar">' +
                                '<span>Aperçu Grand Format 1:1 (' + (it.w || 460) + ' × ' + (it.h || 320) + ' px sur la Map)</span>' +
                                '<span class="lph-ncrm-preview-live">Style Blanc Notion · Éditable sur la Map</span>' +
                            '</div>' +
                            '<div class="lph-ncrm-preview-body" style="max-height:none;padding:16px;">' +
                                bundle.widgetHtml +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="lph-notion-zoom-foot">' +
                        '<button type="button" class="lph-ncrm-zoom-btn" data-hub-act="close-zoom">Retour au catalogue</button>' +
                        '<button type="button" class="lph-ncrm-pick-btn" style="flex:0 0 auto;min-width:250px;" data-pick-spec="' + esc(it.specId) + '">Choisir &amp; Poser cette carte sur la Map →</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    function saveCurrentDraftAsCustomTemplate() {
        const dr = hubState.draft;
        if (!dr) return null;
        const list = loadCustomTemplates();
        const id = hubState.editTemplateId || uid('ctpl');
        const entry = {
            customId: id,
            title: String(dr.title || 'Carte Sur-Mesure').trim() || 'Carte Sur-Mesure',
            subtitle: String(dr.subtitle || '').trim(),
            badge: String(dr.badge || 'Sur-Mesure').trim() || 'Sur-Mesure',
            color: dr.color || '#2563eb',
            w: dr.w || 450,
            h: dr.h || 310,
            blocks: deepClone(dr.blocks || [])
        };
        const idx = list.findIndex(x => x.customId === id);
        if (idx >= 0) list[idx] = entry;
        else list.unshift(entry);
        saveCustomTemplates(list);
        hubState.editTemplateId = null;
        return entry;
    }

    function bindHubEvents(ov) {
        ov.addEventListener('click', function (ev) {
            const t = ev.target;
            if (!t || !t.closest) return;

            // Actions sur cartes custom (éditer / supprimer) avant le clic carte global
            const editCustBtn = t.closest('[data-edit-cust]');
            if (editCustBtn) {
                ev.stopPropagation();
                const cid = editCustBtn.getAttribute('data-edit-cust');
                openHub({ mode: 'builder', editTemplateId: cid });
                return;
            }
            const delCustBtn = t.closest('[data-del-cust]');
            if (delCustBtn) {
                ev.stopPropagation();
                const cid = delCustBtn.getAttribute('data-del-cust');
                const next = loadCustomTemplates().filter(x => x.customId !== cid);
                saveCustomTemplates(next);
                renderHub();
                return;
            }

            // Aperçu plein format 1:1 d'une carte CRM Notion
            const zoomCrmBtn = t.closest('[data-zoom-crm]');
            if (zoomCrmBtn) {
                ev.stopPropagation();
                hubState.zoomCrmSpecId = zoomCrmBtn.getAttribute('data-zoom-crm');
                renderHub();
                return;
            }
            if (t.getAttribute('data-hub-act') === 'close-zoom-backdrop' || t.closest('[data-hub-act="close-zoom"]')) {
                ev.stopPropagation();
                hubState.zoomCrmSpecId = null;
                renderHub();
                return;
            }
            if (t.closest('[data-hub-act="crm-load-more"]')) {
                ev.stopPropagation();
                hubState.crmLimit += 48;
                renderHub();
                return;
            }
            if (t.closest('[data-hub-act="crm-load-all"]')) {
                ev.stopPropagation();
                hubState.crmLimit = 1000;
                renderHub();
                return;
            }

            // Sélection d'une carte -> fermeture immédiate du Hub + mode Pose Fantôme sur la Map !
            const pickEl = t.closest('[data-pick-spec]');
            if (pickEl) {
                ev.stopPropagation();
                hubState.zoomCrmSpecId = null;
                const sid = pickEl.getAttribute('data-pick-spec');
                const item = collectCatalogItems().find(x => x.specId === sid);
                if (item) beginMapPlacement(item);
                return;
            }

            const modeBtn = t.closest('[data-hub-mode]');
            if (modeBtn) {
                hubState.mode = modeBtn.getAttribute('data-hub-mode');
                hubState.zoomCrmSpecId = null;
                if (hubState.mode === 'builder' && !hubState.draft) resetBuilderDraft();
                renderHub();
                return;
            }

            const catBtn = t.closest('[data-hub-cat]');
            if (catBtn) {
                hubState.cat = catBtn.getAttribute('data-hub-cat');
                hubState.crmLimit = 36;
                renderHub();
                return;
            }

            const jumpPole = t.closest('[data-jump-pole]');
            if (jumpPole) {
                hubState.mode = 'catalog';
                hubState.cat = jumpPole.getAttribute('data-jump-pole');
                renderHub();
                return;
            }

            const efBtn = t.closest('[data-hub-efilter]');
            if (efBtn) {
                hubState.engineFilter = efBtn.getAttribute('data-hub-efilter');
                renderHub();
                return;
            }

            const deployCrm = t.closest('[data-deploy-crm-tpl]');
            if (deployCrm) {
                deployCrmPackOnCurrentMap(deployCrm.getAttribute('data-deploy-crm-tpl'));
                return;
            }

            const createLpTpl = t.closest('[data-create-lp-tpl]');
            if (createLpTpl) {
                const tplId = createLpTpl.getAttribute('data-create-lp-tpl');
                closeHub();
                if (LP.Templates && LP.Templates.build && LP.Store) {
                    const built = LP.Templates.build(tplId);
                    if (built) {
                        const proj = LP.Store.createProject(Object.assign({}, built.meta, { templateId: tplId, graph: built.graph }));
                        if (proj && LP.Shell && LP.Shell.selectProject) LP.Shell.selectProject(proj.id);
                        if (LP.ui && LP.ui.toast) LP.ui.toast('Nouveau projet « ' + proj.title + ' » créé.', { type: 'success' });
                    }
                }
                return;
            }

            // Builder actions
            const colorBtn = t.closest('[data-b-color]');
            if (colorBtn && hubState.draft) {
                hubState.draft.color = colorBtn.getAttribute('data-b-color');
                renderHub();
                return;
            }

            const addBlkBtn = t.closest('[data-b-addblk]');
            if (addBlkBtn && hubState.draft) {
                hubState.draft.blocks.push(createDefaultBlockByType(addBlkBtn.getAttribute('data-b-addblk')));
                renderHub();
                return;
            }

            const delBlkBtn = t.closest('[data-b-delblk]');
            if (delBlkBtn && hubState.draft) {
                hubState.draft.blocks.splice(Number(delBlkBtn.getAttribute('data-b-delblk')), 1);
                renderHub();
                return;
            }

            const mvBlkBtn = t.closest('[data-b-mvblk]');
            if (mvBlkBtn && hubState.draft) {
                const i = Number(mvBlkBtn.getAttribute('data-b-mvblk'));
                const dir = Number(mvBlkBtn.getAttribute('data-dir'));
                const j = i + dir;
                const arr = hubState.draft.blocks;
                if (j >= 0 && j < arr.length) {
                    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
                    renderHub();
                }
                return;
            }

            const actBtn = t.closest('[data-hub-act]');
            if (actBtn) {
                const act = actBtn.getAttribute('data-hub-act');
                if (act === 'close') closeHub();
                else if (act === 'open-builder') {
                    hubState.editNodeId = null;
                    hubState.editTemplateId = null;
                    resetBuilderDraft();
                    hubState.mode = 'builder';
                    renderHub();
                } else if (act === 'deploy-arch360') {
                    deployArchitecture360OnCurrentMap();
                } else if (act === 'save-custom-only') {
                    const saved = saveCurrentDraftAsCustomTemplate();
                    if (saved) {
                        resetBuilderDraft();
                        hubState.mode = 'catalog';
                        hubState.cat = 'custom_mine';
                        renderHub();
                        if (LP.ui && LP.ui.toast) LP.ui.toast('Carte « ' + saved.title + ' » enregistrée dans Mes Cartes.', { type: 'success' });
                    }
                } else if (act === 'save-and-place') {
                    const saved = saveCurrentDraftAsCustomTemplate();
                    if (saved) {
                        resetBuilderDraft();
                        beginMapPlacement({
                            specId: 'custom:' + saved.customId,
                            customId: saved.customId,
                            kind: 'custom',
                            title: saved.title,
                            subtitle: saved.subtitle,
                            desc: saved.subtitle,
                            badge: saved.badge,
                            color: saved.color,
                            w: saved.w,
                            h: saved.h,
                            blocks: saved.blocks
                        });
                    }
                } else if (act === 'apply-edit-node' && hubState.editNodeId && activeCanvasBinding) {
                    const pid = activeCanvasBinding.helpers.getProjectId();
                    const dr = hubState.draft;
                    if (pid && dr) {
                        LP.Store.updateNode(pid, hubState.editNodeId, {
                            title: dr.title,
                            note: dr.subtitle,
                            w: dr.w,
                            h: dr.h,
                            data: {
                                badge: dr.badge,
                                subtitle: dr.subtitle,
                                accentColor: dr.color,
                                defaultW: dr.w,
                                defaultH: dr.h,
                                blocks: deepClone(dr.blocks)
                            }
                        });
                        hubState.editNodeId = null;
                        closeHub();
                        if (LP.ui && LP.ui.toast) LP.ui.toast('Structure de la carte mise à jour.', { type: 'success' });
                    }
                }
            }
        });

        ov.addEventListener('input', function (ev) {
            const el = ev.target;
            if (!el) return;
            if (el.id === 'lphGlobalSearch') {
                hubState.query = el.value;
                hubState._refocusSearch = true;
                renderHub();
                return;
            }
            if (!hubState.draft) return;
            const dr = hubState.draft;
            if (el.id === 'lphBTitle') dr.title = el.value;
            else if (el.id === 'lphBBadge') dr.badge = el.value;
            else if (el.id === 'lphBSub') dr.subtitle = el.value;
            else if (el.hasAttribute('data-b-blk-prop')) {
                const bi = Number(el.getAttribute('data-bi'));
                const prop = el.getAttribute('data-b-blk-prop');
                if (dr.blocks[bi]) {
                    dr.blocks[bi][prop] = (prop === 'target') ? (Number(el.value) || 0) : el.value;
                }
            } else if (el.hasAttribute('data-b-blk-cols')) {
                const bi = Number(el.getAttribute('data-b-blk-cols'));
                if (dr.blocks[bi]) {
                    dr.blocks[bi].columns = el.value.split(',').map(s => s.trim()).filter(Boolean);
                }
            } else if (el.hasAttribute('data-b-blk-stages')) {
                const bi = Number(el.getAttribute('data-b-blk-stages'));
                if (dr.blocks[bi]) {
                    const nextSt = el.value.split(',').map(s => s.trim()).filter(Boolean);
                    if (nextSt.length) dr.blocks[bi].stages = nextSt;
                }
            }

            // Rafraîchit uniquement l'aperçu de droite sans perdre le curseur du formulaire de gauche
            const frame = document.getElementById('lphLivePreviewFrame');
            if (frame) {
                frame.style.setProperty('--lph-prev-c', dr.color);
                frame.innerHTML = '' +
                    '<div class="lph-live-card-head">' +
                        '<span style="font-size:11px;font-weight:700;color:' + esc(dr.color) + ';text-transform:uppercase;">' + esc(dr.badge || 'Module') + '</span>' +
                        '<span style="font-size:10.5px;color:#94a3b8;">En attente</span>' +
                    '</div>' +
                    '<div class="lph-live-card-body">' +
                        '<div style="font-size:15px;font-weight:700;color:#fff;margin-bottom:4px;">' + esc(dr.title || 'Sans titre') + '</div>' +
                        (dr.subtitle ? '<div class="lp-enh-role-sub">' + esc(dr.subtitle) + '</div>' : '') +
                        renderCustomBlocksHtml(dr.blocks, 'preview', dr.color, true) +
                    '</div>';
            }
        });

        ov.addEventListener('change', function (ev) {
            const el = ev.target;
            if (!el || !hubState.draft) return;
            if (el.id === 'lphBSize') {
                const dims = sizePresetToDims(el.value);
                hubState.draft.sizeKey = el.value;
                hubState.draft.w = dims.w;
                hubState.draft.h = dims.h;
                renderHub();
            } else if (el.tagName === 'SELECT' && el.hasAttribute('data-b-blk-prop')) {
                const bi = Number(el.getAttribute('data-bi'));
                const prop = el.getAttribute('data-b-blk-prop');
                if (hubState.draft.blocks[bi]) {
                    hubState.draft.blocks[bi][prop] = el.value;
                    renderHub();
                }
            }
        });
    }

    window.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && hubState.open) {
            ev.preventDefault();
            if (hubState.zoomCrmSpecId) {
                hubState.zoomCrmSpecId = null;
                renderHub();
                return;
            }
            closeHub();
        }
    });

    LP.StudioHub = {
        STRATEGIC_POLES: STRATEGIC_POLES,
        STRATEGIC_CARDS: STRATEGIC_CARDS,
        sizePresetToDims: sizePresetToDims,
        collectCatalogItems: collectCatalogItems,
        getCrmFullPreviewBundle: getCrmFullPreviewBundle,
        loadCustomTemplates: loadCustomTemplates,
        saveCustomTemplates: saveCustomTemplates,
        open: openHub,
        close: closeHub,
        isOpen: function () { return hubState.open; },
        isPlacing: function () { return !!pendingPlaceSpec; },
        beginMapPlacement: beginMapPlacement,
        registerCanvas: function (canvasRoot, helpers) {
            bindCanvasDelegation(canvasRoot, helpers);
            return registerCanvasForPlacement(canvasRoot, helpers);
        },
        renderCustomNodeBody: renderCustomNodeBody,
        renderEnhancedNativeSection: renderEnhancedNativeSection,
        renderQuickSizeButtonsHtml: renderQuickSizeButtonsHtml
    };
})();
