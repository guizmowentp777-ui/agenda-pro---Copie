/* ==========================================================================
   MY REALITY · PARCOURS COMPLET ILLUSTRÉ DE A À Z (36 CARTES)
   « Trouver sa Mission de Vie & Maîtriser sa Réalité »
   · Cartes 1 à 5 : Planches originales intactes (mission_cards/lecon_01..05.png)
   · Cartes 6 à 35 : Toute la data du programme découpée et illustrée dans le
     même format exact (papier ivoire #F6F3EE, titre carmin #B52222, gravures
     pointillistes N&B et schémas pédagogiques progressifs du plus simple au
     plus avancé pour un débutant complet)
   · Carte 36 : Ton Manifeste Personnel relié aux Notes et à l’Agenda
   ========================================================================== */
(function () {
    'use strict';

    const LAWS = [
        {
            num: 1,
            title: 'La Loi de l’Unité Divine',
            core: 'Tout est connecté dans l’univers. Chaque pensée, parole et action affecte le Tout.',
            mission: 'Ta mission ne t’isole jamais : servir sincèrement les autres, c’est t’élever toi-même.'
        },
        {
            num: 2,
            title: 'La Loi de la Vibration',
            core: 'Rien ne repose, tout vibre : atomes, pensées et émotions émettent une fréquence continue.',
            mission: 'Avant de forcer l’extérieur, accorde ton état intérieur sur la vie que tu veux bâtir.'
        },
        {
            num: 3,
            title: 'La Loi de la Correspondance',
            core: '« Ce qui est en bas est comme ce qui est en haut. » Ta vie reflète tes croyances dominantes.',
            mission: 'Ce qui résiste dehors montre avec précision ce qui demande à être clarifié dedans.'
        },
        {
            num: 4,
            title: 'La Loi de l’Attraction',
            core: 'Tu n’attires pas ce que tu réclames par manque, mais ce que tu incarnes par cohérence.',
            mission: 'Fixe ce que tu veux créer plutôt que de regarder toute la journée ce que tu veux fuir.'
        },
        {
            num: 5,
            title: 'La Loi de l’Action Inspirée',
            core: 'La vision sans action reste un rêve ; l’action posée depuis la clarté ancre l’invisible.',
            mission: 'Chaque prise de conscience doit devenir un pas concret planifié dans ton Agenda.'
        },
        {
            num: 6,
            title: 'La Loi de la Transmutation de l’Énergie',
            core: 'Aucune émotion n’est perdue : colère, frustration ou blessure sont une énergie brute.',
            mission: 'Redirige chaque tension vers le sport, l’étude, la création et ton œuvre.'
        },
        {
            num: 7,
            title: 'La Loi de Cause à Effet (Karma)',
            core: 'Rien n’est pur hasard : chaque habitude répétée est une graine qui produit son fruit.',
            mission: 'Sois souverain de tes graines quotidiennes : elles bâtissent exactement ton futur.'
        },
        {
            num: 8,
            title: 'La Loi de la Compensation',
            core: 'L’argent, la reconnaissance et les opportunités suivent la valeur réelle offerte.',
            mission: 'Demande-toi chaque matin : « Comment créer plus de valeur vraie autour de moi ? »'
        },
        {
            num: 9,
            title: 'La Loi de la Relativité',
            core: 'Rien n’est bon ou mauvais en soi : tout dépend de l’angle sous lequel tu le regardes.',
            mission: 'Face à l’obstacle, demande : « En quoi cette épreuve me prépare-t-elle à ma mission ? »'
        },
        {
            num: 10,
            title: 'La Loi de la Polarité',
            core: 'Tout possède son opposé : là où existe un problème existe déjà sa solution exacte.',
            mission: 'Repère ta plus grande peur : ton plus grand levier de croissance est à son opposé.'
        },
        {
            num: 11,
            title: 'La Loi du Rythme',
            core: 'Tout évolue par saisons et marées. L’hiver renforce les racines avant la floraison.',
            mission: 'Respecte tes phases plus calmes sans jamais abandonner ta constance.'
        },
        {
            num: 12,
            title: 'La Loi du Genre (Équilibre)',
            core: 'Toute création unit le principe réceptif (intuition) et le principe actif (discipline).',
            mission: 'Écoute ton intuition pour choisir le cap, puis utilise ton Agenda pour l’exécuter.'
        },
        {
            num: 13,
            title: 'La Loi de l’Abondance',
            core: 'La rareté est une illusion de la peur. La nature multiplie graines, idées et étoiles.',
            mission: 'Le succès des autres ne t’enlève rien : apprends d’eux et bâtis ta propre abondance.'
        },
        {
            num: 14,
            title: 'La Loi du Moindre Effort',
            core: 'La nature ne lutte pas avec anxiété : l’herbe pousse et la rivière suit son lit.',
            mission: 'Observe où tu travailles avec fluidité et joie naturelle : ta mission parle par là.'
        },
        {
            num: 15,
            title: 'La Loi de l’Évolution',
            core: 'Tout tend vers la croissance et l’expansion de conscience. Toute vie est apprentissage.',
            mission: 'Ne cherche pas la perfection figée : vise l’évolution sincère, un pas après l’autre.'
        }
    ];

    const ZONES = [
        { id: 'confort', num: '01', title: 'Zone de Confort', badge: 'À quitter', summary: 'Routines familières, petits plaisirs immédiats, faux contrôle et faible satisfaction profonde.', nextStep: 'Reconnaître que le confort prolongé endort ton potentiel.' },
        { id: 'peur', num: '02', title: 'Zone de Peur', badge: 'Le seuil', summary: 'Peur de l’inconnu, excuses de l’ego, doute et recherche d’approbation extérieure.', nextStep: 'Faire un premier pas malgré la peur : le progrès commence ici.' },
        { id: 'apprentissage', num: '03', title: 'Zone d’Apprentissage', badge: 'La forge', summary: 'Nouvelles compétences, défis relevés, apprentissage par l’erreur et confiance accrue.', nextStep: 'Transformer chaque défi en maîtrise par la pratique.' },
        { id: 'croissance', num: '04', title: 'Zone de Croissance', badge: 'Ta Mission', summary: 'But précis, épanouissement, pleine responsabilité de tes résultats et nouvelle identité incarnée.', nextStep: 'Ancrer cette zone par la répétition silencieuse quotidienne.' }
    ];

    const VALUE_KEYS = [
        { num: 1, offer: 'La force', target: 'aux hommes' },
        { num: 2, offer: 'La beauté', target: 'aux femmes' },
        { num: 3, offer: 'Un rêve', target: 'aux enfants' },
        { num: 4, offer: 'La tranquillité', target: 'aux parents' },
        { num: 5, offer: 'La sécurité', target: 'aux riches' },
        { num: 6, offer: 'L’espoir', target: 'aux démunis' },
        { num: 7, offer: 'La confiance', target: 'aux anxieux' },
        { num: 8, offer: 'L’amour', target: 'aux solitaires' },
        { num: 9, offer: 'La simplicité', target: 'aux pressés' },
        { num: 10, offer: 'Le gain de temps', target: 'aux occupés' },
        { num: 11, offer: 'Le statut', target: 'aux ambitieux' },
        { num: 12, offer: 'Le levier', target: 'aux entrepreneurs' },
        { num: 13, offer: 'Le rendement', target: 'aux investisseurs' },
        { num: 14, offer: 'La santé', target: 'aux aînés' },
        { num: 15, offer: 'La liberté', target: 'aux jeunes' },
        { num: 16, offer: 'L’avenir', target: 'pour leurs enfants' },
        { num: 17, offer: 'La croissance', target: 'aux entreprises' },
        { num: 18, offer: 'Le revenu', target: 'aux créateurs' },
        { num: 19, offer: 'La crédibilité', target: 'aux experts' },
        { num: 20, offer: 'L’expérience', target: 'aux voyageurs' },
        { num: 21, offer: 'L’exclusivité', target: 'aux acheteurs' },
        { num: 22, offer: 'La rareté', target: 'aux collectionneurs' },
        { num: 23, offer: 'Le résultat', target: 'aux sportifs' },
        { num: 24, offer: 'Le repos', target: 'aux fatigués' }
    ];

    const REMINDERS = [
        'Tu es l’Observateur : regarde passer la peur et les pensées comme des nuages sans t’y accrocher.',
        'L’énergie suit ton attention : là où tu poses ton attention, tu construis ta réalité.',
        'Le monde extérieur est un miroir : ajuste ton état intérieur et le reflet s’ajustera.',
        'Tout vient dès que tu cesses de quémander : la solidité attire, la dépendance repousse.',
        'Fais ta part avec exigence chaque jour, puis confie sereinement le reste à la Source.',
        'Pratique l’art d’observer sans absorber : ton respect de toi passe avant le besoin de plaire.',
        'Chaque peur est un portail : marche dans la direction opposée pour dissoudre la boucle.',
        'Le parfait n’existe pas, l’action si : le mouvement est une prière et la chance sa réponse.',
        'La répétition silencieuse bâtit en années ce que la motivation d’un soir ne fera jamais.',
        'Toutes les lois sont déjà en toi : tu es le créateur conscient et responsable de ta vie.'
    ];

    const DEFAULT_AFFIRMATIONS = [
        'Le succès est ma nouvelle normalité.',
        'Pour moi, il est naturel de créer une haute valeur et d’en récolter l’abondance.'
    ];

    const CHAPTERS = [
        { id: 'ch1', roman: 'I', label: 'Fondations', title: 'Chapitre I · Les Fondations de l’Esprit', startCard: 1, endCard: 5 },
        { id: 'ch2', roman: 'II', label: 'Conscience', title: 'Chapitre II · L’Observateur & La Conscience', startCard: 6, endCard: 11 },
        { id: 'ch3', roman: 'III', label: 'Énergie', title: 'Chapitre III · Fréquences, Ondes & Protection', startCard: 12, endCard: 17 },
        { id: 'ch4', roman: 'IV', label: '15 Lois', title: 'Chapitre IV · Le Temps & Les 15 Lois de l’Univers', startCard: 18, endCard: 25 },
        { id: 'ch5', roman: 'V', label: 'Saut Quantique', title: 'Chapitre V · Magnétisme & Saut Quantique', startCard: 26, endCard: 30 },
        { id: 'ch6', roman: 'VI', label: 'Mission & 2045', title: 'Chapitre VI · Mission de Vie, Valeur & Horizon 2045', startCard: 31, endCard: 36 }
    ];

    /* ======================================================================
       LES 36 CARTES PÉDAGOGIQUES PROGRESSIVES (DU PLUS SIMPLE AU PLUS AVANCÉ)
       ====================================================================== */
    const CARDS = [
        /* ---------------- CHAPITRE I : LES 5 IMAGES ORIGINALES KAKA INTACTES ---------------- */
        {
            num: 1,
            chapterId: 'ch1',
            kind: 'kaka-image',
            src: './mission_cards/lecon_01.png',
            navTitle: '1. Le pouvoir vient de l’intérieur'
        },
        {
            num: 2,
            chapterId: 'ch1',
            kind: 'kaka-image',
            src: './mission_cards/lecon_02.png',
            navTitle: '2. Le monde intérieur et extérieur'
        },
        {
            num: 3,
            chapterId: 'ch1',
            kind: 'kaka-image',
            src: './mission_cards/lecon_03.png',
            navTitle: 'Leçon 3 — Le pouvoir de la pensée'
        },
        {
            num: 4,
            chapterId: 'ch1',
            kind: 'kaka-image',
            src: './mission_cards/lecon_04.png',
            navTitle: 'Leçon 4 — Le “Je” véritable'
        },
        {
            num: 5,
            chapterId: 'ch1',
            kind: 'kaka-image',
            src: './mission_cards/lecon_05.png',
            navTitle: 'Leçon 5 — Le subconscient'
        },

        /* ---------------- CHAPITRE II : L'OBSERVATEUR & LA CONSCIENCE ---------------- */
        {
            num: 6,
            chapterId: 'ch2',
            kind: 'plate',
            navTitle: 'Leçon 6 — L’Observateur intérieur',
            titleLines: ['Leçon 6 —', 'L’Observateur :', 'tu n’es pas tes pensées'],
            stanzas: [
                'En toi cohabitent deux présences bien distinctes.\nLe mental (l’ego) commente, compare, anticipe le pire et panique.\nL’Observateur (ton âme) reste silencieux, stable et lucide.',
                'On souffre uniquement lorsqu’on confond l’orage avec le ciel.\nDès que tu regardes passer une pensée sans t’y accrocher,\nl’anxiété perd 80 % de son emprise.'
            ],
            engraving: 'c06',
            schemaType: 'icons-box',
            practiceBox: {
                title: 'EXERCICE DES 30 SECONDES',
                bullets: [
                    'Ferme les yeux face à un grand ciel intérieur.',
                    'Laisse chaque pensée glisser comme un nuage.',
                    'Ne chasse aucun nuage, ne monte sur aucun.',
                    'Dis : « Je suis le ciel immobile qui observe. »'
                ]
            },
            steps: [
                { icon: 'brain', title: 'PENSÉE AUTOMATIQUE', text: 'Un doute ou une peur traverse l’esprit comme un nuage.' },
                { icon: 'eye', title: 'RECUL DU TÉMOIN', text: 'Tu observes la pensée au lieu de croire qu’elle est toi.' },
                { icon: 'meditate', title: 'CALME INTÉRIEUR', text: 'L’ego perd le volant, le système nerveux s’apaise.' },
                { icon: 'target', title: 'DÉCISION LIBRE', text: 'Tu agis depuis la clarté plutôt que depuis la peur.' }
            ]
        },
        {
            num: 7,
            chapterId: 'ch2',
            kind: 'plate',
            navTitle: 'Leçon 7 — La métacognition',
            titleLines: ['Leçon 7 —', 'La métacognition : le cerveau', 'qui s’observe lui-même'],
            stanzas: [
                'Selon les neurosciences, la plus haute intelligence humaine\nn’est pas le QI, mais la métacognition :\nla capacité d’observer sa propre pensée à l’instant où elle surgit.',
                'La majorité des gens vivent en pilote automatique :\npensée, émotion, réaction impulsive — en boucle pendant des années.',
                'Mais dès que tu fais une pause d’une seconde pour t’observer,\nton cortex préfrontal antérieur s’allume et brise l’automatisme.'
            ],
            engraving: 'c07',
            schemaType: 'brackets',
            steps: [
                { label: 'STIMULUS', desc: 'Une contrariété ou une vieille peur apparaît' },
                { label: 'PAUSE 1 SEC.', desc: 'Activation du cortex préfrontal antérieur' },
                { label: 'LUCIDITÉ', desc: '« Je remarque cette pensée de doute en moi »' },
                { label: 'MAÎTRISE', desc: 'Interruption de la boucle et nouveau choix' }
            ]
        },
        {
            num: 8,
            chapterId: 'ch2',
            kind: 'plate',
            navTitle: 'Leçon 8 — Le cerveau-antenne',
            titleLines: ['Leçon 8 —', 'Le cerveau : antenne', 'plutôt que fabricant'],
            stanzas: [
                'On croit souvent que le cerveau fabrique la conscience\ncomme un organe fabrique une substance chimique.\nPourtant, aucune équation n’explique comment des signaux électriques\nproduiraient la sensation intime d’aimer, de comprendre et de dire « Je ».',
                'Inverse la perspective : une radio ne fabrique pas la musique.\nElle capte une onde déjà présente dans l’espace et la traduit en son.',
                'De même, ton cerveau agit comme le récepteur et l’antenne\nd’une Conscience plus vaste qui s’expérimente à travers toi.'
            ],
            engraving: 'c08',
            schemaType: 'brackets',
            steps: [
                { label: 'CONSCIENCE', desc: 'L’onde première déjà présente partout' },
                { label: 'ANTENNE', desc: 'Ton cerveau capte et filtre le signal' },
                { label: 'RÉGLAGE', desc: 'Tes pensées accordent la fréquence reçue' },
                { label: 'MUSIQUE', desc: 'La qualité concrète de ta vie quotidienne' }
            ]
        },
        {
            num: 9,
            chapterId: 'ch2',
            kind: 'plate',
            navTitle: 'Leçon 9 — Anesthésie & microtubules',
            titleLines: ['Leçon 9 —', 'L’énigme de l’anesthésie', 'et la conscience quantique'],
            stanzas: [
                'Sous anesthésie générale, ta conscience s’éteint en quelques secondes :\naucun rêve, aucun temps ressenti — puis elle réapparaît intacte.\nPourtant, pendant l’opération, les neurones restent électriquement actifs.',
                'Les travaux du chercheur Stuart Hameroff suggèrent que la conscience\nrepose sur des états quantiques au cœur des microtubules des neurones,\nque l’anesthésie interrompt temporairement sans détruire le cerveau.',
                'Si la conscience dépend d’un état quantique subtil,\nelle dépasse la simple mécanique de la matière brute.'
            ],
            engraving: 'c09',
            schemaType: 'brackets',
            steps: [
                { label: 'NEURONES', desc: 'L’activité électrique classique continue' },
                { label: 'MICROTUBULES', desc: 'Supports d’une cohérence quantique subtile' },
                { label: 'ANESTHÉSIE', desc: 'Mise en veille réversible de l’expérience' },
                { label: 'OUVERTURE', desc: 'La conscience n’est pas réductible à la chair' }
            ]
        },
        {
            num: 10,
            chapterId: 'ch2',
            kind: 'plate',
            navTitle: 'Leçon 10 — Le Champ Quantique',
            titleLines: ['Leçon 10 —', 'Le Champ Quantique', 'et l’Origine consciente'],
            stanzas: [
                'À l’échelle de l’infiniment grand, les milliards de galaxies\nsont reliées par des filaments qui dessinent exactement\nl’architecture d’un gigantesque réseau neuronal vivant.',
                'À l’échelle de l’infiniment petit, la matière solide se révèle faite\nd’ondes, d’énergie et de particules intriquées au-delà de la distance.',
                'Ce tissu vivant unique est ce que les traditions nomment\nla Source, l’Origine ou le Divin — et tu en es un point conscient.'
            ],
            engraving: 'c10',
            schemaType: 'manifesto',
            manifestoLines: [
                'Tu n’es pas un accident',
                'isolé dans un univers froid.',
                'Les mêmes lois relient',
                'l’atome, ton esprit et les étoiles.',
                'Ta mission de vie est la manière',
                'unique dont cette intelligence',
                'choisit de créer et de servir',
                'à travers ton existence.'
            ]
        },
        {
            num: 11,
            chapterId: 'ch2',
            kind: 'plate',
            navTitle: 'Leçon 11 — Le pilote et l’avatar',
            titleLines: ['Leçon 11 —', 'Le corps-véhicule, l’avatar', 'et ton don naturel'],
            stanzas: [
                'Nous sommes des consciences venues vivre une expérience humaine.\nL’image que tu vois chaque matin dans le miroir est ton avatar :\nton véhicule terrestre. Toi, tu es le pilote derrière les yeux.',
                'On se sent perdu uniquement lorsqu’on s’identifie à ses blessures\net qu’on coupe la liaison entre l’avatar et le pilote intérieur.',
                'Chaque émotion vécue sur Terre fait grandir ta conscience —\net ton don naturel le plus fluide indique déjà ta mission.'
            ],
            engraving: 'c11',
            schemaType: 'brackets',
            steps: [
                { label: 'LE PILOTE', desc: 'Ta conscience profonde qui observe et choisit' },
                { label: 'L’AVATAR', desc: 'Ton corps-véhicule pour agir dans la matière' },
                { label: 'ÉPREUVES', desc: 'Les expériences qui éveillent ta maîtrise' },
                { label: 'AISANCE', desc: 'Ce que tu fais naturellement révèle ta voie' }
            ]
        },

        /* ---------------- CHAPITRE III : ÉNERGIE, FRÉQUENCES & PROTECTION ---------------- */
        {
            num: 12,
            chapterId: 'ch3',
            kind: 'plate',
            navTitle: 'Leçon 12 — Énergie & vibration',
            titleLines: ['Leçon 12 —', 'Énergie, fréquence', 'et champ électromagnétique'],
            stanzas: [
                'Un atome est composé à 99,99 % de vide et de champs en mouvement :\nrien n’est figé, tout oscille. Ton cerveau émet un signal électrique,\nton cœur génère un puissant champ magnétique mesurable.',
                'Ensemble, ils forment ton taux vibratoire (Énergie + Fréquence).\nLa peur, la colère et le manque contractent ton signal ;\nle calme, la gratitude et la clarté l’élargissent puissamment.',
                'Relié au champ naturel de la Terre (résonance de Schumann),\nton corps s’accorde comme un instrument à chaque saut de clarté.'
            ],
            engraving: 'c12',
            schemaType: 'brackets',
            steps: [
                { label: 'PENSÉE', desc: 'Signal électrique émis par ton esprit' },
                { label: 'ÉMOTION', desc: 'Champ magnétique rayonné par le cœur' },
                { label: 'FRÉQUENCE', desc: 'Contraction (peur) ou expansion (paix)' },
                { label: 'RÉSONANCE', desc: 'Les personnes et réalités que tu attires' }
            ]
        },
        {
            num: 13,
            chapterId: 'ch3',
            kind: 'plate',
            navTitle: 'Leçon 13 — L’Échelle de Conscience',
            titleLines: ['Leçon 13 —', 'L’Échelle des Vibrations :', 'franchir le seuil du Courage'],
            stanzas: [
                '« La vie ne te donne pas ce que tu réclames : elle te donne ce que tu es. »\nSupplier dans la peur ou le doute maintient sur la fréquence du manque.',
                'Sur l’Échelle de Conscience, le point de bascule se situe à 200 (le Courage).\nSous 200 (honte, peur, colère, orgueil), ton énergie s’épuise.\nDès 200 (courage, confiance, amour, paix), tu entres dans la création.'
            ],
            engraving: 'c13',
            schemaType: 'exercise',
            exercise: {
                title: 'Le carnet de fréquence (7 jours)',
                steps: [
                    'Chaque soir pendant 7 jours, note en une minute ton émotion dominante de la journée (de 1 à 10).',
                    'Repère sans te juger les moments où tu es descendu dans la peur, l’irritation ou la plainte.',
                    'Respire profondément et choisis consciemment la solution plutôt que le problème.',
                    'Adopte la posture : « J’avance avec calme et je mets tout en place pour réussir. »'
                ],
                footer: 'Observer tes émotions quotidiennes te sort du brouillard et réaccorde ta fréquence.'
            }
        },
        {
            num: 14,
            chapterId: 'ch3',
            kind: 'plate',
            navTitle: 'Leçon 14 — Les 5 ondes cérébrales',
            titleLines: ['Leçon 14 —', 'Les 5 ondes cérébrales :', 'sortir du piège du stress'],
            stanzas: [
                'Avant de vouloir transformer sa vie, il faut comprendre comment\nle cerveau oscille : il fonctionne sur cinq grandes bandes de fréquences.',
                'L’erreur de presque tout le monde est de passer ses journées en Bêta élevé\n(stress, urgence, anxiété) tout en espérant créer une vie paisible et inspirée.\nC’est en Alpha et en Thêta que le subconscient s’ouvre et que la vision s’ancre.'
            ],
            engraving: 'c14',
            schemaType: 'waves-5',
            waves: [
                { name: 'GAMMA', hz: '> 30 Hz', desc: 'Haute lucidité, inspiration pure et unité d’esprit' },
                { name: 'BÊTA', hz: '13–30 Hz', desc: 'Mental agité, stress, peur du manque (piège quotidien)', warn: true },
                { name: 'ALPHA', hz: '8–13 Hz', desc: 'Calme lucide, hyper-focus, confiance et création' },
                { name: 'THÊTA', hz: '4–8 Hz', desc: 'Visualisation profonde, intuition, porte du subconscient' },
                { name: 'DELTA', hz: '0,5–4 Hz', desc: 'Sommeil profond et régénération cellulaire du corps' }
            ]
        },
        {
            num: 15,
            chapterId: 'ch3',
            kind: 'plate',
            navTitle: 'Leçon 15 — L’énergie suit l’attention',
            titleLines: ['Leçon 15 —', 'L’énergie suit ton attention'],
            stanzas: [
                'Voici l’une des lois les plus directes de la maîtrise intérieure :\nlà où tu poses ton attention, tu envoies ton énergie ;\net là où va ton énergie chaque jour, ta réalité prend forme.',
                'Penser toute la journée à ce qui manque nourrit le manque.\nRuminer ce qui fait peur renforce la peur.',
                'Ton attention est ta monnaie la plus précieuse :\ninvestis-la uniquement dans ce que tu choisis de bâtir.'
            ],
            engraving: 'c15',
            schemaType: 'exercise',
            exercise: {
                title: 'La bascule d’attention sur 24 heures',
                steps: [
                    'Choisis UNE seule chose claire que tu veux construire ou incarner cette semaine.',
                    'Pendant 24 heures, repère chaque instant où ton esprit repart vers le problème ou la plainte.',
                    'Coupe la rumination sans t’énerver et ramène ton attention sur l’action utile suivante.',
                    'En fin de journée, observe le gain immédiat de calme, d’idées et d’efficacité.'
                ],
                footer: 'Ce que tu cesses de nourrir par l’attention finit toujours par s’éteindre.'
            }
        },
        {
            num: 16,
            chapterId: 'ch3',
            kind: 'plate',
            navTitle: 'Leçon 16 — Observer sans absorber',
            titleLines: ['Leçon 16 —', 'Observer sans absorber :', 'protéger son énergie'],
            stanzas: [
                'Être sensible et bienveillant ne signifie jamais tout éponger.\nCertaines personnes — souvent sans méchanceté — consomment ton temps,\nton écoute et ta paix pour se rassurer sans jamais vouloir évoluer.',
                'Si tu vides ta force pour ceux qui refusent d’avancer, tu n’en auras plus\npour ta mission ni pour ceux qui sont prêts à grandir.',
                'Grave cette règle d’or : ton respect pour toi-même\ndoit toujours être plus grand que ton besoin d’être aimé.'
            ],
            engraving: 'c16',
            schemaType: 'exercise',
            exercise: {
                title: 'Les 4 réflexes de protection quotidienne',
                steps: [
                    'Face à la plainte ou la colère d’autrui, garde la moitié de ton attention sur ta respiration lente.',
                    'Pose des limites calmes et dis « non » sans te justifier pendant des heures.',
                    'Ferme les boucles ouvertes : tranche les décisions repoussées dans ton Agenda.',
                    'Crée un rituel de coupure le soir (marche, sport, douche, 5 min de silence).'
                ],
                footer: 'Une relation saine honore et amplifie ta paix — elle ne la détruit jamais.'
            }
        },
        {
            num: 17,
            chapterId: 'ch3',
            kind: 'plate',
            navTitle: 'Leçon 17 — Corps, silence & espace',
            titleLines: ['Leçon 17 —', 'Purifier son corps, son silence', 'et son espace de vie'],
            stanzas: [
                'Ta clarté mentale dépend directement de ce que tu fais entrer en toi :\nce que tu manges, l’eau que tu bois, ton sommeil,\net surtout le bruit informationnel que tu laisses entrer par tes écrans.',
                'S’éloigner des flux anxiogènes et des polémiques n’est pas de l’indifférence :\nc’est l’hygiène indispensable pour entendre ton intuition.',
                'De même, une pièce encombrée alourdit silencieusement l’esprit :\nranger et aérer ton espace libère aussitôt ton énergie.'
            ],
            engraving: 'c17',
            schemaType: 'icons-box',
            practiceBox: {
                title: 'ACTION IMMÉDIATE',
                bullets: [
                    'Aucun écran anxiogène au réveil ni au coucher.',
                    'Range et libère un espace clé de ta chambre ou bureau.',
                    'Aère 10 minutes et bois un grand verre d’eau pure.',
                    'Remplace 30 min de bruit par la création de ton projet.'
                ]
            },
            steps: [
                { icon: 'heart', title: 'VITALITÉ DU CORPS', text: 'Sommeil, eau, nutrition simple et mouvement régulier.' },
                { icon: 'shield', title: 'DIÈTE MÉDIATIQUE', text: 'Couper les drames inutiles qui fragmentent l’attention.' },
                { icon: 'home', title: 'ORDRE EXTÉRIEUR', text: 'Un lieu clair et aéré laisse circuler l’inspiration.' },
                { icon: 'sun', title: 'HAUTE FRÉQUENCE', text: 'Un esprit disponible pour bâtir sa mission.' }
            ]
        },

        /* ---------------- CHAPITRE IV : LE TEMPS & LES 15 LOIS DE L'UNIVERS ---------------- */
        {
            num: 18,
            chapterId: 'ch4',
            kind: 'plate',
            navTitle: 'Leçon 18 — Le temps & l’Architecte',
            titleLines: ['Leçon 18 —', 'L’illusion du temps', 'et la posture de l’Architecte'],
            stanzas: [
                'La lumière met du temps à atteindre tes yeux et ton cerveau la traite :\ntu perçois toujours le monde avec quelques millisecondes de retard.\nPourtant, beaucoup vivent prisonniers de la culpabilité du passé\nou de la peur de manquer de temps face à l’avenir.',
                'Cesse de subir le temps comme un couloir étroit.\nRevisite ton passé uniquement pour en récupérer la sagesse,\net utilise ta présence aujourd’hui pour choisir l’avenir auquel tu te relies.',
                'Tu ne regardes plus le film se dérouler : tu deviens l’Architecte.'
            ],
            engraving: 'c18',
            schemaType: 'brackets',
            steps: [
                { label: 'PASSÉ', desc: 'Extraire la leçon et lâcher la culpabilité' },
                { label: 'PRÉSENCE', desc: 'Calme, précision et intention maintenant' },
                { label: 'DIRECTION', desc: 'Se brancher sur l’avenir choisi sans peur' },
                { label: 'ARCHITECTE', desc: 'Écrire son scénario de l’intérieur' }
            ]
        },
        {
            num: 19,
            chapterId: 'ch4',
            kind: 'plate',
            navTitle: 'Leçon 19 — Dissoudre le voile',
            titleLines: ['Leçon 19 —', 'Dissoudre le voile', 'de la peur et de l’oubli'],
            stanzas: [
                'Tout système qui cherche à diriger les foules s’appuie sur trois leviers :\nla distraction permanente, la peur du manque et l’oubli de soi.',
                'Dès qu’un être humain découvre sa souveraineté intérieure,\nobserve ses pensées et agit sans chercher de validation constante,\naucune manipulation extérieure n’a plus la même prise sur lui.',
                'Des états profonds entre veille et sommeil jusqu’à l’action lucide,\ntu n’as besoin de convaincre personne : pratique et incarne.'
            ],
            engraving: 'c19',
            schemaType: 'manifesto',
            manifestoLines: [
                'La liberté véritable ne naît pas',
                'du bruit ni de la lutte stérile.',
                'Elle naît à la seconde exacte',
                'où tu cesses de vivre par peur',
                'pour gouverner ton attention.',
                'Ne cherche à prouver quoi que ce soit :',
                'construis en silence,',
                'et tes œuvres parleront.'
            ]
        },
        {
            num: 20,
            chapterId: 'ch4',
            kind: 'plate',
            navTitle: 'Leçon 20 — Les 15 Lois de l’Univers',
            titleLines: ['Leçon 20 —', 'Les 15 Lois de l’Univers :', 'connaître les règles du jeu'],
            stanzas: [
                'Un jeu paraît injuste et épuisant tant qu’on en ignore les règles.\nDès qu’on comprend ses lois, chaque geste devient précis et serein.',
                'L’univers ne fonctionne ni par hasard ni par caprice :\nil obéit à quinze grands principes d’équilibre, de cause à effet,\nde vibration et d’évolution, aussi constants que la gravité.',
                'Les cinq cartes suivantes t’enseignent ces 15 lois trois par trois,\navec leur application directe sur ta mission de vie.'
            ],
            engraving: 'c20',
            schemaType: 'brackets',
            steps: [
                { label: 'LOIS 1 À 4', desc: 'Unité, Vibration, Correspondance, Attraction' },
                { label: 'LOIS 5 À 8', desc: 'Action, Transmutation, Karma, Compensation' },
                { label: 'LOIS 9 À 12', desc: 'Relativité, Polarité, Rythme, Équilibre' },
                { label: 'LOIS 13 À 15', desc: 'Abondance, Moindre Effort, Évolution' }
            ]
        },
        {
            num: 21,
            chapterId: 'ch4',
            kind: 'plate',
            navTitle: 'Leçon 21 — Lois 1 à 3',
            titleLines: ['Leçon 21 —', 'Lois 1 à 3 : Unité, Vibration', 'et Correspondance'],
            stanzas: [
                'Les trois premières lois posent la fondation invisible de toute réalité :\nrien n’est séparé, tout émet une fréquence, et le monde extérieur\nfinit toujours par refléter l’ordre ou le désordre intérieur.'
            ],
            engraving: 'c21',
            schemaType: 'laws-triad',
            laws: [LAWS[0], LAWS[1], LAWS[2]]
        },
        {
            num: 22,
            chapterId: 'ch4',
            kind: 'plate',
            navTitle: 'Leçon 22 — Lois 4 à 6',
            titleLines: ['Leçon 22 —', 'Lois 4 à 6 : Attraction,', 'Action Inspirée et Transmutation'],
            stanzas: [
                'La pensée seule ne suffit pas : ces trois lois montrent comment\nrelier ton état d’être à des actes concrets et comment convertir\nmême tes frustrations ou épreuves en puissance créatrice.'
            ],
            engraving: 'c22',
            schemaType: 'laws-triad',
            laws: [LAWS[3], LAWS[4], LAWS[5]]
        },
        {
            num: 23,
            chapterId: 'ch4',
            kind: 'plate',
            navTitle: 'Leçon 23 — Lois 7 à 9',
            titleLines: ['Leçon 23 —', 'Lois 7 à 9 : Cause à Effet,', 'Compensation et Relativité'],
            stanzas: [
                'Ces trois lois gouvernent la récolte, l’abondance matérielle\net ta force face aux difficultés : on récolte ce que l’on sème,\non reçoit selon la valeur offerte, et tout obstacle change selon le regard.'
            ],
            engraving: 'c23',
            schemaType: 'laws-triad',
            laws: [LAWS[6], LAWS[7], LAWS[8]]
        },
        {
            num: 24,
            chapterId: 'ch4',
            kind: 'plate',
            navTitle: 'Leçon 24 — Lois 10 à 12',
            titleLines: ['Leçon 24 —', 'Lois 10 à 12 : Polarité,', 'Rythme et Équilibre'],
            stanzas: [
                'Ces trois lois t’apprennent à naviguer sans te briser :\nchaque peur contient son pôle de courage, chaque hiver prépare\nun printemps, et l’intuition doit s’unir à la discipline.'
            ],
            engraving: 'c24',
            schemaType: 'laws-triad',
            laws: [LAWS[9], LAWS[10], LAWS[11]]
        },
        {
            num: 25,
            chapterId: 'ch4',
            kind: 'plate',
            navTitle: 'Leçon 25 — Lois 13 à 15',
            titleLines: ['Leçon 25 —', 'Lois 13 à 15 : Abondance,', 'Moindre Effort et Évolution'],
            stanzas: [
                'Les trois dernières lois couronnent le codex : sortir de la mentalité\nde pénurie, remplacer la lutte anxieuse par l’effort aligné,\net accueillir chaque étape de vie comme une croissance de conscience.'
            ],
            engraving: 'c25',
            schemaType: 'laws-triad',
            laws: [LAWS[12], LAWS[13], LAWS[14]]
        },

        /* ---------------- CHAPITRE V : MAGNÉTISME & SAUT QUANTIQUE ---------------- */
        {
            num: 26,
            chapterId: 'ch5',
            kind: 'plate',
            navTitle: 'Leçon 26 — Les 3 Cohérences',
            titleLines: ['Leçon 26 —', 'Les 3 Cohérences :', 'Corps, Mental et Esprit'],
            stanzas: [
                'Pour que ta réalité s’aligne sans friction, trois plans doivent s’accorder :\n1. Le Corps : vitalité, sommeil, nutrition et libération des tensions.\n2. Le Mental : une perspective constructive que la vie puisse refléter.',
                '3. L’Esprit (ton Toi Supérieur) : cette intelligence calme en toi\nqui voit plus loin que l’instant et t’oriente vers ta mission.',
                'Lorsque Corps, Mental et Esprit marchent dans la même direction,\nton champ global (appelé Merkaba) rayonne une cohérence puissante.'
            ],
            engraving: 'c26',
            schemaType: 'brackets',
            steps: [
                { label: '1. CORPS', desc: 'Santé, énergie pure et système nerveux apaisé' },
                { label: '2. MENTAL', desc: 'Pensées orientées vers la solution et le cap' },
                { label: '3. ESPRIT', desc: 'Écoute intuitive de ta plus haute trajectoire' },
                { label: 'COHÉRENCE', desc: 'Pensées, paroles et actes ne font plus qu’un' }
            ]
        },
        {
            num: 27,
            chapterId: 'ch5',
            kind: 'plate',
            navTitle: 'Leçon 27 — Le vrai magnétisme',
            titleLines: ['Leçon 27 —', 'Le vrai magnétisme :', 'cesser de quémander'],
            stanzas: [
                'Tout vient à toi dès l’instant où tu cesses de quémander.\nCourir désespérément après les gens, la validation ou un résultat\ntrahit le manque — et rien ne repousse davantage que la dépendance.',
                'Le magnétisme naît de la solidité calme de celui qui fait sa part\navec excellence, sans obsession ni micro-contrôle anxieux.',
                '« Je fais ma part avec exigence aujourd’hui, et je lâche l’anxiété du reste. »'
            ],
            engraving: 'c27',
            schemaType: 'exercise',
            exercise: {
                title: 'Le réalignement immédiat en 3 questions',
                steps: [
                    'Demande-toi : « Est-ce que ce choix vient de la peur de manquer ou de la clarté ? »',
                    'Demande-toi : « Comment agirais-je aujourd’hui si ma réussite finale était déjà certaine ? »',
                    'Identifie quelle obsession ou validation extérieure tu décides de lâcher maintenant.',
                    'Pose immédiatement la prochaine action simple, propre et digne devant toi.'
                ],
                footer: 'Moins tu poursuis par angoisse, plus ta valeur et ta paix s’élèvent.'
            }
        },
        {
            num: 28,
            chapterId: 'ch5',
            kind: 'plate',
            navTitle: 'Leçon 28 — Le Saut Quantique',
            titleLines: ['Leçon 28 —', 'Le Saut Quantique :', 'la méthode des deux feuilles'],
            stanzas: [
                'Faire un saut quantique n’a rien de magique ni de flou :\nc’est cesser d’alimenter ton ancienne identité pour incarner dès maintenant\nles choix, les habitudes et la posture de ta nouvelle version.',
                'Tant que tu gardes les réflexes de l’ancien toi, tu recrées le même passé.\nLa méthode des deux feuilles rend cette bascule claire et concrète.'
            ],
            engraving: 'c28',
            schemaType: 'exercise',
            exercise: {
                title: 'Écrire tes deux feuilles de bascule',
                steps: [
                    'Feuille 1 (Ancien Moi) : liste sans filtre les peurs, excuses et habitudes que tu décides d’arrêter.',
                    'Feuille 2 (Nouveau Moi) : décris comment ta nouvelle version pense, parle, mange, travaille et s’entoure.',
                    'Relis la Feuille 2 chaque matin pour que ton cerveau l’accepte comme nouvelle référence.',
                    'À chaque décision de la journée, tranche comme le ferait cette nouvelle version.'
                ],
                footer: 'La réalité extérieure finit toujours par s’ajuster à l’identité que tu incarnes.'
            }
        },
        {
            num: 29,
            chapterId: 'ch5',
            kind: 'plate',
            navTitle: 'Leçon 29 — Le portail du courage',
            titleLines: ['Leçon 29 —', 'Le portail du lâcher-prise :', 'marcher à l’opposé de la peur'],
            stanzas: [
                'Lorsque tu intègres les habitudes de ta nouvelle identité,\nun seuil se présente — un véritable rite de passage :\nlâcher l’attachement de l’ego à ton ancienne histoire.',
                'L’ego préfère un malheur familier à une liberté inconnue.\nIl y aura parfois de légers va-et-vient : stabilise vite ton nouveau cap.',
                'Retiens cette clé : chaque peur précise est un portail\nvers la vie où cette peur n’a plus aucun pouvoir sur toi.'
            ],
            engraving: 'c29',
            schemaType: 'brackets',
            steps: [
                { label: 'LA PEUR', desc: 'L’ego signale la frontière de ton ancien monde' },
                { label: 'LE PORTAIL', desc: 'Choisir délibérément l’action opposée à la fuite' },
                { label: 'LÂCHER-PRISE', desc: 'Abandonner l’ancien rôle et ses excuses' },
                { label: 'ANCRAGE', desc: 'Stabiliser par des décisions cohérentes' }
            ]
        },
        {
            num: 30,
            chapterId: 'ch5',
            kind: 'plate',
            navTitle: 'Leçon 30 — Les 3 étapes sacrées',
            titleLines: ['Leçon 30 —', 'Les 3 étapes du passage :', 'Rupture, Solitude, Grand Bain'],
            stanzas: [
                'Toute transformation profonde traverse trois passages obligés.\nLes connaître d’avance t’évite de croire que ta vie se défait,\nalors qu’elle se reconstruit à un niveau supérieur.',
                '1. La Rupture : s’éloigner des habitudes et liens qui te maintenaient petit.\n2. La Solitude : le silence face à soi-même où se forge un caractère d’acier.\n3. Le Grand Bain : entrer enfin dans un monde à la hauteur de ta mission.'
            ],
            engraving: 'c30',
            schemaType: 'brackets',
            steps: [
                { label: '1. RUPTURE', desc: 'Tri naturel des habitudes et relations passées' },
                { label: '2. SOLITUDE', desc: 'Face-à-face silencieux qui bâtit ta solidité' },
                { label: '3. GRAND BAIN', desc: 'Sortie du faux confort vers ta vraie stature' },
                { label: 'CONFIANCE', desc: 'Tout ce qui tombe libère la place pour l’œuvre' }
            ]
        },

        /* ---------------- CHAPITRE VI : MISSION DE VIE, VALEUR & HORIZON 2045 ---------------- */
        {
            num: 31,
            chapterId: 'ch6',
            kind: 'plate',
            navTitle: 'Leçon 31 — Les 4 Zones',
            titleLines: ['Leçon 31 —', 'Les 4 Zones : du confort', 'jusqu’à ta Mission de Vie'],
            stanzas: [
                'Ta mission de vie ne se trouve jamais dans le confort immobile.\nPour atteindre ton plein potentiel spirituel et professionnel,\ntu traverses quatre cercles précis, du repli jusqu’à l’accomplissement.'
            ],
            engraving: 'c31',
            schemaType: 'zones-4',
            zones: ZONES
        },
        {
            num: 32,
            chapterId: 'ch6',
            kind: 'plate',
            navTitle: 'Leçon 32 — Les 24 clés de valeur',
            titleLines: ['Leçon 32 —', 'Incarner sa Mission : les 24 clés', 'de la valeur humaine'],
            stanzas: [
                'La vraie spiritualité s’incarne dans le réel : une mission de vie consiste\nà améliorer concrètement l’existence des autres — l’argent en est la suite.',
                'Voici les 24 besoins humains universels sur lesquels bâtir ton projet :'
            ],
            engraving: 'c32',
            schemaType: 'keys-24',
            valueKeys: VALUE_KEYS
        },
        {
            num: 33,
            chapterId: 'ch6',
            kind: 'plate',
            navTitle: 'Leçon 33 — La répétition silencieuse',
            titleLines: ['Leçon 33 —', 'La répétition silencieuse :', 'le mouvement est une prière'],
            stanzas: [
                'Le parfait n’existe pas, l’action si. Le mouvement est une prière.\nLa plupart échouent parce qu’ils attendent une étincelle magique,\nalors que la motivation ne dure que quelques heures.',
                'Le vrai secret est la répétition silencieuse : faire chaque jour\nce qui doit être fait, même sans envie, jusqu’à créer une nouvelle norme.\nTon avenir dépend d’une seule chose : ce que tu es prêt à répéter chaque jour.'
            ],
            engraving: 'c33',
            schemaType: 'icons-box',
            practiceBox: {
                title: 'CHANGER SES QUESTIONS',
                bullets: [
                    '« Que puis-je apprendre de leur réussite ? »',
                    '« Qu’est-ce que cette épreuve m’enseigne ? »',
                    '« Quelle valeur vraie vais-je livrer aujourd’hui ? »',
                    'Bloque ton créneau quotidien dans l’Agenda.'
                ]
            },
            steps: [
                { icon: 'flame', title: 'ALCHIMIE ÉMOTIONNELLE', text: 'Convertir doute, colère ou tristesse en travail pur.' },
                { icon: 'hammer', title: 'ACTION QUOTIDIENNE', text: 'Avancer à heure fixe, avec ou sans motivation.' },
                { icon: 'clock', title: 'NOUVELLE NORME', text: 'La constance force le cerveau à changer de standard.' },
                { icon: 'target', title: 'OEUVRE RÉELLE', text: 'Ta mission devient visible, utile et solide.' }
            ]
        },
        {
            num: 34,
            chapterId: 'ch6',
            kind: 'plate',
            navTitle: 'Leçon 34 — Horizon 2045',
            titleLines: ['Leçon 34 —', 'Horizon 2045 : pourquoi ta', 'conscience humaine est vitale'],
            stanzas: [
                'Le monde accélère à une vitesse inédite : puces quantiques (Willow),\nfusion laser, matériaux découverts par IA (380 000 cristaux GNoME)\net jusqu’à 40 % des emplois mondiaux transformés ou exposés.',
                'L’histoire montre que la vitesse brute a toujours un prix\n(comme les fruits poussés trop vite qui perdent leurs nutriments).',
                '« Un fruit cueilli trop tôt n’a jamais de goût. » Face aux machines,\nton ancrage, ton sens, ta créativité et ta conscience sont irremplaçables.'
            ],
            engraving: 'c34',
            schemaType: 'brackets',
            steps: [
                { label: 'ACCÉLÉRATION', desc: 'Automatisation massive, IA et énergie nouvelle' },
                { label: 'CHOC DES REPÈRES', desc: 'Les métiers mécaniques et subis s’effacent' },
                { label: 'VALEUR HUMAINE', desc: 'Conscience, éthique, vision et lien authentique' },
                { label: 'CAP 2045', desc: 'Bâtir une œuvre alignée qu’aucun robot n’incarne' }
            ]
        },
        {
            num: 35,
            chapterId: 'ch6',
            kind: 'plate',
            navTitle: 'Leçon 35 — L’éveil final & 10 rappels',
            titleLines: ['Leçon 35 —', 'L’éveil final et les 10 rappels', 'du créateur conscient'],
            stanzas: [
                'Au terme de ce parcours, toutes les lois te ramènent à une vérité simple :\nces principes ne sont pas extérieurs à toi — ce pouvoir créateur\nvibre déjà en toi. Voici les 10 rappels à garder pour toute ta vie :'
            ],
            engraving: 'c35',
            schemaType: 'reminders-10',
            reminders: REMINDERS
        },
        {
            num: 36,
            chapterId: 'ch6',
            kind: 'manifesto',
            navTitle: '36. Ton Manifeste & Action Agenda',
            titleLines: ['36. Ton Manifeste —', 'Sceller ta Mission de Vie']
        }
    ];

    /* Conservation intégrale des questions structurées pour Diagnostic & Notes */
    const LEVELS_COMPAT = [
        {
            id: 'lvl4', num: 1, title: 'Conscience, Attention & Miroir',
            questions: [
                { id: 'q1_essence', label: 'Qui es-tu au-delà des rôles ?', prompt: 'Si tu enlèves ton apparence, ton rôle social et les attentes des autres : qui sens-tu être vraiment derrière tes yeux ?', placeholder: 'Écris librement ce que tu ressens être au plus profond de toi…' },
                { id: 'q1_lecon', label: 'Comprendre ton cycle', prompt: 'Quelle situation ou émotion revient souvent dans ta vie, et quelle leçon te demande-t-elle d’intégrer ?', placeholder: 'Ex : Le besoin de contrôle, la peur du rejet, l’impatience…' },
                { id: 'q2_attention', label: 'Défi 24h · Direction de l’attention', prompt: 'Quel problème cesses-tu de nourrir aujourd’hui, et sur quelle UNIQUE création ramènes-tu ton énergie ?', placeholder: 'Ce que j’arrête de nourrir → Ce que je choisis de bâtir…' },
                { id: 'q2_miroir', label: 'Loi du Miroir', prompt: 'Cite 2 qualités admirées chez autrui (déjà en toi) et 1 irritation récurrente (ce qui demande à guérir) :', placeholder: 'Ce que j’admire… / Ce que cela m’enseigne…' }
            ]
        },
        {
            id: 'lvl5', num: 2, title: 'Les 15 Lois & Souveraineté',
            questions: [
                { id: 'q5_loi_cle', label: 'Tes 2 lois prioritaires', prompt: 'Parmi les 15 lois de l’univers, quelles sont les 2 lois qui te parlent le plus aujourd’hui et pourquoi ?', placeholder: 'Ex : Loi de l’Action Inspirée et Loi de la Compensation…' },
                { id: 'q5_application', label: 'Geste concret dès demain', prompt: 'Quel geste précis vas-tu poser dès demain pour appliquer cette loi dans ta journée ?', placeholder: 'Mon action concrète dès demain…' },
                { id: 'q4_passe', label: 'Récupérer le pouvoir du passé', prompt: 'Quel souvenir passé décides-tu de transformer aujourd’hui en pure leçon de force ?', placeholder: 'La sagesse que je récupère de mon parcours…' }
            ]
        },
        {
            id: 'lvl6', num: 3, title: 'Les 3 Cohérences & Magnétisme',
            questions: [
                { id: 'q3_corps', label: 'Cohérence du Corps', prompt: 'Quel ajustement concret fais-tu cette semaine pour ton énergie vitale (sommeil, eau, nutrition, sport, espace) ?', placeholder: 'Ex : Coucher fixe, zéro écran au réveil, 45 min de sport…' },
                { id: 'q3_besoin', label: 'Cesser de quémander', prompt: 'Après quelle validation extérieure cours-tu encore, et quelle posture solide choisis-tu à la place ?', placeholder: 'Ce que je lâche → Ma nouvelle posture…' },
                { id: 'q3_guidance', label: 'Cap du Toi Supérieur', prompt: 'Dans le silence, quel grand axe de vie ou de contribution s’impose naturellement à toi ?', placeholder: 'Écris ce qui vient avec évidence et calme…' },
                { id: 'q2_lacher', label: 'Faire sa part & lâcher prise', prompt: 'Quelle est ta part concrète à exécuter aujourd’hui, et quelle anxiété décides-tu de lâcher ?', placeholder: 'Ma part : … / Ce que je lâche : …' }
            ]
        },
        {
            id: 'lvl7', num: 4, title: 'Saut Quantique & Mission de Vie',
            questions: [
                { id: 'q6_rite', label: 'Traverser le portail (décision opposée)', prompt: 'Quelle peur ou vieille habitude vas-tu traverser cette semaine en posant exactement l’action opposée ?', placeholder: 'Ma peur actuelle → Ma décision courageuse opposée…' },
                { id: 'q7_mission', label: 'Formulation claire de ta Mission de Vie', prompt: 'En 1 à 3 phrases : quelle est ta mission de vie (qui aides-tu, quelle valeur offres-tu, qu’est-ce qui t’anime) ?', placeholder: 'Ma mission est d’apporter… aux personnes qui… à travers…' },
                { id: 'q7_projet', label: 'Ton projet prioritaire', prompt: 'Quel projet concret (offre, création, activité, service) structures-tu en priorité pour incarner cette mission ?', placeholder: 'Nom du projet, valeur apportée et première étape…' },
                { id: 'q7_repetition', label: 'Ta Répétition Silencieuse quotidienne', prompt: 'Quelle action précise es-tu prêt(e) à répéter chaque jour — même sans motivation — dans ton Agenda ?', placeholder: 'Ex : 60 minutes chaque matin sur mon projet prioritaire…', canScheduleAgenda: true }
            ]
        },
        {
            id: 'lvl8', num: 5, title: 'Horizon 2045 & Serment 90 Jours',
            questions: [
                { id: 'q4_futur', label: 'Contribution humaine face à 2045', prompt: 'Dans un monde automatisé, quelle valeur profondément humaine et vivante choisis-tu d’incarner ?', placeholder: 'Ce que je choisis de bâtir de profondément humain…' },
                { id: 'q8_engagement', label: 'Serment des 90 prochains jours', prompt: 'Quelle promesse simple, claire et non négociable te fais-tu pour les 90 prochains jours ?', placeholder: 'Pour les 90 prochains jours, je m’engage à…' }
            ]
        }
    ];

    window.DevPersoMissionData = {
        id: 'mission-vie-souveraine',
        badge: '36 CARTES ILLUSTRÉES · DE A À Z',
        title: 'Trouver sa Mission de Vie & Maîtriser sa Réalité',
        subtitle: 'Parcours visuel complet en 36 planches illustrées — des bases de l’esprit jusqu’aux 15 Lois, au Saut Quantique et à ta Mission de Vie.',
        summary: '36 planches illustrées étape par étape (du plus simple au plus avancé) pour comprendre l’esprit, l’énergie, les 15 Lois, le Saut Quantique et bâtir sa Mission de Vie.',
        chapters: CHAPTERS,
        cards: CARDS,
        laws: LAWS,
        zones: ZONES,
        valueKeys: VALUE_KEYS,
        reminders: REMINDERS,
        defaultAffirmations: DEFAULT_AFFIRMATIONS,
        levels: LEVELS_COMPAT
    };
})();
