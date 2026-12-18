// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : AUTO-PRÉPARATION, AUTONOMIE & EFFET BOULE DE NEIGE
// Lecture ~10 min · 8 Chapitres · 4 Schémas visuels · 12 Questions (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const AUTONOMIE_ID = 'formation-autopreparation-autonomie';

    const QUESTIONS = [
        {
            id: 'aq01', pillar: 'Qui je deviens',
            label: '1. Dans ton travail ou ton quotidien actuel, si tu remplaces « qu’est-ce que je vais obtenir ici ? » par « qui suis-je en train de devenir ici ? », que réalises-tu honnêtement ?',
            hint: 'Ta plus grande valeur ne vient pas seulement de ce que tu gagnes, mais de la personne que tu deviens chaque jour.',
            placeholder: 'Ce que mon quotidien actuel est en train de faire de moi (en positif ou à ajuster) : …'
        },
        {
            id: 'aq02', pillar: 'Test 3+3 Objectifs',
            label: '2. Fais le test de connaissance de soi : écris rapidement tes 3 grands objectifs professionnels à long terme et tes 3 objectifs personnels / familiaux / spirituels les plus importants.',
            hint: 'Ne cherche pas la perfection : écris ce qui te tient sincèrement à cœur dans les deux domaines.',
            placeholder: '3 objectifs pro : …\n3 objectifs perso / famille / spirituel : …'
        },
        {
            id: 'aq03', pillar: 'Alignement & Coûts',
            label: '3. Regarde tes objectifs : sont-ils assez élevés pour te faire grandir (pas trop faciles), et as-tu « calculé les coûts » pour t’assurer qu’ils respectent tes valeurs et ton bonheur ?',
            hint: 'Ne fixe pas la barre trop bas, mais ne fais jamais un compromis qui détruirait ta qualité de vie après coup.',
            placeholder: 'Ce qui mérite d’être rehaussé ou réaligné avec mes vraies valeurs : …'
        },
        {
            id: 'aq04', pillar: 'Auto-Préparation · 3 Étapes',
            label: '4. Choisis UN objectif prioritaire : quelle est ta ressource la plus prometteuse (un contact, un livre, une compétence) — et quelles 2 actions vas-tu préparer AVANT que l’opportunité se présente ?',
            hint: 'Méthode en 3 étapes : 1) Classer ses ressources → 2) Préparer des actions concrètes → 3) Maximiser les chances.',
            placeholder: 'Mon objectif clé & meilleure ressource : …\nMes 2 actions concrètes de préparation : …'
        },
        {
            id: 'aq05', pillar: 'Les 4 « Si » · Essayer',
            label: '5. Quelle est ta « barre à 1 mètre » du moment — ce défi devant lequel tu hésites en te demandant si tu peux y arriver — et comment peux-tu oser faire un premier essai ?',
            hint: 'Que le livre de ta vie raconte tes succès et tes essais, jamais que tu n’as pas essayé.',
            placeholder: 'Ce que je décide d’oser essayer (même imparfaitement) : …'
        },
        {
            id: 'aq06', pillar: 'Les 4 « Si » · Persévérer',
            label: '6. Sur quel projet important as-tu déjà « posé les fondations » sans encore terminer les murs ni le toit — et comment vas-tu persévérer jusqu’au bout ?',
            hint: 'Inutile de persévérer pour toujours, mais persévère jusqu’à l’aboutissement — tout en te souciant sincèrement des autres.',
            placeholder: 'Le projet commencé que je m’engage à mener jusqu’au bout : …'
        },
        {
            id: 'aq07', pillar: 'Autonomie & Parapluie',
            label: '7. Dans quelle situation récente as-tu été pris par surprise faute d’anticipation (le « parapluie oublié ») ou tenté de rejeter la faute sur quelqu’un d’autre (« c’est la faute de John ») ?',
            hint: 'Être autonome, c’est vérifier tôt, communiquer avec ton entourage et assumer 100 % de ce qui impacte ton avenir.',
            placeholder: 'La situation où je reprends 100 % la responsabilité et comment j’anticipe : …'
        },
        {
            id: 'aq08', pillar: 'Récolter sans se plaindre',
            label: '8. Sur quel résultat actuel (revenus, énergie, avancement) as-tu tendance à attendre un « vent favorable » — et comment vas-tu régler ta voile avec le vent actuel (formation, cours, pratique) ?',
            hint: 'Tu ne contrôles pas les saisons ni le vent, mais tu contrôles totalement ton apprentissage et ta valeur.',
            placeholder: 'Ce dont j’arrête de me plaindre et l’effort concret que je choisis à la place : …'
        },
        {
            id: 'aq09', pillar: 'Habitude perdue',
            label: '9. Quelle bonne habitude bénéfique avais-tu avant (marcher chaque jour, lire, bien préparer tes journées…) et as-tu laissée glisser ? Comment la reprendre dès cette semaine ?',
            hint: 'Si une bonne habitude a disparu, reprends-la vite ; si une mauvaise habitude ne t’apporte rien, abandonne-la.',
            placeholder: 'La bonne habitude que je relance et son créneau simple : …'
        },
        {
            id: 'aq10', pillar: 'Succès vs Échec',
            label: '10. Quelle est LA petite discipline « facile à faire… mais aussi facile à ne pas faire » qui changerait tout sur 1 an — et quelle petite erreur quotidienne silencieuse arrêtes-tu dès aujourd’hui ?',
            hint: 'Succès = quelques disciplines simples répétées chaque jour. Échec = quelques erreurs de jugement répétées en silence.',
            placeholder: 'Ma discipline simple à ne plus jamais sauter : …\nLa petite erreur silencieuse que j’arrête : …'
        },
        {
            id: 'aq11', pillar: 'Effet Boule de Neige',
            label: '11. Le matin, as-tu parfois tendance à dormir pour éviter la journée plutôt que pour te recharger — et quel premier petit succès concret peux-tu planifier demain pour lancer l’effet boule de neige ?',
            hint: 'Un premier succès nourrit ton ambition, crée de l’énergie et donne envie d’enchaîner le suivant.',
            placeholder: 'Le premier petit succès motivant que je vais décrocher demain : …'
        },
        {
            id: 'aq12', pillar: 'Action de préparation',
            label: '12. Quelle est LA première action d’auto-préparation (15 à 30 minutes) que tu vas faire dès aujourd’hui pour être prêt pour demain ?',
            hint: 'Prépare demain en accomplissant avec sérieux ce qui est à ta portée aujourd’hui.',
            placeholder: 'Mon action concrète d’auto-préparation aujourd’hui : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (THÈME INDIGO SAPHIR & ARGENT)
    // ----------------------------------------------------------------------
    const SVG_PREP_3_STEPS = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="La méthode d'auto-préparation en 3 étapes concrètes">
            <text x="14" y="22" fill="#c7d2fe" font-size="12" font-weight="700">📋 MÉTHODE D’AUTO-PRÉPARATION EN 3 ÉTAPES (1 FEUILLE PAR OBJECTIF MAJEUR)</text>

            <rect x="14" y="34" width="214" height="102" rx="10" fill="rgba(99,102,241,0.12)" stroke="rgba(129,140,248,0.40)"/>
            <text x="28" y="56" fill="#a5b4fc" font-size="11.2" font-weight="700">1. ÉVALUER SES RESSOURCES</text>
            <text x="28" y="76" fill="#e2e8f0" font-size="10.2">D’où viendra l’opportunité ?</text>
            <text x="28" y="92" fill="#cbd5e1" font-size="10">(réseau, livre, réflexion…)</text>
            <text x="28" y="114" fill="#c7d2fe" font-size="10" font-weight="600">Classe : Sûre · Possible · Risquée</text>

            <path d="M234 85 L254 85" stroke="#818cf8" stroke-width="2.2"/><polyline points="248 80 255 85 248 90" fill="none" stroke="#818cf8" stroke-width="2.2"/>

            <rect x="258" y="34" width="210" height="102" rx="10" fill="rgba(59,130,246,0.12)" stroke="rgba(96,165,250,0.40)"/>
            <text x="272" y="56" fill="#93c5fd" font-size="11.2" font-weight="700">2. PRÉPARER SES ACTIONS</text>
            <text x="272" y="76" fill="#e2e8f0" font-size="10.2">Découpe en étapes claires</text>
            <text x="272" y="92" fill="#cbd5e1" font-size="10">pour les pistes les plus sûres</text>
            <text x="272" y="114" fill="#93c5fd" font-size="10" font-weight="600">Ex : préparer données & énergie</text>

            <path d="M474 85 L494 85" stroke="#34d399" stroke-width="2.2"/><polyline points="488 80 495 85 488 90" fill="none" stroke="#34d399" stroke-width="2.2"/>

            <rect x="498" y="34" width="208" height="102" rx="10" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.42)"/>
            <text x="512" y="56" fill="#6ee7b7" font-size="11.2" font-weight="700">3. MAXIMISER LES CHANCES</text>
            <text x="512" y="76" fill="#e2e8f0" font-size="10.2">« Comment accélérer et</text>
            <text x="512" y="92" fill="#cbd5e1" font-size="10">augmenter la probabilité ? »</text>
            <text x="512" y="114" fill="#34d399" font-size="10" font-weight="700">→ Opportunité saisie à 100 %</text>
        </svg>
    `;

    const SVG_4_IFS = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="Les 4 Si qui donnent un sens à la vie">
            <text x="14" y="22" fill="#c7d2fe" font-size="12" font-weight="700">✨ LES 4 « SI » QUI DONNENT UN VRAI SENS À TA VIE</text>

            <rect x="14" y="34" width="166" height="100" rx="10" fill="rgba(99,102,241,0.12)" stroke="rgba(129,140,248,0.40)"/>
            <text x="26" y="56" fill="#a5b4fc" font-size="11" font-weight="700">1. SI TU APPRENDS</text>
            <text x="26" y="76" fill="#e2e8f0" font-size="10">Rien n’est pire que</text>
            <text x="26" y="92" fill="#cbd5e1" font-size="10">l’ignorance : apprends</text>
            <text x="26" y="108" fill="#cbd5e1" font-size="10">de toi & des autres.</text>
            <text x="26" y="125" fill="#818cf8" font-size="9.6" font-weight="600">Curiosité continue</text>

            <rect x="189" y="34" width="166" height="100" rx="10" fill="rgba(56,189,248,0.11)" stroke="rgba(56,189,248,0.40)"/>
            <text x="201" y="56" fill="#7dd3fc" font-size="11" font-weight="700">2. SI TU ESSAIES</text>
            <text x="201" y="76" fill="#e2e8f0" font-size="10">La barre à 1 mètre :</text>
            <text x="201" y="92" fill="#cbd5e1" font-size="10">recule, cours et saute !</text>
            <text x="201" y="108" fill="#cbd5e1" font-size="10">Réessaie autrement.</text>
            <text x="201" y="125" fill="#38bdf8" font-size="9.6" font-weight="600">Oser tenter</text>

            <rect x="364" y="34" width="166" height="100" rx="10" fill="rgba(245,158,11,0.11)" stroke="rgba(251,191,36,0.40)"/>
            <text x="376" y="56" fill="#fcd34d" font-size="11" font-weight="700">3. SI TU PERSÉVÈRES</text>
            <text x="376" y="76" fill="#e2e8f0" font-size="10">Ne pose pas juste des</text>
            <text x="376" y="92" fill="#cbd5e1" font-size="10">fondations : monte les</text>
            <text x="376" y="108" fill="#cbd5e1" font-size="10">murs & finis le toit !</text>
            <text x="376" y="125" fill="#fde68a" font-size="9.6" font-weight="600">Aller au bout</text>

            <rect x="539" y="34" width="167" height="100" rx="10" fill="rgba(236,72,153,0.11)" stroke="rgba(244,114,182,0.40)"/>
            <text x="551" y="56" fill="#f9a8d4" font-size="11" font-weight="700">4. SI TU TE SOUCIES</text>
            <text x="551" y="76" fill="#e2e8f0" font-size="10">La compassion vraie</text>
            <text x="551" y="92" fill="#cbd5e1" font-size="10">envers les autres crée</text>
            <text x="551" y="108" fill="#cbd5e1" font-size="10">des résultats durables.</text>
            <text x="551" y="125" fill="#f472b6" font-size="9.6" font-weight="600">Cœur & impact</text>
        </svg>
    `;

    const SVG_SUCCESS_VS_FAILURE = `
        <svg class="dp-org-svg" viewBox="0 0 720 158" role="img" aria-label="Formule du Succès versus Formule de l'Échec">
            <text x="14" y="22" fill="#c7d2fe" font-size="11.8" font-weight="700">⚖️ LE PARADOXE : « CE QUI EST FACILE À FAIRE EST AUSSI FACILE À NE PAS FAIRE »</text>

            <rect x="14" y="34" width="336" height="112" rx="10" fill="rgba(16,185,129,0.11)" stroke="rgba(52,211,153,0.42)"/>
            <text x="30" y="58" fill="#6ee7b7" font-size="11.8" font-weight="700">✅ FORMULE DU SUCCÈS</text>
            <text x="30" y="80" fill="#f8fafc" font-size="10.8">Quelques disciplines simples, bien choisies,</text>
            <text x="30" y="96" fill="#f8fafc" font-size="10.8">pratiquées chaque jour sans négligence.</text>
            <text x="30" y="120" fill="#34d399" font-size="10.4" font-weight="700">→ « Pendant 6 ans, je n’ai pas oublié les actions simples »</text>

            <rect x="370" y="34" width="336" height="112" rx="10" fill="rgba(239,68,68,0.09)" stroke="rgba(248,113,113,0.38)"/>
            <text x="386" y="58" fill="#fca5a5" font-size="11.8" font-weight="700">❌ FORMULE DE L’ÉCHEC</text>
            <text x="386" y="80" fill="#cbd5e1" font-size="10.8">Quelques petites erreurs de jugement</text>
            <text x="386" y="96" fill="#cbd5e1" font-size="10.8">répétées chaque jour (sans douleur immédiate).</text>
            <text x="386" y="120" fill="#f87171" font-size="10.4" font-weight="700">→ Dérive silencieuse : 10 ans plus tard, vie non choisie</text>
        </svg>
    `;

    const SVG_SNOWBALL_LOOP = `
        <svg class="dp-org-svg" viewBox="0 0 720 132" role="img" aria-label="La spirale de l'effet boule de neige du renforcement positif">
            <rect x="12" y="18" width="158" height="96" rx="10" fill="rgba(99,102,241,0.12)" stroke="rgba(129,140,248,0.40)"/>
            <text x="24" y="42" fill="#a5b4fc" font-size="10.8" font-weight="700">1. PRÉPARATION</text>
            <text x="24" y="64" fill="#e2e8f0" font-size="10">Tu fais les petites</text>
            <text x="24" y="80" fill="#e2e8f0" font-size="10">actions à ta portée</text>
            <text x="24" y="96" fill="#c7d2fe" font-size="9.5">chaque jour.</text>

            <path d="M174 66 L190 66" stroke="#818cf8" stroke-width="2.2"/>

            <rect x="192" y="18" width="158" height="96" rx="10" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.40)"/>
            <text x="204" y="42" fill="#7dd3fc" font-size="10.8" font-weight="700">2. PREMIER SUCCÈS</text>
            <text x="204" y="64" fill="#e2e8f0" font-size="10">Tes efforts portent</text>
            <text x="204" y="80" fill="#e2e8f0" font-size="10">des fruits concrets</text>
            <text x="204" y="96" fill="#7dd3fc" font-size="9.5">(renforcement positif).</text>

            <path d="M354 66 L370 66" stroke="#38bdf8" stroke-width="2.2"/>

            <rect x="372" y="18" width="158" height="96" rx="10" fill="rgba(245,158,11,0.12)" stroke="rgba(251,191,36,0.40)"/>
            <text x="384" y="42" fill="#fcd34d" font-size="10.8" font-weight="700">3. ÉNERGIE & ÉLAN</text>
            <text x="384" y="64" fill="#e2e8f0" font-size="10">Ton ambition grandit,</text>
            <text x="384" y="80" fill="#e2e8f0" font-size="10">tu te lèves avant</text>
            <text x="384" y="96" fill="#fde68a" font-size="9.5">même le réveil !</text>

            <path d="M534 66 L550 66" stroke="#34d399" stroke-width="2.2"/>

            <rect x="552" y="18" width="156" height="96" rx="10" fill="rgba(16,185,129,0.13)" stroke="rgba(52,211,153,0.44)"/>
            <text x="564" y="42" fill="#6ee7b7" font-size="10.8" font-weight="700">4. BOULE DE NEIGE</text>
            <text x="564" y="64" fill="#e2e8f0" font-size="10">Tes disciplines</text>
            <text x="564" y="80" fill="#e2e8f0" font-size="10">deviennent naturelles</text>
            <text x="564" y="96" fill="#34d399" font-size="9.6" font-weight="700">→ Succès en chaîne !</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Chapitre 1 / 8',
            readTime: '1 min 15',
            title: 'Autodirection positive : devenir la personne capable de tes objectifs',
            body: `
                <p>L’auto-préparation commence par une règle simple : <strong>sois prêt pour demain en accomplissant tout ce que tu peux aujourd’hui.</strong></p>
                <p>Fixe-toi des objectifs qui te poussent à te dépasser. Car la plus grande récompense de la vie ne réside pas dans ce que tu obtiens, mais dans <strong>ce que tu deviens</strong>. Au travail, la vraie question n’est donc pas <em>« Qu’est-ce que je vais obtenir ici ? »</em> mais <strong>« Qui suis-je en train de devenir ici ? »</strong></p>
                <div class="dp-org-quote dp-aut-quote">🧭 <strong>Les 2 piliers d’une autodirection positive :</strong><br>1. <strong>La connaissance de soi :</strong> comprendre clairement qui tu es et ce que tu veux accomplir.<br>2. <strong>La préparation personnelle :</strong> te préparer à saisir les opportunités <em>avant même qu’elles ne se présentent</em>. Car à quoi sert une belle opportunité si tu n’es pas prêt à la saisir ? Elle passe devant toi sans rien t’apporter.</div>
            `
        },
        {
            num: 'Chapitre 2 / 8',
            readTime: '1 min 30',
            title: 'Le test des 3+3 objectifs & les 2 règles pour bien les choisir',
            body: `
                <p>Pour clarifier ta direction en quelques minutes, fais le <strong>test de connaissance de soi</strong> (en écrivant spontanément, sans trop hésiter) :</p>
                <ul class="dp-org-ul">
                    <li><strong>Tes 3 grands objectifs professionnels à long terme :</strong> un gros client à convaincre, une vente majeure, une promotion, un partenariat ou un projet qui demande du temps.</li>
                    <li><strong>Tes 3 objectifs personnels & spirituels majeurs :</strong> passer plus de vrai temps avec tes enfants, éteindre la télé pendant les repas pour de vraies conversations, consacrer du temps de qualité à ton conjoint, planifier enfin de vraies vacances en famille, ou nourrir ta vie spirituelle.</li>
                </ul>
                <p>Visualise ensuite ce que ta vie deviendrait une fois ces objectifs atteints, et passe-les au crible : <em>Me correspondent-ils vraiment ? Les veux-je sincèrement ? Sont-ils positifs ? Méritent-ils les efforts ? Sont-ils alignés avec mes valeurs ?</em> Sinon, ajuste ta liste en respectant <strong>2 règles d’or</strong> :</p>
                <ul class="dp-org-ul">
                    <li><strong>1. Ne fixe pas tes objectifs trop bas :</strong> évite les endroits où réussir est trop facile — choisis des contextes exigeants qui t’obligent à apprendre et grandir.</li>
                    <li><strong>2. Ne fais pas de compromis (« calcule les coûts ») :</strong> si atteindre un but t’appauvrit intérieurement, te fait trahir tes principes ou détruit ta qualité de vie après coup, alors cela ne vaut pas la peine.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 3 / 8',
            readTime: '1 min 30',
            title: 'La méthode d’Auto-Préparation en 3 étapes concrètes',
            body: `
                <p>L’auto-préparation apporte deux bénéfices immédiats : <strong>1) elle te rapproche de tes objectifs chaque jour</strong>, et <strong>2) ton action nourrit ton ambition</strong> (une ambition non nourrie par l’action finit par s’éteindre et te faire stagner). Voici la méthode en 3 étapes sur papier (une feuille par objectif majeur) :</p>
                <ul class="dp-org-ul">
                    <li><strong>Étape 1 — Analyser et classer tes ressources :</strong> d’où viendra la prochaine opportunité (réseau/collègues, le livre qui attend sur ton étagère, ou un temps de réflexion calme) ? Note l’objectif en haut de la feuille, liste toutes tes ressources possibles et classe-les : <em>option sûre, possibilité raisonnable, ou risque élevé</em>.</li>
                    <li><strong>Étape 2 — Définir tes actions de préparation :</strong> attaque d’abord les ressources les plus prometteuses et découpe la préparation en étapes concrètes. Exemple : tu déjeunes avec un ami qui est le mentor du client que tu vises → maîtrise parfaitement tes chiffres, tes idées et arrive avec une énergie si solide qu’il aura naturellement envie de te recommander !</li>
                    <li><strong>Étape 3 — Maximiser les chances de réussite :</strong> pose-toi sans relâche la question : <em>« Comment accélérer et augmenter la probabilité que cette opportunité aboutisse ? »</em> Tu te construis ainsi un vrai réservoir d’idées, de connaissances et d’expériences.</li>
                </ul>
            `,
            diagram: SVG_PREP_3_STEPS
        },
        {
            num: 'Chapitre 4 / 8',
            readTime: '1 min 15',
            title: 'Les 4 « Si » qui donnent un sens profond à la vie',
            body: `
                <p>Une vie qui en vaut vraiment la peine repose sur quatre engagements très simples — <strong>les 4 « Si »</strong> :</p>
                <ul class="dp-org-ul">
                    <li><strong>1. La vie a du sens si tu APPRENDS :</strong> rien n’est pire que l’ignorance. Tire des leçons de tes expériences et observe celles des autres.</li>
                    <li><strong>2. La vie a du sens si tu ESSAIES :</strong> mets tes compétences à l’épreuve ! Si tu places une <strong>barre à 1 mètre</strong> devant des enfants, certains disent « je peux », d’autres « je ne peux pas », d’autres « je ne sais pas ». Comment savoir si tu ne tentes pas ? Recule, cours et saute ! Même si tu rates, tu peux réessayer autrement. Que le livre de ta vie raconte tes succès et tes échecs — <strong>jamais que tu n’as pas essayé</strong>.</li>
                    <li><strong>3. La vie a du sens si tu PERSÉVÈRES :</strong> pas indéfiniment, mais <em>jusqu’à atteindre ton objectif</em>. Ne sois pas ce constructeur qui pose des fondations un peu partout sans jamais monter un seul mur ni poser un seul toit !</li>
                    <li><strong>4. La vie a du sens si tu TE SOUCIES DES AUTRES :</strong> la vraie compassion est une force puissante ; quand tu te préoccupes sincèrement du bien des autres, tu accomplis des choses extraordinaires.</li>
                </ul>
            `,
            diagram: SVG_4_IFS
        },
        {
            num: 'Chapitre 5 / 8',
            readTime: '1 min 30',
            title: 'L’Autonomie : assumer 100 % de sa vie (le parapluie & « John »)',
            body: `
                <p>Après l’autodirection, le deuxième grand moteur de l’ambition est <strong>l’autonomie</strong> : assumer que ta situation actuelle est le résultat direct de tes choix passés, et compter sur toi-même (ce qui n’empêche pas de collaborer avec d’autres !).</p>
                <ul class="dp-org-ul">
                    <li><strong>L’exemple du parapluie :</strong> certains psychologues rappellent que si tu te fais tremper par une averse, c’est parce que tu as choisi de sortir sans parapluie ! Ne pas anticiper (finances, travail, relations) est aussi une décision. En te préparant, tu inverses la tendance.</li>
                    <li><strong>L’exemple du rapport et de « John » :</strong> dire à ton patron <em>« Ce n’est pas ma faute, John n’a pas fait sa part »</em> ne change rien — lui voit simplement que le rapport n’est pas prêt ! Être responsable, c’est vérifier tôt l’avancement de ton équipe (<em>« Comment avances-tu ? As-tu besoin d’aide ? »</em>) et agir à temps si quelqu’un ne suit pas, au lieu d’attendre le matin de la date limite.</li>
                    <li><strong>Arrêter de croiser les doigts & récolter sans se plaindre :</strong> tu ne contrôles ni le vent, ni les saisons, ni les étoiles — mais tu contrôles tes cours du soir, ton apprentissage et ta capacité à devenir 2 ou 3 fois plus précieux. Accepte ta récolte sans blâmer ton employeur ni les circonstances : <strong>quand tu changes, tout change</strong>.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 6 / 8',
            readTime: '1 min 15',
            title: 'Le Renforcement Positif : faire grandir ses bonnes habitudes',
            body: `
                <p>Chaque fois que tes efforts de préparation débouchent sur un vrai résultat, il se passe un phénomène puissant : <strong>le succès renforce tes bonnes disciplines</strong> (c’est ce que les psychologues appellent le <em>renforcement positif</em>).</p>
                <p>C’est le même principe partout : récompenser un chiot qui sort correctement, féliciter un enfant qui franchit une étape ou ramène de bonnes notes, ou récompenser les orques entraînées à coopérer. Plus tes actions créent de valeur, plus les récompenses concrètes (revenus, sécurité, sérénité) grandissent — et confirment que tu es sur la bonne voie.</p>
                <div class="dp-org-tip"><strong>🔄 Vérifier tes habitudes :</strong> garde et renforce ce qui fonctionne ; modifie ou abandonne ce qui ne produit rien. Si tu as laissé filer une bonne habitude (marcher autour du pâté de maison, lire chaque jour), <strong>reprends-la immédiatement</strong>. N’attends pas un vent favorable : apprends à régler ta voile avec le vent qui souffle aujourd’hui.</div>
            `
        },
        {
            num: 'Chapitre 7 / 8',
            readTime: '1 min 30',
            title: 'La Formule du Succès vs la Formule de l’Échec (le piège du « facile »)',
            body: `
                <p>Devenir libre financièrement en quelques années (ex. millionnaire à 31 ans après 6 ans d’efforts tôt le matin et tard le soir) est <em>simple</em> au sens où c’est parfaitement réalisable. Alors pourquoi tant de gens n’y arrivent-ils pas ? Réponse en une phrase : <strong>« Ce qui est facile à faire est aussi facile à ne PAS faire. »</strong></p>
                <ul class="dp-org-ul">
                    <li><strong>La Formule du Succès :</strong> quelques disciplines simples, bien choisies, pratiquées chaque jour. En une phrase : <em>« Pendant 6 ans, je n’ai pas négligé d’accomplir les actions simples que je pouvais faire. »</em></li>
                    <li><strong>La Formule de l’Échec :</strong> quelques petites erreurs de jugement répétées chaque jour.</li>
                    <li><strong>Pourquoi l’échec est si sournois :</strong> une mauvaise habitude ne provoque jamais de catastrophe le 1er jour, la 1re semaine ou le 1er mois ! Si un drame arrivait au bout de 7 jours, tout le monde corrigerait tout de suite. Elle agit en silence, te déviant d’un millimètre chaque jour jusqu’à t’amener 10 ans plus tard dans une vie que tu n’as jamais choisie. La cause n°1 ? <strong>La simple négligence.</strong></li>
                </ul>
            `,
            diagram: SVG_SUCCESS_VS_FAILURE
        },
        {
            num: 'Chapitre 8 / 8',
            readTime: '1 min 15',
            title: 'L’Effet Boule de Neige : se lever avant même que le réveil sonne',
            body: `
                <p>Le deuxième grand avantage du renforcement positif est spectaculaire : <strong>voir tes actions réussir fabrique de l’énergie neuve</strong> pour accomplir encore davantage !</p>
                <p>Observe le <strong>test du réveil matin</strong> : quand tu négliges ce qui compte, te lever est pénible et tu négocies <em>« 5 minutes de plus, ça ne change rien »</em> (faux : <strong>chaque action compte</strong>). Comprends bien la différence entre <strong>te reposer pour recharger tes batteries</strong> et <strong>te reposer pour fuir ta journée</strong>.</p>
                <div class="dp-org-quote dp-aut-quote">❄️ <strong>L’effet boule de neige :</strong> quand tu es enthousiaste pour ce que tu construis, tu te lèves parfois <strong>avant même que le réveil ne sonne</strong> ! Tes succès nourrissent ton ambition → ton ambition booste ton énergie → et bientôt les disciplines qui te semblaient difficiles au départ deviennent naturellement ta philosophie de vie.</div>
            `,
            diagram: SVG_SNOWBALL_LOOP
        }
    ];

    window.DevPersoAutonomieData = {
        id: AUTONOMIE_ID,
        title: 'Auto-Préparation, Autonomie & Effet Boule de Neige',
        badge: 'Formation complète 10 min · 8 Chapitres · 4 Schémas · 12 Questions',
        summary: 'Te préparer avant les opportunités (3 étapes), faire le test des 3+3 objectifs, vivre les 4 « Si », assumer ton autonomie totale sans blâmer les autres, et déclencher le renforcement positif & la formule du succès.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
