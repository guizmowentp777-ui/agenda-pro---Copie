/* ==========================================================================
   LP MIRO STUDIO V406 — Studio Stratégique Carré & Atelier « Créer une Carte »
   - 31 Cartes « Stratégie, Objectifs & Projets de vie » EN PRIORITÉ #1
   - 1 SEUL « Champ Unitaire Modifiable » universel (zéro doublon)
   - Bouton « ＋ Créer ma carte » tout en haut à droite → interface 100 % dédiée :
     éléments à gauche + tableau de bord live à droite (ajout en ligne ou À CÔTÉ :
     ex. Case + Petit Compteur + Prix sur la même ligne)
   - Diagrammes prêts entourés d'un Grand Carré Blanc (#ffffff)
   ========================================================================== */
(function () {
    'use strict';

    const LP = window.LP = window.LP || {};
    const U = LP.util;
    const PC = LP.ProCatalog;

    function esc(s) {
        return U && U.esc ? U.esc(s) : String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function uid(p) {
        return U && U.uid ? U.uid(p || 'ms') : ((p || 'ms') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
    }

    function toast(msg, o) {
        if (LP.ui && LP.ui.toast) LP.ui.toast(msg, o);
        else if (typeof window.showToast === 'function') window.showToast(msg);
    }

    function parseNum(v) {
        if (typeof v === 'number') return isFinite(v) ? v : 0;
        const cleaned = String(v == null ? '' : v).replace(/\s+/g, '').replace(',', '.').replace(/[^0-9.\-]/g, '');
        const n = parseFloat(cleaned);
        return isFinite(n) ? n : 0;
    }

    function isDarkHex(hex) {
        const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(String(hex || '').trim());
        if (!m) return false;
        const r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16);
        return ((0.299 * r + 0.587 * g + 0.114 * b) / 255) < 0.52;
    }

    /* ======================================================================
       1. UN SEUL CHAMP UNITAIRE MODIFIABLE & FORMATS INTERCHANGEABLES
       ====================================================================== */
    const SINGLE_UNIT = (PC && PC.SINGLE_UNIT_FIELD) ? PC.SINGLE_UNIT_FIELD : {
        type: 'unit_modifiable',
        icon: '⚛️',
        label: 'Champ Unitaire Modifiable',
        desc: 'Un seul champ universel à personnaliser librement (titre, contenu, compteur, prix, statut, case, date…)'
    };

    const ATOM_TYPES = [SINGLE_UNIT];

    const FIELD_FORMATS = (PC && Array.isArray(PC.MODIFIABLE_FIELD_FORMATS)) ? PC.MODIFIABLE_FIELD_FORMATS : [
        { widget: 'text',       icon: 'Aa', label: 'Case Texte libre' },
        { widget: 'counter',    icon: '±',  label: 'Petit Compteur (- / +)' },
        { widget: 'money',      icon: '€',  label: 'Prix / Montant (€)' },
        { widget: 'bool_check', icon: '☑',  label: 'Case à cocher' },
        { widget: 'status',     icon: '●',  label: 'Statut / Badge' },
        { widget: 'progress',   icon: '▰',  label: 'Progression (%)' },
        { widget: 'date',       icon: '📅', label: 'Date' }
    ];

    const STATUS_PRESETS = [
        { text: 'En attente',   tone: 'amber' },
        { text: 'Bloqué',       tone: 'red' },
        { text: 'Prêt à faire', tone: 'green' },
        { text: 'En cours',     tone: 'blue' },
        { text: 'Terminé',      tone: 'green' },
        { text: 'Validé',       tone: 'green' },
        { text: 'Payé',         tone: 'green' },
        { text: 'Urgent',       tone: 'red' }
    ];

    const PRIO_PRESETS = [
        { text: 'Normale',  tone: 'blue' },
        { text: 'Haute',    tone: 'amber' },
        { text: 'Critique', tone: 'red' },
        { text: 'Basse',    tone: 'slate' }
    ];

    const PLATFORMS_CYCLE = [
        'Leboncoin', 'Vinted', 'eBay', 'Amazon', 'Shopify',
        'TikTok Shop', 'Etsy', 'Rakuten', 'Facebook MP', 'Boutique Directe', 'AliExpress'
    ];

    const CARRIERS_CYCLE = [
        'Mondial Relay', 'Colissimo', 'Chronopost', 'Shop2Shop', 'DHL Express', 'UPS', 'Relais Colis'
    ];

    const BUILDER_COLORS = ['#0f766e', '#2563eb', '#0284c7', '#7c3aed', '#16a34a', '#d97706', '#e11d48', '#334155'];
    const BUILDER_ICONS  = ['🎯', '📋', '💰', '📦', '⚡', '🤝', '🚀', '🛠️', '🔥', '⭐', '📊', '🧱'];

    function makeAtom(type, overrides) {
        if (PC && typeof PC.makeProAtom === 'function') {
            return PC.makeProAtom(type || 'unit_modifiable', overrides);
        }
        return Object.assign({ id: uid('f'), type: type || 'unit_modifiable', widget: 'text', label: 'Champ', value: '' }, overrides || {});
    }

    function formatIconOf(widget) {
        const found = FIELD_FORMATS.find(x => x.widget === widget);
        return found ? found.icon : '⚙';
    }

    /* ======================================================================
       2. COLONNES DE PROGRESSION, CHEVRONS, FORMES & BRIQUES DE BASE
       ====================================================================== */
    const PROGRESS_COLUMN_PRESETS = [
        {
            id: 'pcol_kanban3',
            title: 'Colonnes de Progression (3 étapes)',
            desc: 'À faire → En cours → Terminé avec barres % et lignes à remplir',
            w: 580,
            cols: [
                { name: 'À faire',  color: '#64748b', items: [{ text: 'Définir le besoin', done: false }, { text: 'Préparer les éléments', done: false }] },
                { name: 'En cours', color: '#0284c7', items: [{ text: 'Action prioritaire', done: false }] },
                { name: 'Terminé',  color: '#0d9488', items: [{ text: 'Cadrage validé', done: true }] }
            ]
        },
        {
            id: 'pcol_sales4',
            title: 'Colonnes Pipeline Commercial',
            desc: 'Prospects → Appel / RDV → Devis → Gagné',
            w: 690,
            cols: [
                { name: 'Prospects',   color: '#64748b', items: [{ text: 'Lead A · 1 500 €', done: false }, { text: 'Lead B · 2 400 €', done: false }] },
                { name: 'Appel / RDV', color: '#0284c7', items: [{ text: 'Client C · Démo 14h', done: false }] },
                { name: 'Devis',       color: '#d97706', items: [{ text: 'Société D · 3 800 €', done: false }] },
                { name: 'Gagné',       color: '#0d9488', items: [{ text: 'Contrat E · 4 200 €', done: true }] }
            ]
        },
        {
            id: 'pcol_prio_p123',
            title: 'Colonnes Arbitrage Budget (P1 · P2 · P3)',
            desc: 'P1 Vital Obligatoire → P2 Important → P3 Optionnel débloqué si surplus',
            w: 620,
            cols: [
                { name: 'P1 · Vital / Obligatoire', color: '#e11d48', items: [{ text: 'Charges fixes & URSSAF', done: true }, { text: 'Stock commandes payées', done: false }] },
                { name: 'P2 · Croissance',          color: '#0284c7', items: [{ text: 'Budget test pub 150 €', done: false }] },
                { name: 'P3 · Bonus si surplus',    color: '#64748b', items: [{ text: 'Équipement secondaire', done: false }] }
            ]
        },
        {
            id: 'pcol_weekly',
            title: 'Colonnes Semaine Type (Lun → Ven)',
            desc: '5 colonnes épurées pour répartir les priorités de la semaine',
            w: 780,
            cols: [
                { name: 'Lundi',    color: '#475569', items: [{ text: 'Focus #1', done: false }] },
                { name: 'Mardi',    color: '#0284c7', items: [{ text: 'Production', done: false }] },
                { name: 'Mercredi', color: '#0d9488', items: [{ text: 'Suivi & Appels', done: false }] },
                { name: 'Jeudi',    color: '#0284c7', items: [{ text: 'Livraisons', done: false }] },
                { name: 'Vendredi', color: '#0f766e', items: [{ text: 'Bilan hebdo', done: false }] }
            ]
        }
    ];

    const CHEVRON_COLORS = ['#0f766e', '#0284c7', '#334155', '#0d9488', '#4f46e5', '#d97706'];

    const CHEVRON_PRESETS = [
        {
            id: 'chev_3', title: 'Flèches Processus (3 étapes)',
            desc: 'Étapes emboîtées simples : Préparation → Exécution → Validation',
            steps: [
                { icon: '1', title: 'Préparation', desc: 'Cadrage & objectifs', color: '#334155' },
                { icon: '2', title: 'Exécution',   desc: 'Mise en œuvre clé',   color: '#0284c7' },
                { icon: '3', title: 'Validation',  desc: 'Résultat livré',      color: '#0f766e' }
            ]
        },
        {
            id: 'chev_sales', title: 'Processus Commercial (4 Chevrons)',
            desc: 'Acquisition → Qualification → Proposition → Closing',
            steps: [
                { icon: '🧲', title: '1. Acquisition',   desc: 'Trafic & contacts', color: '#334155' },
                { icon: '📞', title: '2. Qualification', desc: 'Besoin & budget',   color: '#0284c7' },
                { icon: '📄', title: '3. Proposition',   desc: 'Devis & valeur',    color: '#0f766e' },
                { icon: '🤝', title: '4. Closing',       desc: 'Signature client',  color: '#0d9488' }
            ]
        },
        {
            id: 'chev_sourcing', title: 'Chaîne Sourcing → Revente (4 Chevrons)',
            desc: 'Sourcing → Contrôle Anti-Doublon → Publication → Expédition',
            steps: [
                { icon: '🛒', title: '1. Sourcing',     desc: 'Achat négocié',     color: '#334155' },
                { icon: '🛡️', title: '2. Anti-Doublon', desc: 'Canal autorisé',    color: '#0284c7' },
                { icon: '📢', title: '3. Annonce',      desc: 'Photos & Prix',     color: '#0f766e' },
                { icon: '📦', title: '4. Expédition',   desc: 'Tracking & Marge',  color: '#0d9488' }
            ]
        }
    ];

    const DIAGRAM_SHAPES = [
        { id: 'shape_rect',    kind: 'rect',    title: 'Case / Rectangle',      desc: 'Case claire haute-lisibilité à remplir et relier', w: 210, h: 104, bg: '#ffffff', bd: '#334155', text: 'Étape / Action' },
        { id: 'shape_sticky',  kind: 'sticky',  title: 'Post-it / Note rapide', desc: 'Note visuelle colorée épurée',                     w: 200, h: 158, bg: '#fef9c3', bd: '#eab308', text: 'Note ou idée clé…' },
        { id: 'shape_diamond', kind: 'diamond', title: 'Losange Oui / Non',     desc: 'Décision logique à 2 branches',                    w: 206, h: 144, bg: '#fffbeb', bd: '#d97706', text: 'Validé ?' },
        { id: 'shape_circle',  kind: 'circle',  title: 'Cercle Départ / Fin',   desc: 'Point de départ, fin ou pôle central',             w: 144, h: 144, bg: '#f0fdfa', bd: '#0d9488', text: 'Départ' }
    ];

    const SHAPE_SWATCHES = {
        sticky: ['#fef9c3', '#dcfce7', '#e0f2fe', '#fce7f3', '#ede9fe'],
        geom: [
            { bg: '#ffffff', bd: '#334155' },
            { bg: '#f0fdfa', bd: '#0d9488' },
            { bg: '#eff6ff', bd: '#0284c7' },
            { bg: '#fffbeb', bd: '#d97706' },
            { bg: '#fff1f2', bd: '#e11d48' },
            { bg: '#1e293b', bd: '#475569' }
        ]
    };

    const FRAME_PRESETS = [
        { id: 'zone_whiteboard', isWhiteBoard: true, title: 'Grand Carré Blanc (Tableau de Diagramme)', desc: 'Grand fond carré blanc pur qui encadre et déplace un diagramme entier', tint: '#ffffff', border: '#cbd5e1', label: 'DIAGRAMME STRATÉGIQUE', color: '#0f172a' },
        { id: 'zone_blank',   title: 'Cadre / Zone de Regroupement', desc: 'Encadre un pôle et déplace tout son contenu ensemble', tint: 'rgba(148, 163, 184, 0.06)', border: 'rgba(148, 163, 184, 0.45)', label: 'ZONE STRATÉGIQUE', color: '#475569' },
        { id: 'zone_sales',   title: 'Zone Pôle Ventes & Clients',   desc: 'Cadre dédié à l’acquisition et au suivi commercial',   tint: 'rgba(20, 184, 166, 0.06)',  border: 'rgba(20, 184, 166, 0.48)',  label: 'PÔLE VENTES & CLIENTS', color: '#0d9488' },
        { id: 'zone_ops',     title: 'Zone Opérations & Produit',    desc: 'Cadre dédié à la production et à la logistique',       tint: 'rgba(56, 189, 248, 0.06)',  border: 'rgba(56, 189, 248, 0.48)',  label: 'OPÉRATIONS & LIVRAISON', color: '#0284c7' },
        { id: 'zone_finance', title: 'Zone Finance & Pilotage',      desc: 'Cadre dédié aux budgets, devis, factures et KPI',      tint: 'rgba(234, 179, 8, 0.06)',   border: 'rgba(234, 179, 8, 0.48)',   label: 'FINANCE & RÉSULTATS', color: '#d97706' }
    ];

    const BASE_BRICKS = [
        { id: 'brick_contact',  icon: '👤', title: 'Fiche Contact',    badge: 'CRM',       color: '#0f766e', w: 356, summary: 'Rôle, téléphone/WhatsApp, email, statut', fields: () => [makeAtom('text',{label:'Fonction',value:'Directeur Général'}), makeAtom('phone',{label:'Tél / WhatsApp',value:'+33 6 14 28 59 00'}), makeAtom('email',{label:'Email',value:'contact@client.fr'}), makeAtom('status',{label:'Statut',value:'Validé',tone:'green'})] },
        { id: 'brick_lead',     icon: '🎯', title: 'Lead / Prospect',  badge: 'Pipeline',  color: '#0284c7', w: 356, summary: 'Température, montant €, priorité, date relance', fields: () => [makeAtom('crm_lead_temp',{label:'Température',temp:'Chaud'}), makeAtom('fin_in_potential',{label:'Valeur',value:'3500'}), makeAtom('priority',{label:'Priorité',value:'Haute',tone:'amber'}), makeAtom('date',{label:'Relance'})] },
        { id: 'brick_task',     icon: '✅', title: 'Bloc Tâche',       badge: 'Action',    color: '#0f766e', w: 356, summary: 'État, jauge %, checklist d’actions', fields: () => [makeAtom('status',{label:'État',value:'Prêt à faire',tone:'green'}), makeAtom('progress',{label:'Avancement',value:50}), makeAtom('checklist',{label:'Étapes',items:[{id:uid('ck'),text:'Préparer le dossier',done:true},{id:uid('ck'),text:'Valider la livraison',done:false}]})] },
        { id: 'brick_kpi',      icon: '📊', title: 'Objectif & KPI',   badge: 'Mesure',    color: '#0d9488', w: 356, summary: 'Actuel vs cible avec barre de seuil atteint', fields: () => [makeAtom('fin_threshold_bar',{label:'Objectif €',current:'6500',target:'10000',unit:'€'}), makeAtom('str_traffic_light',{label:'Santé',light:'green'})] },
        { id: 'brick_company',  icon: '🏢', title: 'Entreprise',       badge: 'Compte',    color: '#334155', w: 356, summary: 'Secteur, site web, potentiel €, statut', fields: () => [makeAtom('text',{label:'Secteur',value:'Services B2B'}), makeAtom('fin_in_potential',{label:'Potentiel',value:'18000'}), makeAtom('url',{label:'Site web',value:'https://entreprise.fr'}), makeAtom('status',{label:'Compte',value:'En cours',tone:'blue'})] },
        { id: 'brick_product',  icon: '📦', title: 'Produit / Offre',  badge: 'Offre',     color: '#0284c7', w: 360, summary: 'Prix, coût & marge nette, stock +/-', fields: () => [makeAtom('fin_net_margin',{label:'Marge produit',sale:'99',buy:'28',fees:'14',unit:'€'}), makeAtom('src_stock_qty',{label:'Stock',qty:14,minQty:3})] },
        { id: 'brick_order',    icon: '🛒', title: 'Commande',         badge: 'Vente',     color: '#0f766e', w: 360, summary: 'N° commande, total €, paiement, tracking', fields: () => [makeAtom('crm_order_num',{label:'Référence',value:'CMD-2026-104'}), makeAtom('crm_total_paid',{label:'Total',value:'149'}), makeAtom('crm_pay_status',{label:'Paiement',value:'Payé'}), makeAtom('crm_ship_status',{label:'Colis',value:'Expédié'})] },
        { id: 'brick_invoice',  icon: '🧾', title: 'Devis / Facture',  badge: 'Finance',   color: '#0d9488', w: 360, summary: 'N° facture, montant, échéance, rappel ntfy', fields: () => [makeAtom('text',{label:'N° Facture',value:'FAC-2026-01'}), makeAtom('fin_receivable',{label:'Montant HT',value:'2800'}), makeAtom('crm_pay_status',{label:'Paiement',value:'En attente'}), makeAtom('log_countdown',{label:'Échéance'}), makeAtom('ntfy',{label:'Relance',btnText:'🔔 Rappel téléphone'})] },
        { id: 'brick_project',  icon: '🚀', title: 'Fiche Projet',     badge: 'Pilotage',  color: '#334155', w: 360, summary: 'Cap, avancement %, budget, livraison', fields: () => [makeAtom('text',{label:'Objectif',value:'Lancement V1'}), makeAtom('progress',{label:'Avancement',value:60}), makeAtom('fin_in_cashed',{label:'Budget',value:'4000'}), makeAtom('date',{label:'Livraison'})] },
        { id: 'brick_note',     icon: '📝', title: 'Note & Idées',     badge: 'Mémo',      color: '#475569', w: 356, summary: 'Tags, note écrite libre, lien utile', fields: () => [makeAtom('tags',{label:'Tags',items:['Stratégie','Idée']}), makeAtom('longtext',{label:'Note',value:'Synthèse claire et points clés…'}), makeAtom('url',{label:'Lien',value:'https://ressource.fr'})] },
        { id: 'brick_supplier', icon: '🏭', title: 'Fournisseur',      badge: 'Achats',    color: '#475569', w: 356, summary: 'Fiabilité ★, WhatsApp, email, tarif', fields: () => [makeAtom('crm_supplier_trust',{label:'Fiabilité',stars:5}), makeAtom('phone',{label:'WhatsApp',value:'+33 1 40 50 60 70'}), makeAtom('email',{label:'Email',value:'pro@fournisseur.fr'}), makeAtom('src_buy_price',{label:'Tarif moyen',value:'45'})] },
        { id: 'brick_ticket',   icon: '🛟', title: 'Ticket SAV',       badge: 'Support',   color: '#e11d48', w: 360, summary: 'Client, urgence, statut SAV, détail', fields: () => [makeAtom('text',{label:'Client',value:'Client #12'}), makeAtom('priority',{label:'Urgence',value:'Haute',tone:'amber'}), makeAtom('crm_sav_status',{label:'Statut SAV',value:'Ticket ouvert'}), makeAtom('longtext',{label:'Détail',value:'Demande client à résoudre…'})] },
        { id: 'brick_event',    icon: '📅', title: 'Rendez-vous',      badge: 'Agenda',    color: '#0284c7', w: 356, summary: 'Date, créneau horaire, lien visio, alerte ntfy', fields: () => [makeAtom('date',{label:'Date'}), makeAtom('str_timeblock',{label:'Horaire',start:'14:30',end:'15:30'}), makeAtom('url',{label:'Visio',value:'https://meet.jit.si/rdv'}), makeAtom('ntfy',{label:'Alerte',btnText:'🔔 Rappel RDV'})] }
    ];

    /* ======================================================================
       3. DIAGRAMMES PRÊTS ENTOURÉS D'UN GRAND CARRÉ BLANC
       ====================================================================== */
    const CLASSIC_DIAGRAMS = [
        {
            id: 'diag_flowchart', profile: 'logic',
            title: 'Logigramme Décisionnel (Flowchart)',
            sub: 'Grand Carré Blanc · Départ → Analyse → Décision Oui / Non → Exécution ou Ajustement',
            spawn: (ox, oy) => ({
                zones: [],
                nodes: [
                    Object.assign(buildShapeNodePartial('shape_circle',  { x: ox,       y: oy + 20 }), { w: 132, h: 132, title: 'Départ', data: { isDiagramShape: true, shapeKind: 'circle', shapeBg: '#f0fdfa', shapeBorder: '#0d9488', shapeText: 'Départ' } }),
                    Object.assign(buildShapeNodePartial('shape_rect',    { x: ox + 210, y: oy + 34 }), { title: 'Analyse initiale', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#ffffff', shapeBorder: '#0284c7', shapeText: '1. Analyse initiale' } }),
                    Object.assign(buildShapeNodePartial('shape_diamond', { x: ox + 490, y: oy + 14 }), { title: 'Critères validés ?', data: { isDiagramShape: true, shapeKind: 'diamond', shapeBg: '#fffbeb', shapeBorder: '#d97706', shapeText: 'Critères validés ?', question: 'Critères validés ?' } }),
                    Object.assign(buildShapeNodePartial('shape_rect',    { x: ox + 780, y: oy - 45 }), { title: 'Exécution', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#f0fdfa', shapeBorder: '#0d9488', shapeText: '✅ Lancer l’action' } }),
                    Object.assign(buildShapeNodePartial('shape_rect',    { x: ox + 780, y: oy + 115 }),{ title: 'Ajustement', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#fff1f2', shapeBorder: '#e11d48', shapeText: '↩️ Corriger & relancer' } })
                ],
                edges: [
                    { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho' },
                    { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho' },
                    { fromIdx: 2, fromPort: 'yes',   toIdx: 3, toPort: 'left', style: 'ortho', label: 'Si validé alors', color: '#16a34a' },
                    { fromIdx: 2, fromPort: 'no',    toIdx: 4, toPort: 'left', style: 'ortho', dashed: true, label: 'Si refusé alors', color: '#e11d48' }
                ]
            })
        },
        {
            id: 'diag_mindmap', profile: 'strategy',
            title: 'Mind Map Stratégique (Carte Mentale 4 Pôles)',
            sub: 'Grand Carré Blanc · Objectif central + 4 branches claires et équilibrées',
            spawn: (ox, oy) => ({
                zones: [],
                nodes: [
                    Object.assign(buildShapeNodePartial('shape_circle', { x: ox + 300, y: oy + 110 }), { w: 168, h: 168, title: 'Projet Central', data: { isDiagramShape: true, shapeKind: 'circle', shapeBg: '#f0fdfa', shapeBorder: '#0d9488', shapeText: '🎯 Projet Central' } }),
                    Object.assign(buildShapeNodePartial('shape_rect',   { x: ox,       y: oy + 15 }),  { title: '1. Offre & Produit', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#ffffff', shapeBorder: '#0284c7', shapeText: '1. Offre & Produit' } }),
                    Object.assign(buildShapeNodePartial('shape_rect',   { x: ox,       y: oy + 225 }), { title: '2. Acquisition Clients', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#ffffff', shapeBorder: '#0284c7', shapeText: '2. Acquisition Clients' } }),
                    Object.assign(buildShapeNodePartial('shape_rect',   { x: ox + 565, y: oy + 15 }),  { title: '3. Opérations', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#ffffff', shapeBorder: '#0d9488', shapeText: '3. Opérations & Outils' } }),
                    Object.assign(buildShapeNodePartial('shape_rect',   { x: ox + 565, y: oy + 225 }), { title: '4. Finance & KPI', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#fffbeb', shapeBorder: '#d97706', shapeText: '4. Trésorerie & KPI' } })
                ],
                edges: [
                    { fromIdx: 0, fromPort: 'left',  toIdx: 1, toPort: 'right', style: 'curve' },
                    { fromIdx: 0, fromPort: 'left',  toIdx: 2, toPort: 'right', style: 'curve' },
                    { fromIdx: 0, fromPort: 'right', toIdx: 3, toPort: 'left',  style: 'curve' },
                    { fromIdx: 0, fromPort: 'right', toIdx: 4, toPort: 'left',  style: 'curve' }
                ]
            })
        },
        {
            id: 'diag_vsm', profile: 'strategy',
            title: 'Chaîne de Valeur (Chevrons + Colonnes Kanban)',
            sub: 'Grand Carré Blanc · Processus en chevrons relié à un tableau de colonnes de progression',
            spawn: (ox, oy) => ({
                zones: [],
                nodes: [
                    buildChevronNodePartial('chev_sales', { x: ox, y: oy }),
                    buildProgressColumnsPartial('pcol_kanban3', { x: ox + 30, y: oy + 245 })
                ],
                edges: [
                    { fromIdx: 0, fromPort: 'bottom', toIdx: 1, toPort: 'top', style: 'ortho', label: 'Pilotage opérationnel' }
                ]
            })
        },
        {
            id: 'diag_timeline', profile: 'strategy',
            title: 'Frise Chronologique 4 Semaines (Timeline)',
            sub: 'Grand Carré Blanc · 4 jalons alignés horizontalement sur une feuille de route claire',
            spawn: (ox, oy) => ({
                zones: [],
                nodes: [
                    Object.assign(buildShapeNodePartial('shape_rect', { x: ox,       y: oy }), { w: 210, h: 108, title: 'Semaine 1', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#eff6ff', shapeBorder: '#0284c7', shapeText: 'Jalon 1 · Semaine 1\nCadrage & Sourcing' } }),
                    Object.assign(buildShapeNodePartial('shape_rect', { x: ox + 265, y: oy }), { w: 210, h: 108, title: 'Semaine 2', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#f0fdfa', shapeBorder: '#0d9488', shapeText: 'Jalon 2 · Semaine 2\nTests & Offre' } }),
                    Object.assign(buildShapeNodePartial('shape_rect', { x: ox + 530, y: oy }), { w: 210, h: 108, title: 'Semaine 3', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#f0fdfa', shapeBorder: '#0d9488', shapeText: 'Jalon 3 · Semaine 3\nPremières Ventes' } }),
                    Object.assign(buildShapeNodePartial('shape_rect', { x: ox + 795, y: oy }), { w: 210, h: 108, title: 'Semaine 4', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#fffbeb', shapeBorder: '#d97706', shapeText: 'Jalon 4 · Semaine 4\nBilan & Scale' } })
                ],
                edges: [
                    { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'straight', label: 'Débloque' },
                    { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'straight', label: 'Débloque' },
                    { fromIdx: 2, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'straight', label: 'Débloque' }
                ]
            })
        },
        {
            id: 'diag_brainstorm', profile: 'strategy',
            title: 'Tableau Brainstorming & Post-its Structurés',
            sub: 'Grand Carré Blanc · Sujet central entouré de 4 Post-its colorés prêts à remplir',
            spawn: (ox, oy) => ({
                zones: [],
                nodes: [
                    Object.assign(buildShapeNodePartial('shape_rect',   { x: ox + 260, y: oy + 135 }), { w: 236, h: 112, title: 'Thème Central', data: { isDiagramShape: true, shapeKind: 'rect', shapeBg: '#ffffff', shapeBorder: '#0d9488', shapeText: '💡 Thème Central' } }),
                    Object.assign(buildShapeNodePartial('shape_sticky', { x: ox,       y: oy }),       { title: 'Idée #1', data: { isDiagramShape: true, shapeKind: 'sticky', shapeBg: '#fef9c3', shapeBorder: '#eab308', shapeText: 'Idée #1 : Angle différenciant…' } }),
                    Object.assign(buildShapeNodePartial('shape_sticky', { x: ox + 550, y: oy }),       { title: 'Idée #2', data: { isDiagramShape: true, shapeKind: 'sticky', shapeBg: '#dcfce7', shapeBorder: '#22c55e', shapeText: 'Idée #2 : Action rapide…' } }),
                    Object.assign(buildShapeNodePartial('shape_sticky', { x: ox,       y: oy + 230 }), { title: 'Idée #3', data: { isDiagramShape: true, shapeKind: 'sticky', shapeBg: '#e0f2fe', shapeBorder: '#0284c7', shapeText: 'Idée #3 : Canal acquisition…' } }),
                    Object.assign(buildShapeNodePartial('shape_sticky', { x: ox + 550, y: oy + 230 }), { title: 'Idée #4', data: { isDiagramShape: true, shapeKind: 'sticky', shapeBg: '#fce7f3', shapeBorder: '#e11d48', shapeText: 'Idée #4 : À tester vite…' } })
                ],
                edges: [
                    { fromIdx: 1, fromPort: 'right', toIdx: 0, toPort: 'left',  style: 'straight', dashed: true },
                    { fromIdx: 2, fromPort: 'left',  toIdx: 0, toPort: 'right', style: 'straight', dashed: true },
                    { fromIdx: 3, fromPort: 'right', toIdx: 0, toPort: 'left',  style: 'straight', dashed: true },
                    { fromIdx: 4, fromPort: 'left',  toIdx: 0, toPort: 'right', style: 'straight', dashed: true }
                ]
            })
        },
        {
            id: 'diag_orgchart', profile: 'crm',
            title: 'Organigramme d’Équipe & Responsables',
            sub: 'Grand Carré Blanc · Direction Générale reliée aux 3 responsables de pôles',
            spawn: (ox, oy) => ({
                zones: [],
                nodes: [
                    Object.assign(buildBrickNodePartial('brick_contact', { x: ox + 400, y: oy }),       { title: 'Direction Générale' }),
                    Object.assign(buildBrickNodePartial('brick_contact', { x: ox,       y: oy + 310 }), { title: 'Pôle Commercial' }),
                    Object.assign(buildBrickNodePartial('brick_contact', { x: ox + 400, y: oy + 310 }), { title: 'Pôle Opérations & Stock' }),
                    Object.assign(buildBrickNodePartial('brick_contact', { x: ox + 800, y: oy + 310 }), { title: 'Pôle Finance & SAV' })
                ],
                edges: [
                    { fromIdx: 0, fromPort: 'bottom', toIdx: 1, toPort: 'top', style: 'ortho' },
                    { fromIdx: 0, fromPort: 'bottom', toIdx: 2, toPort: 'top', style: 'ortho' },
                    { fromIdx: 0, fromPort: 'bottom', toIdx: 3, toPort: 'top', style: 'ortho' }
                ]
            })
        }
    ];

    const DIAGRAM_TEMPLATES = ((PC && Array.isArray(PC.WHITEBOARD_DIAGRAMS)) ? PC.WHITEBOARD_DIAGRAMS : []).concat(CLASSIC_DIAGRAMS);

    function spawnEnclosedWhiteBoardSpec(tpl, ox, oy) {
        const raw = tpl.spawn(ox, oy);
        if (raw && Array.isArray(raw.zones) && raw.zones.some(z => z && z.isWhiteBoard)) {
            return raw;
        }
        if (PC && typeof PC.makeWhiteBoardDiagram === 'function') {
            return PC.makeWhiteBoardDiagram(ox, oy, {
                title: String(tpl.title || 'DIAGRAMME').toUpperCase(),
                subtitle: String(tpl.sub || '').replace(/^Grand Carré Blanc\s*·\s*/i, '')
            }, raw.nodes || [], raw.edges || []);
        }
        return raw;
    }

    const CAT_ICONS = {
        c01: '👥', c02: '🎯', c03: '🧾', c04: '📣', c05: '🛟', c06: '⚡', c07: '🚗', c08: '🏠',
        c09: '🏗️', c10: '🛍️', c11: '🩺', c12: '⚖️', c13: '🎓', c14: '🏨', c15: '🚚', c16: '🧭'
    };

    const ARCHETYPE_FIELDS_SUMMARY = {
        contact360:         'Nom, Rôle, Entreprise, Téléphone, Email, Tags, LTV',
        table:              'Lignes & Colonnes éditables, Statuts, Montants',
        kanban:             'Colonnes de progression, Cartes & Totaux €',
        kpi_suite:          'Indicateurs chiffrés, Variations & Jauge %',
        calculator:         'Champs chiffrés & Calculateur de marge en direct',
        quote_ledger:       'Lignes Devis/Facture, Remise %, Total HT & TTC',
        funnel_chart:       'Étapes d’entonnoir & Conversion %',
        timeline:           'Jalons datés, Canaux & Historique',
        checklist_playbook: 'Checklist d’actions & Barre de progression %',
        workflow_rules:     'Déclencheur, Condition & Action automatique',
        scoring_radar:      'Critères notés /100 & Score global',
        inbox_thread:       'Fils d’échanges, SLA & Réponse directe',
        calendar_slots:     'Créneaux horaires & Statuts de réservation',
        matrix_grid:        'Matrice 4 quadrants à remplir',
        vault_docs:         'Pièces jointes & Statuts de signature',
        voip_script:        'Trame d’appel, Chronomètre & Notes',
        copilot_ai:         'Synthèse structurée & Plan d’action',
        okr_quotas:         'Objectifs chiffrés & Barres d’atteinte %',
        notion_doc:         'Encadré clé & Fiche structurée libre',
        comparison_bench:   'Tableau comparatif multi-critères & Choix'
    };

    /* ======================================================================
       4. FABRIQUES DE NŒUDS SUR LA MAP
       ====================================================================== */
    function buildBrickNodePartial(brickId, pos) {
        if (PC && PC.CARD_BY_ID && PC.CARD_BY_ID[brickId]) {
            return PC.buildMasterCardPartial(brickId, pos);
        }
        const b = BASE_BRICKS.find(x => x.id === brickId) || BASE_BRICKS[0];
        return {
            type: 'custom',
            title: b.title,
            x: pos && Number.isFinite(pos.x) ? Math.round(pos.x) : 120,
            y: pos && Number.isFinite(pos.y) ? Math.round(pos.y) : 120,
            w: b.w || 356,
            data: {
                isModularBrick: true,
                brickId: b.id,
                brickIcon: b.icon,
                badge: b.badge,
                accentColor: b.color,
                modularFields: b.fields()
            }
        };
    }

    function buildProgressColumnsPartial(presetId, pos) {
        const pr = PROGRESS_COLUMN_PRESETS.find(x => x.id === presetId) || PROGRESS_COLUMN_PRESETS[0];
        const cols = pr.cols.map(c => ({
            id: uid('pc'),
            name: c.name,
            color: c.color,
            items: (c.items || []).map(it => ({ id: uid('pi'), text: it.text, done: !!it.done }))
        }));
        return {
            type: 'custom',
            title: pr.title,
            x: pos && Number.isFinite(pos.x) ? Math.round(pos.x) : 120,
            y: pos && Number.isFinite(pos.y) ? Math.round(pos.y) : 120,
            w: pr.w || Math.max(540, cols.length * 175),
            data: {
                isProgressColumns: true,
                badge: 'Progression',
                accentColor: '#0d9488',
                columns: cols
            }
        };
    }

    function buildChevronNodePartial(presetId, pos) {
        const pr = CHEVRON_PRESETS.find(x => x.id === presetId) || CHEVRON_PRESETS[0];
        const steps = pr.steps.map(s => ({
            id: uid('cs'),
            icon: s.icon,
            title: s.title,
            desc: s.desc,
            color: s.color
        }));
        return {
            type: 'custom',
            title: pr.title,
            x: pos && Number.isFinite(pos.x) ? Math.round(pos.x) : 120,
            y: pos && Number.isFinite(pos.y) ? Math.round(pos.y) : 120,
            w: Math.max(520, steps.length * 155 + 60),
            data: {
                isChevronProcess: true,
                badge: 'Processus',
                accentColor: '#0f766e',
                steps: steps
            }
        };
    }

    function buildShapeNodePartial(shapeId, pos) {
        const sh = DIAGRAM_SHAPES.find(x => x.id === shapeId) || DIAGRAM_SHAPES[0];
        const isGate = sh.kind === 'diamond';
        return {
            type: isGate ? 'gate' : 'custom',
            title: sh.title,
            x: pos && Number.isFinite(pos.x) ? Math.round(pos.x) : 120,
            y: pos && Number.isFinite(pos.y) ? Math.round(pos.y) : 120,
            w: sh.w,
            h: sh.h,
            data: {
                isDiagramShape: true,
                shapeKind: sh.kind,
                shapeBg: sh.bg,
                shapeBorder: sh.bd,
                shapeText: sh.text,
                question: isGate ? sh.text : undefined
            }
        };
    }

    /* ======================================================================
       5. RENDU HTML DES CARTES MODULAIRES (AVEC LIGNES MULTI-ÉLÉMENTS CÔTE À CÔTE !)
       ====================================================================== */
    function renderProgressColumnsNodeHtml(node, readOnly) {
        const d = node.data || {};
        const nid = esc(node.id);
        const dis = readOnly ? 'disabled' : '';
        const cols = Array.isArray(d.columns) && d.columns.length ? d.columns : [];
        const totalItems = cols.reduce((s, c) => s + (c.items ? c.items.length : 0), 0);
        const doneItems = cols.reduce((s, c) => s + (c.items ? c.items.filter(i => i.done).length : 0), 0);
        const globalPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

        return `
            <div class="lp-ms-pcols">
                <div class="lp-ms-pcols-head">
                    <input type="text" class="lp-ms-pcols-title" ${dis} value="${esc(node.title || 'Colonnes de Progression')}" data-ms-in="node-title" data-nid="${nid}">
                    <span class="lp-ms-brick-badge">${doneItems}/${totalItems} · ${globalPct}%</span>
                    ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="pcol-add-col" data-nid="${nid}" title="Ajouter une colonne">+ Colonne</button>`}
                </div>
                <div class="lp-ms-pcols-grid">
                    ${cols.map((col, ci) => {
                        const items = Array.isArray(col.items) ? col.items : [];
                        const cDone = items.filter(x => x.done).length;
                        const cPct = items.length > 0 ? Math.round((cDone / items.length) * 100) : 0;
                        return `
                            <div class="lp-ms-pcol">
                                <div class="lp-ms-pcol-top">
                                    <span class="lp-ms-pcol-dot" style="background:${esc(col.color || '#0d9488')};"></span>
                                    <input type="text" class="lp-ms-pcol-name" ${dis} value="${esc(col.name || 'Colonne')}" data-ms-in="pcol-name" data-nid="${nid}" data-ci="${ci}">
                                    <span class="lp-ms-pcol-cnt">${items.length}</span>
                                    ${(!readOnly && cols.length > 1) ? `<button type="button" class="lp-ms-pcard-act" data-ms-click="pcol-del-col" data-nid="${nid}" data-ci="${ci}" title="Supprimer cette colonne">×</button>` : ''}
                                </div>
                                <div class="lp-ms-pcol-bar"><div class="lp-ms-pcol-fill" style="width:${cPct}%;background:${esc(col.color || '#0d9488')};"></div></div>
                                <div class="lp-ms-pcol-items">
                                    ${items.map((it, ii) => `
                                        <div class="lp-ms-pcard">
                                            <input type="checkbox" ${dis} ${it.done ? 'checked' : ''} style="accent-color:#0d9488;cursor:pointer;" data-ms-click="pcol-chk" data-nid="${nid}" data-ci="${ci}" data-ii="${ii}">
                                            <input type="text" class="lp-ms-pcard-in" ${dis} value="${esc(it.text || '')}" placeholder="À remplir…" style="${it.done ? 'text-decoration:line-through;opacity:0.6;' : ''}" data-ms-in="pcol-txt" data-nid="${nid}" data-ci="${ci}" data-ii="${ii}">
                                            ${readOnly ? '' : `
                                                <span class="lp-ms-pcard-acts">
                                                    ${ci > 0 ? `<button type="button" class="lp-ms-pcard-act" data-ms-click="pcol-mv" data-dir="-1" data-nid="${nid}" data-ci="${ci}" data-ii="${ii}" title="Reculer">←</button>` : ''}
                                                    ${ci < cols.length - 1 ? `<button type="button" class="lp-ms-pcard-act" data-ms-click="pcol-mv" data-dir="1" data-nid="${nid}" data-ci="${ci}" data-ii="${ii}" title="Avancer">→</button>` : ''}
                                                    <button type="button" class="lp-ms-pcard-act" data-ms-click="pcol-del-item" data-nid="${nid}" data-ci="${ci}" data-ii="${ii}" title="Supprimer">×</button>
                                                </span>
                                            `}
                                        </div>
                                    `).join('')}
                                </div>
                                ${readOnly ? '' : `<button type="button" class="lp-ms-pcol-add" data-ms-click="pcol-add-item" data-nid="${nid}" data-ci="${ci}">+ Ajouter</button>`}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    function computeTimeblockDuration(start, end) {
        const m1 = /^(\d{1,2}):(\d{2})$/.exec(String(start || ''));
        const m2 = /^(\d{1,2}):(\d{2})$/.exec(String(end || ''));
        if (!m1 || !m2) return '';
        let diff = (parseInt(m2[1], 10) * 60 + parseInt(m2[2], 10)) - (parseInt(m1[1], 10) * 60 + parseInt(m1[2], 10));
        if (diff < 0) diff += 24 * 60;
        const h = Math.floor(diff / 60), m = diff % 60;
        return (h > 0 ? h + 'h' : '') + (m > 0 ? (m < 10 && h > 0 ? '0' + m : m + (h > 0 ? '' : ' min')) : (h === 0 ? '0 min' : ''));
    }

    function renderSingleFieldHtml(node, f, idx, project, readOnly, inMultiRow) {
        const nid = esc(node.id);
        const fid = esc(f.id);
        const dis = readOnly ? 'disabled' : '';
        const w = f.widget || f.type || 'text';

        if (w === 'section_div') {
            return `
                <div class="lp-ms-frow is-section-div" data-ms-frow="${fid}" data-nid="${nid}" data-fidx="${idx}">
                    <input type="text" class="lp-ms-secdiv-in" ${dis} value="${esc(f.value || f.label || 'SECTION')}" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                    ${readOnly ? '' : `<button type="button" class="lp-ms-fdel" data-ms-click="del-field" data-nid="${nid}" data-fid="${fid}" title="Supprimer">×</button>`}
                </div>`;
        }

        const TALL_WIDGETS = {
            checklist: 1, longtext: 1, tags: 1, file: 1, formula_net: 1, margin_full: 1,
            threshold_bar: 1, if_amount: 1, installments: 1, rate_calc: 1, condition_box: 1,
            lock_toggle: 1, tracking: 1, impact_effort: 1
        };
        const isTall = !!inMultiRow || !!TALL_WIDGETS[w] || (w === 'number' && f.showMargin);
        const COMPACT_CELL = { counter: 1, money: 1, status: 1, prio_rank: 1, bool_check: 1, stars: 1, traffic_light: 1 };
        const cellWeightCls = inMultiRow ? (COMPACT_CELL[w] ? ' is-compact-cell' : ' is-flex-cell') : '';
        let valHtml = '';

        switch (w) {
            case 'text':
                valHtml = `<input type="text" class="lp-ms-in" ${dis} value="${esc(f.value || '')}" placeholder="Saisir…" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">`;
                break;

            case 'counter': {
                const cnt = parseInt(f.count !== undefined ? f.count : f.value, 10) || 0;
                valHtml = `
                    <div class="lp-ms-counter-box">
                        ${readOnly ? '' : `<button type="button" class="lp-ms-cnt-btn" data-ms-click="counter-step" data-dir="-1" data-nid="${nid}" data-fid="${fid}">−</button>`}
                        <input type="text" class="lp-ms-cnt-in" ${dis} value="${cnt}" data-ms-in="fcount" data-nid="${nid}" data-fid="${fid}">
                        ${readOnly ? '' : `<button type="button" class="lp-ms-cnt-btn" data-ms-click="counter-step" data-dir="1" data-nid="${nid}" data-fid="${fid}">+</button>`}
                    </div>`;
                break;
            }

            case 'money': {
                const flow = f.flow || 'in';
                const flowMeta = flow === 'out'
                    ? { sym: '−', cls: 'is-out', tip: 'Sortie / Coût (cliquer pour changer)' }
                    : flow === 'potential'
                        ? { sym: '+?', cls: 'is-pot', tip: 'Entrée potentielle (cliquer pour changer)' }
                        : flow === 'reserve'
                            ? { sym: '🛟', cls: 'is-res', tip: 'Réserve isolée (cliquer pour changer)' }
                            : { sym: '+', cls: 'is-in', tip: 'Prix / Entrée (cliquer pour changer)' };
                valHtml = `
                    <button type="button" class="lp-ms-flow-tag ${flowMeta.cls}" data-ms-click="cycle-flow" data-nid="${nid}" data-fid="${fid}" title="${esc(flowMeta.tip)}">${flowMeta.sym}</button>
                    <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.value || '0')}" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                    <button type="button" class="lp-ms-mini-btn" data-ms-click="cycle-unit" data-nid="${nid}" data-fid="${fid}" title="Changer devise">${esc(f.unit || '€')}</button>`;
                break;
            }

            case 'formula_net': {
                const inc = parseNum(f.income);
                const exp = parseNum(f.expense);
                const net = inc - exp;
                const unit = f.unit || '€';
                const ok = net >= 0;
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <span class="lp-ms-sub-k">+</span>
                            <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.income || '0')}" title="Entrées" data-ms-in="fincome" data-nid="${nid}" data-fid="${fid}">
                            <span class="lp-ms-sub-k">−</span>
                            <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.expense || '0')}" title="Sorties" data-ms-in="fexpense" data-nid="${nid}" data-fid="${fid}">
                        </div>
                        <div class="lp-ms-calc-banner ${ok ? 'is-ok' : 'is-danger'}">
                            <span>${ok ? 'Reste net disponible' : '⚠️ Découvert / Déficit'}</span>
                            <strong>${net >= 0 ? '+' : ''}${net.toLocaleString('fr-FR')} ${esc(unit)}</strong>
                        </div>
                    </div>`;
                break;
            }

            case 'margin_full': {
                const sale = parseNum(f.sale);
                const buy = parseNum(f.buy);
                const fees = parseNum(f.fees);
                const net = sale - buy - fees;
                const pct = sale > 0 ? Math.round((net / sale) * 100) : 0;
                const unit = f.unit || '€';
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-grid3">
                            <label class="lp-ms-mini-fld"><span>Vente</span><input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.sale || '0')}" data-ms-in="fsale" data-nid="${nid}" data-fid="${fid}"></label>
                            <label class="lp-ms-mini-fld"><span>− Achat</span><input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.buy || '0')}" data-ms-in="fbuy" data-nid="${nid}" data-fid="${fid}"></label>
                            <label class="lp-ms-mini-fld"><span>− Frais</span><input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.fees || '0')}" data-ms-in="ffees" data-nid="${nid}" data-fid="${fid}"></label>
                        </div>
                        <div class="lp-ms-calc-banner ${net >= 0 ? 'is-ok' : 'is-danger'}">
                            <span>Marge nette (${pct}%)</span>
                            <strong>${net >= 0 ? '+' : ''}${net.toLocaleString('fr-FR')} ${esc(unit)}</strong>
                        </div>
                    </div>`;
                break;
            }

            case 'threshold_bar': {
                const cur = parseNum(f.current);
                const tgt = Math.max(0.01, parseNum(f.target));
                const pct = Math.max(0, Math.min(100, Math.round((cur / tgt) * 100)));
                const reached = cur >= parseNum(f.target) && parseNum(f.target) > 0;
                const unit = f.unit || '€';
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.current || '0')}" data-ms-in="fcur" data-nid="${nid}" data-fid="${fid}">
                            <span class="lp-ms-sub-k">/</span>
                            <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.target || '100')}" data-ms-in="ftgt" data-nid="${nid}" data-fid="${fid}">
                            <span class="lp-ms-unit-lbl">${esc(unit)}</span>
                        </div>
                        <div class="lp-ms-meter">
                            <div class="lp-ms-meter-fill ${reached ? 'is-reached' : ''}" style="width:${pct}%;"></div>
                        </div>
                        <div class="lp-ms-meter-caption ${reached ? 'is-ok' : ''}">
                            <span>${reached ? '✅ Seuil atteint' : 'Progression'}</span>
                            <strong>${pct}%</strong>
                        </div>
                    </div>`;
                break;
            }

            case 'if_amount': {
                const av = parseNum(f.available);
                const req = parseNum(f.required);
                const ok = av >= req;
                const diff = Math.abs(av - req);
                const unit = f.unit || '€';
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <span class="lp-ms-sub-k">Dispo</span>
                            <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.available || '0')}" data-ms-in="favail" data-nid="${nid}" data-fid="${fid}">
                            <span class="lp-ms-sub-k">≥</span>
                            <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.required || '0')}" data-ms-in="freq" data-nid="${nid}" data-fid="${fid}">
                        </div>
                        <div class="lp-ms-calc-banner ${ok ? 'is-ok' : 'is-warn'}">
                            <span>${ok ? '✅ SI Validé (Suffisant)' : '🔒 Montant insuffisant'}</span>
                            <strong>${ok ? ('+' + diff.toLocaleString('fr-FR') + ' ' + esc(unit)) : ('Manque ' + diff.toLocaleString('fr-FR') + ' ' + esc(unit))}</strong>
                        </div>
                    </div>`;
                break;
            }

            case 'installments': {
                const amt = parseNum(f.amount);
                const paid = Math.max(0, parseInt(f.paidCount, 10) || 0);
                const tot = Math.max(1, parseInt(f.totalCount, 10) || 1);
                const rem = Math.max(0, tot - paid) * amt;
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.amount || '100')}" data-ms-in="famount" data-nid="${nid}" data-fid="${fid}">
                            <span class="lp-ms-unit-lbl">${esc(f.unit || '€')}/éch</span>
                            ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="inst-step" data-dir="-1" data-nid="${nid}" data-fid="${fid}">−</button>`}
                            <span class="lp-ms-cnt-pill">${paid} / ${tot}</span>
                            ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="inst-step" data-dir="1" data-nid="${nid}" data-fid="${fid}">+</button>`}
                        </div>
                        <div class="lp-ms-calc-banner ${rem === 0 ? 'is-ok' : 'is-neutral'}">
                            <span>${rem === 0 ? '✅ Soldé intégralement' : 'Reste à payer'}</span>
                            <strong>${rem.toLocaleString('fr-FR')} ${esc(f.unit || '€')}</strong>
                        </div>
                    </div>`;
                break;
            }

            case 'rate_calc': {
                const base = parseNum(f.base);
                const rate = parseNum(f.rate);
                const due = Math.round(base * (rate / 100) * 100) / 100;
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.base || '0')}" title="Base €" data-ms-in="fbase" data-nid="${nid}" data-fid="${fid}">
                            <span class="lp-ms-sub-k">×</span>
                            <input type="text" class="lp-ms-in is-num" style="max-width:58px;" ${dis} value="${esc(f.rate || '22')}" title="Taux %" data-ms-in="frate" data-nid="${nid}" data-fid="${fid}">
                            <span class="lp-ms-unit-lbl">%</span>
                        </div>
                        <div class="lp-ms-calc-banner is-warn">
                            <span>À isoler / Frais</span>
                            <strong>${due.toLocaleString('fr-FR')} ${esc(f.unit || '€')}</strong>
                        </div>
                    </div>`;
                break;
            }

            case 'channel_pick': {
                const role = f.role || 'allowed';
                const badgeCls = role === 'forbidden' ? 'tone-red' : role === 'source' ? 'tone-blue' : 'tone-green';
                const badgeIco = role === 'forbidden' ? '⛔' : role === 'source' ? '🛒' : '✅';
                valHtml = `
                    <button type="button" class="lp-ms-status-pill ${badgeCls}" data-ms-click="cycle-chan-role" data-nid="${nid}" data-fid="${fid}" title="Cliquer pour basculer Source / Autorisé / Interdit">${badgeIco}</button>
                    <input type="text" class="lp-ms-in" ${dis} value="${esc(f.value || '')}" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                    ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="cycle-platform" data-nid="${nid}" data-fid="${fid}" title="Changer de plateforme">⟳</button>`}`;
                break;
            }

            case 'toggle_rule': {
                const on = f.active !== false;
                valHtml = `
                    <button type="button" class="lp-ms-status-pill ${on ? 'tone-green' : 'tone-slate'}" data-ms-click="toggle-rule" data-nid="${nid}" data-fid="${fid}">${on ? '🟢 Actif' : '⚪ Off'}</button>
                    <input type="text" class="lp-ms-in" ${dis} value="${esc(f.text || '')}" data-ms-in="ftext" data-nid="${nid}" data-fid="${fid}">`;
                break;
            }

            case 'stock_counter': {
                const qty = parseInt(f.qty, 10) || 0;
                const minQ = parseInt(f.minQty, 10) || 0;
                const tone = qty <= 0 ? 'tone-red' : qty <= minQ ? 'tone-amber' : 'tone-green';
                const txt = qty <= 0 ? 'Rupture' : qty <= minQ ? 'Bas' : 'OK';
                valHtml = `
                    ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="stock-step" data-dir="-1" data-nid="${nid}" data-fid="${fid}">−</button>`}
                    <input type="text" class="lp-ms-in is-num" style="max-width:54px;text-align:center;" ${dis} value="${qty}" data-ms-in="fqty" data-nid="${nid}" data-fid="${fid}">
                    ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="stock-step" data-dir="1" data-nid="${nid}" data-fid="${fid}">+</button>`}
                    <span class="lp-ms-status-pill ${tone}" style="cursor:default;">${txt} (min ${minQ})</span>`;
                break;
            }

            case 'cycle_chip':
                valHtml = `
                    <button type="button" class="lp-ms-status-pill tone-${esc(f.tone || 'blue')}" data-ms-click="cycle-opt" data-nid="${nid}" data-fid="${fid}">
                        <span>${esc(f.value || 'Choisir')}</span>
                    </button>
                    ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="edit-status-txt" data-nid="${nid}" data-fid="${fid}" title="Texte libre">✎</button>`}`;
                break;

            case 'stars': {
                const st = Math.max(1, Math.min(5, parseInt(f.stars, 10) || 4));
                valHtml = `<div class="lp-ms-stars">` +
                    [1, 2, 3, 4, 5].map(n => `<button type="button" class="lp-ms-star ${n <= st ? 'is-on' : ''}" data-ms-click="set-stars" data-stars="${n}" data-nid="${nid}" data-fid="${fid}">★</button>`).join('') +
                    `<span class="lp-ms-star-lbl">${st}/5</span></div>`;
                break;
            }

            case 'risk_level': {
                const sc = Math.max(1, Math.min(10, parseInt(f.score, 10) || 3));
                const tone = sc >= 7 ? 'tone-red' : sc >= 4 ? 'tone-amber' : 'tone-green';
                valHtml = `
                    <input type="range" min="1" max="10" step="1" class="lp-ms-prog-range" ${dis} value="${sc}" data-ms-in="frisk" data-nid="${nid}" data-fid="${fid}">
                    <span class="lp-ms-status-pill ${tone}" style="cursor:default;">${sc}/10</span>`;
                break;
            }

            case 'condition_box': {
                const ok = f.passed !== false;
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <input type="text" class="lp-ms-in" ${dis} value="${esc(f.expr || '')}" placeholder="Condition SI…" data-ms-in="fexpr" data-nid="${nid}" data-fid="${fid}">
                            <button type="button" class="lp-ms-status-pill ${ok ? 'tone-green' : 'tone-red'}" data-ms-click="toggle-cond" data-nid="${nid}" data-fid="${fid}">${ok ? '✅ VRAI' : '❌ FAUX'}</button>
                        </div>
                    </div>`;
                break;
            }

            case 'lock_toggle': {
                const lk = !!f.locked;
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <button type="button" class="lp-ms-status-pill ${lk ? 'tone-red' : 'tone-green'}" data-ms-click="toggle-lock" data-nid="${nid}" data-fid="${fid}">
                                ${lk ? '🔒 VERROUILLÉ' : '🔓 DÉBLOQUÉ'}
                            </button>
                            <input type="text" class="lp-ms-in" ${dis} value="${esc(f.reason || '')}" placeholder="Motif…" data-ms-in="freason" data-nid="${nid}" data-fid="${fid}">
                        </div>
                    </div>`;
                break;
            }

            case 'prio_rank': {
                const rk = f.rank || 'P1';
                valHtml = `<div class="lp-ms-seg3">` +
                    ['P1', 'P2', 'P3'].map(r => `<button type="button" class="lp-ms-seg-b is-${r.toLowerCase()} ${rk === r ? 'is-on' : ''}" data-ms-click="set-prank" data-rank="${r}" data-nid="${nid}" data-fid="${fid}">${r}</button>`).join('') +
                    `</div>`;
                break;
            }

            case 'countdown': {
                const iso = f.value || '';
                let badge = 'J-?';
                let tone = 'tone-slate';
                if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
                    const diff = Math.ceil((new Date(iso + 'T23:59:59').getTime() - Date.now()) / 86400000);
                    badge = diff < 0 ? ('J+' + Math.abs(diff)) : ('J-' + diff);
                    tone = diff < 0 ? 'tone-red' : diff <= 2 ? 'tone-amber' : 'tone-green';
                }
                valHtml = `
                    <input type="date" class="lp-ms-in" ${dis} value="${esc(iso)}" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                    <span class="lp-ms-status-pill ${tone}" style="cursor:default;">${badge}</span>`;
                break;
            }

            case 'complete_btn': {
                const isDone = node.status === 'done';
                valHtml = `
                    <button type="button" class="lp-ms-action-go ${isDone ? 'is-done' : ''}" data-ms-click="complete-unlock" data-nid="${nid}" data-fid="${fid}">
                        ${isDone ? '✅ Validé & Suite débloquée (Rouvrir)' : esc(f.btnText || '✓ Valider & Débloquer la suite')}
                    </button>`;
                break;
            }

            case 'bool_check':
                valHtml = `
                    <input type="checkbox" ${dis} ${f.checked ? 'checked' : ''} style="accent-color:#0d9488;cursor:pointer;width:15px;height:15px;" data-ms-click="toggle-bool" data-nid="${nid}" data-fid="${fid}">
                    <input type="text" class="lp-ms-in" ${dis} value="${esc(f.text || '')}" data-ms-in="ftext" data-nid="${nid}" data-fid="${fid}">`;
                break;

            case 'lead_temp': {
                const tp = f.temp || 'Chaud';
                valHtml = `<div class="lp-ms-seg3">` +
                    [{ k: 'Froid', i: '❄️', c: 'cold' }, { k: 'Tiède', i: '🌤️', c: 'warm' }, { k: 'Chaud', i: '🔥', c: 'hot' }].map(x =>
                        `<button type="button" class="lp-ms-seg-b is-${x.c} ${tp === x.k ? 'is-on' : ''}" data-ms-click="set-temp" data-temp="${x.k}" data-nid="${nid}" data-fid="${fid}">${x.i} ${x.k}</button>`
                    ).join('') + `</div>`;
                break;
            }

            case 'whatsapp': {
                const raw = String(f.value || '').trim();
                const digits = raw.replace(/[^0-9]/g, '').replace(/^0/, '33');
                valHtml = `
                    <input type="text" class="lp-ms-in" ${dis} value="${esc(raw)}" placeholder="+33 6..." data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                    ${raw ? `<a class="lp-ms-mini-btn" href="tel:${esc(raw.replace(/\s+/g, ''))}" title="Appeler">📞</a>` : ''}
                    ${digits ? `<a class="lp-ms-mini-btn is-wa" href="https://wa.me/${esc(digits)}" target="_blank" rel="noopener" title="Ouvrir WhatsApp">WA</a>` : ''}`;
                break;
            }

            case 'tracking': {
                const url = String(f.url || 'https://www.laposte.fr/outils/suivre-vos-envois').trim();
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <button type="button" class="lp-ms-mini-btn" data-ms-click="cycle-carrier" data-nid="${nid}" data-fid="${fid}" title="Changer transporteur">🚚 ${esc(f.carrier || 'Colis')}</button>
                            <input type="text" class="lp-ms-in" ${dis} value="${esc(f.code || '')}" placeholder="N° suivi…" data-ms-in="fcode" data-nid="${nid}" data-fid="${fid}">
                            <a class="lp-ms-mini-btn" href="${esc(url)}" target="_blank" rel="noopener" title="Suivre le colis">↗</a>
                        </div>
                    </div>`;
                break;
            }

            case 'traffic_light': {
                const lt = f.light || 'green';
                const lbl = lt === 'red' ? 'Critique' : lt === 'amber' ? 'Vigilance' : 'OK';
                valHtml = `<div class="lp-ms-lights">` +
                    [{ k: 'green', c: '#16a34a' }, { k: 'amber', c: '#f59e0b' }, { k: 'red', c: '#e11d48' }].map(x =>
                        `<button type="button" class="lp-ms-light-dot ${lt === x.k ? 'is-on' : ''}" style="--lc:${x.c};" data-ms-click="set-light" data-light="${x.k}" data-nid="${nid}" data-fid="${fid}"></button>`
                    ).join('') + `<span class="lp-ms-light-txt">${lbl}</span></div>`;
                break;
            }

            case 'pro_con': {
                const isPro = f.side !== 'con';
                valHtml = `
                    <button type="button" class="lp-ms-status-pill ${isPro ? 'tone-green' : 'tone-red'}" data-ms-click="toggle-procon" data-nid="${nid}" data-fid="${fid}">${isPro ? '➕ POUR' : '➖ CONTRE'}</button>
                    <input type="text" class="lp-ms-in" ${dis} value="${esc(f.value || '')}" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">`;
                break;
            }

            case 'impact_effort': {
                const imp = Math.max(1, Math.min(5, parseInt(f.impact, 10) || 4));
                const eff = Math.max(1, Math.min(5, parseInt(f.effort, 10) || 2));
                const verdict = (imp >= 4 && eff <= 2) ? '🚀 Prioritaire'
                    : (imp >= 4 && eff >= 3) ? '🏗️ Projet Majeur'
                    : (imp <= 3 && eff <= 2) ? '⚡ Tâche Rapide'
                    : '⏸️ À réévaluer';
                valHtml = `
                    <div class="lp-ms-stack">
                        <div class="lp-ms-row-inline">
                            <button type="button" class="lp-ms-mini-btn" data-ms-click="ie-step" data-key="impact" data-nid="${nid}" data-fid="${fid}">Impact : ${imp}/5</button>
                            <button type="button" class="lp-ms-mini-btn" data-ms-click="ie-step" data-key="effort" data-nid="${nid}" data-fid="${fid}">Effort : ${eff}/5</button>
                            <span class="lp-ms-status-pill ${imp >= 4 && eff <= 2 ? 'tone-green' : 'tone-blue'}" style="cursor:default;">${verdict}</span>
                        </div>
                    </div>`;
                break;
            }

            case 'habit_counter': {
                const cnt = Math.max(0, parseInt(f.count, 10) || 0);
                valHtml = `
                    <span class="lp-ms-status-pill tone-amber" style="cursor:default;">🔥 ${cnt} j</span>
                    ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="habit-step" data-dir="1" data-nid="${nid}" data-fid="${fid}">+1 Fait</button>`}
                    ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="habit-step" data-dir="-1" data-nid="${nid}" data-fid="${fid}">−</button>`}`;
                break;
            }

            case 'timeblock': {
                const dur = computeTimeblockDuration(f.start, f.end);
                valHtml = `
                    <input type="time" class="lp-ms-in" style="padding:3px 5px;" ${dis} value="${esc(f.start || '09:00')}" data-ms-in="ftstart" data-nid="${nid}" data-fid="${fid}">
                    <span class="lp-ms-sub-k">→</span>
                    <input type="time" class="lp-ms-in" style="padding:3px 5px;" ${dis} value="${esc(f.end || '10:30')}" data-ms-in="ftend" data-nid="${nid}" data-fid="${fid}">
                    ${dur ? `<span class="lp-ms-cnt-pill">${esc(dur)}</span>` : ''}`;
                break;
            }

            case 'energy_load': {
                const lv = f.level || 'Moyenne';
                valHtml = `<div class="lp-ms-seg3">` +
                    [{ k: 'Faible', c: 'low' }, { k: 'Moyenne', c: 'mid' }, { k: 'Forte', c: 'high' }].map(x =>
                        `<button type="button" class="lp-ms-seg-b is-en-${x.c} ${lv === x.k ? 'is-on' : ''}" data-ms-click="set-energy" data-energy="${x.k}" data-nid="${nid}" data-fid="${fid}">${x.k}</button>`
                    ).join('') + `</div>`;
                break;
            }

            case 'number': {
                const price = parseNum(f.value);
                const cost = parseNum(f.cost);
                const unit = f.unit || '€';
                if (f.showMargin) {
                    const margin = price - cost;
                    const pct = price > 0 ? Math.round((margin / price) * 100) : 0;
                    valHtml = `
                        <div class="lp-ms-stack">
                            <div class="lp-ms-row-inline">
                                <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.value)}" placeholder="Vente" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                                <span class="lp-ms-sub-k">−</span>
                                <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.cost || '')}" placeholder="Coût" data-ms-in="fcost" data-nid="${nid}" data-fid="${fid}">
                                <span class="lp-ms-unit-lbl">${esc(unit)}</span>
                            </div>
                            <div class="lp-ms-calc-banner ${margin >= 0 ? 'is-ok' : 'is-danger'}">
                                <span>Marge : ${margin.toLocaleString('fr-FR')} ${esc(unit)} (${pct}%)</span>
                                ${readOnly ? '' : `<button type="button" class="lp-ms-link-btn" data-ms-click="toggle-margin" data-nid="${nid}" data-fid="${fid}">Simple</button>`}
                            </div>
                        </div>`;
                } else {
                    valHtml = `
                        <input type="text" class="lp-ms-in is-num" ${dis} value="${esc(f.value || '')}" placeholder="0" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                        <button type="button" class="lp-ms-mini-btn" data-ms-click="cycle-unit" data-nid="${nid}" data-fid="${fid}">${esc(unit)}</button>
                        ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="toggle-margin" data-nid="${nid}" data-fid="${fid}" title="Calcul Prix − Coût = Marge">±</button>`}`;
                }
                break;
            }

            case 'url': {
                const href = String(f.value || '').trim();
                const validHref = /^https?:\/\//i.test(href) ? href : ('https://' + href);
                valHtml = `
                    <input type="text" class="lp-ms-in" ${dis} value="${esc(f.value || '')}" placeholder="https://..." data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                    ${href && href !== 'https://' ? `<a class="lp-ms-mini-btn" href="${esc(validHref)}" target="_blank" rel="noopener">↗</a>` : ''}`;
                break;
            }

            case 'phone': {
                const tel = String(f.value || '').replace(/\s+/g, '');
                valHtml = `
                    <input type="text" class="lp-ms-in" ${dis} value="${esc(f.value || '')}" placeholder="+33 6..." data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                    ${tel ? `<a class="lp-ms-mini-btn" href="tel:${esc(tel)}">📞</a>` : ''}`;
                break;
            }

            case 'email': {
                const em = String(f.value || '').trim();
                valHtml = `
                    <input type="email" class="lp-ms-in" ${dis} value="${esc(f.value || '')}" placeholder="nom@domaine.com" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">
                    ${em ? `<a class="lp-ms-mini-btn" href="mailto:${esc(em)}">✉️</a>` : ''}`;
                break;
            }

            case 'date':
                valHtml = `<input type="date" class="lp-ms-in" ${dis} value="${esc(f.value || '')}" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">`;
                break;

            case 'status':
                valHtml = `
                    <button type="button" class="lp-ms-status-pill tone-${esc(f.tone || 'blue')}" data-ms-click="cycle-status" data-nid="${nid}" data-fid="${fid}">
                        <span>●</span><span>${esc(f.value || 'Statut')}</span>
                    </button>
                    ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="edit-status-txt" data-nid="${nid}" data-fid="${fid}">✎</button>`}`;
                break;

            case 'priority':
                valHtml = `
                    <button type="button" class="lp-ms-status-pill tone-${esc(f.tone || 'amber')}" data-ms-click="cycle-prio" data-nid="${nid}" data-fid="${fid}">
                        <span>⚑</span><span>${esc(f.value || 'Normale')}</span>
                    </button>`;
                break;

            case 'progress': {
                const pct = Math.max(0, Math.min(100, Number(f.value) || 0));
                valHtml = `
                    <div class="lp-ms-prog-wrap">
                        <input type="range" min="0" max="100" step="5" class="lp-ms-prog-range" ${dis} value="${pct}" data-ms-in="fprog" data-nid="${nid}" data-fid="${fid}">
                        <span class="lp-ms-prog-pct">${pct}%</span>
                    </div>`;
                break;
            }

            case 'tags': {
                const tags = Array.isArray(f.items) ? f.items : [];
                valHtml = `
                    <div class="lp-ms-tags">
                        ${tags.map((t, ti) => `<span class="lp-ms-tag" data-ms-click="del-tag" data-nid="${nid}" data-fid="${fid}" data-ti="${ti}">${esc(t)}${readOnly ? '' : ' ×'}</span>`).join('')}
                        ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="add-tag" data-nid="${nid}" data-fid="${fid}">+ Tag</button>`}
                    </div>`;
                break;
            }

            case 'checklist': {
                const items = Array.isArray(f.items) ? f.items : [];
                valHtml = `
                    <div class="lp-ms-stack">
                        ${items.map((it, ci) => `
                            <div class="lp-ms-row-inline">
                                <input type="checkbox" ${dis} ${it.done ? 'checked' : ''} style="accent-color:#0d9488;cursor:pointer;" data-ms-click="chk-toggle" data-nid="${nid}" data-fid="${fid}" data-ci="${ci}">
                                <input type="text" class="lp-ms-in" ${dis} value="${esc(it.text || '')}" style="${it.done ? 'text-decoration:line-through;opacity:0.65;' : ''}" data-ms-in="chk-txt" data-nid="${nid}" data-fid="${fid}" data-ci="${ci}">
                                ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" style="padding:0 5px;" data-ms-click="chk-del" data-nid="${nid}" data-fid="${fid}" data-ci="${ci}">×</button>`}
                            </div>
                        `).join('')}
                        ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" style="align-self:flex-start;" data-ms-click="chk-add" data-nid="${nid}" data-fid="${fid}">+ Étape</button>`}
                    </div>`;
                break;
            }

            case 'longtext':
                valHtml = `<textarea class="lp-ms-in lp-ms-area" ${dis} rows="2" placeholder="Écrire…" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">${esc(f.value || '')}</textarea>`;
                break;

            case 'file':
                valHtml = `
                    <div class="lp-ms-file-box">
                        ${f.dataUrl && /^data:image\//i.test(f.dataUrl) ? `<img class="lp-ms-file-thumb" src="${esc(f.dataUrl)}" alt="">` : ''}
                        <span style="font-size:0.72rem;color:#334155;font-weight:600;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">📎 ${esc(f.fileName || 'Aucun fichier')}</span>
                        ${readOnly ? '' : `<button type="button" class="lp-ms-mini-btn" data-ms-click="pick-file" data-nid="${nid}" data-fid="${fid}">Choisir</button>`}
                    </div>`;
                break;

            case 'relation': {
                const others = (project && project.graph && Array.isArray(project.graph.nodes))
                    ? project.graph.nodes.filter(n => n.id !== node.id)
                    : [];
                valHtml = `
                    <select class="lp-ms-in" ${dis} data-ms-in="frel" data-nid="${nid}" data-fid="${fid}">
                        <option value="">— Choisir un bloc —</option>
                        ${others.map(o => `<option value="${esc(o.id)}" ${String(f.targetId) === String(o.id) ? 'selected' : ''}>${esc(o.title || 'Bloc')}</option>`).join('')}
                    </select>
                    ${f.targetId ? `<button type="button" class="lp-ms-mini-btn" data-ms-click="goto-rel" data-nid="${nid}" data-target="${esc(f.targetId)}">→</button>` : ''}`;
                break;
            }

            case 'ntfy':
                valHtml = `
                    <button type="button" class="lp-ms-ntfy-btn" data-ms-click="fire-ntfy" data-nid="${nid}" data-fid="${fid}">
                        <span>${esc(f.btnText || '🔔 Rappel téléphone')}</span>
                    </button>`;
                break;

            default:
                valHtml = `<input type="text" class="lp-ms-in" ${dis} value="${esc(f.value || '')}" data-ms-in="fval" data-nid="${nid}" data-fid="${fid}">`;
        }

        return `
            <div class="lp-ms-frow${cellWeightCls}" data-ms-frow="${fid}" data-nid="${nid}" data-fidx="${idx}">
                ${(readOnly || inMultiRow) ? '' : `<span class="lp-ms-fgrip" draggable="true" data-ms-fgrip="${fid}" title="Glisser pour réordonner">⋮⋮</span>`}
                <div class="lp-ms-fmain ${isTall ? '' : 'is-inline'}">
                    <div class="lp-ms-flabel-row">
                        <input type="text" class="lp-ms-flabel" ${dis} value="${esc(f.label || 'Champ')}" data-ms-in="flabel" data-nid="${nid}" data-fid="${fid}">
                        ${readOnly ? '' : `<button type="button" class="lp-ms-fmt-btn" data-ms-click="open-format-menu" data-nid="${nid}" data-fid="${fid}" title="Changer le type de ce champ (Texte, Compteur, Prix, Statut, Date…)">${esc(formatIconOf(w))}▾</button>`}
                    </div>
                    <div class="lp-ms-fval">${valHtml}</div>
                </div>
                ${readOnly ? '' : `<button type="button" class="lp-ms-fdel" data-ms-click="del-field" data-nid="${nid}" data-fid="${fid}" title="Supprimer ce champ">×</button>`}
            </div>
        `;
    }

    function groupFieldsByRow(fields) {
        const rows = [];
        fields.forEach((f, idx) => {
            const rid = f.rowId || ('solo_' + f.id);
            const last = rows[rows.length - 1];
            if (last && last.rowId === rid && f.rowId && last.items.length < 4 && f.widget !== 'section_div') {
                last.items.push({ f: f, idx: idx });
            } else {
                rows.push({ rowId: rid, items: [{ f: f, idx: idx }] });
            }
        });
        return rows;
    }

    function renderLiveLogicStripHtml(node, project) {
        if (!PC || typeof PC.computeNodeLiveLogic !== 'function') return '';
        const badges = PC.computeNodeLiveLogic(node, project);
        if (!badges || !badges.length) return '';
        return `<div class="lp-ms-logic-strip">` +
            badges.map(b => `<div class="lp-ms-logic-pill is-${esc(b.tone || 'ok')}">${esc(b.text)}</div>`).join('') +
            `</div>`;
    }

    function renderModularFieldsTrayHtml(node, project, readOnly, alwaysShowAddBtn) {
        const d = node.data || {};
        const fields = Array.isArray(d.modularFields) ? d.modularFields : [];
        if (!fields.length && readOnly) return '';
        let h = '';
        if (fields.length) {
            const rows = groupFieldsByRow(fields);
            h += `<div class="${d.isModularBrick ? 'lp-ms-fields-wrap' : 'lp-ms-extra-tray'}">` +
                rows.map(r => {
                    if (r.items.length === 1) {
                        return renderSingleFieldHtml(node, r.items[0].f, r.items[0].idx, project, readOnly, false);
                    }
                    return `<div class="lp-ms-multi-row">` +
                        r.items.map(it => renderSingleFieldHtml(node, it.f, it.idx, project, readOnly, true)).join('') +
                        `</div>`;
                }).join('') +
                `</div>`;
        }
        if (project) {
            h += renderLiveLogicStripHtml(node, project);
        }
        if (!readOnly && alwaysShowAddBtn !== false) {
            h += `<div class="lp-ms-card-foot-btns">
                <button type="button" class="lp-ms-add-field-btn" data-ms-click="add-single-unit" data-nid="${esc(node.id)}" title="Ajoute un champ unitaire modifiable dans cette carte">+ Champ</button>
                <button type="button" class="lp-ms-add-field-btn is-builder-link" data-ms-click="edit-in-builder" data-nid="${esc(node.id)}" title="Modifier le titre et les champs">✎ Personnaliser</button>
            </div>`;
        }
        return h;
    }

    function renderModularBrickNodeHtml(node, project, readOnly) {
        const d = node.data || {};
        const nid = esc(node.id);
        const dis = readOnly ? 'disabled' : '';
        const isDone = node.status === 'done';
        return `
            <div class="lp-ms-brick ${isDone ? 'is-brick-done' : ''}">
                <div class="lp-ms-brick-head">
                    <span class="lp-ms-brick-ico">${esc(d.brickIcon || '🧱')}</span>
                    <input type="text" class="lp-ms-brick-title-in" ${dis} value="${esc(node.title || 'Bloc')}" data-ms-in="node-title" data-nid="${nid}" placeholder="Titre…">
                    ${d.badge ? `<span class="lp-ms-brick-badge">${esc(d.badge)}</span>` : ''}
                    ${readOnly ? '' : `<button type="button" class="lp-ms-brick-check ${isDone ? 'is-on' : ''}" data-ms-click="complete-unlock" data-nid="${nid}" title="${isDone ? 'Marqué terminé (cliquer pour rouvrir)' : 'Valider cette carte et débloquer la suite'}">${isDone ? '✓ Fait' : '✓'}</button>`}
                </div>
                ${renderModularFieldsTrayHtml(node, project, readOnly, true)}
            </div>
        `;
    }

    function renderChevronNodeHtml(node, readOnly) {
        const d = node.data || {};
        const nid = esc(node.id);
        const dis = readOnly ? 'disabled' : '';
        const steps = Array.isArray(d.steps) && d.steps.length ? d.steps : [
            { id: uid('cs'), icon: '1', title: 'Étape 1', desc: 'Description', color: '#0f766e' }
        ];
        return `
            <div class="lp-ms-chev-wrap">
                <div class="lp-ms-chev-head">
                    <input type="text" class="lp-ms-chev-title" ${dis} value="${esc(node.title || 'Processus')}" data-ms-in="node-title" data-nid="${nid}">
                    <span class="lp-ms-brick-badge">${steps.length} étapes</span>
                </div>
                <div class="lp-ms-chev-track">
                    ${steps.map((s, si) => `
                        <div class="lp-ms-chev-step">
                            <div class="lp-ms-chev-top">
                                <input type="text" class="lp-ms-chev-ico-in" ${dis} maxlength="4" value="${esc(s.icon || '•')}" data-ms-in="chev-ico" data-nid="${nid}" data-si="${si}">
                                ${(!readOnly && steps.length > 1) ? `<button type="button" class="lp-ms-chev-del" data-ms-click="chev-del" data-nid="${nid}" data-si="${si}">×</button>` : ''}
                            </div>
                            <div class="lp-ms-chev-arrow" style="--chev-c:${esc(s.color || CHEVRON_COLORS[si % CHEVRON_COLORS.length])};" data-ms-click="chev-color" data-nid="${nid}" data-si="${si}">
                                <input type="text" class="lp-ms-chev-lbl-in" ${dis} value="${esc(s.title || '')}" placeholder="Étape…" data-ms-in="chev-title" data-nid="${nid}" data-si="${si}" onclick="event.stopPropagation()">
                            </div>
                            <textarea class="lp-ms-chev-desc-in" ${dis} rows="2" placeholder="Description…" data-ms-in="chev-desc" data-nid="${nid}" data-si="${si}">${esc(s.desc || '')}</textarea>
                        </div>
                    `).join('')}
                    ${readOnly ? '' : `<button type="button" class="lp-ms-chev-add" data-ms-click="chev-add" data-nid="${nid}" title="Ajouter une étape">+</button>`}
                </div>
            </div>
        `;
    }

    function renderShapeNodeHtml(node, readOnly) {
        const d = node.data || {};
        const nid = esc(node.id);
        const dis = readOnly ? 'disabled' : '';
        const kind = d.shapeKind || 'rect';
        const bg = d.shapeBg || (kind === 'sticky' ? '#fef9c3' : '#ffffff');
        const bd = d.shapeBorder || '#334155';
        const fg = kind === 'sticky' ? '#0f172a' : (isDarkHex(bg) ? '#f8fafc' : '#0f172a');
        const txt = d.shapeText !== undefined ? d.shapeText : (node.title || '');

        let swatchesHtml = '';
        if (!readOnly) {
            swatchesHtml = `<div class="lp-ms-shape-swatches">` +
                (kind === 'sticky'
                    ? SHAPE_SWATCHES.sticky.map(col => `<button type="button" class="lp-ms-swatch-dot" style="background:${col};" data-ms-click="shape-col" data-nid="${nid}" data-bg="${col}" data-bd="#eab308"></button>`).join('')
                    : SHAPE_SWATCHES.geom.map(c => `<button type="button" class="lp-ms-swatch-dot" style="background:${c.bd};" data-ms-click="shape-col" data-nid="${nid}" data-bg="${c.bg}" data-bd="${c.bd}"></button>`).join('')
                ) + `</div>`;
        }

        const diamondSvg = kind === 'diamond'
            ? `<svg class="lp-ms-shape-diamond-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="50,3 97,50 50,97 3,50" fill="${esc(bg)}" stroke="${esc(bd)}" stroke-width="2.4" stroke-linejoin="round"/></svg>`
            : '';

        return `
            <div class="lp-ms-shape-surface shape-${esc(kind)}" style="--sh-bg:${esc(bg)};--sh-bd:${esc(bd)};--sh-fg:${fg};">
                ${swatchesHtml}
                ${diamondSvg}
                <textarea class="lp-ms-shape-txt" ${dis} rows="${kind === 'sticky' ? 5 : 2}" placeholder="Écrire…" data-ms-in="shape-txt" data-nid="${nid}">${esc(txt)}</textarea>
            </div>
        `;
    }

    /* ======================================================================
       6. APERÇUS VISUELS 1:1 DANS LE CATALOGUE
       ====================================================================== */
    const realPreviewCache = new Map();

    function renderRealDiagramMiniHtml(tpl) {
        const key = 'diag406:' + tpl.id;
        if (realPreviewCache.has(key)) return realPreviewCache.get(key);

        const spec = spawnEnclosedWhiteBoardSpec(tpl, 0, 0);
        const nodes = spec.nodes || [];
        const edges = spec.edges || [];
        const wbZone = (spec.zones && spec.zones[0]) || { title: tpl.title };

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        nodes.forEach(n => {
            const nw = n.w || 320;
            const nh = n.h || (n.data && n.data.isModularBrick ? 220 : (n.data && n.data.isProgressColumns ? 210 : 108));
            n._mw = nw;
            n._mh = nh;
            minX = Math.min(minX, n.x);
            minY = Math.min(minY, n.y);
            maxX = Math.max(maxX, n.x + nw);
            maxY = Math.max(maxY, n.y + nh);
        });
        if (!isFinite(minX)) { minX = 0; minY = 0; maxX = 800; maxY = 420; }

        const bw = Math.max(240, maxX - minX);
        const bh = Math.max(150, maxY - minY);
        const W = 276, H = 152, TOP = 24, PAD = 11;
        const sc = Math.min((W - PAD * 2) / bw, (H - TOP - PAD * 1.5) / bh);
        const ox = (W - bw * sc) / 2 - minX * sc;
        const oy = TOP + ((H - TOP - bh * sc) / 2) - minY * sc;

        const mapX = x => Math.round((x * sc + ox) * 10) / 10;
        const mapY = y => Math.round((y * sc + oy) * 10) / 10;

        let linesSvg = '';
        edges.forEach(ed => {
            const a = nodes[ed.fromIdx], b = nodes[ed.toIdx];
            if (!a || !b) return;
            const pt = (nd, port) => {
                const x = mapX(nd.x), y = mapY(nd.y), w = nd._mw * sc, h = nd._mh * sc;
                if (port === 'left')   return { x: x,         y: y + h / 2 };
                if (port === 'top')    return { x: x + w / 2, y: y };
                if (port === 'bottom' || port === 'no') return { x: x + w / 2, y: y + h };
                return { x: x + w, y: y + h / 2 };
            };
            const p1 = pt(a, ed.fromPort || 'right');
            const p2 = pt(b, ed.toPort || 'left');
            const stroke = ed.color || '#0f766e';
            const dash = ed.dashed ? 'stroke-dasharray="3 2.5"' : '';
            const mx = (p1.x + p2.x) / 2;
            const dPath = ed.style === 'ortho'
                ? `M ${p1.x} ${p1.y} L ${mx} ${p1.y} L ${mx} ${p2.y} L ${p2.x} ${p2.y}`
                : `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
            linesSvg += `<path d="${dPath}" fill="none" stroke="${esc(stroke)}" stroke-width="1.6" ${dash}/><circle cx="${p2.x}" cy="${p2.y}" r="2.2" fill="${esc(stroke)}"/>`;
        });

        const nodesHtml = nodes.map(n => {
            const nx = mapX(n.x), ny = mapY(n.y);
            const nw = Math.max(38, Math.round(n._mw * sc));
            const nh = Math.max(18, Math.round(n._mh * sc));
            const d = n.data || {};
            const kindCls = d.shapeKind === 'circle' ? ' is-circle' : d.shapeKind === 'sticky' ? ' is-sticky' : d.shapeKind === 'diamond' ? ' is-diamond' : '';
            const bd = d.shapeBorder || d.accentColor || '#0f766e';
            const bg = d.shapeBg || '#ffffff';
            const label = String(d.shapeText || n.title || 'Bloc').split('\n')[0];
            return `<div class="lp-ms-diag-node${kindCls}" style="left:${nx}px;top:${ny}px;width:${nw}px;height:${nh}px;border-color:${esc(bd)};border-top-width:2.5px;background:${esc(bg)};"><span>${esc(label)}</span></div>`;
        }).join('');

        const out = `
            <div class="lp-ms-diag-board is-wb-preview" style="width:${W}px;height:${H}px;">
                <div class="lp-ms-wb-prev-hdr"><span>⬜ CARRÉ BLANC</span><strong>${esc(wbZone.title || tpl.title)}</strong></div>
                <svg class="lp-ms-diag-svg" viewBox="0 0 ${W} ${H}">${linesSvg}</svg>
                ${nodesHtml}
            </div>`;
        realPreviewCache.set(key, out);
        return out;
    }

    function renderEncasedBlockPreviewHtml(kind, item) {
        if (item && item.spawnKind) {
            if (item.spawnKind === 'chevron') return renderEncasedBlockPreviewHtml('chevron', CHEVRON_PRESETS.find(x => x.id === item.spawnId) || CHEVRON_PRESETS[0]);
            if (item.spawnKind === 'frame') return renderEncasedBlockPreviewHtml('frame', FRAME_PRESETS.find(x => x.id === item.spawnId) || FRAME_PRESETS[0]);
            if (item.spawnKind === 'shape') return renderEncasedBlockPreviewHtml('shape', DIAGRAM_SHAPES.find(x => x.id === item.spawnId) || DIAGRAM_SHAPES[1]);
        }
        if (item && item.isConnectorPreset && item.edgePreset) {
            const ep = item.edgePreset;
            return `
                <div class="lp-ms-conn-preview">
                    <div class="lp-ms-cp-box">Bloc A</div>
                    <div class="lp-ms-cp-line" style="--ec:${esc(ep.color)};">
                        <span class="lp-ms-cp-lbl" style="border-color:${esc(ep.color)};color:${esc(ep.color)};">${esc(ep.label)}</span>
                    </div>
                    <div class="lp-ms-cp-box">Bloc B</div>
                </div>`;
        }

        const cacheKey = 'v406:' + kind + ':' + (item.id || item.type);
        if (realPreviewCache.has(cacheKey)) return realPreviewCache.get(cacheKey);

        let html = '';
        if (kind === 'diagram') {
            html = renderRealDiagramMiniHtml(item);
        } else if (kind === 'crm346') {
            if (LP.CRM && typeof LP.CRM.createCrmNodePartial === 'function' && typeof LP.CRM.renderNodeWidget === 'function') {
                const tmp = LP.CRM.createCrmNodePartial(item.type, { x: 0, y: 0 });
                tmp.id = 'pv_' + item.type;
                const w = tmp.w || 460;
                const z = Math.min(0.54, 250 / w).toFixed(3);
                const acc = (tmp.data && tmp.data.accentColor) || '#0d9488';
                html = `
                    <div class="lp-ms-real-card" style="--rc-w:${w}px;--rc-zoom:${z};--nc:${esc(acc)};">
                        <div class="lp-ms-rc-head">
                            <span class="lp-ms-rc-ico">❖</span>
                            <span class="lp-ms-rc-type">${esc((tmp.data && tmp.data.subTag) || item.sub || 'CRM')}</span>
                            <span class="lp-ms-rc-status">Actif</span>
                        </div>
                        <div class="lp-ms-rc-body">
                            <div class="lp-ms-rc-title">${esc(item.title)}</div>
                            ${LP.CRM.renderNodeWidget(tmp, true)}
                        </div>
                    </div>`;
            }
        } else if (kind === 'brick' || kind === 'master') {
            const tmp = Object.assign({ id: 'pv_' + item.id }, buildBrickNodePartial(item.id));
            const w = tmp.w || 356;
            const z = Math.min(0.68, 252 / w).toFixed(3);
            html = `
                <div class="lp-ms-real-card" style="--rc-w:${w}px;--rc-zoom:${z};--nc:${esc(item.color || '#0f766e')};">
                    <div class="lp-ms-rc-body">
                        ${renderModularBrickNodeHtml(tmp, null, true)}
                    </div>
                </div>`;
        } else if (kind === 'pcols') {
            const tmp = Object.assign({ id: 'pv_' + item.id }, buildProgressColumnsPartial(item.id));
            const w = tmp.w || 580;
            const z = Math.min(0.46, 254 / w).toFixed(3);
            html = `
                <div class="lp-ms-real-card" style="--rc-w:${w}px;--rc-zoom:${z};--nc:#0d9488;">
                    <div class="lp-ms-rc-body">
                        ${renderProgressColumnsNodeHtml(tmp, true)}
                    </div>
                </div>`;
        } else if (kind === 'chevron') {
            const tmp = Object.assign({ id: 'pv_' + item.id }, buildChevronNodePartial(item.id));
            const w = tmp.w || 540;
            const z = Math.min(0.47, 254 / w).toFixed(3);
            html = `
                <div class="lp-ms-real-card" style="--rc-w:${w}px;--rc-zoom:${z};--nc:#0f766e;">
                    <div class="lp-ms-rc-body">
                        ${renderChevronNodeHtml(tmp, true)}
                    </div>
                </div>`;
        } else if (kind === 'shape') {
            const tmp = Object.assign({ id: 'pv_' + item.id }, buildShapeNodePartial(item.id));
            html = `<div style="width:${item.w}px;height:${item.h}px;zoom:0.78;pointer-events:none;user-select:none;">${renderShapeNodeHtml(tmp, true)}</div>`;
        } else if (kind === 'frame') {
            const col = item.color || '#0d9488';
            const isWB = !!item.isWhiteBoard;
            html = `
                <div style="width:254px;height:134px;border:2px ${isWB ? 'solid #64748b' : ('dashed ' + esc(col))};background:#ffffff;border-radius:0;padding:8px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none;box-shadow:0 6px 16px rgba(15,23,42,0.12);">
                    <span style="align-self:flex-start;padding:2px 8px;border-radius:0;background:#0f172a;color:#fff;font-size:9px;font-weight:800;letter-spacing:0.05em;">${isWB ? '⬜ GRAND CARRÉ BLANC' : esc(item.label || item.title)}</span>
                    <div style="display:flex;align-items:center;gap:8px;justify-content:center;padding-bottom:6px;">
                        <div style="flex:1;background:#fff;border:1.5px solid #cbd5e1;border-top:3px solid ${esc(col)};border-radius:0;padding:6px;font-size:9px;font-weight:750;color:#0f172a;">Bloc A<div style="font-size:8px;color:#64748b;">Inclus</div></div>
                        <span style="color:${esc(col)};font-weight:900;font-size:12px;">→</span>
                        <div style="flex:1;background:#fff;border:1.5px solid #cbd5e1;border-top:3px solid ${esc(col)};border-radius:0;padding:6px;font-size:9px;font-weight:750;color:#0f172a;">Bloc B<div style="font-size:8px;color:#64748b;">Groupé</div></div>
                    </div>
                </div>`;
        } else if (kind === 'atom') {
            const sample = makeAtom(item.type || 'unit_modifiable');
            html = `
                <div class="lp-ms-real-card" style="--rc-w:344px;--rc-zoom:0.74;--nc:#0d9488;">
                    <div class="lp-ms-rc-head">
                        <span class="lp-ms-rc-ico">⚛️</span>
                        <span class="lp-ms-rc-type">Champ unitaire modifiable</span>
                    </div>
                    <div class="lp-ms-rc-body">
                        ${renderSingleFieldHtml({ id: 'pv_atom_single' }, sample, 0, null, true, false)}
                    </div>
                </div>`;
        }

        realPreviewCache.set(cacheKey, html);
        return html;
    }

    /* ======================================================================
       7. MENU RAPIDE DE MODIFICATION DU FORMAT D'UN CHAMP UNITAIRE
       ====================================================================== */
    let activeFormatPop = null;
    function closeFormatPop() {
        if (activeFormatPop && activeFormatPop.parentNode) activeFormatPop.parentNode.removeChild(activeFormatPop);
        activeFormatPop = null;
    }

    function openFieldFormatMenu(anchorEl, curWidget, onSelectWidget) {
        closeFormatPop();
        const pop = document.createElement('div');
        pop.className = 'lp-ms-fmt-pop';
        pop.innerHTML = `<div class="lp-ms-fpop-hdr">Modifier le format de ce champ</div>` +
            FIELD_FORMATS.map(fmt => `
                <button type="button" class="lp-ms-fmt-opt ${fmt.widget === curWidget ? 'is-on' : ''}" data-fmt-w="${esc(fmt.widget)}">
                    <span class="lp-ms-fmt-ico">${esc(fmt.icon)}</span>
                    <span>${esc(fmt.label)}</span>
                </button>`).join('');
        pop.addEventListener('click', e => {
            e.stopPropagation();
            const b = e.target.closest('[data-fmt-w]');
            if (!b) return;
            closeFormatPop();
            onSelectWidget(b.getAttribute('data-fmt-w'));
        });
        document.body.appendChild(pop);
        const r = anchorEl.getBoundingClientRect();
        const pw = 250, ph = 340;
        pop.style.left = Math.round(Math.min(window.innerWidth - pw - 12, Math.max(10, r.left))) + 'px';
        pop.style.top = Math.round((r.bottom + ph + 12 > window.innerHeight) ? Math.max(10, r.top - ph - 4) : (r.bottom + 4)) + 'px';
        activeFormatPop = pop;
    }

    document.addEventListener('click', e => {
        if (activeFormatPop && !activeFormatPop.contains(e.target) && !e.target.closest('[data-ms-click="open-format-menu"]') && !e.target.closest('[data-b-fmt]')) {
            closeFormatPop();
        }
    });

    function triggerNtfyForNode(project, node, field) {
        const title = (project ? project.title + ' · ' : '') + (node.title || 'Action Map');
        const msg = (field && field.label ? field.label + ' — ' : '') + (node.title || 'Rappel depuis votre Map');
        if (window.MRNtfyPush && typeof window.MRNtfyPush.sendInstantNotification === 'function') {
            window.MRNtfyPush.sendInstantNotification(title, msg);
            return;
        }
        let topic = '';
        try { topic = localStorage.getItem('mr_ntfy_topic_v1') || ''; } catch (_) {}
        if (!topic) { toast('Activez d’abord votre canal ntfy dans Alertes & Rappels.', { type: 'warn' }); return; }
        fetch('https://ntfy.sh/' + encodeURIComponent(topic), {
            method: 'POST', headers: { 'Title': title, 'Priority': 'high', 'Tags': 'bell' }, body: msg
        }).then(() => toast('Notification envoyée sur votre téléphone !')).catch(() => toast('Impossible de joindre ntfy.sh.', { type: 'warn' }));
    }

    const EDGE_COLORS = ['#64748b', '#0d9488', '#0284c7', '#16a34a', '#d97706', '#e11d48', '#7c3aed'];

    /* ======================================================================
       8. MONTAGE STUDIO SUR LP.CANVAS + ATELIER DÉDIÉ « CRÉER UNE CARTE »
       ====================================================================== */
    function enhanceCanvas(canvasApi, hooks) {
        if (!canvasApi || !canvasApi.el || hooks.readOnly) return;
        const root = canvasApi.el;
        root.classList.add('has-ms-dock');

        const suites = (PC && Array.isArray(PC.MASTER_SUITES)) ? PC.MASTER_SUITES : [];
        const strategySuite = suites.find(s => s.id === 'suite_strategy') || suites[0];
        const otherSuites = suites.filter(s => !strategySuite || s.id !== strategySuite.id);

        let studioOpen = false;
        let builderMode = false;
        let activeSection = 'basics';
        let searchQuery = '';
        let unitStartWidget = 'text';
        let unitStartLabel = 'Champ modifiable';
        let selectedCrmCat = 'all';
        let crmRenderLimit = 48;
        let targetNodeForAtom = '';
        let draggingFieldCtx = null;

        /* ---------- ÉTAT DE L'ATELIER DÉDIÉ « CRÉER UNE CARTE » ---------- */
        function createDefaultDraft() {
            const r1 = uid('row');
            return {
                editingNodeId: '',
                title: '',
                icon: '🎯',
                badge: 'Personnelle',
                color: '#0f766e',
                w: 420,
                activeRowId: r1,
                addBeside: false,
                elemFilter: '',
                fields: [makeAtom('bld_case',{rowId:r1,label:'Détail',value:''})]
            };
        }
        let draft = createDefaultDraft();

        /* ---------- A. PAGE STUDIO PLEIN-BLOC + VUE DÉDIÉE « CRÉER UNE CARTE » ---------- */
        const fullPage = document.createElement('section');
        fullPage.className = 'lp-ms-fullpage lp-cv-ui';
        fullPage.setAttribute('aria-label', 'Bibliothèque de cartes');
        const totalCrmCount = (window.CRMBlocksCatalog && Array.isArray(window.CRMBlocksCatalog.BLOCKS)) ? window.CRMBlocksCatalog.BLOCKS.length : 346;

        fullPage.innerHTML = `
            <header class="lp-ms-fp-top" data-role="cat-header">
                <div class="lp-ms-fp-brand">
                    <span class="lp-ms-fp-badge">❖</span>
                    <div class="lp-ms-fp-brand-txt">
                        <strong>Bibliothèque de cartes</strong>
                        <span>Choisissez un outil pour votre projet</span>
                    </div>
                </div>
                <div class="lp-ms-fp-search-wrap">
                    <span class="lp-ms-fp-search-ico">🔍</span>
                    <input type="search" class="lp-ms-fp-search" placeholder="Rechercher dans toutes les cartes…">
                </div>
                <div class="lp-ms-fp-right">
                    <div class="lp-ms-fp-target" title="Bloc cible lors de l’insertion du champ unitaire">
                        <span>Champ dans :</span>
                        <select class="lp-ms-target-sel"><option value="">+ Nouveau bloc</option></select>
                    </div>
                    <button type="button" class="lp-ms-fp-create-btn" data-fp-open-builder="1">✨ Créer une carte</button>
                    <button type="button" class="lp-ms-fp-close" data-fp-close="1">✕ Fermer</button>
                </div>
            </header>

            <div class="lp-ms-fp-body" data-role="cat-body">
                <nav class="lp-ms-fp-nav">
                    <div class="lp-ms-nav-grp">Mon projet</div>
                    <button type="button" class="lp-ms-nav-btn" data-fp-sec="basics">Cartes du projet</button>
                    <button type="button" class="lp-ms-nav-btn" data-fp-sec="models">Mes cartes</button>
                    ${strategySuite ? `
                        <button type="button" class="lp-ms-nav-btn is-active" data-fp-sec="${esc(strategySuite.id)}">
                            <span class="lp-ms-nav-btn-l"><span class="lp-ms-nav-ico">${esc(strategySuite.icon)}</span><span>Outils de réflexion</span></span>
                            <span class="lp-ms-nav-cnt">${strategySuite.cards.length}</span>
                        </button>
                    ` : ''}
                    <button type="button" class="lp-ms-nav-btn" data-fp-sec="atoms">
                        <span class="lp-ms-nav-btn-l"><span class="lp-ms-nav-ico">⚛️</span><span>Ajouter un champ</span></span>
                        <span class="lp-ms-nav-cnt">1</span>
                    </button>
                    <button type="button" class="lp-ms-nav-btn" data-fp-sec="diagrams">
                        <span class="lp-ms-nav-btn-l"><span class="lp-ms-nav-ico">⬜</span><span>Diagrammes</span></span>
                        <span class="lp-ms-nav-cnt">${DIAGRAM_TEMPLATES.length}</span>
                    </button>

                    <div class="lp-ms-nav-grp">Outils spécialisés</div>
                    ${otherSuites.map(s => `
                        <button type="button" class="lp-ms-nav-btn" data-fp-sec="${esc(s.id)}">
                            <span class="lp-ms-nav-btn-l"><span class="lp-ms-nav-ico">${esc(s.icon)}</span><span>${esc(s.title)}</span></span>
                            <span class="lp-ms-nav-cnt">${s.cards.length}</span>
                        </button>
                    `).join('')}

                    <div class="lp-ms-nav-grp">Formes &amp; Métiers</div>
                    <button type="button" class="lp-ms-nav-btn" data-fp-sec="shapes_cols">
                        <span class="lp-ms-nav-btn-l"><span class="lp-ms-nav-ico">▭</span><span>Colonnes, Chevrons &amp; Formes</span></span>
                        <span class="lp-ms-nav-cnt">${PROGRESS_COLUMN_PRESETS.length + CHEVRON_PRESETS.length + DIAGRAM_SHAPES.length + FRAME_PRESETS.length + BASE_BRICKS.length}</span>
                    </button>
                    <button type="button" class="lp-ms-nav-btn" data-fp-sec="crm346">
                        <span class="lp-ms-nav-btn-l"><span class="lp-ms-nav-ico">📚</span><span>Catalogue Métiers</span></span>
                        <span class="lp-ms-nav-cnt">${totalCrmCount}</span>
                    </button>
                </nav>
                <div class="lp-ms-fp-stage"></div>
            </div>

            <!-- VUE 100 % CONCENTRÉE SUR « CRÉER UNE CARTE » (ÉLÉMENTS À GAUCHE, TABLEAU DE BORD À DROITE) -->
            <div class="lp-ms-builder-shell" data-role="builder-shell"></div>
        `;
        root.appendChild(fullPage);

        const searchIn = fullPage.querySelector('.lp-ms-fp-search');
        const targetSel = fullPage.querySelector('.lp-ms-target-sel');
        const stageEl = fullPage.querySelector('.lp-ms-fp-stage');
        const builderShell = fullPage.querySelector('[data-role="builder-shell"]');

        /* ==================================================================
           ATELIER DÉDIÉ « CRÉER UNE CARTE » (GAUCHE : ÉLÉMENTS / DROITE : BOARD)
           ================================================================== */
        function openBuilderForNewOrNode(existingNode) {
            if (existingNode && existingNode.data) {
                const d = existingNode.data;
                const clonedFields = (Array.isArray(d.modularFields) ? JSON.parse(JSON.stringify(d.modularFields)) : []).map(f => {
                    if (!f.rowId) f.rowId = uid('row');
                    return f;
                });
                const firstRow = clonedFields.length ? clonedFields[clonedFields.length - 1].rowId : uid('row');
                draft = {
                    editingNodeId: existingNode.id,
                    referenceOnly: !!d.referenceOnly,
                    title: existingNode.title || 'Ma Carte',
                    icon: d.brickIcon || '🎯',
                    badge: d.badge || 'Sur-Mesure',
                    color: d.accentColor || '#0f766e',
                    w: existingNode.w || 420,
                    activeRowId: firstRow,
                    addBeside: false,
                    elemFilter: '',
                    fields: clonedFields
                };
            } else if (draft.editingNodeId) {
                draft = createDefaultDraft();
            }
            builderMode = true;
            studioOpen = true;
            fullPage.classList.add('is-open', 'is-builder-mode');
            renderBuilderShell();
        }

        function exitBuilderToCatalog() {
            builderMode = false;
            fullPage.classList.remove('is-builder-mode');
            refreshTargetSelect();
            renderFullPageStage();
        }

        function addBuilderElement(elemType, forceBeside) {
            const added = PC.emptyField(elemType);
            const rows = groupFieldsByRow(draft.fields);
            const useBeside = !!(forceBeside || draft.addBeside) && added.widget !== 'section_div' && rows.length > 0;

            if (useBeside) {
                let targetRow = rows.find(r => r.rowId === draft.activeRowId) || rows[rows.length - 1];
                if (targetRow && targetRow.items.length < 4 && targetRow.items[0].f.widget !== 'section_div') {
                    const sharedRowId = targetRow.items[0].f.rowId || uid('row');
                    targetRow.items.forEach(it => { it.f.rowId = sharedRowId; });
                    added.rowId = sharedRowId;
                    const lastIdxInRow = targetRow.items[targetRow.items.length - 1].idx;
                    draft.fields.splice(lastIdxInRow + 1, 0, added);
                    draft.activeRowId = sharedRowId;
                    if (draft.w < 420 && targetRow.items.length >= 2) draft.w = 460;
                    renderBuilderRightBoard();
                    return;
                }
            }
            const newRowId = uid('row');
            added.rowId = newRowId;
            draft.fields.push(added);
            draft.activeRowId = newRowId;
            draft.addBeside = false;
            renderBuilderShell();
        }

        function renderBuilderLeftElementsHtml() {
            const groups = (PC && Array.isArray(PC.CARD_BUILDER_GROUPS)) ? PC.CARD_BUILDER_GROUPS : [];
            const q = (draft.elemFilter || '').trim().toLowerCase();
            return groups.map(g => {
                const list = g.items.filter(it => !q || it.label.toLowerCase().includes(q) || (it.desc || '').toLowerCase().includes(q));
                if (!list.length) return '';
                return `
                    <div class="lp-ms-bl-grp">
                        <div class="lp-ms-bl-gtitle">${esc(g.title)}</div>
                        <div class="lp-ms-bl-list">
                            ${list.map(it => `
                                <div class="lp-ms-bl-item">
                                    <button type="button" class="lp-ms-bl-addmain" data-b-add="${esc(it.type)}" title="${esc(it.desc)}">
                                        <span class="lp-ms-bl-ico">${esc(it.icon)}</span>
                                        <span class="lp-ms-bl-txt">
                                            <strong>${esc(it.label)}</strong>
                                            <small>${esc(it.desc)}</small>
                                        </span>
                                    </button>
                                    ${it.type === 'bld_section' ? '' : `<button type="button" class="lp-ms-bl-beside" data-b-beside="${esc(it.type)}" title="Placer cet élément À CÔTÉ sur la ligne active">+ À côté</button>`}
                                </div>
                            `).join('')}
                        </div>
                    </div>`;
            }).join('');
        }

        function renderBuilderCardRowsHtml() {
            const rows = groupFieldsByRow(draft.fields);
            if (!rows.length) {
                return `<div class="lp-ms-bd-empty">Cliquez sur un élément à gauche (Case, Petit compteur, Prix, Statut, Checklist…) pour composer votre carte.</div>`;
            }
            const fakeNode = { id: 'draft_node', title: draft.title, status: 'active', data: { modularFields: draft.fields } };
            return rows.map((r, rIdx) => {
                const isAct = r.rowId === draft.activeRowId;
                const isSec = r.items.length === 1 && r.items[0].f.widget === 'section_div';
                const canAddBeside = !isSec && r.items.length < 4;
                return `
                    <div class="lp-ms-bd-row ${isAct && draft.addBeside ? 'is-beside-target' : (isAct ? 'is-row-active' : '')}" data-b-select-row="${esc(r.rowId)}">
                        <div class="lp-ms-bd-row-cells ${r.items.length > 1 ? 'is-multi' : ''}">
                            ${r.items.map(it => `
                                <div class="lp-ms-bd-cell-wrap">
                                    ${renderSingleFieldHtml(fakeNode, it.f, it.idx, null, false, r.items.length > 1)}
                                    ${r.items.length > 1 ? `<button type="button" class="lp-ms-bd-split" data-b-split="${esc(it.f.id)}" title="Descendre cet élément sur sa propre ligne">↵ Ligne seule</button>` : ''}
                                </div>
                            `).join('')}
                        </div>
                        <div class="lp-ms-bd-row-tools">
                            ${canAddBeside ? `<button type="button" class="lp-ms-bd-beside-btn ${isAct && draft.addBeside ? 'is-on' : ''}" data-b-arm-beside="${esc(r.rowId)}" title="Activer pour ajouter un compteur, un prix ou une case juste à côté sur cette même ligne">${isAct && draft.addBeside ? '➡ À côté actif' : '+ À côté'}</button>` : ''}
                            <div class="lp-ms-bd-row-mv">
                                ${rIdx > 0 ? `<button type="button" data-b-row-mv="-1" data-ri="${rIdx}" title="Monter la ligne">↑</button>` : ''}
                                ${rIdx < rows.length - 1 ? `<button type="button" data-b-row-mv="1" data-ri="${rIdx}" title="Descendre la ligne">↓</button>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function renderBuilderRightBoard() {
            const previewMount = builderShell.querySelector('[data-role="b-card-mount"]');
            const modeChip = builderShell.querySelector('[data-role="b-mode-chip"]');
            if (modeChip) {
                modeChip.innerHTML = draft.addBeside
                    ? `<span class="lp-ms-bm-on">➡ Mode « À côté » actif : cliquez à gauche pour placer à côté de la case sélectionnée</span><button type="button" data-b-cancel-beside="1">Nouvelle ligne</button>`
                    : `<span>＋ Clic à gauche = nouvelle ligne (ou cliquez sur « + À côté » pour mettre côte à côte)</span>`;
            }
            if (!previewMount) return;
            previewMount.innerHTML = `
                <div class="lp-ms-bd-card" style="width:${draft.w}px;--nc:${esc(draft.color)};">
                    <div class="lp-ms-brick-head">
                        <span class="lp-ms-brick-ico">${esc(draft.icon)}</span>
                        <input type="text" class="lp-ms-brick-title-in" value="${esc(draft.title)}" data-b-meta="title" placeholder="Titre de votre carte…">
                        <input type="text" class="lp-ms-bd-badge-in" value="${esc(draft.badge)}" data-b-meta="badge" placeholder="Badge">
                    </div>
                    <div class="lp-ms-bd-rows">
                        ${renderBuilderCardRowsHtml()}
                    </div>
                </div>
            `;
        }

        function renderBuilderShell() {
            builderShell.innerHTML = `
                <header class="lp-ms-b-top">
                    <div class="lp-ms-b-top-l">
                        <button type="button" class="lp-ms-b-back" data-b-back="1">← Bibliothèque</button>
                        <div class="lp-ms-b-title-blk">
                            <strong>${draft.editingNodeId?"Modifier la carte":"Créer ma carte"}</strong>
                            <span>Nommez la carte et ajoutez vos champs.</span>
                        </div>
                    </div>
                    <div class="lp-ms-b-top-r">
                        <button type="button" class="lp-ms-b-ghost" data-b-save title="Les valeurs saisies seront conservées sans pièces jointes ni liens entre cartes.">Enregistrer le modèle</button>
                        <button type="button" class="lp-ms-b-submit" data-b-commit="1">${draft.editingNodeId ? '✓ Enregistrer les modifications' : 'Ajouter au tableau'}</button>
                        <button type="button" class="lp-ms-fp-close" data-fp-close="1">✕ Fermer</button>
                    </div>
                </header>
                <div class="lp-ms-b-body">
                    <aside class="lp-ms-b-left">
                        <div class="lp-ms-b-mode" data-role="b-mode-chip"></div>
                        <div class="lp-ms-b-search-box">
                            <input type="search" class="lp-ms-b-search" value="${esc(draft.elemFilter)}" placeholder="Filtrer les éléments (case, compteur, prix…)">
                        </div>
                        <div class="lp-ms-b-elems" data-role="b-elems-list">
                            ${renderBuilderLeftElementsHtml()}
                        </div>
                    </aside>
                    <main class="lp-ms-b-right">
                        <div class="lp-ms-b-toolbar">
                            <div class="lp-ms-bt-grp">
                                <span class="lp-ms-bt-lbl">Icône :</span>
                                ${BUILDER_ICONS.map(ic => `<button type="button" class="lp-ms-bt-ico ${draft.icon === ic ? 'is-on' : ''}" data-b-ico="${esc(ic)}">${esc(ic)}</button>`).join('')}
                            </div>
                            <div class="lp-ms-bt-grp">
                                <span class="lp-ms-bt-lbl">Couleur :</span>
                                ${BUILDER_COLORS.map(c => `<button type="button" class="lp-ms-bt-col ${draft.color === c ? 'is-on' : ''}" style="background:${c};" data-b-col="${c}"></button>`).join('')}
                            </div>
                            <div class="lp-ms-bt-grp">
                                <span class="lp-ms-bt-lbl">Largeur :</span>
                                ${[{ w: 360, l: 'Standard' }, { w: 450, l: 'Large' }, { w: 560, l: 'XL' }].map(sz =>
                                    `<button type="button" class="lp-ms-bt-sz ${draft.w === sz.w ? 'is-on' : ''}" data-b-w="${sz.w}">${sz.l}</button>`
                                ).join('')}
                            </div>
                        </div>
                        <div class="lp-ms-b-canvas">
                            <div class="pg-model-help">Un modèle conserve les valeurs de départ dans « Mes cartes » sur cet appareil, sans les pièces jointes ni les liens entre cartes.</div>
                            ${!draft.editingNodeId || LP.Graph.node(hooks.getProject(),draft.editingNodeId)?.type==='custom' ? `<label class="pg-ref"><input type="checkbox" data-ref-only ${draft.referenceOnly?'checked':''}> Carte de référence · ne bloque pas la suite et ne compte pas dans l’avancement</label>` : ''}
                            <div data-role="b-card-mount"></div>
                            <div class="lp-ms-b-presets">
                                <span>Raccourcis</span><button type="button" data-b-clear>Vider les champs</button>
                                <button type="button" data-b-preset="case_cnt_price">＋ Quantité et prix</button>
                                <button type="button" data-b-preset="check_stat_date">＋ Suivi et échéance</button>
                            </div>
                        </div>
                    </main>
                </div>
            `;
            renderBuilderRightBoard();

            const sIn = builderShell.querySelector('.lp-ms-b-search');
            if (sIn) {
                sIn.addEventListener('input', () => {
                    draft.elemFilter = sIn.value;
                    const listEl = builderShell.querySelector('[data-role="b-elems-list"]');
                    if (listEl) listEl.innerHTML = renderBuilderLeftElementsHtml();
                });
            }
        }

        function commitBuilderCardToMap() {
            const pid = hooks.getProjectId();
            const p = hooks.getProject();
            if (!pid || !p || !validDraft()) return;
            const cleanFields = JSON.parse(JSON.stringify(draft.fields || []));

            if (draft.editingNodeId && LP.Graph.node(p, draft.editingNodeId)) {
                const target = LP.Graph.node(p, draft.editingNodeId);
                const nextData = Object.assign({}, target.data || {}, {
                    isModularBrick: target.type==='custom' && !!target.data.isModularBrick,
                    referenceOnly: target.type==='custom' && !!draft.referenceOnly,
                    brickIcon: draft.icon || '🎯',
                    badge: draft.badge || 'Sur-Mesure',
                    accentColor: draft.color || '#0f766e',
                    modularFields: cleanFields
                });
                LP.Store.updateNode(pid, target.id, { title: draft.title || 'Ma Carte', w: target.data.isModularBrick ? draft.w : target.w, data: nextData }, { label: 'Modification carte sur-mesure' });
                setStudioOpen(false);
                canvasApi.refresh();
                framePlacedNode(target.id);
                toast('Carte mise à jour sur la Map.');
                return;
            }

            const spot = findCleanSpotForBlock(p, draft.w || 420, 260);
            const created = LP.Store.addNode(pid, {
                type: 'custom',
                title: draft.title || 'Ma Carte Sur-Mesure',
                x: spot.x,
                y: spot.y,
                w: draft.w || 420,
                data: {
                    isModularBrick: true,
                    isCustomBuiltCard: true,
                    referenceOnly: !!draft.referenceOnly,
                    brickIcon: draft.icon || '🎯',
                    badge: draft.badge || 'Sur-Mesure',
                    accentColor: draft.color || '#0f766e',
                    modularFields: cleanFields
                }
            }, { source: 'card-builder' });
            draft = createDefaultDraft();
            setStudioOpen(false);
            if (created) {
                canvasApi.select([created.id]);
                framePlacedNode(created.id);
                toast('Votre carte sur-mesure a été posée sur la Map !');
            }
        }

        /* Événements interactifs à l'intérieur de l'Atelier « Créer une carte » */
        builderShell.addEventListener('input', e => {
            const t = e.target;
            if(t.hasAttribute('data-ref-only')){draft.referenceOnly=t.checked;return}
            const meta = t.getAttribute && t.getAttribute('data-b-meta');
            if (meta === 'title') { draft.title = t.value; return; }
            if (meta === 'badge') { draft.badge = t.value; return; }

            const kind = t.getAttribute && t.getAttribute('data-ms-in');
            if (!kind) return;
            const fid = t.getAttribute('data-fid');
            let needRerender = false;
            draft.fields = draft.fields.map(f => {
                if (String(f.id) !== String(fid)) return f;
                const c = Object.assign({}, f);
                if (kind === 'flabel') c.label = t.value;
                else if (kind === 'fval') c.value = t.value;
                else if (kind === 'fcount') c.count = parseInt(t.value, 10) || 0;
                else if (kind === 'fcost') { c.cost = t.value; needRerender = true; }
                else if (kind === 'fincome') { c.income = t.value; needRerender = true; }
                else if (kind === 'fexpense') { c.expense = t.value; needRerender = true; }
                else if (kind === 'fsale') { c.sale = t.value; needRerender = true; }
                else if (kind === 'fbuy') { c.buy = t.value; needRerender = true; }
                else if (kind === 'ffees') { c.fees = t.value; needRerender = true; }
                else if (kind === 'fcur') { c.current = t.value; needRerender = true; }
                else if (kind === 'ftgt') { c.target = t.value; needRerender = true; }
                else if (kind === 'famount') { c.amount = t.value; needRerender = true; }
                else if (kind === 'fbase') { c.base = t.value; needRerender = true; }
                else if (kind === 'frate') { c.rate = t.value; needRerender = true; }
                else if (kind === 'ftext') c.text = t.value;
                else if (kind === 'fexpr') c.expr = t.value;
                else if (kind === 'freason') c.reason = t.value;
                else if (kind === 'ftstart') { c.start = t.value; needRerender = true; }
                else if (kind === 'ftend') { c.end = t.value; needRerender = true; }
                else if (kind === 'fprog') { c.value = Number(t.value) || 0; needRerender = true; }
                else if (kind === 'chk-txt') {
                    const ci = parseInt(t.getAttribute('data-ci'), 10);
                    c.items = (c.items || []).map((it, i) => i === ci ? Object.assign({}, it, { text: t.value }) : it);
                }
                return c;
            });
            if(needRerender && kind==='fprog')t.nextElementSibling.textContent=t.value+'%';
        });

        builderShell.addEventListener('click', e => {
            e.stopPropagation();
            if (e.target.closest('[data-fp-close]')) { setStudioOpen(false); return; }
            if (e.target.closest('[data-b-back]')) { exitBuilderToCatalog(); return; }
            if(e.target.closest('[data-b-save]')){saveModel();return}
            if (e.target.closest('[data-b-clear]')) {
                if(draft.fields.length && !window.confirm('Retirer tous les champs de la carte en cours ?'))return;
                draft.fields = [];
                draft.addBeside = false;
                renderBuilderRightBoard();
                return;
            }
            if (e.target.closest('[data-b-commit]')) { commitBuilderCardToMap(); return; }
            if (e.target.closest('[data-b-cancel-beside]')) { draft.addBeside = false; renderBuilderRightBoard(); return; }

            const icoB = e.target.closest('[data-b-ico]');
            if (icoB) { draft.icon = icoB.getAttribute('data-b-ico'); renderBuilderShell(); return; }
            const colB = e.target.closest('[data-b-col]');
            if (colB) { draft.color = colB.getAttribute('data-b-col'); renderBuilderShell(); return; }
            const wB = e.target.closest('[data-b-w]');
            if (wB) { draft.w = parseInt(wB.getAttribute('data-b-w'), 10) || 420; renderBuilderShell(); return; }

            const addMain = e.target.closest('[data-b-add]');
            if (addMain) { addBuilderElement(addMain.getAttribute('data-b-add'), false); return; }
            const addBeside = e.target.closest('[data-b-beside]');
            if (addBeside) { addBuilderElement(addBeside.getAttribute('data-b-beside'), true); return; }

            const armBtn = e.target.closest('[data-b-arm-beside]');
            if (armBtn) {
                const rid = armBtn.getAttribute('data-b-arm-beside');
                if (draft.activeRowId === rid && draft.addBeside) draft.addBeside = false;
                else { draft.activeRowId = rid; draft.addBeside = true; }
                renderBuilderRightBoard();
                return;
            }

            const splitBtn = e.target.closest('[data-b-split]');
            if (splitBtn) {
                const fid = splitBtn.getAttribute('data-b-split');
                const nr = uid('row');
                draft.fields = draft.fields.map(f => String(f.id) === String(fid) ? Object.assign({}, f, { rowId: nr }) : f);
                draft.activeRowId = nr;
                renderBuilderRightBoard();
                return;
            }

            const mvBtn = e.target.closest('[data-b-row-mv]');
            if (mvBtn) {
                const ri = parseInt(mvBtn.getAttribute('data-ri'), 10);
                const dir = parseInt(mvBtn.getAttribute('data-b-row-mv'), 10);
                const rows = groupFieldsByRow(draft.fields);
                const dest = ri + dir;
                if (rows[ri] && rows[dest]) {
                    const tmp = rows[ri];
                    rows[ri] = rows[dest];
                    rows[dest] = tmp;
                    const flat = [];
                    rows.forEach(r => r.items.forEach(it => flat.push(it.f)));
                    draft.fields = flat;
                    renderBuilderRightBoard();
                }
                return;
            }

            const presetBtn = e.target.closest('[data-b-preset]');
            if (presetBtn) {
                const pr = presetBtn.getAttribute('data-b-preset');
                const rid = uid('row');
                if (pr === 'case_cnt_price') {
                    draft.fields.push(
                        Object.assign(makeAtom('bld_case', { label: 'Case', value: 'Article / Tâche' }), { rowId: rid }),
                        Object.assign(makeAtom('bld_counter', { label: 'Qté', count: 1 }), { rowId: rid }),
                        Object.assign(makeAtom('bld_price', { label: 'Prix', value: '0', unit: '€', flow: 'in' }), { rowId: rid })
                    );
                } else {
                    draft.fields.push(
                        Object.assign(makeAtom('log_check_valid', { label: 'Fait', checked: false, text: 'Action clé' }), { rowId: rid }),
                        Object.assign(makeAtom('status', { label: 'Statut', value: 'En cours', tone: 'blue' }), { rowId: rid }),
                        Object.assign(makeAtom('date', { label: 'Échéance' }), { rowId: rid })
                    );
                }
                draft.activeRowId = rid;
                if (draft.w < 450) draft.w = 450;
                renderBuilderShell();
                return;
            }

            /* Actions directes sur les widgets du tableau de bord de droite */
            const msBtn = e.target.closest('[data-ms-click]');
            if (msBtn) {
                const act = msBtn.getAttribute('data-ms-click');
                const fid = msBtn.getAttribute('data-fid');
                if (act === 'del-field') {
                    draft.fields = draft.fields.filter(f => String(f.id) !== String(fid));
                    renderBuilderRightBoard();
                    return;
                }
                if (act === 'open-format-menu') {
                    const cur = draft.fields.find(f => String(f.id) === String(fid));
                    openFieldFormatMenu(msBtn, cur ? cur.widget : 'text', nw => {
                        draft.fields = draft.fields.map(f => String(f.id) === String(fid) ? PC.convertFieldToWidget(f, nw) : f);
                        renderBuilderRightBoard();
                    });
                    return;
                }
                draft.fields = draft.fields.map(f => {
                    if (String(f.id) !== String(fid)) return f;
                    const c = Object.assign({}, f);
                    if (act === 'counter-step') c.count = (parseInt(c.count, 10) || 0) + (parseInt(msBtn.getAttribute('data-dir'), 10) || 1);
                    else if (act === 'cycle-flow') { const fl = ['in', 'out', 'potential', 'reserve']; c.flow = fl[(fl.indexOf(c.flow || 'in') + 1) % fl.length]; }
                    else if (act === 'cycle-unit') { const un = ['€', '%', '€/m', '$', 'u']; c.unit = un[(un.indexOf(c.unit || '€') + 1) % un.length]; }
                    else if (act === 'toggle-bool') c.checked = !c.checked;
                    else if (act === 'cycle-status') { const ix = (STATUS_PRESETS.findIndex(s => s.text === c.value) + 1) % STATUS_PRESETS.length; c.value = STATUS_PRESETS[ix].text; c.tone = STATUS_PRESETS[ix].tone; }
                    else if (act === 'set-prank') c.rank = msBtn.getAttribute('data-rank') || 'P1';
                    else if (act === 'toggle-lock') c.locked = !c.locked;
                    else if (act === 'toggle-cond') c.passed = !(c.passed !== false);
                    else if (act === 'set-light') c.light = msBtn.getAttribute('data-light') || 'green';
                    else if (act === 'set-stars') c.stars = parseInt(msBtn.getAttribute('data-stars'), 10) || 4;
                    else if (act === 'habit-step') c.count = Math.max(0, (parseInt(c.count, 10) || 0) + (parseInt(msBtn.getAttribute('data-dir'), 10) || 1));
                    else if (act === 'inst-step') { const tot = Math.max(1, parseInt(c.totalCount, 10) || 1); c.paidCount = Math.max(0, Math.min(tot, (parseInt(c.paidCount, 10) || 0) + (parseInt(msBtn.getAttribute('data-dir'), 10) || 1))); }
                    else if (act === 'toggle-margin') c.showMargin = !c.showMargin;
                    else if (act === 'chk-add') c.items = (c.items || []).concat([{ id: uid('ck'), text: 'Nouvelle étape', done: false }]);
                    else if (act === 'chk-toggle') { const ci = parseInt(msBtn.getAttribute('data-ci'), 10); c.items = (c.items || []).map((it, i) => i === ci ? Object.assign({}, it, { done: !it.done }) : it); }
                    else if (act === 'chk-del') { const ci = parseInt(msBtn.getAttribute('data-ci'), 10); c.items = (c.items || []).filter((_, i) => i !== ci); }
                    return c;
                });
                renderBuilderRightBoard();
                return;
            }

            const rowBox = e.target.closest('[data-b-select-row]');
            if (rowBox && !e.target.closest('input, textarea, select, button')) {
                draft.activeRowId = rowBox.getAttribute('data-b-select-row');
                renderBuilderRightBoard();
            }
        });

        /* ==================================================================
           CATALOGUE : 31 STRATÉGIES EN PRIORITÉ + 1 SEUL CHAMP UNITAIRE
           ================================================================== */
        function vCardRealHtml(spawnKind, id, itemObj, title, sub, pillTxt) {
            const previewHtml = renderEncasedBlockPreviewHtml(spawnKind, itemObj);
            return `
                <div class="lp-ms-vcard" role="button" tabindex="0" data-fp-spawn="${esc(spawnKind)}" data-id="${esc(id)}">
                    <div class="lp-ms-vthumb">${previewHtml}</div>
                    <div class="lp-ms-vmeta">
                        <div class="lp-ms-vmeta-txt">
                            <strong class="lp-ms-vtitle">${esc(title)}</strong>
                            <span class="lp-ms-vsub">${esc(sub)}</span>
                        </div>
                        <span class="lp-ms-vadd-pill">${esc(pillTxt || '+ Poser')}</span>
                    </div>
                </div>
            `;
        }

        function refreshTargetSelect() {
            const p = hooks.getProject();
            const selIds = canvasApi.getSelection();
            const nodes = (p && p.graph && Array.isArray(p.graph.nodes)) ? p.graph.nodes : [];
            const defId = selIds.length === 1 ? selIds[0] : '';
            targetSel.innerHTML = `<option value="">+ Créer un nouveau bloc</option>` +
                nodes.map(n => `<option value="${esc(n.id)}" ${String(n.id) === String(defId) ? 'selected' : ''}>Dans : ${esc(n.title || 'Bloc')}</option>`).join('');
            targetNodeForAtom = targetSel.value;
        }
        targetSel.addEventListener('change', () => { targetNodeForAtom = targetSel.value; renderFullPageStage(); });

        const savedModels = () => LP.Store.prefs().cardModels || [];
        const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
        function matchQ(q,...parts) {
            const text = fold(parts.join(' '));
            return fold(q).split(/\s+/).every(word=>text.includes(word));
        }
        // Every model keeps the layout and starting values, but never a live link to a project.
        function modelFields(fields) {
            const rows = new Map();
            return LP.util.deepClone(fields).map(f=>{
                f.id=uid('f');
                if(!rows.has(f.rowId))rows.set(f.rowId,uid('row'));
                f.rowId=rows.get(f.rowId);
                if(f.widget==='file'){f.dataUrl='';f.fileName=''}
                if(f.widget==='relation')f.targetId='';
                if(f.widget==='checklist')f.items=(f.items||[]).map(it=>({...it,id:uid('ck'),done:false}));
                if(f.widget==='bool_check')f.checked=false;
                return f;
            });
        }
        function validDraft(){
            if(!draft.title.trim()){toast('Donnez un titre à la carte.',{type:'warn'});builderShell.querySelector('[data-b-meta=title]').focus();return false}
            if(!draft.fields.length&&!draft.editingNodeId){toast('Choisissez au moins un champ.',{type:'warn'});return false}
            return true;
        }
        function saveModel(){
            if(!validDraft())return;
            const models=savedModels().slice();
            const model={id:uid('model'),title:draft.title.trim(),badge:draft.badge,icon:draft.icon,
                color:draft.color,w:draft.w,fields:modelFields(draft.fields),referenceOnly:!!draft.referenceOnly};
            const index=models.findIndex(x=>fold(x.title)===fold(model.title));
            if(index>=0){
                if(!window.confirm('Remplacer le modèle « '+models[index].title+' » ? Vos cartes déjà posées resteront intactes.'))return;
                models[index]=model;
            }else models.unshift(model);
            LP.Store.setPref('cardModels',models);
            toast('Modèle enregistré dans « Mes cartes ».');
            builderShell.querySelector('[data-b-save]').textContent='✓ Modèle enregistré';
        }
        function modelLibrary(q){
            const models=savedModels().filter(m=>matchQ(q,m.title,m.badge,...m.fields.map(f=>f.label)));
            if(q&&!models.length)return '';
            return `<div class="pg-lib"><h3>Mes cartes</h3><p>Réutilisez vos modèles dans tous vos projets sur cet appareil. Chaque copie est indépendante.</p>
              <div class="pg-grid">${models.map(m=>`<div class="pg-model"><strong>${esc(m.icon)} ${esc(m.title)}</strong><p>${m.fields.map(f=>esc(f.label)).join(' · ')}</p>
              <button type="button" data-load-model="${esc(m.id)}">Utiliser ou modifier</button>
              <button type="button" data-remove-model="${esc(m.id)}">Supprimer</button></div>`).join('')}
              <button type="button" class="pg-pick" data-fp-open-builder><b>＋ Créer ma carte</b><span>Choisissez les champs puis enregistrez votre modèle.</span></button></div></div>`;
        }
        const basics = [
            ['objective','Objectif','Quel résultat voulez-vous atteindre ?','Fixer le cap du projet.'],
            ['strategy','Stratégie','Comment allez-vous vous y prendre ?','Choisir une méthode et son plan B.'],
            ['constraint','Contrainte','Quelle limite faut-il respecter ?','Temps, budget ou règle à suivre.'],
            ['resource','Ressource','Sur quoi pouvez-vous compter ?','Matériel, aide, budget ou savoir-faire.'],
            ['note','Note','Que voulez-vous retenir ?','Garder une idée ou une observation.'],
            ['action','Action','Quelle est la prochaine tâche ?','Planifier une durée et des sous-étapes.'],
            ['trigger','Jalon','Quelle étape marque un passage ?','Valider un événement ou une date clé.'],
            ['gate','Décision','La condition est-elle remplie ?','Relier les suites « Oui » et « Non ».'],
            ['loop','Habitude','Quel geste faut-il répéter ?','Suivre un rythme et compter les séances.'],
            ['blocker','Blocage','Qu’est-ce qui empêche d’avancer ?','Suspendre la suite jusqu’à résolution.'],
            ['outcome','Résultat','Comment vérifier la réussite ?','Mesurer ce qui a été livré.']
        ];
        function basicLibrary(q) {
            const p=hooks.getProject();
            const nodes=p.graph.nodes;
            const selected=LP.Graph.node(p,canvasApi.getSelection()[0]);
            const has=t=>nodes.some(n=>n.type===t);
            const filter=basics.filter(([type,title,help,desc])=>matchQ(q,type,title,help,desc));
            const section=(title,rows)=>rows.length?`<h4>${esc(title)}</h4><div class="pg-grid">${rows.map(([type,name,question,desc])=>
                `<button type="button" class="pg-pick" data-native="${type}"><b style="color:${LP.NODE_TYPES[type].color}">${LP.icon(LP.NODE_TYPES[type].icon,{size:17})}<strong>${name}</strong>＋</b><span>${question}</span><small>${desc}</small></button>`).join('')}</div>`:'';
            if(!filter.length)return '';
            let picks=[];
            if(!q){
                if(!has('objective') && !['choice','problem'].includes(p.settings.plannerMode))picks.push('objective');
                if(!has('action') || selected?.type==='gate')picks.push('action');
                if(has('action')&&!has('outcome'))picks.push('outcome');
                if(!has('strategy') && !has('loop'))picks.push('strategy');
                if(!has('resource'))picks.push('resource');
                if(!has('constraint'))picks.push('constraint');
                picks=picks.slice(0,3);
            }
            const rest=filter.filter(row=>!picks.includes(row[0]));
            return `<div class="pg-lib"><h3>Cartes du projet</h3><p>Choisissez une carte pour la remplir. Vous pourrez la relier à une étape existante.</p>
                ${section('Suggestions pour ce tableau',picks.map(t=>basics.find(row=>row[0]===t)))}
                ${section('Repères · donnent du contexte',rest.filter(row=>LP.NODE_TYPES[row[0]].group==='strategy'))}
                ${section('Étapes · font avancer le projet',rest.filter(row=>LP.NODE_TYPES[row[0]].group==='execution'))}
                ${q?'':'<button type="button" class="pg-more" data-fp-sec="suite_strategy">Analyser un problème, comparer ou faire le bilan →</button>'}</div>`;
        }
        function strategyLibrary(cards) {
            const groups = [
                ['Définir et mesurer','grand_obj sous_obj jalons kpi_chiffre pct_avanc feu_tricolore'],
                ['Comprendre et décider','hypothese risque plan_b avantage_pour inconv_contre critere_dec matrice_ie'],
                ['Préparer son temps','habitude_quot rituel_hebdo timeblock estim_duree charge_energie'],
                ['Faire le bilan','resume_exec lecon erreur_eviter revue_mensuelle'],
                ['Garder une trace','lien_tuto pdf img_ref citation regle_perso'],
                ['Organiser le tableau','chevron fleche_trans zone_pole postit']
            ];
            return `<div class="pg-lib"><h3>Outils de réflexion</h3>
                <p>Ces fiches servent de repères. Pour programmer une tâche ou décider entre deux branches, utilisez les cartes du projet.</p>`+
                groups.map(([label,ids])=>{
                    const list=ids.split(' ').map(id=>cards.find(c=>c.id==='c5_'+id)).filter(Boolean);
                    return list.length?`<h4>${label}</h4><div class="pg-grid">${list.map(c=>`<button type="button" class="pg-pick" data-fp-spawn="master" data-id="${c.id}">
                        <b>${esc(c.icon)} <strong>${esc(c.title)}</strong>＋</b><span>${esc(c.summary)}</span>
                        <small>${c.fields.map(fn=>esc(fn().label)).join(' · ')}</small></button>`).join('')}</div>`:'';
                }).join('')+'</div>';
        }

        function renderSingleModifiableUnitSectionHtml() {
            const sample = PC ? PC.convertFieldToWidget(makeAtom('unit_modifiable', { label: unitStartLabel }), unitStartWidget) : makeAtom('unit_modifiable');
            const previewFieldHtml = renderSingleFieldHtml({ id: 'pv_unit_live' }, sample, 0, null, true, false);
            return `
                <div class="lp-ms-single-unit-wrap">
                    <div class="lp-ms-sec-head">
                        <h3>⚛️ Champ Unitaire Modifiable (Unique &amp; Universel)</h3>
                        <span>Un seul champ unitaire que vous pouvez modifier à volonté (titre, contenu et format : texte, compteur, prix, statut, case, date…)</span>
                    </div>
                    <div class="lp-ms-su-card">
                        <div class="lp-ms-su-preview">
                            <div class="lp-ms-real-card" style="--rc-w:380px;--rc-zoom:0.95;--nc:#0f766e;">
                                <div class="lp-ms-rc-head">
                                    <span class="lp-ms-rc-ico">⚛️</span>
                                    <span class="lp-ms-rc-type">Champ unitaire modifiable</span>
                                </div>
                                <div class="lp-ms-rc-body">
                                    ${previewFieldHtml}
                                </div>
                            </div>
                        </div>
                        <div class="lp-ms-su-controls">
                            <label class="lp-ms-su-lbl">Titre initial du champ (modifiable ensuite à tout moment sur la carte) :
                                <input type="text" class="lp-ms-su-in" data-su-label="1" value="${esc(unitStartLabel)}" placeholder="Ex : Objectif, Prix, Quantité, Statut…">
                            </label>
                            <div class="lp-ms-su-lbl">Format initial (modifiable en 1 clic sur le champ via le bouton ▾) :</div>
                            <div class="lp-ms-su-formats">
                                ${FIELD_FORMATS.map(fmt => `
                                    <button type="button" class="lp-ms-su-fmt ${unitStartWidget === fmt.widget ? 'is-on' : ''}" data-su-fmt="${esc(fmt.widget)}">
                                        <span>${esc(fmt.icon)}</span><span>${esc(fmt.label)}</span>
                                    </button>`).join('')}
                            </div>
                            <div class="lp-ms-su-actions">
                                <button type="button" class="lp-ms-su-go" data-su-spawn="1">
                                    ${targetNodeForAtom ? '＋ Insérer ce champ unitaire dans le bloc sélectionné' : '＋ Poser ce champ unitaire sur la Map'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        function renderFullPageStage() {
            const q = searchQuery.trim().toLowerCase();
            let html = '';
            const showAllSearch = q.length > 0;
            fullPage.querySelector('.lp-ms-fp-target').style.display = activeSection==='atoms' || (q && matchQ(q,SINGLE_UNIT.label,SINGLE_UNIT.desc)) ? 'flex' : 'none';
            if(activeSection==='basics'||q)html+=basicLibrary(q);
            if(activeSection==='models'||q)html+=modelLibrary(q);

            /* 1. LES 5 SUITES AVEC LES 31 « STRATÉGIE, OBJECTIFS & PROJETS DE VIE » EN PRIORITÉ #1 */
            suites.forEach(suite => {
                if (activeSection === suite.id || showAllSearch) {
                    const cards = suite.cards.filter(c => matchQ(q, c.title, c.summary, c.badge));
                    if (cards.length && suite===strategySuite) {
                        html+=strategyLibrary(cards);
                    } else if (cards.length) {
                        html += `<div>
                            <div class="lp-ms-sec-head">
                                <h3>${esc(suite.icon)} ${esc(suite.title)} (${cards.length} cartes)</h3>
                                <span>${esc(suite.desc)}</span>
                            </div>
                            <div class="lp-ms-vcard-grid">
                                ${cards.map(c => vCardRealHtml('master', c.id, c, c.title, c.summary, c.isConnectorPreset ? '+ Relier / Poser' : '+ Poser')).join('')}
                            </div>
                        </div>`;
                    }
                }
            });

            /* 2. LE CHAMP UNITAIRE UNIQUE MODIFIABLE (DERRIÈRE LES 31 STRATÉGIES) */
            if (activeSection === 'atoms' || (showAllSearch && matchQ(q, SINGLE_UNIT.label, SINGLE_UNIT.desc))) {
                html += renderSingleModifiableUnitSectionHtml();
            }

            /* 3. DIAGRAMMES PRÊTS ENTOURÉS D'UN GRAND CARRÉ BLANC */
            if (activeSection === 'diagrams' || showAllSearch) {
                const dgs = DIAGRAM_TEMPLATES.filter(d => matchQ(q, d.title, d.sub));
                if (dgs.length) {
                    html += `<div>
                        <div class="lp-ms-sec-head"><h3>⬜ Diagrammes prêts à adapter (${dgs.length})</h3><span>Les exemples seront ajoutés dans une zone déplaçable. Modifiez leurs valeurs après insertion.</span></div>
                        <div class="lp-ms-vcard-grid">
                            ${dgs.map(d => vCardRealHtml('diagram', d.id, d, d.title, d.sub, '+ Insérer')).join('')}
                        </div>
                    </div>`;
                }
            }

            /* 4. COLONNES, CHEVRONS, FORMES, CADRES & BRIQUES DE BASE */
            if (activeSection === 'shapes_cols' || activeSection === 'shapes' || activeSection === 'columns' || activeSection === 'bricks' || showAllSearch) {
                const cols = PROGRESS_COLUMN_PRESETS.filter(x => matchQ(q, x.title, x.desc));
                const ch = CHEVRON_PRESETS.filter(x => matchQ(q, x.title, x.desc));
                const sh = DIAGRAM_SHAPES.filter(x => matchQ(q, x.title, x.desc));
                const fr = FRAME_PRESETS.filter(x => matchQ(q, x.title, x.desc));
                const br = BASE_BRICKS.filter(x => matchQ(q, x.title, x.summary, x.badge));

                if (cols.length) {
                    html += `<div>
                        <div class="lp-ms-sec-head"><h3>📊 Colonnes de Progression &amp; Arbitrage à remplir</h3><span>Tableaux multi-colonnes avec progression % automatique</span></div>
                        <div class="lp-ms-vcard-grid is-wide">${cols.map(c => vCardRealHtml('pcols', c.id, c, c.title, c.desc)).join('')}</div>
                    </div>`;
                }
                if (ch.length || sh.length || fr.length) {
                    html += `<div>
                        <div class="lp-ms-sec-head"><h3>▭ Chevrons, Formes de Diagramme &amp; Grands Cadres</h3><span>Éléments visuels épurés et cadres de regroupement (dont Grand Carré Blanc vierge)</span></div>
                        <div class="lp-ms-vcard-grid">
                            ${fr.map(x => vCardRealHtml('frame', x.id, x, x.title, x.desc)).join('')}
                            ${ch.map(x => vCardRealHtml('chevron', x.id, x, x.title, x.desc)).join('')}
                            ${sh.map(x => vCardRealHtml('shape', x.id, x, x.title, x.desc)).join('')}
                        </div>
                    </div>`;
                }
                if (br.length) {
                    html += `<div>
                        <div class="lp-ms-sec-head"><h3>🧱 Briques CRM Polyvalentes (${br.length})</h3><span>Fiches prêtes à l’emploi 100 % modulaires</span></div>
                        <div class="lp-ms-vcard-grid">${br.map(b => vCardRealHtml('brick', b.id, b, b.title, b.summary)).join('')}</div>
                    </div>`;
                }
            }

            /* 5. CATALOGUE MÉTIERS 346 CONSERVÉ À 100 % */
            if (activeSection === 'crm346' || showAllSearch) {
                const api = window.CRMBlocksCatalog;
                const cats = (api && Array.isArray(api.CATEGORIES)) ? api.CATEGORIES : [];
                const allBlocks = (api && Array.isArray(api.BLOCKS)) ? api.BLOCKS : [];
                const filtered = allBlocks.filter(b => {
                    if (!showAllSearch && selectedCrmCat !== 'all' && b.catId !== selectedCrmCat) return false;
                    return matchQ(q, b.title, b.sub, b.desc);
                });

                const pillsHtml = !showAllSearch ? (`<div class="lp-ms-ind-pills">` +
                    `<button type="button" class="lp-ms-ind-pill ${selectedCrmCat === 'all' ? 'is-active' : ''}" data-ind-cat="all">Tous (${allBlocks.length})</button>` +
                    cats.map(c => `<button type="button" class="lp-ms-ind-pill ${selectedCrmCat === c.id ? 'is-active' : ''}" data-ind-cat="${esc(c.id)}">${esc(CAT_ICONS[c.id] || '')} ${esc(c.label)}</button>`).join('') +
                    `</div>`) : '';

                const shown = filtered.slice(0, crmRenderLimit);
                const remaining = filtered.length - shown.length;

                if (filtered.length || !showAllSearch) {
                    html += `<div>
                        <div class="lp-ms-sec-head"><h3>📚 Catalogue Métiers (${filtered.length} modules spécialisés)</h3><span>Tous vos modules métiers conservés et affichés en aperçu complet</span></div>
                        ${pillsHtml}
                        <div class="lp-ms-vcard-grid" style="margin-top:10px;">
                            ${shown.map(b => {
                                const summary = b.desc || ARCHETYPE_FIELDS_SUMMARY[b.archetype] || b.sub || '';
                                return vCardRealHtml('crm346', b.type, b, b.title, summary);
                            }).join('')}
                        </div>
                        ${remaining > 0 ? `<div style="display:flex;justify-content:center;"><button type="button" class="lp-ms-load-more" data-fp-more="1">Afficher la suite (+${Math.min(60, remaining)} sur ${remaining} restants)</button></div>` : ''}
                    </div>`;
                }
            }

            stageEl.innerHTML = html || `<div style="padding:40px;text-align:center;color:#475569;font-weight:600;">Aucun bloc ne correspond à « ${esc(searchQuery)} ».</div>`;
            const suIn = stageEl.querySelector('[data-su-label]');
            if (suIn) {
                suIn.addEventListener('input', () => {
                    unitStartLabel = suIn.value;
                    const pvHost = stageEl.querySelector('.lp-ms-su-preview');
                    if (pvHost) {
                        const sample = PC ? PC.convertFieldToWidget(makeAtom('unit_modifiable', { label: unitStartLabel }), unitStartWidget) : makeAtom('unit_modifiable');
                        pvHost.querySelector('.lp-ms-rc-body').innerHTML = renderSingleFieldHtml({ id: 'pv_unit_live' }, sample, 0, null, true, false);
                    }
                });
            }
        }

        function setStudioOpen(open, section) {
            if (open && section === 'builder') {
                openBuilderForNewOrNode(null);
                dock.querySelectorAll('[data-dk="catalog"]').forEach(b => b.classList.toggle('is-active', true));
                return;
            }
            builderMode = false;
            fullPage.classList.remove('is-builder-mode');
            if (section) {
                activeSection = ['essential','adapted','intent','suite_strategy'].includes(section) ? 'basics' : section;
                searchQuery=searchIn.value='';
                stageEl.scrollTop=0;
                crmRenderLimit = 48;
                fullPage.querySelectorAll('[data-fp-sec]').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-fp-sec') === activeSection));
            }
            studioOpen = !!open;
            fullPage.classList.toggle('is-open', studioOpen);
            dock.querySelectorAll('[data-dk="catalog"]').forEach(b => b.classList.toggle('is-active', studioOpen));
            if (studioOpen) {
                refreshTargetSelect();
                renderFullPageStage();
            }
        }

        fullPage.addEventListener('click', e => {
            if (builderMode && builderShell.contains(e.target)) return;
            e.stopPropagation();
            if (e.target.closest('[data-fp-close]')) { setStudioOpen(false); return; }
            if (e.target.closest('[data-fp-open-builder]')) { openBuilderForNewOrNode(null); return; }
            const native=e.target.closest('[data-native]');
            if(native){
                setStudioOpen(false);
                hooks.configure(native.dataset.native);
                return;
            }
            const apply=e.target.closest('[data-load-model]');
            if(apply){
                const m=savedModels().find(m=>m.id===apply.dataset.loadModel);
                if(!m)return;
                draft={...createDefaultDraft(),...m,fields:modelFields(m.fields)};
                draft.activeRowId=draft.fields[0]?.rowId;
                openBuilderForNewOrNode(null);
                return;
            }
            const remove=e.target.closest('[data-remove-model]');
            if(remove){
                if(window.confirm('Supprimer ce modèle ? Les cartes déjà ajoutées resteront en place.')){
                    LP.Store.setPref('cardModels',savedModels().filter(m=>m.id!==remove.dataset.removeModel));
                    renderFullPageStage();
                }
                return;
            }
            if (e.target.closest('[data-fp-more]')) {
                crmRenderLimit += 60;
                const prevScroll = stageEl.scrollTop;
                renderFullPageStage();
                stageEl.scrollTop = prevScroll;
                return;
            }
            const suFmt = e.target.closest('[data-su-fmt]');
            if (suFmt) {
                unitStartWidget = suFmt.getAttribute('data-su-fmt');
                renderFullPageStage();
                return;
            }
            if (e.target.closest('[data-su-spawn]')) {
                setStudioOpen(false);
                spawnConfiguredSingleUnitField(unitStartLabel || 'Champ', unitStartWidget || 'text');
                return;
            }
            const secBtn = e.target.closest('[data-fp-sec]');
            if (secBtn) {
                activeSection = secBtn.getAttribute('data-fp-sec');
                searchQuery = '';
                searchIn.value = '';
                crmRenderLimit = 48;
                fullPage.querySelectorAll('[data-fp-sec]').forEach(b => b.classList.toggle('is-active', b.dataset.fpSec === activeSection));
                renderFullPageStage();
                stageEl.scrollTop = 0;
                return;
            }
            const indBtn = e.target.closest('[data-ind-cat]');
            if (indBtn) {
                selectedCrmCat = indBtn.getAttribute('data-ind-cat');
                crmRenderLimit = 48;
                renderFullPageStage();
                return;
            }
            const card = e.target.closest('[data-fp-spawn]');
            if (card) {
                const kind = card.getAttribute('data-fp-spawn');
                const id = card.getAttribute('data-id');
                setStudioOpen(false);
                spawnStudioSelection(kind, id);
            }
        });

        fullPage.addEventListener('keydown', e => {
            if (builderMode) return;
            if (e.key === 'Enter' || e.key === ' ') {
                const card = e.target.closest && e.target.closest('[data-fp-spawn]');
                if (card) {
                    e.preventDefault();
                    const kind = card.getAttribute('data-fp-spawn');
                    const id = card.getAttribute('data-id');
                    setStudioOpen(false);
                    spawnStudioSelection(kind, id);
                }
            }
        });

        searchIn.addEventListener('input', () => {
            searchQuery = searchIn.value;
            stageEl.scrollTop=0;
            crmRenderLimit = 48;
            renderFullPageStage();
        });

        /* ---------- B. POSE SANS CHEVAUCHEMENT & GRAND CARRÉ BLANC ---------- */
        function findFreeOrigin(project) {
            const hasNodes = project && project.graph && project.graph.nodes && project.graph.nodes.length > 0;
            const hasZones = project && project.graph && project.graph.zones && project.graph.zones.length > 0;
            if (!hasNodes && !hasZones) {
                const c = hooks.worldCenter();
                return { x: Math.round(c.x - 420), y: Math.round(c.y - 220) };
            }
            let maxX = -Infinity, minY = Infinity;
            (project.graph.nodes || []).forEach(n => {
                maxX = Math.max(maxX, (n.x || 0) + (n.w || 360));
                minY = Math.min(minY, (n.y || 0));
            });
            (project.graph.zones || []).forEach(z => {
                maxX = Math.max(maxX, (z.x || 0) + (z.w || 800));
                minY = Math.min(minY, (z.y || 0) + 84);
            });
            return { x: Math.round(maxX + 140), y: Math.round(isFinite(minY) ? minY : 80) };
        }

        function findCleanSpotForBlock(project, w, estH) {
            const c = hooks.worldCenter();
            const startX = Math.round(c.x - w / 2);
            const startY = Math.round(c.y - estH / 2);
            const nodes = (project && project.graph && Array.isArray(project.graph.nodes)) ? project.graph.nodes : [];
            if (!nodes.length) return { x: startX, y: startY };

            const overlaps = (tx, ty) => nodes.some(n => {
                const nw = n.w || 356;
                const nh = n.h || 280;
                return !(tx + w + 36 < n.x || tx > n.x + nw + 36 || ty + estH + 36 < n.y || ty > n.y + nh + 36);
            });

            if (!overlaps(startX, startY)) return { x: startX, y: startY };
            for (let step = 1; step <= 12; step++) {
                const candRight = { x: startX + step * (w + 56), y: startY };
                if (!overlaps(candRight.x, candRight.y)) return candRight;
                const candDown = { x: startX, y: startY + step * (estH + 56) };
                if (!overlaps(candDown.x, candDown.y)) return candDown;
            }
            return findFreeOrigin(project);
        }

        function spawnDiagramTemplate(pid, p, diagId) {
            const tpl = DIAGRAM_TEMPLATES.find(d => d.id === diagId);
            if (!tpl) return;
            if (p.graph.nodes.length === 1 && (!p.graph.edges || !p.graph.edges.length) && (!p.graph.zones || !p.graph.zones.length)) {
                const only = p.graph.nodes[0];
                if (only && only.type === 'objective' && only.title === 'Mon objectif principal') {
                    LP.Store.removeNode(pid, only.id, { record: false });
                }
            }
            const orig = findFreeOrigin(p);
            const built = spawnEnclosedWhiteBoardSpec(tpl, orig.x, orig.y);

            LP.History.record(pid, 'Intégration diagramme carré blanc : ' + tpl.title);
            if (Array.isArray(built.zones) && built.zones.length) {
                if (!Array.isArray(p.graph.zones)) p.graph.zones = [];
                built.zones.forEach(z => p.graph.zones.push(z));
            }
            const createdNodes = [];
            (built.nodes || []).forEach(np => {
                const created = LP.Store.addNode(pid, np, { record: false, source: 'miro-diagram' });
                createdNodes.push(created);
            });
            (built.edges || []).forEach(ed => {
                const a = createdNodes[ed.fromIdx], b = createdNodes[ed.toIdx];
                if (!a || !b) return;
                const res = LP.Store.addEdge(pid, {
                    from: a.id, fromPort: ed.fromPort || 'right',
                    to: b.id,   toPort: ed.toPort || 'left',
                    label: ed.label || ''
                }, { record: false, source: 'miro-diagram' });
                if (res && res.ok && res.edge && (ed.style || ed.dashed || ed.color || ed.dir)) {
                    LP.Store.updateEdge(pid, res.edge.id, {
                        style: ed.style || 'ortho',
                        dashed: !!ed.dashed,
                        color: ed.color || '',
                        dir: ed.dir || 'forward'
                    }, { record: false });
                }
            });
            LP.Store.touch(pid);
            canvasApi.refresh();
            setTimeout(() => canvasApi.fit({ padding: 54 }), 65);
            toast(`Diagramme « ${tpl.title} » posé dans son Grand Carré Blanc.`);
        }

        function appendFieldObjectToNode(pid, nodeId, fieldObj) {
            const p = LP.Store.get(pid);
            const node = p && LP.Graph.node(p, nodeId);
            if (!node) return;
            const d = Object.assign({}, node.data || {});
            const list = Array.isArray(d.modularFields) ? d.modularFields.slice() : [];
            list.push(fieldObj);
            d.modularFields = list;
            LP.Store.updateNode(pid, nodeId, { data: d }, { label: 'Ajout champ unitaire' });
            canvasApi.select([nodeId]);
            toast('Champ unitaire modifiable ajouté.');
        }

        function spawnConfiguredSingleUnitField(lbl, widget) {
            const pid = hooks.getProjectId();
            const p = hooks.getProject();
            if (!pid || !p) return;
            const base = makeAtom('unit_modifiable', { label: lbl || 'Champ' });
            const configured = (PC && PC.convertFieldToWidget) ? PC.convertFieldToWidget(base, widget || 'text') : base;
            if (targetNodeForAtom && LP.Graph.node(p, targetNodeForAtom)) {
                appendFieldObjectToNode(pid, targetNodeForAtom, configured);
                framePlacedNode(targetNodeForAtom);
                return;
            }
            const spot = findCleanSpotForBlock(p, 356, 175);
            const created = LP.Store.addNode(pid, {
                type: 'custom',
                title: lbl || 'Champ Unitaire',
                x: spot.x,
                y: spot.y,
                w: 356,
                data: { isModularBrick: true, brickIcon: '⚛️', badge: 'Unitaire', accentColor: '#0f766e', modularFields: [configured] }
            }, { source: 'miro-studio' });
            if (created) framePlacedNode(created.id);
        }

        function framePlacedNode(nodeId) {
            if (!nodeId || typeof canvasApi.focusNode !== 'function') return;
            const runFocus = () => canvasApi.focusNode(nodeId, { fitBlock: true, select: true, pulse: true, ms: 220 });
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(() => requestAnimationFrame(runFocus));
            } else {
                setTimeout(runFocus, 30);
            }
        }

        function spawnConnectorPresetCard(pid, p, cardSpec) {
            const ep = cardSpec.edgePreset || { label: 'Débloque', color: '#0284c7', style: 'ortho', dashed: false };
            const selIds = canvasApi.getSelection();
            if (selIds.length === 2) {
                const a = LP.Graph.node(p, selIds[0]), b = LP.Graph.node(p, selIds[1]);
                if (a && b) {
                    const res = LP.Store.addEdge(pid, { from: a.id, fromPort: 'right', to: b.id, toPort: 'left', label: ep.label }, { source: 'miro-conn' });
                    if (res && res.ok && res.edge) {
                        LP.Store.updateEdge(pid, res.edge.id, { style: ep.style, color: ep.color, dashed: !!ep.dashed }, { record: false });
                        canvasApi.refresh();
                        toast(`Connecteur « ${ep.label} » créé entre vos 2 blocs.`);
                        return;
                    }
                }
            }
            toast(selIds.length === 2 ? 'Liaison impossible. Vérifiez le sens et les liens déjà présents.' :
                'Sélectionnez deux cartes avant de choisir une flèche. Vous pouvez aussi relier leurs points directement.');
        }

        function spawnStudioSelection(kind, id) {
            const pid = hooks.getProjectId();
            const p = hooks.getProject();
            if (!pid || !p) return;

            if (kind === 'master' && PC && PC.CARD_BY_ID && PC.CARD_BY_ID[id]) {
                const spec = PC.CARD_BY_ID[id];
                if (spec.spawnKind) {
                    spawnStudioSelection(spec.spawnKind, spec.spawnId);
                    return;
                }
                if (spec.isConnectorPreset) {
                    spawnConnectorPresetCard(pid, p, spec);
                    return;
                }
                const tmp = PC.buildMasterCardPartial(id);
                if(spec.suiteId==='suite_strategy')tmp.data.referenceOnly=true;
                const spot = findCleanSpotForBlock(p, tmp.w || 356, 260);
                tmp.x = spot.x; tmp.y = spot.y;
                const created = LP.Store.addNode(pid, tmp, { source: 'miro-studio' });
                if (created) {
                    canvasApi.select([created.id]);
                    framePlacedNode(created.id);
                }
                return;
            }

            if (kind === 'diagram') {
                spawnDiagramTemplate(pid, p, id);
                return;
            }
            if (kind === 'atom') {
                spawnConfiguredSingleUnitField(unitStartLabel || 'Champ', unitStartWidget || 'text');
                return;
            }
            if (kind === 'frame') {
                const fp = FRAME_PRESETS.find(x => x.id === id) || FRAME_PRESETS[0];
                const c = hooks.worldCenter();
                LP.History.record(pid, 'Nouvelle zone');
                if (!Array.isArray(p.graph.zones)) p.graph.zones = [];
                p.graph.zones.push({
                    id: uid(fp.isWhiteBoard ? 'wb' : 'z'),
                    isWhiteBoard: !!fp.isWhiteBoard,
                    title: fp.label || fp.title,
                    x: Math.round(c.x - (fp.isWhiteBoard ? 460 : 340)),
                    y: Math.round(c.y - (fp.isWhiteBoard ? 280 : 220)),
                    w: fp.isWhiteBoard ? 920 : 680,
                    h: fp.isWhiteBoard ? 560 : 440,
                    tint: fp.tint, border: fp.border
                });
                LP.Store.touch(pid);
                canvasApi.refresh();
                return;
            }

            let partial = null;
            if (kind === 'pcols') {
                const tmp = buildProgressColumnsPartial(id);
                const spot = findCleanSpotForBlock(p, tmp.w || 580, 290);
                tmp.x = spot.x; tmp.y = spot.y;
                partial = tmp;
            } else if (kind === 'brick') {
                const tmp = buildBrickNodePartial(id);
                const spot = findCleanSpotForBlock(p, tmp.w || 356, 270);
                tmp.x = spot.x; tmp.y = spot.y;
                partial = tmp;
            } else if (kind === 'chevron') {
                const tmp = buildChevronNodePartial(id);
                const spot = findCleanSpotForBlock(p, tmp.w || 540, 210);
                tmp.x = spot.x; tmp.y = spot.y;
                partial = tmp;
            } else if (kind === 'shape') {
                const tmp = buildShapeNodePartial(id);
                const spot = findCleanSpotForBlock(p, tmp.w || 210, tmp.h || 120);
                tmp.x = spot.x; tmp.y = spot.y;
                partial = tmp;
            } else if (kind === 'crm346' && LP.CRM && LP.CRM.createCrmNodePartial) {
                const tmp = LP.CRM.createCrmNodePartial(id, { x: 0, y: 0 });
                const spot = findCleanSpotForBlock(p, tmp.w || 480, 380);
                tmp.x = spot.x; tmp.y = spot.y;
                partial = tmp;
            }

            if (partial) {
                const created = LP.Store.addNode(pid, partial, { source: 'miro-studio' });
                if (created) {
                    canvasApi.select([created.id]);
                    framePlacedNode(created.id);
                }
            }
        }

        /* ---------- C. INTERACTIONS EN DIRECT SUR LA MAP ---------- */
        function refreshDependentCardsIfNeeded(pid, nid) {
            const p = hooks.getProject();
            if (!p || !p.graph || !Array.isArray(p.graph.edges)) return;
            if (p.graph.edges.some(e => String(e.from) === String(nid))) {
                canvasApi.refresh();
            }
        }

        function mutateNode(nid, label, mutator, coalesceKey) {
            const pid = hooks.getProjectId();
            const p = hooks.getProject();
            const node = p && LP.Graph.node(p, nid);
            if (!node) return;
            const patch = mutator(node) || {};
            LP.Store.updateNode(pid, nid, patch, { label: label || 'Modification', coalesceKey: coalesceKey });
            refreshDependentCardsIfNeeded(pid, nid);
        }

        root.addEventListener('input', e => {
            if (fullPage.contains(e.target)) return;
            const t = e.target;
            const kind = t.getAttribute && t.getAttribute('data-ms-in');
            if (!kind) return;
            const nid = t.getAttribute('data-nid');
            const fid = t.getAttribute('data-fid');

            if (kind === 'node-title') {
                mutateNode(nid, 'Titre', () => ({ title: t.value }), 'mstitle');
                return;
            }
            if (kind === 'pcol-name' || kind === 'pcol-txt') {
                const ci = parseInt(t.getAttribute('data-ci'), 10);
                const ii = parseInt(t.getAttribute('data-ii'), 10);
                mutateNode(nid, 'Colonne progression', nd => {
                    const d = Object.assign({}, nd.data);
                    d.columns = (d.columns || []).map((col, cIdx) => {
                        if (cIdx !== ci) return col;
                        if (kind === 'pcol-name') return Object.assign({}, col, { name: t.value });
                        const items = (col.items || []).map((it, iIdx) => iIdx === ii ? Object.assign({}, it, { text: t.value }) : it);
                        return Object.assign({}, col, { items: items });
                    });
                    return { data: d };
                }, 'mspcol:' + ci + ':' + ii);
                return;
            }
            if (kind === 'shape-txt') {
                mutateNode(nid, 'Texte forme', nd => {
                    const d = Object.assign({}, nd.data, { shapeText: t.value });
                    if (nd.type === 'gate') d.question = t.value;
                    return { title: t.value.slice(0, 48) || nd.title, data: d };
                }, 'msshape');
                return;
            }
            if (kind === 'chev-ico' || kind === 'chev-title' || kind === 'chev-desc') {
                const si = parseInt(t.getAttribute('data-si'), 10);
                mutateNode(nid, 'Chevron', nd => {
                    const d = Object.assign({}, nd.data);
                    d.steps = (d.steps || []).map((s, idx) => idx === si
                        ? Object.assign({}, s, kind === 'chev-ico' ? { icon: t.value } : kind === 'chev-title' ? { title: t.value } : { desc: t.value })
                        : s);
                    return { data: d };
                }, 'mschev');
                return;
            }

            mutateNode(nid, 'Champ', nd => {
                const d = Object.assign({}, nd.data);
                d.modularFields = (d.modularFields || []).map(f => {
                    if (String(f.id) !== String(fid)) return f;
                    const copy = Object.assign({}, f);
                    if (kind === 'flabel') copy.label = t.value;
                    else if (kind === 'fval') copy.value = t.value;
                    else if (kind === 'fcount') copy.count = parseInt(t.value, 10) || 0;
                    else if (kind === 'fcost') copy.cost = t.value;
                    else if (kind === 'fincome') copy.income = t.value;
                    else if (kind === 'fexpense') copy.expense = t.value;
                    else if (kind === 'fsale') copy.sale = t.value;
                    else if (kind === 'fbuy') copy.buy = t.value;
                    else if (kind === 'ffees') copy.fees = t.value;
                    else if (kind === 'fcur') copy.current = t.value;
                    else if (kind === 'ftgt') copy.target = t.value;
                    else if (kind === 'favail') copy.available = t.value;
                    else if (kind === 'freq') copy.required = t.value;
                    else if (kind === 'famount') copy.amount = t.value;
                    else if (kind === 'fbase') copy.base = t.value;
                    else if (kind === 'frate') copy.rate = t.value;
                    else if (kind === 'ftext') copy.text = t.value;
                    else if (kind === 'fqty') copy.qty = parseInt(t.value, 10) || 0;
                    else if (kind === 'frisk') copy.score = parseInt(t.value, 10) || 1;
                    else if (kind === 'fexpr') copy.expr = t.value;
                    else if (kind === 'freason') copy.reason = t.value;
                    else if (kind === 'fcode') copy.code = t.value;
                    else if (kind === 'ftstart') copy.start = t.value;
                    else if (kind === 'ftend') copy.end = t.value;
                    else if (kind === 'fprog') copy.value = Number(t.value) || 0;
                    else if (kind === 'frel') copy.targetId = t.value;
                    else if (kind === 'chk-txt') {
                        const ci = parseInt(t.getAttribute('data-ci'), 10);
                        copy.items = (copy.items || []).map((it, i) => i === ci ? Object.assign({}, it, { text: t.value }) : it);
                    }
                    return copy;
                });
                return { data: d };
            }, 'msfld:' + fid + ':' + kind);
        });

        root.addEventListener('click', e => {
            if (fullPage.contains(e.target)) return;
            const btn = e.target.closest('[data-ms-click]');
            if (!btn) return;
            e.stopPropagation();
            const act = btn.getAttribute('data-ms-click');
            const nid = btn.getAttribute('data-nid');
            const fid = btn.getAttribute('data-fid');
            const pid = hooks.getProjectId();
            const p = hooks.getProject();
            const node = p && LP.Graph.node(p, nid);
            if (!node) return;

            if (act.startsWith('pcol-')) {
                const ci = parseInt(btn.getAttribute('data-ci'), 10);
                const ii = parseInt(btn.getAttribute('data-ii'), 10);
                mutateNode(nid, 'Colonnes de progression', nd => {
                    const d = Object.assign({}, nd.data);
                    const cols = (d.columns || []).map(c => Object.assign({}, c, { items: (c.items || []).slice() }));
                    if (act === 'pcol-add-col') {
                        cols.push({ id: uid('pc'), name: 'Étape ' + (cols.length + 1), color: CHEVRON_COLORS[cols.length % CHEVRON_COLORS.length], items: [{ id: uid('pi'), text: 'Nouvel élément', done: false }] });
                    } else if (act === 'pcol-del-col' && cols.length > 1) {
                        cols.splice(ci, 1);
                    } else if (act === 'pcol-add-item' && cols[ci]) {
                        cols[ci].items.push({ id: uid('pi'), text: '', done: false });
                    } else if (act === 'pcol-del-item' && cols[ci]) {
                        cols[ci].items.splice(ii, 1);
                    } else if (act === 'pcol-chk' && cols[ci] && cols[ci].items[ii]) {
                        cols[ci].items[ii] = Object.assign({}, cols[ci].items[ii], { done: !cols[ci].items[ii].done });
                    } else if (act === 'pcol-mv' && cols[ci] && cols[ci].items[ii]) {
                        const dir = parseInt(btn.getAttribute('data-dir'), 10) || 1;
                        const dest = ci + dir;
                        if (cols[dest]) {
                            const moved = Object.assign({}, cols[ci].items.splice(ii, 1)[0]);
                            if (dest === cols.length - 1) moved.done = true;
                            cols[dest].items.push(moved);
                        }
                    }
                    d.columns = cols;
                    return { w: Math.max(nd.w || 540, cols.length * 168), data: d };
                });
                return;
            }

            if (act === 'add-single-unit' || act === 'open-add-field') {
                appendFieldObjectToNode(pid, nid, makeAtom('unit_modifiable'));
                return;
            }
            if (act === 'edit-in-builder') {
                openBuilderForNewOrNode(node);
                return;
            }
            if (act === 'open-format-menu') {
                const cur = ((node.data && node.data.modularFields) || []).find(f => String(f.id) === String(fid));
                openFieldFormatMenu(btn, cur ? (cur.widget || cur.type) : 'text', nw => {
                    mutateNode(nid, 'Format du champ', nd => ({
                        data: Object.assign({}, nd.data, {
                            modularFields: (nd.data.modularFields || []).map(f => String(f.id) === String(fid) ? (PC && PC.convertFieldToWidget ? PC.convertFieldToWidget(f, nw) : Object.assign({}, f, { widget: nw })) : f)
                        })
                    }));
                });
                return;
            }
            if (act === 'del-field') {
                mutateNode(nid, 'Suppression champ', nd => ({ data: Object.assign({}, nd.data, { modularFields: (nd.data.modularFields || []).filter(f => String(f.id) !== String(fid)) }) }));
                return;
            }

            if (act === 'complete-unlock') {
                const willBeDone = node.status !== 'done';
                mutateNode(nid, willBeDone ? 'Carte validée' : 'Carte rouverte', nd => {
                    const d = Object.assign({}, nd.data);
                    d.modularFields = (d.modularFields || []).map(f => {
                        if (f.widget === 'lock_toggle' && willBeDone) return Object.assign({}, f, { locked: false });
                        if (f.widget === 'bool_check' && willBeDone) return Object.assign({}, f, { checked: true });
                        return f;
                    });
                    return { status: willBeDone ? 'done' : 'active', data: d };
                });
                canvasApi.refresh();
                return;
            }

            const updateSingleField = (label, mapFn) => {
                mutateNode(nid, label, nd => ({
                    data: Object.assign({}, nd.data, {
                        modularFields: (nd.data.modularFields || []).map(f => String(f.id) === String(fid) ? mapFn(Object.assign({}, f)) : f)
                    })
                }));
            };

            if (act === 'counter-step') {
                const dir = parseInt(btn.getAttribute('data-dir'), 10) || 1;
                updateSingleField('Compteur', f => (f.count = (parseInt(f.count !== undefined ? f.count : f.value, 10) || 0) + dir, f));
                return;
            }
            if (act === 'cycle-flow') {
                const flows = ['in', 'out', 'potential', 'reserve'];
                updateSingleField('Type de flux', f => (f.flow = flows[(flows.indexOf(f.flow || 'in') + 1) % flows.length], f));
                return;
            }
            if (act === 'inst-step') {
                const dir = parseInt(btn.getAttribute('data-dir'), 10) || 1;
                updateSingleField('Échéancier', f => {
                    const tot = Math.max(1, parseInt(f.totalCount, 10) || 1);
                    f.paidCount = Math.max(0, Math.min(tot, (parseInt(f.paidCount, 10) || 0) + dir));
                    return f;
                });
                return;
            }
            if (act === 'cycle-platform') {
                updateSingleField('Plateforme', f => (f.value = PLATFORMS_CYCLE[(PLATFORMS_CYCLE.indexOf(f.value) + 1) % PLATFORMS_CYCLE.length], f));
                return;
            }
            if (act === 'cycle-chan-role') {
                const roles = ['source', 'allowed', 'forbidden'];
                updateSingleField('Rôle canal', f => (f.role = roles[(roles.indexOf(f.role || 'allowed') + 1) % roles.length], f));
                return;
            }
            if (act === 'toggle-rule') {
                updateSingleField('Règle', f => (f.active = !(f.active !== false), f));
                return;
            }
            if (act === 'stock-step') {
                const dir = parseInt(btn.getAttribute('data-dir'), 10) || 1;
                updateSingleField('Stock', f => (f.qty = Math.max(0, (parseInt(f.qty, 10) || 0) + dir), f));
                return;
            }
            if (act === 'cycle-opt') {
                updateSingleField('Option', f => {
                    const opts = Array.isArray(f.options) && f.options.length ? f.options : ['Option 1', 'Option 2'];
                    f.value = opts[(opts.indexOf(f.value) + 1) % opts.length];
                    return f;
                });
                return;
            }
            if (act === 'set-stars') {
                updateSingleField('Note ★', f => (f.stars = parseInt(btn.getAttribute('data-stars'), 10) || 4, f));
                return;
            }
            if (act === 'toggle-cond') {
                updateSingleField('Condition SI', f => (f.passed = !(f.passed !== false), f));
                canvasApi.refresh();
                return;
            }
            if (act === 'toggle-lock') {
                updateSingleField('Cadenas', f => (f.locked = !f.locked, f));
                canvasApi.refresh();
                return;
            }
            if (act === 'set-prank') {
                updateSingleField('Rang priorité', f => (f.rank = btn.getAttribute('data-rank') || 'P1', f));
                return;
            }
            if (act === 'toggle-bool') {
                updateSingleField('Validation', f => (f.checked = !f.checked, f));
                canvasApi.refresh();
                return;
            }
            if (act === 'set-temp') {
                updateSingleField('Température lead', f => (f.temp = btn.getAttribute('data-temp') || 'Chaud', f));
                return;
            }
            if (act === 'cycle-carrier') {
                updateSingleField('Transporteur', f => (f.carrier = CARRIERS_CYCLE[(CARRIERS_CYCLE.indexOf(f.carrier) + 1) % CARRIERS_CYCLE.length], f));
                return;
            }
            if (act === 'set-light') {
                updateSingleField('Feu tricolore', f => (f.light = btn.getAttribute('data-light') || 'green', f));
                return;
            }
            if (act === 'toggle-procon') {
                updateSingleField('Pour / Contre', f => (f.side = f.side === 'con' ? 'pro' : 'con', f));
                return;
            }
            if (act === 'ie-step') {
                const key = btn.getAttribute('data-key') === 'effort' ? 'effort' : 'impact';
                updateSingleField('Impact / Effort', f => (f[key] = ((parseInt(f[key], 10) || 3) % 5) + 1, f));
                return;
            }
            if (act === 'habit-step') {
                const dir = parseInt(btn.getAttribute('data-dir'), 10) || 1;
                updateSingleField('Habitude', f => (f.count = Math.max(0, (parseInt(f.count, 10) || 0) + dir), f));
                return;
            }
            if (act === 'set-energy') {
                updateSingleField('Énergie', f => (f.level = btn.getAttribute('data-energy') || 'Moyenne', f));
                return;
            }
            if (act === 'cycle-status') {
                updateSingleField('Statut', f => {
                    const idx = (STATUS_PRESETS.findIndex(s => s.text === f.value) + 1) % STATUS_PRESETS.length;
                    f.value = STATUS_PRESETS[idx].text;
                    f.tone = STATUS_PRESETS[idx].tone;
                    return f;
                });
                return;
            }
            if (act === 'edit-status-txt' && LP.ui && LP.ui.prompt) {
                const cur = (node.data.modularFields || []).find(f => String(f.id) === String(fid));
                LP.ui.prompt('Intitulé personnalisé :', { title: 'Modifier le badge', value: cur ? cur.value : '', okLabel: 'Valider' }).then(v => {
                    if (!v) return;
                    updateSingleField('Statut', f => (f.value = v, f));
                });
                return;
            }
            if (act === 'cycle-prio') {
                updateSingleField('Priorité', f => {
                    const idx = (PRIO_PRESETS.findIndex(s => s.text === f.value) + 1) % PRIO_PRESETS.length;
                    f.value = PRIO_PRESETS[idx].text;
                    f.tone = PRIO_PRESETS[idx].tone;
                    return f;
                });
                return;
            }
            if (act === 'cycle-unit') {
                const units = ['€', '%', '€/m', '$', 'j', 'u'];
                updateSingleField('Unité', f => (f.unit = units[(units.indexOf(f.unit || '€') + 1) % units.length], f));
                return;
            }
            if (act === 'toggle-margin') {
                updateSingleField('Marge', f => (f.showMargin = !f.showMargin, f));
                return;
            }
            if (act === 'add-tag' && LP.ui && LP.ui.prompt) {
                LP.ui.prompt('Nouveau tag :', { title: 'Ajouter un tag', value: '', okLabel: 'Ajouter' }).then(v => {
                    if (!v) return;
                    updateSingleField('Tag', f => (f.items = (f.items || []).concat([v.trim()]), f));
                });
                return;
            }
            if (act === 'del-tag') {
                const ti = parseInt(btn.getAttribute('data-ti'), 10);
                updateSingleField('Retrait tag', f => (f.items = (f.items || []).filter((_, i) => i !== ti), f));
                return;
            }
            if (act === 'chk-toggle' || act === 'chk-del' || act === 'chk-add') {
                const ci = parseInt(btn.getAttribute('data-ci'), 10);
                updateSingleField('Checklist', f => {
                    let items = (f.items || []).slice();
                    if (act === 'chk-add') items.push({ id: uid('ck'), text: 'Nouvelle étape', done: false });
                    else if (act === 'chk-del') items = items.filter((_, i) => i !== ci);
                    else if (items[ci]) items[ci] = Object.assign({}, items[ci], { done: !items[ci].done });
                    f.items = items;
                    return f;
                });
                return;
            }
            if (act === 'pick-file') {
                const inp = document.createElement('input');
                inp.type = 'file';
                inp.accept = 'image/*,.pdf,.doc,.docx,.xls,.xlsx';
                inp.onchange = () => {
                    const file = inp.files && inp.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                        updateSingleField('Fichier', f => {
                            f.fileName = file.name;
                            f.dataUrl = file.type.startsWith('image/') ? String(reader.result || '') : '';
                            return f;
                        });
                    };
                    reader.readAsDataURL(file);
                };
                inp.click();
                return;
            }
            if (act === 'goto-rel') {
                const targetId = btn.getAttribute('data-target');
                if (targetId) canvasApi.focusNode(targetId);
                return;
            }
            if (act === 'fire-ntfy') {
                const fld = (node.data.modularFields || []).find(f => String(f.id) === String(fid));
                triggerNtfyForNode(p, node, fld);
                return;
            }
            if (act === 'chev-add' || act === 'chev-del' || act === 'chev-color') {
                const si = parseInt(btn.getAttribute('data-si'), 10);
                mutateNode(nid, 'Chevron', nd => {
                    const d = Object.assign({}, nd.data);
                    let steps = (d.steps || []).slice();
                    if (act === 'chev-add') steps.push({ id: uid('cs'), icon: String(steps.length + 1), title: 'Étape ' + (steps.length + 1), desc: 'Description', color: CHEVRON_COLORS[steps.length % CHEVRON_COLORS.length] });
                    else if (act === 'chev-del' && steps.length > 1) steps = steps.filter((_, i) => i !== si);
                    else if (act === 'chev-color' && steps[si]) steps[si] = Object.assign({}, steps[si], { color: CHEVRON_COLORS[(CHEVRON_COLORS.indexOf(steps[si].color) + 1) % CHEVRON_COLORS.length] });
                    d.steps = steps;
                    return { w: Math.max(440, steps.length * 155 + 60), data: d };
                });
                return;
            }
            if (act === 'shape-col') {
                mutateNode(nid, 'Couleur', nd => ({ data: Object.assign({}, nd.data, { shapeBg: btn.getAttribute('data-bg'), shapeBorder: btn.getAttribute('data-bd') }) }));
            }
        });

        /* Drag & Drop vertical des champs dans un bloc */
        root.addEventListener('dragstart', e => {
            const grip = e.target.closest('[data-ms-fgrip]');
            if (!grip) return;
            const row = grip.closest('[data-ms-frow]');
            if (!row) return;
            e.stopPropagation();
            draggingFieldCtx = { nid: row.getAttribute('data-nid'), fromIdx: parseInt(row.getAttribute('data-fidx'), 10) };
            if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', 'reorder'); } catch (_) {} }
        });
        root.addEventListener('dragover', e => {
            if (!draggingFieldCtx) return;
            const row = e.target.closest('[data-ms-frow]');
            if (!row || row.getAttribute('data-nid') !== draggingFieldCtx.nid) return;
            e.preventDefault();
            root.querySelectorAll('.lp-ms-frow.is-drag-over').forEach(r => r.classList.remove('is-drag-over'));
            row.classList.add('is-drag-over');
        });
        root.addEventListener('drop', e => {
            if (!draggingFieldCtx) return;
            const row = e.target.closest('[data-ms-frow]');
            const ctx = draggingFieldCtx;
            draggingFieldCtx = null;
            root.querySelectorAll('.lp-ms-frow.is-drag-over').forEach(r => r.classList.remove('is-drag-over'));
            if (!row || row.getAttribute('data-nid') !== ctx.nid) return;
            e.preventDefault();
            e.stopPropagation();
            const toIdx = parseInt(row.getAttribute('data-fidx'), 10);
            if (isNaN(toIdx) || toIdx === ctx.fromIdx) return;
            mutateNode(ctx.nid, 'Ordre des champs', nd => {
                const d = Object.assign({}, nd.data);
                const arr = (d.modularFields || []).slice();
                const moved = arr.splice(ctx.fromIdx, 1)[0];
                if (moved) arr.splice(toIdx, 0, moved);
                d.modularFields = arr;
                return { data: d };
            });
        });
        root.addEventListener('dragend', () => {
            draggingFieldCtx = null;
            root.querySelectorAll('.lp-ms-frow.is-drag-over').forEach(r => r.classList.remove('is-drag-over'));
        });

        /* ---------- D. DOCK D'OUTILS CARRÉ EN BAS ---------- */
        const dock = document.createElement('div');
        dock.className = 'lp-ms-dock lp-cv-ui';
        dock.setAttribute('role', 'toolbar');
        dock.innerHTML = `
            <button type="button" class="lp-ms-dk-btn is-active" data-dk="select" title="Sélection (V)">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M4 4l7 17 2.5-7.5L21 11z"/></svg>
            </button>
            <button type="button" class="lp-ms-dk-btn" data-dk="pan" title="Main / Déplacement (H)">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>
            </button>
            <span class="lp-ms-dk-sep"></span>
            <button type="button" class="lp-ms-dk-btn is-cta" data-dk="catalog" title="Ouvrir le Studio Stratégique (+)">
                <span>＋</span><span class="lp-ms-dk-lbl">Cartes</span>
            </button>
            <button type="button" class="lp-ms-dk-btn" data-dk="builder" title="Créer une carte sur-mesure">
                <span>✨</span><span class="lp-ms-dk-lbl">Créer une carte</span>
            </button>
            <button type="button" class="lp-ms-dk-btn" data-dk="diagrams" title="Diagrammes entourés d’un Grand Carré Blanc">
                <span>⬜</span><span class="lp-ms-dk-lbl">Diagrammes</span>
            </button>
            <button type="button" class="lp-ms-dk-btn" data-dk="add-cols" title="Insérer des Colonnes de Progression">
                <span>📊</span><span class="lp-ms-dk-lbl">Colonnes</span>
            </button>
            <button type="button" class="lp-ms-dk-btn" data-dk="add-sticky" title="Insérer un Post-it">
                <span>🟨</span><span class="lp-ms-dk-lbl">Post-it</span>
            </button>
            <span class="lp-ms-dk-sep"></span>
            <button type="button" class="lp-ms-dk-btn" data-dk="zoom-out" title="Zoom −">−</button>
            <button type="button" class="lp-ms-dk-btn" data-dk="zoom-reset" id="lpMsDockZoom" title="100 %">100%</button>
            <button type="button" class="lp-ms-dk-btn" data-dk="zoom-in" title="Zoom +">+</button>
            <button type="button" class="lp-ms-dk-btn" data-dk="fit" title="Recentrer la vue (0)">⊡</button>
            <span class="lp-ms-dk-sep"></span>
            <button type="button" class="lp-ms-dk-btn" data-dk="undo" title="Annuler (Ctrl+Z)">↶</button>
            <button type="button" class="lp-ms-dk-btn" data-dk="redo" title="Rétablir (Ctrl+Y)">↷</button>
        `;
        root.appendChild(dock);

        const dockZoomEl = dock.querySelector('#lpMsDockZoom');
        function syncDockState() {
            const m = hooks.getMode();
            dock.querySelector('[data-dk="select"]').classList.toggle('is-active', m === 'select');
            dock.querySelector('[data-dk="pan"]').classList.toggle('is-active', m === 'pan');
            root.classList.toggle('is-pan-mode', m === 'pan');
            if (dockZoomEl) dockZoomEl.textContent = Math.round(canvasApi.getZoom() * 100) + '%';
        }

        dock.addEventListener('click', e => {
            e.stopPropagation();
            const b = e.target.closest('[data-dk]');
            if (!b) return;
            const act = b.getAttribute('data-dk');
            if (act === 'select') { canvasApi.setMode('select'); syncDockState(); }
            else if (act === 'pan') { canvasApi.setMode('pan'); syncDockState(); }
            else if (act === 'catalog') setStudioOpen(!studioOpen, 'suite_strategy');
            else if (act === 'builder') openBuilderForNewOrNode(null);
            else if (act === 'diagrams') setStudioOpen(true, 'diagrams');
            else if (act === 'add-cols') spawnStudioSelection('pcols', 'pcol_kanban3');
            else if (act === 'add-sticky') spawnStudioSelection('shape', 'shape_sticky');
            else if (act === 'zoom-out') { canvasApi.zoomOut(); setTimeout(syncDockState, 40); }
            else if (act === 'zoom-in') { canvasApi.zoomIn(); setTimeout(syncDockState, 40); }
            else if (act === 'zoom-reset') { canvasApi.zoomTo(1); setTimeout(syncDockState, 40); }
            else if (act === 'fit') { canvasApi.fit(); setTimeout(syncDockState, 240); }
            else if (act === 'undo') canvasApi.undo();
            else if (act === 'redo') canvasApi.redo();
        });

        root.addEventListener('keydown', e => {
            if (U.isTyping(e)) return;
            if (e.key === 'v' || e.key === 'V') { canvasApi.setMode('select'); syncDockState(); }
            else if (e.key === 'h' || e.key === 'H') { canvasApi.setMode('pan'); syncDockState(); }
            else if (e.key === 'Escape' && studioOpen) {
                if (builderMode) exitBuilderToCatalog();
                else setStudioOpen(false);
            }
        });

        /* ---------- E. MENU FLOTTANT SUR LES FLÈCHES ---------- */
        const edgeBar = document.createElement('div');
        edgeBar.className = 'lp-ms-edge-bar lp-cv-ui';
        document.body.appendChild(edgeBar);

        const SEM_LIST = (PC && PC.SEMANTIC_CONNECTORS) ? PC.SEMANTIC_CONNECTORS : [];

        function syncEdgeToolbar() {
            const eid = hooks.getSelectedEdgeId();
            const pid = hooks.getProjectId();
            const p = hooks.getProject();
            const edge = (eid && p && LP.Graph.edge(p, eid)) ? LP.Graph.edge(p, eid) : null;
            if (!edge || studioOpen || !root.isConnected || root.offsetParent === null) {
                edgeBar.classList.remove('is-visible');
                return;
            }
            const curStyle = edge.style || 'curve';
            const isDashed = !!edge.dashed;
            const curColor = edge.color || '#64748b';
            const curDir = edge.dir || 'forward';

            edgeBar.innerHTML = `
                <div class="lp-ms-eb-grp">
                    ${SEM_LIST.map(sc => `<button type="button" class="lp-ms-eb-btn ${edge.label === sc.label ? 'is-active' : ''}" data-eb-sem="${esc(sc.id)}" title="Connecteur logique : ${esc(sc.label)}">${esc(sc.label)}</button>`).join('')}
                </div>
                <div class="lp-ms-eb-grp">
                    <button type="button" class="lp-ms-eb-btn ${curStyle === 'curve' ? 'is-active' : ''}" data-eb-style="curve">Courbe</button>
                    <button type="button" class="lp-ms-eb-btn ${curStyle === 'ortho' ? 'is-active' : ''}" data-eb-style="ortho">Coudée</button>
                    <button type="button" class="lp-ms-eb-btn ${curStyle === 'straight' ? 'is-active' : ''}" data-eb-style="straight">Droite</button>
                    <button type="button" class="lp-ms-eb-btn ${isDashed ? 'is-active' : ''}" data-eb-dash="1">Pointillée</button>
                </div>
                <div class="lp-ms-eb-grp">
                    <button type="button" class="lp-ms-eb-btn ${curDir === 'forward' ? 'is-active' : ''}" data-eb-dir="forward">→</button>
                    <button type="button" class="lp-ms-eb-btn ${curDir === 'both' ? 'is-active' : ''}" data-eb-dir="both">↔</button>
                </div>
                <div class="lp-ms-eb-grp">
                    ${EDGE_COLORS.map(c => `<button type="button" class="lp-ms-eb-col ${curColor.toLowerCase() === c.toLowerCase() ? 'is-active' : ''}" style="background:${c};" data-eb-col="${c}"></button>`).join('')}
                </div>
                <input type="text" class="lp-ms-eb-input" value="${esc(edge.label || '')}" placeholder="Label flèche…">
                <button type="button" class="lp-ms-eb-btn is-danger" data-eb-del="1" title="Supprimer">🗑</button>
            `;

            const midScreen = hooks.getEdgeScreenMidpoint(eid);
            edgeBar.classList.add('is-visible');
            const bw = edgeBar.offsetWidth || 620, bh = edgeBar.offsetHeight || 40;
            edgeBar.style.left = Math.round(Math.max(12, Math.min(window.innerWidth - bw - 12, (midScreen ? midScreen.x : window.innerWidth / 2) - bw / 2))) + 'px';
            edgeBar.style.top = Math.round(Math.max(58, Math.min(window.innerHeight - bh - 76, (midScreen ? midScreen.y : 160) - bh - 18))) + 'px';

            const lblIn = edgeBar.querySelector('.lp-ms-eb-input');
            if (lblIn) lblIn.addEventListener('input', () => {
                LP.Store.updateEdge(pid, eid, { label: lblIn.value }, { source: 'edge-bar' });
                canvasApi.refresh();
            });
        }

        edgeBar.addEventListener('click', e => {
            e.stopPropagation();
            const eid = hooks.getSelectedEdgeId();
            const pid = hooks.getProjectId();
            const p = hooks.getProject();
            const edge = (eid && p) ? LP.Graph.edge(p, eid) : null;
            if (!edge) return;
            const semBtn = e.target.closest('[data-eb-sem]');
            if (semBtn) {
                const sc = SEM_LIST.find(x => x.id === semBtn.getAttribute('data-eb-sem'));
                if (sc) {
                    LP.Store.updateEdge(pid, eid, { label: sc.label, color: sc.color, style: sc.style, dashed: !!sc.dashed });
                    canvasApi.refresh();
                    syncEdgeToolbar();
                }
                return;
            }
            const stBtn = e.target.closest('[data-eb-style]');
            if (stBtn) { LP.Store.updateEdge(pid, eid, { style: stBtn.getAttribute('data-eb-style') }); syncEdgeToolbar(); return; }
            if (e.target.closest('[data-eb-dash]')) { LP.Store.updateEdge(pid, eid, { dashed: !edge.dashed }); syncEdgeToolbar(); return; }
            const dirBtn = e.target.closest('[data-eb-dir]');
            if (dirBtn) { LP.Store.updateEdge(pid, eid, { dir: dirBtn.getAttribute('data-eb-dir') }); syncEdgeToolbar(); return; }
            const colBtn = e.target.closest('[data-eb-col]');
            if (colBtn) { LP.Store.updateEdge(pid, eid, { color: colBtn.getAttribute('data-eb-col') }); syncEdgeToolbar(); return; }
            if (e.target.closest('[data-eb-del]')) { canvasApi.deleteSelection(); edgeBar.classList.remove('is-visible'); }
        });

        hooks.onUiSync(() => { syncDockState(); syncEdgeToolbar(); });
        hooks.onDestroy(() => { if (edgeBar.parentNode) edgeBar.parentNode.removeChild(edgeBar); });

        return {
            openDrawer: (sec) => setStudioOpen(true, sec || 'suite_strategy'),
            toggleDrawer: (sec) => setStudioOpen(!studioOpen, sec || 'suite_strategy'),
            closeDrawer: () => setStudioOpen(false)
        };
    }

    LP.MiroStudio = {
        ATOM_TYPES,
        SINGLE_UNIT,
        FIELD_FORMATS,
        BASE_BRICKS,
        PROGRESS_COLUMN_PRESETS,
        CHEVRON_PRESETS,
        DIAGRAM_SHAPES,
        FRAME_PRESETS,
        DIAGRAM_TEMPLATES,
        makeAtom,
        groupFieldsByRow,
        buildBrickNodePartial,
        buildProgressColumnsPartial,
        buildChevronNodePartial,
        buildShapeNodePartial,
        renderProgressColumnsNodeHtml,
        renderModularBrickNodeHtml,
        renderModularFieldsTrayHtml,
        renderChevronNodeHtml,
        renderShapeNodeHtml,
        renderEncasedBlockPreviewHtml,
        enhanceCanvas
    };
})();
