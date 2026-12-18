// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : ORGANISATION PERSONNELLE — MAÎTRISER SA VIE
// Lecture ~10 min · 7 Piliers · 5 Schémas visuels · Questionnaire intelligent (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const ORGA_ID = 'formation-organisation-personnelle';

    const QUESTIONS = [
        {
            id: 'oq01', pillar: 'Diagnostic global',
            label: '1. Quel est le domaine le plus en désordre dans ta vie aujourd’hui (temps, espace, argent, relations, focus ou direction) — et qu’est-ce que ça te coûte concrètement chaque semaine ?',
            hint: 'Nommer le problème clairement est déjà le premier pas pour reprendre le contrôle.',
            placeholder: 'Ex : Mes soirées et mon bureau sont en désordre, ça me coûte de la fatigue et du stress chaque matin…'
        },
        {
            id: 'oq02', pillar: 'Temps & Priorités',
            label: '2. Quelle tâche ou habitude répètes-tu chaque semaine qui te donne l’impression d’être occupé, mais qui ne te fait pas vraiment avancer ?',
            hint: 'Distingue « activité » (bouger dans tous les sens) et « productivité » (produire un résultat réel).',
            placeholder: 'Ex : Vérifier mes messages toutes les 10 min ou refaire des tâches sans impact…'
        },
        {
            id: 'oq03', pillar: 'Temps & Priorités',
            label: '3. À quel moment précis de la journée ton énergie et ta concentration sont-elles au maximum — et quelles 3 priorités pourrais-tu placer dans ce créneau dès demain ?',
            hint: 'Pas 10 tâches : 3 priorités maximum, définies la veille au soir.',
            placeholder: 'Mon meilleur moment : …\nMes 3 priorités de demain : 1. … / 2. … / 3. …'
        },
        {
            id: 'oq04', pillar: 'Espace physique',
            label: '4. Dans ton lieu de vie ou de travail, quel coin précis crée du « bruit visuel » et te coupe l’envie d’avancer ? Comment peux-tu le rendre simple et pratique en 15 minutes ?',
            hint: 'On ne cherche pas la perfection, mais la fonctionnalité : chaque chose à sa place.',
            placeholder: 'Ex : Mon bureau / ma table de nuit encombrée — ce que je range ou jette en 15 min…'
        },
        {
            id: 'oq05', pillar: 'Système & Routine',
            label: '5. À quoi ressemble ta première heure du matin idéale (simple, réaliste, tenable tous les jours) pour démarrer en maîtrise plutôt qu’en panique ?',
            hint: 'Ex : verre d’eau, 10 min de mouvement, 0 téléphone, relecture de tes 3 priorités.',
            placeholder: 'Ma routine matinale réaliste (20 à 45 min) : …'
        },
        {
            id: 'oq06', pillar: 'Système & Routine',
            label: '6. Quel rituel court de fermeture du soir (10 minutes) vas-tu adopter pour vider ta tête et préparer le lendemain avant de dormir ?',
            hint: 'Fermer sa journée avec conscience évite de se coucher avec le chaos dans la tête.',
            placeholder: 'Ex : À 21h30, je coche ma journée, j’écris mes 3 priorités de demain et je pose mon téléphone…'
        },
        {
            id: 'oq07', pillar: 'Entourage & Limites',
            label: '7. Quelle personne, habitude sociale ou source de contenu (réseaux, groupes) te vide de ton énergie — et quelle limite calme vas-tu poser dès cette semaine ?',
            hint: 'Poser une limite (« Pas maintenant, je suis concentré ») n’est pas égoïste, c’est responsable.',
            placeholder: 'Ce qui me vide : …\nLa limite claire que je pose : …'
        },
        {
            id: 'oq08', pillar: 'Entourage & Limites',
            label: '8. Quel type de personnes ou d’environnement voudrais-tu fréquenter davantage pour t’élever et absorber une meilleure énergie ?',
            hint: 'Des gens qui parlent d’idées, de projets et de solutions plutôt que de plaintes.',
            placeholder: 'Les personnes, lieux, lectures ou communautés dont je veux me rapprocher…'
        },
        {
            id: 'oq09', pillar: 'Sens & Direction',
            label: '9. Ta boussole : quel type de personne veux-tu être dans 5 ans, et qu’est-ce qui dans ta vie actuelle n’est plus aligné avec cette direction ?',
            hint: 'Le sens est ton filtre maître : tout ce qui ne le nourrit pas encombre ta vie.',
            placeholder: 'Dans 5 ans, je veux être…\nCe qui n’est plus aligné aujourd’hui : …'
        },
        {
            id: 'oq10', pillar: 'Ordre financier',
            label: '10. Finances : quelle dépense sur coup de tête ou abonnement inutile peux-tu supprimer ce mois-ci, et quel pourcentage minimum (même 5 %) vas-tu mettre de côté dès réception de tes revenus ?',
            hint: 'Ce n’est pas combien tu gagnes qui crée la tranquillité, c’est la maîtrise de ce que tu gardes.',
            placeholder: 'Fuite à stopper : …\nÉpargne automatique que je fixe : … % ou … € / mois'
        },
        {
            id: 'oq11', pillar: 'Attention & Focus',
            label: '11. Quel est ton plus gros « voleur d’attention » numérique au quotidien — et quelle règle concrète mets-tu en place aujourd’hui pour reprendre la main ?',
            hint: 'Ex : couper les notifications non vitales, consulter les messages uniquement à 12h et 18h.',
            placeholder: 'Mon voleur n°1 : …\nMa règle concrète dès aujourd’hui : …'
        },
        {
            id: 'oq12', pillar: 'Passage à l’action',
            label: '12. Parmi tout ce que tu viens de comprendre, quelle est LA première action concrète que tu t’engages à faire aujourd’hui (ou demain matin) pour mettre de l’ordre ?',
            hint: 'Une seule action réelle vaut mieux que 20 belles intentions.',
            placeholder: 'Mon action n°1 d’organisation immédiate : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (CRISP, LISIBLES, THÈME ARCHITECTURAL)
    // ----------------------------------------------------------------------
    const SVG_CHAOS_VS_ORDER = `
        <svg class="dp-org-svg" viewBox="0 0 720 175" role="img" aria-label="Schéma Mode Réactif versus Mode Intentionnel">
            <rect x="10" y="12" width="320" height="150" rx="12" fill="rgba(239,68,68,0.07)" stroke="rgba(239,68,68,0.32)" />
            <text x="30" y="38" fill="#fca5a5" font-size="13" font-weight="700">❌ MODE RÉACTIF (SANS STRUCTURE)</text>
            <text x="30" y="64" fill="#cbd5e1" font-size="11.5">• Réveil tardif, téléphone dès le lit</text>
            <text x="30" y="86" fill="#cbd5e1" font-size="11.5">• Tu éteins des urgences toute la journée</text>
            <text x="30" y="108" fill="#cbd5e1" font-size="11.5">• Énergie dispersée, décisions repoussées</text>
            <text x="30" y="132" fill="#f87171" font-size="11.5" font-weight="600">→ Résultat : fatigue, stress, impression de stagner</text>

            <path d="M340 88 L374 88" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/>
            <polyline points="366 80 376 88 366 96" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

            <rect x="388" y="12" width="322" height="150" rx="12" fill="rgba(16,185,129,0.08)" stroke="rgba(16,185,129,0.35)" />
            <text x="408" y="38" fill="#6ee7b7" font-size="13" font-weight="700">✅ MODE INTENTIONNEL (AVEC ORDRE)</text>
            <text x="408" y="64" fill="#e2e8f0" font-size="11.5">• 3 priorités claires décidées la veille</text>
            <text x="408" y="86" fill="#e2e8f0" font-size="11.5">• L’important avant l’urgent et les messages</text>
            <text x="408" y="108" fill="#e2e8f0" font-size="11.5">• Système calme qui soutient ton énergie</text>
            <text x="408" y="132" fill="#34d399" font-size="11.5" font-weight="600">→ Résultat : paix mentale, maîtrise et vrais progrès</text>
        </svg>
    `;

    const SVG_THREE_PRIORITIES = `
        <svg class="dp-org-svg" viewBox="0 0 720 150" role="img" aria-label="Règle des 3 Priorités Quotidiennes">
            <rect x="10" y="14" width="210" height="122" rx="10" fill="rgba(37,99,235,0.10)" stroke="rgba(59,130,246,0.35)"/>
            <text x="26" y="40" fill="#93c5fd" font-size="12" font-weight="700">1. LA VEILLE AU SOIR</text>
            <text x="26" y="66" fill="#e2e8f0" font-size="11.5">Écris tes 3 seules</text>
            <text x="26" y="84" fill="#e2e8f0" font-size="11.5">priorités capitales</text>
            <text x="26" y="108" fill="#94a3b8" font-size="10.5">(Pas 10, pas 20 : 3 max)</text>

            <path d="M228 75 L252 75" stroke="#60a5fa" stroke-width="2"/><polyline points="246 70 253 75 246 80" fill="none" stroke="#60a5fa" stroke-width="2"/>

            <rect x="256" y="14" width="210" height="122" rx="10" fill="rgba(245,158,11,0.10)" stroke="rgba(245,158,11,0.35)"/>
            <text x="272" y="40" fill="#fcd34d" font-size="12" font-weight="700">2. AVANT LE BRUIT</text>
            <text x="272" y="66" fill="#e2e8f0" font-size="11.5">Exécute-les avant les</text>
            <text x="272" y="84" fill="#e2e8f0" font-size="11.5">réseaux et messages</text>
            <text x="272" y="108" fill="#94a3b8" font-size="10.5">(L’important avant l’urgent)</text>

            <path d="M474 75 L498 75" stroke="#60a5fa" stroke-width="2"/><polyline points="492 70 499 75 492 80" fill="none" stroke="#60a5fa" stroke-width="2"/>

            <rect x="502" y="14" width="208" height="122" rx="10" fill="rgba(16,185,129,0.10)" stroke="rgba(16,185,129,0.35)"/>
            <text x="518" y="40" fill="#6ee7b7" font-size="12" font-weight="700">3. FILTRE DU « NON »</text>
            <text x="518" y="66" fill="#e2e8f0" font-size="11.5">Supprime, délègue ou</text>
            <text x="518" y="84" fill="#e2e8f0" font-size="11.5">repousse tout le reste</text>
            <text x="518" y="108" fill="#94a3b8" font-size="10.5">(Dire oui au superflu = non à soi)</text>
        </svg>
    `;

    const SVG_DAY_ARCHITECTURE = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="Architecture d'une journée structurée">
            <rect x="10" y="14" width="218" height="120" rx="10" fill="rgba(251,146,60,0.09)" stroke="rgba(251,146,60,0.34)"/>
            <text x="26" y="38" fill="#fdba74" font-size="12" font-weight="700">🌅 PISTE DE DÉCOLLAGE</text>
            <text x="26" y="62" fill="#e2e8f0" font-size="11">• Lever intentionnel & eau</text>
            <text x="26" y="80" fill="#e2e8f0" font-size="11">• Corps en mouvement</text>
            <text x="26" y="98" fill="#e2e8f0" font-size="11">• Lecture + 3 priorités + gratitude</text>
            <text x="26" y="118" fill="#94a3b8" font-size="10">Ton matin donne le ton du jour</text>

            <rect x="251" y="14" width="218" height="120" rx="10" fill="rgba(59,130,246,0.10)" stroke="rgba(59,130,246,0.36)"/>
            <text x="267" y="38" fill="#93c5fd" font-size="12" font-weight="700">⚡ BLOCS MONO-TÂCHE</text>
            <text x="267" y="62" fill="#e2e8f0" font-size="11">• 1 seul objectif par bloc</text>
            <text x="267" y="80" fill="#e2e8f0" font-size="11">• Minuteur + 0 notification</text>
            <text x="267" y="98" fill="#e2e8f0" font-size="11">• Alterner travail / vrai repos</text>
            <text x="267" y="118" fill="#94a3b8" font-size="10">Chaque heure a un propriétaire</text>

            <rect x="492" y="14" width="218" height="120" rx="10" fill="rgba(139,92,246,0.10)" stroke="rgba(139,92,246,0.36)"/>
            <text x="508" y="38" fill="#c4b5fd" font-size="12" font-weight="700">🌙 RITUEL DE FERMETURE</text>
            <text x="508" y="62" fill="#e2e8f0" font-size="11">• Bilan rapide du jour</text>
            <text x="508" y="80" fill="#e2e8f0" font-size="11">• Planifier demain soir</text>
            <text x="508" y="98" fill="#e2e8f0" font-size="11">• Couper les écrans & remercier</text>
            <text x="508" y="118" fill="#94a3b8" font-size="10">Ne jamais dormir avec le chaos</text>
        </svg>
    `;

    const SVG_MONEY_FLOW = `
        <svg class="dp-org-svg" viewBox="0 0 720 130" role="img" aria-label="Circuit Financier Maîtrisé">
            <rect x="10" y="28" width="136" height="72" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.18)"/>
            <text x="78" y="58" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💶 REVENUS</text>
            <text x="78" y="78" text-anchor="middle" fill="#94a3b8" font-size="10.5">Ce qui entre</text>

            <path d="M150 64 L180 64" stroke="#10b981" stroke-width="2"/><polyline points="174 59 181 64 174 69" fill="none" stroke="#10b981" stroke-width="2"/>

            <rect x="184" y="18" width="160" height="92" rx="10" fill="rgba(16,185,129,0.11)" stroke="rgba(16,185,129,0.42)"/>
            <text x="264" y="46" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">1. ÉPARGNE D’ABORD</text>
            <text x="264" y="68" text-anchor="middle" fill="#e2e8f0" font-size="11">Minimum 5 % dès le</text>
            <text x="264" y="85" text-anchor="middle" fill="#e2e8f0" font-size="11">début du mois</text>

            <path d="M348 64 L378 64" stroke="#60a5fa" stroke-width="2"/><polyline points="372 59 379 64 372 69" fill="none" stroke="#60a5fa" stroke-width="2"/>

            <rect x="382" y="18" width="152" height="92" rx="10" fill="rgba(59,130,246,0.10)" stroke="rgba(59,130,246,0.35)"/>
            <text x="458" y="46" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">2. CHARGES FIXES</text>
            <text x="458" y="68" text-anchor="middle" fill="#e2e8f0" font-size="11">Listées & mesurées</text>
            <text x="458" y="85" text-anchor="middle" fill="#e2e8f0" font-size="11">sans surprise</text>

            <path d="M538 64 L568 64" stroke="#f59e0b" stroke-width="2"/><polyline points="562 59 569 64 562 69" fill="none" stroke="#f59e0b" stroke-width="2"/>

            <rect x="572" y="18" width="138" height="92" rx="10" fill="rgba(245,158,11,0.10)" stroke="rgba(245,158,11,0.35)"/>
            <text x="641" y="46" text-anchor="middle" fill="#fcd34d" font-size="12" font-weight="700">3. PLAISIRS</text>
            <text x="641" y="68" text-anchor="middle" fill="#e2e8f0" font-size="11">Choisis avec calme,</text>
            <text x="641" y="85" text-anchor="middle" fill="#e2e8f0" font-size="11">0 culpabilité</text>
        </svg>
    `;

    const SVG_SEVEN_PILLARS = `
        <svg class="dp-org-svg" viewBox="0 0 720 138" role="img" aria-label="Les 7 piliers reliés de l'Organisation Personnelle">
            <rect x="14" y="16" width="90" height="72" rx="8" fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.38)"/>
            <text x="59" y="46" text-anchor="middle" fill="#93c5fd" font-size="16">⏱</text>
            <text x="59" y="69" text-anchor="middle" fill="#f1f5f9" font-size="10.5" font-weight="600">1. Temps</text>

            <rect x="114" y="16" width="90" height="72" rx="8" fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.38)"/>
            <text x="159" y="46" text-anchor="middle" fill="#93c5fd" font-size="16">🏠</text>
            <text x="159" y="69" text-anchor="middle" fill="#f1f5f9" font-size="10.5" font-weight="600">2. Espace</text>

            <rect x="214" y="16" width="90" height="72" rx="8" fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.38)"/>
            <text x="259" y="46" text-anchor="middle" fill="#93c5fd" font-size="16">⚙️</text>
            <text x="259" y="69" text-anchor="middle" fill="#f1f5f9" font-size="10.5" font-weight="600">3. Routine</text>

            <rect x="314" y="16" width="90" height="72" rx="8" fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.38)"/>
            <text x="359" y="46" text-anchor="middle" fill="#93c5fd" font-size="16">🤝</text>
            <text x="359" y="69" text-anchor="middle" fill="#f1f5f9" font-size="10.5" font-weight="600">4. Liens</text>

            <rect x="414" y="16" width="90" height="72" rx="8" fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.38)"/>
            <text x="459" y="46" text-anchor="middle" fill="#93c5fd" font-size="16">🧭</text>
            <text x="459" y="69" text-anchor="middle" fill="#f1f5f9" font-size="10.5" font-weight="600">5. Sens</text>

            <rect x="514" y="16" width="90" height="72" rx="8" fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.38)"/>
            <text x="559" y="46" text-anchor="middle" fill="#93c5fd" font-size="16">💶</text>
            <text x="559" y="69" text-anchor="middle" fill="#f1f5f9" font-size="10.5" font-weight="600">6. Finances</text>

            <rect x="614" y="16" width="92" height="72" rx="8" fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.38)"/>
            <text x="660" y="46" text-anchor="middle" fill="#93c5fd" font-size="16">🎯</text>
            <text x="660" y="69" text-anchor="middle" fill="#f1f5f9" font-size="10.5" font-weight="600">7. Focus</text>

            <rect x="14" y="98" width="692" height="28" rx="7" fill="rgba(245,158,11,0.12)" stroke="rgba(245,158,11,0.35)"/>
            <text x="360" y="116" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">TOUT EST RELIÉ : UN ORDRE EXTÉRIEUR + UN SENS INTÉRIEUR = UNE VIE LIBRE ET MAÎTRISÉE</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Introduction',
            readTime: '1 min',
            title: 'Pourquoi tu te sens dépassé — et pourquoi l’ordre change tout',
            body: `
                <p>Beaucoup de personnes ont l’impression que leur vie leur échappe à cause du manque de temps, du travail ou des imprévus. On se dit souvent : <em>« Il me faudrait plus de motivation. »</em> En réalité, <strong>ce n’est pas la motivation qui manque, c’est l’ordre</strong>.</p>
                <p>Une vie ne s’organise jamais toute seule ni par chance : elle se construit volontairement. Sans structure, le désordre décide à ta place. Il ne fait pas que vider ton énergie : il brouille tes idées et grignote tes projets jour après jour.</p>
                <div class="dp-org-quote">« L’ordre n’est pas une prison rigide : c’est une libération. Il te donne la paix de savoir que c’est toi qui tiens le volant. »</div>
                <p>Tu n’as pas besoin d’avoir plus d’heures dans une journée — tout le monde a exactement <strong>24 heures</strong>. Tu n’as pas besoin de faire <em>plus</em> de choses : tu as besoin de faire <strong>ce qui compte vraiment</strong>. Le succès n’est rien d’autre que l’accumulation de journées bien utilisées.</p>
            `,
            diagram: SVG_CHAOS_VS_ORDER
        },
        {
            num: 'Pilier 1 / 7',
            readTime: '1 min 30',
            title: 'Reprendre la main sur son temps (Activité ≠ Progrès)',
            body: `
                <p>Tout commence par une décision simple : <strong>arrêter d’improviser ses journées</strong>. Le temps est ta ressource la plus précieuse, pourtant on le traite souvent comme s’il était infini. Chaque heure laissée au hasard est une heure que tu ne récupéreras jamais.</p>
                <p>L’erreur la plus courante, c’est de confondre <strong>être occupé</strong> et <strong>avancer</strong>. On peut courir toute la journée, répondre à tout le monde, arriver épuisé le soir… et n’avoir avancé sur rien d’important. Pour corriger ça, commence par observer ta journée avec honnêteté : à quelle heure tu te lèves, ce que tu fais pendant ta première heure, à quel moment tu es le plus efficace, et quelles tâches ne t’apportent rien.</p>
                <ul class="dp-org-ul">
                    <li><strong>La règle des 3 priorités :</strong> chaque soir, écris les <strong>3 choses les plus importantes</strong> pour le lendemain (jamais 15). Le matin, fais-les <em>avant</em> d’ouvrir tes messages ou les réseaux sociaux.</li>
                    <li><strong>Apprendre à dire « non » :</strong> si tu dis oui à tout ce qui est insignifiant, tu dis automatiquement non à tes propres projets. S’organiser, ce n’est pas faire le plus de choses possible, c’est faire les bonnes choses.</li>
                </ul>
            `,
            diagram: SVG_THREE_PRIORITIES
        },
        {
            num: 'Pilier 2 / 7',
            readTime: '1 min',
            title: 'Ton espace physique façonne ton mental',
            body: `
                <p>Organiser sa vie ne concerne pas seulement un calendrier : cela commence aussi autour de toi. <strong>Un espace en désordre reflète et entretient un esprit encombré.</strong> Si ton bureau, ta chambre ou l’endroit où tu travailles sont pleins d’objets qui traînent, ton cerveau subit un <em>bruit visuel</em> permanent qui pompe ton attention sans que tu t’en rendes compte.</p>
                <p>Le but n’est pas d’avoir une maison parfaite comme dans un magazine, mais un endroit <strong>pratique et fonctionnel</strong> :</p>
                <ul class="dp-org-ul">
                    <li>Chaque objet important a une place précise.</li>
                    <li>Tes outils de travail sont accessibles immédiatement (pas besoin de chercher 10 minutes).</li>
                    <li>Ton environnement t’invite à agir calmement, pas à te distraire.</li>
                </ul>
                <div class="dp-org-tip"><strong>💡 À retenir :</strong> Le désordre que tu acceptes autour de toi finit toujours par installer le même désordre dans ta tête. Fais de ton espace ton premier allié.</div>
            `
        },
        {
            num: 'Pilier 3 / 7',
            readTime: '1 min 30',
            title: 'Des systèmes et une routine pour ne plus dépendre de ton humeur',
            body: `
                <p>De bonnes intentions ne suffisent pas. Si tu as de grands objectifs sans organisation derrière, tu ressens vite de la frustration. Une vie stable repose sur des <strong>systèmes</strong> : des petites décisions intelligentes prises une fois pour toutes et répétées chaque jour, sans avoir à négocier avec toi-même chaque matin.</p>
                <p>Beaucoup pensent qu’une routine est ennuyeuse. En vérité, une bonne routine est une <strong>piste de décollage</strong> et une <strong>armure mentale</strong> : elle t’évite de gaspiller ta volonté sur des petits choix (<em>est-ce que je fais du sport ? est-ce que je lis ?</em>) et garde ton énergie pour ce qui compte.</p>
                <ul class="dp-org-ul">
                    <li><strong>Ta matinée donne le ton :</strong> pas besoin de 3 heures. Des gestes simples suffisent — te lever à heure fixe, boire de l’eau, bouger un peu, lire quelques pages, relire tes 3 priorités et noter une gratitude.</li>
                    <li><strong>Travaille en blocs dédiés :</strong> une chose à la fois, avec un minuteur, sans mélanger travail, messages et repos. Le multitâche donne l’illusion d’aller vite alors qu’il te ralentit.</li>
                    <li><strong>Ferme ta journée le soir :</strong> regarde ce qui est fait, prépare les 3 priorités de demain, puis coupe les écrans pour dire à ton cerveau qu’il peut se reposer.</li>
                </ul>
                <div class="dp-org-tip"><strong>🔁 Règle d’or :</strong> Si tu rates une journée ou sors du plan, ne culpabilise pas et ne jette pas tout. Reviens simplement à ta routine dès le lendemain : c’est la constance qui crée des résultats solides.</div>
            `,
            diagram: SVG_DAY_ARCHITECTURE
        },
        {
            num: 'Pilier 4 / 7',
            readTime: '1 min 15',
            title: 'Mettre de l’ordre dans ton entourage et ce que tu consommes',
            body: `
                <p>Même avec le meilleur agenda du monde, tu avanceras très lentement si tu restes entouré de personnes qui te vident, se plaignent sans cesse ou te tirent vers le bas. C’est comme essayer de courir avec un sac rempli de pierres.</p>
                <p>Après ton temps, <strong>ton énergie est ta ressource la plus précieuse</strong>. Faire le tri ne veut pas dire devenir froid ou méchant : ça veut dire prendre tes responsabilités envers toi-même.</p>
                <ul class="dp-org-ul">
                    <li><strong>Pose-toi 3 questions simples sur tes relations :</strong> cette personne m’élève-t-elle ou me tire-t-elle vers le bas ? Me donne-t-elle de l’énergie ou m’épuise-t-elle ? Parle-t-elle d’idées et d’objectifs, ou seulement de problèmes et de critiques ?</li>
                    <li><strong>Pose des limites calmes :</strong> tu n’as pas à répondre dans la seconde à chaque message ni à porter les problèmes de tout le monde. Apprends à dire simplement : <em>« Pas maintenant, je suis concentré »</em> ou <em>« Je ne suis pas disponible aujourd’hui »</em>.</li>
                    <li><strong>Choisis aussi ton entourage numérique :</strong> ce que tu regardes, écoutes et suis sur les réseaux entre directement dans ton esprit. Filtre le bruit et rapproche-toi de contenus et de personnes qui te font grandir.</li>
                </ul>
            `
        },
        {
            num: 'Pilier 5 / 7',
            readTime: '1 min 15',
            title: 'Le sens : ta boussole pour ne pas courir dans le vide',
            body: `
                <p>Planifier chaque minute ne sert à rien si tu ne sais pas <strong>pourquoi</strong> tu fais ces efforts. Beaucoup remplissent leurs journées avec des objectifs copiés sur les autres, travaillent dur… mais se sentent vides à l’intérieur.</p>
                <p>Quand tu sais où tu veux aller (qui tu veux devenir dans 5 ans, quel mode de vie tu construis), <strong>le sens devient ton filtre naturel</strong> : tout ce qui t’en rapproche mérite sa place ; tout ce qui t’en éloigne s’élimine facilement.</p>
                <div class="dp-org-quote">✈️ <strong>L’image du pilote d’avion :</strong> un avion ne vole jamais en ligne parfaitement droite. Mais comme le pilote connaît exactement sa destination, il ajuste sa trajectoire en permanence. Fais pareil : prends un moment chaque semaine pour faire le point et corriger le cap.</div>
                <p>Tu n’as pas besoin d’avoir toutes les réponses parfaites dès aujourd’hui. Il suffit de sortir du « pilote automatique » en te posant régulièrement cette question simple avant un choix : <strong>« Est-ce que cela me rapproche ou m’éloigne de la personne que je veux devenir ? »</strong></p>
            `
        },
        {
            num: 'Pilier 6 / 7',
            readTime: '1 min 15',
            title: 'Mettre de l’ordre dans ton argent pour libérer ton esprit',
            body: `
                <p>Même avec de bonnes habitudes, si ton argent est en désordre, tu vis avec un stress permanent qui pèse sur ton moral et tes décisions. La vérité est simple : <strong>ce n’est pas combien tu gagnes qui crée ta tranquillité, c’est comment tu gères ce que tu as déjà.</strong></p>
                <p>Si tu ne sais pas vivre avec un peu moins que ce que tu gagnes, même une augmentation ne résoudra pas le problème : tes dépenses suivront. Voici comment reprendre la maîtrise simplement :</p>
                <ul class="dp-org-ul">
                    <li><strong>Regarde tes chiffres en face :</strong> prends un carnet ou une note, liste tes charges fixes (loyer, factures, abonnements) puis tes dépenses du mois dernier sans te trouver d’excuses. Tu repéreras tout de suite les fuites invisibles.</li>
                    <li><strong>Épargne en premier (même 5 %) :</strong> mets une petite somme de côté dès que ton argent arrive. Ce geste t’entraîne à penser à ton futur plutôt qu’au plaisir immédiat.</li>
                    <li><strong>Stoppe les achats émotionnels :</strong> méfie-toi des excuses comme <em>« je le mérite »</em> ou <em>« on n’a qu’une vie »</em>. Tu mérites surtout une vie calme, sans stress à la fin du mois.</li>
                </ul>
            `,
            diagram: SVG_MONEY_FLOW
        },
        {
            num: 'Pilier 7 / 7',
            readTime: '1 min 15',
            title: 'Protéger ton attention : ton outil le plus puissant',
            body: `
                <p>Au fond, <strong>ta vie ressemble exactement à ce à quoi tu prêtes attention</strong>. Si ton esprit est coupé toutes les 3 minutes par des notifications, des messages ou des vidéos courtes, tes projets resteront toujours à moitié faits.</p>
                <div class="dp-org-quote">🏹 <strong>L’image de l’archer :</strong> quelqu’un qui travaille sans protéger sa concentration ressemble à un archer qui tire des dizaines de flèches sans regarder la cible — beaucoup de mouvements, presque aucun résultat.</div>
                <ul class="dp-org-ul">
                    <li>Coupe les notifications non indispensables et mets en sourdine les groupes qui ne t’apportent rien.</li>
                    <li>Supprime les applications qui te font perdre des heures sans rien te construire.</li>
                    <li>Fixe 2 ou 3 horaires précis dans la journée pour lire tes messages et e-mails, au lieu d’y répondre en continu.</li>
                    <li><strong>Règle finale :</strong> utilise la technologie comme un outil au service de ta vie — ne la laisse pas t’utiliser.</li>
                </ul>
            `,
            diagram: SVG_SEVEN_PILLARS
        }
    ];

    window.DevPersoOrgaData = {
        id: ORGA_ID,
        title: 'Organisation Personnelle : Maîtriser sa Vie',
        badge: 'Formation complète 10 min · 7 Piliers · 5 Schémas · 12 Questions',
        summary: 'Une méthode claire et concrète pour débutants : reprendre le contrôle de ton temps, ton espace, tes routines, ton entourage, ton sens, ton argent et ton attention — avec schémas visuels et bilan personnel.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
