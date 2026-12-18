/* ==========================================================================
   lp-templates.js — Modèles de workflow prêts à l'emploi (LP.Templates)
   --------------------------------------------------------------------------
   Contrat (cf. ARCHITECTURE.md) :
     LP.Templates.list()                      -> [{id,title,subtitle,icon,color,description,nodeCount,tags[]}]
     LP.Templates.get(id)                     -> métadonnées d'un modèle (ou null)
     LP.Templates.build(id, {offsetX,offsetY})-> { meta, graph:{nodes,edges} }  (ids neufs à chaque appel)
     LP.Templates.blank()                     -> même forme, un seul nœud « trigger »
     LP.Templates.validate()                  -> { ok, warnings:[string] }

   Modèles : launch · learning · health · finance · relations · business
   Chaque modèle est décrit de façon déclarative (clés locales -> ids générés
   au moment de build) puis contrôlé au chargement par validateTemplate().
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};

    /* ----------------------------------------------------------------------
       1. CONSTANTES DE MISE EN PAGE
       Colonnes espacées de 340 px, lignes de 170 px (largeur nœud 252,
       hauteur ≤ 140 px) : aucune collision possible si (c,r) sont distincts.
       ---------------------------------------------------------------------- */
    const COL_W = 340;
    const ROW_H = 170;
    const NODE_W = 252;
    const NODE_H = 140;

    const VALID_PORTS = {
        trigger: ['out'],
        action: ['out'],
        loop: ['out'],
        blocker: ['out'],
        outcome: ['out'],
        gate: ['yes', 'no']
    };

    const REGISTRY = [];          // modèles déclarés, dans l'ordre d'affichage
    const BY_ID = Object.create(null);

    /* ----------------------------------------------------------------------
       2. UTILITAIRES INTERNES
       ---------------------------------------------------------------------- */
    function uid(prefix) {
        if (LP.util && typeof LP.util.uid === 'function') return LP.util.uid(prefix);
        return prefix + '_' + Math.random().toString(36).slice(2, 10);
    }

    function clone(v) {
        return JSON.parse(JSON.stringify(v));
    }

    function warn(message) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[LP.Templates] ' + message);
    }

    function checklistOf(items) {
        return (items || []).map(function (text) { return { text: String(text), done: false }; });
    }

    /* ----------------------------------------------------------------------
       3. FABRIQUES DE NŒUDS DÉCLARATIFS
       Chaque fabrique renvoie une « spécification » : { key, type, title,
       c, r, note, weight, durationMin, priority, checklist[], data{} }.
       c = colonne, r = ligne (peut être fractionnaire, par pas de 0,5).
       ---------------------------------------------------------------------- */
    function spec(type, key, title, c, r, o, data) {
        o = o || {};
        return {
            key: key,
            type: type,
            title: title,
            c: c,
            r: r,
            note: o.note || '',
            weight: o.w,
            durationMin: o.dur,
            priority: o.prio || 'normal',
            checklist: checklistOf(o.check),
            data: data
        };
    }

    /* Jalon / déclencheur */
    function T(key, title, c, r, o) {
        o = o || {};
        return spec('trigger', key, title, c, r, o, {
            kind: o.kind || 'milestone',
            milestoneLabel: o.milestone || title,
            targetDate: ''
        });
    }

    /* Action / étape */
    function A(key, title, c, r, o) {
        return spec('action', key, title, c, r, o, {});
    }

    /* Décision : o.question, o.criteria[], o.mode ('all'|'any'), o.yes, o.no */
    function G(key, title, c, r, o) {
        o = o || {};
        return spec('gate', key, title, c, r, o, {
            question: o.question || title,
            mode: o.mode || 'all',
            criteria: (o.criteria || []).map(function (text) { return { text: String(text), met: false }; }),
            decision: null,
            yesLabel: o.yes || 'Validé',
            noLabel: o.no || 'Contournement'
        });
    }

    /* Boucle / habitude : o.cadence {kind,timesPerPeriod,daysOfWeek}, o.target */
    function L(key, title, c, r, o) {
        o = o || {};
        return spec('loop', key, title, c, r, o, {
            cadence: Object.assign({ kind: 'daily', timesPerPeriod: 1, daysOfWeek: [1, 2, 3, 4, 5] }, o.cadence || {}),
            targetCount: o.target || 0,
            doneCount: 0,
            streak: 0,
            bestStreak: 0,
            history: {},
            habitId: null
        });
    }

    /* Blocage / risque : o.friction, o.mitigation, o.severity ('low'|'medium'|'high'|'critical') */
    function B(key, title, c, r, o) {
        o = o || {};
        return spec('blocker', key, title, c, r, o, {
            friction: o.friction || '',
            mitigation: o.mitigation || '',
            severity: o.severity || 'medium',
            resolved: false
        });
    }

    /* Résultat : o.kpi = [libellé, unité, cible], o.deliverable */
    function O(key, title, c, r, o) {
        o = o || {};
        const kpi = o.kpi || ['', '', 100];
        return spec('outcome', key, title, c, r, o, {
            kpiLabel: kpi[0],
            kpiUnit: kpi[1],
            kpiTarget: kpi[2],
            kpiCurrent: 0,
            deliverable: o.deliverable || ''
        });
    }

    /* ----------------------------------------------------------------------
       4. DÉFINITION D'UN MODÈLE
       defineTemplate({ id,title,subtitle,icon,color,pillar,tags,vision,
                        objective,description,deadlineDays,
                        nodes:[T()/A()/G()/L()/B()/O()],
                        edges:[[from,to,fromPort?,label?]] })
       ---------------------------------------------------------------------- */
    function defineTemplate(def) {
        const pillar = (LP.pillarMeta ? LP.pillarMeta(def.pillar) : { id: def.pillar, label: def.pillar });
        const tpl = {
            id: def.id,
            title: def.title,
            subtitle: def.subtitle || '',
            icon: def.icon || pillar.icon || '🎯',
            color: def.color || pillar.color || '#38bdf8',
            pillar: def.pillar,
            pillarLabel: def.pillarLabel || pillar.label || def.pillar,
            tags: (def.tags || []).slice(),
            vision: def.vision || '',
            objective: def.objective || '',
            description: def.description || '',
            deadlineDays: def.deadlineDays || 90,
            nodes: def.nodes || [],
            edges: (def.edges || []).map(function (e) {
                return { from: e[0], to: e[1], fromPort: e[2] || 'out', label: e[3] || '' };
            })
        };
        if (BY_ID[tpl.id]) {
            warn('Identifiant de modèle en double : « ' + tpl.id + ' ».');
            return tpl;
        }
        REGISTRY.push(tpl);
        BY_ID[tpl.id] = tpl;
        return tpl;
    }

    function metaOf(tpl) {
        return {
            title: tpl.title,
            vision: tpl.vision,
            objective: tpl.objective,
            description: tpl.description,
            pillar: tpl.pillar,
            pillarLabel: tpl.pillarLabel,
            color: tpl.color,
            icon: tpl.icon,
            deadlineDays: tpl.deadlineDays
        };
    }

    /* ----------------------------------------------------------------------
       5. MODÈLE « launch » — Lancement d'un projet / produit
       ---------------------------------------------------------------------- */
    defineTemplate({
        id: 'launch',
        title: 'Lancement d’un produit en 120 jours',
        subtitle: 'De l’idée validée au centième client payant',
        icon: '🚀',
        color: '#38bdf8',
        pillar: 'carriere',
        tags: ['produit', 'lancement', 'MVP', 'entrepreneuriat'],
        deadlineDays: 120,
        vision: 'Je suis la personne qui transforme une idée en produit utilisé et payé, sans me perdre dans la perfection. Dans quatre mois, un premier cercle de clients me prouve que ce que je construis résout un vrai problème, et cette preuve me donne la liberté de choisir mes prochains projets.',
        objective: 'Obtenir 100 clients payants (au moins 49 € chacun) et un NPS supérieur ou égal à 40 dans les 120 jours suivant le coup d’envoi, après validation du besoin auprès de 10 clients potentiels.',
        description: 'Contexte : un produit ou service numérique à lancer par une personne seule ou une très petite équipe, avec 10 à 12 heures de travail disponibles par semaine.\n\nPérimètre : validation du besoin, offre et prix, MVP, bêta fermée, audience, lancement public, puis douze semaines de croissance pilotée. Hors périmètre : levée de fonds, recrutement, refonte de marque.\n\nRègles du jeu : aucune ligne de code avant que le besoin soit validé (décision n°1) ; aucun lancement public avant que quatre critères objectifs soient réunis (décision n°2) ; chaque semaine se termine par une revue de chiffres de 45 minutes.\n\nPlan d’attaque : semaines 1-3 découverte client, semaines 4-8 MVP et bêta, semaines 9-10 audience et préparation, semaine 11 lancement, puis cadence de croissance jusqu’au jour 120.',
        nodes: [
            T('start', 'Coup d’envoi du projet', 0, 2, {
                kind: 'start', milestone: 'Jour 1 : le projet démarre', w: 4, dur: 15, prio: 'high',
                note: 'Un projet existe vraiment quand il a une date de départ. Ce jalon fige le jour 1 et lance le compte à rebours de 120 jours.',
                check: ['Écrire la phrase « Je lance X pour Y afin que Z »', 'Bloquer 2 créneaux de 3 h par semaine dans l’Agenda', 'Prévenir une personne qui vous demandera des comptes']
            }),
            A('problem', 'Cartographier le problème et la cible', 1, 2, {
                w: 7, dur: 120, prio: 'high',
                note: 'Un produit se vend quand il soulage une douleur précise chez des gens précis. Décrivez UNE cible, UN problème, et les solutions de contournement qu’elle utilise déjà : c’est là que se cache votre concurrence réelle.',
                check: ['Décrire le client idéal en 5 lignes (métier, contexte, déclencheur)', 'Lister les 3 solutions de contournement actuelles', 'Formuler 3 hypothèses de douleur à tester', 'Identifier 25 personnes à interviewer']
            }),
            A('interviews', 'Mener 10 entretiens clients', 2, 1, {
                w: 12, dur: 600, prio: 'critical',
                note: 'Dix entretiens de 45 minutes, sans présenter votre solution. Demandez la dernière fois que le problème est survenu, ce qui a été tenté, combien cela a coûté. Les faits passés valent mieux que les intentions.',
                check: ['Préparer un guide de 8 questions ouvertes', 'Réaliser 10 entretiens de 45 min', 'Retranscrire les citations marquantes', 'Compter combien confirment la douleur sans être relancés']
            }),
            A('offer', 'Définir l’offre et le prix', 2, 3, {
                w: 8, dur: 150, prio: 'high',
                note: 'Formulez la promesse en une phrase, trois bénéfices, un prix d’ancrage et une garantie. Testez le prix à voix haute en entretien : la réaction se lit avant la réponse.',
                check: ['Rédiger la promesse en moins de 15 mots', 'Choisir un prix de lancement et un prix public', 'Définir une garantie « satisfait ou remboursé 30 jours »']
            }),
            G('validate', 'Le besoin est-il validé ?', 3, 2, {
                w: 4, dur: 30, prio: 'critical',
                question: 'Les entretiens prouvent-ils un besoin fort et un prix acceptable ?',
                mode: 'all', yes: 'Besoin validé', no: 'Pivoter',
                criteria: ['Au moins 7 entretiens sur 10 confirment la douleur spontanément', 'Au moins 3 personnes sont prêtes à précommander', 'Le prix envisagé n’a pas été jugé excessif par la majorité'],
                note: 'Décision la plus rentable du projet : elle évite des mois de développement inutile. Si l’un des trois critères manque, la réponse honnête est « Non » : on pivote avant de construire.',
                check: ['Relire les notes d’entretien à froid', 'Compter les précommandes réelles (pas les « pourquoi pas »)']
            }),
            A('pivot', 'Pivoter l’angle ou la cible', 4, 3, {
                w: 8, dur: 240, prio: 'high',
                note: 'Changez une seule variable à la fois : la cible, le problème ou l’offre. Puis refaites 5 entretiens courts pour vérifier que la nouvelle direction accroche avant de reprendre la construction.',
                check: ['Choisir la variable à modifier et dire pourquoi', 'Reformuler la promesse', 'Refaire 5 entretiens de 30 min', 'Mettre à jour la fiche cible']
            }),
            A('mvp', 'Construire le MVP en 4 semaines', 5, 2, {
                w: 14, dur: 1200, prio: 'critical',
                note: 'Le MVP fait UNE chose remarquablement. Découpez en lots de 3 jours maximum, livrez chaque lot utilisable, et notez ce que vous coupez volontairement. Un MVP dont on n’a pas honte est lancé trop tard.',
                check: ['Écrire la liste des 5 fonctions indispensables', 'Découper en lots de 3 jours maximum', 'Mettre en ligne un environnement de test', 'Intégrer le paiement en mode test']
            }),
            B('scope', 'Dérive du périmètre et dette technique', 6, 2, {
                w: 4, dur: 45, prio: 'high', severity: 'high',
                friction: 'Le MVP gonfle : « encore une petite fonction » repousse la bêta de semaine en semaine, et le code écrit à la hâte devient difficile à corriger.',
                mitigation: 'Geler le périmètre par écrit après la semaine 2, tenir un registre « Après le lancement », limiter chaque lot à 3 jours, et réserver 10 % du temps à la correction des défauts bloquants.',
                note: 'Le risque numéro un d’un lancement solo n’est pas l’échec, c’est l’éternel report. Nommez-le pour pouvoir l’arrêter.',
                check: ['Geler le périmètre dans un document daté', 'Ouvrir le registre « Après le lancement »']
            }),
            A('beta', 'Bêta fermée avec 20 utilisateurs', 7, 1, {
                w: 11, dur: 360, prio: 'high',
                note: 'Invitez vingt personnes issues des entretiens. Observez les 5 premières minutes de chacune en visioconférence : chaque hésitation est une amélioration à faire. Envoyez le questionnaire NPS au bout de 10 jours.',
                check: ['Inviter 20 utilisateurs depuis la liste des entretiens', 'Observer 5 premières utilisations en direct', 'Envoyer le questionnaire NPS à J+10', 'Corriger les 3 frictions les plus citées']
            }),
            A('landing', 'Page de capture et liste d’attente', 7, 3, {
                w: 9, dur: 300, prio: 'high',
                note: 'Une page, une promesse, un bouton. Publiez en parallèle de la bêta, présentez les premiers retours et alimentez la liste par trois canaux maîtrisés (réseau, communauté, partenaires).',
                check: ['Rédiger la page avec la promesse et la garantie', 'Installer la mesure des inscriptions', 'Écrire 5 messages de partage personnalisés', 'Contacter 3 relais d’audience']
            }),
            O('betaOk', 'Bêta validée : NPS ≥ 40', 8, 1, {
                w: 18, dur: 30, prio: 'high',
                kpi: ['Score NPS de la bêta', 'points', 40],
                deliverable: 'Rapport de bêta d’une page : NPS, 5 verbatims, 3 améliorations livrées.',
                note: 'Le NPS ne se discute pas : il dit si vos utilisateurs recommanderaient le produit. Sous 30, corrigez avant de lancer ; au-dessus de 40, vous avez de quoi vendre.',
                check: ['Calculer le NPS (promoteurs − détracteurs)', 'Rédiger le rapport de bêta']
            }),
            O('list', 'Liste d’attente de 500 inscrits', 8, 3, {
                w: 16, dur: 30, prio: 'normal',
                kpi: ['Inscrits sur la liste d’attente', 'inscrits', 500],
                deliverable: 'Liste de 500 adresses qualifiées avec taux d’ouverture supérieur à 45 %.',
                note: '500 inscrits convertissent à 5-8 % : c’est l’ordre de grandeur de vos 30 premiers clients le jour J.',
                check: ['Envoyer 3 e-mails de préchauffage', 'Mesurer le taux d’ouverture']
            }),
            G('ready', 'Prêt pour le lancement public ?', 9, 2, {
                w: 4, dur: 30, prio: 'critical',
                question: 'Les quatre critères de lancement sont-ils réunis ?',
                mode: 'all', yes: 'Lancer', no: 'Corriger d’abord',
                criteria: ['NPS de la bêta supérieur ou égal à 40', 'Au moins 300 inscrits sur la liste d’attente', 'Paiement testé de bout en bout avec une vraie carte', 'Support prêt : FAQ, adresse dédiée, temps de réponse promis'],
                note: 'Une liste de contrôle objective protège de l’impatience comme du perfectionnisme. Si un critère manque, on corrige exactement ce point, pas plus.',
                check: ['Cocher chaque critère avec une preuve chiffrée', 'Consigner la décision et sa date dans le journal du projet']
            }),
            A('fix', 'Corriger les points bloquants (2 semaines)', 10, 3, {
                w: 8, dur: 480, prio: 'high',
                note: 'Traitez uniquement ce qui a fait échouer la décision. Fixez une date butoir de deux semaines : au-delà, on lance quand même avec ce qui est prêt.',
                check: ['Lister les critères non satisfaits', 'Fixer une date butoir de 14 jours', 'Corriger puis refaire la mesure']
            }),
            A('go', 'Jour J : lancement public', 11, 2, {
                w: 12, dur: 480, prio: 'critical',
                note: 'Un lancement est un événement organisé : e-mail à la liste, publication sur 2 plateformes, messages personnels, présence continue pendant 12 heures. Répondez à chaque commentaire dans l’heure.',
                check: ['Programmer l’e-mail de lancement à 8 h', 'Publier sur 2 plateformes choisies', 'Envoyer 30 messages personnels', 'Répondre à chaque commentaire dans l’heure']
            }),
            L('growth', 'Revue hebdomadaire de croissance', 12, 1, {
                w: 10, dur: 45, prio: 'high', target: 12,
                cadence: { kind: 'weekly', timesPerPeriod: 1, daysOfWeek: [5] },
                note: 'Chaque vendredi : trois chiffres (visiteurs, conversion, clients), une hypothèse, une expérience pour la semaine suivante. Douze revues donnent un cycle d’apprentissage complet.',
                check: ['Relever visiteurs, taux de conversion, nouveaux clients', 'Choisir l’expérience de la semaine suivante', 'Noter la leçon dans le journal de croissance']
            }),
            B('burnout', 'Épuisement après le lancement', 12, 3, {
                w: 4, dur: 30, prio: 'high', severity: 'medium',
                friction: 'Après l’adrénaline du jour J, le support et les corrections s’accumulent ; la fatigue pousse à tout arrêter ou à travailler tard chaque soir.',
                mitigation: 'Planifier deux demi-journées de repos dans les 10 jours qui suivent le lancement, regrouper le support en 2 plages par jour, et préparer 10 réponses types.',
                note: 'La croissance se gagne sur la durée. Prévoir la récupération est un acte de stratégie, pas de faiblesse.',
                check: ['Bloquer 2 demi-journées de repos dans l’Agenda', 'Rédiger 10 réponses types de support']
            }),
            O('traction', '100 clients payants', 13, 2, {
                w: 30, dur: 30, prio: 'critical',
                kpi: ['Clients payants', 'clients', 100],
                deliverable: 'Tableau de bord des ventes avec 100 clients à 49 € ou plus, taux de remboursement inférieur à 8 %.',
                note: 'Le centième client est la preuve que le produit tient sans vous convaincre un par un. À ce stade, décidez : amplifier, spécialiser ou passer au projet suivant.',
                check: ['Atteindre 100 ventes confirmées', 'Mesurer le taux de remboursement', 'Écrire le bilan de 120 jours']
            })
        ],
        edges: [
            ['start', 'problem'],
            ['problem', 'interviews'],
            ['problem', 'offer'],
            ['interviews', 'validate'],
            ['offer', 'validate'],
            ['validate', 'mvp', 'yes', 'Oui : construire'],
            ['validate', 'pivot', 'no', 'Non : pivoter'],
            ['pivot', 'mvp'],
            ['mvp', 'scope'],
            ['scope', 'beta'],
            ['scope', 'landing'],
            ['beta', 'betaOk'],
            ['landing', 'list'],
            ['betaOk', 'ready'],
            ['list', 'ready'],
            ['ready', 'go', 'yes', 'Oui : lancer'],
            ['ready', 'fix', 'no', 'Non : corriger'],
            ['fix', 'go'],
            ['go', 'growth'],
            ['go', 'burnout'],
            ['growth', 'traction'],
            ['burnout', 'traction']
        ]
    });

    /* ----------------------------------------------------------------------
       6. MODÈLE « learning » — Système d'apprentissage & compétences
       ---------------------------------------------------------------------- */
    defineTemplate({
        id: 'learning',
        title: 'Maîtriser l’IA appliquée en 180 jours',
        subtitle: 'Un système d’apprentissage qui produit des preuves, pas des certificats',
        icon: '🧠',
        color: '#a78bfa',
        pillar: 'competences',
        tags: ['apprentissage', 'IA', 'compétences', 'portfolio'],
        deadlineDays: 180,
        vision: 'Je suis quelqu’un qui apprend vite et qui prouve ce qu’il sait en livrant. Dans six mois, je maîtrise l’IA appliquée assez bien pour automatiser mon propre travail et en faire une compétence rémunérée : elle m’assure une longueur d’avance durable, quelles que soient les évolutions du marché.',
        objective: 'En 180 jours : livrer 3 projets d’IA appliquée publiés dans un portfolio, réussir un test final de niveau avec au moins 80 % de bonnes réponses, et décrocher une première mission rémunérée (ou un usage professionnel mesuré) d’au moins 1 500 €.',
        description: 'Contexte : une personne qui travaille déjà et peut consacrer 5 à 7 heures par semaine à monter en compétence, avec un ordinateur et un budget d’outils inférieur à 40 € par mois.\n\nPérimètre : diagnostic du niveau, curriculum en 3 modules, immersion quotidienne, deux projets réels, retours d’un mentor et évaluation finale. Hors périmètre : diplôme officiel, reconversion complète.\n\nRègles du jeu : on apprend en construisant (1 h de théorie pour 2 h de pratique) ; chaque module se termine par un livrable public ; une décision de niveau empêche d’avancer sur des bases fragiles.\n\nPlan d’attaque : mois 1 diagnostic, curriculum et immersion ; mois 2-3 module 1 et projet 1 ; mois 4-5 module avancé, pratique publique et projet 2 ; mois 6 retours, évaluation et première mission.',
        nodes: [
            T('start', 'Engagement d’apprentissage', 0, 2, {
                kind: 'start', milestone: 'Jour 1 : le cap est fixé', w: 4, dur: 15, prio: 'high',
                note: 'Apprendre sans date ni preuve finale, c’est consommer du contenu. Cet engagement transforme l’envie en projet : une durée, un volume horaire, un livrable.',
                check: ['Écrire « Dans 180 jours, je saurai faire… »', 'Réserver 5 créneaux hebdomadaires de 60 min', 'Choisir un bloc horaire sans notification']
            }),
            A('diag', 'Diagnostic de niveau et choix du cap', 1, 2, {
                w: 6, dur: 120, prio: 'high',
                note: 'Avant de choisir quoi apprendre, mesurez ce que vous savez déjà. Un test de départ de 40 questions révèle les trous réels, souvent différents de ceux que l’on imagine.',
                check: ['Passer un test de niveau de 40 questions', 'Lister 5 tâches de mon travail automatisables', 'Choisir un cap : productivité, création ou analyse de données', 'Noter le score de départ']
            }),
            A('curriculum', 'Construire le curriculum en 3 modules', 2, 1, {
                w: 8, dur: 180, prio: 'high',
                note: 'Trois modules, pas plus : fondations, flux automatisés, projets d’application. Pour chacun : 2 sources de référence, 1 exercice par semaine, 1 livrable final. Moins de ressources, plus d’exécution.',
                check: ['Choisir 2 sources de référence par module', 'Fixer 1 exercice hebdomadaire par module', 'Définir le livrable de chaque module', 'Placer les 3 modules dans un calendrier de 24 semaines']
            }),
            A('env', 'Préparer l’environnement et les outils', 2, 3, {
                w: 6, dur: 90, prio: 'normal',
                note: 'Supprimez la friction avant qu’elle n’apparaisse : un espace de travail prêt, des comptes ouverts, un carnet d’expériences. Si démarrer prend 20 minutes, vous ne démarrerez pas.',
                check: ['Ouvrir les comptes et clés d’accès nécessaires', 'Créer un dépôt « laboratoire » pour les essais', 'Installer un carnet d’expériences (une page par session)']
            }),
            L('deep', 'Immersion quotidienne : 20 sessions de 60 min', 3, 2, {
                w: 10, dur: 60, prio: 'high', target: 20,
                cadence: { kind: 'daily', timesPerPeriod: 1, daysOfWeek: [1, 2, 3, 4, 5] },
                note: 'Vingt sessions en quatre semaines installent l’habitude. Règle des 3 temps : 10 min de relecture, 40 min de pratique, 10 min de notes. Mieux vaut 45 minutes tous les jours que 5 heures le dimanche.',
                check: ['Placer la session au même horaire chaque jour', 'Couper les notifications pendant 60 min', 'Terminer chaque session par 3 lignes dans le carnet']
            }),
            B('plateau', 'Plateau de motivation (semaines 3 à 5)', 4, 2, {
                w: 4, dur: 30, prio: 'high', severity: 'high',
                friction: 'Après l’enthousiasme initial, la progression devient moins visible ; on saute une session, puis deux, puis on se convainc que « ce n’est pas le bon moment ».',
                mitigation: 'Règle du minimum : au moins 10 minutes même les mauvais jours ; un binôme de redevabilité avec point de 15 min chaque dimanche ; une victoire visible notée chaque semaine.',
                note: 'Le plateau est normal et prévisible : c’est le moment où le cerveau consolide. Le traverser est ce qui sépare ceux qui savent de ceux qui ont essayé.',
                check: ['Choisir un binôme de redevabilité', 'Écrire la règle des 10 minutes', 'Programmer le point du dimanche']
            }),
            A('proj1', 'Projet 1 : automatiser une tâche réelle', 5, 2, {
                w: 12, dur: 600, prio: 'critical',
                note: 'Choisissez une tâche que vous faites chaque semaine (compte rendu, tri d’e-mails, veille) et automatisez-la de bout en bout. Mesurez le temps gagné : c’est votre première preuve chiffrée.',
                check: ['Chronométrer la tâche actuelle sur 2 occurrences', 'Concevoir le flux en 5 étapes maximum', 'Construire et tester sur 10 cas réels', 'Mesurer le temps gagné par semaine']
            }),
            G('level', 'Niveau du module 1 acquis ?', 6, 2, {
                w: 4, dur: 45, prio: 'high',
                question: 'Les bases sont-elles assez solides pour passer au module avancé ?',
                mode: 'all', yes: 'Acquis', no: 'À consolider',
                criteria: ['Quiz de fin de module supérieur ou égal à 80 %', 'Le projet 1 fonctionne sans mon intervention sur 10 cas', 'Je sais expliquer la méthode en 5 minutes à un débutant'],
                note: 'Construire sur du sable coûte cher. Si un critère échoue, 2 semaines de remédiation ciblée valent mieux que 2 mois de confusion plus loin.',
                check: ['Passer le quiz sans consulter les notes', 'Expliquer la méthode à voix haute en chronométrant']
            }),
            A('remed', 'Remédiation ciblée (2 semaines)', 7, 3, {
                w: 7, dur: 420, prio: 'high',
                note: 'Revenez uniquement sur les 2 ou 3 notions échouées. Refaites l’exercice en changeant les données, puis repassez le quiz. Évitez de relire tout le module.',
                check: ['Lister les questions ratées et leur notion', 'Refaire 3 exercices avec des données différentes', 'Repasser le quiz']
            }),
            A('module2', 'Module 2 : construire des flux avancés', 8, 2, {
                w: 12, dur: 900, prio: 'high',
                note: 'Enchaînement d’outils, agents, vérifications automatiques : on passe de l’usage à la conception. Chaque semaine : un flux de plus en plus autonome, avec son test de fiabilité.',
                check: ['Suivre les 6 séances du module', 'Construire un flux à plusieurs étapes avec contrôle d’erreurs', 'Documenter le flux en une page', 'Faire relire le flux par un pair']
            }),
            L('pub', 'Pratique publique : 6 publications d’apprentissage', 9, 1, {
                w: 8, dur: 60, prio: 'normal', target: 6,
                cadence: { kind: 'weekly', timesPerPeriod: 1, daysOfWeek: [6] },
                note: 'Enseigner ce que l’on apprend est le test de compréhension le plus rapide. Une publication par semaine : un problème résolu, la méthode, un résultat chiffré.',
                check: ['Choisir 1 sujet appris dans la semaine', 'Rédiger 300 mots avec un exemple concret', 'Publier et répondre aux retours']
            }),
            B('dispersion', 'Syndrome de la collection et dispersion', 9, 3, {
                w: 3, dur: 30, prio: 'normal', severity: 'medium',
                friction: 'Chaque semaine apporte un nouvel outil, une nouvelle formation, une nouvelle liste de lecture : l’énergie se disperse et rien n’est terminé.',
                mitigation: 'Règle un entrant, un sortant : toute nouvelle ressource remplace une ressource du curriculum. Un « parking » de découvertes à consulter seulement après le projet en cours.',
                note: 'Accumuler donne l’illusion de progresser. Le critère à retenir : est-ce que cette ressource fait avancer mon projet en cours ?',
                check: ['Créer la liste « parking » des découvertes', 'Relire le curriculum chaque dimanche']
            }),
            A('proj2', 'Projet 2 : produit ou service publiable', 10, 2, {
                w: 14, dur: 1200, prio: 'critical',
                note: 'Un projet qu’un tiers peut utiliser sans vous : un petit outil, un service pour un client test, un modèle réutilisable. Livrez une version utilisable en 4 semaines et collectez 3 avis d’utilisateurs.',
                check: ['Définir l’utilisateur et le cas d’usage', 'Livrer une version utilisable en 4 semaines', 'Recueillir 3 retours d’utilisateurs', 'Rédiger l’étude de cas : problème, méthode, résultat']
            }),
            O('portfolio', 'Portfolio de 3 projets publiés', 11, 1, {
                w: 20, dur: 60, prio: 'high',
                kpi: ['Projets publiés au portfolio', 'projets', 3],
                deliverable: 'Un site ou dossier public présentant 3 projets avec contexte, méthode, résultat chiffré et code ou démonstration.',
                note: 'Un portfolio vaut mieux que dix attestations : il montre le raisonnement, la rigueur et le résultat. Trois projets bien documentés suffisent.',
                check: ['Mettre en ligne les 3 études de cas', 'Ajouter un résultat chiffré par projet']
            }),
            A('mentor', 'Retour d’un mentor ou revue par les pairs', 11, 3, {
                w: 8, dur: 120, prio: 'high',
                note: 'Un regard extérieur révèle en 45 minutes ce que vous ne voyez plus. Choisissez quelqu’un de 2 niveaux au-dessus et posez 3 questions précises plutôt que « qu’en pensez-vous ? ».',
                check: ['Identifier 2 mentors potentiels', 'Envoyer une demande courte avec 3 questions', 'Appliquer les 2 retours principaux']
            }),
            G('pro', 'Niveau suffisant pour un usage professionnel ?', 12, 2, {
                w: 4, dur: 45, prio: 'high',
                question: 'Puis-je proposer cette compétence à un client ou à mon employeur ?',
                mode: 'all', yes: 'Prêt', no: 'Consolider',
                criteria: ['Test final supérieur ou égal à 80 %', 'Trois projets publiés avec résultats chiffrés', 'Au moins un retour positif d’un mentor ou d’un utilisateur réel'],
                note: 'Cette décision empêche le syndrome de l’imposteur comme la surestimation. Les trois critères sont des preuves, pas des impressions.',
                check: ['Rassembler les preuves des trois critères', 'Demander un avis extérieur avant de trancher']
            }),
            A('consol', 'Consolidation : 30 heures de pratique ciblée', 13, 3, {
                w: 9, dur: 600, prio: 'high',
                note: 'Un mois ciblé sur les points faibles révélés par le test et par le mentor. Fixez 3 objectifs et mesurez-les chaque semaine.',
                check: ['Fixer 3 objectifs de consolidation', 'Réaliser 30 heures de pratique répartie', 'Repasser le test final']
            }),
            O('mission', 'Compétence monétisée : première mission', 14, 2, {
                w: 30, dur: 120, prio: 'critical',
                kpi: ['Revenus ou économies générés', '€', 1500],
                deliverable: 'Une mission facturée ou un gain de productivité documenté d’au moins 1 500 € (temps gagné valorisé).',
                note: 'La monétisation est la preuve ultime. Elle peut prendre la forme d’une mission freelance, d’une prime ou d’un gain de temps valorisé dans votre emploi actuel.',
                check: ['Proposer l’offre à 5 prospects ou à un manager', 'Signer une première mission', 'Documenter le résultat obtenu']
            })
        ],
        edges: [
            ['start', 'diag'],
            ['diag', 'curriculum'],
            ['diag', 'env'],
            ['curriculum', 'deep'],
            ['env', 'deep'],
            ['deep', 'plateau'],
            ['plateau', 'proj1'],
            ['proj1', 'level'],
            ['level', 'module2', 'yes', 'Oui : avancer'],
            ['level', 'remed', 'no', 'Non : consolider'],
            ['remed', 'module2'],
            ['module2', 'pub'],
            ['module2', 'dispersion'],
            ['pub', 'proj2'],
            ['dispersion', 'proj2'],
            ['proj2', 'portfolio'],
            ['proj2', 'mentor'],
            ['portfolio', 'pro'],
            ['mentor', 'pro'],
            ['pro', 'mission', 'yes', 'Oui : proposer'],
            ['pro', 'consol', 'no', 'Non : consolider'],
            ['consol', 'mission']
        ]
    });

    /* ----------------------------------------------------------------------
       7. MODÈLE « health » — Routine de transformation & santé / longévité
       ---------------------------------------------------------------------- */
    defineTemplate({
        id: 'health',
        title: 'Transformation santé et longévité en 180 jours',
        subtitle: 'Énergie, composition corporelle et marqueurs biologiques',
        icon: '🫀',
        color: '#34d399',
        pillar: 'sante',
        tags: ['santé', 'sport', 'sommeil', 'nutrition', 'longévité'],
        deadlineDays: 180,
        vision: 'Je construis un corps qui me laisse libre de faire ce que j’aime à 40, 60 et 80 ans. Dans six mois, mon énergie est stable du matin au soir, je dors profondément et mes examens confirment que je prends la bonne direction : je ne suis plus quelqu’un qui « essaie de se remettre en forme », je suis quelqu’un qui s’entretient.',
        objective: 'En 180 jours : perdre 10 cm de tour de taille, valider 24 nuits sur 30 avec 7 h 30 de sommeil ou plus, tenir 3 séances d’entraînement par semaine (24 séances validées sur les 8 premières semaines) et obtenir 4 marqueurs biologiques (tension, glycémie, LDL, triglycérides) dans la cible fixée avec le médecin.',
        description: 'Contexte : adulte sédentaire à peu actif, sans pathologie connue mais avec un tour de taille élevé, de la fatigue et un sommeil irrégulier. Le plan est à valider avec un professionnel de santé.\n\nPérimètre : bilan de départ, validation médicale, plan nutrition-entraînement-sommeil, trois habitudes suivies, revue à mi-parcours et bilan final. Hors périmètre : régimes extrêmes, compléments non validés.\n\nRègles du jeu : 3 habitudes seulement, jamais plus ; on mesure chaque semaine mais on ne juge qu’à 4 semaines ; une séance manquée n’est jamais « rattrapée » en doublant la suivante.\n\nPlan d’attaque : semaine 1 bilan et plan ; semaines 2-9 installation des trois habitudes ; semaine 10 bilan à mi-parcours et décision d’intensification ; semaines 11-24 consolidation ; semaine 26 bilan final.',
        nodes: [
            T('start', 'Jour 1 : bilan de départ', 0, 2, {
                kind: 'start', milestone: 'Jour 1 : les mesures sont prises', w: 4, dur: 30, prio: 'high',
                note: 'On ne pilote que ce que l’on mesure. Prenez les mesures un matin à jeun, dans les mêmes conditions que celles du bilan final.',
                check: ['Peser et mesurer le tour de taille', 'Prendre 3 photos (face, profil, dos)', 'Noter énergie, humeur et sommeil sur 10']
            }),
            A('baseline', 'Mesurer l’état de départ', 1, 2, {
                w: 7, dur: 90, prio: 'high',
                note: 'Réunissez cinq données : tension, fréquence cardiaque au repos, tour de taille, durée de sommeil moyenne sur 7 nuits et capacités physiques (pompes, gainage, marche de 6 minutes). Prenez rendez-vous pour une prise de sang.',
                check: ['Mesurer la tension 3 matins de suite', 'Enregistrer 7 nuits de sommeil', 'Tester pompes, gainage et marche de 6 minutes', 'Prendre rendez-vous pour une prise de sang']
            }),
            G('med', 'Le bilan médical est-il rassurant ?', 2, 2, {
                w: 4, dur: 30, prio: 'critical',
                question: 'Le bilan permet-il de démarrer l’entraînement sans précaution particulière ?',
                mode: 'all', yes: 'Feu vert', no: 'Avis médical',
                criteria: ['Tension inférieure à 140/90 au repos', 'Aucune douleur thoracique ni essoufflement anormal à l’effort', 'Glycémie à jeun et bilan lipidique sans valeur alarmante'],
                note: 'La sécurité d’abord : si un seul critère est douteux, une consultation médicale sert de garde-fou et le plan sera adapté. C’est un gain de temps, pas un retard.',
                check: ['Récupérer les résultats de la prise de sang', 'Noter les valeurs à surveiller']
            }),
            A('consult', 'Consultation médicale et plan adapté', 3, 3, {
                w: 7, dur: 120, prio: 'critical',
                note: 'Présentez vos mesures et vos objectifs au médecin. Demandez explicitement : quels efforts sont autorisés, quels examens compléter, quelles valeurs cibler à 6 mois.',
                check: ['Prendre rendez-vous avec le médecin', 'Poser 3 questions écrites sur l’effort autorisé', 'Noter les valeurs cibles à 6 mois']
            }),
            A('plan', 'Concevoir le plan nutrition, entraînement, sommeil', 4, 2, {
                w: 9, dur: 180, prio: 'high',
                note: 'Une seule page : 3 séances de 45 minutes par semaine (2 de force, 1 d’endurance) ; 1,6 g de protéines par kilo ; coucher avant 23 h. Trois habitudes valent mieux que dix bonnes résolutions.',
                check: ['Choisir 3 jours fixes d’entraînement', 'Calculer son objectif de protéines et de pas', 'Fixer l’heure du coucher et du lever', 'Imprimer la page unique du plan']
            }),
            L('train', 'Entraînement : 24 séances de 45 min', 5, 1, {
                w: 10, dur: 45, prio: 'high', target: 24,
                cadence: { kind: 'weekly', timesPerPeriod: 3, daysOfWeek: [1, 3, 5] },
                note: 'Trois séances par semaine pendant 8 semaines. Progression simple : ajouter une répétition ou 2 kg dès que la série est maîtrisée. Le but de la séance est de la faire, pas de la réussir à fond.',
                check: ['Programmer les 3 séances dans l’Agenda', 'Noter charges et répétitions dans un carnet', 'Préparer le sac la veille']
            }),
            L('nutrition', 'Nutrition : 40 jours de repas structurés', 5, 2, {
                w: 9, dur: 20, prio: 'high', target: 40,
                cadence: { kind: 'daily', timesPerPeriod: 1, daysOfWeek: [1, 2, 3, 4, 5, 6, 7] },
                note: 'Un petit-déjeuner à 30 g de protéines, des légumes à deux repas, une planification le dimanche. Visez 80 % de jours conformes plutôt que la perfection.',
                check: ['Faire la liste de courses du dimanche', 'Préparer 3 déjeuners à l’avance', 'Cocher le repas conforme chaque soir']
            }),
            L('sleep', 'Sommeil : 40 nuits avec coucher avant 23 h', 5, 3, {
                w: 8, dur: 15, prio: 'high', target: 40,
                cadence: { kind: 'daily', timesPerPeriod: 1, daysOfWeek: [1, 2, 3, 4, 5, 6, 7] },
                note: 'Rituel de 30 minutes : écrans éteints, lumière tamisée, chambre à 18 °C. Le sommeil est le multiplicateur des deux autres habitudes : sans lui, appétit et récupération se dégradent.',
                check: ['Régler une alarme de coucher à 22 h 30', 'Recharger le téléphone hors de la chambre', 'Noter l’heure du coucher le matin']
            }),
            B('injury', 'Blessure ou surmenage', 6, 1, {
                w: 4, dur: 30, prio: 'high', severity: 'high',
                friction: 'Trop d’intensité trop tôt provoque courbatures prolongées, douleur articulaire ou blessure qui interrompt tout pendant plusieurs semaines.',
                mitigation: 'Échauffement de 8 minutes, progression de 5 % maximum par semaine, une semaine allégée toutes les 4 semaines, arrêt immédiat en cas de douleur articulaire et alternative douce (marche, mobilité).',
                note: 'Votre meilleur atout est la régularité. Une blessure est le plus grand risque pour elle : protégez-la comme un capital.',
                check: ['Apprendre un échauffement de 8 minutes', 'Programmer une semaine allégée toutes les 4 semaines']
            }),
            B('craving', 'Soirées sociales et envies impulsives', 6, 3, {
                w: 4, dur: 30, prio: 'normal', severity: 'medium',
                friction: 'Repas d’affaires, apéritifs, fatigue du soir : les envies sucrées et les soirées tardives détruisent la régularité de la nutrition et du sommeil.',
                mitigation: 'Règle du « 1 sur 3 » : un repas libre sur trois sans culpabilité ; manger une collation protéinée avant de sortir ; fixer à l’avance l’heure de départ des soirées.',
                note: 'Il ne s’agit pas de supprimer la vie sociale, mais de la planifier. Un plan flexible survit à la réalité, un plan rigide la subit.',
                check: ['Écrire sa règle personnelle pour les soirées', 'Préparer 3 collations protéinées de secours']
            }),
            A('bilan60', 'Bilan intermédiaire : mesures et ajustements', 7, 2, {
                w: 9, dur: 90, prio: 'high',
                note: 'À 60 jours, refaites exactement les mesures du jour 1. Comparez avec les photos. Regardez les tendances, pas une pesée isolée : quatre semaines de recul sont indispensables.',
                check: ['Refaire les mesures du bilan de départ', 'Comparer les photos', 'Calculer le taux de respect de chaque habitude', 'Noter 2 ajustements à tester']
            }),
            G('prog', 'La progression atteint-elle 50 % de la cible ?', 8, 2, {
                w: 4, dur: 30, prio: 'high',
                question: 'Les résultats à 60 jours justifient-ils d’intensifier ou faut-il d’abord ajuster ?',
                mode: 'any', yes: 'Intensifier', no: 'Ajuster',
                criteria: ['Au moins 5 cm de tour de taille perdus', 'Au moins 80 % des séances réalisées', 'Sommeil de 7 h 30 ou plus sur au moins 18 nuits sur 30'],
                note: 'La réponse honnête dirige l’énergie au bon endroit : si le résultat est là, on monte en charge ; sinon, on cherche la cause (calories, sommeil, stress) avant d’augmenter l’effort.',
                check: ['Comparer chaque critère aux mesures du bilan', 'Noter la décision et la raison principale']
            }),
            A('intensify', 'Intensifier : surcharge progressive', 9, 1, {
                w: 8, dur: 120, prio: 'normal',
                note: 'Ajoutez une quatrième séance courte ou augmentez l’intensité d’une séance d’endurance (fractionné 4 × 4 minutes). Une seule variable à la fois, pendant 3 semaines.',
                check: ['Choisir 1 variable à intensifier', 'Réviser le programme sur 3 semaines', 'Surveiller la fréquence cardiaque au repos']
            }),
            A('adjust', 'Diagnostic et ajustement du plan', 9, 3, {
                w: 8, dur: 120, prio: 'high',
                note: 'Cherchez la cause principale : apport calorique réel (pesez 3 jours), sommeil inférieur à 6 h 30, stress élevé ou séances trop faciles. Corrigez la cause numéro un, puis réévaluez dans 3 semaines.',
                check: ['Peser et noter son alimentation 3 jours', 'Identifier la cause numéro un', 'Corriger une seule variable', 'Planifier la réévaluation à 3 semaines']
            }),
            O('waist', 'Composition corporelle : 10 cm de tour de taille perdus', 10, 1, {
                w: 20, dur: 20, prio: 'high',
                kpi: ['Tour de taille perdu', 'cm', 10],
                deliverable: 'Tableau de mesures mensuel avec photos comparatives et tour de taille final.',
                note: 'Le tour de taille reflète la graisse viscérale, meilleur indicateur de risque que la balance. Mesurez-le au niveau du nombril, toujours à jeun.',
                check: ['Mesurer chaque semaine au même endroit', 'Mettre à jour le tableau mensuel']
            }),
            O('sleepScore', 'Sommeil réparateur : 24 nuits sur 30', 10, 3, {
                w: 16, dur: 15, prio: 'high',
                kpi: ['Nuits à 7 h 30 ou plus (sur 30 jours)', 'nuits', 24],
                deliverable: 'Relevé de 30 nuits consécutives avec au moins 24 nuits de 7 h 30 de sommeil ou plus.',
                note: 'Un sommeil stable améliore l’appétit, la récupération et l’humeur. Suivez le chiffre sans l’obséder : la tendance compte plus qu’une nuit isolée.',
                check: ['Relever la durée de sommeil chaque matin', 'Calculer le score sur 30 jours glissants']
            }),
            A('final', 'Bilan final et plan d’entretien', 11, 2, {
                w: 9, dur: 150, prio: 'high',
                note: 'Prise de sang de contrôle, mesures complètes et rendez-vous médical de restitution. Rédigez ensuite votre plan d’entretien de 12 mois : maintenir ce qui marche, simplifier ce qui pèse.',
                check: ['Refaire la prise de sang', 'Reprendre toutes les mesures de départ', 'Rédiger le plan d’entretien sur 12 mois']
            }),
            O('markers', 'Marqueurs biologiques dans la cible', 12, 2, {
                w: 25, dur: 45, prio: 'critical',
                kpi: ['Marqueurs dans la cible (sur 4)', 'marqueurs', 4],
                deliverable: 'Bilan biologique de contrôle commenté par le médecin, avec tension, glycémie, LDL et triglycérides dans la cible.',
                note: 'La preuve que le corps suit : ces marqueurs prédisent la santé à long terme. Visez leur stabilité plus que la perfection.',
                check: ['Obtenir les résultats de contrôle', 'Comparer avec les valeurs cibles du médecin', 'Planifier le prochain contrôle à 12 mois']
            })
        ],
        edges: [
            ['start', 'baseline'],
            ['baseline', 'med'],
            ['med', 'plan', 'yes', 'Oui : feu vert'],
            ['med', 'consult', 'no', 'Non : avis médical'],
            ['consult', 'plan'],
            ['plan', 'train'],
            ['plan', 'nutrition'],
            ['plan', 'sleep'],
            ['train', 'injury'],
            ['nutrition', 'craving'],
            ['sleep', 'craving'],
            ['injury', 'bilan60'],
            ['craving', 'bilan60'],
            ['bilan60', 'prog'],
            ['prog', 'intensify', 'yes', 'Oui : intensifier'],
            ['prog', 'adjust', 'no', 'Non : ajuster'],
            ['intensify', 'waist'],
            ['intensify', 'sleepScore'],
            ['adjust', 'waist'],
            ['adjust', 'sleepScore'],
            ['waist', 'final'],
            ['sleepScore', 'final'],
            ['final', 'markers']
        ]
    });

    /* ----------------------------------------------------------------------
       8. MODÈLE « finance » — Plan d'action financier / liberté financière
       ---------------------------------------------------------------------- */
    defineTemplate({
        id: 'finance',
        title: 'Plan financier : sécurité puis liberté en 12 mois',
        subtitle: 'Budget, fonds de sécurité, dettes et premiers investissements',
        icon: '💰',
        color: '#f5c26b',
        pillar: 'finance',
        tags: ['budget', 'épargne', 'investissement', 'dettes'],
        deadlineDays: 365,
        vision: 'Je décide de mon argent au lieu de le subir. Dans un an, aucune dépense imprévue ne peut me mettre en difficulté, mes dettes coûteuses ont disparu et un portefeuille diversifié travaille pour moi : chaque euro automatisé achète un peu plus de liberté pour mes choix de vie et de carrière.',
        objective: 'En 365 jours : constituer un fonds de sécurité de 4 800 € (2 mois de dépenses à 2 400 €), investir un portefeuille diversifié de 3 000 €, rembourser les dettes à taux supérieur à 6 %, et tenir un taux d’épargne d’au moins 25 % pendant 6 mois consécutifs.',
        description: 'Contexte : revenu net régulier d’environ 3 200 € par mois, dépenses courantes autour de 2 400 €, quelques abonnements et un éventuel crédit à la consommation. Tous les montants sont à adapter à votre situation : gardez les proportions, changez les chiffres.\n\nPérimètre : inventaire, budget, réduction des charges fixes, plan de remboursement, automatisation de l’épargne, fonds de sécurité, investissement progressif. Hors périmètre : immobilier locatif, produits complexes, spéculation.\n\nRègles du jeu : payez-vous d’abord (virement automatique le jour de paie) ; aucune décision d’investissement avant le fonds de sécurité ; une revue budgétaire de 20 minutes chaque semaine ; jamais d’argent investi dont on aura besoin avant 8 ans.\n\nPlan d’attaque : mois 1 état des lieux et budget ; mois 2-5 fonds de sécurité et dettes ; mois 6 choix des supports ; mois 7-12 investissement mensuel automatisé.',
        nodes: [
            T('start', 'Jour 1 : état des lieux financier', 0, 2, {
                kind: 'start', milestone: 'Jour 1 : je regarde mes chiffres en face', w: 4, dur: 30, prio: 'high',
                note: 'La première victoire est de regarder ses comptes sans détourner les yeux. Aucun jugement : seulement des chiffres sur une page.',
                check: ['Rassembler les relevés des 3 derniers mois', 'Lister tous les comptes et contrats', 'Fixer la date du virement automatique']
            }),
            A('inventory', 'Inventaire du patrimoine, des dettes et des dépenses', 1, 2, {
                w: 8, dur: 180, prio: 'high',
                note: 'Trois colonnes : ce que vous possédez, ce que vous devez (avec le taux), ce que vous dépensez (classé en 12 catégories sur 90 jours). La plupart des gens découvrent 100 à 250 € de dépenses oubliées par mois.',
                check: ['Exporter les 90 derniers jours de dépenses', 'Classer les dépenses en 12 catégories', 'Noter chaque dette avec son taux et sa mensualité', 'Calculer le patrimoine net']
            }),
            A('budget', 'Concevoir le budget 50 / 30 / 20 personnalisé', 2, 1, {
                w: 9, dur: 120, prio: 'high',
                note: '50 % pour les besoins, 30 % pour les envies, 20 % ou plus pour l’épargne et le remboursement. Ajustez à votre réalité, puis fixez un plafond mensuel par catégorie variable.',
                check: ['Fixer les plafonds des catégories variables', 'Calculer le taux d’épargne cible (25 %)', 'Choisir l’outil de suivi (tableur ou application)']
            }),
            A('charges', 'Réduire les charges fixes de 150 € par mois', 2, 3, {
                w: 10, dur: 240, prio: 'high',
                note: 'Les charges fixes sont le levier le plus puissant : une négociation d’une heure économise toute l’année. Renégociez assurances, banque, énergie, téléphonie et résiliez les abonnements non utilisés depuis 60 jours.',
                check: ['Comparer 3 offres d’assurance et de forfait mobile', 'Résilier les abonnements inutilisés', 'Renégocier les frais bancaires', 'Noter l’économie mensuelle obtenue']
            }),
            G('debt', 'Existe-t-il des dettes à plus de 6 % ?', 3, 2, {
                w: 4, dur: 20, prio: 'critical',
                question: 'Une dette coûteuse doit-elle passer avant l’épargne ?',
                mode: 'any', yes: 'Dettes coûteuses', no: 'Aucune dette chère',
                criteria: ['Un crédit à la consommation à plus de 6 %', 'Un découvert récurrent ou un solde de carte reporté'],
                note: 'Rembourser une dette à 9 % équivaut à un placement garanti à 9 %, aucun investissement sérieux ne le bat. Sans dette chère, on passe directement à l’automatisation.',
                check: ['Calculer le coût annuel de chaque dette', 'Vérifier les frais de remboursement anticipé']
            }),
            A('avalanche', 'Plan de remboursement « avalanche »', 4, 1, {
                w: 11, dur: 150, prio: 'critical',
                note: 'Payez le minimum partout et dirigez tout le surplus vers la dette au taux le plus élevé, puis passez à la suivante. Si la motivation faiblit, la méthode « boule de neige » (plus petit solde d’abord) est acceptable.',
                check: ['Classer les dettes par taux décroissant', 'Définir le surplus mensuel affecté', 'Programmer les virements', 'Fixer la date de fin prévue']
            }),
            A('automate', 'Automatiser : payez-vous d’abord', 5, 2, {
                w: 9, dur: 60, prio: 'high',
                note: 'Le jour de paie, trois virements automatiques : fonds de sécurité, futur investissement, dépenses plaisir. Ce que vous ne voyez pas, vous ne le dépensez pas.',
                check: ['Ouvrir un compte d’épargne séparé', 'Programmer le virement automatique de 800 €', 'Retirer la carte du compte d’épargne']
            }),
            L('review', 'Revue budgétaire hebdomadaire de 20 minutes', 6, 1, {
                w: 8, dur: 20, prio: 'normal', target: 12,
                cadence: { kind: 'weekly', timesPerPeriod: 1, daysOfWeek: [7] },
                note: 'Chaque dimanche : catégoriser les dépenses, comparer aux plafonds, ajuster. Douze revues forment une habitude durable et dévoilent vos fuites invisibles.',
                check: ['Catégoriser les dépenses de la semaine', 'Comparer aux plafonds mensuels', 'Noter une décision pour la semaine suivante']
            }),
            B('creep', 'Inflation du train de vie et achats impulsifs', 6, 3, {
                w: 4, dur: 30, prio: 'high', severity: 'high',
                friction: 'Chaque économie réalisée ou augmentation de revenu est absorbée par de nouvelles dépenses, et les achats en ligne en un clic sapent le budget.',
                mitigation: 'Règle des 48 heures pour tout achat supérieur à 50 €, suppression des cartes enregistrées dans les boutiques, enveloppe « plaisir » fixe de 150 € par mois dépensée sans culpabilité.',
                note: 'Ce n’est pas un problème de volonté mais d’environnement. Rendez le bon comportement automatique et le mauvais, légèrement pénible.',
                check: ['Supprimer les cartes enregistrées', 'Créer la liste d’attente des achats à 48 heures']
            }),
            O('fund', 'Fonds de sécurité constitué', 7, 2, {
                w: 22, dur: 30, prio: 'critical',
                kpi: ['Montant du fonds de sécurité', '€', 4800],
                deliverable: 'Compte d’épargne disponible contenant 4 800 €, soit 2 mois de dépenses courantes.',
                note: 'Ce coussin transforme les imprévus en simples désagréments. Il se constitue en 5 à 6 mois avec 800 € par mois et ne sert qu’aux vraies urgences.',
                check: ['Suivre le solde chaque début de mois', 'Définir ce qu’est une « vraie urgence »']
            }),
            G('invest', 'Prêt à investir sur le long terme ?', 8, 2, {
                w: 4, dur: 30, prio: 'high',
                question: 'Les conditions de base de l’investissement sont-elles réunies ?',
                mode: 'all', yes: 'Prêt', no: 'Se former d’abord',
                criteria: ['Fonds de sécurité complet', 'Horizon de placement supérieur ou égal à 8 ans', 'Je comprends la diversification et les frais d’un fonds indiciel'],
                note: 'Investir sans comprendre mène à vendre dans la panique. Si l’un des critères manque, six heures de formation suffisent à y remédier.',
                check: ['Vérifier le solde du fonds de sécurité', 'Relire sa charte d’investissement provisoire']
            }),
            A('learn', 'Se former : 6 heures et une simulation', 9, 3, {
                w: 7, dur: 360, prio: 'normal',
                note: 'Un livre de référence, trois vidéos pédagogiques, puis une simulation sur 10 ans avec différents scénarios de marché, y compris une baisse de 30 %. Comprendre ce que l’on risque est la meilleure assurance.',
                check: ['Lire un ouvrage de référence sur l’investissement indiciel', 'Simuler 3 scénarios sur 10 ans', 'Résumer par écrit : frais, diversification, fiscalité']
            }),
            A('open', 'Ouvrir l’enveloppe et choisir les supports', 10, 2, {
                w: 10, dur: 180, prio: 'high',
                note: 'Choisissez une enveloppe fiscale adaptée et 2 fonds indiciels larges aux frais inférieurs à 0,3 %. Rédigez votre charte d’investissement : montant, fréquence, règles de décision.',
                check: ['Comparer 3 courtiers sur frais et fiscalité', 'Choisir 2 fonds indiciels larges', 'Rédiger la charte d’investissement', 'Passer le premier ordre']
            }),
            L('dca', 'Investissement mensuel automatique', 11, 1, {
                w: 10, dur: 15, prio: 'high', target: 6,
                cadence: { kind: 'monthly', timesPerPeriod: 1, daysOfWeek: [] },
                note: 'Un virement fixe, le même jour, quelle que soit l’actualité. Lisser les entrées réduit l’influence des mauvais moments d’achat.',
                check: ['Programmer l’ordre mensuel', 'Vérifier l’exécution chaque mois', 'Noter le montant total investi']
            }),
            B('panic', 'Panique en cas de baisse de marché', 11, 3, {
                w: 4, dur: 30, prio: 'high', severity: 'critical',
                friction: 'Une baisse de 20 % provoque l’envie de tout vendre : on transforme alors une perte temporaire en perte définitive.',
                mitigation: 'Charte écrite à l’avance : « Je ne vends jamais sur une baisse » ; ne consulter le portefeuille qu’une fois par mois ; garder le fonds de sécurité intact pour ne jamais vendre sous contrainte.',
                note: 'Le principal ennemi de l’investisseur n’est pas le marché, c’est son propre comportement. La charte est votre garde-fou.',
                check: ['Relire la charte à chaque baisse de 10 %', 'Désinstaller l’application de suivi du portefeuille']
            }),
            O('portfolio', 'Portefeuille investi de 3 000 €', 12, 1, {
                w: 22, dur: 30, prio: 'high',
                kpi: ['Capital investi', '€', 3000],
                deliverable: 'Portefeuille diversifié de 3 000 € investis, répartition documentée dans la charte.',
                note: 'Le capital grandit grâce à la régularité plus qu’au talent. À 500 € par mois, la cible est atteinte en 6 mois.',
                check: ['Mettre à jour le tableau de répartition', 'Vérifier les frais annuels réels']
            }),
            O('savings', 'Taux d’épargne ≥ 25 % pendant 6 mois', 12, 3, {
                w: 18, dur: 30, prio: 'high',
                kpi: ['Mois consécutifs à 25 % d’épargne ou plus', 'mois', 6],
                deliverable: 'Tableau de suivi mensuel prouvant 6 mois consécutifs d’épargne supérieure ou égale à 25 % du revenu net.',
                note: 'Le taux d’épargne est le vrai moteur de la liberté financière : il pèse plus que le rendement les premières années.',
                check: ['Calculer le taux chaque fin de mois', 'Documenter les écarts éventuels']
            })
        ],
        edges: [
            ['start', 'inventory'],
            ['inventory', 'budget'],
            ['inventory', 'charges'],
            ['budget', 'debt'],
            ['charges', 'debt'],
            ['debt', 'avalanche', 'yes', 'Oui : rembourser d’abord'],
            ['debt', 'automate', 'no', 'Non : automatiser'],
            ['avalanche', 'automate'],
            ['automate', 'review'],
            ['automate', 'creep'],
            ['review', 'fund'],
            ['creep', 'fund'],
            ['fund', 'invest'],
            ['invest', 'open', 'yes', 'Oui : investir'],
            ['invest', 'learn', 'no', 'Non : se former'],
            ['learn', 'open'],
            ['open', 'dca'],
            ['open', 'panic'],
            ['dca', 'portfolio'],
            ['panic', 'portfolio'],
            ['dca', 'savings'],
            ['panic', 'savings']
        ]
    });

    /* ----------------------------------------------------------------------
       9. MODÈLE « relations » — Relations & famille
       ---------------------------------------------------------------------- */
    defineTemplate({
        id: 'relations',
        title: 'Relations et famille : présence et liens en 90 jours',
        subtitle: 'Moins de bonnes intentions, plus de moments partagés',
        icon: '🤝',
        color: '#fb7185',
        pillar: 'relations',
        tags: ['famille', 'amitié', 'couple', 'présence'],
        deadlineDays: 90,
        vision: 'Je suis une personne présente, fiable et chaleureuse pour ceux qui comptent. Dans trois mois, mes proches savent qu’ils peuvent compter sur moi, nos rituels sont installés et les tensions importantes ont été abordées avec respect : ma réussite est partagée avec les personnes qui m’entourent.',
        objective: 'En 90 jours : réaliser 12 soirées famille sans écran, 12 tête-à-tête avec des proches choisis, tenir au moins 1 conversation de réparation si une tension existe, et atteindre un score de qualité relationnelle d’au moins 8 sur 10 à l’auto-évaluation finale.',
        description: 'Contexte : une vie active et chargée où les relations passent après le travail par défaut. Le plan fonctionne pour un couple, des enfants, des parents ou des amis proches.\n\nPérimètre : cartographie des relations essentielles, règles de présence, calendrier des dates importantes, conversation de réparation éventuelle, deux rituels hebdomadaires et bilan de gratitude. Hors périmètre : thérapie de couple ou de famille, qui requiert un professionnel.\n\nRègles du jeu : le téléphone reste dans une autre pièce pendant les rituels ; on planifie les relations comme des réunions importantes ; on parle de soi (« je ressens ») plutôt que de l’autre (« tu fais toujours »).\n\nPlan d’attaque : semaines 1-2 cartographie et règles ; semaines 3-4 conversation ou invitations ; semaines 5-12 rituels hebdomadaires ; semaine 13 bilan de gratitude et mesure du score.',
        nodes: [
            T('start', 'Engagement relationnel', 0, 2, {
                kind: 'start', milestone: 'Jour 1 : je choisis la présence', w: 4, dur: 15, prio: 'high',
                note: 'Les relations ne s’entretiennent pas par hasard. Décider publiquement de s’investir transforme une bonne intention en engagement concret.',
                check: ['Écrire pourquoi ces relations comptent pour moi', 'Annoncer le projet à une personne proche', 'Réserver les créneaux des rituels dans l’Agenda']
            }),
            A('map', 'Cartographier mon cercle : 12 personnes clés', 1, 2, {
                w: 6, dur: 90, prio: 'high',
                note: 'Trois cercles : le noyau (3 à 5 personnes), les proches (5 à 7), et ceux à entretenir. Pour chacun, notez la dernière vraie conversation et ce qu’elle attend de vous.',
                check: ['Lister 12 personnes essentielles en 3 cercles', 'Noter la date de la dernière vraie conversation', 'Repérer les 3 relations les plus négligées', 'Identifier une éventuelle tension non résolue']
            }),
            A('values', 'Définir mes règles de présence', 2, 1, {
                w: 7, dur: 60, prio: 'normal',
                note: 'Trois règles concrètes suffisent : pas de téléphone à table, une heure sans écran après le travail, répondre aux proches dans les 24 heures. Écrivez-les et partagez-les.',
                check: ['Choisir 3 règles de présence concrètes', 'Les expliquer aux proches concernés', 'Ranger les chargeurs hors de la salle à manger']
            }),
            A('calendar', 'Calendrier des dates et gestes clés', 2, 3, {
                w: 6, dur: 60, prio: 'normal',
                note: 'Anniversaires, fêtes, dates marquantes : inscrivez-les avec un rappel 5 jours avant pour laisser le temps d’un geste réfléchi. Un message sincère pèse plus qu’un cadeau tardif.',
                check: ['Saisir 20 dates importantes avec rappel à J−5', 'Préparer 5 idées de gestes à faible coût', 'Acheter 10 cartes ou préparer des messages types personnalisables']
            }),
            G('tension', 'Une relation importante est-elle en tension ?', 3, 2, {
                w: 4, dur: 20, prio: 'high',
                question: 'Existe-t-il un sujet non dit qui abîme une relation essentielle ?',
                mode: 'any', yes: 'Tension à réparer', no: 'Relations sereines',
                criteria: ['Un désaccord non abordé depuis plus d’un mois', 'Une personne que j’évite volontairement', 'Un sentiment d’injustice ou de ressentiment'],
                note: 'Les tensions non dites coûtent plus cher que les conversations difficiles. Si la réponse est « Oui », réparer devient la priorité numéro un, avant tout le reste.',
                check: ['Écrire en une phrase le sujet de la tension', 'Évaluer l’urgence : cette semaine, ce mois-ci ou plus tard']
            }),
            A('prep', 'Préparer la conversation de réparation', 4, 1, {
                w: 8, dur: 90, prio: 'high',
                note: 'Méthode en 4 temps : un fait observable, mon ressenti, mon besoin, ma demande. Exemple : « Quand j’ai annulé trois fois de suite, j’ai vu que tu étais déçu. Je veux être fiable. Peut-on fixer un rituel ? »',
                check: ['Écrire les 4 phrases (fait, ressenti, besoin, demande)', 'Choisir un lieu calme et neutre', 'Prévoir 45 minutes sans interruption']
            }),
            B('avoid', 'Évitement : repousser la conversation', 5, 1, {
                w: 4, dur: 30, prio: 'high', severity: 'high',
                friction: 'La peur du conflit ou du rejet pousse à toujours attendre le « bon moment » ; la tension grandit en silence et se transforme en distance.',
                mitigation: 'Fixer une date et un lieu dans les 7 jours, annoncer la rencontre par un message simple (« J’aimerais qu’on parle de nous, ce samedi ? »), et prévoir un repli : si la discussion s’échauffe, une pause de 20 minutes.',
                note: 'Le courage tient souvent à une décision : fixer la date. Une fois le rendez-vous posé, la moitié du travail est faite.',
                check: ['Envoyer le message d’invitation', 'Fixer la date dans l’Agenda']
            }),
            A('repair', 'Tenir la conversation de réparation', 6, 1, {
                w: 12, dur: 60, prio: 'critical',
                note: 'Écoutez deux fois plus que vous ne parlez. Reformulez avant de répondre. Terminez par une action concrète et datée, pas par une promesse vague.',
                check: ['Reformuler ce que l’autre exprime avant de répondre', 'Convenir d’un engagement concret et daté', 'Remercier l’autre pour sa disponibilité', 'Programmer un point de suivi dans 2 semaines']
            }),
            A('invites', 'Planifier 4 invitations de renforcement', 6, 3, {
                w: 8, dur: 60, prio: 'normal',
                note: 'Quatre invitations simples, avec date et lieu précis : un déjeuner, une promenade, un appel vidéo, un week-end. Les rencontres spontanées n’arrivent jamais assez souvent.',
                check: ['Choisir 4 personnes parmi les relations les plus négligées', 'Envoyer 4 invitations avec date et lieu', 'Bloquer les créneaux dans l’Agenda']
            }),
            L('family', 'Soirée famille hebdomadaire sans écran', 7, 1, {
                w: 10, dur: 120, prio: 'high', target: 12,
                cadence: { kind: 'weekly', timesPerPeriod: 1, daysOfWeek: [5] },
                note: 'Un moment fixe, toujours le même soir : repas partagé, un jeu ou une activité choisie à tour de rôle. La régularité compte plus que le programme. Les enfants se souviennent de la constance.',
                check: ['Choisir le soir fixe et le bloquer', 'Alterner chaque semaine la personne qui propose', 'Ranger les téléphones dans un panier']
            }),
            L('oneone', 'Un tête-à-tête avec un proche chaque semaine', 7, 3, {
                w: 9, dur: 90, prio: 'high', target: 12,
                cadence: { kind: 'weekly', timesPerPeriod: 1, daysOfWeek: [3] },
                note: 'Une personne, une heure, une question ouverte : « Qu’est-ce qui te préoccupe en ce moment ? ». Alternez entre les cercles de la cartographie pour couvrir tout votre noyau.',
                check: ['Choisir la personne de la semaine', 'Préparer une question ouverte', 'Noter une chose apprise sur elle']
            }),
            B('overload', 'Surcharge d’agenda et culpabilité', 8, 2, {
                w: 4, dur: 30, prio: 'normal', severity: 'medium',
                friction: 'Le travail déborde, les rituels sautent un à un, puis la culpabilité s’installe et on évite d’en parler.',
                mitigation: 'Traiter les rituels comme des rendez-vous professionnels non négociables, prévoir un créneau de secours chaque semaine, et prévenir 24 heures avant tout report en proposant immédiatement une nouvelle date.',
                note: 'Un report prévenu et replanifié préserve la confiance. Une absence silencieuse l’érode, même si elle est rare.',
                check: ['Définir un créneau de secours hebdomadaire', 'Écrire la règle des 24 heures de préavis']
            }),
            A('review', 'Bilan relationnel et lettres de gratitude', 9, 2, {
                w: 9, dur: 120, prio: 'normal',
                note: 'Écrivez trois lettres sincères à des personnes qui ont compté pour vous : précis, personnel, sans demande en retour. C’est l’un des gestes les plus puissants pour renforcer un lien.',
                check: ['Écrire 3 lettres de gratitude précises', 'Remettre au moins une lettre en main propre', 'Relire la cartographie et la mettre à jour']
            }),
            O('score', 'Qualité relationnelle : score de 8 sur 10', 10, 1, {
                w: 20, dur: 20, prio: 'high',
                kpi: ['Score d’auto-évaluation relationnelle', '/10', 8],
                deliverable: 'Questionnaire d’auto-évaluation final (5 questions notées sur 10) comparé à celui du jour 1.',
                note: 'Évaluez : qualité des échanges, confiance, présence, tensions résolues, soutien reçu. Passez-le deux fois, au début et à la fin, pour mesurer le chemin parcouru.',
                check: ['Passer le questionnaire de départ au jour 1', 'Passer le questionnaire final']
            }),
            O('circle', 'Cercle de soutien actif : 24 rencontres de qualité', 10, 3, {
                w: 22, dur: 20, prio: 'high',
                kpi: ['Rencontres de qualité réalisées', 'rencontres', 24],
                deliverable: 'Journal de 24 rencontres (soirées famille et tête-à-tête) avec une phrase marquante pour chacune.',
                note: 'Douze soirées famille et douze tête-à-tête : le journal prouve que le projet est devenu un mode de vie.',
                check: ['Tenir le journal à jour chaque semaine', 'Relire le journal au bilan final']
            })
        ],
        edges: [
            ['start', 'map'],
            ['map', 'values'],
            ['map', 'calendar'],
            ['values', 'tension'],
            ['calendar', 'tension'],
            ['tension', 'prep', 'yes', 'Oui : réparer'],
            ['tension', 'invites', 'no', 'Non : renforcer'],
            ['prep', 'avoid'],
            ['avoid', 'repair'],
            ['repair', 'family'],
            ['repair', 'oneone'],
            ['invites', 'family'],
            ['invites', 'oneone'],
            ['family', 'overload'],
            ['oneone', 'overload'],
            ['overload', 'review'],
            ['review', 'score'],
            ['review', 'circle']
        ]
    });

    /* ----------------------------------------------------------------------
       10. MODÈLE « business » — Entreprise / produit : croissance
       ---------------------------------------------------------------------- */
    defineTemplate({
        id: 'business',
        title: 'Croissance d’entreprise : MRR de 8 000 à 15 000 € en 180 jours',
        subtitle: 'Acquisition, rétention et délégation pour sortir du tout-faire',
        icon: '🏢',
        color: '#60a5fa',
        pillar: 'carriere',
        tags: ['croissance', 'ventes', 'rétention', 'délégation'],
        deadlineDays: 180,
        vision: 'Je dirige une entreprise qui tourne sans que je sois dans chaque détail. Dans six mois, mon activité est plus rentable, plus prévisible et moins dépendante de moi : je consacre mon énergie aux décisions qui comptent et je protège mon temps, ma santé et mes relations.',
        objective: 'En 180 jours : passer de 8 000 € à 15 000 € de revenu mensuel récurrent (MRR), garder un taux de départ clients (churn) mensuel inférieur à 3 %, atteindre 60 clients actifs et déléguer 3 processus clés documentés.',
        description: 'Contexte : une petite entreprise ou un produit en ligne avec des clients récurrents (abonnements, contrats, services régulièrement facturés), un fondateur très impliqué et 10 à 15 heures par semaine consacrées à la croissance.\n\nPérimètre : diagnostic chiffré, test et amplification des canaux d’acquisition, entonnoir de vente documenté, prospection régulière, pilotage hebdomadaire, délégation, rétention et montée en gamme. Hors périmètre : levée de fonds, rachat, changement de modèle économique.\n\nRègles du jeu : un seul canal d’acquisition prioritaire à la fois ; aucune décision sans chiffre ; trois indicateurs suivis chaque semaine (MRR, nouveaux clients, churn) ; ce qui est répété plus de trois fois est documenté puis délégué.\n\nPlan d’attaque : mois 1 diagnostic et canal ; mois 2-3 entonnoir et prospection ; mois 4 délégation ; mois 5-6 rétention, montée en gamme et résultats.',
        nodes: [
            T('start', 'Revue stratégique de départ', 0, 2, {
                kind: 'start', milestone: 'Jour 1 : cap fixé pour 180 jours', w: 4, dur: 60, prio: 'high',
                note: 'Un trimestre se gagne dans la première semaine : fixer un chiffre, un canal et une règle de décision. Sans cela, l’activité absorbe tout l’espace disponible.',
                check: ['Écrire l’objectif de MRR et la date', 'Choisir les 3 indicateurs de pilotage', 'Bloquer 3 demi-journées par semaine de travail stratégique']
            }),
            A('diag', 'Diagnostic chiffré : marges, canaux, clients', 1, 2, {
                w: 9, dur: 240, prio: 'critical',
                note: 'Regardez par canal : coût d’acquisition, taux de conversion, durée de vie client, marge. Le canal le plus visible n’est pas toujours le plus rentable : les chiffres surprennent souvent.',
                check: ['Calculer le coût d’acquisition par canal', 'Mesurer la valeur moyenne d’un client sur 12 mois', 'Identifier les 20 % de clients qui font 80 % du revenu', 'Estimer la marge par offre']
            }),
            G('canal', 'Un canal est-il déjà rentable ?', 2, 2, {
                w: 4, dur: 30, prio: 'critical',
                question: 'Un canal d’acquisition rapporte-t-il déjà plus de 3 fois ce qu’il coûte ?',
                mode: 'all', yes: 'Canal gagnant', no: 'Tester',
                criteria: ['Valeur client sur 12 mois au moins 3 fois supérieure au coût d’acquisition', 'Au moins 20 clients acquis par ce canal au cours des 90 derniers jours', 'Le canal ne dépend pas d’une seule personne ou plateforme'],
                note: 'On n’optimise que ce qui fonctionne déjà. Sans canal gagnant, il faut d’abord tester ; avec un canal gagnant, on investit plus fort dessus.',
                check: ['Appliquer les critères aux données du diagnostic', 'Consigner la décision et le canal retenu']
            }),
            A('amplify', 'Amplifier le canal gagnant (+30 % de budget)', 3, 1, {
                w: 10, dur: 240, prio: 'high',
                note: 'Augmentez progressivement de 30 % le budget ou le temps affecté, surveillez le coût d’acquisition chaque semaine et stoppez s’il dépasse 1,3 fois la valeur de départ.',
                check: ['Fixer le budget ou le temps supplémentaire', 'Définir le seuil d’arrêt du coût d’acquisition', 'Suivre le coût d’acquisition chaque semaine']
            }),
            A('tests', 'Lancer 3 tests d’acquisition de 2 semaines', 3, 3, {
                w: 12, dur: 480, prio: 'high',
                note: 'Trois canaux différents (réseau, contenu, partenariats ou publicité), un budget plafonné à 300 € chacun, un critère de réussite fixé à l’avance. À la fin, on garde un seul canal.',
                check: ['Choisir 3 canaux à tester', 'Définir le critère de réussite de chaque test', 'Mesurer les résultats à J+14', 'Retenir un canal et arrêter les autres']
            }),
            A('funnel', 'Documenter l’entonnoir de vente et le suivi', 4, 2, {
                w: 10, dur: 300, prio: 'high',
                note: 'Cinq étapes maximum, de la première prise de contact à la signature, avec des modèles de messages et un tableau de suivi. Un process écrit permet ensuite de déléguer et de mesurer.',
                check: ['Décrire les 5 étapes de l’entonnoir', 'Écrire les modèles de messages pour chaque étape', 'Mettre en place le tableau de suivi des prospects']
            }),
            L('prospect', 'Prospection : 20 contacts qualifiés par semaine', 5, 1, {
                w: 10, dur: 45, prio: 'high', target: 48,
                cadence: { kind: 'weekly', timesPerPeriod: 4, daysOfWeek: [1, 2, 4, 5] },
                note: 'Quatre sessions de 45 minutes par semaine, cinq contacts personnalisés chacune. Douze semaines de régularité valent mieux qu’un mois d’efforts suivi de silence.',
                check: ['Préparer la liste de 20 prospects chaque lundi', 'Envoyer 5 messages personnalisés par session', 'Relancer sous 4 jours']
            }),
            L('weekly', 'Revue hebdomadaire : MRR, nouveaux clients, churn', 5, 3, {
                w: 8, dur: 45, prio: 'normal', target: 12,
                cadence: { kind: 'weekly', timesPerPeriod: 1, daysOfWeek: [5] },
                note: 'Chaque vendredi, trois chiffres, une cause, une décision. Un tableau d’une page suffit : si vous ne regardez pas les chiffres chaque semaine, ils décident à votre place.',
                check: ['Mettre à jour le tableau des 3 indicateurs', 'Écrire une cause et une décision', 'Partager le résultat avec un associé ou un mentor']
            }),
            B('client', 'Dépendance à un client majeur', 6, 1, {
                w: 4, dur: 30, prio: 'high', severity: 'critical',
                friction: 'Un seul client représente plus de 30 % du chiffre d’affaires : sa décision de partir mettrait l’entreprise en danger du jour au lendemain.',
                mitigation: 'Plafonner à 20 % la part d’un client sur 12 mois, signer un contrat de 12 mois avec préavis de 90 jours, et dédier 30 % de la prospection à des segments différents.',
                note: 'La concentration est le risque silencieux des petites entreprises : tout va bien jusqu’au jour où cela cesse. Diversifier est une assurance, pas du pessimisme.',
                check: ['Calculer la part de chaque client', 'Proposer un contrat annuel au client majeur']
            }),
            B('overload', 'Surcharge du fondateur', 6, 3, {
                w: 4, dur: 30, prio: 'high', severity: 'high',
                friction: 'Le fondateur reste le goulot : toutes les décisions et tâches opérationnelles passent par lui, la croissance s’arrête quand son agenda est plein.',
                mitigation: 'Calculer son taux horaire réel, déléguer tout ce qui coûte moins cher que cette valeur, et réserver 2 demi-journées par semaine aux seules décisions stratégiques.',
                note: 'Le fondateur doit d’abord se rendre remplaçable pour pouvoir grandir : c’est la condition de la croissance durable.',
                check: ['Calculer sa valeur horaire réelle', 'Lister les 10 tâches les plus chronophages']
            }),
            A('delegate', 'Documenter et déléguer 3 processus clés', 7, 2, {
                w: 12, dur: 600, prio: 'high',
                note: 'Choisissez les 3 tâches répétitives les plus coûteuses (facturation, support, publication). Pour chacune : filmer la tâche, écrire la procédure, former quelqu’un, vérifier pendant 2 semaines.',
                check: ['Choisir 3 processus à déléguer', 'Écrire la procédure de chacun en une page', 'Former la personne et suivre pendant 2 semaines', 'Mesurer le temps libéré chaque semaine']
            }),
            O('process', 'Trois processus délégués et documentés', 8, 2, {
                w: 18, dur: 30, prio: 'high',
                kpi: ['Processus délégués', 'processus', 3],
                deliverable: 'Trois procédures écrites, testées et exécutées sans le fondateur pendant au moins 2 semaines.',
                note: 'Chaque processus délégué libère 3 à 5 heures par semaine pour la stratégie et la vente. Vérifiez qu’il tourne vraiment sans vous avant de le cocher.',
                check: ['Valider chaque processus après 2 semaines autonomes', 'Archiver les procédures dans un espace partagé']
            }),
            G('churn', 'Le churn mensuel est-il sous 3 % ?', 9, 2, {
                w: 4, dur: 30, prio: 'high',
                question: 'La rétention est-elle assez solide pour pousser la montée en gamme ?',
                mode: 'all', yes: 'Rétention solide', no: 'Retenir d’abord',
                criteria: ['Taux de départ mensuel inférieur à 3 % sur 3 mois', 'Score de satisfaction client supérieur ou égal à 8 sur 10', 'Moins de 5 % de factures impayées'],
                note: 'Remplir un seau percé coûte plus cher que de le réparer. Pousser les ventes avec un churn élevé revient à acheter des clients qui partiront.',
                check: ['Calculer le churn sur 3 mois glissants', 'Consulter les retours de satisfaction récents']
            }),
            A('premium', 'Lancer l’offre premium (montée en gamme)', 10, 1, {
                w: 12, dur: 480, prio: 'high',
                note: 'Proposez à vos meilleurs clients une offre supérieure à 1,5 fois le prix, avec un résultat supplémentaire clair. Testez-la d’abord auprès de 10 clients : leurs réactions affineront l’offre.',
                check: ['Définir le contenu et le prix de l’offre premium', 'La présenter à 10 clients existants', 'Mesurer le taux d’adoption', 'Ajuster la proposition de valeur']
            }),
            A('retention', 'Programme de rétention : appels et onboarding', 10, 3, {
                w: 11, dur: 420, prio: 'critical',
                note: 'Appelez les 20 clients les plus à risque (usage en baisse), refondez les 30 premiers jours d’intégration, et posez trois questions : qu’est-ce qui vous a fait venir, ce qui manque, ce qui vous ferait partir.',
                check: ['Identifier les 20 clients à risque', 'Appeler chacun pendant 15 minutes', 'Refondre le parcours des 30 premiers jours', 'Mesurer le churn à J+60']
            }),
            O('mrr', 'MRR de 15 000 €', 11, 1, {
                w: 30, dur: 30, prio: 'critical',
                kpi: ['Revenu mensuel récurrent', '€', 15000],
                deliverable: 'Tableau de bord des revenus affichant un MRR supérieur ou égal à 15 000 € sur le dernier mois du projet.',
                note: 'Le MRR est le pouls de l’entreprise : il combine acquisition, rétention et montée en gamme. Calculez-le chaque début de mois.',
                check: ['Calculer le MRR du mois', 'Décomposer : nouveau, expansion, départs']
            }),
            O('clients', '60 clients actifs avec churn sous 3 %', 11, 3, {
                w: 22, dur: 30, prio: 'high',
                kpi: ['Clients actifs', 'clients', 60],
                deliverable: 'Base clients de 60 comptes actifs, taux de départ mensuel inférieur à 3 % sur les 3 derniers mois.',
                note: 'La base clients est l’actif réel. Soignez-la : un client heureux achète plus et vous recommande.',
                check: ['Compter les clients actifs chaque début de mois', 'Vérifier le churn des 3 derniers mois']
            })
        ],
        edges: [
            ['start', 'diag'],
            ['diag', 'canal'],
            ['canal', 'amplify', 'yes', 'Oui : amplifier'],
            ['canal', 'tests', 'no', 'Non : tester'],
            ['amplify', 'funnel'],
            ['tests', 'funnel'],
            ['funnel', 'prospect'],
            ['funnel', 'weekly'],
            ['prospect', 'client'],
            ['weekly', 'overload'],
            ['client', 'delegate'],
            ['overload', 'delegate'],
            ['delegate', 'process'],
            ['process', 'churn'],
            ['churn', 'premium', 'yes', 'Oui : monter en gamme'],
            ['churn', 'retention', 'no', 'Non : retenir'],
            ['premium', 'mrr'],
            ['premium', 'clients'],
            ['retention', 'mrr'],
            ['retention', 'clients']
        ]
    });

    /* ----------------------------------------------------------------------
       11. VALIDATION INTERNE (exécutée au chargement)
       ---------------------------------------------------------------------- */
    function hasCycle(tpl, edge, accepted) {
        // Utilise LP.Graph.wouldCreateCycle si disponible (même logique que le canvas),
        // sinon une recherche en profondeur équivalente.
        if (LP.Graph && typeof LP.Graph.wouldCreateCycle === 'function') {
            const pseudo = { graph: { nodes: tpl.nodes.map(function (n) { return { id: n.key, type: n.type }; }), edges: accepted } };
            return LP.Graph.wouldCreateCycle(pseudo, edge.from, edge.to);
        }
        if (edge.from === edge.to) return true;
        const seen = Object.create(null);
        const stack = [edge.to];
        while (stack.length) {
            const id = stack.pop();
            if (id === edge.from) return true;
            if (seen[id]) continue;
            seen[id] = true;
            accepted.forEach(function (e) { if (e.from === id) stack.push(e.to); });
        }
        return false;
    }

    function validateTemplate(tpl) {
        const problems = [];
        const say = function (msg) { problems.push('Modèle « ' + tpl.id + ' » : ' + msg); };
        const byKey = Object.create(null);
        const incoming = Object.create(null);
        const outgoing = Object.create(null);

        if (!tpl.title || !tpl.vision || !tpl.objective || !tpl.description) say('titre, vision, objectif ou description manquant.');
        if (LP.PILLARS && !LP.PILLARS.some(function (p) { return p.id === tpl.pillar; })) say('pilier inconnu « ' + tpl.pillar + ' ».');
        if (!(tpl.deadlineDays > 0)) say('deadlineDays invalide.');
        if (tpl.nodes.length < 14 || tpl.nodes.length > 22) say(tpl.nodes.length + ' nœuds (attendu : 14 à 22).');

        tpl.nodes.forEach(function (n) {
            if (byKey[n.key]) { say('clé de nœud en double « ' + n.key + ' ».'); return; }
            byKey[n.key] = n;
            incoming[n.key] = 0;
            outgoing[n.key] = 0;
        });

        // Types couverts
        ['trigger', 'action', 'gate', 'loop', 'blocker', 'outcome'].forEach(function (type) {
            if (!tpl.nodes.some(function (n) { return n.type === type; })) say('aucun nœud de type « ' + type + ' ».');
        });

        // Arêtes
        const accepted = [];
        const seenEdges = Object.create(null);
        tpl.edges.forEach(function (e) {
            const a = byKey[e.from];
            const b = byKey[e.to];
            if (!a || !b) { say('arête vers une clé inconnue (' + e.from + ' → ' + e.to + ').'); return; }
            if (VALID_PORTS[a.type].indexOf(e.fromPort) < 0) say('port « ' + e.fromPort + ' » invalide sur « ' + a.key + ' » (' + a.type + ').');
            if (b.type === 'trigger') say('le déclencheur « ' + b.key + ' » possède une entrée (' + e.from + ' → ' + e.to + ').');
            const sig = e.from + '|' + e.fromPort + '|' + e.to;
            if (seenEdges[sig]) { say('arête en double (' + e.from + ' → ' + e.to + ').'); return; }
            seenEdges[sig] = true;
            if (hasCycle(tpl, e, accepted)) { say('cycle créé par l’arête ' + e.from + ' → ' + e.to + '.'); return; }
            accepted.push({ from: e.from, fromPort: e.fromPort, to: e.to });
            incoming[e.to] += 1;
            outgoing[e.from] += 1;
        });

        // Orphelins, branches de décision, atteignabilité
        tpl.nodes.forEach(function (n) {
            if (n.type !== 'trigger' && !incoming[n.key]) say('nœud orphelin sans entrée « ' + n.key + ' ».');
            if (n.type !== 'outcome' && !outgoing[n.key]) say('nœud sans suite « ' + n.key + ' ».');
            if (n.type === 'gate') {
                const ports = accepted.filter(function (e) { return e.from === n.key; }).map(function (e) { return e.fromPort; });
                if (ports.indexOf('yes') < 0 || ports.indexOf('no') < 0) say('la décision « ' + n.key + ' » doit avoir une branche « yes » et une branche « no ».');
                if (!n.data.criteria.length) say('la décision « ' + n.key + ' » n’a aucun critère.');
            }
        });
        const roots = tpl.nodes.filter(function (n) { return n.type === 'trigger'; }).map(function (n) { return n.key; });
        const reach = Object.create(null);
        const stack = roots.slice();
        while (stack.length) {
            const k = stack.pop();
            if (reach[k]) continue;
            reach[k] = true;
            accepted.forEach(function (e) { if (e.from === k) stack.push(e.to); });
        }
        tpl.nodes.forEach(function (n) { if (!reach[n.key]) say('« ' + n.key + ' » n’est atteignable depuis aucun déclencheur.'); });

        // Contenu des nœuds
        const weightRange = { trigger: [3, 6], action: [6, 14], outcome: [15, 30] };
        let loops = 0, blockers = 0, kpis = 0;
        tpl.nodes.forEach(function (n) {
            if (!n.title) say('nœud « ' + n.key + ' » sans titre.');
            if (!n.note) say('nœud « ' + n.key + ' » sans note pédagogique.');
            if (n.checklist.length < 2 || n.checklist.length > 5) say('checklist de « ' + n.key + ' » : ' + n.checklist.length + ' éléments (attendu : 2 à 5).');
            if (!(n.weight >= 1 && n.weight <= 100)) say('poids invalide sur « ' + n.key + ' ».');
            const wr = weightRange[n.type];
            if (wr && (n.weight < wr[0] || n.weight > wr[1])) say('poids ' + n.weight + ' hors plage ' + wr[0] + '-' + wr[1] + ' sur « ' + n.key + ' ».');
            if (!(n.durationMin > 0)) say('durée manquante sur « ' + n.key + ' ».');
            if (n.type === 'loop') {
                if (n.data.cadence && n.data.cadence.kind && n.data.targetCount > 0) loops += 1;
                else say('boucle « ' + n.key + ' » sans cadence ou sans targetCount.');
            }
            if (n.type === 'blocker') {
                if (n.data.friction && n.data.mitigation && n.data.severity) blockers += 1;
                else say('blocage « ' + n.key + ' » incomplet (friction, mitigation, gravité).');
            }
            if (n.type === 'outcome') {
                if (n.data.kpiLabel && n.data.kpiUnit && n.data.kpiTarget > 0 && n.data.kpiCurrent === 0 && n.data.deliverable) kpis += 1;
                else say('résultat « ' + n.key + ' » sans KPI complet.');
            }
        });
        if (loops < 1) say('aucune boucle avec cadence et objectif.');
        if (blockers < 2) say('moins de deux blocages complets.');
        if (kpis < 2) say('moins de deux résultats avec KPI.');

        // Mise en page : aucun chevauchement (boîtes 252 × 140)
        for (let i = 0; i < tpl.nodes.length; i++) {
            for (let j = i + 1; j < tpl.nodes.length; j++) {
                const a = tpl.nodes[i];
                const b = tpl.nodes[j];
                const ax = a.c * COL_W, ay = a.r * ROW_H, bx = b.c * COL_W, by = b.r * ROW_H;
                if (ax < bx + NODE_W && bx < ax + NODE_W && ay < by + NODE_H && by < ay + NODE_H) {
                    say('« ' + a.key + ' » et « ' + b.key + ' » se chevauchent.');
                }
            }
        }
        // Sens de lecture : toute arête va vers une colonne strictement plus à droite
        accepted.forEach(function (e) {
            if (byKey[e.to].c <= byKey[e.from].c) say('l’arête ' + e.from + ' → ' + e.to + ' ne va pas de gauche à droite.');
        });
        return problems;
    }

    function validateAll() {
        const warnings = [];
        REGISTRY.forEach(function (tpl) {
            validateTemplate(tpl).forEach(function (w) { warnings.push(w); });
        });
        warnings.forEach(warn);
        return { ok: warnings.length === 0, warnings: warnings };
    }

    /* ----------------------------------------------------------------------
       12. API PUBLIQUE
       ---------------------------------------------------------------------- */
    function summaryOf(tpl) {
        return {
            id: tpl.id,
            title: tpl.title,
            subtitle: tpl.subtitle,
            icon: tpl.icon,
            color: tpl.color,
            description: tpl.description,
            nodeCount: tpl.nodes.length,
            tags: tpl.tags.slice()
        };
    }

    function list() {
        return REGISTRY.map(summaryOf);
    }

    function get(id) {
        const tpl = BY_ID[id];
        if (!tpl) return null;
        return Object.assign(summaryOf(tpl), {
            subtitle: tpl.subtitle,
            vision: tpl.vision,
            objective: tpl.objective,
            pillar: tpl.pillar,
            pillarLabel: tpl.pillarLabel,
            deadlineDays: tpl.deadlineDays,
            edgeCount: tpl.edges.length,
            types: tpl.nodes.reduce(function (acc, n) { acc[n.type] = (acc[n.type] || 0) + 1; return acc; }, {})
        });
    }

    function build(id, opts) {
        const tpl = BY_ID[id];
        if (!tpl) {
            warn('Modèle inconnu : « ' + id + ' ».');
            return null;
        }
        opts = opts || {};
        const ox = Number.isFinite(opts.offsetX) ? opts.offsetX : 0;
        const oy = Number.isFinite(opts.offsetY) ? opts.offsetY : 0;
        const ids = Object.create(null);
        const nodes = tpl.nodes.map(function (s) {
            const nodeId = uid('n');
            ids[s.key] = nodeId;
            return LP.makeNode(s.type, {
                id: nodeId,
                title: s.title,
                note: s.note,
                x: ox + s.c * COL_W,
                y: oy + Math.round(s.r * ROW_H),
                status: 'pending',
                weight: s.weight,
                durationMin: s.durationMin,
                priority: s.priority,
                dueDate: '',
                checklist: clone(s.checklist).map(function (c) { c.id = uid('c'); return c; }),
                data: (function () {
                    const d = clone(s.data);
                    if (s.type === 'gate') d.criteria = d.criteria.map(function (c) { return { id: uid('k'), text: c.text, met: false }; });
                    return d;
                })()
            });
        });
        const edges = tpl.edges.map(function (e) {
            const label = e.label || (e.fromPort === 'yes' ? 'Oui' : e.fromPort === 'no' ? 'Non' : '');
            return LP.makeEdge(ids[e.from], e.fromPort, ids[e.to], 'in', label);
        });
        return { meta: metaOf(tpl), graph: { nodes: nodes, edges: edges } };
    }

    function blank() {
        const pillar = LP.pillarMeta ? LP.pillarMeta('carriere') : { id: 'carriere', label: 'Carrière & Entreprise', color: '#38bdf8', icon: '🚀' };
        const node = LP.makeNode('trigger', {
            id: uid('n'),
            title: 'Lancement du projet',
            note: 'Point de départ du projet. Ajoutez ensuite des étapes, des décisions et des résultats mesurables en glissant un câble depuis la sortie de ce jalon.',
            x: 0,
            y: 0,
            status: 'pending',
            weight: 5,
            durationMin: 15,
            priority: 'normal',
            data: { kind: 'start', milestoneLabel: 'Coup d’envoi', targetDate: '' }
        });
        return {
            meta: {
                title: 'Nouveau projet',
                vision: '',
                objective: '',
                description: '',
                pillar: pillar.id,
                pillarLabel: pillar.label,
                color: pillar.color,
                icon: pillar.icon,
                deadlineDays: 90
            },
            graph: { nodes: [node], edges: [] }
        };
    }

    LP.Templates = {
        list: list,
        get: get,
        build: build,
        blank: blank,
        validate: validateAll
    };

    validateAll();
})();
