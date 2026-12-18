/* ==========================================================================
   CRM STUDIO ENTERPRISE · CATALOGUE EXHAUSTIF DE 346 BLOCS MÉTIERS & MAPS 2D
   16 Verticales SaaS · 20 Moteurs UI Interactifs · 8 Maps Stratégiques 2D
   ========================================================================== */
(function (global) {
    'use strict';

    const CATEGORIES = [
        { id: 'c01', num: '01', label: 'Contacts, Comptes & B2B', color: '#2563EB' },
        { id: 'c02', num: '02', label: 'Pipeline, Prospection & Closing', color: '#1D4ED8' },
        { id: 'c03', num: '03', label: 'Devis, Facturation & RevOps', color: '#059669' },
        { id: 'c04', num: '04', label: 'Marketing, Growth & Acquisition', color: '#7C3AED' },
        { id: 'c05', num: '05', label: 'Support, Helpdesk & Success', color: '#0D9488' },
        { id: 'c06', num: '06', label: 'Automatisation, API & IA', color: '#4F46E5' },
        { id: 'c07', num: '07', label: 'Automobile, Flottes & Atelier', color: '#0284C7' },
        { id: 'c08', num: '08', label: 'Immobilier, Agence & Locatif', color: '#16A34A' },
        { id: 'c09', num: '09', label: 'BTP, Artisans & Chantiers', color: '#D97706' },
        { id: 'c10', num: '10', label: 'E-commerce, Retail & Fidélité', color: '#EA580C' },
        { id: 'c11', num: '11', label: 'Santé, Bien-être & Cabinets', color: '#0891B2' },
        { id: 'c12', num: '12', label: 'Finance, Conseil & Juridique', color: '#334155' },
        { id: 'c13', num: '13', label: 'RH, Recrutement (ATS) & Formation', color: '#9333EA' },
        { id: 'c14', num: '14', label: 'Hôtellerie, Event & Associations', color: '#DB2777' },
        { id: 'c15', num: '15', label: 'Logistique, Industrie & Supply', color: '#475569' },
        { id: 'c16', num: '16', label: 'Pilotage Direction & Notion Map', color: '#1E40AF' }
    ];

    const ARCHETYPE_SIZES = {
        contact360: { w: 450, h: 320 },
        table: { w: 620, h: 330 },
        kanban: { w: 720, h: 360 },
        kpi_suite: { w: 380, h: 220 },
        calculator: { w: 460, h: 330 },
        quote_ledger: { w: 580, h: 350 },
        funnel_chart: { w: 480, h: 300 },
        timeline: { w: 440, h: 320 },
        checklist_playbook: { w: 430, h: 310 },
        workflow_rules: { w: 520, h: 320 },
        scoring_radar: { w: 420, h: 310 },
        inbox_thread: { w: 500, h: 330 },
        calendar_slots: { w: 520, h: 320 },
        matrix_grid: { w: 520, h: 350 },
        vault_docs: { w: 460, h: 310 },
        voip_script: { w: 440, h: 320 },
        copilot_ai: { w: 460, h: 320 },
        okr_quotas: { w: 460, h: 300 },
        notion_doc: { w: 460, h: 310 },
        comparison_bench: { w: 580, h: 320 }
    };

    /* Pools sectoriels réalistes pour générer des données métiers fidèles à chaque bloc */
    const VERTICAL_CONTEXT = {
        c01: {
            orgs: ['Groupe Helia Tech', 'Nexa Industrie SAS', 'Maison Orfèvre', 'Altair Cloud France', 'Vega Systèmes'],
            people: ['Alexandre Vasseur', 'Claire Moreau', 'Julien Garnier', 'Sophie Renard', 'Marc Delmas'],
            roles: ['Directeur Général', 'Directrice Achats', 'VP Opérations', 'DSI / CTO', 'Dir. Financier'],
            cols: ['Contact / Entité', 'Entreprise', 'Statut', 'Valeur / Potentiel', 'Dernière action'],
            stages: ['À qualifier', 'Décideur identifié', 'Compte Actif', 'Compte VIP'],
            badges: ['VIP', 'Actif', 'Vérifié', 'Prioritaire'],
            unit: '€', baseVal: 38000
        },
        c02: {
            orgs: ['Deal Enterprise Helia', 'Déploiement Multi-Sites', 'Licence Annuelle Altair', 'Extension Filiale Nord', 'Contrat Cadre Vega'],
            people: ['A. Vasseur', 'C. Moreau', 'T. Bernard', 'S. Renard', 'L. Chevalier'],
            roles: ['Account Executive', 'Sales Senior', 'SDR Outbound', 'Head of Sales', 'Key Account Mgr'],
            cols: ['Opportunité', 'Compte', 'Étape', 'Montant Pondéré', 'Closing prévu'],
            stages: ['Prospection', 'Qualification', 'Proposition', 'Closing / Gagné'],
            badges: ['Chaud', 'En négo', 'Commit', 'Gagné'],
            unit: '€', baseVal: 54000
        },
        c03: {
            orgs: ['DEV-2026-084 · Helia', 'FAC-2026-319 · Altair', 'ABO-SaaS-Enterprise', 'CMD-8841 · Nexa', 'CTR-Cadre-2027'],
            people: ['Compta Helia', 'DAF Altair', 'Achats Nexa', 'Direction Orfèvre', 'Facturation Vega'],
            roles: ['Pack Enterprise Annuel', 'Intégration & Setup', 'Support SLA 24/7', 'Licences Utilisateurs', 'Audit & Formation'],
            cols: ['Référence', 'Client', 'Statut', 'Montant HT', 'Échéance'],
            stages: ['Brouillon', 'Envoyé', 'Signé', 'Encaissé'],
            badges: ['Payé', 'Signé', 'À échoir', 'Relancé'],
            unit: '€', baseVal: 18500
        },
        c04: {
            orgs: ['Campagne ABM Décideurs', 'Webinaire Q4 RevOps', 'Livre Blanc Automatisation', 'LinkedIn Ads B2B', 'Séquence Nurturing VIP'],
            people: ['Lead Web #418', 'Inscrit Salon Paris', 'Téléchargement Guide', 'Demande Démo Site', 'Réponse Campagne'],
            roles: ['LinkedIn Ads', 'SEO / Organique', 'Email Outbound', 'Webinaire Live', 'Partenaires'],
            cols: ['Campagne / Source', 'Canal', 'Statut', 'Conversions / ROI', 'Coût / CPL'],
            stages: ['Idéation', 'Production', 'Diffusion Active', 'Optimisé'],
            badges: ['ROI +340%', 'Actif', 'A/B Test', 'Top Canal'],
            unit: '€', baseVal: 6400
        },
        c05: {
            orgs: ['TCK-4920 · Accès SSO', 'TCK-4921 · Export API', 'TCK-4925 · Facturation', 'TCK-4928 · Onboarding', 'TCK-4931 · SLA VIP'],
            people: ['Support N2 · Lucas', 'CSM · Amélie', 'Tech Lead · Karim', 'Support N1 · Chloé', 'QA · Nicolas'],
            roles: ['Urgence Critique P1', 'Haute Priorité P2', 'Demande Standard P3', 'Accompagnement CSM', 'Escalade Produit'],
            cols: ['Ticket / Dossier', 'Client', 'Priorité', 'SLA Restant', 'Assigné'],
            stages: ['Nouveau', 'En diagnostic', 'Attente client', 'Résolu'],
            badges: ['SLA OK', 'Urgent P1', 'Résolu', 'CSAT 98%'],
            unit: 'min', baseVal: 94
        },
        c06: {
            orgs: ['Sync CRM ↔ Facturation', 'Enrichissement SIREN Auto', 'Scoring IA Temps Réel', 'Webhook Signature Contrat', 'Alerte Slack Deal > 25k€'],
            people: ['Trigger Lead Créé', 'Trigger Devis Signé', 'Trigger Inactivité 14j', 'Trigger Ticket P1', 'Webhook Stripe'],
            roles: ['Si Score > 75', 'Si Montant > 15 000 €', 'Si Secteur = B2B', 'Si Statut = VIP', 'Si Retard > 7j'],
            cols: ['Flux / Connecteur', 'Événement', 'État', 'Exécutions / 30j', 'Latence'],
            stages: ['Brouillon', 'Sandbox', 'Actif Prod', 'Monitoré'],
            badges: ['Actif', '99.9% OK', 'IA Auto', 'Webhook'],
            unit: 'ms', baseVal: 1420
        },
        c07: {
            orgs: ['Peugeot 3008 Hybride GT', 'BMW Série 3 Touring 320d', 'Renault Austral E-Tech', 'Audi Q5 Sportback Quattro', 'Mercedes GLC 300e AMG'],
            people: ['M. Laurent Dupuis', 'Mme Élodie Garnier', 'Flotte Transports Sud', 'Cabinet Médical Pasteur', 'SAS BâtiPro'],
            roles: ['VN Stock Concession', 'VO Certifié Garantie', 'LOA 48 mois', 'LLD Flotte B2B', 'Atelier & Révision'],
            cols: ['Véhicule / Dossier', 'Immat / VIN', 'Statut', 'Prix / Loyer', 'Kilométrage'],
            stages: ['Arrivage / Expertise', 'Préparation Atelier', 'En Parc / Essai', 'Vendu / Livré'],
            badges: ['Disponible', 'Réservé', 'LOA OK', 'Atelier'],
            unit: '€', baseVal: 36900
        },
        c08: {
            orgs: ['T4 Haussmannien · 98 m²', 'Villa Contemporaine · 165 m²', 'Loft Terrasse · 76 m²', 'Bureaux Prime · 240 m²', 'T2 Investissement · 44 m²'],
            people: ['Famille Marchand', 'SCI Patrimoine Plus', 'M. Antoine Lemaire', 'Mme Nadia Benali', 'Investisseur Foncière'],
            roles: ['Mandat Exclusif #218', 'Gestion Locative GLI', 'Compromis Notaire', 'DPE Classe B', 'VEFA Lot B14'],
            cols: ['Bien / Lot', 'Secteur', 'Mandat / Statut', 'Prix / Loyer', 'DPE / Surface'],
            stages: ['Estimation', 'Mandat Actif', 'Offre Reçue', 'Sous Compromis'],
            badges: ['Exclusif', 'Match 94%', 'Visite OK', 'Loyer Payé'],
            unit: '€', baseVal: 425000
        },
        c09: {
            orgs: ['Chantier Résidence Bosquet', 'Rénovation Thermique Écoles', 'Extension Entrepôt Nord', 'Lot Électricité Tertiaire', 'Aménagement Bureaux Lyon'],
            people: ['Conducteur · R. Faure', 'Chef Équipe · D. Masson', 'Archi · Studio K', 'Sous-traitant ÉlecPro', 'Bureau Contrôle Veritas'],
            roles: ['Gros Œuvre & Maçonnerie', 'CVC & Pompe à Chaleur', 'Menuiserie Aluminium', 'Électricité CFO/CFA', 'Second Œuvre & Finitions'],
            cols: ['Chantier / Lot', 'Client / Maître Ouvr.', 'Avancement', 'Montant HT', 'Marge Nette'],
            stages: ['Étude & Chiffrage', 'Préparation', 'En Travaux', 'Réception / Levée'],
            badges: ['65% Avancé', 'Conforme', 'Situation #3', 'Décennale OK'],
            unit: '€', baseVal: 86000
        },
        c10: {
            orgs: ['CMD #90842 · Panier VIP', 'CMD #90845 · Express', 'SKU-402 · Pack Signature', 'SKU-118 · Édition Limitée', 'Boutique Flagship Paris'],
            people: ['Camille Roche (Gold)', 'Lucas Mercier (VIP)', 'Emma Petit (Fidèle)', 'Hugo Blanc (Nouveau)', 'Léa Fontaine (Ambassadrice)'],
            roles: ['Shopify Plus', 'Point de Vente POS', 'Marketplace Amazon', 'Click & Collect', 'Abonnement Box'],
            cols: ['Commande / SKU', 'Client / Canal', 'Statut', 'Panier / CA', 'Fidélité / Stock'],
            stages: ['Payée', 'En préparation', 'Expédiée', 'Livrée'],
            badges: ['VIP RFM', 'Expédié', 'En Stock', 'Relancé'],
            unit: '€', baseVal: 185
        },
        c11: {
            orgs: ['Protocole Suivi Complet', 'Bilan Initial #304', 'Cure Bien-être 10 Séances', 'Consultation Spécialisée', 'Suivi Post-Intervention'],
            people: ['Mme Claire Valette', 'M. Julien Courtois', 'Mme Sarah Perrin', 'M. Olivier Guérin', 'Mme Diane Tessier'],
            roles: ['Salle 1 · Praticien Senior', 'Salle 2 · Soin Expert', 'Téléconsultation', 'Bilan & Diagnostic', 'Rappel SMS J-1'],
            cols: ['Patient / Client', 'Prestation', 'Statut', 'Tarif / Forfait', 'Prochain RDV'],
            stages: ['Pré-admission', 'Bilan réalisé', 'Protocole actif', 'Suivi terminé'],
            badges: ['Confirmé', 'Consentement OK', 'Forfait Actif', 'SMS Envoyé'],
            unit: '€', baseVal: 95
        },
        c12: {
            orgs: ['Dossier Audit M&A Helia', 'Mandat Gestion Privée #82', 'Contrat Assurance RC Pro', 'Financement LBO 1,8 M€', 'Secrétariat Juridique SAS'],
            people: ['Me Hélène Arnaud', 'Associé · P. Gauthier', 'Courtier · V. Lemoine', 'Analyste · M. Roy', 'Conformité · C. Noël'],
            roles: ['Lettre de Mission Signée', 'KYC / LCB-FT Validé', 'Audit Financier', 'Courtage Crédit Pro', 'Fiscalité & Bilan'],
            cols: ['Dossier / Mandat', 'Client', 'Conformité', 'Honoraires / En-cours', 'Échéance'],
            stages: ['KYC & Entrée', 'Analyse / Étude', 'Comité / Revue', 'Validé / Signé'],
            badges: ['KYC Conforme', 'Signé', 'Sous Gestion', 'Prioritaire'],
            unit: '€', baseVal: 24000
        },
        c13: {
            orgs: ['Poste Account Executive Sr', 'Poste Lead Tech Fullstack', 'Formation Management 21h', 'Dossier OPCO Atlas #512', 'Mission Intérim Logistique'],
            people: ['Candidat · M. Rivière', 'Candidate · A. Girard', 'Formateur · J. Barbier', 'DRH · S. Caron', 'Talent Acq · E. Colin'],
            roles: ['CDI Cadre · Paris', 'Formation Certifiante Qualiopi', 'Financement OPCO 100%', 'Chasse Directe LinkedIn', 'Onboarding J+30'],
            cols: ['Candidat / Session', 'Poste / Programme', 'Étape', 'Salaire / Budget', 'Disponibilité'],
            stages: ['Sourcing / Inscrit', 'Entretien / Éval', 'Shortlist / Convention', 'Recruté / Certifié'],
            badges: ['Top Profil', 'Qualiopi OK', 'Offre envoyée', 'OPCO Validé'],
            unit: '€', baseVal: 52000
        },
        c14: {
            orgs: ['Séminaire Direction 120p', 'Suite Présidentielle #401', 'Gala Annuel Mécénat', 'Congrès Tech Palais Sud', 'Campagne Adhésions 2026'],
            people: ['M. & Mme De Vries (VIP)', 'Agence Event Horizon', 'Mécène Fondation Azur', 'Traiteur Maison Lenôtre', 'Association Élan Solidaire'],
            roles: ['Allotement 45 Chambres', 'Privatisation Salon Or', 'Don ouvrant reçu Cerfa', 'Cotisation Membre Bienfaiteur', 'VIP Sans Gluten / Étage Haut'],
            cols: ['Réservation / Membre', 'Événement / Type', 'Statut', 'Budget / Don', 'Date / Pax'],
            stages: ['Option posée', 'Devis Banquet', 'Acompte reçu', 'Confirmé / Cerfa'],
            badges: ['VIP Gold', 'Confirmé', 'Cerfa Édité', 'Acompte 50%'],
            unit: '€', baseVal: 14800
        },
        c15: {
            orgs: ['Expédition Palette #PL-804', 'Contrat Grossiste Nord', 'Approvisionnement Lot #A9', 'Tournée Camion #TR-12', 'Dossier Douane Export CH'],
            people: ['Distributeur EuroParts', 'Centrale Achat ProMat', 'Transporteur Geodis', 'Usine Assemblage Est', 'Responsable Quai #2'],
            roles: ['Franco de port > 2 500 €', 'Incoterm DAP Lyon', 'Traçabilité Lot ISO-9001', 'Réassort Automatique EDI', 'OTIF 98,4%'],
            cols: ['Commande / Lot', 'Partenaire / Dest.', 'Statut Flux', 'Volume / Valeur', 'Délai / ETA'],
            stages: ['Commande EDI', 'Picking & Colisage', 'En Transit', 'Livré POD OK'],
            badges: ['OTIF OK', 'En Transit', 'QC Validé', 'Franco'],
            unit: '€', baseVal: 31200
        },
        c16: {
            orgs: ['Objectif ARR Q4 · 1,5 M€', 'Expansion DACH & Benelux', 'Refonte Pricing Enterprise', 'Comité Stratégique Mensuel', 'Plan Efficience RevOps'],
            people: ['Direction Générale', 'Pôle Revenue & Sales', 'Pôle Produit & Tech', 'Pôle Customer Success', 'Pôle Finance & Ops'],
            roles: ['OKR Prioritaire P0', 'Marge Brute Cible 78%', 'NRR > 118%', 'CAC Payback < 9 mois', 'Décision Comité Validée'],
            cols: ['Initiative / Indicateur', 'Pôle Propriétaire', 'Statut', 'Impact Cible', 'Échéance'],
            stages: ['Cadrage', 'En exécution', 'Sous contrôle', 'Atteint'],
            badges: ['On Track', '+18.4%', 'Priorité P0', 'Validé CODIR'],
            unit: '€', baseVal: 125000
        }
    };

    function seedForBlock(def, idx) {
        const ctx = VERTICAL_CONTEXT[def.catId] || VERTICAL_CONTEXT.c01;
        const o1 = ctx.orgs[idx % ctx.orgs.length];
        const o2 = ctx.orgs[(idx + 1) % ctx.orgs.length];
        const o3 = ctx.orgs[(idx + 2) % ctx.orgs.length];
        const o4 = ctx.orgs[(idx + 3) % ctx.orgs.length];
        const p1 = ctx.people[idx % ctx.people.length];
        const p2 = ctx.people[(idx + 1) % ctx.people.length];
        const p3 = ctx.people[(idx + 2) % ctx.people.length];
        const r1 = ctx.roles[idx % ctx.roles.length];
        const r2 = ctx.roles[(idx + 1) % ctx.roles.length];
        const r3 = ctx.roles[(idx + 2) % ctx.roles.length];
        const b1 = ctx.badges[idx % ctx.badges.length];
        const b2 = ctx.badges[(idx + 1) % ctx.badges.length];
        const b3 = ctx.badges[(idx + 2) % ctx.badges.length];
        const v1 = Math.round(ctx.baseVal * (0.85 + ((idx % 7) * 0.18)));
        const v2 = Math.round(ctx.baseVal * (0.6 + (((idx + 3) % 6) * 0.15)));
        const v3 = Math.round(ctx.baseVal * (1.15 + (((idx + 2) % 5) * 0.2)));
        const fmt = (n) => ctx.unit === '€' ? (n.toLocaleString('fr-FR') + ' €') : (n + ' ' + ctx.unit);

        switch (def.archetype) {
            case 'contact360':
                return {
                    name: p1,
                    role: r1,
                    company: o1,
                    vip: (idx % 2 === 0),
                    phone: '+33 6 ' + (18 + (idx % 70)) + ' 42 ' + (11 + (idx % 80)) + ' 09',
                    email: p1.toLowerCase().replace(/[^a-z]/g, '.').replace(/\.+/g, '.').slice(0, 14) + '@entreprise-pro.fr',
                    city: ['Paris (75)', 'Lyon (69)', 'Bordeaux (33)', 'Nantes (44)', 'Lille (59)'][idx % 5],
                    tags: [def.sub, b1, 'Suivi Actif'],
                    ltv: v3,
                    note: def.title + ' — Interlocuteur clé sur ' + o1 + '. Prochain jalon validé.'
                };
            case 'kanban':
                return {
                    stages: ctx.stages.slice(0, 4),
                    cards: [
                        { id: 'k1', title: o1, subtitle: p1, amount: v1, stage: ctx.stages[0], tag: b1 },
                        { id: 'k2', title: o2, subtitle: p2, amount: v2, stage: ctx.stages[1], tag: b2 },
                        { id: 'k3', title: o3, subtitle: p3, amount: v3, stage: ctx.stages[2], tag: def.sub },
                        { id: 'k4', title: o4, subtitle: p1, amount: Math.round(v1 * 0.75), stage: ctx.stages[3], tag: b3 }
                    ]
                };
            case 'kpi_suite':
                return {
                    period: 'Ce mois',
                    kpis: [
                        { label: def.title, value: fmt(v3), delta: '+' + (8 + (idx % 19)) + ',4%', positive: true },
                        { label: 'Objectif ' + def.sub, value: fmt(Math.round(v3 * 1.18)), delta: (76 + (idx % 20)) + '% atteint', positive: true }
                    ],
                    progress: 74 + (idx % 22),
                    targetNote: 'Cible trimestrielle : ' + fmt(Math.round(v3 * 3))
                };
            case 'calculator':
                return {
                    labelA: ctx.unit === '€' ? 'Montant / Base (€)' : 'Volume de base',
                    valA: v1,
                    labelB: 'Taux / Marge (%)',
                    valB: 12 + (idx % 24),
                    labelC: 'Durée / Quantité',
                    valC: 12 + ((idx % 4) * 12),
                    labelD: 'Apport / Remise (€)',
                    valD: Math.round(v1 * 0.1)
                };
            case 'quote_ledger':
                return {
                    ref: 'DOC-2026-' + (104 + idx),
                    client: o1,
                    status: ['Envoyé', 'Brouillon', 'Signé', 'Payé'][idx % 4],
                    discountPct: (idx % 3) * 5,
                    tvaPct: 20,
                    lines: [
                        { id: 'l1', desc: r1, qty: 1, pu: Math.round(v1 * 0.65) },
                        { id: 'l2', desc: r2, qty: 2, pu: Math.round(v1 * 0.18) }
                    ]
                };
            case 'funnel_chart':
                return {
                    bars: [
                        { label: ctx.stages[0], count: 120 + (idx % 50), value: Math.round(v3 * 2.2), pct: 100 },
                        { label: ctx.stages[1], count: 74 + (idx % 30), value: Math.round(v3 * 1.5), pct: 64 },
                        { label: ctx.stages[2], count: 38 + (idx % 18), value: v3, pct: 36 },
                        { label: ctx.stages[3], count: 19 + (idx % 10), value: v1, pct: 21 }
                    ]
                };
            case 'timeline':
                return {
                    filter: 'Tous',
                    items: [
                        { id: 1, channel: 'Appel', date: 'Aujourd’hui · 10:30', author: p1, text: 'Point validé sur ' + o1 + ' (' + def.sub + ').' },
                        { id: 2, channel: 'Email', date: 'Hier · 16:15', author: p2, text: 'Transmission des éléments chiffrés et validation.' },
                        { id: 3, channel: 'RDV', date: 'J-3 · 14:00', author: 'Équipe CRM', text: 'Revue opérationnelle : ' + r1 + '.' }
                    ]
                };
            case 'checklist_playbook':
                return {
                    items: [
                        { id: 1, text: 'Valider ' + r1 + ' (' + o1 + ')', owner: p1, done: true },
                        { id: 2, text: 'Contrôler conformité & pièces ' + def.sub, owner: p2, done: true },
                        { id: 3, text: 'Confirmer jalon opérationnel avec ' + p3, owner: p3, done: false },
                        { id: 4, text: 'Clôturer et archiver compte-rendu', owner: 'Direction', done: false }
                    ]
                };
            case 'workflow_rules':
                return {
                    rules: [
                        { id: 1, trigger: 'Création / MAJ ' + def.sub, cond: r2, action: 'Notifier responsable & mettre à jour statut', runs: 128 + idx, active: true },
                        { id: 2, trigger: 'Seuil critique détecté', cond: 'Délai > 48h sur ' + o1, action: 'Créer tâche prioritaire + relance auto', runs: 42 + (idx % 30), active: true },
                        { id: 3, trigger: 'Validation finale', cond: 'Statut = ' + b1, action: 'Synchroniser facturation & archive', runs: 19 + (idx % 15), active: false }
                    ]
                };
            case 'scoring_radar':
                return {
                    entity: o1 + ' · ' + p1,
                    criteria: [
                        { label: 'Potentiel & Volume (' + def.sub + ')', score: 82 },
                        { label: 'Engagement Décideur', score: 76 },
                        { label: 'Alignement Budget / Délai', score: 88 },
                        { label: 'Fiabilité & Conformité', score: 79 }
                    ]
                };
            case 'inbox_thread':
                return {
                    activeId: 1,
                    threads: [
                        { id: 1, sender: p1, org: o1, channel: 'Email', sla: '14 min', unread: true, msg: 'Bonjour, pouvez-vous confirmer la mise à jour sur ' + def.title + ' ?' },
                        { id: 2, sender: p2, org: o2, channel: 'WhatsApp', sla: '38 min', unread: false, msg: 'Bien reçu les documents pour ' + r1 + ', merci.' },
                        { id: 3, sender: p3, org: o3, channel: 'LinkedIn', sla: '1h 10', unread: false, msg: 'Disponible jeudi matin pour finaliser ensemble.' }
                    ]
                };
            case 'calendar_slots':
                return {
                    dayLabel: 'Semaine en cours',
                    slots: [
                        { id: 1, time: '09:00 - 10:00', title: o1, resource: p1, status: 'Confirmé' },
                        { id: 2, time: '11:00 - 12:00', title: o2, resource: p2, status: 'En attente' },
                        { id: 3, time: '14:30 - 15:30', title: o3, resource: p3, status: 'Confirmé' },
                        { id: 4, time: '16:30 - 17:30', title: r1, resource: p1, status: 'Planifié' }
                    ]
                };
            case 'matrix_grid':
                return {
                    quadrants: [
                        { id: 'q1', title: 'Priorité Haute · Fort Impact', color: '#EFF6FF', items: [o1, r1] },
                        { id: 'q2', title: 'Développement Stratégique', color: '#ECFDF5', items: [o2] },
                        { id: 'q3', title: 'Suivi Régulier / Automatiser', color: '#FFFBEB', items: [o3] },
                        { id: 'q4', title: 'Sous Surveillance / À arbitrer', color: '#FEF2F2', items: [o4] }
                    ]
                };
            case 'vault_docs':
                return {
                    docs: [
                        { id: 1, name: def.sub + '_' + o1.replace(/\s+/g, '_') + '.pdf', size: '1,4 Mo', status: 'Signé', date: '12/12/2026' },
                        { id: 2, name: 'Annexe_Conformite_' + (200 + idx) + '.pdf', size: '840 Ko', status: 'À valider', date: '13/12/2026' },
                        { id: 3, name: 'Justificatif_' + p1.replace(/\s+/g, '_') + '.pdf', size: '620 Ko', status: 'Vérifié', date: '09/12/2026' }
                    ]
                };
            case 'voip_script':
                return {
                    number: '+33 6 42 88 19 04',
                    contact: p1 + ' (' + o1 + ')',
                    calling: false,
                    seconds: 0,
                    activeTab: 'Accroche',
                    scripts: {
                        'Accroche': 'Bonjour ' + p1 + ', suite à notre dossier ' + def.sub + ' sur ' + o1 + ', je vous appelle pour valider les 2 prochains jalons.',
                        'Qualification': 'Quels sont vos critères prioritaires sur ' + r1 + ' d’ici la fin du trimestre ?',
                        'Objections': 'Justement, nous intégrons un déploiement progressif avec ROI mesurable dès 30 jours.'
                    },
                    note: ''
                };
            case 'copilot_ai':
                return {
                    mode: 'Synthèse',
                    context: o1 + ' · ' + def.title,
                    output: 'Analyse IA (' + def.sub + ') : Le dossier ' + o1 + ' présente un indice de maturité élevé (84/100). Action recommandée : planifier la validation finale avec ' + p1 + ' sous 48h et sécuriser ' + fmt(v1) + '.',
                    prompt: ''
                };
            case 'okr_quotas':
                return {
                    goals: [
                        { id: 1, label: o1 + ' (' + def.sub + ')', current: Math.round(v1 * 0.82), target: v1 },
                        { id: 2, label: r1, current: Math.round(v2 * 0.94), target: v2 },
                        { id: 3, label: 'Cible Trimestrielle Équipe', current: Math.round(v3 * 0.68), target: v3 }
                    ],
                    unit: ctx.unit
                };
            case 'notion_doc':
                return {
                    callout: 'Directive clé · ' + def.title + ' (' + def.sub + ')',
                    tone: 'blue',
                    body: '1. Cadrage : ' + o1 + ' piloté par ' + p1 + '.\n2. Standard qualité : ' + r1 + '.\n3. Prochaine décision : revue hebdomadaire et alignement des flux connectés sur la map.'
                };
            case 'comparison_bench':
                return {
                    options: [
                        { id: 1, name: o1, criteria1: r1, score: '94/100', price: fmt(v1), recommended: true },
                        { id: 2, name: o2, criteria1: r2, score: '86/100', price: fmt(v2), recommended: false },
                        { id: 3, name: o3, criteria1: r3, score: '79/100', price: fmt(v3), recommended: false }
                    ]
                };
            case 'table':
            default:
                return {
                    search: '',
                    columns: ctx.cols,
                    rows: [
                        { id: 1, c1: o1, c2: p1, badge: b1, c4: fmt(v1), c5: 'Aujourd’hui' },
                        { id: 2, c1: o2, c2: p2, badge: b2, c4: fmt(v2), c5: 'Hier' },
                        { id: 3, c1: o3, c2: p3, badge: b3, c4: fmt(v3), c5: 'J-3' },
                        { id: 4, c1: o4, c2: p1, badge: b1, c4: fmt(Math.round(v1 * 0.7)), c5: 'J-5' }
                    ]
                };
        }
    }

    /* ==========================================================================
       DÉFINITION EXPLICITE DES 346 BLOCS CRM MÉTIERS (16 CATÉGORIES)
       Format compact : [type, catId, archetype, subTag, title, desc]
       ========================================================================== */
    const RAW_SPECS = [
        // ==================== C01 : CONTACTS, COMPTES & HIÉRARCHIE B2B (24) ====================
        ['Bloc_Fiche_Contact_360', 'c01', 'contact360', 'Contact 360', 'Fiche Contact 360°', 'Carte d’identité complète du client : coordonnées, statut VIP, LTV, tags et notes rapides.'],
        ['Bloc_Entreprise_Hierarchie', 'c01', 'table', 'Holding B2B', 'Compte Entreprise & Filiales', 'Hiérarchie maison-mère, filiales, SIRET, chiffre d’affaires consolidé et décideurs rattachés.'],
        ['Bloc_Timeline_Interactions', 'c01', 'timeline', 'Omnicanal', 'Timeline des Interactions Client', 'Fil chronologique centralisant appels, emails, SMS, réunions et comptes-rendus client.'],
        ['Bloc_Annuaire_Segmentable', 'c01', 'table', 'Annuaire', 'Annuaire Clients Segmentable', 'Base de contacts filtrable en temps réel par segment, chiffre d’affaires et statut.'],
        ['Bloc_Doublons_Enrichissement', 'c01', 'checklist_playbook', 'Data Quality', 'Dédoublonnage & Enrichissement SIREN', 'Détection des fiches en doublon, fusion assistée et auto-complétion légale INSEE/SIREN.'],
        ['CRM_006_Organigramme_Decideurs', 'c01', 'matrix_grid', 'Comité Achat', 'Organigramme des Décideurs', 'Cartographie des rôles dans le compte : Sponsor, Décideur économique, Champion et Bloqueur.'],
        ['CRM_007_Comite_Achat_B2B', 'c01', 'table', 'Stakeholders', ' parties Prenantes & Pouvoir d’Influence', 'Suivi de l’adhésion et du niveau d’influence de chaque membre du comité d’achat.'],
        ['CRM_008_Score_Sante_Relation', 'c01', 'scoring_radar', 'Health Score', 'Score de Santé Relationnelle', 'Évaluation pondérée de la fréquence de contact, satisfaction et proximité exécutive.'],
        ['CRM_009_Comptes_VIP_Strategiques', 'c01', 'table', 'Key Accounts', 'Portefeuille Comptes Stratégiques VIP', 'Suivi dédié aux comptes grands comptes générant le top 20% du revenu.'],
        ['CRM_010_Parrainages_Referents', 'c01', 'table', 'Referral', 'Parrainages & Clients Ambassadeurs', 'Registre des recommandations entrantes, parrains actifs et récompenses associées.'],
        ['CRM_011_Prescripteurs_Apporteurs', 'c01', 'table', 'Partenaires', 'Réseau Prescripteurs & Apporteurs', 'Suivi des apporteurs d’affaires, conventions de rétrocession et volume généré.'],
        ['CRM_012_RGPD_Consentements', 'c01', 'checklist_playbook', 'Conformité', 'Registre Consentements RGPD & Opt-in', 'Traçabilité légale des consentements email/SMS, durées de conservation et droits d’accès.'],
        ['CRM_013_Liste_Noire_Optout', 'c01', 'table', 'Exclusion', 'Liste d’Exclusion & Désabonnements', 'Contacts et domaines exclus des sollicitations commerciales pour conformité stricte.'],
        ['CRM_014_Changement_Poste_Tracker', 'c01', 'timeline', 'Job Moves', 'Radar Changements de Poste Décideurs', 'Alertes lorsqu’un ancien client ou champion rejoint une nouvelle entreprise cible.'],
        ['CRM_015_Cartes_Visite_Scanner', 'c01', 'contact360', 'Capture OCR', 'Import Fiche Salon & Carte de Visite', 'Saisie structurée rapide des contacts rencontrés en salon ou rendez-vous physique.'],
        ['CRM_016_Jalons_Anniversaires', 'c01', 'calendar_slots', 'Fidélisation', 'Dates Clés & Anniversaires Contrats', 'Calendrier des dates anniversaires clients, jalons entreprises et attentions VIP.'],
        ['CRM_017_Notes_Confidentielles_DG', 'c01', 'notion_doc', 'Confidentiel', 'Mémorandum Confidentiel Compte', 'Notes exécutives réservées à la direction sur le contexte politique et stratégique du client.'],
        ['CRM_018_Taxonomie_Tags_CRM', 'c01', 'matrix_grid', 'Segmentation', 'Matrice des Tags & Segments Clients', 'Classification structurée des comptes par taille (TPE/PME/ETI), industrie et maturité.'],
        ['CRM_019_Import_CSV_Mapper', 'c01', 'checklist_playbook', 'Migration', 'Assistant Import & Mapping CSV', 'Protocole de contrôle des colonnes, encodage et validation avant import massif.'],
        ['CRM_020_Audit_Modifications_Fiche', 'c01', 'timeline', 'Audit Log', 'Journal d’Audit des Modifications', 'Historique horodaté des champs modifiés sur les fiches comptes et contacts.'],
        ['CRM_021_Actionnariat_Dirigeants', 'c01', 'table', 'Kbis / Legal', 'Dirigeants Mandataires & Actionnariat', 'Synthèse des mandataires sociaux, capital social et bénéficiaires effectifs.'],
        ['CRM_022_implantations_Multi_Sites', 'c01', 'table', 'Géographie', 'Implantations & Établissements Secondaires', 'Liste des agences, usines et bureaux régionaux rattachés au compte principal.'],
        ['CRM_023_Annuaire_Fournisseurs_Compte', 'c01', 'comparison_bench', 'Écosystème', 'Écosystème Outils & Prestataires Actuels', 'Cartographie des solutions déjà en place chez le client et dates de fin d’engagement.'],
        ['CRM_024_Synthese_Compte_Exécutive', 'c01', 'kpi_suite', 'Vue 360', 'KPIs Synthétiques Fiche Compte', 'Résumé financier instantané du compte : CA cumulé, panier moyen et ancienneté.'],

        // ==================== C02 : PIPELINE COMMERCIAL, PROSPECTION & CLOSING (26) ====================
        ['Bloc_Pipeline_Kanban', 'c02', 'kanban', 'Pipeline', 'Pipeline Commercial Kanban', 'Tableau glisser-déposer des opportunités par étape avec valorisation temps réel.'],
        ['Bloc_Score_Lead_IA', 'c02', 'scoring_radar', 'Lead Scoring', 'Score de Qualification Lead (0-100)', 'Notation multicritère de chaque prospect selon son engagement et sa probabilité d’achat.'],
        ['Bloc_Previsionnel_CA', 'c02', 'funnel_chart', 'Forecast', 'Prévisionnel de CA Pondéré', 'Projection des revenus par étape pondérée par le taux de transformation historique.'],
        ['CRM_028_Qualification_BANT', 'c02', 'scoring_radar', 'BANT', 'Grille de Qualification BANT', 'Évaluation Budget, Authority, Need et Timeline sur l’opportunité en cours.'],
        ['CRM_029_Matrice_MEDDPICC', 'c02', 'checklist_playbook', 'MEDDPICC', 'Playbook Entreprise MEDDPICC', 'Contrôle complet Metrics, Economic Buyer, Decision Criteria/Process, Paper, Pain, Champion.'],
        ['CRM_030_Velocite_Cycle_Vente', 'c02', 'kpi_suite', 'Sales Velocity', 'Vélocité du Cycle de Vente', 'Mesure de la durée moyenne de closing (jours), taux de gain et valeur moyenne par deal.'],
        ['CRM_031_Sequences_Cold_Outbound', 'c02', 'table', 'Outbound', 'Séquences Prospection Cold Email & LinkedIn', 'Suivi des cadences multicanales J+1, J+3, J+7 et taux de réponses positives.'],
        ['CRM_032_Script_Decouverte_Sales', 'c02', 'voip_script', 'Discovery', 'Guide d’Appel Découverte & Pitch', 'Trame interactive d’entretien commercial avec chronomètre et prise de notes en direct.'],
        ['CRM_033_Battlecards_Concurrents', 'c02', 'comparison_bench', 'Compétition', 'Battlecards Face aux Concurrents', 'Comparatif argumenté des forces, faiblesses, tarifs et contre-objections face aux concurrents.'],
        ['CRM_034_Traitement_Objections', 'c02', 'notion_doc', 'Argumentaire', 'Bibliothèque Réponses aux Objections', 'Réponses structurées aux objections prix, timing, concurrent en place et validation interne.'],
        ['CRM_035_Opportunites_Stagnantes', 'c02', 'table', 'Alertes Pipe', 'Radar Opportunités Stagnantes (> 14j)', 'Identification immédiate des affaires sans activité récente nécessitant une relance.'],
        ['CRM_036_Win_Loss_Analysis', 'c02', 'funnel_chart', 'Win / Loss', 'Analyse des Motifs de Gain & Perte', 'Répartition statistique des causes d’échec ou de victoire commerciale.'],
        ['CRM_037_Mutual_Action_Plan', 'c02', 'checklist_playbook', 'Closing MAP', 'Plan d’Action Mutuel Client (MAP)', 'Rétroplanning partagé avec l’acheteur jusqu’à la signature et au déploiement.'],
        ['CRM_038_Account_Plan_Strategique', 'c02', 'notion_doc', 'Account Plan', 'Plan de Compte Stratégique Annuel', 'Feuille de route d’expansion sur compte majeur : objectifs, enjeux client et sponsors.'],
        ['CRM_039_Calculateur_ROI_Prospect', 'c02', 'calculator', 'Business Case', 'Simulateur de ROI Client (Business Case)', 'Chiffrage en direct des gains générés pour convaincre le directeur financier du prospect.'],
        ['CRM_040_Upsell_CrossSell_Radar', 'c02', 'matrix_grid', 'Expansion', 'Matrice Opportunités Upsell & Cross-Sell', 'Croisement des équipements actuels des clients avec les briques complémentaires à proposer.'],
        ['CRM_041_Deal_Desk_Approbation', 'c02', 'checklist_playbook', 'Deal Desk', 'Validation Deal Desk & Remises Spéciales', 'Circuit d’approbation commerciale, financière et juridique pour les offres complexes.'],
        ['CRM_042_Pipeline_Par_Commercial', 'c02', 'table', 'Équipe Sales', 'Portefeuille & Pipe par Commercial', 'Vue consolidée du volume d’affaires ouvert, engagé (Commit) et signé par vendeur.'],
        ['Bloc_Objectifs_Quotas', 'c02', 'okr_quotas', 'Quotas', 'Objectifs & Quotas Commerciaux', 'Barres de progression comparant le réalisé individuel et équipe aux quotas fixés.'],
        ['CRM_044_Simulateur_Commissions', 'c02', 'calculator', 'Variables', 'Calculateur Commissions & Accélérateurs', 'Calcul automatique des primes variables des commerciaux selon paliers d’atteinte.'],
        ['CRM_045_Territoires_Secteurs', 'c02', 'table', 'Territoires', 'Découpage Territoires & Comptes Assignés', 'Répartition géographique et sectorielle des portefeuilles commerciaux.'],
        ['CRM_046_Attribution_Round_Robin', 'c02', 'workflow_rules', 'Lead Routing', 'Distribution Automatique des Leads (Routing)', 'Règles d’assignation instantanée des leads entrants selon secteur, taille et disponibilité.'],
        ['CRM_047_Planning_Demos_Rdv', 'c02', 'calendar_slots', 'Démos', 'Agenda des Démos & Rendez-vous Qualifiés', 'Créneaux de démonstration réservés, AE assigné et statut de présence (Show/No-show).'],
        ['CRM_048_Checklist_Closing_Final', 'c02', 'checklist_playbook', 'Closing', 'Checklist Finale Avant Signature', 'Vérification PO, coordonnées facturation, signataire habilité et conditions particulières.'],
        ['CRM_049_Relances_J3_J7_Queue', 'c02', 'inbox_thread', 'Follow-up', 'File de Relances Prioritaires du Jour', 'Propositions ouvertes par le prospect en attente de suivi téléphonique ou email.'],
        ['CRM_050_Leaderboard_Ventes', 'c02', 'funnel_chart', 'Classement', 'Leaderboard Performance Commerciale', 'Classement temps réel des commerciaux sur le chiffre d’affaires signé du mois.'],

        // ==================== C03 : DEVIS, FACTURATION, CONTRATS & REVOPS (24) ====================
        ['Bloc_Devis_Factures', 'c03', 'quote_ledger', 'Devis / Facture', 'Éditeur Devis & Factures Rapide', 'Chiffrage multi-lignes avec calcul automatique HT, remises %, TVA et TTC.'],
        ['Bloc_Signature_Electronique', 'c03', 'vault_docs', 'E-Signature', 'Module Signature Électronique Contrats', 'Suivi d’envoi, validation horodatée et certificats de preuve des contrats clients.'],
        ['Bloc_Catalogue_Produits', 'c03', 'table', 'Catalogue', 'Catalogue Produits, Offres & Tarifs', 'Référentiel des offres, prix publics, coûts de revient et plafonds de remise autorisés.'],
        ['Bloc_Abonnements_Recurrence', 'c03', 'kpi_suite', 'MRR / ARR', 'Revenus Récurrents (MRR / ARR)', 'Suivi du revenu mensuel/annuel récurrent, croissance nette et alertes de résiliation.'],
        ['CRM_055_Configurateur_CPQ', 'c03', 'calculator', 'CPQ', 'Configurateur Tarifaire CPQ & Bundles', 'Simulation d’offres packagées avec options, licences paliers et engagement pluriannuel.'],
        ['CRM_056_Calculateur_Marge_Brute', 'c03', 'calculator', 'Rentabilité', 'Simulateur Marge Brute & Seuil Plancher', 'Contrôle instantané du taux de marge nette après remises et coûts directs.'],
        ['CRM_057_Grille_Multi_Devises', 'c03', 'table', 'FX / Devises', 'Grille Tarifaire Export Multi-Devises', 'Conversion EUR / USD / CHF / GBP des listes de prix pour filiales internationales.'],
        ['CRM_058_Echeancier_Paiements', 'c03', 'table', 'Échéancier', 'Échéancier d’Acomptes & Règlements', 'Ventilation des jalons de paiement (30% commande, 40% livraison, 30% recette).'],
        ['CRM_059_Relance_Impayes_Balance', 'c03', 'table', 'Recouvrement', 'Balance Âgée & Relances Impayés', 'Suivi des factures échues (J+15, J+30, J+60) avec déclenchement des lettres de relance.'],
        ['CRM_060_Dossiers_Litiges_Factures', 'c03', 'kanban', 'Litiges', 'Gestion des Litiges & Blocages Facturation', 'Suivi de résolution des contestations factures pour accélérer l’encaissement (DSO).'],
        ['CRM_061_Contrats_Avenants_Vault', 'c03', 'vault_docs', 'Contrats', ' Contrathèque & Avenants Signés', 'Centralisation des contrats cadres, NDA, DPA et avenants tarifaires actifs.'],
        ['CRM_062_Alertes_Renouvellements', 'c03', 'calendar_slots', 'Renewals', 'Échéancier des Renouvellements (J-90)', 'Anticipation des fins de contrats et tacites reconductions à sécuriser.'],
        ['CRM_063_Analyse_Churn_Contraction', 'c03', 'funnel_chart', 'Churn', 'Analyse Churn & Contraction Revenus', 'Mesure des résiliations et baisses de forfait par cohorte et motif.'],
        ['CRM_064_Net_Revenue_Retention', 'c03', 'kpi_suite', 'NRR', 'Expansion & Net Revenue Retention (NRR)', 'Taux de rétention net combinant renouvellements, upsells et churn.'],
        ['CRM_065_Bons_De_Commande_PO', 'c03', 'table', 'Purchase Order', 'Suivi des Bons de Commande Clients (PO)', 'Contrôle des numéros de PO obligatoires avant émission des factures grands comptes.'],
        ['CRM_066_Avoirs_Remboursements', 'c03', 'quote_ledger', 'Avoirs', 'Émission d’Avoirs & Notes de Crédit', 'Gestion comptable contrôlée des remises commerciales a posteriori et remboursements.'],
        ['CRM_067_Rapprochement_Bancaire', 'c03', 'table', 'Trésorerie', 'Rapprochement Virement / Facture CRM', 'Pointage automatique des règlements reçus (SEPA/CB/Virement) face aux factures ouvertes.'],
        ['CRM_068_Previsionnel_Encaissements', 'c03', 'funnel_chart', 'Cash-Flow', 'Prévisionnel d’Encaissements Client 90j', 'Projection des entrées de trésorerie attendues sur les 3 prochains mois.'],
        ['CRM_069_Clauses_Juridiques_CGV', 'c03', 'notion_doc', 'Clauses CGV', 'Bibliothèque Clauses Types & CGV', 'Clauses standards validées (indexation, limitation responsabilité, propriété intellectuelle).'],
        ['CRM_070_Validation_Juridique_Redlines', 'c03', 'checklist_playbook', 'Legal Review', 'Revue Juridique & Négociation Contrat', 'Suivi des allers-retours (redlines) sur contrats clients avant signature finale.'],
        ['CRM_071_Facturation_Recurrente_Batch', 'c03', 'workflow_rules', 'Auto-Billing', 'Automate de Facturation Mensuelle', 'Génération et envoi programmé des factures d’abonnement au 1er du mois.'],
        ['CRM_072_TVA_Intracom_Fiscalite', 'c03', 'table', 'TVA / VIES', 'Contrôle Numéros TVA Intracommunautaires', 'Vérification VIES et règles d’autoliquidation TVA UE / Export hors UE.'],
        ['CRM_073_Paliers_Remises_Volume', 'c03', 'comparison_bench', 'Grille Paliers', 'Barème de Remises sur Volume & RFA', 'Paliers dégressifs et remises de fin d’année (RFA) applicables aux grands comptes.'],
        ['CRM_074_Export_ FEC_Comptabilite', 'c03', 'vault_docs', 'Export Compta', 'Journal des Exports Comptables (FEC / CSV)', 'Lots d’écritures ventes prêts pour Pennylane, Sage, Cegid ou cabinet comptable.'],

        // ==================== C04 : MARKETING, ACQUISITION, GROWTH & ATTRIBUTION (22) ====================
        ['Bloc_Campagne_Email_SMS', 'c04', 'kpi_suite', 'Email / SMS', 'Campagnes Emailing & SMS Ciblés', 'Statistiques de délivrabilité, taux d’ouverture, taux de clics et réponses générées.'],
        ['Bloc_Capture_Leads_Web', 'c04', 'checklist_playbook', 'Web Forms', 'Formulaires Capture de Leads Web', 'Configuration des champs formulaires, anti-spam, UTM et routage automatique CRM.'],
        ['Bloc_Social_Inbox', 'c04', 'inbox_thread', 'Social DM', 'Social Inbox Unifiée (LinkedIn/Insta/WA)', 'Centralisation des messages privés entrants issus des réseaux sociaux de la marque.'],
        ['CRM_078_Landing_Pages_Tracker', 'c04', 'table', 'Landing Pages', 'Performance des Landing Pages', 'Taux de conversion visiteur → prospect par page d’atterrissage et offre.'],
        ['CRM_079_Attribution_Multi_Touch', 'c04', 'funnel_chart', 'Attribution', 'Modèle d’Attribution Multi-Touch', 'Poids de chaque canal (Premier contact, Nurturing, Dernier clic) dans le CA signé.'],
        ['CRM_080_CAC_Par_Canal', 'c04', 'calculator', 'CAC / LTV', 'Calculateur CAC & Ratio LTV / CAC', 'Analyse de rentabilité d’acquisition en croisant budget média/sales et clients gagnés.'],
        ['CRM_081_ROI_Campagnes_Ads', 'c04', 'table', 'Paid Media', 'Pilotage Google Ads, Meta & LinkedIn Ads', 'Suivi du budget engagé, CPC, CPL, MQL générés et ROAS commercial réel.'],
        ['CRM_082_Scoring_Comportemental', 'c04', 'scoring_radar', 'Intent Data', 'Scoring d’Intention & Visites Site', 'Points attribués selon visites page tarifs, ouverture emails et téléchargements.'],
        ['CRM_083_Lead_Magnets_Downloads', 'c04', 'table', 'Contenus', 'Téléchargements Livres Blancs & Études', 'Suivi des ressources téléchargées et passage automatique des lecteurs en séquence MQL.'],
        ['CRM_084_Webinaires_Inscrits', 'c04', 'table', 'Webinaires', 'Gestion Webinaires & Taux de Présence', 'Inscrits, participants live, replays visionnés et rendez-vous commerciaux déclenchés.'],
        ['CRM_085_Salons_Evenements_B2B', 'c04', 'kanban', 'Salons Pros', 'Suivi Leads Salons & Conférences', 'Traitement rapide à J+1 des badges scannés et fiches contacts collectées sur stand.'],
        ['CRM_086_Budget_Marketing_Mensuel', 'c04', 'okr_quotas', 'Budget CMO', 'Suivi d’Exécution Budget Marketing', 'Consommé vs budget alloué par poste (Paid, Contenu, Événementiel, Outils).'],
        ['CRM_087_Calendrier_Editorial_CRM', 'c04', 'calendar_slots', 'Éditorial', 'Calendrier Éditorial & Publications', 'Planification des newsletters, posts LinkedIn, études de cas clients et annonces.'],
        ['CRM_088_Avis_Google_Trustpilot', 'c04', 'table', 'E-Réputation', 'Collecte Avis Google & Trustpilot', 'Suivi de la note moyenne, demandes d’avis envoyées aux clients ravis et réponses.'],
        ['CRM_089_Programme_Affiliation', 'c04', 'table', 'Affiliés', 'Liens d’Affiliation & Codes Partenaires', 'Tracking des clics, ventes attribuées et commissions affiliés à verser.'],
        ['CRM_090_AB_Testing_Campagnes', 'c04', 'comparison_bench', 'A/B Tests', 'Comparateur A/B Test Objets & Accroches', 'Mesure statistique de la variante gagnante sur les campagnes d’acquisition.'],
        ['CRM_091_Sequences_Nurturing', 'c04', 'workflow_rules', 'Nurturing', 'Flux de Maturation Prospects (Nurturing)', 'Scénarios éducatifs automatiques pour réchauffer les prospects pas encore prêts.'],
        ['CRM_092_Delivrabilite_Domaine', 'c04', 'kpi_suite', 'SPF / DKIM', 'Santé Délivrabilité & Réputation Domaine', 'Surveillance taux de rebond (bounce), plaintes spam et authentification DNS.'],
        ['CRM_093_Audiences_Retargeting', 'c04', 'table', 'Audiences', 'Segments Synchronisés Retargeting Ads', 'Listes dynamiques CRM poussées en audiences personnalisées LinkedIn / Meta.'],
        ['CRM_094_Sondages_Etudes_Marche', 'c04', 'funnel_chart', 'Voix Marché', 'Résultats Sondages & Qualification Besoins', 'Synthèse des réponses prospects aux questionnaires de diagnostic en ligne.'],
        ['CRM_095_Etudes_De_Cas_Clients', 'c04', 'vault_docs', 'Social Proof', 'Bibliothèque Études de Cas & Témoignages', 'Références clients classées par secteur prêtes à être envoyées par les commerciaux.'],
        ['CRM_096_UTM_Tracking_Generator', 'c04', 'notion_doc', 'Conventions UTM', 'Référentiel des Liens & Conventions UTM', 'Nomenclature standardisée utm_source, utm_medium et utm_campaign de l’équipe.'],

        // ==================== C05 : SERVICE CLIENT, HELPDESK, SAV & CUSTOMER SUCCESS (22) ====================
        ['Bloc_Helpdesk_Tickets', 'c05', 'kanban', 'Helpdesk', 'File de Tickets SAV & Support', 'Tableau de traitement des demandes par statut avec niveaux d’urgence P1 à P3.'],
        ['Bloc_Telephone_VoIP', 'c05', 'voip_script', 'CTI / VoIP', 'Bandeau Téléphonie VoIP & Appel Direct', 'Numérotation en un clic, chronomètre d’appel en cours et qualification d’issue.'],
        ['Bloc_Base_Connaissances', 'c05', 'notion_doc', 'FAQ / KB', 'Base de Connaissances & Procédures SAV', 'Articles de résolution rapide et guides pas-à-pas insérables dans les réponses.'],
        ['Bloc_Satisfaction_NPS', 'c05', 'kpi_suite', 'NPS / CSAT', 'Baromètre Satisfaction NPS & CSAT', 'Score Net Promoter, répartition Promoteurs / Passifs / Détracteurs et évolution.'],
        ['CRM_101_Compteurs_SLA_Urgences', 'c05', 'table', 'SLA Live', 'Moniteur de Respect des SLA Support', 'Compte à rebours temps de première réponse (FRT) et résolution garantie par contrat.'],
        ['CRM_102_Live_Chat_Visiteurs', 'c05', 'inbox_thread', 'Live Chat', 'Console Chat Temps Réel Utilisateurs', 'Conversations instantanées depuis l’application ou le site avec contexte client.'],
        ['CRM_103_Macros_Reponses_Types', 'c05', 'table', 'Macros', 'Réponses Types & Snippets Support', 'Modèles de réponses pré-validés pour diviser par 3 le temps de traitement ticket.'],
        ['CRM_104_Customer_Effort_Score', 'c05', 'scoring_radar', 'Score CES', 'Indice d’Effort Client (CES)', 'Mesure de la simplicité perçue par le client lors d’une interaction avec le support.'],
        ['CRM_105_Parcours_Onboarding_CSM', 'c05', 'checklist_playbook', 'Onboarding', 'Playbook Onboarding Nouveau Client (J0-J30)', 'Jalons clés de mise en route pour garantir une adoption rapide dès le 1er mois.'],
        ['CRM_106_Adoption_Usage_Produit', 'c05', 'okr_quotas', 'Product Usage', 'Indicateurs d’Adoption & Licences Actives', 'Taux de connexion des utilisateurs clients et utilisation des fonctionnalités clés.'],
        ['CRM_107_Preparation_QBR', 'c05', 'notion_doc', 'QBR / EBR', 'Trame Quarterly Business Review (QBR)', 'Bilan trimestriel de valeur délivrée, ROI constaté et feuille de route commune.'],
        ['CRM_108_Radar_Risque_Churn_CSM', 'c05', 'table', 'Anti-Churn', 'Alerte Comptes à Risque de Résiliation', 'Détection précoce des baisses d’usage, tickets critiques répétés ou départ sponsor.'],
        ['CRM_109_Escalades_Niveau2_Tech', 'c05', 'kanban', 'Escalade N2/N3', 'Pont d’Escalade Support → Équipe Tech', 'Suivi des bugs confirmés transmis à l’ingénierie avec lien ticket client impacté.'],
        ['CRM_110_Gestion_RMA_Retours_SAV', 'c05', 'table', 'RMA / SAV', 'Autorisations de Retour Matériel (RMA)', 'Suivi des produits retournés en atelier SAV, diagnostic, échange ou réparation.'],
        ['CRM_111_Garanties_Contrats_Maint', 'c05', 'table', 'Garanties', 'Registre des Garanties & Contrats Maintenance', 'Vérification instantanée des droits à garantie pièces et main-d’œuvre par numéro de série.'],
        ['CRM_112_MTTR_Temps_Resolution', 'c05', 'kpi_suite', 'MTTR / FRT', 'Temps Moyen de Résolution (MTTR)', 'Analyse de rapidité opérationnelle du pôle support sur les 30 derniers jours.'],
        ['CRM_113_Charge_Agents_Support', 'c05', 'funnel_chart', 'Capacité Équipe', 'Répartition de Charge par Agent Support', 'Tickets ouverts, clôturés aujourd’hui et score CSAT individuel par conseiller.'],
        ['CRM_114_Journal_Incidents_Statut', 'c05', 'timeline', 'Status Page', 'Journal des Incidents Majeurs & Post-Mortem', 'Chronologie des perturbations de service, communications clients et correctifs.'],
        ['CRM_115_Feature_Requests_Clients', 'c05', 'table', 'Voix Client', 'Demandes d’Évolution Produit (Votes Revenus)', 'Classement des fonctionnalités demandées pondérées par l’ARR des clients demandeurs.'],
        ['CRM_116_Portail_Selfcare_Stats', 'c05', 'kpi_suite', 'Self-Service', 'Taux de Déflexion Centre d’Aide', 'Part des demandes résolues en autonomie via la FAQ sans ouverture de ticket.'],
        ['CRM_117_Detracteurs_Callback_Plan', 'c05', 'checklist_playbook', 'Win-back', 'Protocole de Rappel Détracteurs NPS (0-6)', 'Action corrective sous 24h auprès de tout client ayant laissé une note insatisfaisante.'],
        ['CRM_118_Permanence_Astreinte_SAV', 'c05', 'calendar_slots', 'Astreintes', 'Planning d’Astreinte Support & Urgences', 'Rotation des référents d’astreinte soir/week-end pour les clients sous SLA 24/7.'],

        // ==================== C06 : AUTOMATISATION, WORKFLOWS, API & INTELLIGENCE IA (20) ====================
        ['Bloc_Workflows_Automation', 'c06', 'workflow_rules', 'No-Code Flow', 'Constructeur de Workflows Conditionnels', 'Règles automatiques Déclencheur → Condition → Action exécutées en temps réel.'],
        ['Bloc_Copilote_IA', 'c06', 'copilot_ai', 'IA Générative', 'Copilote IA Résumé & Stratégie Client', 'Synthèse intelligente de la fiche, détection des risques et rédaction de relance.'],
        ['CRM_121_Redacteur_Email_IA', 'c06', 'copilot_ai', 'IA Copywriting', 'Générateur d’Emails Personnalisés IA', 'Rédaction contextuelle d’emails de suivi, compte-rendu ou relance selon le ton choisi.'],
        ['CRM_122_Prediction_Closing_IA', 'c06', 'scoring_radar', 'IA Forecast', 'Modèle Prédictif de Probabilité Closing', 'Estimation algorithmique des chances de signature basée sur les signaux d’engagement.'],
        ['CRM_123_Analyse_Sentiment_Messages', 'c06', 'kpi_suite', 'NLP Sentiment', 'Analyse de Sentiment des Échanges Clients', 'Détection automatique de tonalité (Positive, Neutre, Tendue) dans les emails et tickets.'],
        ['CRM_124_Transcription_Reunions_IA', 'c06', 'notion_doc', 'Call Summary', 'Transcription & Compte-Rendu Appel IA', 'Extraction structurée des points clés, budget évoqué et objections lors du rendez-vous.'],
        ['CRM_125_Extraction_Next_Steps_IA', 'c06', 'checklist_playbook', 'Action Items', 'Extraction Automatique des Tâches Post-RDV', 'Transformation des engagements pris à l’oral en tâches assignées avec échéance.'],
        ['CRM_126_Webhooks_Entrants_Sortants', 'c06', 'table', 'Webhooks', 'Gestionnaire de Webhooks Temps Réel', 'Points de terminaison HTTPS déclenchés sur événements CRM avec code retour HTTP.'],
        ['CRM_127_Connecteurs_Zapier_Make', 'c06', 'workflow_rules', 'iPaaS Sync', 'Ponts d’Intégration Make, Zapier & n8n', 'Scénarios d’interconnexion actifs avec plus de 1 000 outils métiers externes.'],
        ['CRM_128_Synchronisation_ERP_Compta', 'c06', 'table', 'ERP Sync', 'Synchronisation Bidirectionnelle ERP', 'État des flux clients, articles, stocks et factures entre le CRM et l’ERP central.'],
        ['CRM_129_Alertes_Slack_Teams', 'c06', 'workflow_rules', 'Notifications', 'Notifications Temps Réel Slack & Teams', 'Diffusion automatique des signatures, leads VIP et alertes SLA dans les canaux dédiés.'],
        ['CRM_130_Nettoyage_Auto_Base', 'c06', 'checklist_playbook', 'Hygiène Data', 'Règles d’Auto-Normalisation des Données', 'Formatage automatique des téléphones E.164, majuscules noms et domaines emails.'],
        ['CRM_131_Enrichissement_Web_Auto', 'c06', 'table', 'Clearbit / Pappers', 'Enrichissement Automatique Pappers & Web', 'Ajout instantané de l’effectif, code NAF, CA publié et dirigeants dès saisie d’un domaine.'],
        ['CRM_132_Detection_Anomalies_Pipe', 'c06', 'copilot_ai', 'Audit IA', 'Détecteur d’Anomalies dans le Pipeline', 'Repérage des dates de closing dépassées, montants incohérents ou étapes sautées.'],
        ['CRM_133_Scoring_ICP_Ideal', 'c06', 'scoring_radar', 'ICP Fit', 'Alignement Profil Client Idéal (ICP)', 'Mesure d’adéquation structurelle d’un compte entrant avec votre cible prioritaire.'],
        ['CRM_134_Next_Best_Action_Engine', 'c06', 'copilot_ai', 'Recommandation', 'Moteur Next-Best-Action Commercial', 'Suggestion en temps réel de la meilleure action à mener sur chaque fiche ouverte.'],
        ['CRM_135_Journal_Logs_Automations', 'c06', 'timeline', 'Execution Logs', 'Journal d’Exécution des Automatisations', 'Trace détaillée des workflows déclenchés, succès, variables passées et erreurs.'],
        ['CRM_136_Quotas_Clefs_API', 'c06', 'kpi_suite', 'API Gateway', 'Consommation Quotas API & Latence', 'Volume de requêtes REST consommées, débit minute et disponibilité passerelle.'],
        ['CRM_137_Sandbox_Simulateur_Regles', 'c06', 'calculator', 'Test Sandbox', 'Simulateur d’Impact Règle Métier', 'Estimation du nombre de fiches impactées avant activation d’un workflow en production.'],
        ['CRM_138_Mapping_Champs_Custom', 'c06', 'table', 'Schema Builder', 'Dictionnaire des Champs Personnalisés CRM', 'Gouvernance des propriétés custom, types de données, valeurs obligatoires et formules.'],

        // ==================== C07 : AUTOMOBILE, CONCESSIONS, FLOTTES & ATELIER (22) ====================
        ['Bloc_Parc_Auto_Inventaire', 'c07', 'table', 'Stock VN / VO', 'Inventaire Parc Automobile (VN / VO)', 'Catalogue véhicules en stock : marque, modèle, VIN, immatriculation, km et prix affiché.'],
        ['Bloc_Cycle_Vie_Vehicule', 'c07', 'timeline', 'Cycle Véhicule', 'Échéancier Vie du Véhicule & Alertes', 'Suivi automatique révisions, contrôle technique, fin garantie et échéance LOA/LLD.'],
        ['Bloc_Planning_Essais_Atelier', 'c07', 'calendar_slots', 'Essais & SAV', 'Planning Essais Routiers & Atelier', 'Réservations d’essais commerciaux, entrées mécanique et prêts de véhicules courtoisie.'],
        ['Bloc_Simulateur_Financement_Auto', 'c07', 'calculator', 'LOA / Crédit', 'Simulateur Financement Auto, LOA & LLD', 'Calculateur interactif de mensualité avec prix véhicule, apport, reprise et taux.'],
        ['Bloc_Expertise_Reprise_VO', 'c07', 'scoring_radar', 'Reprise VO', 'Fiche d’Expertise & Cotation Reprise VO', 'Évaluation carrosserie, intérieur, mécanique et frais de remise en état avant offre reprise.'],
        ['CRM_144_Commandes_Vehicules_Neufs', 'c07', 'kanban', 'Commandes VN', 'Suivi Commandes Usine Véhicules Neufs', 'Suivi du châssis de la commande usine jusqu’au transport, arrivage concession et livraison.'],
        ['CRM_145_Preparation_Esthetique_VO', 'c07', 'checklist_playbook', 'Reconditionnement', 'Checklist Reconditionnement & Prépa VO', 'Étapes contrôle 100 points, mécanique, carrosserie, nettoyage et shooting photo parc.'],
        ['CRM_146_Dossiers_Cartes_Grises_SIV', 'c07', 'table', 'SIV / ANTS', 'Gestion Cartes Grises & Immatriculations SIV', 'Suivi des dossiers d’immatriculation, certificats provisoires CPI et taxes régionales.'],
        ['CRM_147_Vehicules_Courtoisie_Pret', 'c07', 'calendar_slots', 'Flotte Prêt', 'Planning des Véhicules de Courtoisie', 'Disponibilité, contrat de prêt, niveau carburant et état retour des véhicules de remplacement.'],
        ['CRM_148_Ordres_Reparation_Atelier', 'c07', 'quote_ledger', 'OR Atelier', 'Ordres de Réparation (OR) & Devis Mécanique', 'Chiffrage pièces d’origine, temps barémé main-d’œuvre et accord client avant travaux.'],
        ['CRM_149_Garanties_Extensions_Auto', 'c07', 'table', 'Garanties Auto', 'Contrats Garantie Constructeur & Extensions', 'Suivi des couvertures 12/24/60 mois, assistance et prises en charge garantie.'],
        ['CRM_150_Flottes_Entreprises_B2B', 'c07', 'table', 'Flottes B2B', 'Gestion Grands Comptes & Flottes Sociétés', 'Parc client B2B, accords-cadres remises constructeurs et renouvellements annuels.'],
        ['CRM_151_Calculateur_TCO_Flotte', 'c07', 'calculator', 'TCO / PRK', 'Simulateur TCO & Prix de Revient Kilométrique', 'Coût complet de détention : loyer, énergie, entretien, pneumatiques et fiscalité TVS.'],
        ['CRM_152_Sinistres_Carrosserie', 'c07', 'kanban', 'Carrosserie', 'Suivi Dossiers Sinistres & Expertise Assurance', 'De la déclaration et passage de l’expert jusqu’aux travaux peinture et restitution.'],
        ['CRM_153_Stock_Pneus_Pieces_Auto', 'c07', 'table', 'Magasin Pièces', 'Magasin Pièces Détachées & Gardiennage Pneus', 'Inventaire références atelier, commandes urgentes et pneus hiver/été en gardiennage.'],
        ['CRM_154_Diffusion_Portails_Auto', 'c07', 'table', 'Multidiffusion', 'Diffusion Annonces LaCentrale & Leboncoin', 'Statut de publication des VO, nombre de vues, appels et leads générés par véhicule.'],
        ['CRM_155_Marge_Par_Vehicule_Vendu', 'c07', 'kpi_suite', 'Marge Unitaire', 'Marge Nette par Véhicule & Périphériques', 'Rentabilité unitaire incluant marge fer, commission financement, gravage et garantie.'],
        ['CRM_156_Fins_Leasing_Rachat', 'c07', 'table', 'Renouvellement', 'Radar Fins de LOA / LLD à J-120', 'Relance proactive des clients en fin de leasing pour réengagement sur nouveau modèle.'],
        ['CRM_157_Bornes_Recharge_VE', 'c07', 'checklist_playbook', 'Électromobilité', 'Accompagnement Véhicule Électrique & Borne', 'Suivi bonus écologique, commande borne IRVE domicile/entreprise et carte de recharge.'],
        ['CRM_158_Livraisons_Cles_En_Main', 'c07', 'calendar_slots', 'Mise en main', 'Planning des Livraisons & Mises en Main', 'Rendez-vous en zone de livraison, dossier complet signé et enquête satisfaction J+3.'],
        ['CRM_159_Carnet_Entretien_Digital', 'c07', 'vault_docs', 'Historique SAV', 'Carnet d’Entretien Numérique & Factures', 'Archive certifiée des interventions réalisées valorisant la revente du véhicule.'],
        ['CRM_160_Rotation_Stock_Parc', 'c07', 'funnel_chart', 'Rotation VO', 'Âge du Stock Parc VO (30 / 60 / 90+ jours)', 'Surveillance de l’immobilisation financière et alertes de réajustement tarifaire.'],

        // ==================== C08 : IMMOBILIER, AGENCES, PROMOTION & GESTION LOCATIVE (22) ====================
        ['Bloc_Portefeuille_Biens', 'c08', 'table', 'Portefeuille', 'Portefeuille Biens Immobiliers (Vente)', 'Fiches biens en commercialisation : typologie, surface, DPE, prix FAI et vendeur.'],
        ['Bloc_Matching_Acquereurs', 'c08', 'scoring_radar', 'Matching IA', 'Rapprochement Automatique Acquéreurs / Biens', 'Croisement instantané budget, secteur, surface et critères clés des acheteurs actifs.'],
        ['Bloc_Mandats_Visites', 'c08', 'calendar_slots', 'Visites', 'Planning des Visites & Comptes-Rendus', 'Organisation des visites biens, bons de visite signés et retours envoyés aux propriétaires.'],
        ['Bloc_Diffusion_Portails', 'c08', 'table', 'Portails Immo', 'Diffusion SeLoger, Leboncoin & Bien’ici', 'Pilotage des multidiffusions d’annonces, remontées en tête et contacts générés.'],
        ['CRM_165_Registre_Mandats_Loi_Hoguet', 'c08', 'table', 'Registre Hoguet', 'Registre Chronologique des Mandats', 'Numérotation légale des mandats exclusifs, semi-exclusifs et simples avec échéances.'],
        ['CRM_166_Estimation_Avis_Valeur', 'c08', 'calculator', 'Estimation DVF', 'Simulateur d’Estimation & Prix au m²', 'Calcul de fourchette d’estimation selon surface pondérée, étage, extérieur et références DVF.'],
        ['CRM_167_Diagnostics_DPE_Dossier', 'c08', 'vault_docs', 'DDT / DPE', 'Dossier Diagnostics Techniques (DPE, Amiante)', 'Contrôle de validité de toutes les pièces obligatoires avant mise en publicité.'],
        ['CRM_168_Offres_Achat_Negociation', 'c08', 'kanban', 'Offres & Négo', 'Suivi des Offres d’Achat & Contre-Offres', 'Gestion des propositions écrites, délais de validité et validation vendeur.'],
        ['CRM_169_Suivi_Notaires_Compromis', 'c08', 'checklist_playbook', 'Compromis → Acte', 'Suivi Dossier Notaire & Conditions Suspensives', 'Jalons SRU 10 jours, obtention offre de prêt, purge préemption mairie et acte authentique.'],
        ['CRM_170_Simulateur_Frais_Notaire_Pret', 'c08', 'calculator', 'Capacité Achat', 'Calculateur Frais de Notaire & Mensualité Prêt', 'Simulation capacité d’emprunt acquéreur, taux d’endettement 35% et frais d’acquisition.'],
        ['CRM_171_Portefeuille_Gestion_Locative', 'c08', 'table', 'Locatif', 'Parc Sous Gestion Locative & Baux', 'Lots gérés, locataires en place, loyer HC/CC, révision IRL et date fin de bail.'],
        ['CRM_172_Solvabilite_Dossier_Locataire', 'c08', 'scoring_radar', 'Scoring Bail', 'Analyse Solvabilité Candidat Locataire', 'Vérification ratio revenus/loyer (> 3x), stabilité contrat, garants Visale ou GLI.'],
        ['CRM_173_Quittances_Appels_Loyers', 'c08', 'quote_ledger', 'Quittances', 'Appels de Loyers, Charges & Quittances', 'Émission mensuelle automatisée des avis d’échéance et quittances après encaissement.'],
        ['CRM_174_Impayes_Locatifs_GLI', 'c08', 'table', 'GLI / Relances', 'Suivi Impayés Locatifs & Déclaration GLI', 'Procédure graduée de relance, mise en demeure et déclaration assurance loyers impayés.'],
        ['CRM_175_Etats_Des_Lieux_EDL', 'c08', 'checklist_playbook', 'Entrée / Sortie', 'États des Lieux contradictoires & Dépôt Garantie', 'Relevés compteurs, état pièce par pièce et calcul de restitution du dépôt de garantie.'],
        ['CRM_176_Travaux_Entretien_Locatif', 'c08', 'kanban', 'Interventions', 'Tickets Travaux & Dépannages Propriétaires', 'Demandes locataires, devis artisans, accord bailleur et imputation locative/propriétaire.'],
        ['CRM_177_Programmes_Neufs_VEFA', 'c08', 'table', 'Promotion VEFA', 'Grille de Commercialisation Lots Neufs (VEFA)', 'Disponibilité des lots par bâtiment/étage, options réservataires et appels de fonds.'],
        ['CRM_178_Pige_Immobiliere_Vendeurs', 'c08', 'table', 'Pige Prospection', 'Pige Immobilière & Prospection Vendeurs', 'Suivi des annonces particuliers identifiées, prises de contact et RDV estimation décrochés.'],
        ['CRM_179_Honoraires_Commissions_Agents', 'c08', 'calculator', 'Honoraires', 'Répartition Honoraires Agence & Négociateurs', 'Calcul part entrée mandat, part sortie vente et commission agent commercial / salarié.'],
        ['CRM_180_Trousseau_Cles_Badges', 'c08', 'table', 'Registre Clés', 'Registre des Clés & Badges en Agence', 'Traçabilité des trousseaux confiés aux négociateurs, diagnostiqueurs ou entreprises.'],
        ['CRM_181_Investisseurs_Rendement', 'c08', 'calculator', 'Rentabilité', 'Simulateur Rendement Locatif Brut & Net', 'Calcul rentabilité brute, nette de charges/taxe foncière et cash-flow mensuel investisseur.'],
        ['CRM_182_Syndic_Assemblees_Copro', 'c08', 'calendar_slots', 'Copropriété', 'Calendrier Assemblées Générales & Conseils', 'Convocations AG, résolutions votées et suivi des appels de fonds travaux copropriété.'],

        // ==================== C09 : BTP, ARTISANS, INGÉNIERIE & CHANTIERS (20) ====================
        ['Bloc_Chiffrage_Ouvrages_BTP', 'c09', 'quote_ledger', 'Déboursé Sec', 'Chiffrage d’Ouvrages, Matériaux & Main-d’Œuvre', 'Devis chantier structuré par lots avec calcul déboursé sec, frais généraux et marge.'],
        ['Bloc_Facturation_Avancement', 'c09', 'okr_quotas', 'Situations', 'Situations de Travaux & Avancement (%)', 'Facturation progressive par lot selon pourcentage d’avancement validé sur chantier.'],
        ['Bloc_Dispatch_Techniciens', 'c09', 'calendar_slots', 'Dispatch Terrain', 'Planning & Dispatch Équipes / Techniciens', 'Affectation journalière des équipes terrain et validation des bons d’intervention.'],
        ['CRM_186_Retenues_Garantie_5pct', 'c09', 'table', 'Retenue 5%', 'Suivi des Retenues de Garantie (5%) & Cautions', 'Échéancier de libération des 5% à 12 mois post-réception ou substitution par caution bancaire.'],
        ['CRM_187_Planning_Chantiers_Lots', 'c09', 'kanban', 'Conducteur Travaux', 'Tableau de Pilotage des Chantiers Actifs', 'Vue globale des chantiers de la préparation jusqu’à la réception sans réserve.'],
        ['CRM_188_Bons_Intervention_SAV', 'c09', 'vault_docs', 'PV & Bons', 'Bons d’Intervention & PV de Réception Signés', 'Centralisation des fiches d’intervention signées sur tablette par le client final.'],
        ['CRM_189_Sous_Traitants_Conformite', 'c09', 'table', 'Sous-Traitance', 'Gestion Sous-Traitants & Vigilance URSSAF', 'Contrôle de validité attestations URSSAF < 6 mois, Kbis, décennale et contrats DC4.'],
        ['CRM_190_Commandes_Fournisseurs_Mat', 'c09', 'table', 'Appro Chantier', 'Commandes Matériaux & Livraisons Chantier', 'Suivi des bons de livraison négoce, reliquats et contrôle des prix facturés vs tarif.'],
        ['CRM_191_Pointage_Heures_Chantier', 'c09', 'table', 'Heures Équipes', 'Feuilles d’Heures & Paniers Repas Équipes', 'Saisie hebdomadaire des heures productives imputées par chantier et indemnités trajet.'],
        ['CRM_192_Parc_Engins_Outillage', 'c09', 'table', 'Matériel & Engins', 'Suivi Parc Véhicules Utilitaires & Outillage', 'Affectation des engins, locations externes (Loxam/Kiloutou) et contrôles VGP obligatoires.'],
        ['CRM_193_Levee_Des_Reserves_OPR', 'c09', 'checklist_playbook', 'OPR / Réserves', 'Liste des Réserves OPR & Levée Avant Livraison', 'Pointage lot par lot des reprises demandées par le maître d’œuvre jusqu’au quitus.'],
        ['CRM_194_Dossiers_DOE_PPSPS', 'c09', 'vault_docs', 'DOE / Sécurité', 'Coffre Dossiers Techniques (DOE, PPSPS, DICT)', 'Documents réglementaires sécurité, déclarations réseaux DICT et plans de recollement.'],
        ['CRM_195_Assurances_Decennales', 'c09', 'vault_docs', 'Décennale', 'Attestations Décennale & RC Professionnelle', 'Attestations par corps d’état prêtes à joindre obligatoirement à chaque devis et facture.'],
        ['CRM_196_Appels_Offres_Marches', 'c09', 'kanban', 'Appels d’Offres', 'Pipeline Appels d’Offres Publics & Privés (DCE)', 'Suivi des dossiers DCE téléchargés, mémoire technique, dépôt pli et attribution marché.'],
        ['CRM_197_Dossiers_MaPrimeRenov_CEE', 'c09', 'table', 'RGE / CEE', 'Suivi Primes CEE & Dossiers MaPrimeRénov’', 'Montage administratif des aides rénovation énergétique, audit RGE et versement prime.'],
        ['CRM_198_Marge_Reelle_Chantier', 'c09', 'calculator', 'Contrôle Gestion', 'Comparateur Budget Vendu vs Coût Réel Chantier', 'Calcul en direct de l’écart heures/matériaux consommés face au chiffrage initial.'],
        ['CRM_199_Contrats_Maintenance_CVC', 'c09', 'calendar_slots', 'Maintenance', 'Visites Préventives Contrats d’Entretien', 'Planification annuelle des entretiens chaudières, climatisations, toitures ou ascenseurs.'],
        ['CRM_200_Stocks_Depot_Camions', 'c09', 'table', 'Stock Dépôt', 'Inventaire Consommables Dépôt & Camionnettes', 'Seuils d’alerte réassort sur les pièces courantes de dépannage embarquées.'],
        ['CRM_201_Compte_Prorata_Avenants', 'c09', 'quote_ledger', 'Travaux Suppl.', 'Devis Travaux Supplémentaires (TS / Avenants)', 'Formalisation et signature immédiate des demandes modificatives en cours de chantier.'],
        ['CRM_202_Synthese_Activite_BTP', 'c09', 'kpi_suite', 'Carnet Commandes', 'Carnet de Commandes BTP & Visibilité Mois', 'Chiffre d’affaires signé restant à produire et nombre de mois de charge sécurisés.'],

        // ==================== C10 : E-COMMERCE, RETAIL, FRANCHISES & FIDÉLITÉ (22) ====================
        ['Bloc_Commandes_Retours', 'c10', 'table', 'OMS Commandes', 'Commandes Omnicanales & Expéditions', 'Flux centralisé des commandes web et boutique, statut transporteur et suivi colis.'],
        ['Bloc_Paniers_Abandonnes', 'c10', 'table', 'Recovery', 'Paniers Abandonnés & Relances Automatiques', 'Paniers non finalisés avec montant, contact identifié et taux de récupération email/SMS.'],
        ['Bloc_Segmentation_RFM', 'c10', 'matrix_grid', 'Matrice RFM', 'Segmentation Clients RFM (VIP, Fidèles, À risque)', 'Classification dynamique selon Récence du dernier achat, Fréquence et Montant cumulé.'],
        ['CRM_206_Programme_Fidelite_Points', 'c10', 'kpi_suite', 'Loyalty Club', 'Programme Fidélité, Points & Paliers VIP', 'Cagnotte points active, taux de réachat membres vs non-membres et paliers Silver/Gold.'],
        ['CRM_207_Gestion_Retours_Echanges', 'c10', 'kanban', 'Reverse Logistics', 'Traitement des Retours, Échanges & Avoirs', 'Suivi de réception colis retour, contrôle état produit, remise en stock ou remboursement.'],
        ['CRM_208_Stocks_Multi_Entrepots', 'c10', 'table', 'Stocks SKU', 'Stocks Temps Réel Multi-Entrepôts & Boutiques', 'Disponibilité par SKU, stock réservé commandes et alertes sous seuil de sécurité.'],
        ['CRM_209_Top_Produits_BestSellers', 'c10', 'funnel_chart', 'Merchandising', 'Classement Best-Sellers & Rotation Produits', 'Analyse des références générant le plus de chiffre d’affaires et de marge nette.'],
        ['CRM_210_Cohortes_LTV_Reachat', 'c10', 'kpi_suite', 'LTV / AOV', 'Valeur Vie Client (LTV) & Panier Moyen (AOV)', 'Suivi du panier moyen, fréquence de réachat à 90 jours et revenu moyen par client.'],
        ['CRM_211_Clients_VIP_Clienteling', 'c10', 'contact360', 'Clienteling', 'Fiche Clienteling Boutique & Préférences Taille', 'Historique d’achats omnicanal, tailles, marques favorites et ventes privées dédiées.'],
        ['CRM_212_Litiges_Transporteurs', 'c10', 'table', 'SAV Livraison', 'Réclamations Colis Perdus / Endommagés', 'Dossiers d’indemnisation ouverts auprès de Colissimo, Chronopost, DHL ou Mondial Relay.'],
        ['CRM_213_Sync_Marketplaces', 'c10', 'table', 'Marketplaces', 'Flux Marketplaces (Amazon, ManoMano, Galeries)', 'État du catalogue diffusé, commandes importées, commissions et note vendeur.'],
        ['CRM_214_Cartes_Cadeaux_CodesPromo', 'c10', 'table', 'Promotions', 'Cartes Cadeaux & Codes Promotionnels Actifs', 'Solde restant sur cartes cadeaux émises et chiffre d’affaires généré par code promo.'],
        ['CRM_215_Simulateur_Bundles_Promos', 'c10', 'calculator', 'Promo Margin', 'Simulateur d’Impact Remise & Offre Bundle', 'Calcul du volume additionnel requis pour compenser une remise promotionnelle (-15%, -20%).'],
        ['CRM_216_Precommandes_Waitlist', 'c10', 'table', 'Back-in-Stock', 'Précommandes & Alertes Retour en Stock', 'Clients inscrits en liste d’attente sur produits épuisés à notifier dès réassort.'],
        ['CRM_217_Performance_Boutiques_POS', 'c10', 'comparison_bench', 'Retail POS', 'Comparatif Performance Points de Vente (POS)', 'CA journalier, indice de vente (UPT), taux de transformation et panier par boutique.'],
        ['CRM_218_Reseau_Franchises_Redevances', 'c10', 'table', 'Franchise', 'Gestion Réseau Franchisés & Royalties', 'CA déclaré par franchisé, calcul automatique des redevances d’enseigne et animation réseau.'],
        ['CRM_219_Avis_Produits_Verifies', 'c10', 'inbox_thread', 'Avis Produits', 'Modération & Réponse aux Avis Produits', 'Notes étoiles par référence, photos clients et réponses publiques du service client.'],
        ['CRM_220_Abonnements_Box_Reassort', 'c10', 'kpi_suite', 'Subscribe & Save', 'Abonnements Réassort Automatique E-commerce', 'Commandes récurrentes programmées, pauses d’abonnement et rétention mensuelle.'],
        ['CRM_221_Influenceurs_Seeding', 'c10', 'table', 'Influence', 'Campagnes Influenceurs & Envois Produits (Seeding)', 'Suivi des dotations envoyées, contenus publiés, codes dédiés et ventes déclenchées.'],
        ['CRM_222_Click_And_Collect_Retraits', 'c10', 'calendar_slots', 'Click & Collect', 'File de Retrait Commandes Click & Collect 2h', 'Commandes préparées en magasin en attente de retrait client au comptoir.'],
        ['CRM_223_Controle_Fraude_Paiements', 'c10', 'checklist_playbook', 'Anti-Fraude', 'Vérification Commandes Sensibles & 3D-Secure', 'Contrôle des commandes à montant inhabituel ou incohérence adresse IP / livraison.'],
        ['CRM_224_Packaging_Eco_Contribution', 'c10', 'table', 'RSE / REP', 'Suivi Emballages & Éco-Contributions Filières', 'Comptabilisation des unités vendues pour déclarations Citeo / éco-organismes.'],

        // ==================== C11 : SANTÉ, BIEN-ÊTRE, CABINETS & SERVICES À LA PERSONNE (20) ====================
        ['Bloc_Dossier_Suivi_Client', 'c11', 'contact360', 'Dossier Suivi', 'Fiche Confidentielle de Suivi Bénéficiaire', 'Synthèse confidentielle des objectifs, préférences, antécédents déclarés et notes de séance.'],
        ['Bloc_Agenda_Rappels_SMS', 'c11', 'calendar_slots', 'RDV & SMS', 'Planning Rendez-vous & Rappels SMS J-1', 'Calendrier des séances avec statut de confirmation et prévention des rendez-vous manqués.'],
        ['Bloc_Parcours_Post_Prestation', 'c11', 'checklist_playbook', 'Post-Séance', 'Protocole de Suivi Post-Prestation', 'Étapes personnalisées d’accompagnement et conseils envoyés après la séance.'],
        ['CRM_228_Planning_Salles_Cabines', 'c11', 'calendar_slots', 'Occupation Salles', 'Affectation des Salles, Cabines & Équipements', 'Optimisation du taux d’occupation des salles et appareils spécialisés par créneau.'],
        ['CRM_229_Consentements_Decharge', 'c11', 'vault_docs', 'Consentement', 'Formulaires de Consentement Éclairé Signés', 'Archivage sécurisé des questionnaires préalables et accords signés par le client.'],
        ['CRM_230_Forfaits_Cures_Seances', 'c11', 'okr_quotas', 'Cartes & Cures', 'Suivi des Forfaits & Séances Décomptées', 'Solde de séances restantes sur les cures 5/10/20 séances et alerte de renouvellement.'],
        ['CRM_231_Devis_Mutuelle_Factures', 'c11', 'quote_ledger', 'Facturation Soin', 'Devis & Notes d’Honoraires Mutuelle', 'Édition instantanée des factures acquittées conformes pour remboursement complémentaire.'],
        ['CRM_232_Liste_Attente_Creneaux', 'c11', 'table', 'Waitlist RDV', 'Liste d’Attente Annulations Dernière Minute', 'Clients prioritaires à contacter immédiatement lorsqu’un créneau se libère.'],
        ['CRM_233_Bilan_Initial_Diagnostic', 'c11', 'scoring_radar', 'Bilan Initial', 'Grille de Bilan Initial & Progression', 'Évaluation structurée sur 4 axes lors de la première séance pour mesurer les progrès.'],
        ['CRM_234_Notes_Seances_Chrono', 'c11', 'timeline', 'Journal Séances', 'Historique Chronologique des Séances', 'Compte-rendu séance après séance, ressenti bénéficiaire et ajustements réalisés.'],
        ['CRM_235_Ventes_Produits_Conseil', 'c11', 'table', 'Vente Comptoir', 'Recommandations & Ventes Produits Complémentaires', 'Produits conseillés en fin de séance, stock comptoir et réachat périodique.'],
        ['CRM_236_Prescripteurs_Reseau_Sante', 'c11', 'table', 'Réseau Pro', 'Carnet de Prescripteurs & Praticiens Partenaires', 'Suivi des orientations croisées et courriers de synthèse adressés aux confrères.'],
        ['CRM_237_NoShow_Absences_Tracker', 'c11', 'table', 'Anti No-Show', 'Suivi des Absences (No-Show) & Acomptes', 'Identification des annulations tardives et gestion des empreintes CB / acomptes réservation.'],
        ['CRM_238_Protocoles_Fiches_Tech', 'c11', 'notion_doc', 'Protocoles', 'Référentiel des Protocoles & Standards Qualité', 'Fiches techniques détaillant la durée, le matériel requis et le déroulé de chaque prestation.'],
        ['CRM_239_Equipe_Remplacants_Planning', 'c11', 'table', 'Intervenants', 'Gestion des Praticiens, Collaborateurs & Rétrocessions', 'Suivi du chiffre réalisé par intervenant et calcul des rétrocessions d’honoraires.'],
        ['CRM_240_Rebooking_Fidelisation', 'c11', 'workflow_rules', 'Rebooking', 'Relances Automatiques de Reprise de RDV', 'Invitation automatique envoyée aux clients n’ayant pas repris rendez-vous depuis 45 jours.'],
        ['CRM_241_Satisfaction_Post_Soin', 'c11', 'kpi_suite', 'Qualité Perçue', 'Évaluation Satisfaction Post-Rendez-vous', 'Note moyenne d’accueil, ponctualité et qualité de la prestation reçue.'],
        ['CRM_242_Services_Domicile_CESU', 'c11', 'calculator', 'Crédit Impôt 50%', 'Simulateur Avantage Fiscal 50% Services à la Personne', 'Calcul immédiat du reste à charge réel client après avance immédiate crédit d’impôt.'],
        ['CRM_243_Hygiene_Maintenance_Materiel', 'c11', 'checklist_playbook', 'Traçabilité', 'Registre Hygiène, Stérilisation & Maintenance', 'Checklist quotidienne réglementaire de contrôle des salles et équipements.'],
        ['CRM_244_Synthese_Activite_Cabinet', 'c11', 'kpi_suite', 'Pilotage Cabinet', 'Taux de Remplissage Agenda & Revenu Moyen / Heure', 'Indicateurs clés de performance hebdomadaire et mensuelle de l’établissement.'],

        // ==================== C12 : FINANCE, CONSEIL, JURIDIQUE & COURTAGE (20) ====================
        ['CRM_245_Dossiers_Missions_Conseil', 'c12', 'kanban', 'Missions', 'Portefeuille Missions & Dossiers Clients', 'Suivi d’avancement des missions de conseil, audit, expertise ou accompagnement juridique.'],
        ['CRM_246_Feuilles_Temps_Facturables', 'c12', 'table', 'Timesheets', 'Temps Passés Facturables & Taux Horaire', 'Relevé des heures par associé/consultant, taux de facturabilité et valorisation en-cours.'],
        ['CRM_247_Lettres_Mission_Mandats', 'c12', 'vault_docs', 'Lettres Mission', 'Lettres de Mission & Conventions d’Honoraires', 'Génération, signature et archivage obligatoire des lettres d’engagement client.'],
        ['CRM_248_Conformite_KYC_LCBFT', 'c12', 'checklist_playbook', 'KYC / LCB-FT', 'Dossier Conformité KYC & Vigilance LCB-FT', 'Identification bénéficiaire effectif, pièce d’identité, origine des fonds et niveau de risque.'],
        ['CRM_249_Simulateur_Credit_Courtage', 'c12', 'calculator', 'Courtage Prêt', 'Simulateur Plan de Financement & Taux TAEG', 'Calcul échéances crédit pro/immo, assurance emprunteur et coût total du financement.'],
        ['CRM_250_Comparateur_Offres_Banques', 'c12', 'comparison_bench', 'Mise en concurrence', 'Comparatif Propositions Bancaires / Assureurs', 'Synthèse côte à côte des taux, garanties, franchises et frais négociés pour le client.'],
        ['CRM_251_Portefeuille_Actifs_AUM', 'c12', 'kpi_suite', 'CGP / AUM', 'Encours Sous Gestion (AUM) & Collecte Nette', 'Valorisation consolidée des contrats assurance-vie, PER, SCPI et comptes-titres suivis.'],
        ['CRM_252_Profil_Risque_Investisseur', 'c12', 'scoring_radar', 'MIF2 / DDA', 'Questionnaire Profil de Risque & Horizon (MIF2)', 'Détermination réglementaire du profil Prudent, Équilibré ou Dynamique et tolérance perte.'],
        ['CRM_253_Echeances_Fiscales_Legales', 'c12', 'calendar_slots', 'Calendrier Légal', 'Échéancier Fiscal, Bilans & Assemblées Annuelles', 'Dates limites déclarations TVA, IS, liasses fiscales et dépôt des comptes au greffe.'],
        ['CRM_254_Suivi_Sinistres_Assurance', 'c12', 'kanban', 'Sinistres', 'Gestion des Sinistres & Indemnisations Courtage', 'Suivi de déclaration compagnie, expertise contradictoire et versement indemnité client.'],
        ['CRM_255_Honoraires_Retainers_Succes', 'c12', 'quote_ledger', 'Honoraires', 'Facturation Provisions, Retainers & Success Fees', 'Gestion combinée des provisions mensuelles fixes et honoraires de résultat au closing.'],
        ['CRM_256_Livrables_Jalons_Audit', 'c12', 'checklist_playbook', 'Livrables', 'Suivi des Livrables & Comités de Pilotage', 'Validation des rapports d’étape, mémos d’audit et présentations comité client.'],
        ['CRM_257_Verification_Conflit_Interets', 'c12', 'table', 'Déontologie', 'Contrôle Préalable de Conflit d’Intérêts', 'Vérification croisée des parties adverses et mandats historiques avant ouverture dossier.'],
        ['CRM_258_Renouvellement_Polices_IARD', 'c12', 'table', 'Polices Annuelles', 'Échéancier Renouvellements Contrats & Résiliation', 'Anticipation loi Chatel / Hamon et renégociation annuelle des contrats d’assurance.'],
        ['CRM_259_Commissions_Compagnies_Encours', 'c12', 'table', 'Rétrocessions', 'Suivi Commissions Apporteurs & Encours Compagnies', 'Pointage des bordereaux de commissions versées par les partenaires financiers.'],
        ['CRM_260_DataRoom_Pieces_Dossier', 'c12', 'vault_docs', 'Data Room', 'Data Room Client & Pièces Justificatives', 'Collecte structurée bilans 3 ans, statuts, relevés bancaires et contrats clés.'],
        ['CRM_261_Rentabilite_Par_Dossier', 'c12', 'calculator', 'Marge Mission', 'Analyse Rentabilité Forfait vs Temps Passé', 'Comparaison des honoraires facturés face au coût chargé des heures collaborateurs.'],
        ['CRM_262_Veille_Reglementaire_Impact', 'c12', 'notion_doc', 'Note Veille', 'Flash Réglementaire & Clients Impactés', 'Rédaction de notes d’alerte juridique/fiscale à diffuser aux clients concernés.'],
        ['CRM_263_Mandats_Recherche_M_A', 'c12', 'kanban', 'M&A / Cession', 'Pipeline Cibles d’Acquisition / Cession (M&A)', 'De l’envoi du Teaser anonymisé et NDA jusqu’à la LOI, Due Diligence et Closing.'],
        ['CRM_264_Archivage_Legal_Scelle', 'c12', 'vault_docs', 'Archive 10 ans', 'Registre d’Archivage Légal Décennal', 'Conservation horodatée des dossiers clôturés conformément aux obligations ordinales.'],

        // ==================== C13 : RH, RECRUTEMENT (ATS), STAFFING & FORMATION (20) ====================
        ['CRM_265_Pipeline_Candidats_ATS', 'c13', 'kanban', 'ATS Recrutement', 'Pipeline Candidats (ATS) par Étape', 'Suivi visuel des candidatures : Sourcing, Qualification, Entretien Client, Offre et Embauché.'],
        ['CRM_266_Vivier_Talents_CVtheque', 'c13', 'table', 'CVthèque', 'Vivier de Talents Qualifiés & Disponibilité', 'Base segmentée par métier, séniorité, prétentions salariales, préavis et mobilité.'],
        ['CRM_267_Mandats_Recrutement_Clients', 'c13', 'table', 'Chasse B2B', 'Postes Ouverts & Mandats Clients (Cabinet)', 'Suivi des missions de recrutement confiées, honoraires (% package) et exclusivité.'],
        ['CRM_268_Scorecard_Entretien_Candidat', 'c13', 'scoring_radar', 'Scorecard RH', 'Grille d’Évaluation Structurée d’Entretien', 'Notation objective Compétences techniques, Soft skills, Culture fit et Motivation.'],
        ['CRM_269_Diffusion_Offres_Jobboards', 'c13', 'table', 'Jobboards', 'Multidiffusion Offres (LinkedIn, Welcome, Indeed)', 'Volume de candidatures reçues et taux de profils qualifiés par canal de sourcing.'],
        ['CRM_270_Simulateur_Proposition_Salariale', 'c13', 'calculator', 'Package Offre', 'Simulateur Package Salarial & Coût Employeur', 'Calcul brut annuel, variable, avantages, net estimé et coût total chargé entreprise.'],
        ['CRM_271_Onboarding_Collaborateur_RH', 'c13', 'checklist_playbook', 'Onboarding RH', 'Parcours d’Intégration Nouveau Collaborateur', 'Checklist DPAE, contrat signé, matériel IT, accès outils et points d’étonnement J+30.'],
        ['CRM_272_Suivi_Periode_Essai_Garantie', 'c13', 'calendar_slots', 'Période d’Essai', 'Échéancier Périodes d’Essai & Garantie Remplacement', 'Alertes à J-15 avant fin de période d’essai ou fin de clause garantie cabinet.'],
        ['CRM_273_Catalogue_Formations_Qualiopi', 'c13', 'table', 'Qualiopi', 'Catalogue Programmes de Formation & Sessions', 'Référentiel des parcours, durée heures, objectifs pédagogiques, tarif inter/intra et prérequis.'],
        ['CRM_274_Dossiers_Financement_OPCO_CPF', 'c13', 'kanban', 'OPCO / CPF', 'Suivi Prises en Charge OPCO, CPF & France Travail', 'De la convention de formation envoyée jusqu’à l’accord de financement et subrogation.'],
        ['CRM_275_Emargement_Presences_Session', 'c13', 'checklist_playbook', 'Assiduité', 'Feuilles d’Émargement & Certificats Réalisation', 'Pointage demi-journée par stagiaire indispensable à la facturation OPCO.'],
        ['CRM_276_Evaluations_Chaud_Froid_Qualiopi', 'c13', 'kpi_suite', 'Indicateur 30', 'Évaluations Stagiaires à Chaud & à Froid', 'Scores de satisfaction pédagogique et atteinte des objectifs conformes audit Qualiopi.'],
        ['CRM_277_Habilitations_Certifications', 'c13', 'table', 'Habilitations', 'Suivi Validité Certificats & Habilitations (CACES/SST)', 'Alertes automatiques de recyclage obligatoire avant expiration des habilitations équipes.'],
        ['CRM_278_Planning_Formateurs_Salles', 'c13', 'calendar_slots', 'Intervenants', 'Planning des Formateurs & Salles Virtuelles/Présentiel', 'Affectation des formateurs internes/sous-traitants et liens classes virtuelles.'],
        ['CRM_279_Facturation_Honoraires_Placement', 'c13', 'quote_ledger', 'Facturation Cabinet', 'Facturation Acomptes Mandat & Succès Embauche', 'Échéancier d’honoraires cabinet recrutement (1/3 mandat, 1/3 shortlist, 1/3 entrée).'],
        ['CRM_280_Missions_Interim_Delegation', 'c13', 'table', 'Staffing / Intérim', 'Contrats de Mission Intérim & Relevés d’Heures', 'Gestion des intérimaires en poste, coefficients de facturation et renouvellements.'],
        ['CRM_281_Entretiens_Annuels_Pro', 'c13', 'table', 'Campagne EAE', 'Suivi des Entretiens Annuels & Professionnels', 'Avancement de la campagne d’entretiens obligatoires et souhaits d’évolution recueillis.'],
        ['CRM_282_Programme_Cooptation_Interne', 'c13', 'table', 'Cooptation', 'Suivi des Cooptations & Primes Collaborateurs', 'Candidats recommandés en interne et versement prime après validation période d’essai.'],
        ['CRM_283_Dossier_Preuves_Audit_Qualiopi', 'c13', 'vault_docs', 'Audit Qualiopi', 'Coffre des Preuves des 7 Critères Qualiopi', 'Centralisation des conventions, programmes, CV formateurs et réclamations pour l’auditeur.'],
        ['CRM_284_KPI_Recrutement_TimeToHire', 'c13', 'kpi_suite', 'RH Analytics', 'Time-to-Hire & Taux d’Acceptation des Offres', 'Délai moyen de recrutement en jours et coût moyen par embauche réussie.'],

        // ==================== C14 : HÔTELLERIE, RESTAURATION, ÉVÉNEMENTIEL & ASSOCIATIONS (20) ====================
        ['Bloc_Preferences_Invite', 'c14', 'contact360', 'Guest Profile', 'Fiche Préférences Invité VIP & Séjours', 'Mémorisation des habitudes client : allergies, chambre favorite, accueil VIP et historique.'],
        ['Bloc_Dons_Adhesions_Fiscaux', 'c14', 'table', 'Dons & Cerfa', 'Gestion Cotisations, Dons & Reçus Fiscaux', 'Suivi des adhérents, donateurs récurrents et statut d’émission des reçus fiscaux Cerfa.'],
        ['CRM_287_Reservations_Allotements_Groupes', 'c14', 'table', 'Groupes & MICE', 'Réservations Groupes & Allotements Chambres', 'Gestion des blocs chambres séminaires, rooming-list et dates de release contractuelles.'],
        ['CRM_288_Devis_Seminaires_Banquets', 'c14', 'quote_ledger', 'Devis Event', 'Chiffrage Séminaires, Mariages & Banquets', 'Forfait journée d’étude, location salon, restauration par convive et équipement audiovisuel.'],
        ['CRM_289_Feuille_De_Fonction_BEO', 'c14', 'notion_doc', 'BEO Opérations', 'Feuille de Fonction Événement (Banquet Event Order)', 'Brief minute par minute pour la cuisine, la salle, la réception et la régie technique.'],
        ['CRM_290_Occupation_Salons_Espaces', 'c14', 'calendar_slots', 'Salons & Salles', 'Planning d’Occupation des Salons & Espaces', 'Disponibilité des salles de réception, configuration (Théâtre, U, Cocktail) et jauge pax.'],
        ['CRM_291_Prestataires_Event_Tech', 'c14', 'comparison_bench', 'Prestataires', 'Référentiel Prestataires (Traiteur, Son, Sécurité)', 'Comparatif tarifs, assurances RC et notes qualité des partenaires événementiels.'],
        ['CRM_292_Billetterie_Inscriptions_Participants', 'c14', 'table', 'Billetterie', 'Inscriptions Participants & Catégories Pass', 'Liste des inscrits (Early Bird, Standard, VIP, Presse) et recettes billetterie temps réel.'],
        ['CRM_293_Checkin_Accueil_JourJ', 'c14', 'checklist_playbook', 'Jour J / Accueil', 'Checklist Exploitation & Check-in Jour J', 'Contrôle ouverture portes, signalétique, badges VIP, briefing sécurité et accueil.'],
        ['CRM_294_Sponsors_Mecenes_Partenariats', 'c14', 'kanban', 'Sponsoring', 'Pipeline Sponsors, Exposants & Mécènes', 'Prospection des partenaires financiers, packs visibilité Gold/Silver et conventions signées.'],
        ['CRM_295_Contreparties_Sponsors_Suivi', 'c14', 'checklist_playbook', 'Livrables Sponsors', 'Suivi des Contreparties Promises aux Sponsors', 'Vérification logo supports, stands, prises de parole et places VIP délivrées.'],
        ['CRM_296_Campagne_Adhesions_Annuelles', 'c14', 'kpi_suite', 'Adhérents', 'Tableau de Bord Campagne d’Adhésions', 'Nombre de membres à jour de cotisation, taux de réadhésion et nouveaux inscrits.'],
        ['CRM_297_Edition_Recus_Cerfa_Lot', 'c14', 'vault_docs', 'Reçus Cerfa', 'Coffre des Reçus Fiscaux Émis (66% / 75%)', 'Archivage numéroté des reçus fiscaux annuels envoyés aux particuliers et entreprises.'],
        ['CRM_298_Planning_Benevoles_Staff', 'c14', 'calendar_slots', 'Bénévoles', 'Affectation des Bénévoles & Créneaux Missions', 'Répartition des postes accueil, buvette, logistique et encadrement par créneau horaire.'],
        ['CRM_299_Dossiers_Subventions_Publiques', 'c14', 'kanban', 'Subventions', 'Suivi des Demandes de Subventions & Appels à Projets', 'Dépôt dossiers Mairie/Région/État, commissions votées, acomptes et bilans justificatifs.'],
        ['CRM_300_Conciergerie_Demandes_VIP', 'c14', 'inbox_thread', 'Conciergerie', 'Registre Conciergerie & Demandes Spéciales', 'Transferts privés, réservations tables étoilées et attentions personnalisées en chambre.'],
        ['CRM_301_Retroplanning_Evenement_J90', 'c14', 'checklist_playbook', 'Rétroplanning', 'Rétroplanning Directeur d’Événement (J-90 à J+7)', 'Jalons critiques communication, prestataires, autorisations et débriefing financier.'],
        ['CRM_302_Budget_Rentabilite_Event', 'c14', 'calculator', 'Point Mort Event', 'Simulateur Point Mort & Marge Événement', 'Calcul du seuil de rentabilité en nombre de participants selon coûts fixes et variables.'],
        ['CRM_303_Reservations_Tables_Service', 'c14', 'calendar_slots', 'Couverts', 'Cahier de Réservations Services Midi & Soir', 'Gestion des couverts réservés, tables VIP, anniversaires et empreintes bancaires groupe.'],
        ['CRM_304_Satisfaction_Sejour_Event', 'c14', 'scoring_radar', 'Avis Séjour', 'Évaluation Expérience Invités & Participants', 'Notes détaillées Accueil, Cadre, Restauration et Recommandation post-événement.'],

        // ==================== C15 : LOGISTIQUE, INDUSTRIE, B2B WHOLESALE & SUPPLY CHAIN (20) ====================
        ['CRM_305_Comptes_Distributeurs_B2B', 'c15', 'table', 'Wholesale B2B', 'Réseau Distributeurs, Revendeurs & Grossistes', 'Suivi des comptes revendeurs actifs, encours crédit autorisé et objectifs annuels.'],
        ['CRM_306_Grilles_Franco_Remises_Pro', 'c15', 'calculator', 'Franco & Paliers', 'Calculateur Franco de Port & Remise Palette', 'Optimisation commande revendeur selon seuil franco transport et remise colissage.'],
        ['CRM_307_Commandes_Reassort_EDI', 'c15', 'kanban', 'Commandes B2B', 'Flux Commandes Réassort B2B & Préparation', 'De la réception commande EDI/Portail Pro jusqu’au colisage palette et remise transporteur.'],
        ['CRM_308_Suivi_Expeditions_Palettes', 'c15', 'table', 'Transport TMS', 'Tracking Expéditions Affrètement & Messagerie', 'Suivi récépissés transport, nombre de palettes, transporteur, ETA et preuve livraison (POD).'],
        ['CRM_309_Litiges_Avaries_Transport', 'c15', 'table', 'Réserves POD', 'Dossiers Litiges Transport, Casse & Manquants', 'Réserves émises sur lettre de voiture CMR, courriers recommandés 72h et avoirs/indemnités.'],
        ['CRM_310_Contrats_Cadres_Industrie', 'c15', 'vault_docs', 'Contrats Cadres', 'Accords-Cadres Annuels & Cahiers des Charges', 'Contrats d’approvisionnement pluriannuels, clauses d’indexation matières et pénalités.'],
        ['CRM_311_Previsions_Appro_Forecast', 'c15', 'funnel_chart', 'S&OP Forecast', 'Prévisions de Commandes Clients (Rolling Forecast)', 'Visibilité à 3 et 6 mois des besoins clients pour ajuster la planification industrielle.'],
        ['CRM_312_Scoring_Fournisseurs_SRM', 'c15', 'scoring_radar', 'Scoring SRM', 'Évaluation Performance Fournisseurs Stratégiques', 'Notation Qualité, Respect des délais (OTD), Compétitivité prix et Réactivité SAV.'],
        ['CRM_313_Controle_Qualite_Reception', 'c15', 'checklist_playbook', 'Qualité ISO', 'Fiche Contrôle Qualité Réception & Non-Conformités', 'Inspection échantillonnage à quai, fiches 8D de non-conformité et blocage lot.'],
        ['CRM_314_Tracabilite_Lots_Series', 'c15', 'table', 'Traçabilité Lot', 'Registre de Traçabilité Numéros de Lot & Série', 'Lien complet lot matière première → ordre de fabrication → clients livrés (rappel rapide).'],
        ['CRM_315_Douanes_Incoterms_Export', 'c15', 'vault_docs', 'Export / Douane', 'Dossiers Export, Incoterms & Certificats Origine', 'Packing lists, factures proforma, EUR.1, DAU et conformité Incoterms 2020.'],
        ['CRM_316_Planning_Quais_Chargement', 'c15', 'calendar_slots', 'RDV Quais', 'Planning des Rendez-vous Quais Chargement / Réception', ' Régulation des créneaux transporteurs sur les quais pour supprimer les temps d’attente.'],
        ['CRM_317_Simulateur_Cout_Fret_Carburant', 'c15', 'calculator', 'Fret & Pied', 'Calculateur Coût Transport & Surcharge Gazole', 'Estimation coût logistique selon poids taxable, zone tarifaire et indice CNR carburant.'],
        ['CRM_318_Catalogue_Pieces_Rechange_B2B', 'c15', 'table', 'Spare Parts', 'Catalogue Pièces Détachées & Éclatés Machines', 'Références pièces d’usure critiques, délais d’approvisionnement et machines installées.'],
        ['CRM_319_Suivi_Echantillons_Prototypes', 'c15', 'kanban', 'Échantillons', 'Envoi d’Échantillons & Homologation Technique', 'Suivi des prototypes envoyés aux bureaux d’études clients jusqu’à validation série.'],
        ['CRM_320_Appels_Offres_Transport', 'c15', 'comparison_bench', 'Benchmark Fret', 'Comparateur Cotations Transporteurs & Transitaires', 'Mise en concurrence annuelle sur les lignes régulières routières, maritimes et aériennes.'],
        ['CRM_321_Consignes_Palettes_Europe', 'c15', 'table', 'Dette Palettes', 'Comptabilité Palettes Europe & Emballages Consignés', 'Solde palettes EUR/EPAL dues par transporteur et par entrepôt client.'],
        ['CRM_322_Indicateur_OTIF_Service', 'c15', 'kpi_suite', 'OTIF / Taux Svc', 'Taux de Service Logistique OTIF (On-Time In-Full)', 'Mesure du pourcentage de commandes livrées complètes et à l’heure promise.'],
        ['CRM_323_Parc_Machines_Installees', 'c15', 'table', 'Base Installée', 'Parc Machines Installées Chez les Clients', 'Inventaire des équipements vendus en service, version firmware et contrat préventif.'],
        ['CRM_324_EDI_Portail_B2B_Monitoring', 'c15', 'workflow_rules', 'Flux EDI', 'Supervision des Flux Commandes EDI & API B2B', 'Surveillance automatique de l’intégration des commandes ORDERS et avis d’expédition DESADV.'],

        // ==================== C16 : PILOTAGE DIRECTION, ANALYTIQUE & NOTION STRATEGY MAP (22) ====================
        ['Bloc_KPI_Counter', 'c16', 'kpi_suite', 'KPI Live', 'Compteur KPI Exécutif & Variation', 'Carte métrique haute lisibilité affichant un indicateur clé, sa cible et son évolution %.'],
        ['Bloc_Coffre_Documents', 'c16', 'vault_docs', 'Coffre Docs', 'Coffre-Fort Documents Stratégiques & PDF', 'Espace centralisé pour contrats, présentations, RIB, pièces légales et annexes.'],
        ['CRM_327_Cockpit_CEO_Synthese', 'c16', 'kpi_suite', 'Vue Direction', 'Synthèse Exécutive Direction Générale (CEO)', 'Vue consolidée CA signé, trésorerie client, pipeline pondéré et NPS global.'],
        ['CRM_328_Objectifs_OKR_Entreprise', 'c16', 'okr_quotas', 'OKR Trimestre', 'Pilotage des OKR Stratégiques Trimestriels', 'Alignement des Objectifs et Key Results chiffrés entre Ventes, Marketing, Produit et CS.'],
        ['CRM_329_Matrice_Eisenhower_Direction', 'c16', 'matrix_grid', 'Arbitrage', 'Matrice d’Arbitrage Stratégique (Impact / Urgence)', 'Priorisation visuelle des chantiers structurants de croissance et d’organisation.'],
        ['CRM_330_Matrice_BCG_Portefeuille', 'c16', 'matrix_grid', 'Portefeuille Offres', 'Matrice BCG des Offres (Stars, Vaches à lait, Dilemmes)', 'Positionnement stratégique des gammes selon leur croissance et part de marché relative.'],
        ['CRM_331_Note_Strategique_Notion', 'c16', 'notion_doc', 'Doc Notion', 'Document Stratégique & Directive Notion', 'Bloc éditorial riche avec bandeau callout pour documenter la stratégie directement sur la map.'],
        ['CRM_332_PostIt_Memo_Architecture', 'c16', 'notion_doc', 'Mémo Map', 'Mémo d’Architecture & Consignes d’Équipe', 'Encart visuel d’annotation rapide posé à côté d’un groupe de blocs sur le canevas 2D.'],
        ['CRM_333_Checklist_Lancement_Offre', 'c16', 'checklist_playbook', 'Go-To-Market', 'Checklist Go-To-Market Lancement Nouvelle Offre', 'Coordination Pricing, Sales Enablement, Landing Page, Support et Facturation.'],
        ['CRM_334_Simulateur_Scenarios_Croissance', 'c16', 'calculator', 'Plan 12 Mois', 'Simulateur Scénarios Budget (Prudent / Central / Ambitieux)', 'Projection instantanée du chiffre d’affaires et de la marge selon hypothèses de conversion.'],
        ['CRM_335_Cohortes_Retention_12Mois', 'c16', 'funnel_chart', 'Cohortes', 'Courbe de Rétention Clients à 3, 6 et 12 Mois', 'Suivi de la fidélité dans le temps des cohortes acquises chaque trimestre.'],
        ['CRM_336_Funnel_Bout_En_Bout_RevOps', 'c16', 'funnel_chart', 'Full Funnel', 'Entonnoir RevOps Complet (Visiteur → MQL → SQL → Client)', 'Identification immédiate du goulot d’étranglement principal dans la chaîne de revenu.'],
        ['CRM_337_Repartition_CA_Par_Secteur', 'c16', 'table', 'Mix Sectoriel', 'Répartition du Chiffre d’Affaires par Industrie', 'Poids de chaque verticale cliente dans le revenu total et panier moyen associé.'],
        ['CRM_338_Repartition_CA_Geographique', 'c16', 'table', 'Mix Régions', 'Performance Commerciale par Région / Pays', 'Ventilation géographique des ventes, pénétration marché et croissance régionale.'],
        ['CRM_339_Analyse_Pareto_80_20', 'c16', 'funnel_chart', 'Concentration', 'Analyse Pareto 80/20 & Risque Dépendance Client', 'Mesure de la part de CA portée par le Top 5 et Top 20 clients pour sécuriser le risque.'],
        ['CRM_340_Hub_Liens_Outils_Metiers', 'c16', 'table', 'Ressources', 'Portail de Liens & Ressources Internes Équipe', 'Accès centralisé aux espaces Figma, Drive, Notion, Data Studio et outils métiers liés.'],
        ['CRM_341_Chronologie_Roadmap_Annuelle', 'c16', 'timeline', 'Roadmap', 'Feuille de Route Stratégique & Jalons Annuels', 'Frise chronologique des lancements, recrutements clés et objectifs financiers de l’année.'],
        ['CRM_342_Journal_Decisions_CODIR', 'c16', 'timeline', 'Décisions CODIR', 'Registre des Décisions du Comité de Direction', 'Traçabilité claire des décisions actées, propriétaire désigné et date de revue d’impact.'],
        ['CRM_343_Benchmark_Pricing_Offres', 'c16', 'comparison_bench', 'Architecture Prix', 'Matrice d’Architecture Tarifaire (Starter / Pro / Enterprise)', 'Comparaison structurée des paliers d’offre, limites incluses et valeur perçue.'],
        ['CRM_344_Audit_Qualite_CRM_Global', 'c16', 'scoring_radar', 'Score RevOps', 'Indice de Maturité & Complétude du CRM', 'Audit global sur la qualité de saisie, fraîcheur du pipeline, automatisation et adoption.'],
        ['CRM_345_Playbook_Crise_Escalade', 'c16', 'checklist_playbook', 'Gestion Crise', 'Protocole de Gestion de Crise Client Grand Compte', 'Cellule de réponse rapide, communication exécutive et plan de remédiation sous 24h.'],
        ['CRM_346_Synthese_Flux_Strategiques', 'c16', 'notion_doc', 'Architecture Map', 'Légende & Guide de Lecture de la Map CRM', 'Documentation de l’architecture des flux entre les pôles Acquisition, Vente, Finance et SAV.']
    ];

    const BLOCKS = RAW_SPECS.map((spec, idx) => {
        const [type, catId, archetype, sub, title, desc] = spec;
        const sz = ARCHETYPE_SIZES[archetype] || { w: 480, h: 320 };
        const def = {
            type,
            catId,
            archetype,
            sub,
            title,
            desc,
            defaultW: sz.w,
            defaultH: sz.h,
            defaultCols: sz.w >= 650 ? 12 : (sz.w >= 480 ? 6 : 4),
            configFields: ['En-tête & Métriques', 'Actions rapides', 'Filtres & Recherche', 'Pied de synthèse']
        };
        def.defaultData = () => seedForBlock(def, idx);
        return def;
    });

    const BLOCK_MAP = Object.create(null);
    BLOCKS.forEach(b => { BLOCK_MAP[b.type] = b; });

    /* ==========================================================================
       8 TEMPLATES DE MAPS STRATÉGIQUES 2D PRÉ-ARCHITECTURÉES
       Chaque map inclut :
       - Zones stratégiques d'arrière-plan (x, y, w, h, title, tint)
       - Blocs positionnés et calibrés (type, x, y, w, h)
       - Connecteurs stratégiques orientés (fromIdx, toIdx, label)
       ========================================================================== */
    const TEMPLATES = [
        {
            id: 'b2b_revops',
            name: 'CRM Vente B2B & RevOps',
            icon: '🏢',
            zones: [
                { title: 'ZONE 01 · ACQUISITION & COMPTES 360°', x: 40, y: 40, w: 530, h: 760, tint: 'rgba(37, 99, 235, 0.045)', border: '#93C5FD' },
                { title: 'ZONE 02 · PIPELINE, QUALIFICATION & CLOSING', x: 600, y: 40, w: 780, h: 760, tint: 'rgba(79, 70, 229, 0.045)', border: '#A5B4FC' },
                { title: 'ZONE 03 · DEVIS, CONTRATS & REVENUS RÉCURRENTS', x: 1410, y: 40, w: 640, h: 760, tint: 'rgba(5, 150, 105, 0.045)', border: '#6EE7B7' }
            ],
            blocks: [
                { type: 'Bloc_Fiche_Contact_360', x: 64, y: 96, w: 480, h: 320 },
                { type: 'Bloc_Timeline_Interactions', x: 64, y: 440, w: 480, h: 330 },
                { type: 'Bloc_Pipeline_Kanban', x: 624, y: 96, w: 730, h: 350 },
                { type: 'Bloc_Score_Lead_IA', x: 624, y: 470, w: 350, h: 300 },
                { type: 'Bloc_Copilote_IA', x: 994, y: 470, w: 360, h: 300 },
                { type: 'Bloc_Abonnements_Recurrence', x: 1434, y: 96, w: 590, h: 230 },
                { type: 'Bloc_Devis_Factures', x: 1434, y: 350, w: 590, h: 420 }
            ],
            links: [
                { fromIdx: 0, toIdx: 2, label: 'Qualifie en Deal' },
                { fromIdx: 3, toIdx: 2, label: 'Score IA' },
                { fromIdx: 2, toIdx: 6, label: 'Génère Devis' },
                { fromIdx: 6, toIdx: 5, label: 'Active MRR' }
            ]
        },
        {
            id: 'immo_agence',
            name: 'Agence Immobilière & Locatif',
            icon: '🏛️',
            zones: [
                { title: 'ZONE 01 · PORTEFEUILLE BIENS & MANDATS', x: 40, y: 40, w: 660, h: 750, tint: 'rgba(22, 163, 74, 0.045)', border: '#86EFAC' },
                { title: 'ZONE 02 · MATCHING ACQUÉREURS & VISITES', x: 730, y: 40, w: 560, h: 750, tint: 'rgba(37, 99, 235, 0.045)', border: '#93C5FD' },
                { title: 'ZONE 03 · COMPROMIS, FINANCEMENT & QUITTANCES', x: 1320, y: 40, w: 600, h: 750, tint: 'rgba(217, 119, 6, 0.045)', border: '#FCD34D' }
            ],
            blocks: [
                { type: 'Bloc_Portefeuille_Biens', x: 64, y: 96, w: 612, h: 330 },
                { type: 'Bloc_Diffusion_Portails', x: 64, y: 450, w: 612, h: 310 },
                { type: 'Bloc_Matching_Acquereurs', x: 754, y: 96, w: 512, h: 320 },
                { type: 'Bloc_Mandats_Visites', x: 754, y: 440, w: 512, h: 320 },
                { type: 'CRM_170_Simulateur_Frais_Notaire_Pret', x: 1344, y: 96, w: 552, h: 320 },
                { type: 'CRM_169_Suivi_Notaires_Compromis', x: 1344, y: 440, w: 552, h: 320 }
            ],
            links: [
                { fromIdx: 0, toIdx: 2, label: 'Croisement critères' },
                { fromIdx: 2, toIdx: 3, label: 'Planifie visite' },
                { fromIdx: 3, toIdx: 5, label: 'Offre & Compromis' }
            ]
        },
        {
            id: 'concession_auto',
            name: 'Concession Auto & Flottes',
            icon: '🚘',
            zones: [
                { title: 'ZONE 01 · PARC VN/VO & EXPERTISE REPRISE', x: 40, y: 40, w: 660, h: 750, tint: 'rgba(2, 132, 199, 0.045)', border: '#7DD3FC' },
                { title: 'ZONE 02 · ESSAIS, FINANCEMENT LOA & CLOSING', x: 730, y: 40, w: 560, h: 750, tint: 'rgba(37, 99, 235, 0.045)', border: '#93C5FD' },
                { title: 'ZONE 03 · ATELIER, CYCLE DE VIE & LIVRAISON', x: 1320, y: 40, w: 600, h: 750, tint: 'rgba(5, 150, 105, 0.045)', border: '#6EE7B7' }
            ],
            blocks: [
                { type: 'Bloc_Parc_Auto_Inventaire', x: 64, y: 96, w: 612, h: 330 },
                { type: 'Bloc_Expertise_Reprise_VO', x: 64, y: 450, w: 612, h: 310 },
                { type: 'Bloc_Simulateur_Financement_Auto', x: 754, y: 96, w: 512, h: 330 },
                { type: 'Bloc_Planning_Essais_Atelier', x: 754, y: 450, w: 512, h: 310 },
                { type: 'CRM_148_Ordres_Reparation_Atelier', x: 1344, y: 96, w: 552, h: 330 },
                { type: 'Bloc_Cycle_Vie_Vehicule', x: 1344, y: 450, w: 552, h: 310 }
            ],
            links: [
                { fromIdx: 0, toIdx: 2, label: 'Simulation LOA' },
                { fromIdx: 1, toIdx: 2, label: 'Apport Reprise' },
                { fromIdx: 2, toIdx: 5, label: 'Suivi Après-Vente' }
            ]
        },
        {
            id: 'btp_chantiers',
            name: 'BTP, Ingénierie & Chantiers',
            icon: '🏗️',
            zones: [
                { title: 'ZONE 01 · ÉTUDES, APPELS D’OFFRES & CHIFFRAGE', x: 40, y: 40, w: 640, h: 750, tint: 'rgba(217, 119, 6, 0.05)', border: '#FCD34D' },
                { title: 'ZONE 02 · EXÉCUTION CHANTIER & DISPATCH TERRAIN', x: 710, y: 40, w: 620, h: 750, tint: 'rgba(37, 99, 235, 0.045)', border: '#93C5FD' },
                { title: 'ZONE 03 · SITUATIONS, MARGE & RÉCEPTION', x: 1360, y: 40, w: 580, h: 750, tint: 'rgba(5, 150, 105, 0.045)', border: '#6EE7B7' }
            ],
            blocks: [
                { type: 'Bloc_Chiffrage_Ouvrages_BTP', x: 64, y: 96, w: 592, h: 340 },
                { type: 'CRM_189_Sous_Traitants_Conformite', x: 64, y: 460, w: 592, h: 300 },
                { type: 'Bloc_Dispatch_Techniciens', x: 734, y: 96, w: 572, h: 330 },
                { type: 'CRM_193_Levee_Des_Reserves_OPR', x: 734, y: 450, w: 572, h: 310 },
                { type: 'Bloc_Facturation_Avancement', x: 1384, y: 96, w: 532, h: 320 },
                { type: 'CRM_198_Marge_Reelle_Chantier', x: 1384, y: 440, w: 532, h: 320 }
            ],
            links: [
                { fromIdx: 0, toIdx: 2, label: 'Lance Travaux' },
                { fromIdx: 2, toIdx: 4, label: 'Valide Situation %' },
                { fromIdx: 4, toIdx: 5, label: 'Contrôle Marge' }
            ]
        },
        {
            id: 'ecom_sav',
            name: 'E-commerce, Retail & Omnicanal',
            icon: '🛍️',
            zones: [
                { title: 'ZONE 01 · COMMANDES, STOCKS & PANIERS', x: 40, y: 40, w: 650, h: 750, tint: 'rgba(234, 88, 12, 0.045)', border: '#FDBA74' },
                { title: 'ZONE 02 · SEGMENTATION RFM & FIDÉLITÉ VIP', x: 720, y: 40, w: 570, h: 750, tint: 'rgba(124, 58, 237, 0.045)', border: '#C4B5FD' },
                { title: 'ZONE 03 · HELPDESK SAV & SATISFACTION', x: 1320, y: 40, w: 660, h: 750, tint: 'rgba(13, 148, 136, 0.045)', border: '#5EEAD4' }
            ],
            blocks: [
                { type: 'Bloc_Commandes_Retours', x: 64, y: 96, w: 602, h: 330 },
                { type: 'Bloc_Paniers_Abandonnes', x: 64, y: 450, w: 602, h: 310 },
                { type: 'Bloc_Segmentation_RFM', x: 744, y: 96, w: 522, h: 350 },
                { type: 'CRM_206_Programme_Fidelite_Points', x: 744, y: 470, w: 522, h: 290 },
                { type: 'Bloc_Helpdesk_Tickets', x: 1344, y: 96, w: 612, h: 350 },
                { type: 'Bloc_Satisfaction_NPS', x: 1344, y: 470, w: 612, h: 290 }
            ],
            links: [
                { fromIdx: 0, toIdx: 2, label: 'Enrichit Score RFM' },
                { fromIdx: 0, toIdx: 4, label: 'Tickets & Retours' },
                { fromIdx: 4, toIdx: 5, label: 'Enquête CSAT/NPS' }
            ]
        },
        {
            id: 'conseil_finance',
            name: 'Cabinet Conseil, Finance & Juridique',
            icon: '⚖️',
            zones: [
                { title: 'ZONE 01 · ENTRÉE EN RELATION & CONFORMITÉ KYC', x: 40, y: 40, w: 540, h: 750, tint: 'rgba(51, 65, 85, 0.045)', border: '#CBD5E1' },
                { title: 'ZONE 02 · PILOTAGE MISSIONS & LIVRABLES', x: 610, y: 40, w: 720, h: 750, tint: 'rgba(37, 99, 235, 0.045)', border: '#93C5FD' },
                { title: 'ZONE 03 · TEMPS FACTURABLES & HONORAIRES', x: 1360, y: 40, w: 620, h: 750, tint: 'rgba(5, 150, 105, 0.045)', border: '#6EE7B7' }
            ],
            blocks: [
                { type: 'CRM_248_Conformite_KYC_LCBFT', x: 64, y: 96, w: 492, h: 320 },
                { type: 'CRM_247_Lettres_Mission_Mandats', x: 64, y: 440, w: 492, h: 320 },
                { type: 'CRM_245_Dossiers_Missions_Conseil', x: 634, y: 96, w: 672, h: 350 },
                { type: 'CRM_250_Comparateur_Offres_Banques', x: 634, y: 470, w: 672, h: 290 },
                { type: 'CRM_246_Feuilles_Temps_Facturables', x: 1384, y: 96, w: 572, h: 320 },
                { type: 'CRM_255_Honoraires_Retainers_Succes', x: 1384, y: 440, w: 572, h: 320 }
            ],
            links: [
                { fromIdx: 0, toIdx: 1, label: 'Valide Lettre Mission' },
                { fromIdx: 1, toIdx: 2, label: 'Ouvre Dossier' },
                { fromIdx: 4, toIdx: 5, label: 'Facture Honoraires' }
            ]
        },
        {
            id: 'rh_formation',
            name: 'Recrutement (ATS) & Formation Qualiopi',
            icon: '🎓',
            zones: [
                { title: 'ZONE 01 · VIVIER & PIPELINE CANDIDATS (ATS)', x: 40, y: 40, w: 760, h: 750, tint: 'rgba(147, 51, 234, 0.045)', border: '#D8B4FE' },
                { title: 'ZONE 02 · FORMATIONS QUALIOPI & FINANCEMENTS OPCO', x: 830, y: 40, w: 740, h: 750, tint: 'rgba(37, 99, 235, 0.045)', border: '#93C5FD' }
            ],
            blocks: [
                { type: 'CRM_265_Pipeline_Candidats_ATS', x: 64, y: 96, w: 712, h: 350 },
                { type: 'CRM_268_Scorecard_Entretien_Candidat', x: 64, y: 470, w: 346, h: 290 },
                { type: 'CRM_270_Simulateur_Proposition_Salariale', x: 430, y: 470, w: 346, h: 290 },
                { type: 'CRM_274_Dossiers_Financement_OPCO_CPF', x: 854, y: 96, w: 692, h: 350 },
                { type: 'CRM_275_Emargement_Presences_Session', x: 854, y: 470, w: 692, h: 290 }
            ],
            links: [
                { fromIdx: 1, toIdx: 0, label: 'Évalue Candidat' },
                { fromIdx: 0, toIdx: 2, label: 'Émet Proposition' },
                { fromIdx: 3, toIdx: 4, label: 'Certifie OPCO' }
            ]
        },
        {
            id: 'blank',
            name: 'Map Stratégique Vierge',
            icon: '🗺️',
            zones: [
                { title: 'ZONE 01 · ESPACE STRATÉGIQUE PRINCIPAL', x: 60, y: 60, w: 1100, h: 680, tint: 'rgba(37, 99, 235, 0.035)', border: '#CBD5E1' }
            ],
            blocks: [],
            links: []
        }
    ];

    function getBlockDef(type) {
        return BLOCK_MAP[type] || BLOCKS[0];
    }

    function getCategory(catId) {
        return CATEGORIES.find(c => c.id === catId) || CATEGORIES[0];
    }

    global.CRMBlocksCatalog = {
        CATEGORIES,
        BLOCKS,
        TEMPLATES,
        getBlockDef,
        getCategory
    };
})(typeof window !== 'undefined' ? window : globalThis);
