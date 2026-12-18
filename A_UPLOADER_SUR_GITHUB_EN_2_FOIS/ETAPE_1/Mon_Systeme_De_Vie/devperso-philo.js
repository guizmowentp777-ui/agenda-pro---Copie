// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : PHILOSOPHIE PERSONNELLE & RÉGLER SA VOILE
// Lecture ~10 min · 7 Chapitres · 4 Schémas visuels · 11 Questions (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const PHILO_ID = 'formation-philosophie-voile';

    const QUESTIONS = [
        {
            id: 'pq01', pillar: 'Étudiant vs Suiveur',
            label: '1. Dans quel domaine suis-tu encore l’avis ou les habitudes des autres par automatisme — et sur quel sujet vas-tu désormais écouter, analyser et agir selon tes propres conclusions ?',
            hint: 'Accepte les conseils, jamais les ordres : sois un étudiant qui réfléchit, pas un suiveur passif.',
            placeholder: 'Là où je reprends ma propre réflexion et mes propres décisions : …'
        },
        {
            id: 'pq02', pillar: 'Fin des excuses',
            label: '2. Quelle excuse extérieure revient le plus souvent chez toi quand quelque chose bloque (économie, prix, météo, âge, passé, entourage) — et que changes-tu si tu décides aujourd’hui de ne plus l’utiliser ?',
            hint: 'Critiquer les seuls outils dont on dispose ne laisse plus rien pour avancer. Cherche la vraie clé en toi.',
            placeholder: 'L’excuse que j’arrête d’utiliser et ce que je reprends en main : …'
        },
        {
            id: 'pq03', pillar: 'Dépasser l’instinct',
            label: '3. Comme l’oie qui vole toujours dans la même direction par instinct, quelle habitude suis-tu encore en pilote automatique alors que tu as le pouvoir de changer de cap ?',
            hint: 'Contrairement aux animaux, tu peux réfléchir, tester des idées nouvelles et choisir un meilleur chemin.',
            placeholder: 'La trajectoire automatique que je décide de réorienter : …'
        },
        {
            id: 'pq04', pillar: 'Régler sa voile',
            label: '4. Sans attendre que « le vent change » ni le mois prochain, quel réglage précis de ta voile (ta façon de penser et d’utiliser tes ressources actuelles) peux-tu faire dès aujourd’hui ?',
            hint: 'Le vent est le même pour tous : c’est le réglage de ta voile qui détermine où tu arrives.',
            placeholder: 'Le réglage de ma philosophie / façon de voir que j’applique aujourd’hui : …'
        },
        {
            id: 'pq05', pillar: 'Pomme vs Chocolat',
            label: '5. Quelle est ta « barre de chocolat » quotidienne (une petite mauvaise habitude agréable tout de suite mais coûteuse sur 6 ans) — et quelle « pomme » simple vas-tu choisir à la place ?',
            hint: 'Ça vaut pour la santé, mais aussi pour tes finances, ton sommeil, tes écrans ou ton travail.',
            placeholder: 'Ma petite erreur quotidienne : …\nLa petite discipline simple qui la remplace : …'
        },
        {
            id: 'pq06', pillar: 'Passer au niveau suivant',
            label: '6. Comme un petit bureau d’école primaire devenu trop étroit, quelle ancienne manière de penser ou de fonctionner est devenue trop petite pour la vie que tu veux construire ?',
            hint: 'Grandir demande d’accepter d’évoluer et de quitter les habitudes qui ne correspondent plus à ton niveau.',
            placeholder: 'L’ancienne habitude ou vision que je laisse derrière moi pour grandir : …'
        },
        {
            id: 'pq07', pillar: 'Pourrais / Devrais',
            label: '7. Sur quel sujet te dis-tu trop souvent « Je pourrais… je devrais… mais je ne le fais pas » — et est-ce plutôt de la négligence (report) ou de l’entêtement (refus d’agir) ?',
            hint: '« Pourrais, devrais, ne le fais pas » est la définition exacte d’un futur désastre si on ne corrige pas.',
            placeholder: 'Le point où je passe enfin de « je devrais » à « je le fais » : …'
        },
        {
            id: 'pq08', pillar: 'Se transformer en 6 ans',
            label: '8. Si les circonstances extérieures (prix, impôts, entourage) restaient exactement pareilles pendant 6 ans, qu’est-ce qui doit changer EN TOI pour que tes résultats explosent quand même ?',
            hint: 'Quand les circonstances ne changent pas, c’est ta philosophie et tes compétences qui changent toute ta vie.',
            placeholder: 'Les 2 changements intérieurs prioritaires que j’engage : …'
        },
        {
            id: 'pq09', pillar: 'Ressources déjà là',
            label: '9. Au lieu de souhaiter « un autre pays » ou un meilleur contexte, quel livre, quelle formation ou quelle idée déjà à portée de main vas-tu explorer cette semaine ?',
            hint: 'Change de philosophie et de lectures avant de vouloir changer de décor.',
            placeholder: 'Le livre, la ressource ou l’idée déjà accessible que je vais exploiter : …'
        },
        {
            id: 'pq10', pillar: 'Progresser toute sa vie',
            label: '10. Dans 10 ans, sur quel domaine précis aimerais-tu que les gens disent : « Tu aurais dû le voir il y a 10 ans… mais tu devrais voir jusqu’où il a progressé MAINTENANT » ?',
            hint: 'L’amélioration continue est une décision ouverte à tout âge et à toute situation.',
            placeholder: 'Le savoir-faire ou domaine de vie où je veux ne jamais cesser de progresser : …'
        },
        {
            id: 'pq11', pillar: 'Premier geste facile',
            label: '11. Quel est LE geste tout simple et facile (comme manger une pomme ou marcher 15 minutes dans le quartier) que tu vas accomplir dès aujourd’hui pour lancer ton nouveau cycle ?',
            hint: 'Maîtrise d’abord les gestes faciles aujourd’hui : c’est la porte d’entrée vers toutes les grandes disciplines.',
            placeholder: 'Mon premier geste simple et facile dès aujourd’hui : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (THÈME OCÉAN & VOILE · TURQUOISE & ARGENT)
    // ----------------------------------------------------------------------
    const SVG_STUDENT_VS_FOLLOWER = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="Suiveur passif versus Étudiant autonome">
            <rect x="12" y="14" width="248" height="120" rx="10" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.30)"/>
            <text x="26" y="38" fill="#cbd5e1" font-size="11.5" font-weight="700">🚶 SUIVEUR PASSIF</text>
            <text x="26" y="62" fill="#94a3b8" font-size="10.5">• Exécute les ordres sans réfléchir</text>
            <text x="26" y="80" fill="#94a3b8" font-size="10.5">• Laisse les autres diriger sa vie</text>
            <text x="26" y="98" fill="#94a3b8" font-size="10.5">• Accumule une liste d’excuses</text>
            <text x="26" y="120" fill="#f87171" font-size="10.2" font-weight="600">→ Subit le vent extérieur</text>

            <path d="M266 74 L288 74" stroke="#14b8a6" stroke-width="2.4"/><polyline points="282 68 289 74 282 80" fill="none" stroke="#14b8a6" stroke-width="2.4"/>

            <rect x="294" y="14" width="414" height="120" rx="10" fill="rgba(20,184,166,0.11)" stroke="rgba(94,234,212,0.42)"/>
            <text x="310" y="38" fill="#5eead4" font-size="11.8" font-weight="700">🎓 ÉTUDIANT AUTONOME (4 TEMPS)</text>

            <rect x="310" y="52" width="88" height="44" rx="7" fill="rgba(20,184,166,0.16)" stroke="rgba(94,234,212,0.36)"/>
            <text x="354" y="70" text-anchor="middle" fill="#ccfbf1" font-size="10" font-weight="700">1. Écouter</text>
            <text x="354" y="85" text-anchor="middle" fill="#99f6e4" font-size="9">les conseils</text>

            <rect x="408" y="52" width="90" height="44" rx="7" fill="rgba(20,184,166,0.16)" stroke="rgba(94,234,212,0.36)"/>
            <text x="453" y="70" text-anchor="middle" fill="#ccfbf1" font-size="10" font-weight="700">2. Analyser</text>
            <text x="453" y="85" text-anchor="middle" fill="#99f6e4" font-size="9">poser questions</text>

            <rect x="508" y="52" width="90" height="44" rx="7" fill="rgba(20,184,166,0.16)" stroke="rgba(94,234,212,0.36)"/>
            <text x="553" y="70" text-anchor="middle" fill="#ccfbf1" font-size="10" font-weight="700">3. Conclure</text>
            <text x="553" y="85" text-anchor="middle" fill="#99f6e4" font-size="9">par soi-même</text>

            <rect x="608" y="52" width="86" height="44" rx="7" fill="rgba(16,185,129,0.22)" stroke="rgba(52,211,153,0.52)"/>
            <text x="651" y="70" text-anchor="middle" fill="#d1fae5" font-size="10" font-weight="700">4. Agir</text>
            <text x="651" y="85" text-anchor="middle" fill="#6ee7b7" font-size="9">cap choisi</text>

            <text x="310" y="119" fill="#99f6e4" font-size="10.2" font-weight="600">✅ « Accepte les conseils, jamais les ordres : agis selon TES propres conclusions »</text>
        </svg>
    `;

    const SVG_SAIL_SETTING = `
        <svg class="dp-org-svg" viewBox="0 0 720 150" role="img" aria-label="Le même vent souffle pour tous : le réglage de la voile fait toute la différence">
            <text x="14" y="22" fill="#99f6e4" font-size="12" font-weight="700">⛵ LE MÊME VENT SOUFFLE POUR TOUS — C’EST LE RÉGLAGE DE TA VOILE QUI DÉCIDE</text>

            <rect x="14" y="34" width="212" height="104" rx="10" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.30)"/>
            <text x="28" y="56" fill="#e2e8f0" font-size="11" font-weight="700">🌬️ LES CONSTANTES</text>
            <text x="28" y="76" fill="#94a3b8" font-size="10.2">• Terre, soleil, pluie, saisons</text>
            <text x="28" y="93" fill="#94a3b8" font-size="10.2">• Économie, prix, impôts</text>
            <text x="28" y="110" fill="#94a3b8" font-size="10.2">• Impossible d’avoir 0 hiver</text>
            <text x="28" y="128" fill="#cbd5e1" font-size="9.8" font-weight="600">Mêmes outils pour tous</text>

            <path d="M232 86 L254 86" stroke="#14b8a6" stroke-width="2.2"/><polyline points="248 81 255 86 248 91" fill="none" stroke="#14b8a6" stroke-width="2.2"/>

            <rect x="260" y="34" width="214" height="104" rx="10" fill="rgba(20,184,166,0.13)" stroke="rgba(94,234,212,0.46)"/>
            <text x="274" y="56" fill="#5eead4" font-size="11" font-weight="700">🧭 RÉGLER SA VOILE</text>
            <text x="274" y="76" fill="#f8fafc" font-size="10.2">= Réviser ta philosophie :</text>
            <text x="274" y="93" fill="#e2e8f0" font-size="10.2">• Chercher la cause en soi</text>
            <text x="274" y="110" fill="#e2e8f0" font-size="10.2">• Réfléchir & trier ses idées</text>
            <text x="274" y="128" fill="#5eead4" font-size="10" font-weight="700">Dès aujourd’hui (pas demain)</text>

            <path d="M480 86 L502 86" stroke="#34d399" stroke-width="2.2"/><polyline points="496 81 503 86 496 91" fill="none" stroke="#34d399" stroke-width="2.2"/>

            <rect x="508" y="34" width="198" height="104" rx="10" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.44)"/>
            <text x="522" y="56" fill="#6ee7b7" font-size="11" font-weight="700">🏆 CAP TRANSFORMÉ</text>
            <text x="522" y="76" fill="#e2e8f0" font-size="10.2">Même pays, mêmes prix,</text>
            <text x="522" y="93" fill="#e2e8f0" font-size="10.2">même économie… mais</text>
            <text x="522" y="110" fill="#e2e8f0" font-size="10.2">une vie méconnaissable</text>
            <text x="522" y="128" fill="#34d399" font-size="10" font-weight="700">→ En 6 ans : tout change</text>
        </svg>
    `;

    const SVG_APPLE_VS_CHOCO = `
        <svg class="dp-org-svg" viewBox="0 0 720 156" role="img" aria-label="Une pomme par jour versus une barre chocolatée sur 6 ans">
            <text x="14" y="22" fill="#99f6e4" font-size="12" font-weight="700">🍎 LA RÈGLE DE LA POMME PAR JOUR — CHOIX MINUSCULE, EFFET GÉANT SUR 6 ANS</text>

            <rect x="14" y="34" width="336" height="110" rx="10" fill="rgba(16,185,129,0.11)" stroke="rgba(52,211,153,0.44)"/>
            <text x="30" y="58" fill="#6ee7b7" font-size="11.5" font-weight="700">🍎 1 POMME / JOUR (PETITE DISCIPLINE)</text>
            <text x="30" y="80" fill="#f8fafc" font-size="10.5">• Exemple du père à 88 ans : plein d’énergie,</text>
            <text x="30" y="96" fill="#f8fafc" font-size="10.5">  zéro grave souci de santé, transmis aux enfants</text>
            <text x="30" y="114" fill="#cbd5e1" font-size="10.2">• Pareil pour finances, lectures, communication</text>
            <text x="30" y="133" fill="#34d399" font-size="10.4" font-weight="700">→ Transformation dès le 1er geste simple</text>

            <rect x="370" y="34" width="336" height="110" rx="10" fill="rgba(239,68,68,0.09)" stroke="rgba(248,113,113,0.38)"/>
            <text x="386" y="58" fill="#fca5a5" font-size="11.5" font-weight="700">🍫 1 BARRE CHOCOLATÉE / JOUR (ERREUR)</text>
            <text x="386" y="80" fill="#cbd5e1" font-size="10.5">• Jour 1 : « Je suis en forme, ça ne fait rien »</text>
            <text x="386" y="96" fill="#cbd5e1" font-size="10.5">• Mois 1 : cycle de faiblesse discret enclenché</text>
            <text x="386" y="114" fill="#cbd5e1" font-size="10.2">• « Pourrais, devrais, ne le fais pas / ne le ferai pas »</text>
            <text x="386" y="133" fill="#f87171" font-size="10.4" font-weight="700">→ 6 ans plus tard : désastre évitable</text>
        </svg>
    `;

    const SVG_START_SIMPLE_LADDER = `
        <svg class="dp-org-svg" viewBox="0 0 720 130" role="img" aria-label="Commencer par les gestes faciles avant les grands défis">
            <rect x="12" y="18" width="158" height="94" rx="10" fill="rgba(20,184,166,0.12)" stroke="rgba(94,234,212,0.40)"/>
            <text x="24" y="42" fill="#5eead4" font-size="10.8" font-weight="700">1. RÉVISER SES IDÉES</text>
            <text x="24" y="64" fill="#e2e8f0" font-size="10">Changer de livre et</text>
            <text x="24" y="80" fill="#e2e8f0" font-size="10">de philosophie (pas</text>
            <text x="24" y="96" fill="#99f6e4" font-size="9.6">de pays !)</text>

            <path d="M174 65 L190 65" stroke="#14b8a6" stroke-width="2.2"/>

            <rect x="192" y="18" width="158" height="94" rx="10" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.40)"/>
            <text x="204" y="42" fill="#7dd3fc" font-size="10.8" font-weight="700">2. GESTES FACILES</text>
            <text x="204" y="64" fill="#e2e8f0" font-size="10">Une pomme, une</text>
            <text x="204" y="80" fill="#e2e8f0" font-size="10">marche de 15 min,</text>
            <text x="204" y="96" fill="#7dd3fc" font-size="9.6">10 pages par jour</text>

            <path d="M354 65 L370 65" stroke="#38bdf8" stroke-width="2.2"/>

            <rect x="372" y="18" width="158" height="94" rx="10" fill="rgba(245,158,11,0.12)" stroke="rgba(251,191,36,0.40)"/>
            <text x="384" y="42" fill="#fcd34d" font-size="10.8" font-weight="700">3. GRANDS DÉFIS</text>
            <text x="384" y="64" fill="#e2e8f0" font-size="10">Finances, métier,</text>
            <text x="384" y="80" fill="#e2e8f0" font-size="10">influence, gestion</text>
            <text x="384" y="96" fill="#fde68a" font-size="9.6">devenus accessibles</text>

            <path d="M534 65 L550 65" stroke="#34d399" stroke-width="2.2"/>

            <rect x="552" y="18" width="156" height="94" rx="10" fill="rgba(16,185,129,0.13)" stroke="rgba(52,211,153,0.44)"/>
            <text x="564" y="42" fill="#6ee7b7" font-size="10.8" font-weight="700">4. PROGRÈS CONTINU</text>
            <text x="564" y="64" fill="#e2e8f0" font-size="10">Toujours meilleur</text>
            <text x="564" y="80" fill="#e2e8f0" font-size="10">10 ans plus tard</text>
            <text x="564" y="96" fill="#34d399" font-size="9.6" font-weight="700">→ Vie maîtrisée ✓</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Chapitre 1 / 7',
            readTime: '1 min 15',
            title: 'Ne sois pas un suiveur, sois un étudiant',
            body: `
                <p>Avant même d’apprendre de nouvelles techniques, adopte la bonne posture mentale : <strong>ne sois pas un suiveur, sois un étudiant. Accepte les conseils, mais jamais les ordres.</strong></p>
                <p>Recueille des informations, écoute les autres, analyse ce qu’ils disent et réfléchis-y — si une idée déclenche des questions en toi, elle a de la valeur. Puis, au moment d’agir, assure-toi que <strong>ton action est le fruit de tes propres conclusions</strong>, et non la simple exécution de ce qu’on t’a dicté.</p>
                <div class="dp-org-quote dp-phi-quote">🧩 <strong>Les fondements qui changent tout :</strong> comme dans le sport, la gestion d’une entreprise ou la vie de famille, quelques bases simples appliquées au quotidien — les 5 grandes pièces du puzzle de la vie — suffisent à transformer radicalement ta trajectoire. Et la toute première de ces bases, c’est ta <strong>philosophie personnelle</strong> (ta façon de voir et de penser la vie).</div>
            `,
            diagram: SVG_STUDENT_VS_FOLLOWER
        },
        {
            num: 'Chapitre 2 / 7',
            readTime: '1 min 30',
            title: 'Quitter la liste d’excuses & dépasser l’instinct (l’image de l’oie)',
            body: `
                <p>À 25 ans, sans un sou en banque et harcelé par des factures impayées, il trouvait toutes sortes d’excuses extérieures : la circulation, la météo, son entreprise, un salaire trop bas, l’économie, les taux d’intérêt, les prix trop élevés — ou encore <em>« je suis trop grand, trop petit, trop vieux, issu d’une famille modeste »</em>. Jamais il n’avait pensé que <strong>sa propre façon de penser</strong> pouvait être à la racine du problème !</p>
                <ul class="dp-org-ul">
                    <li><strong>Ce qui te distingue des animaux (l’image de l’oie en hiver) :</strong> quand l’hiver arrive, une oie ne peut voler que vers le sud par pur instinct — même si les conditions au sud sont mauvaises, elle n’a pas le choix. <strong>Toi, en tant qu’être humain, tu peux réfléchir, trier des idées, changer de cap et explorer d’autres directions.</strong></li>
                    <li><strong>Transformer les ressources déjà devant toi :</strong> la terre, le soleil, la pluie, les saisons, tout comme les banques, la monnaie et les écoles, sont déjà là. Le vrai miracle, c’est ce que tu construis avec ces ressources grâce à une philosophie personnelle affûtée.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 3 / 7',
            readTime: '1 min 30',
            title: 'Régler sa voile au lieu de critiquer le vent',
            body: `
                <p><strong>Ta philosophie personnelle agit exactement comme le réglage d’une voile sur un bateau.</strong></p>
                <p>Si tu passes ton temps à critiquer l’économie, les écoles, les entreprises, les taxes, les prix, les voisins ou ta famille, tu fais une erreur énorme : tu critiques les seuls éléments réels avec lesquels tu peux travailler ! Certains finissent avec une liste de reproches si longue qu’il ne leur reste même plus rien à blâmer.</p>
                <p>On ne peut pas commander « 3 printemps, 4 étés et zéro hiver » : les saisons et les lois de la vie sont une constante. À 25 ans, dès qu’il a arrêté d’accuser l’extérieur et commencé à <strong>chercher la source du problème en lui-même</strong>, ses revenus, son compte bancaire et toute sa vie se sont illuminés.</p>
                <div class="dp-org-tip"><strong>⛵ Règle ta voile aujourd’hui :</strong> n’attends ni le mois prochain ni le printemps ! Beaucoup consacrent si peu de temps à réfléchir qu’ils n’ont même pas encore réglé leur voile — et s’étonnent ensuite de l’endroit où le vent les dépose en fin d’année.</div>
            `,
            diagram: SVG_SAIL_SETTING
        },
        {
            num: 'Chapitre 4 / 7',
            readTime: '1 min 30',
            title: 'Une pomme par jour vs une barre de chocolat (l’histoire du père de 88 ans)',
            body: `
                <p>Son père de <strong>88 ans</strong> n’avait jamais eu de gros problème de santé et travaillait toujours avec enthousiasme à la ferme (venant même de forer un nouveau puits tard le soir !). À minuit avant de dormir, sa petite collation simple : <strong>une pomme, quelques biscuits et un verre de jus de pamplemousse</strong> — de bonnes habitudes familiales transmises de génération en génération (mère, enfants, petits-enfants, tous en pleine santé).</p>
                <p>Tout le monde connaît le dicton <em>« une pomme par jour éloigne le médecin »</em>. Alors où est le piège ? <strong>Il est si simple de la manger… qu’il est aussi très simple de ne PAS la manger</strong>, ou de se laisser tenter par une fausse idée : une barre chocolatée par jour à la place !</p>
                <ul class="dp-org-ul">
                    <li><strong>L’effet caché sur 1 mois et 6 ans :</strong> au début on se dit <em>« Je suis en bonne santé aujourd’hui, qu’est-ce que ça change ? »</em> Mais répéter cette petite erreur pendant 1 mois déclenche un cycle de faiblesse — et sur <strong>6 ans</strong>, les dégâts sont énormes. (Les petits bureaux d’école primaire sont petits pour une raison : tu dois grandir et passer au niveau supérieur !)</li>
                    <li><strong>Ta transformation commence aujourd’hui :</strong> choisir une pomme plutôt qu’une barre sucrée aujourd’hui — et faire le même tri dans tes finances, ta communication, ton travail et ton organisation — lance aussitôt une nouvelle vie.</li>
                </ul>
            `,
            diagram: SVG_APPLE_VS_CHOCO
        },
        {
            num: 'Chapitre 5 / 7',
            readTime: '1 min 15',
            title: 'Le piège « Pourrais, devrais, ne le fais pas » & comment tout inverser en 6 ans',
            body: `
                <p>Imagine qu’une simple promenade autour du pâté de maison suffise à rester en forme, et que tu la négliges pendant 6 ans : c’est un désastre assuré. Voici la phrase qui résume presque tous les échecs : <strong>« Je pourrais… je devrais… mais je ne le fais pas ! »</strong></p>
                <ul class="dp-org-ul">
                    <li><strong>Négligence vs Entêtement :</strong> <em>« Je ne le fais pas »</em> révèle souvent de la <strong>négligence</strong> ; <em>« Je ne le ferai pas »</em> révèle de l’<strong>entêtement</strong>. Dans les deux cas, au bout de 5 ans, on se retrouve les poches vides et stressé.</li>
                    <li><strong>Comment tout inverser en 6 ans :</strong> entre 25 et 31 ans, il est passé de fauché à millionnaire. Pourtant, pendant ces 6 ans, le gouvernement était le même, les impôts pareils, les prix stables et les gens pessimistes autour toujours là ! <strong>Qu’est-ce qui a changé ? LUI.</strong> Il a corrigé sa philosophie, changé ses opinions et remplacé ses petites erreurs par des disciplines quotidiennes.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 6 / 7',
            readTime: '1 min 15',
            title: 'Changer de philosophie (pas de pays) & progresser toute sa vie',
            body: `
                <p>Voici l’un des conseils les plus libérateurs de son mentor à 25 ans : <strong>« Tu n’as pas besoin de changer de pays ni de souhaiter vivre sur une autre planète — tu dois réviser ta philosophie ! »</strong></p>
                <p>Au lieu d’attendre un décor idéal, accepte que toute opportunité a ses avantages et ses inconvénients, et cherche simplement <strong>un nouveau livre à lire, un nouveau cours ou une nouvelle idée</strong> pour mieux exploiter ce qui est déjà autour de toi.</p>
                <div class="dp-org-quote dp-phi-quote">🚀 <strong>L’exigence de toute une vie :</strong> ne laisse jamais les gens dire <em>« Ah, tu aurais dû le voir il y a 10 ans quand il était au top »</em>. Travaille sur toi chaque année pour qu’ils disent : <strong>« Je le connaissais il y a 10 ans… mais tu devrais voir ce qu’il est devenu MAINTENANT ! »</strong> Peu importe ton âge ou ton rôle (jeune, parent, salarié, vendeur ou dirigeant), ce chemin t’est grand ouvert.</div>
            `
        },
        {
            num: 'Chapitre 7 / 7',
            readTime: '1 min',
            title: 'Commencer par les gestes faciles avant les grands défis',
            body: `
                <p>Est-ce vraiment aussi simple que de manger une pomme par jour ou de marcher 15 minutes dans son quartier ? <strong>Oui !</strong> Tu n’as pas besoin de démarrer par un exploit gigantesque pour changer de trajectoire.</p>
                <p>Commence volontairement par les <strong>disciplines simples et faciles dès aujourd’hui</strong>. Car pose-toi une question pleine de bon sens : <strong>si tu ne parviens pas à tenir les gestes faciles aujourd’hui, comment pourras-tu gérer les défis complexes de demain ?</strong> Maîtrise le simple maintenant, et le reste suivra naturellement.</p>
            `,
            diagram: SVG_START_SIMPLE_LADDER
        }
    ];

    window.DevPersoPhiloData = {
        id: PHILO_ID,
        title: 'Philosophie Personnelle : Penser par Soi-Même & Régler sa Voile',
        badge: 'Formation complète 10 min · 7 Chapitres · 4 Schémas · 11 Questions',
        summary: 'Être un étudiant (pas un suiveur), quitter les excuses, régler ta voile plutôt que blâmer le vent, choisir la pomme plutôt que la barre chocolatée, sortir du « je pourrais / je devrais » et maîtriser les gestes faciles.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
