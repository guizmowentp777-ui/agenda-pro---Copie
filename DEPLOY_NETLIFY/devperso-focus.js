// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : CONCENTRATION PROFONDE & PRODUCTIVITÉ D’EXÉCUTION
// Lecture ~10 min · 8 Chapitres · 4 Schémas visuels · 12 Questions (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const FOCUS_ID = 'formation-concentration-productivite';

    const QUESTIONS = [
        {
            id: 'fq01', pillar: 'Présence totale',
            label: '1. À quel moment de ta journée te surprends-tu à « tout mélanger » (penser au travail sous la douche ou en repos, ou rêver de pause pendant que tu travailles) ?',
            hint: '« Où que tu sois, sois là » : sépare franchement tes vrais moments de vie et tes vrais blocs de concentration.',
            placeholder: 'Le moment où mon esprit est ailleurs et comment je vais corriger ça : …'
        },
        {
            id: 'fq02', pillar: 'Majeur vs Lapins',
            label: '2. Quelles sont les « petites tâches lapins » qui se multiplient dans ta journée et t’empêchent de commencer par ta tâche la plus importante ?',
            hint: 'Ne confonds pas rester occupé (mouvement) et avancer vraiment (réussite). Commence toujours par la tâche majeure.',
            placeholder: 'Mes petites tâches qui se multiplient : …\nLa vraie tâche majeure à attaquer d’abord : …'
        },
        {
            id: 'fq03', pillar: 'Blocs 2–3h & 2 Min',
            label: '3. Quel bloc de 2 heures sans téléphone ni notifications peux-tu verrouiller cette semaine pour ta tâche majeure — et quelles petites urgences de moins de 2 minutes vas-tu régler en temps réel ?',
            hint: 'Les grands résultats naissent de blocs calmes ininterrompus, sans laisser les micro-tâches s’empiler.',
            placeholder: 'Mon bloc protégé de 2h (jour + horaire) : …\nPetites choses de < 2 min à faire sur le coup : …'
        },
        {
            id: 'fq04', pillar: 'Spécialisation & Équipe',
            label: '4. Si tu arrêtais d’être un « touche-à-tout » pour devenir vraiment excellent dans UN seul domaine précis cette année, lequel choisirais-tu — et quel entourage, coach ou équipe peut te pousser vers le haut ?',
            hint: 'L’esprit va vers sa pensée dominante. Devenir très bon dans un seul domaine t’ouvre ensuite toutes les portes.',
            placeholder: 'Mon domaine clé n°1 : …\nMentor, coach ou équipe avec qui progresser : …'
        },
        {
            id: 'fq05', pillar: 'Gyroscope monotâche',
            label: '5. Qu’est-ce qui coupe le plus souvent ton attention au bout de quelques secondes — et quel réflexe concret vas-tu utiliser pour revenir aussitôt sur une seule tâche (comme un gyroscope) ?',
            hint: 'Le multitâche détruit l’efficacité (l’attention moyenne tombe à 45 secondes). Reviens calmement sur ta tâche unique.',
            placeholder: 'Ma distraction n°1 : …\nMon réflexe pour revenir immédiatement en monotâche : …'
        },
        {
            id: 'fq06', pillar: 'Heures calmes & Rythme',
            label: '6. Quel créneau calme (1 heure plus tôt le matin, heure du déjeuner ou fin de journée au calme) peut te faire gagner 3 heures de travail agité — et sur quelle tâche peux-tu accélérer nettement le rythme ?',
            hint: '1 heure de calme absolu vaut 3 heures dans le bruit — et un rythme vif (comme une courte échéance) multiplie tes résultats.',
            placeholder: 'Mon créneau calme stratégique (1h = 3h) : …\nLa tâche sur laquelle je vais accélérer le rythme : …'
        },
        {
            id: 'fq07', pillar: 'Forces & Skieur',
            label: '7. Dans quelles activités es-tu déjà le plus fort — et quelle compétence clé, si tu t’y améliorais nettement (comme le skieur qui fait 15 descentes au lieu de 5), doublerait ta productivité ?',
            hint: 'Fais plus souvent ce dans quoi tu excelles, et entraîne-toi à devenir plus rapide dans ta tâche principale.',
            placeholder: 'Ce dans quoi je suis le meilleur : …\nLa compétence principale à perfectionner : …'
        },
        {
            id: 'fq08', pillar: 'Lots, Équipe & Tri',
            label: '8. Quelles tâches répétitives peux-tu regrouper en un seul lot, faire en coopération avec quelqu’un, ou carrément ÉLIMINER parce qu’elles ont une faible valeur ?',
            hint: 'Le plus grand gain de temps n’est pas d’accélérer l’inutile, mais de le regrouper, déléguer ou supprimer complètement.',
            placeholder: 'À regrouper par lots : …\nÀ faire à plusieurs / déléguer / éliminer : …'
        },
        {
            id: 'fq09', pillar: 'Mise au point continue',
            label: '9. Si quelqu’un te demandait par surprise en plein milieu de journée : « Est-ce que ce que tu fais en ce moment est l’utilisation la plus utile de ton temps ? », que devrais-tu changer pour répondre OUI sans hésiter ?',
            hint: 'Comme le photographe qui refait sans cesse la mise au point, recentre-toi plusieurs fois par jour sur ta cible n°1.',
            placeholder: 'Ce qui me fait dévier en journée et mon habitude de recentrage : …'
        },
        {
            id: 'fq10', pillar: 'Expérience de la chaise',
            label: '10. Face à quel obstacle récent t’es-tu bloqué ou éparpillé — et quelle destination précise dois-tu clarifier pour que ton cerveau contourne naturellement cet obstacle ?',
            hint: 'Ne compte pas seulement tes pas : assure-toi que tes efforts te rapprochent d’une destination parfaitement claire.',
            placeholder: 'L’obstacle qui m’a freiné : …\nMa destination claire et précise : …'
        },
        {
            id: 'fq11', pillar: 'Solitude stratégique',
            label: '11. Quand vas-tu t’offrir un vrai moment de solitude calme (loin du bruit, en nature ou au calme, « hors de portée ») pour faire le point sur ton passé et dessiner sereinement ton avenir ?',
            hint: 'La solitude choisie recharge la clarté mentale et permet de prendre des décisions sages.',
            placeholder: 'Mon prochain moment de calme en solo (date, lieu, durée) : …'
        },
        {
            id: 'fq12', pillar: 'Action immédiate',
            label: '12. Quelle est LA règle ou action n°1 de cette formation que tu vas mettre en pratique dès aujourd’hui (ou demain matin) pour passer en concentration profonde ?',
            hint: 'Choisis une action simple et mesurable à exécuter tout de suite.',
            placeholder: 'Mon action focus n°1 dès aujourd’hui : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (THÈME LASER FOCUS · ROUGE CARMIN & CUIVRE)
    // ----------------------------------------------------------------------
    const SVG_RABBITS_AND_2MIN = `
        <svg class="dp-org-svg" viewBox="0 0 720 162" role="img" aria-label="Tâche majeure en bloc protégé et règle des 2 minutes versus piège des petites tâches">
            <rect x="10" y="12" width="218" height="138" rx="10" fill="rgba(239,68,68,0.09)" stroke="rgba(248,113,113,0.36)"/>
            <text x="24" y="36" fill="#fca5a5" font-size="11.5" font-weight="700">🐇 PIÈGE DES PETITES TÂCHES</text>
            <text x="24" y="60" fill="#cbd5e1" font-size="10.6">• Comme des lapins : plus tu</text>
            <text x="24" y="76" fill="#cbd5e1" font-size="10.6">  en fais, plus il en apparaît</text>
            <text x="24" y="96" fill="#cbd5e1" font-size="10.6">• Le soir arrive : tu as été</text>
            <text x="24" y="112" fill="#cbd5e1" font-size="10.6">  très occupé… pour rien</text>
            <text x="24" y="136" fill="#f87171" font-size="10.5" font-weight="700">❌ Mouvement ≠ Réussite</text>

            <path d="M234 81 L254 81" stroke="#f97316" stroke-width="2.2"/><polyline points="248 76 255 81 248 86" fill="none" stroke="#f97316" stroke-width="2.2"/>

            <rect x="258" y="12" width="232" height="138" rx="10" fill="rgba(249,115,22,0.12)" stroke="rgba(251,146,60,0.48)"/>
            <text x="272" y="36" fill="#fdba74" font-size="11.5" font-weight="700">🎯 1. TÂCHE MAJEURE D’ABORD</text>
            <text x="272" y="60" fill="#f8fafc" font-size="10.6">• Blocs calmes de 2 à 3 heures</text>
            <text x="272" y="78" fill="#f8fafc" font-size="10.6">• Téléphone débranché / coupé</text>
            <text x="272" y="96" fill="#f8fafc" font-size="10.6">• Une seule cible jusqu’au bout</text>
            <text x="272" y="114" fill="#f8fafc" font-size="10.6">• Petites tâches nettoyées APRÈS</text>
            <text x="272" y="136" fill="#fb923c" font-size="10.5" font-weight="700">✅ Ex : 4–5 livres écrits / an</text>

            <path d="M496 81 L516 81" stroke="#34d399" stroke-width="2.2"/><polyline points="510 76 517 81 510 86" fill="none" stroke="#34d399" stroke-width="2.2"/>

            <rect x="520" y="12" width="190" height="138" rx="10" fill="rgba(16,185,129,0.10)" stroke="rgba(52,211,153,0.40)"/>
            <text x="534" y="36" fill="#6ee7b7" font-size="11.5" font-weight="700">⚡ FILTRE « 2 MIN »</text>
            <text x="534" y="60" fill="#e2e8f0" font-size="10.6">Urgent + inévitable +</text>
            <text x="534" y="76" fill="#e2e8f0" font-size="10.6">moins de 2 minutes ?</text>
            <text x="534" y="98" fill="#6ee7b7" font-size="10.6" font-weight="600">→ Fais-le tout de suite</text>
            <text x="534" y="116" fill="#cbd5e1" font-size="10.4">(sans le stocker) puis</text>
            <text x="534" y="134" fill="#34d399" font-size="10.4" font-weight="700">reviens sur ta majeure !</text>
        </svg>
    `;

    const SVG_VELOCITY_ENGINE = `
        <svg class="dp-org-svg" viewBox="0 0 720 170" role="img" aria-label="Les 7 leviers pour multiplier ta vitesse et ta productivité">
            <text x="14" y="23" fill="#fca5a5" font-size="12" font-weight="700">🚀 LES 7 ACCÉLÉRATEURS DE PRODUCTIVITÉ D’EXÉCUTION</text>

            <rect x="14" y="34" width="166" height="58" rx="8" fill="rgba(239,68,68,0.12)" stroke="rgba(248,113,113,0.38)"/>
            <text x="24" y="53" fill="#fca5a5" font-size="10.5" font-weight="700">1. Rythme vif</text>
            <text x="24" y="70" fill="#cbd5e1" font-size="9.8">Bouge vite (ex : 8h</text>
            <text x="24" y="83" fill="#cbd5e1" font-size="9.8">condensées en 12 min)</text>

            <rect x="189" y="34" width="166" height="58" rx="8" fill="rgba(249,115,22,0.12)" stroke="rgba(251,146,60,0.40)"/>
            <text x="199" y="53" fill="#fdba74" font-size="10.5" font-weight="700">2. Heures calmes</text>
            <text x="199" y="70" fill="#cbd5e1" font-size="9.8">Tôt / midi / plus tard :</text>
            <text x="199" y="83" fill="#fde68a" font-size="9.8" font-weight="600">1h calme = 3h de bruit</text>

            <rect x="364" y="34" width="166" height="58" rx="8" fill="rgba(245,158,11,0.12)" stroke="rgba(251,191,36,0.40)"/>
            <text x="374" y="53" fill="#fcd34d" font-size="10.5" font-weight="700">3. Tes points forts</text>
            <text x="374" y="70" fill="#cbd5e1" font-size="9.8">Fais davantage ce qui</text>
            <text x="374" y="83" fill="#cbd5e1" font-size="9.8">crée le plus de valeur</text>

            <rect x="539" y="34" width="167" height="58" rx="8" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.40)"/>
            <text x="549" y="53" fill="#6ee7b7" font-size="10.5" font-weight="700">4. Effet « Skieur »</text>
            <text x="549" y="70" fill="#cbd5e1" font-size="9.8">Maîtriser ta tâche clé =</text>
            <text x="549" y="83" fill="#6ee7b7" font-size="9.8" font-weight="600">15 descentes au lieu de 5</text>

            <!-- Ligne 2 : 3 leviers d'organisation -->
            <rect x="14" y="102" width="224" height="58" rx="8" fill="rgba(59,130,246,0.11)" stroke="rgba(96,165,250,0.36)"/>
            <text x="26" y="121" fill="#93c5fd" font-size="10.5" font-weight="700">5. Coopérer à plusieurs</text>
            <text x="26" y="138" fill="#cbd5e1" font-size="9.8">Travail en chaîne organisée :</text>
            <text x="26" y="151" fill="#dbeafe" font-size="9.8" font-weight="600">100 livres en 10 min (au lieu de 30)</text>

            <rect x="248" y="102" width="224" height="58" rx="8" fill="rgba(168,85,247,0.11)" stroke="rgba(192,132,252,0.36)"/>
            <text x="260" y="121" fill="#d8b4fe" font-size="10.5" font-weight="700">6. Regrouper par lots</text>
            <text x="260" y="138" fill="#cbd5e1" font-size="9.8">Toutes tes propositions, appels ou</text>
            <text x="260" y="151" fill="#cbd5e1" font-size="9.8">signatures d’un seul coup</text>

            <rect x="482" y="102" width="224" height="58" rx="8" fill="rgba(239,68,68,0.10)" stroke="rgba(248,113,113,0.40)"/>
            <text x="494" y="121" fill="#fca5a5" font-size="10.5" font-weight="700">7. Éliminer le faible impact</text>
            <text x="494" y="138" fill="#cbd5e1" font-size="9.8">Réduire, déléguer ou supprimer</text>
            <text x="494" y="151" fill="#f87171" font-size="9.8" font-weight="600">complètement ce qui ne compte pas</text>
        </svg>
    `;

    const SVG_RECENTER_LOOP = `
        <svg class="dp-org-svg" viewBox="0 0 720 144" role="img" aria-label="Les 3 images de recentrage : Marin, Photographe et Sniper">
            <rect x="12" y="14" width="214" height="116" rx="10" fill="rgba(59,130,246,0.10)" stroke="rgba(96,165,250,0.36)"/>
            <text x="26" y="38" fill="#93c5fd" font-size="11.5" font-weight="700">🧭 1. LE MARIN (CAP)</text>
            <text x="26" y="60" fill="#e2e8f0" font-size="10.4">Vérifie sa position sur les</text>
            <text x="26" y="76" fill="#e2e8f0" font-size="10.4">étoiles chaque jour :</text>
            <text x="26" y="98" fill="#93c5fd" font-size="10.2" font-weight="600">« Quel est mon objectif n°1</text>
            <text x="26" y="113" fill="#93c5fd" font-size="10.2" font-weight="600">en ce moment précis ? »</text>

            <path d="M232 72 L252 72" stroke="#f97316" stroke-width="2.2"/><polyline points="246 67 253 72 246 77" fill="none" stroke="#f97316" stroke-width="2.2"/>

            <rect x="256" y="14" width="216" height="116" rx="10" fill="rgba(249,115,22,0.12)" stroke="rgba(251,146,60,0.44)"/>
            <text x="270" y="38" fill="#fdba74" font-size="11.5" font-weight="700">📸 2. LE PHOTOGRAPHE</text>
            <text x="270" y="60" fill="#f8fafc" font-size="10.4">Refait sans cesse sa mise</text>
            <text x="270" y="76" fill="#f8fafc" font-size="10.4">au point toute la journée :</text>
            <text x="270" y="98" fill="#fde68a" font-size="10.2" font-weight="600">« Est-ce la MEILLEURE</text>
            <text x="270" y="113" fill="#fde68a" font-size="10.2" font-weight="600">utilisation de mon temps ? »</text>

            <path d="M478 72 L498 72" stroke="#ef4444" stroke-width="2.2"/><polyline points="492 67 499 72 492 77" fill="none" stroke="#ef4444" stroke-width="2.2"/>

            <rect x="502" y="14" width="206" height="116" rx="10" fill="rgba(239,68,68,0.12)" stroke="rgba(248,113,113,0.44)"/>
            <text x="516" y="38" fill="#fca5a5" font-size="11.5" font-weight="700">🎯 3. LE SNIPER (CIBLE)</text>
            <text x="516" y="60" fill="#e2e8f0" font-size="10.4">100 % sur la cible actuelle,</text>
            <text x="516" y="76" fill="#e2e8f0" font-size="10.4">aucune autre pensée.</text>
            <text x="516" y="98" fill="#34d399" font-size="10.2" font-weight="600">Fini ? → Bascule nette</text>
            <text x="516" y="113" fill="#34d399" font-size="10.2" font-weight="600">vers la cible suivante.</text>
        </svg>
    `;

    const SVG_CHAIR_EXPERIMENT = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="L'expérience de la chaise : destination floue versus destination précise">
            <rect x="12" y="14" width="322" height="120" rx="10" fill="rgba(239,68,68,0.08)" stroke="rgba(248,113,113,0.34)"/>
            <text x="28" y="38" fill="#fca5a5" font-size="11.5" font-weight="700">🪑 DESTINATION FLOUE (« Va quelque part »)</text>
            <text x="28" y="62" fill="#cbd5e1" font-size="10.6">• On glisse une chaise devant toi → tu t’arrêtes net</text>
            <text x="28" y="81" fill="#cbd5e1" font-size="10.6">  ou tu changes brutalement de direction au hasard</text>
            <text x="28" y="102" fill="#94a3b8" font-size="10.4">• Tu comptes tes « pas » sans savoir où ils mènent</text>
            <text x="28" y="122" fill="#f87171" font-size="10.5" font-weight="700">→ Le moindre obstacle te bloque</text>

            <path d="M342 74 L374 74" stroke="#34d399" stroke-width="2.5"/><polyline points="366 67 375 74 366 81" fill="none" stroke="#34d399" stroke-width="2.5"/>

            <rect x="384" y="14" width="324" height="120" rx="10" fill="rgba(16,185,129,0.10)" stroke="rgba(52,211,153,0.42)"/>
            <text x="400" y="38" fill="#6ee7b7" font-size="11.5" font-weight="700">🏁 DESTINATION CLAIRE (« Va dans CE coin »)</text>
            <text x="400" y="62" fill="#e2e8f0" font-size="10.6">• Même chaise devant toi → tu la contournes aussitôt !</text>
            <text x="400" y="81" fill="#e2e8f0" font-size="10.6">• Flexible sur l’itinéraire, obsédé par la destination</text>
            <text x="400" y="102" fill="#cbd5e1" font-size="10.4">• Tu mesures si chaque effort te rapproche du but</text>
            <text x="400" y="122" fill="#34d399" font-size="10.5" font-weight="700">→ Ta créativité contourne tous les obstacles</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Chapitre 1 / 8',
            readTime: '1 min 15',
            title: 'Présence totale, qualité de tes heures & relecture de tes objectifs',
            body: `
                <p>Avoir l’esprit préoccupé ailleurs est dangereux sur l’autoroute… et tout aussi fatal pour tes résultats. La première règle pour être vraiment concentré est simple : <strong>ne commence pas ta journée de travail sous la douche ni à la table du petit-déjeuner.</strong></p>
                <p>Sinon, tout se mélange : au travail tu rêves d’être à la plage, et à la plage tu culpabilises de ne pas être au travail ! Retiens la règle d’or : <strong>« Où que tu sois, sois là. »</strong> Au petit-déjeuner, profite du repas. Dans une discussion, écoute vraiment. Sur le trajet, observe autour de toi. Puis, arrivé au travail, donne-toi à fond.</p>
                <ul class="dp-org-ul">
                    <li><strong>Un délai raisonnable suffit :</strong> ce n’est pas le nombre d’heures qui fait la différence, mais <strong>ce que tu mets dans ces heures</strong>. En mettant de meilleures idées et plus de clarté dans tes heures, ta productivité peut se multiplier par 2, 3, 5 ou 10.</li>
                    <li><strong>Priorise & relis tes objectifs :</strong> demande-toi ce qui compte vraiment <em>cette semaine</em> et <em>ce mois-ci</em>, et relis souvent ta liste pour qu’elle reste vivante et te donne envie d’agir — quand ta journée te passionne, te lever tôt devient tout naturel.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 2 / 8',
            readTime: '1 min 30',
            title: 'Tâche majeure d’abord, règle des 2 minutes & blocs sans interruption',
            body: `
                <p><strong>Pense toujours sur papier</strong> pour ne pas tomber dans le piège classique : <em>« Ne confonds jamais mouvement et réussite. »</em> Il est très facile de rester occupé du matin au soir (sortir les poubelles, réparer une porte, laver la voiture, faire des courses). La vraie question n’est pas « suis-je occupé ? », mais <strong>« à quoi suis-je occupé ? »</strong></p>
                <ul class="dp-org-ul">
                    <li><strong>Ne cède jamais au piège des « petites tâches lapins » :</strong> les petites tâches se multiplient comme des lapins sur un terrain ! Si tu essaies de « nettoyer » toutes tes petites tâches avant de commencer la grosse, la fin de journée arrive et ta tâche majeure n’a pas bougé. <strong>Discipline-toi à commencer directement par ta tâche la plus importante jusqu’à la finir</strong>, puis reviens traiter les petites après.</li>
                    <li><strong>Travailler en temps réel (règle des 2 minutes) :</strong> si une petite chose <em>inévitable et urgente</em> surgit et prend <strong>moins de 2 minutes</strong> (signer un papier, répondre à un court appel, prendre une décision simple, noter un mémo), fais-la immédiatement sans la stocker, puis replonge tout de suite dans ta tâche majeure.</li>
                    <li><strong>Verrouille des blocs de 2 à 3 heures sans interruption :</strong> débranche ou coupe le téléphone pour travailler d’une traite. C’est ainsi qu’un auteur peut écrire et publier <strong>4 à 5 livres fouillés de 200 à 300 pages par an</strong> alors que la majorité peine à en écrire un seul en 5 ans.</li>
                </ul>
            `,
            diagram: SVG_RABBITS_AND_2MIN
        },
        {
            num: 'Chapitre 3 / 8',
            readTime: '1 min 15',
            title: 'Un seul domaine maîtrisé, un entourage gagnant & la répétition',
            body: `
                <p>La clé du succès tient en deux étapes : <strong>savoir exactement ce que tu veux</strong>, puis <strong>rester concentré dessus</strong>. Ton esprit va toujours vers sa pensée dominante. Si tu cours dans dix directions, tu deviens un « touche-à-tout, maître de rien ».</p>
                <ul class="dp-org-ul">
                    <li><strong>Choisis UN domaine et deviens-y vraiment bon :</strong> plutôt que d’être moyen partout, concentre ton énergie sur un savoir-faire précis (avec un mentor ou un coach si possible). Le paradoxe génial : <strong>dès que tu réussis brillamment dans UN seul domaine, les gens supposent que tu excelles partout</strong> — les invitations, la confiance et les opportunités viennent alors à toi naturellement.</li>
                    <li><strong>Entoure-toi d’une équipe qui te pousse :</strong> comme des athlètes olympiques, des champions ou des astronautes qui s’entraînent ensemble dans une compétition amicale (courir des sprints contre le vent ensemble), faire partie d’un peloton exigeant élève ton propre niveau.</li>
                    <li><strong>La spontanéité est un réflexe entraîné :</strong> répéter tes gammes encore et encore rend l’excellence aussi naturelle que conduire ou te brosser les dents. Ce qui paraît « facile et spontané » de l’extérieur est toujours le fruit d’un entraînement répété.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 4 / 8',
            readTime: '1 min',
            title: 'Oublier le multitâche : le réflexe du Gyroscope',
            body: `
                <p>Le verdict est clair : <strong>les personnes multitâches sont toujours moins efficaces que les personnes monotâches.</strong> Aujourd’hui, un adulte moyen a une capacité d’attention d’environ <strong>45 secondes</strong> avant de se laisser distraire par un message, un onglet ou une autre idée !</p>
                <div class="dp-org-quote dp-foc-quote">🌀 <strong>La métaphore du Gyroscope :</strong> un gyroscope est un petit appareil qui, dès qu’on le fait pencher, se redresse tout seul sur son axe vertical. Fais pareil : oublie le multitâche, travaille sur <strong>une seule tâche</strong>, et dès que ton esprit dévie vers autre chose, ramène-le calmement et immédiatement sur ton axe.</div>
            `
        },
        {
            num: 'Chapitre 5 / 8',
            readTime: '1 min 30',
            title: 'Les 4 accélérateurs personnels : Rythme, Heures calmes, Forces & Skieur',
            body: `
                <p>Pour accomplir deux à trois fois plus sans t’épuiser inutilement, combine ces <strong>4 accélérateurs concrets</strong> :</p>
                <ul class="dp-org-ul">
                    <li><strong>1. Accélérer le rythme (bouger plus vite) :</strong> mets-toi volontairement une cadence vive, comme sous une échéance très courte. Exemple frappant : devoir condenser une conférence de 8 heures en <strong>12 minutes</strong> autour de 3 idées clés et 3 graphiques produit souvent la meilleure présentation de ta vie parce que tu vas droit à l’essentiel !</li>
                    <li><strong>2. Commencer un peu plus tôt, travailler un peu plus dur, rester un peu plus tard :</strong> <strong>1 heure de travail sans interruption vaut 3 heures dans un bureau bruyant</strong>. Arriver 1 heure plus tôt quand tout est silencieux, utiliser le calme de la pause déjeuner ou rester 1 heure après le bruit (en évitant en prime les bouchons à l’aller et au retour) double littéralement ta production.</li>
                    <li><strong>3. Faire plus souvent ce pour quoi tu es déjà le meilleur :</strong> demande-toi régulièrement <em>« Quelles sont les choses dans lesquelles je suis le meilleur ? »</em> — ce sont presque toujours celles qui ont le plus grand impact.</li>
                    <li><strong>4. T’améliorer dans ta tâche principale (l’image du skieur) :</strong> un skieur débutant descend lentement par peur de tomber (5 à 6 descentes par jour). Un bon skieur descend 2 à 3 fois plus vite et fait <strong>10 à 15 descentes par jour</strong>. Plus tu maîtrises ta compétence principale, plus tu vas vite sans forcer.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 6 / 8',
            readTime: '1 min 15',
            title: 'Coopérer, Regrouper par lots & Éliminer le faible impact',
            body: `
                <p>À ces 4 accélérateurs s’ajoutent <strong>3 leviers d’organisation redoutables</strong> qui font gagner des heures chaque semaine :</p>
                <ul class="dp-org-ul">
                    <li><strong>5. Travailler avec d’autres (chaîne organisée) :</strong> exemple concret des <strong>100 livres à dédicacer</strong> — tout seul, cela prend 30 minutes ; avec 2 coéquipiers (l’un ouvre le livre à la bonne page, tu signes, le second emballe), les 100 livres sont bouclés en <strong>10 minutes</strong> !</li>
                    <li><strong>6. Regrouper tes tâches similaires (par lots) :</strong> regroupe toutes tes propositions écrites ensemble, toute ta prospection ensemble, ou tous tes appels dans le même créneau pour éviter de perdre du temps à changer de contexte.</li>
                    <li><strong>7. Réduire, déléguer et ÉLIMINER les tâches de faible valeur :</strong> le plus grand secret de productivité n’est pas de faire plus vite ce qui ne rapporte rien — c’est de <strong>t’en débarrasser complètement</strong>.</li>
                </ul>
            `,
            diagram: SVG_VELOCITY_ENGINE
        },
        {
            num: 'Chapitre 7 / 8',
            readTime: '1 min 15',
            title: 'Se recentrer toute la journée : le Marin, le Photographe & le Sniper',
            body: `
                <p>Même avec un bon plan le matin, il est très facile de dériver au fil des heures. Voici <strong>3 repères visuels</strong> pour garder une précision chirurgicale :</p>
                <ul class="dp-org-ul">
                    <li><strong>Le Marin et son sextant</strong> <em>(instrument utilisé en mer pour vérifier sa position grâce aux étoiles)</em> : arrête-toi chaque jour — et même en pleine journée — pour vérifier ton cap : <em>« Quels sont mes objectifs les plus importants aujourd’hui, et quelle action précise m’en rapproche tout de suite ? »</em></li>
                    <li><strong>Le Photographe de mode (mise au point permanente) :</strong> avant l’autofocus, le photographe refaisait la mise au point à chaque mouvement. Pose-toi toute la journée cette question d’or : <strong>« Est-ce que ce que je fais EN CE MOMENT est l’utilisation la plus utile de mon temps ? »</strong> Si quelqu’un entre dans la pièce et te le demande, tu dois pouvoir lever les yeux et répondre <em>Oui !</em></li>
                    <li><strong>La précision du Sniper :</strong> tant que tu es sur ta cible importante du moment, aucune autre pensée n’existe ; dès qu’elle est terminée, tu bascules immédiatement et proprement sur la cible importante suivante.</li>
                </ul>
            `,
            diagram: SVG_RECENTER_LOOP
        },
        {
            num: 'Chapitre 8 / 8',
            readTime: '1 min 30',
            title: 'Destination claire (l’expérience de la chaise) & Pouvoir de la Solitude',
            body: `
                <p>Imagine une grande pièce vide. On te place dans un coin et on glisse une simple <strong>chaise</strong> sur ton chemin. Regarde la différence énorme entre deux consignes :</p>
                <ul class="dp-org-ul">
                    <li><strong>Destination claire (« Va dans ce coin précis en ligne droite ») :</strong> quand la chaise apparaît, tu la <strong>contournes immédiatement</strong> pour arriver au coin ! Tu es souple sur l’itinéraire, mais <strong>obsédé par la destination</strong> : ta créativité contourne les obstacles toute seule.</li>
                    <li><strong>Destination floue (« Marche quelque part dans la pièce ») :</strong> face à la <em>même</em> chaise, tu t’arrêtes net ou tu changes complètement de direction au hasard !</li>
                </ul>
                <p><strong>Ne te contente pas de compter tes pas :</strong> beaucoup se félicitent d’avoir « fait 10 pas au lieu de 8 » sans même savoir où ils vont. La vraie mesure du succès n’est pas l’effort brut, mais <strong>est-ce que cet effort te rapproche de ta destination ?</strong></p>
                <div class="dp-org-tip"><strong>🏔️ Le pouvoir de la solitude choisie (« joignable, mais hors de portée ») :</strong> éloigne-toi régulièrement du bruit quotidien (comme une escapade en montagne ou dans un endroit pur sans feux rouges ni agitation) — pas pour fuir la vie pour toujours, mais pour <strong>réfléchir au calme, prendre des décisions sages, tirer les leçons du passé et concevoir clairement ton avenir</strong>.</div>
            `,
            diagram: SVG_CHAIR_EXPERIMENT
        }
    ];

    window.DevPersoFocusData = {
        id: FOCUS_ID,
        title: 'Concentration Profonde & Productivité d’Exécution',
        badge: 'Formation complète 10 min · 8 Chapitres · 4 Schémas · 12 Questions',
        summary: 'Présence totale, tâche majeure avant les « lapins », règle des 2 minutes, blocs sans téléphone, gyroscope monotâche, 7 accélérateurs de vitesse, recentrage continu et clarté de destination.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
