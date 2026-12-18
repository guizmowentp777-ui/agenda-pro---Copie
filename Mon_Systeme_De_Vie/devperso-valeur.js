// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : VALEUR PERSONNELLE, OBJECTIFS & LIBERTÉ FINANCIÈRE
// Lecture ~10 min · 3 Piliers · 8 Chapitres · 4 Schémas visuels · 12 Questions (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const VALEUR_ID = 'formation-valeur-liberte';

    const QUESTIONS = [
        {
            id: 'vq01', pillar: 'Pilier 1 · Valeur',
            label: '1. Aujourd’hui, quelle compétence précise pourrais-tu améliorer dans les 6 prochains mois pour apporter 2 fois plus de valeur autour de toi (au travail, dans un projet ou pour les autres) ?',
            hint: 'On n’est pas payé pour son temps, mais pour la valeur qu’on apporte. Choisis une compétence concrète (communication, vente, technique, organisation…).',
            placeholder: 'La compétence clé que je décide de renforcer : …'
        },
        {
            id: 'vq02', pillar: 'Pilier 1 · Attitude',
            label: '2. Quand quelque chose bloque dans ta vie, as-tu tendance à attendre que « le vent change dehors » (les autres, les circonstances, la chance) ou à travailler d’abord sur toi-même ? Donne un exemple concret.',
            hint: '« Travaille plus dur sur toi-même que sur ton travail » : repère où tu peux reprendre la main sur ton attitude dès maintenant.',
            placeholder: 'Un domaine où j’attendais que l’extérieur change, et ce que je vais changer en moi : …'
        },
        {
            id: 'vq03', pillar: 'Pilier 1 · Bilan & OPE',
            label: '3. En regardant tes 6 derniers mois, quelle habitude te mènerait au même résultat décevant dans 6 ans si tu ne la corriges pas — et de quelle personne (qui a réussi ou échoué) peux-tu apprendre cette semaine ?',
            hint: 'Apprends de ta propre expérience ET de l’expérience des autres (OPE) : autant des erreurs à éviter que des réussites à copier.',
            placeholder: 'Habitude à corriger : …\nPersonne / modèle dont je vais apprendre : …'
        },
        {
            id: 'vq04', pillar: 'Pilier 1 · 4 Habitudes',
            label: '4. Parmi les 4 outils quotidiens pour grandir (Observer les meilleurs, Écouter pendant tes trajets, Lire de bons livres, Tenir un vrai journal d’idées), lequel négliges-tu le plus — et comment vas-tu l’installer simplement ?',
            hint: 'Ex : écouter 20 min de contenu constructif en marchant/conduisant, lire 10 pages par soir, ou tout noter dans un vrai carnet plutôt que de se fier à sa mémoire.',
            placeholder: 'L’outil que je vais mettre en place et quand : …'
        },
        {
            id: 'vq05', pillar: 'Pilier 2 · Passé = École',
            label: '5. Quelle erreur ou période difficile du passé utilises-tu encore pour te reprocher des choses — et quelle leçon utile « d’école » peux-tu en garder pour avancer plus léger ?',
            hint: 'Le passé doit t’instruire, jamais te servir d’arme contre toi-même ni de poids sur les épaules.',
            placeholder: 'Ce que j’arrête de me reprocher : …\nLa leçon utile que j’en garde : …'
        },
        {
            id: 'vq06', pillar: 'Pilier 2 · Objectifs Écrits',
            label: '6. Pose noir sur blanc 3 objectifs précis qui remplacent l’inquiétude par l’enthousiasme (un revenu, une compétence, un voyage ou une habitude de vie).',
            hint: 'Méthode en 4 étapes : Décider → Écrire → Garder ses anciennes listes → Cocher avec un moment mémorable.',
            placeholder: '1. …\n2. …\n3. …'
        },
        {
            id: 'vq07', pillar: 'Pilier 2 · Promesse & Prix',
            label: '7. Pour ton objectif le plus important, quel est le « prix » concret à payer (formation, lecture, discipline) — et pourquoi la promesse de cet avenir rend-elle cet effort plus léger ?',
            hint: 'Quand l’avenir est clair et choisi, le prix à payer chaque jour devient beaucoup plus facile à accepter.',
            placeholder: 'Le prix concret que j’accepte de payer : …\nCe que cette promesse va changer pour moi : …'
        },
        {
            id: 'vq08', pillar: 'Pilier 2 · Qui tu deviens',
            label: '8. Au-delà des résultats matériels, quelle personne plus forte, plus compétente et fidèle à ses valeurs vas-tu devenir en visant cet objectif ?',
            hint: 'Ce qui a le plus de valeur n’est pas ce que tu obtiens, mais qui tu deviens pour l’obtenir — sans jamais fixer tes buts trop bas ni trahir tes principes.',
            placeholder: 'Les qualités, compétences et valeurs que je vais développer en chemin : …'
        },
        {
            id: 'vq09', pillar: 'Pilier 3 · Philosophie',
            label: '9. Aujourd’hui, fonctionnes-tu plutôt sur « dépenser d’abord puis garder ce qui reste » ou « investir / mettre de côté d’abord puis dépenser le reste » ? Comment vas-tu inverser l’ordre dès le prochain revenu ?',
            hint: 'Au début, le montant compte beaucoup moins que la philosophie : même sur une petite somme, prends l’habitude de ne jamais tout dépenser.',
            placeholder: 'Mon habitude actuelle et la règle simple que j’applique dès ma prochaine rentrée d’argent : …'
        },
        {
            id: 'vq10', pillar: 'Pilier 3 · Formule 70/10/10/10',
            label: '10. Face à la règle 70 % vie courante / 10 % générosité / 10 % capital actif / 10 % capital passif, quelle partie est la plus déséquilibrée chez toi aujourd’hui — et quel premier ajustement réaliste peux-tu faire ce mois-ci ?',
            hint: 'Si tu dépenses aujourd’hui 95 % ou 100 % de tes revenus, commence par réduire de quelques pourcents et répartir consciemment chaque euro.',
            placeholder: 'Ma répartition actuelle estimée et mon ajustement concret dès ce mois-ci : …'
        },
        {
            id: 'vq11', pillar: 'Pilier 3 · Profits & Prêteur',
            label: '11. Quelle idée simple de « capital actif » (créer/améliorer quelque chose ou rendre un service pour faire un profit) ou de « capital passif » (placer régulièrement pour toucher des intérêts) pourrais-tu explorer ?',
            hint: 'Les salaires permettent de vivre, les profits et les intérêts composés construisent la liberté financière.',
            placeholder: 'Piste de profit actif ou d’investissement passif à creuser : …'
        },
        {
            id: 'vq12', pillar: 'Action immédiate',
            label: '12. Quelle est LA première action simple (15 à 30 minutes) que tu vas faire dès aujourd’hui ou demain matin pour lancer cette nouvelle dynamique ?',
            hint: 'Ex : écrire ta première vraie liste d’objectifs, acheter un carnet/livre clé, préparer ton audio de trajet ou poser ton budget 70/10/10/10.',
            placeholder: 'Mon action n°1 à réaliser immédiatement : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (THÈME AMÉTHYSTE / VIOLET ROYAL & OR)
    // ----------------------------------------------------------------------
    const SVG_VALUE_LADDER = `
        <svg class="dp-org-svg" viewBox="0 0 720 175" role="img" aria-label="L'échelle de la valeur : passer du temps payé à la valeur multipliée">
            <rect x="10" y="12" width="214" height="150" rx="11" fill="rgba(148,163,184,0.07)" stroke="rgba(148,163,184,0.28)"/>
            <text x="26" y="36" fill="#cbd5e1" font-size="11.5" font-weight="700">❌ FAUSSE CROYANCE</text>
            <text x="26" y="60" fill="#94a3b8" font-size="11">« Je suis payé à l’heure »</text>
            <text x="26" y="80" fill="#94a3b8" font-size="10.5">• Attendre que le salaire</text>
            <text x="26" y="96" fill="#94a3b8" font-size="10.5">  augmente par miracle</text>
            <text x="26" y="116" fill="#94a3b8" font-size="10.5">• Attendre que le vent</text>
            <text x="26" y="132" fill="#94a3b8" font-size="10.5">  change à l’extérieur</text>
            <text x="26" y="152" fill="#f87171" font-size="10.5" font-weight="600">→ Revenus bloqués</text>

            <path d="M230 88 L254 88" stroke="#a855f7" stroke-width="2.5" stroke-linecap="round"/>
            <polyline points="247 81 255 88 247 95" fill="none" stroke="#a855f7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

            <rect x="260" y="12" width="450" height="150" rx="11" fill="rgba(168,85,247,0.09)" stroke="rgba(192,132,252,0.38)"/>
            <text x="278" y="36" fill="#d8b4fe" font-size="12" font-weight="700">💎 L’ÉCHELLE DE LA VALEUR APPORTÉE AU MARCHÉ</text>

            <rect x="278" y="106" width="88" height="42" rx="6" fill="rgba(148,163,184,0.16)" stroke="rgba(148,163,184,0.35)"/>
            <text x="288" y="124" fill="#cbd5e1" font-size="10" font-weight="700">Départ</text>
            <text x="288" y="139" fill="#94a3b8" font-size="9.5">Attitude + Base</text>

            <rect x="378" y="88" width="96" height="60" rx="6" fill="rgba(139,92,246,0.20)" stroke="rgba(167,139,250,0.45)"/>
            <text x="388" y="108" fill="#ddd6fe" font-size="10" font-weight="700">Valeur ×2 / ×3</text>
            <text x="388" y="124" fill="#cbd5e1" font-size="9.5">Compétences</text>
            <text x="388" y="138" fill="#cbd5e1" font-size="9.5">+ Vocabulaire</text>

            <rect x="486" y="68" width="102" height="80" rx="6" fill="rgba(168,85,247,0.26)" stroke="rgba(192,132,252,0.55)"/>
            <text x="496" y="88" fill="#e9d5ff" font-size="10" font-weight="700">Valeur ×10</text>
            <text x="496" y="106" fill="#e2e8f0" font-size="9.5">Expertise rare</text>
            <text x="496" y="121" fill="#e2e8f0" font-size="9.5">Problèmes résolus</text>
            <text x="496" y="136" fill="#fde68a" font-size="9.5">Très recherché</text>

            <rect x="600" y="48" width="94" height="100" rx="6" fill="rgba(245,158,11,0.22)" stroke="rgba(251,191,36,0.60)"/>
            <text x="610" y="68" fill="#fde68a" font-size="10" font-weight="700">Sans plafond</text>
            <text x="610" y="86" fill="#fef3c7" font-size="9.5">Impact massif</text>
            <text x="610" y="101" fill="#fef3c7" font-size="9.5">Équipes / Projets</text>
            <text x="610" y="118" fill="#34d399" font-size="9.5" font-weight="700">Travailler sur</text>
            <text x="610" y="132" fill="#34d399" font-size="9.5" font-weight="700">SOI d’abord !</text>
        </svg>
    `;

    const SVG_PAST_FUTURE_4STEPS = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="Passé comme école, 4 étapes d'objectifs et avenir anticipé avec joie">
            <rect x="10" y="14" width="184" height="120" rx="10" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.30)"/>
            <text x="24" y="38" fill="#cbd5e1" font-size="11.5" font-weight="700">📚 LE PASSÉ = ÉCOLE</text>
            <text x="24" y="62" fill="#e2e8f0" font-size="10.5">• Tire les leçons utiles</text>
            <text x="24" y="80" fill="#e2e8f0" font-size="10.5">• Ne t’en sers jamais</text>
            <text x="24" y="96" fill="#e2e8f0" font-size="10.5">  pour te punir</text>
            <text x="24" y="118" fill="#94a3b8" font-size="10">L’expérience t’instruit</text>

            <path d="M200 74 L222 74" stroke="#c084fc" stroke-width="2"/><polyline points="216 69 223 74 216 79" fill="none" stroke="#c084fc" stroke-width="2"/>

            <rect x="226" y="14" width="268" height="120" rx="10" fill="rgba(168,85,247,0.12)" stroke="rgba(192,132,252,0.45)"/>
            <text x="242" y="38" fill="#e9d5ff" font-size="11.5" font-weight="700">✍️ MÉTHODE EN 4 ÉTAPES</text>
            <text x="242" y="60" fill="#f8fafc" font-size="10.8">1. Décider clairement ce que tu veux</text>
            <text x="242" y="78" fill="#f8fafc" font-size="10.8">2. Tout écrire sur papier (listes)</text>
            <text x="242" y="96" fill="#f8fafc" font-size="10.8">3. Garder tes anciennes listes</text>
            <text x="242" y="114" fill="#fde68a" font-size="10.8" font-weight="600">4. Cocher chaque réussite (moment fort)</text>

            <path d="M500 74 L522 74" stroke="#c084fc" stroke-width="2"/><polyline points="516 69 523 74 516 79" fill="none" stroke="#c084fc" stroke-width="2"/>

            <rect x="526" y="14" width="184" height="120" rx="10" fill="rgba(16,185,129,0.10)" stroke="rgba(52,211,153,0.40)"/>
            <text x="540" y="38" fill="#6ee7b7" font-size="11.5" font-weight="700">🌅 AVENIR = JOIE</text>
            <text x="540" y="62" fill="#e2e8f0" font-size="10.5">• Fin de l’inquiétude</text>
            <text x="540" y="80" fill="#e2e8f0" font-size="10.5">• Promesse claire →</text>
            <text x="540" y="96" fill="#e2e8f0" font-size="10.5">  prix facile à payer</text>
            <text x="540" y="118" fill="#34d399" font-size="10" font-weight="600">Tu deviens plus fort</text>
        </svg>
    `;

    const SVG_FORMULA_70_10_10_10 = `
        <svg class="dp-org-svg" viewBox="0 0 720 170" role="img" aria-label="La formule 70 10 10 10 sur chaque euro gagné">
            <text x="14" y="24" fill="#e9d5ff" font-size="12" font-weight="700">💶 RÉPARTITION DE CHAQUE EURO GAGNÉ — FORMULE 70 / 10 / 10 / 10</text>

            <!-- Barre proportionnelle 692px de large -->
            <rect x="14" y="36" width="484" height="28" rx="6" fill="rgba(59,130,246,0.34)" stroke="rgba(96,165,250,0.65)"/>
            <text x="215" y="54" fill="#dbeafe" font-size="11.5" font-weight="700">70 % · Vie courante</text>

            <rect x="502" y="36" width="66" height="28" rx="6" fill="rgba(236,72,153,0.32)" stroke="rgba(244,114,182,0.65)"/>
            <text x="520" y="54" fill="#fce7f3" font-size="11" font-weight="700">10 %</text>

            <rect x="572" y="36" width="66" height="28" rx="6" fill="rgba(245,158,11,0.32)" stroke="rgba(251,191,36,0.65)"/>
            <text x="590" y="54" fill="#fef3c7" font-size="11" font-weight="700">10 %</text>

            <rect x="642" y="36" width="64" height="28" rx="6" fill="rgba(16,185,129,0.34)" stroke="rgba(52,211,153,0.68)"/>
            <text x="659" y="54" fill="#d1fae5" font-size="11" font-weight="700">10 %</text>

            <!-- 4 cartes détaillées -->
            <rect x="14" y="76" width="166" height="82" rx="9" fill="rgba(59,130,246,0.10)" stroke="rgba(96,165,250,0.35)"/>
            <text x="26" y="96" fill="#93c5fd" font-size="11" font-weight="700">🏠 70 % Vie courante</text>
            <text x="26" y="114" fill="#cbd5e1" font-size="10">Logement, courses, frais,</text>
            <text x="26" y="129" fill="#cbd5e1" font-size="10">plaisirs. Ne jamais dépasser</text>
            <text x="26" y="144" fill="#93c5fd" font-size="10" font-weight="600">70 centimes sur 1 €.</text>

            <rect x="189" y="76" width="166" height="82" rx="9" fill="rgba(236,72,153,0.10)" stroke="rgba(244,114,182,0.35)"/>
            <text x="201" y="96" fill="#f9a8d4" font-size="11" font-weight="700">❤️ 10 % Générosité</text>
            <text x="201" y="114" fill="#cbd5e1" font-size="10">Aider les autres & causes</text>
            <text x="201" y="129" fill="#cbd5e1" font-size="10">utiles. Forge le caractère</text>
            <text x="201" y="144" fill="#f9a8d4" font-size="10" font-weight="600">dès les petits montants.</text>

            <rect x="364" y="76" width="166" height="82" rx="9" fill="rgba(245,158,11,0.10)" stroke="rgba(251,191,36,0.38)"/>
            <text x="376" y="96" fill="#fcd34d" font-size="11" font-weight="700">🚀 10 % Capital Actif</text>
            <text x="376" y="114" fill="#cbd5e1" font-size="10">Créer des profits : acheter,</text>
            <text x="376" y="129" fill="#cbd5e1" font-size="10">améliorer, revendre, louer,</text>
            <text x="376" y="144" fill="#fcd34d" font-size="10" font-weight="600">lancer un petit projet.</text>

            <rect x="539" y="76" width="167" height="82" rx="9" fill="rgba(16,185,129,0.10)" stroke="rgba(52,211,153,0.40)"/>
            <text x="551" y="96" fill="#6ee7b7" font-size="11" font-weight="700">📈 10 % Capital Passif</text>
            <text x="551" y="114" fill="#cbd5e1" font-size="10">Placements & prêteur :</text>
            <text x="551" y="129" fill="#cbd5e1" font-size="10">ton argent travaille grâce</text>
            <text x="551" y="144" fill="#6ee7b7" font-size="10" font-weight="600">aux intérêts composés.</text>
        </svg>
    `;

    const SVG_ACTIVE_PASSIVE = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="Les 3 moteurs financiers : Salaire, Capital Actif et Capital Passif">
            <rect x="12" y="14" width="218" height="120" rx="10" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.30)"/>
            <text x="26" y="38" fill="#cbd5e1" font-size="11.5" font-weight="700">1. SALAIRE (STABILITÉ)</text>
            <text x="26" y="62" fill="#94a3b8" font-size="10.5">• Permet de gagner sa vie</text>
            <text x="26" y="80" fill="#94a3b8" font-size="10.5">• Souvent plafonné et lié</text>
            <text x="26" y="96" fill="#94a3b8" font-size="10.5">  à ta présence directe</text>
            <text x="26" y="118" fill="#cbd5e1" font-size="10" font-weight="600">Point de départ utile</text>

            <path d="M236 74 L256 74" stroke="#a855f7" stroke-width="2"/><polyline points="250 69 257 74 250 79" fill="none" stroke="#a855f7" stroke-width="2"/>

            <rect x="260" y="14" width="212" height="120" rx="10" fill="rgba(245,158,11,0.10)" stroke="rgba(251,191,36,0.40)"/>
            <text x="274" y="38" fill="#fcd34d" font-size="11.5" font-weight="700">2. PROFITS (CAPITAL ACTIF)</text>
            <text x="274" y="62" fill="#e2e8f0" font-size="10.5">• Ex : chariot 1 € → 5 €</text>
            <text x="274" y="80" fill="#e2e8f0" font-size="10.5">• Ex : 2 vélos (1 loué)</text>
            <text x="274" y="96" fill="#e2e8f0" font-size="10.5">• Sans limite (×2, ×3, ×4)</text>
            <text x="274" y="118" fill="#fde68a" font-size="10" font-weight="600">Bâtit une vraie richesse</text>

            <path d="M478 74 L498 74" stroke="#a855f7" stroke-width="2"/><polyline points="492 69 499 74 492 79" fill="none" stroke="#a855f7" stroke-width="2"/>

            <rect x="502" y="14" width="206" height="120" rx="10" fill="rgba(16,185,129,0.11)" stroke="rgba(52,211,153,0.42)"/>
            <text x="516" y="38" fill="#6ee7b7" font-size="11.5" font-weight="700">3. PRÊTEUR (CAPITAL PASSIF)</text>
            <text x="516" y="62" fill="#e2e8f0" font-size="10.5">• Actions, obligations, fonds</text>
            <text x="516" y="80" fill="#e2e8f0" font-size="10.5">• Effet boule de neige des</text>
            <text x="516" y="96" fill="#e2e8f0" font-size="10.5">  intérêts composés</text>
            <text x="516" y="118" fill="#34d399" font-size="10" font-weight="600">Liberté en ~20 ans</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Chapitre 1 / 8 · Pilier 1',
            readTime: '1 min 15',
            title: 'Tu es payé pour ta valeur, pas pour ton temps',
            body: `
                <p>La leçon économique la plus importante pour progresser dans la vie tient en une phrase simple : <strong>nous ne sommes pas payés pour notre temps, nous sommes payés pour la valeur que nous apportons au marché.</strong></p>
                <p>On entend souvent dire à tort : « je gagne 20 € de l’heure ». C’est faux — sinon tu pourrais rester chez toi et on t’enverrait l’argent ! Il faut bien sûr du temps pour créer de la valeur, mais c’est la <strong>valeur créée</strong> qui détermine tes revenus.</p>
                <ul class="dp-org-ul">
                    <li><strong>Ne confonds jamais valeur humaine et valeur économique :</strong> quelqu’un qui démarre à un petit salaire (ex. 5 €/h) peut être précieux pour sa famille, ses proches et sa foi. Un petit salaire signifie simplement qu’à cet instant, il apporte encore peu de valeur au marché — et <strong>rien ne l’oblige à rester en bas de l’échelle</strong>.</li>
                    <li><strong>Une échelle sans plafond :</strong> tu peux doubler, tripler, multiplier par 5 ou par 10 ta valeur et ta rémunération. Pas besoin d’attendre une nouvelle loi pour passer de 5 à 6 €/h : montrer une attitude positive et travailler avec entrain (en « sifflant ») ouvre déjà la marche suivante. En montant encore (50 €/h, 500 €/h, ou même 80 millions par an pour quelqu’un qui aide une entreprise à gagner 1 milliard), tout dépend de l’utilité que tu apportes — au travail, mais aussi en famille, en équipe ou dans ta communauté.</li>
                </ul>
                <div class="dp-org-quote dp-val-quote">💎 <strong>La règle d’or du mentor :</strong> « Travaille plus dur sur toi-même que sur ton travail. » Peu importe d’où tu pars (même fauché à 25 ans, issu d’une famille modeste) : en améliorant tes compétences, ta façon de t’exprimer et ton vocabulaire chaque année, tu deviens recherché. Ne cherche pas à changer le vent qui souffle dehors : <strong>change ce qui se passe en toi</strong>.</div>
            `,
            diagram: SVG_VALUE_LADDER
        },
        {
            num: 'Chapitre 2 / 8 · Pilier 1',
            readTime: '1 min 15',
            title: 'Apprendre de soi-même et de l’expérience des autres (OPE)',
            body: `
                <p>Pour progresser rapidement et faire grandir ta valeur personnelle, tu disposes de <strong>deux grandes écoles gratuites</strong> accessibles toute ta vie :</p>
                <ul class="dp-org-ul">
                    <li><strong>1. Ta propre expérience :</strong> apprends de tes chutes et fais régulièrement le bilan des 6 derniers mois et de l’année écoulée. Qu’as-tu bien fait ? Quelles erreurs dois-tu corriger ? Comme le disait le mentor après 6 ans de résultats décevants : <em>« Si tu ne changes rien, les 6 prochaines années ressembleront exactement aux 6 dernières. »</em></li>
                    <li><strong>2. L’expérience des autres — la règle OPE (<em>Other People’s Experiences</em>) :</strong> tes collègues, amis, mentors et rencontres sont des professeurs directs. Tu peux apprendre de <strong>deux groupes</strong> :
                        <br>— <em>Ceux qui ont échoué :</em> dommage qu’ils ne donnent pas de conférences ! Observe avec un carnet comment ils ont abîmé leur santé, perdu leur argent ou brisé leurs amitiés pour ne pas répéter les mêmes erreurs.
                        <br>— <em>Ceux qui ont réussi :</em> observe ceux qui ont une bonne santé, de vraies compétences et de bons revenus, et pose-leur simplement des questions : <em>« Comment as-tu appris ce savoir-faire ? Comment es-tu arrivé là ? »</em>
                    </li>
                </ul>
            `
        },
        {
            num: 'Chapitre 3 / 8 · Pilier 1',
            readTime: '1 min 30',
            title: 'Les 4 habitudes quotidiennes pour grandir chaque jour',
            body: `
                <p>Se développer n’est pas un coup de chance : c’est une pratique quotidienne qui repose sur <strong>4 outils très simples</strong> :</p>
                <ul class="dp-org-ul">
                    <li><strong>1. Observer :</strong> regarde concrètement ce que font les personnes excellentes — leur discipline dans le sport, leurs méthodes dans le travail ou les affaires.</li>
                    <li><strong>2. Écouter :</strong> transforme ta voiture ou tes trajets en <strong>« salle de classe mobile »</strong>. Écoute des conférences, des cours, des audios inspirants ou des personnes qui ont quelque chose de constructif à partager.</li>
                    <li><strong>3. Lire et bâtir ta bibliothèque :</strong> lis les livres qui ont déjà transformé des millions de vies (comme <em>Réfléchissez et devenez riche</em> de Napoleon Hill, <em>L’Homme le plus riche de Babylone</em> de George Clason, ou de grands récits de sagesse comme la Bible qui montrent concrètement la différence entre ceux qui réussissent et ceux qui échouent). Sois assez malin pour <strong>acheter</strong> de bons livres, assez malin pour les <strong>lire</strong>, et assez malin pour <strong>trier ce qui est utile et l’appliquer</strong>.</li>
                    <li><strong>4. Tenir un vrai journal relié :</strong> règle vitale : <em>« Ne te fie jamais à ta mémoire : dès que tu entends ou lis une bonne idée, note-la. »</em> Arrête de gribouiller sur des bouts d’enveloppes perdus le lendemain. Utilise un vrai carnet (ou ton espace Notes ici) pour conserver toutes tes meilleures idées et y revenir des mois ou des années plus tard.</li>
                </ul>
                <div class="dp-org-tip"><strong>✨ La promesse du développement personnel :</strong> « Si tu changes, tout changera pour toi. » En quelques mois ou quelques années, tu seras étonné des progrès accomplis dans tes finances, tes relations et ta confiance.</div>
            `
        },
        {
            num: 'Chapitre 4 / 8 · Pilier 2',
            readTime: '1 min 15',
            title: 'Passé = école, Avenir = joie : fixer tes objectifs en 4 étapes',
            body: `
                <p>Le deuxième grand pilier consiste à <strong>concevoir consciemment ton avenir</strong>. Cela demande d’ajuster deux attitudes simples :</p>
                <ul class="dp-org-ul">
                    <li><strong>Regarder le passé comme une école :</strong> nous avons tous vécu des moments durs et des pertes. Laisse le passé t’apprendre ce qui n’a pas fonctionné — <strong>ne t’en sers jamais comme d’un poids ni comme d’une arme pour te punir sans fin</strong>.</li>
                    <li><strong>Passer de l’inquiétude à l’enthousiasme face à l’avenir :</strong> beaucoup abordent demain avec peur parce qu’ils n’ont rien planifié et laissent d’autres dessiner leur vie à leur place. Quand ton avenir est clair et choisi par toi, l’inquiétude laisse place à une <strong>anticipation joyeuse</strong>.</li>
                </ul>
                <p><strong>La méthode simple en 4 étapes :</strong> 1) Prends un moment au calme pour <strong>décider ce que tu veux</strong> (compétences, revenus, habitudes, voyages, rencontres). 2) <strong>Écris tout sur papier</strong> sous forme de listes. 3) <strong>Conserve toutes tes anciennes listes</strong> : dans 10 ou 20 ans, tu souriras en voyant combien tu as grandi et mûri. 4) <strong>Coche chaque objectif atteint</strong> en marquant le coup — comme emporter ton carnet en voyage et cocher « visiter l’Espagne » à la seconde exacte où les roues de l’avion touchent la piste à Madrid !</p>
            `,
            diagram: SVG_PAST_FUTURE_4STEPS
        },
        {
            num: 'Chapitre 5 / 8 · Pilier 2',
            readTime: '1 min 15',
            title: 'La promesse, le prix & le vrai but d’un grand objectif',
            body: `
                <p>Soyons lucides : <strong>chaque réussite a un prix</strong> (un peu de formation, de lecture, de discipline et de remise en question). Tout le monde doit payer ce prix. Mais voici la bonne nouvelle : <strong>si la promesse de ton avenir est claire et forte, le prix devient facile à payer</strong> — peu importe tes origines, ton passé ou ton point de départ.</p>
                <p>Et voici la raison la plus profonde pour te fixer des objectifs ambitieux. À 25 ans, le mentor a conseillé : <em>« Vise de devenir millionnaire… non pas pour l’argent, mais pour la personne que tu vas devenir en y arrivant. »</em></p>
                <div class="dp-org-quote dp-val-quote">🏆 <strong>La leçon de la ruine à 33 ans :</strong> devenu millionnaire à 31 ans puis ruiné à 33 ans, il a compris que son mentor avait raison. Ce qui avait le plus de valeur n’était pas l’argent : c’était <strong>les compétences acquises, sa compréhension du marché et ses valeurs personnelles</strong>. On peut perdre de l’argent ; personne ne peut te voler qui tu es devenu.</div>
                <p><strong>Trouve le juste milieu :</strong> ne fixe jamais tes objectifs trop bas (au point de ne plus avoir besoin d’apprendre ni de te dépasser), mais <strong>ne te trahis jamais non plus</strong> : refuse tout objectif qui t’obligerait à abandonner ton honnêteté et tes principes.</p>
            `
        },
        {
            num: 'Chapitre 6 / 8 · Pilier 3',
            readTime: '1 min 15',
            title: 'Indépendance financière : la philosophie compte plus que le montant',
            body: `
                <p>Si le mot « devenir riche » te gêne un peu, utilise une expression beaucoup plus claire : <strong>l’indépendance financière</strong>. Sa définition est simple : <strong>pouvoir vivre grâce aux revenus générés par tes propres ressources</strong> — selon le train de vie que TU choisis (2 000 €, 5 000 € ou 10 000 € par mois).</p>
                <p>Avec un bon plan, <strong>20 ans suffisent</strong> largement pour y parvenir (par exemple de 15 à 35 ans, ou de 30 à 50 ans — et parfois bien plus vite en changeant radicalement de méthode, comme en 6 ans). On peut être quelqu’un de très gentil et de très sympa… tout en restant fauché à cause d’un mauvais plan financier !</p>
                <ul class="dp-org-ul">
                    <li><strong>Philosophie qui laisse fauché :</strong> dépenser d’abord son argent, et investir ce qui reste (souvent rien).</li>
                    <li><strong>Philosophie qui rend libre :</strong> <strong>investir d’abord, et dépenser ce qui reste</strong>.</li>
                </ul>
                <div class="dp-org-tip"><strong>💡 Révélation clé :</strong> au début, ce n’est pas la grosseur du montant qui compte, c’est la philosophie ! Tout commence dès le premier euro (même pour un jeune avec 1 €) : <strong>ne jamais tout dépenser</strong>. Pour comprendre pourquoi, il suffit d’observer concrètement la vie des gens qui dépensent 100 % de tout ce qu’ils gagnent. Plus tu commences tôt, plus c’est puissant — mais quel que soit ton âge aujourd’hui, tu as encore le temps d’agir.</div>
            `
        },
        {
            num: 'Chapitre 7 / 8 · Pilier 3',
            readTime: '1 min 30',
            title: 'La Formule 70 / 10 / 10 / 10 sur chaque euro gagné',
            body: `
                <p>Avant de découvrir cette méthode, il dépensait <strong>110 %</strong> de chaque dollar gagné (dettes, revente de ses meubles et de sa voiture). Son mentor lui a donné une formule simple à appliquer sur chaque euro gagné :</p>
                <ul class="dp-org-ul">
                    <li><strong>70 % — Vie quotidienne (70 centimes / 1 €) :</strong> loger, nourrir, payer tes frais et profiter de la vie — sans jamais dépasser 70 centimes sur un euro.</li>
                    <li><strong>10 % — Générosité & Entraide (10 centimes / 1 €) :</strong> aider ceux qui ne peuvent pas s’en sortir seuls ou soutenir des projets qui te tiennent à cœur. <strong>Rien ne forge mieux le caractère que la générosité</strong> (mieux qu’aucun livre ni aucun cours). Commence sur de petits montants : donner 10 centimes sur 1 € est facile, alors que donner 100 000 € sur 1 million est bien plus difficile si tu n’as pas pris l’habitude tôt !</li>
                    <li><strong>10 % — Capital Actif (10 centimes / 1 €) :</strong> un budget dédié à agir et créer des <strong>profits</strong> (petit projet, achat-revente, outil, service).</li>
                    <li><strong>10 % — Capital Passif (10 centimes / 1 €) :</strong> un budget placé pour générer des <strong>intérêts composés</strong> pendant que tu fais autre chose.</li>
                </ul>
            `,
            diagram: SVG_FORMULA_70_10_10_10
        },
        {
            num: 'Chapitre 8 / 8 · Pilier 3',
            readTime: '1 min 30',
            title: 'Salaires vs Profits, Capital Passif & choisir d’être Prêteur',
            body: `
                <p>Regardons concrètement comment les deux derniers 10 % bâtissent ta liberté financière :</p>
                <ul class="dp-org-ul">
                    <li><strong>Le Capital Actif (les profits) :</strong> retiens cette règle : <em>« Les salaires permettent de gagner sa vie ; les profits permettent de bâtir une fortune. »</em> Un salaire est utile mais limité, alors que les profits peuvent doubler, tripler ou quadrupler en créant de la valeur. Exemple tout simple : acheter un vieux chariot cassé pour 1 €, le nettoyer, le poncer, le repeindre en rouge brillant, redresser ses roues et le revendre 5 € → <strong>4 € de profit totalement mérités</strong> parce que tu as amélioré un objet utile ! Autre exemple : construire ou acheter <strong>deux vélos</strong> — un pour rouler, l’autre pour le louer.</li>
                    <li><strong>Contribuer honnêtement à la société :</strong> comme un enfant qui paie quelques centimes de taxe au magasin, rien n’est gratuit : participer aux impôts et règles communes, c’est payer pour pouvoir rouler sur un trottoir propre plutôt que dans la boue.</li>
                    <li><strong>Le Capital Passif (intérêts composés) :</strong> tu confies tes derniers 10 % à des placements sérieux (épargne rémunérée, actions d’entreprises, obligations, fonds diversifiés gérés par des professionnels). D’autres utilisent ton capital pour faire avancer des projets, et ils te versent des <strong>intérêts</strong>. Avec le temps, tes intérêts produisent à leur tour des intérêts (l’effet boule de neige des <strong>intérêts composés</strong>).</li>
                </ul>
                <div class="dp-org-quote dp-val-quote">⚖️ <strong>Être Prêteur plutôt que pur Dépensier :</strong> une sagesse ancienne rappelle que <em>« celui qui emprunte devient le serviteur de celui qui prête »</em>. Si tu dépenses tout, tu restes fragile toute ta vie. En mettant chaque mois 10 % en capital passif et 10 % en capital actif, tu prends la position solide : celle du <strong>prêteur et créateur de valeur</strong>. Quand le capital appartient aux citoyens et aux petits entrepreneurs plutôt que de rester bloqué, chacun peut bâtir son avenir.</div>
            `,
            diagram: SVG_ACTIVE_PASSIVE
        }
    ];

    window.DevPersoValeurData = {
        id: VALEUR_ID,
        title: 'Valeur Personnelle, Objectifs & Liberté Financière',
        badge: 'Formation complète 10 min · 3 Piliers · 8 Chapitres · 4 Schémas · 12 Questions',
        summary: 'Augmenter ta valeur sur le marché, apprendre de toi et des autres (OPE), fixer des objectifs écrits qui te transforment, et bâtir ton indépendance financière avec la formule 70 / 10 / 10 / 10.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
