/* ==========================================================================
   LP PRO CATALOG DATA V405 — Studio Stratégique, Financier, Sourcing, Logique & CRM
   - Diagnostic & Adaptation intelligente au besoin du client (6 profils + analyse texte)
   - 108 Champs Unitaires interactifs classés en 5 familles
   - 167 Cartes & Blocs métiers/logiques officiels répartis en 5 grandes suites
   - 12 Diagrammes prêts à l'emploi entourés d'un Grand Carré Blanc (#ffffff)
   ========================================================================== */
(function () {
    'use strict';

    const LP = window.LP = window.LP || {};

    function uid(prefix) {
        const U = LP.util;
        return (U && U.uid) ? U.uid(prefix || 'pc') : ((prefix || 'pc') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
    }

    function todayPlus(days) {
        const d = new Date();
        d.setDate(d.getDate() + (Number(days) || 0));
        return d.toISOString().slice(0, 10);
    }

    /* ======================================================================
       1. CHAMP UNITAIRE UNIQUE MODIFIABLE + ÉLÉMENTS DU CONSTRUCTEUR DE CARTE
       ====================================================================== */
    const SINGLE_UNIT_FIELD = {
        type: 'unit_modifiable',
        icon: '⚛️',
        label: 'Champ Unitaire Modifiable',
        desc: 'Un seul champ universel à personnaliser directement (titre, texte, compteur -/+, prix €, statut, case à cocher, date, progression…)'
    };

    const MODIFIABLE_FIELD_FORMATS = [
        { widget: 'text',          icon: 'Aa', label: 'Case Texte libre' },
        { widget: 'counter',       icon: '±',  label: 'Petit Compteur (- / +)' },
        { widget: 'money',         icon: '€',  label: 'Prix / Montant (€)' },
        { widget: 'bool_check',    icon: '☑',  label: 'Case à cocher' },
        { widget: 'status',        icon: '●',  label: 'Statut / Badge coloré' },
        { widget: 'prio_rank',     icon: '🥇', label: 'Priorité (P1 / P2 / P3)' },
        { widget: 'progress',      icon: '▰',  label: 'Barre de progression (%)' },
        { widget: 'date',          icon: '📅', label: 'Date / Échéance' },
        { widget: 'longtext',      icon: '📝', label: 'Zone de Note / Texte long' },
        { widget: 'url',           icon: '🔗', label: 'Lien URL cliquable' },
        { widget: 'whatsapp',      icon: '💬', label: 'Téléphone / WhatsApp' },
        { widget: 'stars',         icon: '★',  label: 'Note Étoiles (1–5★)' },
        { widget: 'traffic_light', icon: '🚦', label: 'Feu tricolore (Vert/Orange/Rouge)' },
        { widget: 'lock_toggle',   icon: '🔒', label: 'Cadenas (Verrouillé / Débloqué)' }
    ];

    const CARD_BUILDER_GROUPS = [
        {
            id: 'inline_core',
            title: '1. Cases, Compteurs & Prix (Côte à côte)',
            items: [
                { type: 'bld_case',    icon: '▢',  label: 'Case Texte',            desc: 'Case à remplir (titre + contenu)' },
                { type: 'bld_counter', icon: '🔢', label: 'Petit Compteur (- / +)', desc: 'Compteur compact à placer seul ou à côté' },
                { type: 'bld_price',   icon: '💶', label: 'Prix / Montant (€)',     desc: 'Prix € à placer seul ou à côté d’une case' },
                { type: 'log_check_valid', icon: '☑️', label: 'Case à cocher',      desc: 'Validation cochable en 1 clic' },
                { type: 'status',      icon: '●',  label: 'Badge / Statut',         desc: 'Pastille colorée cliquable' },
                { type: 'log_prio_rank', icon: '🥇', label: 'Priorité (P1/P2/P3)',  desc: 'Sélecteur P1 · P2 · P3' }
            ]
        },
        {
            id: 'calcs_gauges',
            title: '2. Jauges, Calculs & Argent',
            items: [
                { type: 'progress',          icon: '▰',  label: 'Barre de progression (%)', desc: 'Jauge fluide de 0 à 100 %' },
                { type: 'fin_gross_margin',  icon: '⚖️', label: 'Calculateur Marge',        desc: 'Prix − Coût = Marge (€ & %)' },
                { type: 'fin_net_left',      icon: 'Σ',  label: 'Calculateur Reste Net',    desc: 'Entrées − Sorties en direct' },
                { type: 'fin_threshold_bar', icon: '🎯', label: 'Jauge Seuil / Objectif',   desc: 'Actuel / Cible avec barre %' },
                { type: 'fin_schedule',      icon: '🗓️', label: 'Échéancier (X / N)',       desc: 'Mensualités payées & reste dû' },
                { type: 'fin_urssaf_tax',    icon: '🏛️', label: 'Calcul Taux / Taxes (%)',  desc: 'Base × % calculé automatiquement' }
            ]
        },
        {
            id: 'logic_time',
            title: '3. Logique, Indicateurs & Temps',
            items: [
                { type: 'date',              icon: '📅', label: 'Date / Calendrier',        desc: 'Sélecteur de date cible' },
                { type: 'log_countdown',     icon: '⏱️', label: 'Compte à rebours (J-X)',   desc: 'Jours restants automatiques' },
                { type: 'str_timeblock',     icon: '🕒', label: 'Créneau Horaire',          desc: 'Début → Fin + durée calculée' },
                { type: 'log_lock',          icon: '🔒', label: 'Cadenas Verrou',           desc: 'Verrouillé / Débloqué en 1 clic' },
                { type: 'log_if',            icon: '❓', label: 'Condition SI (Vrai/Faux)', desc: 'Condition logique interactive' },
                { type: 'str_traffic_light', icon: '🚦', label: 'Feu tricolore',            desc: 'Vert OK · Orange · Rouge' },
                { type: 'src_potential_stars', icon: '⭐', label: 'Étoiles (1–5★)',         desc: 'Notation visuelle rapide' },
                { type: 'str_habit_streak',  icon: '🔥', label: 'Série Habitude (+1 j)',    desc: 'Compteur de régularité' }
            ]
        },
        {
            id: 'lists_links',
            title: '4. Listes, Notes, Contacts & Médias',
            items: [
                { type: 'checklist',   icon: '📋', label: 'Liste de cases à cocher', desc: 'Étapes multiples ajoutables' },
                { type: 'longtext',    icon: '📝', label: 'Zone de Note / Texte',    desc: 'Paragraphe libre multi-lignes' },
                { type: 'phone',       icon: '💬', label: 'Téléphone / WhatsApp',    desc: 'Appel + bouton WhatsApp 1-clic' },
                { type: 'url',         icon: '🔗', label: 'Lien URL cliquable',      desc: 'Ouvre un site ou document' },
                { type: 'file',        icon: '📎', label: 'Image / Fichier PDF',     desc: 'Aperçu photo ou pièce jointe' },
                { type: 'ntfy',        icon: '🔔', label: 'Bouton Alerte ntfy',      desc: 'Notification push téléphone' },
                { type: 'bld_section', icon: '▬',  label: 'Titre de section',        desc: 'Séparateur visuel dans la carte' }
            ]
        }
    ];

    /* ======================================================================
       2. LES 108 CHAMPS UNITAIRES INTERACTIFS (ATOM_CATALOG)
       Chaque champ possède un widget interactif réel et peut être inséré
       dans n'importe quel bloc posé sur la Map.
       ====================================================================== */
    const ATOM_GROUPS = [
        { id: 'finance',  icon: '💰', label: '1. Trésorerie, Prix & Calculs (28)' },
        { id: 'sourcing', icon: '📦', label: '2. Sourcing, Canaux & Stock (20)' },
        { id: 'logic',    icon: '🔓', label: '3. Logique SI/ALORS & Cadenas (20)' },
        { id: 'crm',      icon: '🤝', label: '4. CRM, Commandes & SAV (20)' },
        { id: 'strategy', icon: '🎯', label: '5. Stratégie, Temps & Médias (20)' }
    ];

    const ATOM_CATALOG = [
        /* --- FAMILLE 1 : TRÉSORERIE, PRIX & CALCULS (28 champs unitaires) --- */
        { type: 'number',              group: 'finance', icon: '€',  label: 'Montant / Prix / Marge',          desc: 'Montant chiffré ou calcul Prix − Coût = Marge', widget: 'number', def: { label: 'Montant', value: '1250', unit: '€', cost: '350', showMargin: false } },
        { type: 'fin_in_potential',    group: 'finance', icon: '◌',  label: 'Entrée potentielle (€)',          desc: 'Revenu attendu non encore encaissé',            widget: 'money',  def: { label: 'Entrée potentielle', value: '1800', unit: '€', flow: 'potential' } },
        { type: 'fin_in_cashed',       group: 'finance', icon: '＋', label: 'Entrée encaissée (€)',            desc: 'Argent réellement reçu sur le compte',          widget: 'money',  def: { label: 'Entrée encaissée', value: '1450', unit: '€', flow: 'in' } },
        { type: 'fin_sale_planned',    group: 'finance', icon: '📈', label: 'Vente prévue (€)',                desc: 'Chiffre d’affaires prévisionnel',               widget: 'money',  def: { label: 'Vente prévue', value: '950', unit: '€', flow: 'potential' } },
        { type: 'fin_sale_done',       group: 'finance', icon: '💶', label: 'Vente réalisée (€)',              desc: 'Vente conclue et validée',                      widget: 'money',  def: { label: 'Vente réalisée', value: '890', unit: '€', flow: 'in' } },
        { type: 'fin_balance_cur',     group: 'finance', icon: '🏦', label: 'Solde actuel (€)',                desc: 'Solde disponible en banque / caisse',           widget: 'money',  def: { label: 'Solde actuel', value: '2400', unit: '€', flow: 'in' } },
        { type: 'fin_living_left',     group: 'finance', icon: '🛡️', label: 'Reste à vivre (€)',               desc: 'Montant libre après charges vitales',           widget: 'formula_net', def: { label: 'Reste à vivre', income: '2400', expense: '1350', unit: '€' } },
        { type: 'fin_net_left',        group: 'finance', icon: 'Σ',  label: 'Solde net restant (€)',           desc: 'Calcul automatique Entrées − Sorties',          widget: 'formula_net', def: { label: 'Solde net restant', income: '3200', expense: '1950', unit: '€' } },
        { type: 'fin_debt',            group: 'finance', icon: '📉', label: 'Dette à rembourser (€)',          desc: 'Montant restant dû à apurer',                   widget: 'money',  def: { label: 'Dette à rembourser', value: '600', unit: '€', flow: 'out' } },
        { type: 'fin_receivable',      group: 'finance', icon: '🧾', label: 'Créance client (€)',              desc: 'Facture en attente de règlement client',        widget: 'money',  def: { label: 'Créance client', value: '1100', unit: '€', flow: 'potential' } },
        { type: 'fin_exp_mandatory',   group: 'finance', icon: '🔒', label: 'Dépense obligatoire (€)',         desc: 'Charge incompressible prioritaire P1',          widget: 'money',  def: { label: 'Dépense obligatoire', value: '750', unit: '€', flow: 'out' } },
        { type: 'fin_exp_optional',    group: 'finance', icon: '✨', label: 'Dépense optionnelle (€)',         desc: 'Dépense secondaire activable si surplus',       widget: 'money',  def: { label: 'Dépense optionnelle', value: '180', unit: '€', flow: 'out' } },
        { type: 'fin_subscription',    group: 'finance', icon: '🔄', label: 'Abonnement mensuel (€/mois)',     desc: 'Prélèvement récurrent mensuel',                 widget: 'money',  def: { label: 'Abonnement mensuel', value: '39', unit: '€/m', flow: 'out' } },
        { type: 'fin_fixed_cost',      group: 'finance', icon: '🏢', label: 'Frais fixes (€)',                 desc: 'Loyer, assurances, outils fixes',               widget: 'money',  def: { label: 'Frais fixes', value: '520', unit: '€', flow: 'out' } },
        { type: 'fin_var_cost',        group: 'finance', icon: '📊', label: 'Frais variables (€)',             desc: 'Coûts liés au volume d’activité',               widget: 'money',  def: { label: 'Frais variables', value: '240', unit: '€', flow: 'out' } },
        { type: 'fin_ad_budget',       group: 'finance', icon: '📣', label: 'Budget pub (€)',                  desc: 'Enveloppe Meta / TikTok / Google Ads',          widget: 'money',  def: { label: 'Budget pub', value: '300', unit: '€', flow: 'out' } },
        { type: 'fin_test_budget',     group: 'finance', icon: '🧪', label: 'Budget test (€)',                 desc: 'Plafond alloué au crash-test d’une idée',       widget: 'money',  def: { label: 'Budget test', value: '150', unit: '€', flow: 'out' } },
        { type: 'fin_gross_margin',    group: 'finance', icon: '⚖️', label: 'Marge brute (€ & %)',             desc: 'Vente − Coût d’achat direct',                   widget: 'number', def: { label: 'Marge brute', value: '120', cost: '45', unit: '€', showMargin: true } },
        { type: 'fin_net_margin',      group: 'finance', icon: '💎', label: 'Marge nette complète (€ & %)',    desc: 'Vente − Achat − Frais/Pub/Taxes',               widget: 'margin_full', def: { label: 'Marge nette', sale: '129', buy: '42', fees: '27', unit: '€' } },
        { type: 'fin_threshold_bar',   group: 'finance', icon: '🎯', label: 'Jauge / Seuil de financement',    desc: 'Actuel vs Cible € avec barre de seuil atteint', widget: 'threshold_bar', def: { label: 'Seuil financement', current: '1650', target: '2000', unit: '€' } },
        { type: 'fin_if_enough',       group: 'finance', icon: '≥',  label: 'Condition SI montant suffisant',  desc: 'Vérifie automatiquement Solde ≥ Seuil requis',  widget: 'if_amount', def: { label: 'SI Solde ≥ Seuil', available: '1200', required: '900', unit: '€' } },
        { type: 'fin_schedule',        group: 'finance', icon: '🗓️', label: 'Échéancier / Mensualités',        desc: 'Suivi X / N mensualités payées + reste dû',     widget: 'installments', def: { label: 'Échéancier', amount: '150', paidCount: 2, totalCount: 6, unit: '€' } },
        { type: 'fin_target_bal',      group: 'finance', icon: '🏁', label: 'Solde cible / Trésorerie (€)',    desc: 'Objectif de sécurité bancaire à atteindre',     widget: 'threshold_bar', def: { label: 'Objectif trésorerie', current: '3500', target: '5000', unit: '€' } },
        { type: 'fin_safety_res',      group: 'finance', icon: '🛟', label: 'Réserve de sécurité (€)',         desc: 'Matelas intouchable d’urgence',                 widget: 'money',  def: { label: 'Réserve sécurité', value: '1500', unit: '€', flow: 'reserve' } },
        { type: 'fin_urssaf_tax',      group: 'finance', icon: '🏛️', label: 'Provision taxes & URSSAF',        desc: 'Calcul auto du % URSSAF / impôts à mettre de côté', widget: 'rate_calc', def: { label: 'Provision URSSAF', base: '2000', rate: '22', unit: '€' } },
        { type: 'fin_stripe_fee',      group: 'finance', icon: '💳', label: 'Commission plateforme / Stripe',  desc: 'Frais de transaction (% + fixe)',               widget: 'rate_calc', def: { label: 'Frais plateforme', base: '100', rate: '8', unit: '€' } },
        { type: 'fin_ship_pack_cost',  group: 'finance', icon: '📦', label: 'Coût livraison & emballage (€)',  desc: 'Frais logistiques d’expédition',                widget: 'money',  def: { label: 'Livraison + Emballage', value: '6.90', unit: '€', flow: 'out' } },
        { type: 'fin_return_cost',     group: 'finance', icon: '↩️', label: 'Coût retour / SAV (€)',           desc: 'Impact financier d’un retour ou litige',        widget: 'money',  def: { label: 'Coût retour / SAV', value: '14.50', unit: '€', flow: 'out' } },

        /* --- FAMILLE 2 : SOURCING, CANAUX PRODUITS & STOCK (20 champs unitaires) --- */
        { type: 'src_buy_platform',    group: 'sourcing', icon: '🛒', label: 'Plateforme Source d’achat',      desc: 'Où le produit est sourcé (AliExpress, Vinted…)', widget: 'channel_pick', def: { label: 'Source d’achat', value: 'Leboncoin', role: 'source' } },
        { type: 'src_allowed_chan',    group: 'sourcing', icon: '✅', label: 'Canal de vente AUTORISÉ',        desc: 'Badge vert : canal validé pour publier',        widget: 'channel_pick', def: { label: 'Canal autorisé', value: 'Vinted', role: 'allowed' } },
        { type: 'src_forbid_chan',     group: 'sourcing', icon: '⛔', label: 'Canal de vente INTERDIT',        desc: 'Badge rouge : canal bloqué (anti-conflit)',     widget: 'channel_pick', def: { label: 'Canal interdit', value: 'Leboncoin', role: 'forbidden' } },
        { type: 'src_antidup_rule',    group: 'sourcing', icon: '🛡️', label: 'Règle anti-doublon',             desc: 'Contrôle Source ≠ Canal de revente',            widget: 'toggle_rule', def: { label: 'Anti-doublon strict', active: true, text: 'Bloquer revente sur plateforme source' } },
        { type: 'src_buy_price',       group: 'sourcing', icon: '🏷️', label: 'Prix d’achat unitaire (€)',      desc: 'Coût d’acquisition fournisseur',                widget: 'money',  def: { label: 'Prix d’achat', value: '28', unit: '€', flow: 'out' } },
        { type: 'src_msrp_price',      group: 'sourcing', icon: '💶', label: 'Prix de vente conseillé (€)',    desc: 'Prix cible sur le marché',                      widget: 'money',  def: { label: 'Prix conseillé', value: '69', unit: '€', flow: 'in' } },
        { type: 'src_psych_price',     group: 'sourcing', icon: '🧠', label: 'Prix psychologique (€)',         desc: 'Prix optimisé conversion (ex: 59,90 €)',        widget: 'money',  def: { label: 'Prix psychologique', value: '59.90', unit: '€', flow: 'in' } },
        { type: 'src_margin_gap',      group: 'sourcing', icon: '📐', label: 'Écart de marge (€ & %)',         desc: 'Calcul direct Revente − Achat',                 widget: 'number', def: { label: 'Écart de marge', value: '65', cost: '24', unit: '€', showMargin: true } },
        { type: 'src_stock_qty',       group: 'sourcing', icon: '📦', label: 'Quantité en stock (+/-)',        desc: 'Compteur de stock avec seuil d’alerte rupture', widget: 'stock_counter', def: { label: 'Stock dispo', qty: 8, minQty: 3 } },
        { type: 'src_ship_delay',      group: 'sourcing', icon: '⏱️', label: 'Délai d’expédition',             desc: '24h, 48h, 3-5 jours, Dropship…',                widget: 'cycle_chip', def: { label: 'Expédition', value: '24h - 48h', options: ['24h', '24h - 48h', '3 à 5 jours', '7 à 10 jours', 'Précommande'], tone: 'blue' } },
        { type: 'src_ship_type',       group: 'sourcing', icon: '🚚', label: 'Type de livraison',              desc: 'Mondial Relay, Colissimo, Chronopost, Main propre', widget: 'cycle_chip', def: { label: 'Livraison', value: 'Mondial Relay', options: ['Mondial Relay', 'Colissimo', 'Chronopost', 'Shop2Shop', 'Remise main propre'], tone: 'slate' } },
        { type: 'src_variant',         group: 'sourcing', icon: '🎨', label: 'Variante produit',               desc: 'Taille, couleur, capacité ou modèle',           widget: 'text',   def: { label: 'Variante', value: 'Noir · Taille M' } },
        { type: 'src_sku',             group: 'sourcing', icon: '🔢', label: 'SKU / Référence interne',        desc: 'Code article unique anti-erreur',               widget: 'text',   def: { label: 'SKU', value: 'PRD-2026-001' } },
        { type: 'src_condition',       group: 'sourcing', icon: '✨', label: 'État (Neuf / Occasion)',         desc: 'Sélecteur d’état produit en 1 clic',            widget: 'cycle_chip', def: { label: 'État produit', value: 'Neuf scellé', options: ['Neuf scellé', 'Neuf sans étiquette', 'Très bon état', 'Bon état', 'À reconditionner'], tone: 'green' } },
        { type: 'src_test_status',     group: 'sourcing', icon: '🧪', label: 'Statut de test produit',         desc: 'À sourcer → En test → Winner → Stoppé',         widget: 'cycle_chip', def: { label: 'Test produit', value: 'En test', options: ['À sourcer', 'Échantillon', 'En test pub', '🔥 WINNER', '⛔ Stoppé'], tone: 'amber' } },
        { type: 'src_potential_stars', group: 'sourcing', icon: '⭐', label: 'Note potentiel produit (1-5★)',  desc: 'Évaluation visuelle rapide en étoiles',         widget: 'stars',  def: { label: 'Potentiel', stars: 4 } },
        { type: 'src_risk_score',      group: 'sourcing', icon: '⚠️', label: 'Score de risque (1-10)',         desc: 'Risque SAV, blocage ou concurrence',            widget: 'risk_level', def: { label: 'Score risque', score: 3 } },
        { type: 'src_supplier_url',    group: 'sourcing', icon: '🔗', label: 'Lien fournisseur / Annonce source', desc: 'URL cliquable directe vers la source',       widget: 'url',    def: { label: 'Lien source', value: 'https://fournisseur.com/offre' } },
        { type: 'src_live_ad_url',     group: 'sourcing', icon: '📢', label: 'Lien annonce publiée / Créa vidéo', desc: 'URL de votre annonce en ligne ou créa',      widget: 'url',    def: { label: 'Annonce / Créa', value: 'https://vinted.fr/items/...' } },
        { type: 'src_competitor',      group: 'sourcing', icon: '🕵️', label: 'Concurrent principal & Prix',    desc: 'Nom/lien du concurrent direct à surveiller',    widget: 'text',   def: { label: 'Concurrent clé', value: 'Concurrent A · 74,90 €' } },

        /* --- FAMILLE 3 : LOGIQUE SI/ALORS, CADENAS & STATUTS (20 champs unitaires) --- */
        { type: 'log_if',              group: 'logic', icon: '❓', label: 'Condition SI (Logique)',            desc: 'Condition à valider pour débloquer la suite',   widget: 'condition_box', def: { label: 'SI', expr: 'Solde ≥ 500 €', passed: true } },
        { type: 'log_else',            group: 'logic', icon: '↪️', label: 'Branche SINON (Fallback)',          desc: 'Action de repli si la condition est fausse',    widget: 'text',   def: { label: 'SINON', value: 'Reporter à la semaine suivante' } },
        { type: 'log_gate_and_or',     group: 'logic', icon: '⊕',  label: 'Porte logique (ET / OU)',           desc: 'Exige toutes les entrées (ET) ou une seule (OU)', widget: 'cycle_chip', def: { label: 'Porte logique', value: 'ET (Toutes requises)', options: ['ET (Toutes requises)', 'OU (1 seule suffit)', 'NON (Inversé)'], tone: 'purple' } },
        { type: 'log_lock',            group: 'logic', icon: '🔒', label: 'Cadenas actif (Verrouillé/Débloqué)', desc: 'Verrouille ou libère manuellement l’étape',   widget: 'lock_toggle', def: { label: 'Cadenas', locked: true, reason: 'Attente validation amont' } },
        { type: 'log_prio_rank',       group: 'logic', icon: '🥇', label: 'Rang de priorité (P1 / P2 / P3)',   desc: 'Sélecteur P1 Vital · P2 Important · P3 Bonus',  widget: 'prio_rank', def: { label: 'Rang priorité', rank: 'P1' } },
        { type: 'status',              group: 'logic', icon: '●',  label: 'Badge Statut (5 états)',            desc: 'En attente, Bloqué, Prêt à faire, En cours, Terminé', widget: 'status', def: { label: 'Statut', value: 'Prêt à faire', tone: 'green' } },
        { type: 'priority',            group: 'logic', icon: '⚑',  label: 'Niveau d’urgence / Priorité',       desc: 'Basse, Normale, Haute, Critique',               widget: 'priority', def: { label: 'Urgence', value: 'Haute', tone: 'amber' } },
        { type: 'log_prereq',          group: 'logic', icon: '⛓️', label: 'Action requise avant (Prérequis)',  desc: 'Ce qui doit impérativement être fini avant',    widget: 'text',   def: { label: 'Requis avant', value: 'Encaisser acompte 30%' } },
        { type: 'log_unlocked_act',    group: 'logic', icon: '🟢', label: 'Action débloquée',                  desc: 'Prochaine action concrète immédiatement faisable', widget: 'text', def: { label: 'Action débloquée', value: 'Commander le stock initial' } },
        { type: 'log_timer_preset',    group: 'logic', icon: '⏳', label: 'Minuteur / Délai (24h / 48h / 7j)', desc: 'Fenêtre temporelle maximale d’exécution',       widget: 'cycle_chip', def: { label: 'Délai max', value: '48h', options: ['2h', '24h', '48h', '72h', '7 jours', '14 jours', '30 jours'], tone: 'amber' } },
        { type: 'log_countdown',       group: 'logic', icon: '⏱️', label: 'Compte à rebours (J-X)',            desc: 'Calcule automatiquement les jours restants',    widget: 'countdown', def: { label: 'Échéance stricte', value: todayPlus(5) } },
        { type: 'date',                group: 'logic', icon: '📅', label: 'Date / Échéance calendrier',        desc: 'Sélecteur de date cible ou relance',            widget: 'date',   def: { label: 'Date cible', value: todayPlus(3) } },
        { type: 'log_auto_rule',       group: 'logic', icon: '⚡', label: 'Règle d’automatisation',            desc: 'Quand [Déclencheur] → Alors [Action]',          widget: 'text',   def: { label: 'Règle auto', value: 'Si payé → Débloquer expédition' } },
        { type: 'log_quick_btn',       group: 'logic', icon: '▶️', label: 'Bouton d’action rapide (Valider)',  desc: 'Passe la carte en Terminé et débloque la suite', widget: 'complete_btn', def: { label: 'Validation', btnText: '✓ Marquer validé & débloquer' } },
        { type: 'ntfy',                group: 'logic', icon: '🔔', label: 'Bouton Alerte Push ntfy',           desc: 'Envoie une alerte directe sur votre téléphone', widget: 'ntfy',   def: { label: 'Alerte ntfy', btnText: '🔔 Envoyer alerte téléphone' } },
        { type: 'log_check_valid',     group: 'logic', icon: '☑️', label: 'Case validation unique',            desc: 'Oui / Non validé en un clic',                   widget: 'bool_check', def: { label: 'Validé', checked: false, text: 'Contrôle effectué' } },
        { type: 'checklist',           group: 'logic', icon: '📋', label: 'Sous-tâches atomiques (Checklist)', desc: 'Liste d’étapes cochables avec progression',     widget: 'checklist', def: { label: 'Sous-tâches', items: [{ id: uid('ck'), text: 'Étape 1 préparée', done: true }, { id: uid('ck'), text: 'Étape 2 à exécuter', done: false }] } },
        { type: 'log_proof',           group: 'logic', icon: '📸', label: 'Preuve de réalisation',             desc: 'Lien, reçu ou fichier prouvant la fin d’étape', widget: 'file',   def: { label: 'Preuve', fileName: 'Preuve_validation.png', dataUrl: '' } },
        { type: 'log_expected_out',    group: 'logic', icon: '🏆', label: 'Résultat attendu (Livrable)',       desc: 'Critère clair de succès de la carte',           widget: 'text',   def: { label: 'Résultat attendu', value: 'Livrable validé sans erreur' } },
        { type: 'relation',            group: 'logic', icon: '⇄',  label: 'Dépendance vers un autre bloc',     desc: 'Relie et cible un autre bloc de la Map',        widget: 'relation', def: { label: 'Dépend de', targetId: '' } },

        /* --- FAMILLE 4 : CRM, CLIENTS, COMMANDES & SAV (20 champs unitaires) --- */
        { type: 'crm_lead_temp',       group: 'crm', icon: '🌡️', label: 'Température du lead (Froid/Tiède/Chaud)', desc: 'Sélecteur visuel ❄️ Froid · 🌤️ Tiède · 🔥 Chaud', widget: 'lead_temp', def: { label: 'Température', temp: 'Chaud' } },
        { type: 'crm_acq_channel',     group: 'crm', icon: '🧲', label: 'Canal d’acquisition',               desc: ' bouche-à-oreille, Instagram, Pub, Google, Organique…', widget: 'cycle_chip', def: { label: 'Acquisition', value: 'Instagram / Réseaux', options: ['Instagram / Réseaux', 'TikTok', 'Google / SEO', 'Publicité Ads', 'Recommandation', 'Prospection directe', 'Marketplace'], tone: 'blue' } },
        { type: 'crm_contact_src',     group: 'crm', icon: '👤', label: 'Source / Nom du contact',           desc: 'Identité, société ou origine précise',          widget: 'text',   def: { label: 'Contact', value: ' Thomas Martin · Société Nova' } },
        { type: 'phone',               group: 'crm', icon: '📞', label: 'Téléphone & WhatsApp 1-clic',       desc: 'Numéro avec appel direct + ouverture WhatsApp', widget: 'whatsapp', def: { label: 'Tél / WhatsApp', value: '+33 6 12 34 56 78' } },
        { type: 'email',               group: 'crm', icon: '✉️', label: 'Adresse Email cliquable',           desc: 'Email avec bouton d’écriture directe',          widget: 'email',  def: { label: 'Email', value: 'client@domaine.fr' } },
        { type: 'crm_social_url',      group: 'crm', icon: '🌐', label: 'Profil Réseau Social',              desc: 'Lien Instagram, LinkedIn, TikTok ou site',      widget: 'url',    def: { label: 'Profil social', value: 'https://instagram.com/client' } },
        { type: 'crm_order_num',       group: 'crm', icon: '🧾', label: 'Numéro de commande',                desc: 'Référence unique commande client',              widget: 'text',   def: { label: 'N° Commande', value: 'CMD-2026-089' } },
        { type: 'crm_order_date',      group: 'crm', icon: '📅', label: 'Date de commande',                  desc: 'Jour d’enregistrement de la vente',             widget: 'date',   def: { label: 'Date commande', value: todayPlus(0) } },
        { type: 'crm_linked_prod',     group: 'crm', icon: '📦', label: 'Produit lié & Quantité',            desc: 'Article commandé et nombre d’unités',           widget: 'text',   def: { label: 'Produit & Qté', value: 'Pack Pro × 2 unités' } },
        { type: 'crm_total_paid',      group: 'crm', icon: '💶', label: 'Montant total encaissé (€)',        desc: 'Somme payée par le client',                     widget: 'money',  def: { label: 'Total encaissé', value: '189', unit: '€', flow: 'in' } },
        { type: 'crm_pay_status',      group: 'crm', icon: '💳', label: 'Statut de paiement',                desc: 'Payé, Acompte, En attente, Remboursé, Échec',   widget: 'cycle_chip', def: { label: 'Paiement', value: 'Payé', options: ['Payé', 'Acompte reçu', 'En attente', 'Échec paiement', 'Remboursé'], tone: 'green' } },
        { type: 'crm_ship_status',     group: 'crm', icon: '🚚', label: 'Statut d’expédition',               desc: 'À préparer → Expédié → En transit → Livré',     widget: 'cycle_chip', def: { label: 'Expédition', value: 'En transit', options: ['À préparer', 'Étiquette créée', 'Expédié', 'En transit', 'Livré ✅', 'Incident transport'], tone: 'blue' } },
        { type: 'crm_carrier_track',   group: 'crm', icon: '🔎', label: 'Transporteur & N° Tracking',        desc: 'Numéro de suivi colis + lien suivi direct',     widget: 'tracking', def: { label: 'Tracking colis', carrier: 'Mondial Relay', code: '89451203', url: 'https://www.mondialrelay.fr/suivi-de-colis/' } },
        { type: 'crm_eta_date',        group: 'crm', icon: '🏁', label: 'Date estimée de livraison',         desc: 'Date prévue de réception client',               widget: 'date',   def: { label: 'Livraison prévue', value: todayPlus(4) } },
        { type: 'crm_sav_status',      group: 'crm', icon: '🛟', label: 'Statut SAV / Retour / Litige',      desc: 'Aucun, Ticket ouvert, Retour, Chargeback, Résolu', widget: 'cycle_chip', def: { label: 'Dossier SAV', value: 'Ticket ouvert', options: ['RAS', 'Ticket ouvert', 'Retour demandé', 'Litige / Chargeback', 'Remboursé', 'Résolu ✅'], tone: 'amber' } },
        { type: 'crm_refund_note',     group: 'crm', icon: '↩️', label: 'Montant / Note remboursement',      desc: 'Trace d’avoir ou remboursement partiel/total',  widget: 'money',  def: { label: 'Remboursement', value: '0', unit: '€', flow: 'out' } },
        { type: 'crm_exchange_hist',   group: 'crm', icon: '💬', label: 'Historique d’échanges',             desc: 'Journal horodaté des appels & messages',        widget: 'longtext', def: { label: 'Historique', value: '18/12 : Premier appel positif, devis envoyé.' } },
        { type: 'crm_followup_date',   group: 'crm', icon: '🔔', label: 'Date de prochaine relance',         desc: 'Date programmée pour recontacter le client',    widget: 'date',   def: { label: 'Prochaine relance', value: todayPlus(2) } },
        { type: 'crm_supplier_trust',  group: 'crm', icon: '🏅', label: 'Fiabilité fournisseur (1-5★)',      desc: 'Qualité, rapidité et sérieux du fournisseur',   widget: 'stars',  def: { label: 'Fiabilité', stars: 5 } },
        { type: 'crm_client_prio',     group: 'crm', icon: '👑', label: 'Priorité client (VIP / Standard)',  desc: 'Classification VIP, Récurrent, Standard, À risque', widget: 'cycle_chip', def: { label: 'Segment client', value: 'VIP ⭐', options: ['VIP ⭐', 'Récurrent', 'Nouveau', 'Standard', 'À surveiller'], tone: 'amber' } },

        /* --- FAMILLE 5 : STRATÉGIE, OBJECTIFS, TEMPS & MÉDIAS (20 champs unitaires) --- */
        { type: 'text',                group: 'strategy', icon: 'Aa', label: 'Texte court / Objectif',           desc: 'Ligne de texte éditable universelle',           widget: 'text',   def: { label: 'Intitulé', value: 'À compléter' } },
        { type: 'longtext',            group: 'strategy', icon: '📝', label: 'Note longue / Résumé exécutif',    desc: 'Zone multi-lignes pour synthèse, leçon ou règle', widget: 'longtext', def: { label: 'Synthèse', value: 'Points clés et décisions…' } },
        { type: 'progress',            group: 'strategy', icon: '▰',  label: 'Pourcentage d’avancement (%)',     desc: 'Curseur fluide de 0 % à 100 %',                 widget: 'progress', def: { label: 'Avancement', value: 60 } },
        { type: 'str_kpi_metric',      group: 'strategy', icon: '📊', label: 'KPI chiffré (Actuel / Cible)',     desc: 'Mesure précise avec jauge d’atteinte auto',     widget: 'threshold_bar', def: { label: 'KPI Chiffré', current: '32', target: '50', unit: ' ventes' } },
        { type: 'str_traffic_light',   group: 'strategy', icon: '🚦', label: 'Feu tricolore (Vert/Orange/Rouge)', desc: 'Indicateur de santé visuel immédiat en 1 clic', widget: 'traffic_light', def: { label: 'Santé', light: 'green' } },
        { type: 'str_hypothesis',      group: 'strategy', icon: '🔬', label: 'Hypothèse à tester',               desc: 'Si nous faisons X, alors Y augmentera de Z',    widget: 'text',   def: { label: 'Hypothèse', value: 'Offre packagée → panier moyen +35%' } },
        { type: 'str_risk',            group: 'strategy', icon: '⚡', label: 'Risque identifié',                 desc: 'Menace principale anticipée',                   widget: 'text',   def: { label: 'Risque clé', value: 'Rupture fournisseur sur le Q4' } },
        { type: 'str_plan_b',          group: 'strategy', icon: '🛟', label: 'Plan B / Solution de secours',     desc: 'Alternative prête immédiatement en cas d’échec', widget: 'text',  def: { label: 'Plan B', value: 'Fournisseur secondaire EU validé' } },
        { type: 'str_pro_con',         group: 'strategy', icon: '⚖️', label: 'Avantage (+) / Inconvénient (−)',  desc: 'Bascule Pour ✅ ou Contre ❌ avec argument',      widget: 'pro_con', def: { label: 'Argument', side: 'pro', value: 'Marge élevée dès le 1er mois' } },
        { type: 'str_impact_effort',   group: 'strategy', icon: '🎯', label: 'Score Impact / Effort',            desc: 'Note Impact (1-5) vs Effort (1-5) + verdict',   widget: 'impact_effort', def: { label: 'Impact / Effort', impact: 5, effort: 2 } },
        { type: 'str_decision_crit',   group: 'strategy', icon: '🧭', label: 'Critère de décision',              desc: 'Règle tranchée pour dire Go ou No-Go',          widget: 'text',   def: { label: 'Critère Go', value: 'Marge nette > 30% et ROAS > 2.5' } },
        { type: 'str_lesson',          group: 'strategy', icon: '💡', label: 'Leçon apprise / Erreur à éviter',  desc: 'Capitalisation d’expérience pour ne plus répéter', widget: 'text', def: { label: 'À retenir', value: 'Toujours commander 1 échantillon avant lot' } },
        { type: 'str_habit_streak',    group: 'strategy', icon: '🔥', label: 'Habitude / Série (Streak +1)',     desc: 'Compteur de régularité quotidienne/hebdo',      widget: 'habit_counter', def: { label: 'Série active', count: 5, cadence: 'Quotidien' } },
        { type: 'str_timeblock',       group: 'strategy', icon: '🕒', label: 'Bloc de temps (Timeblock)',        desc: 'Créneau horaire dédié (ex: 09h00 – 11h00)',     widget: 'timeblock', def: { label: 'Timeblock', start: '09:00', end: '10:30' } },
        { type: 'str_duration_est',    group: 'strategy', icon: '⏱️', label: 'Estimation durée',                 desc: '15 min, 30 min, 1h, 2h, Demi-journée…',         widget: 'cycle_chip', def: { label: 'Durée estimée', value: '45 min', options: ['15 min', '30 min', '45 min', '1h', '1h30', '2h', 'Demi-journée', '1 jour'], tone: 'slate' } },
        { type: 'str_energy_load',     group: 'strategy', icon: '🔋', label: 'Charge d’énergie (Faible/Moyenne/Forte)', desc: 'Niveau d’effort mental requis',          widget: 'energy_load', def: { label: 'Énergie requise', level: 'Moyenne' } },
        { type: 'tags',                group: 'strategy', icon: '🏷️', label: 'Tags personnalisés',               desc: 'Étiquettes libres ajoutables en 1 clic',        widget: 'tags',   def: { label: 'Tags', items: ['Priorité', 'Focus'] } },
        { type: 'url',                 group: 'strategy', icon: '🔗', label: 'Lien Ressource / Tutoriel / URL',  desc: 'Lien web externe ouvrable en 1 clic',           widget: 'url',    def: { label: 'Ressource', value: 'https://docs.mon-projet.fr' } },
        { type: 'file',                group: 'strategy', icon: '📎', label: 'Pièce jointe / PDF / Image',       desc: 'Image miniature ou document PDF/capture',       widget: 'file',   def: { label: 'Pièce jointe', fileName: 'Reference.pdf', dataUrl: '' } },
        { type: 'str_quote_rule',      group: 'strategy', icon: '📌', label: 'Règle personnelle / Rappel mental', desc: 'Principe directeur affiché en évidence',       widget: 'text',   def: { label: 'Règle d’or', value: 'Ne jamais scaler sans marge nette vérifiée.' } },
        /* --- TYPES COMPOSABLES DU CONSTRUCTEUR DE CARTE & CHAMP UNITAIRE UNIQUE --- */
        { type: 'unit_modifiable',     group: 'strategy', icon: '⚛️', label: 'Champ Unitaire Modifiable',         desc: 'Champ universel modifiable (titre, contenu et format)', widget: 'text', def: { label: 'Champ', value: 'À modifier…', isModifiableUnit: true } },
        { type: 'bld_case',            group: 'strategy', icon: '▢',  label: 'Case Texte',                        desc: 'Case éditable', widget: 'text', def: { label: 'Case', value: 'Élément…' } },
        { type: 'bld_counter',         group: 'strategy', icon: '🔢', label: 'Petit Compteur (- / +)',            desc: 'Compteur compact +/-', widget: 'counter', def: { label: 'Qté', count: 1 } },
        { type: 'bld_price',           group: 'finance',  icon: '💶', label: 'Prix (€)',                          desc: 'Montant ou prix compact', widget: 'money', def: { label: 'Prix', value: '29', unit: '€', flow: 'in' } },
        { type: 'bld_section',         group: 'strategy', icon: '▬',  label: 'Titre de section',                  desc: 'Séparateur de rubrique', widget: 'section_div', def: { label: 'SECTION', value: 'Rubrique' } }
    ];

    const ATOM_BY_TYPE = {};
    ATOM_CATALOG.forEach(a => { ATOM_BY_TYPE[a.type] = a; });

    function makeProAtom(type, overrides) {
        const spec = ATOM_BY_TYPE[type] || ATOM_BY_TYPE.text;
        const defClone = JSON.parse(JSON.stringify(spec.def || { label: spec.label, value: '' }));
        if (Array.isArray(defClone.items)) {
            defClone.items = defClone.items.map(it => (it && typeof it === 'object') ? Object.assign({}, it, { id: uid('ck') }) : it);
        }
        return Object.assign({ id: uid('f'), type: spec.type, widget: spec.widget || spec.type }, defClone, overrides || {});
    }

    /* ======================================================================
       3. LES 5 GRANDES SUITES DE CARTES & BLOCS (167 CARTES OFFICIELLES)
       Chaque titre demandé par l'utilisateur est présent mot pour mot,
       avec ses champs interactifs pré-câblés et son moteur logique.
       ====================================================================== */
    function F(type, ov) { return () => makeProAtom(type, ov); }

    const MASTER_SUITES = [
        /* ------------------------------------------------------------------
           SUITE 1 : TRÉSORERIE, FLUX FINANCIERS & PRIORITÉS (41 CARTES)
           ------------------------------------------------------------------ */
        {
            id: 'suite_finance',
            num: '1',
            icon: '💰',
            title: 'Trésorerie, Flux & Priorités',
            fullTitle: '1. Trésorerie, Flux Financiers & Priorités Budgétaires',
            color: '#0f766e',
            desc: 'Entrées, ventes, soldes, dépenses P1/P2/P3, marges, seuils, URSSAF, commissions et alertes découvert.',
            cards: [
                { id: 'c1_entree_pot', title: "Entrée d'argent potentielle", icon: '◌', badge: 'Flux +?', color: '#0284c7', logicMode: 'finance', summary: 'Montant espéré, probabilité, date prévue', fields: [F('fin_in_potential',{label:'Montant potentiel',value:'1500'}), F('progress',{label:'Probabilité',value:70}), F('date',{label:'Date attendue'})] },
                { id: 'c1_entree_enc', title: 'Entrée encaissée', icon: '💶', badge: 'Encaissé', color: '#0f766e', logicMode: 'finance', summary: 'Montant réellement reçu, source, preuve', fields: [F('fin_in_cashed',{label:'Montant reçu',value:'1250'}), F('text',{label:'Origine',value:'Virement client'}), F('date',{label:'Date réception',value:todayPlus(0)})] },
                { id: 'c1_vente_prev', title: 'Vente prévue', icon: '📈', badge: 'Prévision', color: '#0284c7', logicMode: 'finance', summary: 'CA prévu, canal, échéance de closing', fields: [F('fin_sale_planned',{label:'CA prévu',value:'980'}), F('src_allowed_chan',{label:'Canal',value:'Boutique / Direct'}), F('date',{label:'Closing prévu'})] },
                { id: 'c1_vente_real', title: 'Vente réalisée', icon: '✅', badge: 'Vente +', color: '#0f766e', logicMode: 'finance', summary: 'Montant encaissé, coût direct et marge', fields: [F('fin_sale_done',{label:'Vente encaissée',value:'890'}), F('fin_var_cost',{label:'Coût direct',value:'290'}), F('crm_pay_status',{label:'Paiement',value:'Payé'})] },
                { id: 'c1_solde_actuel', title: 'Solde actuel', icon: '🏦', badge: 'Banque', color: '#0f766e', logicMode: 'finance', summary: 'Disponible bancaire immédiat + seuil sécurité', fields: [F('fin_balance_cur',{label:'Solde disponible',value:'2450'}), F('fin_if_enough',{label:'Seuil sécurité',available:'2450',required:'1000'})] },
                { id: 'c1_reste_vivre', title: 'Reste à vivre', icon: '🛡️', badge: 'Vital', color: '#0d9488', logicMode: 'finance', summary: 'Revenus encaissés − Charges obligatoires', fields: [F('fin_living_left',{label:'Reste à vivre',income:'2600',expense:'1450'}), F('str_traffic_light',{label:'Niveau confort',light:'green'})] },
                { id: 'c1_solde_net', title: 'Solde net restant', icon: 'Σ', badge: 'Net', color: '#0f766e', logicMode: 'finance', summary: ' Synthèse nette après toutes les sorties', fields: [F('fin_net_left',{label:'Solde net',income:'3400',expense:'2150'}), F('status',{label:'État trésorerie',value:'Validé',tone:'green'})] },
                { id: 'c1_dette', title: 'Dette à rembourser', icon: '📉', badge: 'Passif', color: '#e11d48', logicMode: 'finance', summary: 'Total dû, échéancier mensuel, priorité', fields: [F('fin_debt',{label:'Reste à rembourser',value:'900'}), F('fin_schedule',{label:'Mensualités',amount:'150',paidCount:2,totalCount:8}), F('log_prio_rank',{label:'Priorité',rank:'P1'})] },
                { id: 'c1_creance', title: 'Créance client', icon: '🧾', badge: 'À recevoir', color: '#d97706', logicMode: 'finance', summary: 'Facture due par un client + bouton relance', fields: [F('fin_receivable',{label:'Montant dû',value:'1150'}), F('crm_contact_src',{label:'Client débiteur',value:'Client Pro #14'}), F('date',{label:'Échéance facture'}), F('ntfy',{label:'Relance',btnText:'🔔 Alerte relance créance'})] },
                { id: 'c1_dep_oblig', title: 'Dépense obligatoire', icon: '🔒', badge: 'P1 Vital', color: '#e11d48', logicMode: 'finance', summary: 'Charge incompressible prioritaire P1', fields: [F('fin_exp_mandatory',{label:'Montant P1',value:'780'}), F('log_prio_rank',{label:'Rang',rank:'P1'}), F('date',{label:'Prélèvement le'})] },
                { id: 'c1_dep_opt', title: 'Dépense optionnelle', icon: '✨', badge: 'P3 Bonus', color: '#64748b', logicMode: 'finance', summary: 'Dépense activée uniquement si budget restant', fields: [F('fin_exp_optional',{label:'Montant optionnel',value:'160'}), F('log_prio_rank',{label:'Rang',rank:'P3'}), F('log_lock',{label:'Verrou budget',locked:true,reason:'Attente surplus P1/P2'})] },
                { id: 'c1_abo_mensuel', title: 'Abonnement mensuel', icon: '🔄', badge: 'Récurrent', color: '#475569', logicMode: 'finance', summary: 'Outil/service mensuel, utilité et date', fields: [F('fin_subscription',{label:'Coût mensuel',value:'49'}), F('text',{label:'Service / Outil',value:'Shopify / SaaS'}), F('log_check_valid',{label:'Indispensable ?',checked:true,text:'ROI positif vérifié'})] },
                { id: 'c1_frais_fixes', title: 'Frais fixes', icon: '🏢', badge: 'Structure', color: '#334155', logicMode: 'finance', summary: 'Total des charges fixes mensuelles', fields: [F('fin_fixed_cost',{label:'Total frais fixes',value:'620'}), F('checklist',{label:'Postes fixes',items:[{text:'Loyer / Local',done:true},{text:'Assurance & Banque',done:true},{text:'Télécom / Logiciels',done:false}]})] },
                { id: 'c1_frais_var', title: 'Frais variables', icon: '📊', badge: 'Variable', color: '#0284c7', logicMode: 'finance', summary: 'Coûts proportionnels aux commandes/ventes', fields: [F('fin_var_cost',{label:'Frais variables',value:'310'}), F('text',{label:'Détail',value:'Achats stock + expéditions'})] },
                { id: 'c1_budget_pub', title: 'Budget pub', icon: '📣', badge: 'Ads', color: '#7c3aed', logicMode: 'finance', summary: 'Budget publicitaire, plafond et ventes générées', fields: [F('fin_ad_budget',{label:'Dépense Ads',value:'300'}), F('fin_sale_done',{label:'CA généré',value:'1050'}), F('str_traffic_light',{label:'Rentabilité ROAS',light:'green'})] },
                { id: 'c1_budget_test', title: 'Budget test', icon: '🧪', badge: 'Crash-test', color: '#d97706', logicMode: 'finance', summary: 'Enveloppe plafonnée pour tester sans risque', fields: [F('fin_test_budget',{label:'Plafond test',value:'150'}), F('str_hypothesis',{label:'Hypothèse testée',value:'3 créas vidéo sur produit A'}), F('str_decision_crit',{label:'Stop loss',value:'Couper à 150 € si 0 vente'})] },
                { id: 'c1_marge_brute', title: 'Marge brute', icon: '⚖️', badge: 'Marge', color: '#0d9488', logicMode: 'finance', summary: 'Calcul direct Prix de vente − Coût d’achat', fields: [F('fin_gross_margin',{label:'Vente vs Achat',value:'140',cost:'48',unit:'€',showMargin:true})] },
                { id: 'c1_marge_nette', title: 'Marge nette', icon: '💎', badge: 'Profit Net', color: '#0f766e', logicMode: 'finance', summary: 'Vente − Achat − Frais/Livraison/Pub/URSSAF', fields: [F('fin_net_margin',{label:'Calcul Marge Nette',sale:'149',buy:'45',fees:'34',unit:'€'})] },
                { id: 'c1_calc_reste', title: 'Calculateur de reste', icon: '🧮', badge: 'Auto-Calc', color: '#0f766e', logicMode: 'finance', summary: 'Calcule instantanément ce qu’il reste après charges', fields: [F('fin_in_cashed',{label:'Total disponible',value:'2200'}), F('fin_exp_mandatory',{label:'Charges P1',value:'1150'}), F('fin_var_cost',{label:'Autres sorties',value:'350'})] },
                { id: 'c1_cadenas_prio', title: 'Cadenas de priorité', icon: '🔒', badge: 'Verrou', color: '#d97706', logicMode: 'if_then', summary: 'Bloque une dépense tant que P1 n’est pas couvert', fields: [F('log_lock',{label:'État du cadenas',locked:true,reason:'Couvrir charges P1 d’abord'}), F('fin_if_enough',{label:'Seuil déblocage',available:'850',required:'1200'})] },
                { id: 'c1_rang_prio', title: 'Rang de priorité (P1 / P2 / P3)', icon: '🥇', badge: 'Arbitrage', color: '#0284c7', logicMode: 'finance', summary: 'Classement strict P1 Vital · P2 Utile · P3 Bonus', fields: [F('log_prio_rank',{label:'Niveau priorité',rank:'P1'}), F('fin_exp_mandatory',{label:'Montant associé',value:'500'}), F('text',{label:'Justification',value:'Indispensable à l’activité'})] },
                { id: 'c1_jauge_fin', title: 'Jauge de financement', icon: '🔋', badge: 'Cagnotte', color: '#0d9488', logicMode: 'finance', summary: 'Progression € vers un achat ou investissement', fields: [F('fin_threshold_bar',{label:'Financement réuni',current:'1400',target:'2000',unit:'€'}), F('date',{label:'Objectif date'})] },
                { id: 'c1_barre_seuil', title: 'Barre de seuil atteint', icon: '🎯', badge: 'Palier', color: '#0f766e', logicMode: 'finance', summary: 'Indique si le point mort / seuil est franchi', fields: [F('fin_threshold_bar',{label:'Seuil rentabilité',current:'2100',target:'2000',unit:'€'}), F('status',{label:'Verdict',value:'Validé',tone:'green'})] },
                { id: 'c1_cond_montant', title: 'Condition SI montant suffisant', icon: '≥', badge: 'SI Budget', color: '#7c3aed', logicMode: 'if_then', summary: 'Débloque la suite uniquement si Solde ≥ Requis', fields: [F('fin_if_enough',{label:'Vérification budget',available:'1500',required:'1200',unit:'€'}), F('log_unlocked_act',{label:'ALORS débloquer',value:'Lancer la commande stock'})] },
                { id: 'c1_alerte_decouv', title: 'Alerte découvert', icon: '🚨', badge: 'Sécurité', color: '#e11d48', logicMode: 'finance', summary: 'Surveillance du plancher bancaire + alerte ntfy', fields: [F('fin_balance_cur',{label:'Solde surveillé',value:'320'}), F('fin_if_enough',{label:'Plancher anti-découvert',available:'320',required:'500'}), F('ntfy',{label:'Urgence',btnText:'🔔 Alerte solde bas'})] },
                { id: 'c1_alerte_ech', title: 'Alerte échéance', icon: '⏰', badge: 'Échéance', color: '#d97706', logicMode: 'finance', summary: 'Compte à rebours avant prélèvement ou facture', fields: [F('log_countdown',{label:'Échéance',value:todayPlus(4)}), F('fin_exp_mandatory',{label:'Montant à prévoir',value:'420'}), F('ntfy',{label:'Rappel',btnText:'🔔 Programmer rappel ntfy'})] },
                { id: 'c1_echeancier', title: 'Échéancier de paiement', icon: '🗓️', badge: 'X / N', color: '#0284c7', logicMode: 'finance', summary: 'Suivi précis des paiements en plusieurs fois', fields: [F('fin_schedule',{label:'Paiement échelonné',amount:'250',paidCount:2,totalCount:4,unit:'€'}), F('date',{label:'Prochaine échéance',value:todayPlus(15)})] },
                { id: 'c1_mensualite', title: 'Mensualité', icon: '📅', badge: 'Mensuel', color: '#475569', logicMode: 'finance', summary: 'Crédit, leasing ou règlement mensuel fixe', fields: [F('fin_exp_mandatory',{label:'Mensualité',value:'195'}), F('text',{label:'Organisme',value:'Mensualité équipement'}), F('date',{label:'Date prélèvement'})] },
                { id: 'c1_solde_cible', title: 'Solde cible', icon: '🏁', badge: 'Cap €', color: '#0d9488', logicMode: 'finance', summary: 'Niveau de compte visé en fin de mois', fields: [F('fin_target_bal',{label:'Progression solde',current:'2800',target:'4000',unit:'€'})] },
                { id: 'c1_obj_treso', title: 'Objectif de trésorerie', icon: '🏆', badge: 'Trésorerie', color: '#0f766e', logicMode: 'finance', summary: 'Cible de cash disponible + plan d’alimentation', fields: [F('fin_target_bal',{label:'Trésorerie cible',current:'4500',target:'10000',unit:'€'}), F('checklist',{label:'Leviers cash',items:[{text:'Encaisser acomptes',done:true},{text:'Couper abonnements inutiles',done:false}]})] },
                { id: 'c1_virement_int', title: 'Virement interne', icon: '⇄', badge: 'Transfert', color: '#0284c7', logicMode: 'finance', summary: 'Répartition Compte Courant → Réserve / URSSAF', fields: [F('number',{label:'Montant viré',value:'500',unit:'€'}), F('text',{label:'De → Vers',value:'Compte Pro → Livret Sécurité'}), F('date',{label:'Exécuté le',value:todayPlus(0)})] },
                { id: 'c1_reserve_secu', title: 'Réserve de sécurité', icon: '🛟', badge: 'Matelas', color: '#0f766e', logicMode: 'finance', summary: 'Épargne de précaution (3 à 6 mois de charges)', fields: [F('fin_safety_res',{label:'Réserve actuelle',value:'3000'}), F('fin_threshold_bar',{label:'Couverture 3 mois',current:'3000',target:'4500',unit:'€'})] },
                { id: 'c1_prov_urssaf', title: 'Provision taxes et URSSAF', icon: '🏛️', badge: 'Taxes %', color: '#d97706', logicMode: 'finance', summary: 'Calcul automatique des cotisations à isoler', fields: [F('fin_urssaf_tax',{label:'Cotisations URSSAF',base:'3200',rate:'22',unit:'€'}), F('status',{label:'Mis de côté ?',value:'En cours',tone:'amber'})] },
                { id: 'c1_comm_plat', title: 'Commission plateforme', icon: '🏪', badge: 'Frais %', color: '#64748b', logicMode: 'finance', summary: 'Commission marketplace (Amazon, Vinted, Etsy, Uber…)', fields: [F('fin_stripe_fee',{label:'Commission prélevée',base:'150',rate:'12',unit:'€'}), F('text',{label:'Plateforme',value:'Marketplace (12%)'})] },
                { id: 'c1_frais_stripe', title: 'Frais Stripe', icon: '💳', badge: 'Paiement', color: '#6366f1', logicMode: 'finance', summary: 'Frais processeur CB / Stripe / PayPal', fields: [F('fin_stripe_fee',{label:'Frais Stripe (~2.9%)',base:'1200',rate:'2.9',unit:'€'}), F('text',{label:'Passerelle',value:'Stripe Checkout'})] },
                { id: 'c1_cout_fourn', title: 'Coût fournisseur', icon: '🏭', badge: 'Achat', color: '#475569', logicMode: 'finance', summary: 'Montant facture fournisseur / achat marchandise', fields: [F('fin_exp_mandatory',{label:'Coût marchandise',value:'480'}), F('crm_contact_src',{label:'Fournisseur',value:'Grossiste Pro'}), F('crm_pay_status',{label:'Règlement',value:'Payé'})] },
                { id: 'c1_cout_livr', title: 'Coût livraison', icon: '🚚', badge: 'Transport', color: '#0284c7', logicMode: 'finance', summary: 'Frais de port réels par envoi ou lot', fields: [F('fin_ship_pack_cost',{label:'Frais d’expédition',value:'5.90'}), F('src_ship_type',{label:'Transporteur',value:'Mondial Relay'})] },
                { id: 'c1_cout_emball', title: 'Coût emballage', icon: '📦', badge: 'Packaging', color: '#64748b', logicMode: 'finance', summary: 'Cartons, enveloppes bulles, scotch, étiquettes', fields: [F('fin_ship_pack_cost',{label:'Coût packaging / u',value:'0.85'}), F('src_stock_qty',{label:'Stock cartons',qty:45,minQty:15})] },
                { id: 'c1_cout_retour', title: 'Coût retour / SAV', icon: '↩️', badge: 'Pertes SAV', color: '#e11d48', logicMode: 'finance', summary: 'Frais retour, casse ou geste commercial', fields: [F('fin_return_cost',{label:'Perte / Retour',value:'18.00'}), F('text',{label:'Motif',value:'Colis endommagé / échange'})] },
                { id: 'c1_flux_entrant', title: 'Flux entrant', icon: '⬇️', badge: 'Cash In +', color: '#0f766e', logicMode: 'finance', summary: 'Source de revenus alimentant le système', fields: [F('fin_in_cashed',{label:'Flux entrant',value:'1900'}), F('text',{label:'Canal source',value:'Ventes principales'})] },
                { id: 'c1_flux_sortant', title: 'Flux sortant', icon: '⬆️', badge: 'Cash Out −', color: '#e11d48', logicMode: 'finance', summary: 'Sortie de trésorerie à déduire du solde', fields: [F('fin_exp_mandatory',{label:'Flux sortant',value:'840'}), F('text',{label:'Destination',value:'Charges & Achats'})] }
            ]
        },

        /* ------------------------------------------------------------------
           SUITE 2 : MATRICE DE CANAUX PRODUITS — SOURCE VS VENTE (30 CARTES)
           ------------------------------------------------------------------ */
        {
            id: 'suite_sourcing',
            num: '2',
            icon: '📦',
            title: 'Canaux Produits (Source vs Vente)',
            fullTitle: '2. Matrice de Canaux Produits (Source d’Achat vs Canaux de Vente)',
            color: '#0284c7',
            desc: 'Anti-doublon plateforme, canaux autorisés/interdits, écart de marge, stock, rupture, variantes, SKU et tests.',
            cards: [
                { id: 'c2_source_achat', title: "Source d'achat", icon: '🛒', badge: 'Origine', color: '#0284c7', logicMode: 'sourcing', summary: 'Où et à quel prix le produit est acheté', fields: [F('src_buy_platform',{label:'Source d’achat',value:'Leboncoin'}), F('src_buy_price',{label:'Prix payé',value:'35'}), F('src_supplier_url',{label:'Lien source'})] },
                { id: 'c2_plat_sourcing', title: 'Plateforme de sourcing', icon: '🌐', badge: 'Sourcing', color: '#0369a1', logicMode: 'sourcing', summary: 'Plateforme fournisseur, fiabilité et délai', fields: [F('src_buy_platform',{label:'Plateforme',value:'AliExpress / Grossiste'}), F('crm_supplier_trust',{label:'Fiabilité',stars:4}), F('src_ship_delay',{label:'Délai',value:'3 à 5 jours'})] },
                { id: 'c2_canal_autorise', title: 'Canal de vente autorisé', icon: '✅', badge: 'Autorisé', color: '#16a34a', logicMode: 'sourcing', summary: 'Plateforme validée où publier sans conflit', fields: [F('src_allowed_chan',{label:'Canal autorisé',value:'Vinted'}), F('src_msrp_price',{label:'Prix affiché',value:'79'}), F('src_live_ad_url',{label:'Lien annonce'})] },
                { id: 'c2_canal_interdit', title: 'Canal de vente interdit', icon: '⛔', badge: 'Interdit', color: '#e11d48', logicMode: 'sourcing', summary: 'Plateforme bloquée pour éviter conflit/bannissement', fields: [F('src_forbid_chan',{label:'Canal interdit',value:'Leboncoin'}), F('text',{label:'Raison blocage',value:'Même plateforme que l’achat source'})] },
                { id: 'c2_badge_vert', title: 'Badge vert autorisé', icon: '🟢', badge: 'GO VENTE', color: '#16a34a', logicMode: 'sourcing', summary: 'Feu vert officiel de publication sur canal', fields: [F('status',{label:'Autorisation',value:'Validé',tone:'green'}), F('src_allowed_chan',{label:'Canal validé',value:'eBay / Boutique'})] },
                { id: 'c2_badge_rouge', title: 'Badge rouge bloqué', icon: '🔴', badge: 'STOP CANAL', color: '#e11d48', logicMode: 'sourcing', summary: 'Interdiction stricte de publication sur ce canal', fields: [F('status',{label:'Restriction',value:'Urgent',tone:'red'}), F('src_forbid_chan',{label:'Canal bloqué',value:'Leboncoin'})] },
                { id: 'c2_regle_antidup', title: 'Règle anti-doublon', icon: '🛡️', badge: 'Anti-Doublon', color: '#0f766e', logicMode: 'sourcing', summary: 'Détecte automatiquement si Source = Canal de vente', fields: [F('src_buy_platform',{label:'Acheté sur',value:'Vinted'}), F('src_allowed_chan',{label:'Revendu sur',value:'eBay'}), F('src_forbid_chan',{label:'Interdit sur',value:'Vinted'}), F('src_antidup_rule',{label:'Contrôle actif'})] },
                { id: 'c2_alerte_conflit', title: 'Alerte conflit de plateforme', icon: '⚠️', badge: 'Conflit', color: '#d97706', logicMode: 'sourcing', summary: 'Vérifie la séparation étanche des plateformes', fields: [F('src_buy_platform',{label:'Plateforme source',value:'Leboncoin'}), F('src_allowed_chan',{label:'Canal revente',value:'Vinted'}), F('str_traffic_light',{label:'Sécurité compte',light:'green'})] },
                { id: 'c2_lien_fourn', title: 'Lien fournisseur', icon: '🏭', badge: 'URL Source', color: '#475569', logicMode: 'sourcing', summary: 'Accès direct fiche fournisseur + contact + tarif', fields: [F('src_supplier_url',{label:'URL Fournisseur',value:'https://fournisseur-pro.com'}), F('src_buy_price',{label:'Tarif négocié',value:'22'}), F('crm_supplier_trust',{label:'Note',stars:5})] },
                { id: 'c2_lien_ann_src', title: 'Lien annonce source', icon: '🔎', badge: 'Annonce Achat', color: '#0284c7', logicMode: 'sourcing', summary: 'Lien de l’opportunité dénichée à l’achat', fields: [F('src_supplier_url',{label:'Annonce source',value:'https://leboncoin.fr/ad/...'}), F('src_buy_price',{label:'Prix négocié',value:'40'}), F('src_condition',{label:'État',value:'Très bon état'})] },
                { id: 'c2_lien_ann_pub', title: 'Lien annonce publiée', icon: '📢', badge: 'En ligne', color: '#0f766e', logicMode: 'sourcing', summary: 'Suivi de votre annonce en vente et de son prix', fields: [F('src_live_ad_url',{label:'URL publiée',value:'https://vinted.fr/items/...'}), F('src_allowed_chan',{label:'Plateforme',value:'Vinted'}), F('src_msrp_price',{label:'Prix affiché',value:'85'})] },
                { id: 'c2_lien_crea', title: 'Lien créa / vidéo', icon: '🎬', badge: 'Créa Ads', color: '#7c3aed', logicMode: 'sourcing', summary: 'Lien vidéo TikTok/Reels/Drive + statut test', fields: [F('src_live_ad_url',{label:'Lien vidéo / Drive',value:'https://drive.google.com/...'}), F('src_test_status',{label:'Performance',value:'En test pub'})] },
                { id: 'c2_prix_achat', title: "Prix d'achat", icon: '🏷️', badge: 'Coût Achat', color: '#475569', logicMode: 'finance', summary: 'Prix payé au vendeur + frais de port achat', fields: [F('src_buy_price',{label:'Prix d’achat',value:'32'}), F('fin_ship_pack_cost',{label:'Port achat',value:'4.50'})] },
                { id: 'c2_prix_conseille', title: 'Prix de vente conseillé', icon: '💶', badge: 'PVC', color: '#0284c7', logicMode: 'sourcing', summary: 'Prix marché recommandé face aux concurrents', fields: [F('src_msrp_price',{label:'Prix conseillé',value:'79'}), F('src_competitor',{label:'Marché actuel',value:'75 € à 89 €'})] },
                { id: 'c2_prix_psycho', title: 'Prix psychologique', icon: '🧠', badge: 'Conversion', color: '#0d9488', logicMode: 'sourcing', summary: 'Tarif optimisé (ex: 49,90 €) + marge nette', fields: [F('src_psych_price',{label:'Prix psychologique',value:'69.90'}), F('fin_net_margin',{label:'Marge au prix psycho',sale:'69.90',buy:'28',fees:'8.90'})] },
                { id: 'c2_ecart_marge', title: 'Écart de marge', icon: '📐', badge: 'Spread €/%', color: '#0f766e', logicMode: 'sourcing', summary: 'Calcul instantané Prix revente − Prix source', fields: [F('src_margin_gap',{label:'Revente vs Source',value:'89',cost:'34',unit:'€',showMargin:true}), F('fin_ship_pack_cost',{label:'Frais annexes',value:'6.50'})] },
                { id: 'c2_qte_stock', title: 'Quantité en stock', icon: '📦', badge: 'Inventaire', color: '#0284c7', logicMode: 'sourcing', summary: 'Compteur +/- en direct avec seuil d’alerte', fields: [F('src_stock_qty',{label:'Unités en stock',qty:12,minQty:3}), F('src_sku',{label:'SKU',value:'STK-104'})] },
                { id: 'c2_alerte_rupture', title: 'Alerte rupture de stock', icon: '🚨', badge: 'Rupture', color: '#e11d48', logicMode: 'sourcing', summary: 'Déclenche une alerte dès que Stock ≤ Minimum', fields: [F('src_stock_qty',{label:'Stock critique',qty:2,minQty:3}), F('ntfy',{label:'Réassort',btnText:'🔔 Alerte réassort fournisseur'})] },
                { id: 'c2_delai_exped', title: "Délai d'expédition", icon: '⏱️', badge: 'SLA Envoi', color: '#0369a1', logicMode: 'sourcing', summary: 'Engagement de préparation et remise transporteur', fields: [F('src_ship_delay',{label:'Délai expédition',value:'24h - 48h'}), F('log_check_valid',{label:'Prêt à poster',checked:true,text:'Emballage prêt d’avance'})] },
                { id: 'c2_type_livr', title: 'Type de livraison', icon: '🚚', badge: 'Mode Envoi', color: '#475569', logicMode: 'sourcing', summary: 'Transporteur choisi et coût associé', fields: [F('src_ship_type',{label:'Mode livraison',value:'Mondial Relay'}), F('fin_ship_pack_cost',{label:'Tarif port',value:'4.90'})] },
                { id: 'c2_variante', title: 'Variante produit', icon: '🎨', badge: 'Déclinaison', color: '#7c3aed', logicMode: 'sourcing', summary: 'Couleur, taille, version et stock dédié', fields: [F('src_variant',{label:'Variante',value:'Noir Mat · Version Pro'}), F('src_stock_qty',{label:'Stock variante',qty:6,minQty:2})] },
                { id: 'c2_sku_ref', title: 'SKU / Référence interne', icon: '🔢', badge: 'Code SKU', color: '#334155', logicMode: 'sourcing', summary: 'Identifiant unique casier / entrepôt / annonce', fields: [F('src_sku',{label:'Code SKU',value:'SKU-2026-A01'}), F('text',{label:'Emplacement',value:'Bac A · Étagère 2'})] },
                { id: 'c2_etat_prod', title: 'État du produit (Neuf / Occasion)', icon: '✨', badge: 'Condition', color: '#0d9488', logicMode: 'sourcing', summary: 'État exact + contrôle des défauts éventuels', fields: [F('src_condition',{label:'État',value:'Neuf scellé'}), F('text',{label:'Observation',value:'Boîte intacte, complet avec accessoires'})] },
                { id: 'c2_preuve_achat', title: "Preuve d'achat", icon: '🧾', badge: 'Facture', color: '#0f766e', logicMode: 'sourcing', summary: 'Facture / ticket / reçu pour garantie & authenticité', fields: [F('file',{label:'Facture / Reçu',fileName:'Facture_achat_source.pdf'}), F('date',{label:'Date d’achat',value:todayPlus(-3)})] },
                { id: 'c2_statut_test', title: 'Statut de test produit', icon: '🧪', badge: 'Crash-Test', color: '#d97706', logicMode: 'sourcing', summary: 'Cycle de validation : Sourcing → Test → Winner', fields: [F('src_test_status',{label:'Phase actuelle',value:'En test pub'}), F('src_potential_stars',{label:'Potentiel',stars:4}), F('str_decision_crit',{label:'Verdict',value:'Scaler si 5 ventes < 100€ pub'})] },
                { id: 'c2_note_potentiel', title: 'Note potentiel produit', icon: '⭐', badge: 'Scoring ★', color: '#eab308', logicMode: 'sourcing', summary: 'Notation sur 5 étoiles + demande + marge', fields: [F('src_potential_stars',{label:'Note potentiel',stars:5}), F('src_margin_gap',{label:'Marge unitaire',value:'75',cost:'25',unit:'€',showMargin:true})] },
                { id: 'c2_score_risque', title: 'Score de risque', icon: '⚠️', badge: 'Risque /10', color: '#e11d48', logicMode: 'sourcing', summary: 'Évalue casse, retour SAV, blocage ou saturation', fields: [F('src_risk_score',{label:'Indice de risque',score:3}), F('str_plan_b',{label:'Parade',value:'Vérifier photos + double emballage'})] },
                { id: 'c2_concurrent_prin', title: 'Concurrent principal', icon: '🕵️', badge: 'Benchmark', color: '#475569', logicMode: 'sourcing', summary: 'Prix, offre et faiblesse exploitable du concurrent', fields: [F('src_competitor',{label:'Concurrent #1',value:'Boutique Alpha · 89 €'}), F('text',{label:'Notre avantage',value:'Livraison 48h + garantie incluse'})] },
                { id: 'c2_lien_concurrent', title: 'Lien concurrent', icon: '🔗', badge: 'Veille URL', color: '#64748b', logicMode: 'sourcing', summary: 'Lien direct vers la page ou boutique concurrente', fields: [F('url',{label:'URL Concurrent',value:'https://concurrent-exemple.fr'}), F('src_msrp_price',{label:'Son prix',value:'89'})] },
                { id: 'c2_captures_prod', title: "Captures d'écran produit", icon: '📸', badge: 'Visuels', color: '#0284c7', logicMode: 'sourcing', summary: 'Photos HD du produit / captures d’annonces', fields: [F('file',{label:'Photo principale',fileName:'Visuel_produit_HD.png'}), F('checklist',{label:'Pack photos',items:[{text:'Fond propre / lumière',done:true},{text:'Photo détails & étiquette',done:false}]})] }
            ]
        },

        /* ------------------------------------------------------------------
           SUITE 3 : PROCHAINE ACTION DÉBLOQUÉE & LOGIQUE SI/ALORS (33 CARTES)
           ------------------------------------------------------------------ */
        {
            id: 'suite_logic',
            num: '3',
            icon: '🔓',
            title: 'Logique SI/ALORS & Action Débloquée',
            fullTitle: '3. Vue « Prochaine Action Débloquée » & Portes Logiques SI / ALORS',
            color: '#7c3aed',
            desc: 'Triggers, SI / SINON / ET / OU, cadenas actifs, dépendances amont, connecteurs typés, minuteurs et validations.',
            cards: [
                { id: 'c3_trigger', title: 'Déclencheur (Trigger)', icon: '⚡', badge: 'Trigger', color: '#0284c7', logicMode: 'if_then', summary: 'Événement initial qui lance toute la chaîne', fields: [F('text',{label:'Quand arrive',value:'Nouvelle vente / Entrée reçue'}), F('log_quick_btn',{label:'Activation',btnText:'⚡ Activer le déclencheur'})] },
                { id: 'c3_cond_si', title: 'Condition SI', icon: '❓', badge: 'SI (IF)', color: '#7c3aed', logicMode: 'if_then', summary: 'Vérifie une condition avant d’ouvrir la suite', fields: [F('log_if',{label:'Condition SI',expr:'Budget ≥ 500 € et Stock OK',passed:true}), F('log_unlocked_act',{label:'ALORS activer',value:'Lancer l’étape suivante'})] },
                { id: 'c3_cond_sinon', title: 'Condition SINON', icon: '↪️', badge: 'SINON (ELSE)', color: '#e11d48', logicMode: 'if_then', summary: 'Chemin alternatif exécuté en cas de refus/échec', fields: [F('log_else',{label:'SINON faire',value:'Activer Plan B économique'}), F('status',{label:'Branche',value:'En attente',tone:'amber'})] },
                { id: 'c3_cond_et', title: 'Condition ET', icon: '∧', badge: 'Porte ET', color: '#6d28d9', logicMode: 'if_then', summary: 'Débloque uniquement si TOUTES les entrées sont finies', fields: [F('log_gate_and_or',{label:'Opérateur',value:'ET (Toutes requises)'}), F('checklist',{label:'Conditions cumulatives',items:[{text:'Condition A validée',done:true},{text:'Condition B validée',done:false}]})] },
                { id: 'c3_cond_ou', title: 'Condition OU', icon: '∨', badge: 'Porte OU', color: '#0284c7', logicMode: 'if_then', summary: 'Débloque dès qu’AU MOINS UNE entrée est validée', fields: [F('log_gate_and_or',{label:'Opérateur',value:'OU (1 seule suffit)'}), F('checklist',{label:'Voies possibles',items:[{text:'Option 1 : Paiement CB',done:true},{text:'Option 2 : Virement reçu',done:false}]})] },
                { id: 'c3_porte_logique', title: 'Porte logique', icon: '⊕', badge: 'Gate', color: '#7c3aed', logicMode: 'if_then', summary: 'Aiguillage intelligent Oui / Non configurable', fields: [F('log_gate_and_or',{label:'Type de porte',value:'ET (Toutes requises)'}), F('log_if',{label:'Règle de passage',expr:'Prérequis amont = 100%',passed:true})] },
                { id: 'c3_bloqueur_dep', title: 'Bloqueur / Dépendance', icon: '🚧', badge: 'Bloqueur', color: '#e11d48', logicMode: 'if_then', summary: 'Verrouille les cartes aval tant que non résolu', fields: [F('log_lock',{label:'Blocage actif',locked:true,reason:'Attente pièce / validation'}), F('log_quick_btn',{label:'Résolution',btnText:'🔓 Lever le blocage'})] },
                { id: 'c3_act_requise', title: 'Action requise avant', icon: '⛓️', badge: 'Prérequis', color: '#d97706', logicMode: 'if_then', summary: 'Étape obligatoire à cocher pour libérer la suite', fields: [F('log_prereq',{label:'À finir avant',value:'Valider le devis signé'}), F('log_quick_btn',{label:'Terminer',btnText:'✓ Prérequis terminé'})] },
                { id: 'c3_act_debloquee', title: 'Action débloquée', icon: '🟢', badge: 'Débloqué', color: '#16a34a', logicMode: 'if_then', summary: 'Affiche en direct si les blocs amont la libèrent', fields: [F('log_unlocked_act',{label:'Action à exécuter',value:'Publier l’offre & encaisser'}), F('str_duration_est',{label:'Durée',value:'30 min'}), F('log_quick_btn',{label:'Exécution',btnText:'✓ Marquer fait'})] },
                { id: 'c3_proch_etape', title: 'Prochaine étape prioritaire', icon: '🚀', badge: 'Focus #1', color: '#0f766e', logicMode: 'if_then', summary: 'L’action n°1 à plus fort levier dès maintenant', fields: [F('log_prio_rank',{label:'Priorité',rank:'P1'}), F('log_unlocked_act',{label:'Action #1',value:'Finaliser et envoyer l’offre'}), F('log_timer_preset',{label:'Fenêtre',value:'24h'})] },
                { id: 'c3_cadenas_actif', title: 'Cadenas actif', icon: '🔒', badge: 'Verrouillé', color: '#e11d48', logicMode: 'if_then', summary: 'Cadenas manuel/logique ouvrable en 1 clic', fields: [F('log_lock',{label:'Cadenas',locked:true,reason:'Sécurité activée'})] },
                { id: 'c3_badge_attente', title: 'Badge « En attente »', icon: '⏸️', badge: 'Statut', color: '#64748b', logicMode: 'if_then', summary: 'Carte d’état En attente d’un retour externe', fields: [F('status',{label:'État actuel',value:'En attente',tone:'amber'}), F('text',{label:'Attendu de',value:'Réponse client / fournisseur'})] },
                { id: 'c3_badge_bloque', title: 'Badge « Bloqué »', icon: '⛔', badge: 'Statut', color: '#e11d48', logicMode: 'if_then', summary: 'Carte d’état Bloqué avec cause précise', fields: [F('status',{label:'État actuel',value:'Bloqué',tone:'red'}), F('text',{label:'Cause blocage',value:'Budget ou prérequis manquant'})] },
                { id: 'c3_badge_pret', title: 'Badge « Prêt à faire »', icon: '🟢', badge: 'Statut', color: '#16a34a', logicMode: 'if_then', summary: 'Carte d’état Prêt à exécuter immédiatement', fields: [F('status',{label:'État actuel',value:'Prêt à faire',tone:'green'}), F('log_unlocked_act',{label:'Go immédiat',value:'Tous les feux sont au vert'})] },
                { id: 'c3_badge_encours', title: 'Badge « En cours »', icon: '🔵', badge: 'Statut', color: '#0284c7', logicMode: 'if_then', summary: 'Carte d’état En cours avec barre %', fields: [F('status',{label:'État actuel',value:'En cours',tone:'blue'}), F('progress',{label:'Progression',value:55})] },
                { id: 'c3_badge_termine', title: 'Badge « Terminé »', icon: '✅', badge: 'Statut', color: '#0f766e', logicMode: 'if_then', summary: 'Carte d’état Terminé & validé à 100 %', fields: [F('status',{label:'État actuel',value:'Terminé',tone:'green'}), F('progress',{label:'Progression',value:100})] },
                { id: 'c3_conn_depend', title: 'Connecteur « Dépend de »', icon: '🔗', badge: 'Liaison', color: '#64748b', isConnectorPreset: true, edgePreset: { label: 'Dépend de', color: '#64748b', style: 'ortho', dashed: false }, summary: 'Relie 2 blocs sélectionnés (ou crée une paire liée) avec « Dépend de »', fields: [F('relation',{label:'Dépend de'})] },
                { id: 'c3_conn_finance', title: 'Connecteur « Finance »', icon: '💶', badge: 'Liaison €', color: '#0f766e', isConnectorPreset: true, edgePreset: { label: 'Finance', color: '#0d9488', style: 'curve', dashed: false }, summary: 'Relie une Entrée vers une Dépense/Projet qu’elle finance', fields: [F('relation',{label:'Finance'})] },
                { id: 'c3_conn_debloque', title: 'Connecteur « Débloque »', icon: '🔓', badge: 'Liaison Go', color: '#0284c7', isConnectorPreset: true, edgePreset: { label: 'Débloque', color: '#0284c7', style: 'ortho', dashed: false }, summary: 'Relie un prérequis vers la Prochaine Action qu’il débloque', fields: [F('relation',{label:'Débloque'})] },
                { id: 'c3_conn_sivalide', title: 'Connecteur « Si validé alors »', icon: '✅', badge: 'Branche OUI', color: '#16a34a', isConnectorPreset: true, edgePreset: { label: 'Si validé alors', color: '#16a34a', style: 'ortho', dashed: false }, summary: 'Flèche verte conditionnelle : exécutée si la condition est VRAIE', fields: [F('relation',{label:'Si validé →'})] },
                { id: 'c3_conn_sirefuse', title: 'Connecteur « Si refusé alors »', icon: '❌', badge: 'Branche NON', color: '#e11d48', isConnectorPreset: true, edgePreset: { label: 'Si refusé alors', color: '#e11d48', style: 'ortho', dashed: true }, summary: 'Flèche rouge pointillée : exécutée si la condition échoue', fields: [F('relation',{label:'Si refusé →'})] },
                { id: 'c3_minuteur', title: 'Minuteur / Délai (48h / 7j)', icon: '⏳', badge: 'SLA', color: '#d97706', logicMode: 'if_then', summary: 'Délai maximum accordé (24h, 48h, 7j, 14j…)', fields: [F('log_timer_preset',{label:'Délai fixé',value:'48h'}), F('log_countdown',{label:'Date limite',value:todayPlus(2)})] },
                { id: 'c3_rebours', title: 'Compte à rebours', icon: '⏱️', badge: 'J-X', color: '#e11d48', logicMode: 'if_then', summary: 'Affiche en temps réel le nombre de jours restants', fields: [F('log_countdown',{label:'Deadline J-X',value:todayPlus(7)}), F('ntfy',{label:'Alerte',btnText:'🔔 Rappel avant deadline'})] },
                { id: 'c3_ech_stricte', title: 'Échéance stricte', icon: '📅', badge: 'Impératif', color: '#be123c', logicMode: 'if_then', summary: 'Date butoir non négociable + priorité critique', fields: [F('log_countdown',{label:'Date butoir',value:todayPlus(3)}), F('priority',{label:'Urgence',value:'Critique',tone:'red'})] },
                { id: 'c3_date_relance', title: 'Date de relance', icon: '🔁', badge: 'Relance', color: '#0284c7', logicMode: 'if_then', summary: 'Planification de relance avec bouton push ntfy', fields: [F('date',{label:'Relancer le',value:todayPlus(2)}), F('text',{label:'Canal relance',value:'WhatsApp + Email'}), F('ntfy',{label:'Push',btnText:'🔔 Alerte relance'})] },
                { id: 'c3_alerte_ntfy', title: 'Alerte ntfy', icon: '🔔', badge: 'Push Mobile', color: '#0f766e', logicMode: 'if_then', summary: 'Déclenche une notification push instantanée sur téléphone', fields: [F('text',{label:'Message push',value:'Action prioritaire débloquée !'}), F('ntfy',{label:'Téléphone',btnText:'🔔 Envoyer sur mon téléphone'})] },
                { id: 'c3_niv_urgence', title: "Niveau d'urgence", icon: '🚨', badge: 'Urgence', color: '#e11d48', logicMode: 'if_then', summary: 'Classification Critique / Haute / Normale / Basse', fields: [F('priority',{label:'Niveau urgence',value:'Critique',tone:'red'}), F('log_prio_rank',{label:'Rang',rank:'P1'})] },
                { id: 'c3_regle_auto', title: "Règle d'automatisation", icon: '🤖', badge: 'Auto-Rule', color: '#7c3aed', logicMode: 'if_then', summary: 'Définit une règle automatique SI [X] → ALORS [Y]', fields: [F('log_auto_rule',{label:'Quand → Alors',value:'SI Paiement reçu → Débloquer Livraison'}), F('src_antidup_rule',{label:'État règle',active:true,text:'Règle active en continu'})] },
                { id: 'c3_btn_rapide', title: "Bouton d'action rapide", icon: '▶️', badge: '1-Clic', color: '#0f766e', logicMode: 'if_then', summary: 'Valide immédiatement l’étape et libère les cartes aval', fields: [F('text',{label:'Action rapide',value:'Validation express'}), F('log_quick_btn',{label:'Exécuter',btnText:'✓ Valider & Débloquer la suite'})] },
                { id: 'c3_case_valid', title: 'Case à cocher validation', icon: '☑️', badge: 'Check Go', color: '#0d9488', logicMode: 'if_then', summary: 'Contrôle binaire validé / non validé', fields: [F('log_check_valid',{label:'Contrôle qualité',checked:false,text:'Vérifié et conforme à 100%'})] },
                { id: 'c3_soustache', title: 'Sous-tâche atomique', icon: '🔹', badge: 'Atomique', color: '#0284c7', logicMode: 'if_then', summary: 'Micro-actions rapides faisables en moins de 30 min', fields: [F('checklist',{label:'Micro-étapes',items:[{text:'Action 1 (10 min)',done:true},{text:'Action 2 (15 min)',done:false}]}), F('str_duration_est',{label:'Temps total',value:'30 min'})] },
                { id: 'c3_preuve_real', title: 'Preuve de réalisation', icon: '📸', badge: 'Preuve', color: '#0f766e', logicMode: 'if_then', summary: 'Capture d’écran, reçu ou lien prouvant le résultat', fields: [F('log_proof',{label:'Fichier preuve',fileName:'Capture_validation.png'}), F('url',{label:'Lien livrable',value:'https://...'})] },
                { id: 'c3_resultat_att', title: 'Résultat attendu', icon: '🏆', badge: 'Outcome', color: '#0d9488', logicMode: 'if_then', summary: 'Définition mesurable du succès final de la branche', fields: [F('log_expected_out',{label:'Critère de réussite',value:'100% fonctionnel et encaissé'}), F('str_kpi_metric',{label:'Cible chiffrée',current:'1',target:'1',unit:' livrable'})] }
            ]
        },

        /* ------------------------------------------------------------------
           SUITE 4 : CRM, CLIENTS, COMMANDES & SAV (32 CARTES)
           ------------------------------------------------------------------ */
        {
            id: 'suite_crm',
            num: '4',
            icon: '🤝',
            title: 'CRM, Commandes & SAV',
            fullTitle: '4. CRM, Fiches Clients, Commandes, Suivi Colis & SAV',
            color: '#0369a1',
            desc: 'Fiches clients/leads/fournisseurs, température, commandes, paiements, tracking colis, retours, SAV et WhatsApp.',
            cards: [
                { id: 'c4_fiche_client', title: 'Fiche client', icon: '👤', badge: 'Client', color: '#0f766e', logicMode: 'crm', summary: 'Identité, segment VIP, WhatsApp, email et CA cumulé', fields: [F('crm_client_prio',{label:'Segment',value:'VIP ⭐'}), F('phone',{label:'Tél / WhatsApp',value:'+33 6 18 42 90 11'}), F('email',{label:'Email',value:'client@exemple.fr'}), F('crm_total_paid',{label:'CA Cumulé',value:'640'})] },
                { id: 'c4_fiche_lead', title: 'Fiche prospect / Lead', icon: '🎯', badge: 'Lead', color: '#0284c7', logicMode: 'crm', summary: 'Température Chaud/Tiède/Froid, potentiel € et relance', fields: [F('crm_lead_temp',{label:'Température',temp:'Chaud'}), F('fin_in_potential',{label:'Valeur deal',value:'1800'}), F('crm_acq_channel',{label:'Canal',value:'Instagram / Réseaux'}), F('crm_followup_date',{label:'Relance le',value:todayPlus(2)})] },
                { id: 'c4_fiche_fourn', title: 'Fiche fournisseur', icon: '🏭', badge: 'Fournisseur', color: '#475569', logicMode: 'crm', summary: 'Contact, fiabilité ★, délai livraison et lien catalogue', fields: [F('crm_supplier_trust',{label:'Fiabilité',stars:5}), F('phone',{label:'WhatsApp Agent',value:'+33 1 44 55 66 77'}), F('src_ship_delay',{label:'Délai moyen',value:'3 à 5 jours'}), F('url',{label:'Catalogue',value:'https://fournisseur.fr'})] },
                { id: 'c4_fiche_presta', title: 'Fiche prestataire', icon: '🛠️', badge: 'Freelance', color: '#6366f1', logicMode: 'crm', summary: 'Spécialité, tarif convenu, contact et livrable', fields: [F('text',{label:'Mission / Rôle',value:'Monteur vidéo / Designer'}), F('fin_var_cost',{label:'Tarif mission',value:'250'}), F('phone',{label:'WhatsApp',value:'+33 6 00 11 22 33'}), F('status',{label:'Statut',value:'En cours',tone:'blue'})] },
                { id: 'c4_fiche_partenaire', title: 'Fiche partenaire', icon: '🤝', badge: 'Partenaire', color: '#0d9488', logicMode: 'crm', summary: 'Accord gagnant-gagnant, commission % et contact', fields: [F('text',{label:'Accord / Apport',value:'Apporteur d’affaires 15%'}), F('phone',{label:'Contact direct',value:'+33 6 55 44 33 22'}), F('fin_sale_done',{label:'CA apporté',value:'2400'})] },
                { id: 'c4_canal_acq', title: "Canal d'acquisition", icon: '🧲', badge: 'Trafic', color: '#0284c7', logicMode: 'crm', summary: 'Source des prospects, coût pub et conversions', fields: [F('crm_acq_channel',{label:'Canal',value:'TikTok'}), F('str_kpi_metric',{label:'Leads générés',current:'24',target:'40',unit:' leads'})] },
                { id: 'c4_source_contact', title: 'Source du contact', icon: '📍', badge: 'Origine', color: '#475569', logicMode: 'crm', summary: 'Comment ce contact nous a connus précisément', fields: [F('crm_contact_src',{label:'Origine exacte',value:'Recommandé par Client A'}), F('date',{label:'Premier contact',value:todayPlus(-5)})] },
                { id: 'c4_num_cmd', title: 'Numéro de commande', icon: '🧾', badge: 'Commande', color: '#0f766e', logicMode: 'crm', summary: 'Fiche commande complète : N°, produit, total et statut', fields: [F('crm_order_num',{label:'Référence',value:'CMD-2026-112'}), F('crm_linked_prod',{label:'Article',value:'Produit Phare × 1'}), F('crm_total_paid',{label:'Montant',value:'129'}), F('crm_ship_status',{label:'Expédition',value:'À préparer'})] },
                { id: 'c4_date_cmd', title: 'Date de commande', icon: '📅', badge: 'Horodatage', color: '#0369a1', logicMode: 'crm', summary: 'Date d’achat client + délai d’envoi promis', fields: [F('crm_order_date',{label:'Commandé le',value:todayPlus(0)}), F('src_ship_delay',{label:'Promesse envoi',value:'24h - 48h'})] },
                { id: 'c4_prod_lie', title: 'Produit lié', icon: '📦', badge: 'Article', color: '#0284c7', logicMode: 'crm', summary: 'Produit rattaché à la commande + SKU + variante', fields: [F('crm_linked_prod',{label:'Produit',value:'Modèle Pro V2'}), F('src_variant',{label:'Variante',value:'Noir · Taille L'}), F('src_sku',{label:'SKU',value:'PRD-V2-L'})] },
                { id: 'c4_qte_cmd', title: 'Quantité commandée', icon: '🔢', badge: 'Volume', color: '#0d9488', logicMode: 'crm', summary: 'Nombre d’unités achetées sur la commande', fields: [F('number',{label:'Quantité',value:'3',unit:' u'}), F('crm_total_paid',{label:'Sous-total',value:'207'})] },
                { id: 'c4_total_encaisse', title: 'Montant total encaissé', icon: '💶', badge: 'Payé TTC', color: '#0f766e', logicMode: 'finance', summary: 'Somme totale réglée par le client sur la commande', fields: [F('crm_total_paid',{label:'Total TTC encaissé',value:'149.90'}), F('crm_pay_status',{label:'Statut',value:'Payé'})] },
                { id: 'c4_statut_paie', title: 'Statut de paiement', icon: '💳', badge: 'Règlement', color: '#16a34a', logicMode: 'crm', summary: 'Payé, Acompte, En attente ou Remboursé en 1 clic', fields: [F('crm_pay_status',{label:'État paiement',value:'Payé'}), F('text',{label:'Moyen',value:'Carte Bancaire / Stripe'})] },
                { id: 'c4_statut_exped', title: "Statut d'expédition", icon: '🚚', badge: 'Logistique', color: '#0284c7', logicMode: 'crm', summary: 'Étape temps réel de la préparation jusqu’à Livré', fields: [F('crm_ship_status',{label:'Étape colis',value:'Expédié'}), F('crm_eta_date',{label:'Livraison prévue',value:todayPlus(3)})] },
                { id: 'c4_transporteur', title: 'Transporteur', icon: '🚐', badge: 'Carrier', color: '#475569', logicMode: 'crm', summary: 'Transporteur sélectionné et coût du bordereau', fields: [F('src_ship_type',{label:'Transporteur',value:'Mondial Relay'}), F('fin_ship_pack_cost',{label:'Coût étiquette',value:'4.90'})] },
                { id: 'c4_tracking_num', title: 'Numéro de suivi (Tracking)', icon: '🔎', badge: 'Tracking', color: '#0369a1', logicMode: 'crm', summary: 'Code colis + bouton d’ouverture directe du suivi', fields: [F('crm_carrier_track',{label:'Suivi colis',carrier:'Colissimo',code:'6A204918273FR',url:'https://www.laposte.fr/outils/suivre-vos-envois'})] },
                { id: 'c4_lien_suivi', title: 'Lien de suivi colis', icon: '🔗', badge: 'URL Colis', color: '#0284c7', logicMode: 'crm', summary: 'URL de tracking prête à envoyer au client', fields: [F('url',{label:'Lien suivi client',value:'https://www.mondialrelay.fr/suivi-de-colis/'}), F('crm_ship_status',{label:'Statut',value:'En transit'})] },
                { id: 'c4_date_livr', title: 'Date estimée de livraison', icon: '🏁', badge: 'ETA Client', color: '#0d9488', logicMode: 'crm', summary: 'Date d’arrivée prévue + compte à rebours J-X', fields: [F('crm_eta_date',{label:'ETA Livraison',value:todayPlus(4)}), F('log_countdown',{label:'Arrivée dans',value:todayPlus(4)})] },
                { id: 'c4_demande_retour', title: 'Demande de retour', icon: '↩️', badge: 'Retour', color: '#d97706', logicMode: 'crm', summary: 'Gestion d’un retour produit : motif, état et avoir', fields: [F('crm_sav_status',{label:'État retour',value:'Retour demandé'}), F('text',{label:'Motif client',value:'Changement de taille'}), F('checklist',{label:'Procédure',items:[{text:'Étiquette retour envoyée',done:true},{text:'Colis réceptionné & vérifié',done:false}]})] },
                { id: 'c4_ticket_sav', title: 'Ticket SAV', icon: '🛟', badge: 'Support', color: '#e11d48', logicMode: 'crm', summary: 'Suivi complet d’une réclamation client jusqu’à résolution', fields: [F('crm_sav_status',{label:'Statut SAV',value:'Ticket ouvert'}), F('priority',{label:'Urgence',value:'Haute',tone:'amber'}), F('longtext',{label:'Problème & Solution',value:'Colis retardé — vérification transporteur en cours.'})] },
                { id: 'c4_litige', title: 'Litige / Chargeback', icon: '⚖️', badge: 'Litige', color: '#be123c', logicMode: 'crm', summary: 'Dossier preuves PayPal / Stripe / Plateforme', fields: [F('crm_sav_status',{label:'Statut litige',value:'Litige / Chargeback'}), F('fin_return_cost',{label:'Montant bloqué',value:'129'}), F('file',{label:'Preuve dépôt/livraison',fileName:'Preuve_livraison_signee.pdf'}), F('log_countdown',{label:'Date limite réponse',value:todayPlus(3)})] },
                { id: 'c4_note_remb', title: 'Note de remboursement', icon: '💸', badge: 'Avoir / Remb.', color: '#e11d48', logicMode: 'finance', summary: 'Trace comptable d’un remboursement client', fields: [F('crm_refund_note',{label:'Montant remboursé',value:'49.90'}), F('date',{label:'Date remboursement',value:todayPlus(0)}), F('text',{label:'Réf commande',value:'CMD-2026-081'})] },
                { id: 'c4_hist_echanges', title: "Historique d'échanges", icon: '💬', badge: 'Journal CRM', color: '#475569', logicMode: 'crm', summary: 'Notes chronologiques des appels, DM et emails', fields: [F('crm_exchange_hist',{label:'Journal client',value:'• 16/12 : Demande infos\n• 18/12 : Offre envoyée, attend retour.'})] },
                { id: 'c4_temp_lead', title: 'Température du lead (Froid / Tiède / Chaud)', icon: '🌡️', badge: 'Qualification', color: '#f59e0b', logicMode: 'crm', summary: 'Bascule instantanée ❄️ Froid · 🌤️ Tiède · 🔥 Chaud', fields: [F('crm_lead_temp',{label:'Température',temp:'Chaud'}), F('text',{label:'Signal d’achat',value:'A demandé le lien de paiement'})] },
                { id: 'c4_derniere_act', title: 'Date de dernière action', icon: '🕒', badge: 'Dernier contact', color: '#64748b', logicMode: 'crm', summary: 'Dernière interaction enregistrée avec le contact', fields: [F('date',{label:'Dernière action',value:todayPlus(-1)}), F('text',{label:'Action effectuée',value:'Appel de découverte 20 min'})] },
                { id: 'c4_proch_relance', title: 'Date de prochaine relance', icon: '🔔', badge: 'Follow-up', color: '#0284c7', logicMode: 'crm', summary: 'Prochain suivi programmé + alerte push téléphone', fields: [F('crm_followup_date',{label:'Relancer le',value:todayPlus(2)}), F('text',{label:'Angle de relance',value:'Vérifier validation du devis'}), F('ntfy',{label:'Rappel',btnText:'🔔 M’alerter sur téléphone'})] },
                { id: 'c4_tag_perso', title: 'Tag personnalisé', icon: '🏷️', badge: 'Segmentation', color: '#7c3aed', logicMode: 'crm', summary: 'Étiquettes CRM libres pour filtrer vos fiches', fields: [F('tags',{label:'Tags CRM',items:['VIP','Q4','Relance 48h']})] },
                { id: 'c4_prio_client', title: 'Priorité client', icon: '👑', badge: 'Rang Client', color: '#d97706', logicMode: 'crm', summary: 'Niveau d’importance stratégique du compte', fields: [F('crm_client_prio',{label:'Statut compte',value:'VIP ⭐'}), F('log_prio_rank',{label:'Priorité traitement',rank:'P1'})] },
                { id: 'c4_fiab_fourn', title: 'Niveau de fiabilité fournisseur', icon: '🏅', badge: 'Qualité ★', color: '#0f766e', logicMode: 'crm', summary: 'Note 1-5★ sur qualité produit, délais et SAV', fields: [F('crm_supplier_trust',{label:'Note globale',stars:5}), F('checklist',{label:'Critères validés',items:[{text:'Qualité constante',done:true},{text:'Respect des délais',done:true}]})] },
                { id: 'c4_profil_social', title: 'Lien profil réseau social', icon: '📱', badge: 'Social', color: '#0284c7', logicMode: 'crm', summary: 'Instagram, LinkedIn, TikTok ou Facebook en 1 clic', fields: [F('crm_social_url',{label:'URL Profil',value:'https://instagram.com/prospect'}), F('text',{label:'Pseudo',value:'@prospect_pro'})] },
                { id: 'c4_email', title: 'Adresse email', icon: '✉️', badge: 'Email direct', color: '#0369a1', logicMode: 'crm', summary: 'Coordonnée email avec ouverture mailto immédiate', fields: [F('email',{label:'Email principal',value:'contact@client-pro.fr'})] },
                { id: 'c4_tel_whatsapp', title: 'Numéro de téléphone / WhatsApp', icon: '💬', badge: 'Appel & WA', color: '#16a34a', logicMode: 'crm', summary: 'Appel téléphonique ou conversation WhatsApp en 1 clic', fields: [F('phone',{label:'Mobile / WhatsApp',value:'+33 6 12 34 56 78'})] }
            ]
        },

        /* ------------------------------------------------------------------
           SUITE 5 : STRATÉGIE VISUELLE, OBJECTIFS & PROJETS DE VIE (31 CARTES)
           ------------------------------------------------------------------ */
        {
            id: 'suite_strategy',
            num: '5',
            icon: '🎯',
            title: 'Stratégie, Objectifs & Projets de vie',
            fullTitle: '5. Stratégie Visuelle, Objectifs, KPI, Décisions & Projets de Vie',
            color: '#0d9488',
            desc: 'Grands objectifs, jalons, KPI, feu tricolore, hypothèses, risques, Plan B, matrice Impact/Effort, habitudes et timeblocks.',
            cards: [
                { id: 'c5_grand_obj', title: 'Grand objectif', icon: '🎯', badge: 'Cap Majeur', color: '#0f766e', logicMode: 'strategy', summary: 'Vision centrale, cible chiffrée, échéance et avancement', fields: [F('text',{label:'Ambition cible',value:'Atteindre 5 000 € / mois net'}), F('str_kpi_metric',{label:'KPI Directeur',current:'1850',target:'5000',unit:' €'}), F('date',{label:'Deadline',value:todayPlus(90)})] },
                { id: 'c5_sous_obj', title: 'Sous-objectif', icon: '🧭', badge: 'Pilier', color: '#0284c7', logicMode: 'strategy', summary: 'Étape intermédiaire mesurable rattachée au Grand Objectif', fields: [F('text',{label:'Sous-objectif',value:'Valider 3 produits rentables'}), F('progress',{label:'Avancement',value:65}), F('log_prio_rank',{label:'Priorité',rank:'P1'})] },
                { id: 'c5_jalons', title: 'Jalons clés (Milestones)', icon: '🏁', badge: 'Jalons', color: '#0d9488', logicMode: 'strategy', summary: 'Paliers datés à franchir étape par étape', fields: [F('checklist',{label:'Jalons clés',items:[{text:'J1 · Offre & Sourcing validés',done:true},{text:'J2 · 10 premières ventes',done:false},{text:'J3 · Système automatisé',done:false}]}), F('date',{label:'Prochain jalon',value:todayPlus(14)})] },
                { id: 'c5_kpi_chiffre', title: 'KPI chiffré', icon: '📊', badge: 'Indicateur', color: '#0f766e', logicMode: 'strategy', summary: 'Valeur actuelle vs Objectif avec jauge automatique', fields: [F('str_kpi_metric',{label:'Indicateur clé',current:'38',target:'50',unit:' clients'}), F('str_traffic_light',{label:'Tendance',light:'green'})] },
                { id: 'c5_pct_avanc', title: "Pourcentage d'avancement", icon: '▰', badge: '0 → 100%', color: '#0284c7', logicMode: 'strategy', summary: 'Jauge interactive de progression globale', fields: [F('progress',{label:'Complétion',value:70}), F('status',{label:'État',value:'En cours',tone:'blue'})] },
                { id: 'c5_feu_tricolore', title: 'Indicateur feu tricolore (Vert / Orange / Rouge)', icon: '🚦', badge: 'Santé', color: '#16a34a', logicMode: 'strategy', summary: 'Diagnostic visuel immédiat : Vert OK · Orange Vigilance · Rouge Alerte', fields: [F('str_traffic_light',{label:'Feu tricolore',light:'green'}), F('text',{label:'Diagnostic',value:'Rythme et trésorerie conformes au plan'})] },
                { id: 'c5_hypothese', title: 'Hypothèse à tester', icon: '🔬', badge: 'Expérience', color: '#7c3aed', logicMode: 'strategy', summary: 'Hypothèse business, métrique de succès et verdict', fields: [F('str_hypothesis',{label:'Hypothèse',value:'Un bundle ×2 augmente le panier de +40%'}), F('str_decision_crit',{label:'Seuil validation',value:'Taux conversion ≥ 3% sur 100 visites'}), F('src_test_status',{label:'Statut test',value:'En test'})] },
                { id: 'c5_risque', title: 'Risque identifié', icon: '⚠️', badge: 'Risque', color: '#e11d48', logicMode: 'strategy', summary: 'Risque anticipé, score de gravité et prévention', fields: [F('str_risk',{label:'Risque',value:'Blocage compte ou rupture fournisseur'}), F('src_risk_score',{label:'Gravité /10',score:6}), F('str_plan_b',{label:'Prévention',value:'2e canal + stock tampon 15 jours'})] },
                { id: 'c5_plan_b', title: 'Plan B / Solution de secours', icon: '🛟', badge: 'Secours', color: '#d97706', logicMode: 'strategy', summary: 'Solution de repli prête à activer sans panique', fields: [F('str_plan_b',{label:'Action de secours',value:'Basculer sur fournisseur EU en 48h'}), F('text',{label:'Déclencheur Plan B',value:'Si délai dépasse 7 jours'})] },
                { id: 'c5_avantage_pour', title: 'Avantage / Pour', icon: '➕', badge: 'POUR ✅', color: '#16a34a', logicMode: 'strategy', summary: 'Arguments positifs et bénéfices d’une option', fields: [F('str_pro_con',{label:'Point fort #1',side:'pro',value:' Zéro stock immobilisé au départ'}), F('str_pro_con',{label:'Point fort #2',side:'pro',value:'Marge nette > 40%'})] },
                { id: 'c5_inconv_contre', title: 'Inconvénient / Contre', icon: '➖', badge: 'CONTRE ❌', color: '#e11d48', logicMode: 'strategy', summary: 'Points faibles, coûts cachés ou frictions d’une option', fields: [F('str_pro_con',{label:'Frein #1',side:'con',value:'Délai de livraison plus long'}), F('str_plan_b',{label:'Correction possible',value:'Stocker 10 pièces des best-sellers'})] },
                { id: 'c5_critere_dec', title: 'Critère de décision', icon: '⚖️', badge: 'Go / No-Go', color: '#334155', logicMode: 'strategy', summary: 'Règle objective pour trancher sans émotion', fields: [F('str_decision_crit',{label:'Règle Go / No-Go',value:'Marge ≥ 25 € ET Risque ≤ 4/10'}), F('log_check_valid',{label:'Décision validée',checked:true,text:'Tous les critères sont remplis'})] },
                { id: 'c5_matrice_ie', title: 'Matrice Impact / Effort', icon: '🎯', badge: 'Priorisation', color: '#0f766e', logicMode: 'strategy', summary: 'Calcule automatiquement si c’est un Quick Win pépite', fields: [F('str_impact_effort',{label:'Évaluation',impact:5,effort:2}), F('text',{label:'Action évaluée',value:'Automatiser les relances paniers'})] },
                { id: 'c5_chevron', title: 'Étape en chevron', icon: '➤', badge: 'Processus', color: '#0f766e', spawnKind: 'chevron', spawnId: 'chev_3', summary: 'Flèches processus horizontales emboîtées avec +', fields: [] },
                { id: 'c5_fleche_trans', title: 'Flèche de transition', icon: '➔', badge: 'Transition', color: '#0284c7', isConnectorPreset: true, edgePreset: { label: 'Transition →', color: '#0284c7', style: 'curve', dashed: false }, summary: 'Relie visuellement deux étapes ou pôles en transition', fields: [F('relation',{label:'Vers étape'})] },
                { id: 'c5_zone_pole', title: 'Zone / Cadre de pôle', icon: '⬚', badge: 'Cadre Pôle', color: '#475569', spawnKind: 'frame', spawnId: 'zone_blank', summary: 'Grand cadre redimensionnable regroupant tout un pôle', fields: [] },
                { id: 'c5_postit', title: 'Note libre / Post-it', icon: '🟨', badge: 'Post-it', color: '#eab308', spawnKind: 'shape', spawnId: 'shape_sticky', summary: 'Post-it coloré libre pour idées rapides sur la Map', fields: [] },
                { id: 'c5_resume_exec', title: 'Résumé exécutif', icon: '📋', badge: 'Synthèse', color: '#334155', logicMode: 'strategy', summary: 'Vue d’ensemble claire du projet en 3 lignes', fields: [F('longtext',{label:'Résumé exécutif',value:'Objectif : 5k€/mois via sourcing sélectif multi-canaux avec zéro découvert.'}), F('str_traffic_light',{label:'État global',light:'green'})] },
                { id: 'c5_lecon', title: 'Leçon apprise', icon: '💡', badge: 'Retex', color: '#0d9488', logicMode: 'strategy', summary: 'Enseignement clé tiré du terrain à conserver', fields: [F('str_lesson',{label:'Leçon clé',value:'Les annonces avec photo réelle convertissent 2.4× mieux.'}), F('tags',{label:'Thème',items:['Conversion','Terrain']})] },
                { id: 'c5_erreur_eviter', title: 'Erreur à éviter', icon: '🚫', badge: 'Anti-Erreur', color: '#e11d48', logicMode: 'strategy', summary: 'Piège identifié à ne jamais reproduire', fields: [F('str_lesson',{label:'Ne jamais faire',value:'Acheter un lot sans avoir vérifié les frais cachés et canaux autorisés.'})] },
                { id: 'c5_lien_tuto', title: 'Lien ressource / Tutoriel', icon: '📚', badge: 'Ressource', color: '#0284c7', logicMode: 'strategy', summary: 'Vidéo, doc ou outil utile accessible en 1 clic', fields: [F('url',{label:'Lien tutoriel / doc',value:'https://youtube.com/...'}), F('text',{label:'Utilité',value:'Procédure complète étape par étape'})] },
                { id: 'c5_pdf', title: 'Pièce jointe / PDF', icon: '📄', badge: 'Document', color: '#475569', logicMode: 'strategy', summary: 'Cahier des charges, contrat ou PDF attaché au bloc', fields: [F('file',{label:'Document PDF',fileName:'Cahier_des_charges.pdf'}), F('text',{label:'Note',value:'Version validée'})] },
                { id: 'c5_img_ref', title: 'Image de référence', icon: '🖼️', badge: 'Moodboard', color: '#7c3aed', logicMode: 'strategy', summary: 'Aperçu image / inspiration visuelle directement sur la carte', fields: [F('file',{label:'Image référence',fileName:'Inspiration_visuelle.png'}), F('text',{label:'À retenir',value:'Style épuré et lisible'})] },
                { id: 'c5_citation', title: 'Citation / Rappel mental', icon: '❝', badge: 'Mindset', color: '#0d9488', logicMode: 'strategy', summary: 'Ancrage mental pour garder le cap dans l’exécution', fields: [F('str_quote_rule',{label:'Rappel mental',value:'La clarté précède la vitesse : une action débloquée à la fois.'})] },
                { id: 'c5_regle_perso', title: 'Règle personnelle', icon: '🛡️', badge: 'Discipline', color: '#0f766e', logicMode: 'strategy', summary: 'Principe non négociable de gestion ou de vie', fields: [F('str_quote_rule',{label:'Règle stricte',value:'Toujours isoler 25% de réserve + URSSAF dès chaque encaissement.'}), F('log_check_valid',{label:'Respectée',checked:true,text:'Appliquée sans exception'})] },
                { id: 'c5_habitude_quot', title: 'Habitude quotidienne', icon: '🔥', badge: 'Quotidien', color: '#ea580c', logicMode: 'strategy', summary: 'Routine journalière avec compteur de série +1', fields: [F('str_habit_streak',{label:'Habitude du jour',count:12,cadence:'Chaque matin'}), F('text',{label:'Action',value:'30 min sourcing & suivi trésorerie'})] },
                { id: 'c5_rituel_hebdo', title: 'Rituel hebdomadaire', icon: '📅', badge: 'Hebdo', color: '#0284c7', logicMode: 'strategy', summary: 'Checklist fixe de pilotage chaque semaine', fields: [F('checklist',{label:'Rituel Dimanche / Lundi',items:[{text:'Mettre à jour Solde & Reste à vivre',done:true},{text:'Vérifier stocks & relances CRM',done:false},{text:'Choisir les 3 priorités P1',done:false}]})] },
                { id: 'c5_revue_mensuelle', title: 'Revue mensuelle', icon: '📈', badge: 'Bilan Mois', color: '#7c3aed', logicMode: 'strategy', summary: 'Bilan chiffré CA, Marge nette, Leçons & Cap M+1', fields: [F('fin_net_margin',{label:'Bilan financier mois',sale:'4200',buy:'1450',fees:'680'}), F('str_lesson',{label:'Ajustement M+1',value:'Doubler le canal le plus rentable'})] },
                { id: 'c5_timeblock', title: 'Bloc de temps (Timeblock)', icon: '🕒', badge: 'Créneau', color: '#0369a1', logicMode: 'strategy', summary: 'Plage horaire verrouillée pour travail profond', fields: [F('str_timeblock',{label:'Créneau Focus',start:'09:00',end:'11:00'}), F('str_energy_load',{label:'Énergie',level:'Forte'})] },
                { id: 'c5_estim_duree', title: 'Estimation durée', icon: '⏱️', badge: 'Temps', color: '#64748b', logicMode: 'strategy', summary: 'Temps réaliste prévu pour accomplir le bloc', fields: [F('str_duration_est',{label:'Durée prévue',value:'1h'}), F('str_timeblock',{label:'Plage idéale',start:'14:00',end:'15:00'})] },
                { id: 'c5_charge_energie', title: "Charge d'énergie (Faible / Moyenne / Forte)", icon: '🔋', badge: 'Énergie', color: '#16a34a', logicMode: 'strategy', summary: 'Adapte vos tâches à votre niveau d’énergie réel', fields: [F('str_energy_load',{label:'Charge mentale',level:'Moyenne'}), F('str_duration_est',{label:'Durée conseillée',value:'45 min'})] }
            ]
        }
    ];

    /* Ordre de priorité : les 31 Stratégie, Objectifs & Projets de vie EN PRIORITÉ #1 */
    // Reset demo values only for newly composed fields. Existing projects keep their data.
    function emptyField(type) {
        const f=makeProAtom(type);
        for(const key of ['value','dataUrl','fileName','reason','expr','text','start','end']){
            if(key in f)f[key]='';
        }
        for(const key of ['count','paidCount','stars','checked','passed','locked']){
            if(key in f)f[key]=typeof f[key]==='boolean'?false:0;
        }
        for(const key of ['cost','current','income','expense','rate','base','amount','fees','sale','buy']){
            if(key in f)f[key]='0';
        }
        if(f.items)f.items=[];
        if(f.widget==='threshold_bar')f.target='100';
        if(f.widget==='installments')f.totalCount=1;
        if(f.widget==='bool_check')f.text='À vérifier';
        if(f.widget==='status')Object.assign(f,{value:'À faire',tone:'blue'});
        if(f.widget==='progress')f.value=0;
        if(f.widget==='traffic_light')f.light='orange';
        if(f.widget==='rate_calc')f.label='Taux à renseigner';
        if(f.widget==='timeblock')f.label='Créneau';
        return f;
    }
    const lifeCards = {
        grand_obj:['Vision à long terme','Décrivez votre ambition et une date cible.', ['Mon ambition','Progression visée','Date cible']],
        sous_obj:['Objectif intermédiaire','Isolez un palier et suivez son avancement.', ['Palier','Progression','Priorité']],
        jalons:['Liste de jalons','Rassemblez les passages clés et la prochaine échéance.'],
        kpi_chiffre:['Mesure chiffrée','Comparez le niveau actuel à la cible de votre choix.'],
        pct_avanc:['Progression manuelle','Notez votre propre estimation de 0 à 100 %.'],
        feu_tricolore:['État du projet','Indiquez si tout va bien ou si un point demande attention.'],
        hypothese:['Hypothèse à tester','Qu’est-ce qui expliquerait le problème ? Comment le vérifier ?', ['Cause possible','Test et critère de réussite','Verdict']],
        risque:['Risque potentiel','Évaluez sa gravité et prévoyez comment le réduire.'],
        plan_b:['Plan de secours','Que faire si votre première solution échoue ?', ['Autre solution','Quand l’activer']],
        avantage_pour:['Avantages','Quels bénéfices cette option apporterait-elle ?'],
        inconv_contre:['Inconvénients','Quel serait le coût de ce choix ? Comment le limiter ?'],
        critere_dec:['Critère de choix','Écrivez une règle pour comparer plusieurs options.', ['Condition à remplir','Vérification']],
        matrice_ie:['Impact et effort','Notez les bénéfices et la difficulté sur cinq pour établir vos priorités.'],
        chevron:['Suite en flèches','Présentez les grandes phases sur une ligne.'],
        fleche_trans:['Relier deux cartes','Sélectionnez deux cartes avant de choisir cette liaison.'],
        zone_pole:['Zone de travail','Regroupez plusieurs cartes dans un cadre.'],
        postit:['Pense-bête','Posez une idée courte sur le tableau.'],
        resume_exec:['Résumé du projet','Rappelez le but, les moyens et ce qui reste à faire.', ['En quelques mots','État du projet']],
        lecon:['Leçon apprise','Que retenez-vous de cet essai ?'],
        erreur_eviter:['Erreur à éviter','Identifiez ce que vous ferez autrement la prochaine fois.'],
        lien_tuto:['Lien utile','Ajoutez un tutoriel, une ressource ou un document en ligne.'],
        pdf:['Document','Joignez un fichier et précisez son utilité.'],
        img_ref:['Image de référence','Gardez une inspiration et notez ce qui vous plaît.'],
        citation:['Rappel personnel','Gardez une phrase qui vous aide à poursuivre.'],
        regle_perso:['Règle personnelle','Quel engagement voulez-vous respecter ?', ['Ma règle','Vérification']],
        habitude_quot:['Compteur quotidien','Comptez les jours de pratique sans créer de tâche.'],
        rituel_hebdo:['Liste hebdomadaire','Listez les points à vérifier chaque semaine.', ['Ma semaine']],
        revue_mensuelle:['Bilan mensuel','Qu’avez-vous appris et que changerez-vous le mois prochain ?'],
        timeblock:['Créneau envisagé','Estimez une plage horaire avant de la programmer dans l’agenda.'],
        estim_duree:['Durée prévue','Estimez le temps nécessaire et choisissez un créneau.'],
        charge_energie:['Énergie nécessaire','Adaptez la durée au niveau de concentration requis.']
    };
    MASTER_SUITES.find(s=>s.id==='suite_strategy').cards.forEach(card=>{
        const key=card.id.slice(3);
        if(!lifeCards[key])return;
        const [title,summary,labels]=lifeCards[key];
        card.title=title;
        card.summary=summary;
        card.badge='Repère';
        if(key==='revue_mensuelle'){
            card.fields=['Résultat du mois','Ce que je retiens','Prochain ajustement'].map(label=>F('longtext',{label,value:''}));
            return;
        }
        card.fields=card.fields.map((factory,i)=>()=>{
            const sample=factory();
            const field=emptyField(sample.type);
            field.label=labels?.[i]||sample.label;
            if(field.widget==='cycle_chip'){
                if(key==='hypothese')field.options=['À tester','En cours','Confirmée','Écartée','À revoir'];
                field.value=field.options?.[0]||'À définir';
            }
            if(field.widget==='pro_con')field.side=sample.side;
            if(field.widget==='risk_level')field.score=5;
            if(field.widget==='impact_effort')Object.assign(field,{impact:3,effort:3});
            if(field.widget==='threshold_bar')field.unit='%';
            if(field.widget==='energy_load')field.level='Moyenne';
            return field;
        });
    });

    const PRIORITY_SUITES = []
        .concat(MASTER_SUITES.filter(s => s.id === 'suite_strategy'))
        .concat(MASTER_SUITES.filter(s => s.id !== 'suite_strategy'));
    PRIORITY_SUITES.forEach((suite, idx) => {
        suite.priorityNum = String(idx + 1);
    });

    const ALL_MASTER_CARDS = [];
    const CARD_BY_ID = {};
    PRIORITY_SUITES.forEach(suite => {
        suite.cards.forEach(c => {
            c.suiteId = suite.id;
            c.suiteTitle = suite.title;
            ALL_MASTER_CARDS.push(c);
            CARD_BY_ID[c.id] = c;
        });
    });

    const SEMANTIC_CONNECTORS = [
        { id: 'dep',     label: 'Dépend de',       color: '#64748b', style: 'ortho', dashed: false },
        { id: 'fin',     label: 'Finance',         color: '#0d9488', style: 'curve', dashed: false },
        { id: 'unlock',  label: 'Débloque',        color: '#0284c7', style: 'ortho', dashed: false },
        { id: 'if_yes',  label: 'Si validé alors', color: '#16a34a', style: 'ortho', dashed: false },
        { id: 'if_no',   label: 'Si refusé alors', color: '#e11d48', style: 'ortho', dashed: true }
    ];

    function buildMasterCardPartial(cardId, pos, extraData) {
        const c = CARD_BY_ID[cardId] || ALL_MASTER_CARDS[0];
        const fields = (c.fields || []).map(fn => (typeof fn === 'function' ? fn() : makeProAtom(fn)));
        return {
            type: 'custom',
            title: c.title,
            x: pos && Number.isFinite(pos.x) ? Math.round(pos.x) : 120,
            y: pos && Number.isFinite(pos.y) ? Math.round(pos.y) : 120,
            w: c.w || 356,
            data: Object.assign({
                isModularBrick: true,
                proCardId: c.id,
                suiteId: c.suiteId,
                logicMode: c.logicMode || 'strategy',
                brickIcon: c.icon || '❖',
                badge: c.badge || c.suiteTitle,
                accentColor: c.color || '#0f766e',
                modularFields: fields
            }, extraData || {})
        };
    }

    /* ======================================================================
       4. LES 12 DIAGRAMMES PRÊTS À L'EMPLOI ENTOURÉS D'UN GRAND CARRÉ BLANC
       Chaque diagramme crée automatiquement un Grand Carré Blanc (#ffffff,
       isWhiteBoard: true) parfaitement dimensionné contenant un système
       clair, aéré, interactif et déjà connecté !
       ====================================================================== */
    function makeWhiteBoardDiagram(ox, oy, opts, rawNodes, edges) {
        const zId = uid('wb');
        const padX = 56, padTop = 84, padBottom = 60;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        const nodes = rawNodes.map(n => {
            const copy = Object.assign({}, n);
            copy.data = Object.assign({}, copy.data || {}, { boardZoneId: zId });
            const nw = copy.w || 356;
            const fCount = (copy.data.modularFields && copy.data.modularFields.length) || 2;
            const estH = copy.h || (116 + fCount * 48);
            minX = Math.min(minX, copy.x);
            minY = Math.min(minY, copy.y);
            maxX = Math.max(maxX, copy.x + nw);
            maxY = Math.max(maxY, copy.y + estH);
            return copy;
        });
        if (!isFinite(minX)) { minX = ox; minY = oy; maxX = ox + 960; maxY = oy + 580; }
        const zone = {
            id: zId,
            isWhiteBoard: true,
            title: opts.title || 'DIAGRAMME STRATÉGIQUE',
            subtitle: opts.subtitle || '',
            x: Math.round(minX - padX),
            y: Math.round(minY - padTop),
            w: Math.max(820, Math.round((maxX - minX) + padX * 2)),
            h: Math.max(520, Math.round((maxY - minY) + padTop + padBottom)),
            tint: '#ffffff',
            border: '#cbd5e1'
        };
        return { zones: [zone], nodes: nodes, edges: edges || [] };
    }

    const WHITEBOARD_DIAGRAMS = [
        {
            id: 'wb_treasury_priority',
            profile: 'finance',
            title: 'Système Trésorerie, Charges P1/P2/P3 & Anti-Découvert',
            sub: 'Grand Carré Blanc · Flux entrants → Solde & Reste → Condition SI budget → Charges P1 vs P3 + URSSAF',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'SYSTÈME DE TRÉSORERIE & ARBITRAGE PRIORITÉS (P1 / P2 / P3)',
                subtitle: 'Modifiez n’importe quel montant : les marges, seuils et blocages se recalculent en direct'
            }, [
                buildMasterCardPartial('c1_entree_enc',   { x: ox,        y: oy }),
                buildMasterCardPartial('c1_entree_pot',   { x: ox,        y: oy + 280 }),
                buildMasterCardPartial('c1_calc_reste',   { x: ox + 430,  y: oy + 120 }),
                buildMasterCardPartial('c1_dep_oblig',    { x: ox + 860,  y: oy - 20 }),
                buildMasterCardPartial('c1_prov_urssaf',  { x: ox + 860,  y: oy + 230 }),
                buildMasterCardPartial('c1_cond_montant', { x: ox + 1290, y: oy + 95 }),
                buildMasterCardPartial('c1_dep_opt',      { x: ox + 1720, y: oy + 95 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Finance', color: '#0d9488' },
                { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', dashed: true, label: 'Prévision', color: '#0284c7' },
                { fromIdx: 2, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', label: 'Priorité P1', color: '#e11d48' },
                { fromIdx: 2, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Provision 22%', color: '#d97706' },
                { fromIdx: 3, fromPort: 'right', toIdx: 5, toPort: 'left', style: 'ortho', label: 'Dépend de', color: '#64748b' },
                { fromIdx: 5, fromPort: 'right', toIdx: 6, toPort: 'left', style: 'ortho', label: 'Si validé alors', color: '#16a34a' }
            ])
        },
        {
            id: 'wb_channel_matrix',
            profile: 'sourcing',
            title: 'Matrice Canaux Produits : Source d’Achat vs Canaux de Vente',
            sub: 'Grand Carré Blanc · Anti-doublon plateforme, Canaux Autorisés ✅ vs Interdits ⛔, Écart de marge & Stock',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'MATRICE DE CANAUX PRODUITS — SOURCE D’ACHAT VS VENTE & ANTI-DOUBLON',
                subtitle: 'Séparation claire entre la plateforme source, les canaux autorisés et les canaux bloqués'
            }, [
                buildMasterCardPartial('c2_source_achat',   { x: ox,        y: oy + 120 }),
                buildMasterCardPartial('c2_regle_antidup',  { x: ox + 430,  y: oy + 95 }),
                buildMasterCardPartial('c2_canal_autorise', { x: ox + 860,  y: oy - 20 }),
                buildMasterCardPartial('c2_canal_interdit', { x: ox + 860,  y: oy + 260 }),
                buildMasterCardPartial('c2_ecart_marge',    { x: ox + 1290, y: oy - 20 }),
                buildMasterCardPartial('c2_qte_stock',      { x: ox + 1290, y: oy + 260 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Contrôle source', color: '#0284c7' },
                { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Autorisé ✅', color: '#16a34a' },
                { fromIdx: 1, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', dashed: true, label: 'Bloqué ⛔', color: '#e11d48' },
                { fromIdx: 2, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Calcule marge', color: '#0d9488' },
                { fromIdx: 2, fromPort: 'bottom', toIdx: 5, toPort: 'left', style: 'ortho', label: 'Décrémente stock', color: '#0284c7' }
            ])
        },
        {
            id: 'wb_next_action_logic',
            profile: 'logic',
            title: 'Vue « Prochaine Action Débloquée » & Logique SI / ALORS',
            sub: 'Grand Carré Blanc · Trigger → Prérequis → Condition SI → Action Débloquée 🟢 ou Branche SINON 🔴',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'VUE « PROCHAINE ACTION DÉBLOQUÉE » & PORTES LOGIQUES SI / SINON',
                subtitle: 'Validez les étapes amont en 1 clic pour débloquer dynamiquement la prochaine action prioritaire'
            }, [
                buildMasterCardPartial('c3_trigger',       { x: ox,        y: oy + 120 }),
                buildMasterCardPartial('c3_act_requise',   { x: ox + 425,  y: oy + 120 }),
                buildMasterCardPartial('c3_cond_si',       { x: ox + 850,  y: oy + 110 }),
                buildMasterCardPartial('c3_act_debloquee', { x: ox + 1280, y: oy - 20 }),
                buildMasterCardPartial('c3_cond_sinon',    { x: ox + 1280, y: oy + 255 }),
                buildMasterCardPartial('c3_resultat_att',  { x: ox + 1710, y: oy - 20 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Déclenche', color: '#0284c7' },
                { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Débloque', color: '#7c3aed' },
                { fromIdx: 2, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', label: 'Si validé alors', color: '#16a34a' },
                { fromIdx: 2, fromPort: 'bottom', toIdx: 4, toPort: 'left', style: 'ortho', dashed: true, label: 'Si refusé alors', color: '#e11d48' },
                { fromIdx: 3, fromPort: 'right', toIdx: 5, toPort: 'left', style: 'ortho', label: 'Produit', color: '#0d9488' }
            ])
        },
        {
            id: 'wb_crm_order_sav',
            profile: 'crm',
            title: 'Pipeline CRM Complet : Prospect → Commande → Tracking → SAV',
            sub: 'Grand Carré Blanc · Lead Chaud → Fiche Client → Commande & Paiement → Suivi Colis → Fidélité / SAV',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'PIPELINE CRM COMPLET — DU PROSPECT CHAUD À LA LIVRAISON & SAV',
                subtitle: 'Suivi unifié contacts WhatsApp, encaissements, numéros de suivi colis et dossiers SAV'
            }, [
                buildMasterCardPartial('c4_fiche_lead',   { x: ox,        y: oy + 90 }),
                buildMasterCardPartial('c4_fiche_client', { x: ox + 430,  y: oy + 90 }),
                buildMasterCardPartial('c4_num_cmd',      { x: ox + 860,  y: oy + 90 }),
                buildMasterCardPartial('c4_tracking_num', { x: ox + 1290, y: oy - 10 }),
                buildMasterCardPartial('c4_ticket_sav',   { x: ox + 1290, y: oy + 235 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Converti en', color: '#0284c7' },
                { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Passe commande', color: '#0f766e' },
                { fromIdx: 2, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', label: 'Si payé → Expédié', color: '#16a34a' },
                { fromIdx: 2, fromPort: 'bottom', toIdx: 4, toPort: 'left', style: 'ortho', dashed: true, label: 'Si incident → SAV', color: '#e11d48' }
            ])
        },
        {
            id: 'wb_life_strategy',
            profile: 'strategy',
            title: 'Architecture Projet de Vie : Objectif, Jalons, Risques & Rituels',
            sub: 'Grand Carré Blanc · Grand Objectif & KPI → Sous-objectifs & Jalons → Risque / Plan B → Habitude & Timeblock',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'ARCHITECTURE PROJET DE VIE & EXÉCUTION QUOTIDIENNE',
                subtitle: 'Relie votre Grand Objectif chiffré à vos jalons, votre Plan B et vos blocs de temps quotidiens'
            }, [
                buildMasterCardPartial('c5_grand_obj',     { x: ox,        y: oy + 115 }),
                buildMasterCardPartial('c5_sous_obj',      { x: ox + 430,  y: oy - 15 }),
                buildMasterCardPartial('c5_risque',        { x: ox + 430,  y: oy + 250 }),
                buildMasterCardPartial('c5_jalons',        { x: ox + 860,  y: oy - 15 }),
                buildMasterCardPartial('c5_plan_b',        { x: ox + 860,  y: oy + 250 }),
                buildMasterCardPartial('c5_habitude_quot', { x: ox + 1290, y: oy - 15 }),
                buildMasterCardPartial('c5_timeblock',     { x: ox + 1290, y: oy + 235 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Découpé en', color: '#0284c7' },
                { fromIdx: 0, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', dashed: true, label: 'Anticipe', color: '#e11d48' },
                { fromIdx: 1, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', label: 'Jalons', color: '#0d9488' },
                { fromIdx: 2, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Sécurisé par', color: '#d97706' },
                { fromIdx: 3, fromPort: 'right', toIdx: 5, toPort: 'left', style: 'ortho', label: 'Exécution jour', color: '#ea580c' },
                { fromIdx: 5, fromPort: 'bottom', toIdx: 6, toPort: 'top', style: 'ortho', label: 'Bloqué dans Agenda', color: '#0369a1' }
            ])
        },
        {
            id: 'wb_ecom_profit_calc',
            profile: 'finance',
            title: 'Calculateur Rentabilité Nette E-Commerce (Vente − Tous Frais)',
            sub: 'Grand Carré Blanc · Vente réalisée → Déduction Fournisseur, Livraison, Stripe, Pub & URSSAF → Marge Nette',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'CALCULATEUR DE RENTABILITÉ NETTE UNITAIRE & MENSUELLE',
                subtitle: 'Visualisez exactement où va chaque euro encaissé avant de scaler un produit'
            }, [
                buildMasterCardPartial('c1_vente_real',  { x: ox,        y: oy + 140 }),
                buildMasterCardPartial('c1_cout_fourn',  { x: ox + 430,  y: oy - 30 }),
                buildMasterCardPartial('c1_cout_livr',   { x: ox + 430,  y: oy + 195 }),
                buildMasterCardPartial('c1_frais_stripe',{ x: ox + 850,  y: oy - 30 }),
                buildMasterCardPartial('c1_budget_pub',  { x: ox + 850,  y: oy + 195 }),
                buildMasterCardPartial('c1_marge_nette', { x: ox + 1280, y: oy + 120 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: '− Achat', color: '#475569' },
                { fromIdx: 0, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: '− Port', color: '#0284c7' },
                { fromIdx: 1, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', label: '− Stripe', color: '#6366f1' },
                { fromIdx: 2, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: '− Ads', color: '#7c3aed' },
                { fromIdx: 3, fromPort: 'right', toIdx: 5, toPort: 'left', style: 'ortho', label: 'Résultat net', color: '#0f766e' },
                { fromIdx: 4, fromPort: 'right', toIdx: 5, toPort: 'left', style: 'ortho', label: 'Résultat net', color: '#0f766e' }
            ])
        },
        {
            id: 'wb_product_test_funnel',
            profile: 'sourcing',
            title: ' Protocole Crash-Test Produit Winner (Sourcing → Test → Scale/Stop)',
            sub: 'Grand Carré Blanc · Scoring potentiel → Budget test plafonné → Créa vidéo → Critère Go/No-Go → Scale',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'PROTOCOLE DE CRASH-TEST & VALIDATION PRODUIT WINNER',
                subtitle: 'Méthode disciplinée pour tester un produit avec budget plafonné et critères objectifs'
            }, [
                buildMasterCardPartial('c2_note_potentiel', { x: ox,        y: oy + 110 }),
                buildMasterCardPartial('c1_budget_test',    { x: ox + 425,  y: oy + 110 }),
                buildMasterCardPartial('c2_lien_crea',      { x: ox + 850,  y: oy + 110 }),
                buildMasterCardPartial('c5_critere_dec',    { x: ox + 1275, y: oy + 110 }),
                buildMasterCardPartial('c2_statut_test',    { x: ox + 1700, y: oy - 15 }),
                buildMasterCardPartial('c5_lecon',          { x: ox + 1700, y: oy + 245 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Alloue budget', color: '#d97706' },
                { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Finance créas', color: '#7c3aed' },
                { fromIdx: 2, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', label: 'Mesure KPI', color: '#0284c7' },
                { fromIdx: 3, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Si validé → Scale', color: '#16a34a' },
                { fromIdx: 3, fromPort: 'bottom', toIdx: 5, toPort: 'left', style: 'ortho', dashed: true, label: 'Si refusé → Retex', color: '#e11d48' }
            ])
        },
        {
            id: 'wb_debt_receivables',
            profile: 'finance',
            title: 'Tableau d’Apurement Dettes, Créances Clients & Réserve',
            sub: 'Grand Carré Blanc · Créances à encaisser → Solde actuel → Échéancier dettes → Réserve de sécurité',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'PLAN D’ASSAINISSEMENT : CRÉANCES CLIENTS, DETTES & RÉSERVE DE SÉCURITÉ',
                subtitle: 'Transformez vos factures en attente en désendettement et en matelas de sécurité'
            }, [
                buildMasterCardPartial('c1_creance',      { x: ox,        y: oy + 90 }),
                buildMasterCardPartial('c1_solde_actuel', { x: ox + 430,  y: oy + 90 }),
                buildMasterCardPartial('c1_dette',        { x: ox + 860,  y: oy - 15 }),
                buildMasterCardPartial('c1_echeancier',   { x: ox + 860,  y: oy + 250 }),
                buildMasterCardPartial('c1_reserve_secu', { x: ox + 1290, y: oy + 90 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Encaissement', color: '#0d9488' },
                { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Rembourse P1', color: '#e11d48' },
                { fromIdx: 2, fromPort: 'bottom', toIdx: 3, toPort: 'top', style: 'ortho', label: 'Suivi X/N', color: '#0284c7' },
                { fromIdx: 1, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'curve', label: 'Surplus → Réserve', color: '#16a34a' }
            ])
        },
        {
            id: 'wb_decision_matrix',
            profile: 'strategy',
            title: 'Arbre de Décision Stratégique (Pour / Contre & Impact / Effort)',
            sub: 'Grand Carré Blanc · Hypothèse → Avantages (+) vs Inconvénients (−) → Matrice Impact/Effort → Verdict',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'MATRICE DE DÉCISION STRATÉGIQUE — POUR / CONTRE & IMPACT / EFFORT',
                subtitle: 'Évaluez froidement n’importe quelle opportunité avant d’y consacrer votre temps ou votre argent'
            }, [
                buildMasterCardPartial('c5_hypothese',     { x: ox,        y: oy + 105 }),
                buildMasterCardPartial('c5_avantage_pour', { x: ox + 430,  y: oy - 15 }),
                buildMasterCardPartial('c5_inconv_contre', { x: ox + 430,  y: oy + 225 }),
                buildMasterCardPartial('c5_matrice_ie',    { x: ox + 860,  y: oy + 105 }),
                buildMasterCardPartial('c5_critere_dec',   { x: ox + 1290, y: oy + 105 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Arguments +', color: '#16a34a' },
                { fromIdx: 0, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Freins −', color: '#e11d48' },
                { fromIdx: 1, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', color: '#16a34a' },
                { fromIdx: 2, fromPort: 'right', toIdx: 3, toPort: 'left', style: 'ortho', color: '#e11d48' },
                { fromIdx: 3, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Trancher Go/No-Go', color: '#0f766e' }
            ])
        },
        {
            id: 'wb_contacts_hub',
            profile: 'crm',
            title: 'Hub Réseau & Fiches Contacts Clés (Clients, Fournisseurs, Partenaires)',
            sub: 'Grand Carré Blanc · Organisation centrale de vos contacts VIP, fournisseurs fiables, prestataires & relances',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'HUB RELATIONNEL — CLIENTS VIP, FOURNISSEURS, PRESTATAIRES & PARTENAIRES',
                subtitle: 'Toutes vos fiches contacts actionnables (WhatsApp, Email, Fiabilité, Relances) sur un seul tableau blanc'
            }, [
                buildMasterCardPartial('c4_fiche_client',     { x: ox,       y: oy }),
                buildMasterCardPartial('c4_fiche_fourn',      { x: ox + 430, y: oy }),
                buildMasterCardPartial('c4_fiche_presta',     { x: ox,       y: oy + 290 }),
                buildMasterCardPartial('c4_fiche_partenaire', { x: ox + 430, y: oy + 290 }),
                buildMasterCardPartial('c4_proch_relance',    { x: ox + 860, y: oy + 145 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'curve', label: 'Suivi VIP', color: '#0f766e' },
                { fromIdx: 1, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Point stock', color: '#0284c7' },
                { fromIdx: 3, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Point mensuel', color: '#0d9488' }
            ])
        },
        {
            id: 'wb_auto_alert_chain',
            profile: 'logic',
            title: 'Chaîne d’Automatisation, Échéance Stricte & Alerte Push ntfy',
            sub: 'Grand Carré Blanc · Règle auto → Porte ET → Compte à rebours → Alerte ntfy → Preuve de réalisation',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'CHAÎNE D’EXÉCUTION SOUS DÉLAI STRICT & NOTIFICATION PUSH NTFY',
                subtitle: 'Aucune échéance oubliée : chaque étape critique est minutée, vérifiée et prouvée'
            }, [
                buildMasterCardPartial('c3_regle_auto',  { x: ox,        y: oy + 80 }),
                buildMasterCardPartial('c3_cond_et',     { x: ox + 430,  y: oy + 80 }),
                buildMasterCardPartial('c3_ech_stricte', { x: ox + 860,  y: oy - 15 }),
                buildMasterCardPartial('c3_alerte_ntfy', { x: ox + 860,  y: oy + 215 }),
                buildMasterCardPartial('c3_preuve_real', { x: ox + 1290, y: oy + 80 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Vérifie', color: '#7c3aed' },
                { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Débloque', color: '#0284c7' },
                { fromIdx: 2, fromPort: 'bottom', toIdx: 3, toPort: 'top', style: 'ortho', label: 'Notifie mobile', color: '#0f766e' },
                { fromIdx: 2, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Archive preuve', color: '#16a34a' }
            ])
        },
        {
            id: 'wb_weekly_os',
            profile: 'strategy',
            title: 'Système Hebdomadaire Complet (Revue, Priorités P1, Timeblocks & Énergie)',
            sub: 'Grand Carré Blanc · Rituel hebdo → Prochaine étape P1 → Charge d’énergie → Timeblocks → Revue mensuelle',
            spawn: (ox, oy) => makeWhiteBoardDiagram(ox, oy, {
                title: 'SYSTÈME D’ORGANISATION PERSONNELLE — PRIORITÉS, ÉNERGIE & TIMEBLOCKS',
                subtitle: 'Alignez votre énergie et vos créneaux horaires sur l’unique prochaine action qui compte'
            }, [
                buildMasterCardPartial('c5_rituel_hebdo',    { x: ox,        y: oy + 85 }),
                buildMasterCardPartial('c3_proch_etape',     { x: ox + 430,  y: oy + 85 }),
                buildMasterCardPartial('c5_charge_energie',  { x: ox + 860,  y: oy - 15 }),
                buildMasterCardPartial('c5_timeblock',       { x: ox + 860,  y: oy + 205 }),
                buildMasterCardPartial('c5_revue_mensuelle', { x: ox + 1290, y: oy + 85 })
            ], [
                { fromIdx: 0, fromPort: 'right', toIdx: 1, toPort: 'left', style: 'ortho', label: 'Sélectionne P1', color: '#0284c7' },
                { fromIdx: 1, fromPort: 'right', toIdx: 2, toPort: 'left', style: 'ortho', label: 'Calibre effort', color: '#16a34a' },
                { fromIdx: 2, fromPort: 'bottom', toIdx: 3, toPort: 'top', style: 'ortho', label: 'Planifie créneau', color: '#0369a1' },
                { fromIdx: 3, fromPort: 'right', toIdx: 4, toPort: 'left', style: 'ortho', label: 'Capitalise', color: '#7c3aed' }
            ])
        }
    ];

    /* ======================================================================
       5. MOTEUR D'INTELLIGENCE LIVE SUR LES CARTES POSÉES SUR LA MAP
       - Calcul financier automatique (Entrées, Sorties, Solde/Marge, Découvert)
       - Détection conflit de plateforme / règle anti-doublon & alerte rupture
       - Évaluation graphe amont SI/ALORS & statut « BLOQUÉ » vs « DÉBLOQUÉ »
       ====================================================================== */
    function parseNum(v) {
        if (typeof v === 'number') return isFinite(v) ? v : 0;
        const cleaned = String(v == null ? '' : v).replace(/\s+/g, '').replace(',', '.').replace(/[^0-9.\-]/g, '');
        const n = parseFloat(cleaned);
        return isFinite(n) ? n : 0;
    }

    function computeNodeLiveLogic(node, project) {
        const d = (node && node.data) || {};
        const fields = Array.isArray(d.modularFields) ? d.modularFields : [];
        const badges = [];

        /* 1. Analyse des dépendances amont (graphe SI/ALORS & Prochaine Action Débloquée) */
        let upstreamTotal = 0;
        let upstreamBlocking = [];
        let upstreamFinanceIn = 0;
        if (project && project.graph && Array.isArray(project.graph.edges)) {
            const incoming = project.graph.edges.filter(e => String(e.to) === String(node.id));
            incoming.forEach(e => {
                const src = project.graph.nodes.find(x => String(x.id) === String(e.from));
                if (!src) return;
                const lbl = String(e.label || '').toLowerCase();
                const sd = src.data || {};
                const sFields = Array.isArray(sd.modularFields) ? sd.modularFields : [];

                /* Flux financier transmis par un connecteur "Finance" */
                if (lbl.indexOf('finance') >= 0) {
                    sFields.forEach(sf => {
                        if (sf.widget === 'money' && sf.flow === 'in') upstreamFinanceIn += parseNum(sf.value);
                        else if (sf.widget === 'formula_net') upstreamFinanceIn += Math.max(0, parseNum(sf.income) - parseNum(sf.expense));
                    });
                }

                /* Vérification verrou / condition sur le bloc amont */
                const isDepEdge = (lbl.indexOf('dépend') >= 0 || lbl.indexOf('débloque') >= 0 || lbl.indexOf('validé') >= 0 || lbl.indexOf('requis') >= 0 || d.logicMode === 'if_then');
                if (isDepEdge && lbl.indexOf('refusé') < 0) {
                    upstreamTotal++;
                    let srcBlocked = false;
                    if (src.status === 'blocked') srcBlocked = true;
                    sFields.forEach(sf => {
                        if (sf.widget === 'lock_toggle' && sf.locked) srcBlocked = true;
                        if (sf.widget === 'condition_box' && sf.passed === false) srcBlocked = true;
                        if (sf.widget === 'if_amount' && parseNum(sf.available) < parseNum(sf.required)) srcBlocked = true;
                        if (sf.widget === 'bool_check' && !sf.checked) srcBlocked = true;
                    });
                    if (src.type === 'blocker' && !(sd && sd.resolved) && src.status !== 'done') srcBlocked = true;
                    if (srcBlocked && src.status !== 'done') {
                        upstreamBlocking.push(src.title || 'Étape amont');
                    }
                }
            });
        }

        /* Cadenas ou condition interne à la carte */
        let ownLocked = false;
        let ownLockReason = '';
        fields.forEach(f => {
            if (f.widget === 'lock_toggle' && f.locked) {
                ownLocked = true;
                ownLockReason = f.reason || 'Cadenas actif';
            }
            if (f.widget === 'if_amount') {
                const av = parseNum(f.available) + upstreamFinanceIn;
                const req = parseNum(f.required);
                if (av < req) {
                    ownLocked = true;
                    ownLockReason = 'Manque ' + (req - av).toLocaleString('fr-FR') + ' ' + (f.unit || '€');
                }
            }
            if (f.widget === 'condition_box' && f.passed === false) {
                ownLocked = true;
                ownLockReason = 'Condition SI non remplie';
            }
        });

        if (node.status === 'done') {
            badges.push({ tone: 'ok', text: '✅ Étape terminée — débloque les cartes suivantes' });
        } else if (upstreamBlocking.length > 0) {
            badges.push({ tone: 'danger', text: '🔒 BLOQUÉ — Attend : ' + upstreamBlocking.slice(0, 2).join(', ') });
        } else if (ownLocked) {
            badges.push({ tone: 'warn', text: '🔒 VERROUILLÉ — ' + ownLockReason });
        } else if (upstreamTotal > 0 || d.proCardId === 'c3_act_debloquee' || d.proCardId === 'c3_proch_etape') {
            badges.push({ tone: 'ok', text: '🟢 DÉBLOQUÉ — Prêt à faire immédiatement' });
        }

        /* 2. Synthèse financière automatique */
        let sumIn = upstreamFinanceIn, sumOut = 0, hasFin = upstreamFinanceIn > 0;
        fields.forEach(f => {
            if (f.widget === 'money') {
                hasFin = true;
                if (f.flow === 'in') sumIn += parseNum(f.value);
                else if (f.flow === 'out') sumOut += parseNum(f.value);
            }
        });
        if (hasFin && (sumIn > 0 || sumOut > 0) && fields.filter(f => f.widget === 'money').length >= 2) {
            const net = sumIn - sumOut;
            badges.push({
                tone: net < 0 ? 'danger' : 'ok',
                text: (net < 0 ? '⚠️ ALERTE DÉCOUVERT : ' : 'Σ Bilan net : ') + (net >= 0 ? '+' : '') + net.toLocaleString('fr-FR') + ' €'
            });
        }

        /* 3. Matrice Canaux Produits : Détection conflit plateforme / anti-doublon & stock */
        const sources = [];
        const allowed = [];
        const forbidden = [];
        fields.forEach(f => {
            if (f.widget === 'channel_pick' && f.value) {
                const v = String(f.value).trim().toLowerCase();
                if (f.role === 'source') sources.push(v);
                else if (f.role === 'allowed') allowed.push(v);
                else if (f.role === 'forbidden') forbidden.push(v);
            }
            if (f.widget === 'stock_counter') {
                const qty = parseInt(f.qty, 10) || 0;
                const minQ = parseInt(f.minQty, 10) || 0;
                if (qty <= 0) badges.push({ tone: 'danger', text: '🚨 RUPTURE DE STOCK (0 unité)' });
                else if (qty <= minQ) badges.push({ tone: 'warn', text: '⚠️ Stock critique : ' + qty + ' u (seuil ' + minQ + ')' });
            }
        });
        if (allowed.length && (sources.length || forbidden.length)) {
            const conflict = allowed.find(a => sources.indexOf(a) >= 0 || forbidden.indexOf(a) >= 0);
            if (conflict) {
                badges.push({ tone: 'danger', text: '⛔ CONFLIT DE PLATEFORME : « ' + conflict.toUpperCase() + ' » est source/interdit !' });
            } else if (fields.some(f => f.widget === 'toggle_rule' && f.active)) {
                badges.push({ tone: 'ok', text: '🛡️ Anti-doublon OK : séparation Source ≠ Vente respectée' });
            }
        }

        return badges;
    }

    function convertFieldToWidget(field, newWidget) {
        const f = Object.assign({}, field, { widget: newWidget });
        if (newWidget === 'counter' && f.count === undefined) f.count = parseNum(f.value) || 1;
        else if (newWidget === 'money') { if (!f.value) f.value = '0'; if (!f.unit) f.unit = '€'; if (!f.flow) f.flow = 'in'; }
        else if (newWidget === 'bool_check') { if (f.checked === undefined) f.checked = false; if (!f.text) f.text = f.value || 'À cocher'; }
        else if (newWidget === 'status') { if (!f.value || f.value === 'À modifier…') f.value = 'En cours'; if (!f.tone) f.tone = 'blue'; }
        else if (newWidget === 'prio_rank') { if (!f.rank) f.rank = 'P1'; }
        else if (newWidget === 'progress') { f.value = Math.max(0, Math.min(100, parseNum(f.value) || 0)); }
        else if (newWidget === 'date') { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(f.value || ''))) f.value = todayPlus(0); }
        else if (newWidget === 'stars') { if (!f.stars) f.stars = 4; }
        else if (newWidget === 'traffic_light') { if (!f.light) f.light = 'green'; }
        else if (newWidget === 'lock_toggle') { if (f.locked === undefined) f.locked = false; if (!f.reason) f.reason = f.value || ''; }
        else if (newWidget === 'url') { if (!f.value || f.value === 'À modifier…') f.value = 'https://'; }
        else if (newWidget === 'whatsapp') { if (!f.value || f.value === 'À modifier…') f.value = '+33 6 '; }
        return f;
    }

    LP.ProCatalog = {
        SINGLE_UNIT_FIELD: SINGLE_UNIT_FIELD,
        MODIFIABLE_FIELD_FORMATS: MODIFIABLE_FIELD_FORMATS,
        CARD_BUILDER_GROUPS: CARD_BUILDER_GROUPS,
        ATOM_GROUPS: ATOM_GROUPS,
        ATOM_CATALOG: [SINGLE_UNIT_FIELD],
        INTERNAL_ATOMS: ATOM_CATALOG,
        ATOM_BY_TYPE: ATOM_BY_TYPE,
        MASTER_SUITES: PRIORITY_SUITES,
        ALL_MASTER_CARDS: ALL_MASTER_CARDS,
        CARD_BY_ID: CARD_BY_ID,
        SEMANTIC_CONNECTORS: SEMANTIC_CONNECTORS,
        WHITEBOARD_DIAGRAMS: WHITEBOARD_DIAGRAMS,
        emptyField,
        makeProAtom: makeProAtom,
        convertFieldToWidget: convertFieldToWidget,
        buildMasterCardPartial: buildMasterCardPartial,
        makeWhiteBoardDiagram: makeWhiteBoardDiagram,
        computeNodeLiveLogic: computeNodeLiveLogic
    };
})();
