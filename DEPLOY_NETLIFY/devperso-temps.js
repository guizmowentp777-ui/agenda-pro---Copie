// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : MAÎTRISE DU TEMPS — MÉTHODE CONCRÈTE
// Lecture ~10 min · 8 Règles d'Or · 4 Schémas visuels · Questionnaire intelligent (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const TEMPS_ID = 'formation-maitrise-temps';

    const QUESTIONS = [
        {
            id: 'tq01', rule: 'Équilibre & Pilotage',
            label: '1. Aujourd’hui, as-tu plutôt l’impression de diriger tes journées ou de te laisser diriger par elles — et qu’est-ce qui te prend le plus d’énergie sans faire avancer ta vie ?',
            hint: 'Repère le « tigre » que tu as lancé et qui commence à te fatiguer au lieu de te servir.',
            placeholder: 'Ex : Je passe mes journées à réagir aux imprévus et ça m’épuise…'
        },
        {
            id: 'tq02', rule: 'Majeur vs Mineur',
            label: '2. Quelles sont les 2 tâches « mineures » (faciles, qui t’occupent) sur lesquelles tu passes trop de temps — et quelle est la tâche « majeure » que tu repousses à cause d’elles ?',
            hint: 'Ne confonds pas agitation (être occupé) et réussite (avancer sur ce qui compte vraiment).',
            placeholder: 'Tâches mineures : …\nVraie tâche majeure à prioriser : …'
        },
        {
            id: 'tq03', rule: 'Penser sur papier',
            label: '3. Quel objectif à 6 mois ou 1 an mérite que tu le poses enfin noir sur blanc sur papier pour ne plus rien laisser au hasard ?',
            hint: 'Ce qui reste uniquement dans ta tête finit oublié ou repoussé.',
            placeholder: 'Mon objectif écrit à 6 mois / 1 an et les grandes étapes : …'
        },
        {
            id: 'tq04', rule: 'Présence totale',
            label: '4. À quel moment de ta journée ton esprit est-il « au mauvais endroit » (penser au travail pendant tes pauses, ou penser aux loisirs pendant ton travail) ?',
            hint: '« Où que tu sois, sois là » : travailler à 100 %, puis te détendre à 100 % sans culpabilité.',
            placeholder: 'Le moment où je mélange tout : …\nComment je vais séparer les deux clairement : …'
        },
        {
            id: 'tq05', rule: 'Savoir dire Non',
            label: '5. À quelle demande, habitude ou engagement as-tu dit « oui » récemment alors que tu aurais dû dire « non » ?',
            hint: '« Ne laisse pas ta bouche surcharger ton dos » : dire non calmement vaut mieux que promettre et annuler.',
            placeholder: 'Ce à quoi j’aurais dû dire non (ou ce que je vais refuser la prochaine fois) : …'
        },
        {
            id: 'tq06', rule: 'Connaissance de soi',
            label: '6. Quelle tâche te pose problème depuis longtemps malgré tes promesses de changer (paperasse, rangement, comptes, rappels…) — et comment peux-tu la compenser, l’automatiser ou te faire aider ?',
            hint: 'Analyse comment tu fonctionnes vraiment : si tu ne changes pas sur un point précis, trouve un système ou de l’aide.',
            placeholder: 'Mon point faible récurrent : …\nLa solution concrète pour compenser : …'
        },
        {
            id: 'tq07', rule: 'Maîtrise du téléphone',
            label: '7. Comment le téléphone perturbe-t-il tes moments importants (travail, repas, famille, repos) — et quelle règle simple vas-tu appliquer dès aujourd’hui ?',
            hint: 'Ex : préparer 3 points écrits avant chaque appel important, laisser sonner pendant les repas.',
            placeholder: 'Ma règle claire pour le téléphone (travail + maison) : …'
        },
        {
            id: 'tq08', rule: 'Problèmes après 15h',
            label: '8. Quel créneau fixe de 30 minutes dans l’après-midi (ex. 15h ou 17h) peux-tu réserver pour regrouper tous les petits soucis, messages et rappels au lieu de t’interrompre toute la matinée ?',
            hint: 'La moitié des « urgences » du matin se règlent souvent d’elles-mêmes quand on les laisse reposer jusqu’à l’après-midi.',
            placeholder: 'Mon créneau dédié aux problèmes & messages : …'
        },
        {
            id: 'tq09', rule: 'Méthodes & Distances',
            label: '9. Quelle vieille habitude ou façon de faire te prend encore 2 heures alors qu’un outil, une méthode plus simple ou une piste plus proche te ferait gagner un temps fou ?',
            hint: '« Ne traverse pas la ville avant d’avoir traversé la rue » : cherche ce qui est plus simple et plus proche.',
            placeholder: 'Vieille méthode lente à moderniser ou raccourci évident à prendre : …'
        },
        {
            id: 'tq10', rule: 'Pouvoir des questions',
            label: '10. Dans quelle discussion ou relation gagnerais-tu du temps en posant 2 ou 3 vraies questions d’abord pour découvrir le vrai problème caché derrière le problème de surface ?',
            hint: 'Poser quelques bonnes questions t’évite de parler 1 heure à côté du vrai sujet.',
            placeholder: 'Situation ou personne avec qui je vais d’abord écouter et poser des questions : …'
        },
        {
            id: 'tq11', rule: 'Action immédiate',
            label: '11. Quelle est LA règle concrète de cette formation que tu vas appliquer dès aujourd’hui (ou demain matin) pour reprendre le contrôle de tes heures ?',
            hint: 'Une seule habitude appliquée immédiatement vaut mieux que 10 théories oubliées.',
            placeholder: 'Ma règle n°1 à mettre en pratique dès aujourd’hui : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (THÈME CHRONOMÉTRIE CYAN & INDIGO)
    // ----------------------------------------------------------------------
    const SVG_MAJOR_MINOR = `
        <svg class="dp-org-svg" viewBox="0 0 720 165" role="img" aria-label="Séparer le Majeur du Mineur">
            <rect x="10" y="12" width="320" height="140" rx="12" fill="rgba(148,163,184,0.07)" stroke="rgba(148,163,184,0.28)"/>
            <text x="28" y="38" fill="#cbd5e1" font-size="12.5" font-weight="700">⚪ TÂCHES MINEURES (AGITATION)</text>
            <text x="28" y="64" fill="#94a3b8" font-size="11.5">• Faciles à faire, donnent l’illusion d’avancer</text>
            <text x="28" y="84" fill="#94a3b8" font-size="11.5">• Ex : bricoler un détail, trier sans fin, petits messages</text>
            <text x="28" y="106" fill="#94a3b8" font-size="11.5">• Consomment tes meilleures heures sans gros impact</text>
            <text x="28" y="132" fill="#f87171" font-size="11.5" font-weight="600">⚠ « Ne confonds jamais mouvement et réussite »</text>

            <path d="M340 82 L374 82" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round"/>
            <polyline points="366 74 376 82 366 90" fill="none" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

            <rect x="388" y="12" width="322" height="140" rx="12" fill="rgba(6,182,212,0.10)" stroke="rgba(34,211,238,0.40)"/>
            <text x="406" y="38" fill="#67e8f9" font-size="12.5" font-weight="700">💎 TÂCHES MAJEURES (RÉSULTATS)</text>
            <text x="406" y="64" fill="#e2e8f0" font-size="11.5">• Liées directement à tes objectifs écrits (6 mois / 1 an)</text>
            <text x="406" y="84" fill="#e2e8f0" font-size="11.5">• Planifiées sur papier avant de commencer la journée</text>
            <text x="406" y="106" fill="#e2e8f0" font-size="11.5">• Produisent 80 % de tes vrais progrès concrets</text>
            <text x="406" y="132" fill="#34d399" font-size="11.5" font-weight="600">✅ Toujours traitées en priorité sur tes meilleures heures</text>
        </svg>
    `;

    const SVG_PRESENCE = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="Piège du mélange versus Présence totale">
            <rect x="10" y="14" width="320" height="120" rx="10" fill="rgba(239,68,68,0.07)" stroke="rgba(239,68,68,0.30)"/>
            <text x="28" y="38" fill="#fca5a5" font-size="12" font-weight="700">🔀 LE PIÈGE DU MÉLANGE</text>
            <text x="28" y="64" fill="#cbd5e1" font-size="11.5">• Au travail → tu penses déjà à la pause / la plage</text>
            <text x="28" y="84" fill="#cbd5e1" font-size="11.5">• En repos / famille → tu penses encore au travail</text>
            <text x="28" y="110" fill="#f87171" font-size="11" font-weight="600">→ Tu gâches les deux : ni efficace, ni vraiment reposé</text>

            <rect x="388" y="14" width="322" height="120" rx="10" fill="rgba(6,182,212,0.10)" stroke="rgba(34,211,238,0.40)"/>
            <text x="406" y="38" fill="#67e8f9" font-size="12" font-weight="700">🎯 « OÙ QUE TU SOIS, SOIS LÀ »</text>
            <text x="406" y="64" fill="#e2e8f0" font-size="11.5">• Quand tu travailles → travaille à 100 %, sans détour</text>
            <text x="406" y="84" fill="#e2e8f0" font-size="11.5">• Quand tu te reposes → profite à 100 %, sans coupable</text>
            <text x="406" y="110" fill="#34d399" font-size="11" font-weight="600">→ Clarté maximale, productivité doublée, vrai plaisir</text>
        </svg>
    `;

    const SVG_PROBLEMS_15H = `
        <svg class="dp-org-svg" viewBox="0 0 720 135" role="img" aria-label="La règle des problèmes après 15h">
            <rect x="10" y="18" width="206" height="98" rx="10" fill="rgba(59,130,246,0.10)" stroke="rgba(59,130,246,0.35)"/>
            <text x="26" y="42" fill="#93c5fd" font-size="12" font-weight="700">☀️ 09h00 – 15h00</text>
            <text x="26" y="66" fill="#e2e8f0" font-size="11">Un souci arrive ? Note-le</text>
            <text x="26" y="84" fill="#e2e8f0" font-size="11">sans couper ton travail.</text>
            <text x="26" y="102" fill="#94a3b8" font-size="10">« Je rappelle après 15h »</text>

            <path d="M222 67 L250 67" stroke="#22d3ee" stroke-width="2"/><polyline points="244 62 251 67 244 72" fill="none" stroke="#22d3ee" stroke-width="2"/>

            <rect x="256" y="18" width="206" height="98" rx="10" fill="rgba(16,185,129,0.10)" stroke="rgba(16,185,129,0.35)"/>
            <text x="272" y="42" fill="#6ee7b7" font-size="12" font-weight="700">✨ FILTRE NATUREL</text>
            <text x="272" y="66" fill="#e2e8f0" font-size="11">Entre 9h et 15h, la moitié</text>
            <text x="272" y="84" fill="#e2e8f0" font-size="11">des petits soucis se sont</text>
            <text x="272" y="102" fill="#34d399" font-size="10.5" font-weight="600">déjà réglés tout seuls !</text>

            <path d="M468 67 L496 67" stroke="#22d3ee" stroke-width="2"/><polyline points="490 62 497 67 490 72" fill="none" stroke="#22d3ee" stroke-width="2"/>

            <rect x="502" y="18" width="208" height="98" rx="10" fill="rgba(6,182,212,0.10)" stroke="rgba(34,211,238,0.40)"/>
            <text x="518" y="42" fill="#67e8f9" font-size="12" font-weight="700">🕒 APRÈS 15h00</text>
            <text x="518" y="66" fill="#e2e8f0" font-size="11">Tu traites d’un seul coup</text>
            <text x="518" y="84" fill="#e2e8f0" font-size="11">les vrais problèmes restants</text>
            <text x="518" y="102" fill="#94a3b8" font-size="10">avec un plan écrit en 3 points</text>
        </svg>
    `;

    const SVG_QUESTIONS_FUNNEL = `
        <svg class="dp-org-svg" viewBox="0 0 720 142" role="img" aria-label="L'entonnoir des bonnes questions">
            <rect x="14" y="14" width="214" height="114" rx="10" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.28)"/>
            <text x="30" y="38" fill="#cbd5e1" font-size="11.5" font-weight="700">1. PROBLÈME DE SURFACE</text>
            <text x="30" y="62" fill="#94a3b8" font-size="11">« Je n’y arrive pas… »</text>
            <text x="30" y="82" fill="#94a3b8" font-size="11">Ce que les gens disent en</text>
            <text x="30" y="98" fill="#94a3b8" font-size="11">premier est rarement la cause.</text>

            <path d="M234 71 L258 71" stroke="#38bdf8" stroke-width="2"/><polyline points="252 66 259 71 252 76" fill="none" stroke="#38bdf8" stroke-width="2"/>

            <rect x="262" y="14" width="204" height="114" rx="10" fill="rgba(59,130,246,0.11)" stroke="rgba(59,130,246,0.38)"/>
            <text x="278" y="38" fill="#93c5fd" font-size="11.5" font-weight="700">2. CREUSER (2 + 2 QUESTIONS)</text>
            <text x="278" y="62" fill="#e2e8f0" font-size="11">Pose 2–3 questions calmes,</text>
            <text x="278" y="80" fill="#e2e8f0" font-size="11">puis 2–3 de plus avant de</text>
            <text x="278" y="98" fill="#e2e8f0" font-size="11">donner le moindre conseil.</text>

            <path d="M472 71 L496 71" stroke="#38bdf8" stroke-width="2"/><polyline points="490 66 497 71 490 76" fill="none" stroke="#38bdf8" stroke-width="2"/>

            <rect x="500" y="14" width="206" height="114" rx="10" fill="rgba(16,185,129,0.11)" stroke="rgba(16,185,129,0.40)"/>
            <text x="516" y="38" fill="#6ee7b7" font-size="11.5" font-weight="700">3. VRAI PROBLÈME RÉSOLU</text>
            <text x="516" y="62" fill="#e2e8f0" font-size="11">Tu découvres la vraie cause</text>
            <text x="516" y="80" fill="#e2e8f0" font-size="11">(ex : un souci personnel)</text>
            <text x="516" y="102" fill="#34d399" font-size="11" font-weight="600">→ 1 heure économisée !</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Règle 1 / 8',
            readTime: '1 min 15',
            title: 'Dirige ta journée (ou c’est elle qui te dirige) & garde ton équilibre',
            body: `
                <p>Le point de départ de toute gestion du temps tient en une phrase : <strong>soit tu diriges ta journée, soit ta journée te dirige</strong>. Il est souvent assez facile de lancer un projet ou une activité… mais si tu ne gardes pas le contrôle, ce que tu as lancé finit par te commander.</p>
                <div class="dp-org-quote dp-tmp-quote">🐯 <strong>L’image du tigre :</strong> faire naître un tigre est une chose ; apprendre à le maîtriser en est une autre. Si tu ne pilotes pas ton quotidien, il se retourne contre toi et te crée des problèmes en chaîne.</div>
                <p>Autre erreur très fréquente : croire que la solution est de travailler encore plus d’heures (12, 14 ou 18 heures par jour). Au bout d’un moment, sans équilibre, c’est <strong>ta santé, ton cœur et ta tension</strong> qui paient la facture. Tu n’as presque jamais besoin de faire <em>plus</em> d’heures — tu as besoin de <strong>mieux utiliser les heures que tu as déjà</strong>.</p>
            `
        },
        {
            num: 'Règle 2 / 8',
            readTime: '1 min 30',
            title: 'Penser sur papier & séparer le majeur du mineur',
            body: `
                <p>Pour bien utiliser ton temps, tu dois savoir <strong>pourquoi</strong> tu te lèves le matin : des objectifs écrits sur le long terme (par exemple sur 5 à 10 ans) qui te donnent de l’élan, traduits ensuite en <strong>plans concrets sur 6 mois et 1 an</strong>, relus régulièrement.</p>
                <p>Si tu gardes tout dans ta tête, des détails importants passent à la trappe (factures, papiers, engagements). La règle la plus rentable en gestion du temps est toute simple : <strong>apprends à penser sur papier</strong>.</p>
                <ul class="dp-org-ul">
                    <li><strong>Sépare l’essentiel (le majeur) du secondaire (le mineur) :</strong> il est très facile de rester occupé toute la journée (sortir les poubelles, laver la voiture, régler un petit détail, faire des petites courses).</li>
                    <li><strong>Vérifie ce qui t’occupe :</strong> être occupé ne veut pas dire progresser. Mets ton plan de match sur papier pour t’assurer que tes meilleures heures vont sur ce qui change vraiment ta vie.</li>
                </ul>
            `,
            diagram: SVG_MAJOR_MINOR
        },
        {
            num: 'Règle 3 / 8',
            readTime: '1 min 30',
            title: 'Concentration totale : « Où que tu sois, sois là »',
            body: `
                <p>Avoir l’esprit ailleurs est dangereux sur la route… et tout aussi destructeur pour ton efficacité. Beaucoup commencent leur journée de travail dès la douche ou la table du petit-déjeuner, en ruminant déjà leurs tâches : résultat, ils gâchent leur matinée.</p>
                <p>Pire encore : quand ils sont au travail, ils rêvent d’être à la plage ou en repos ; et quand ils sont enfin à la plage, ils culpabilisent en pensant au travail ! Tout se mélange et rien n’est vraiment bien vécu.</p>
                <ul class="dp-org-ul">
                    <li><strong>Règle simple :</strong> <em>« Où que tu sois, sois vraiment là. »</em> Au petit-déjeuner, profite du repas. Dans une conversation, écoute vraiment. Sur le trajet, observe autour de toi. Et quand tu démarres ton travail, sois-y à 100 %.</li>
                    <li><strong>Quand tu travailles, travaille — quand tu profites, profite :</strong> si tu prévois de t’arrêter tôt à 15h pour t’amuser, tu risques de penser à 15h toute la matinée. Sépare franchement tes vrais blocs de travail intense (comme un constructeur qui travaille 5 jours à fond, puis coupe complètement plusieurs jours) et tes vrais temps libres, adaptés à ta propre vie.</li>
                </ul>
            `,
            diagram: SVG_PRESENCE
        },
        {
            num: 'Règle 4 / 8',
            readTime: '1 min',
            title: 'Apprendre à dire « Non » avant de surcharger ton agenda',
            body: `
                <p>La majorité des problèmes d’agenda surchargé viennent d’une seule difficulté : <strong>ne pas avoir osé dire « non » au bon moment</strong>.</p>
                <p>Sur l’instant, dire « oui » paraît plus confortable pour faire plaisir. Mais ensuite, c’est beaucoup plus pénible et gênant de devoir rappeler, trouver des excuses, annuler ou tout réorganiser dans la panique.</p>
                <div class="dp-org-quote dp-tmp-quote">🗣️ <strong>Phrase à retenir :</strong> « Ne laisse pas ta bouche surcharger ton dos. » Il vaut toujours mieux dire un <em>non</em> calme et honnête tout de suite qu’un <em>oui</em> que tu ne pourras pas tenir.</div>
            `
        },
        {
            num: 'Règle 5 / 8',
            readTime: '1 min 15',
            title: 'Te connaître honnêtement : changer OU compenser',
            body: `
                <p>Un secret trop peu enseigné en gestion du temps : <strong>analyse lucidement comment tu es fait</strong>. Nous avons tous des points forts… et des tâches pour lesquelles nous sommes franchement mauvais (oublier de poster un document, repousser la comptabilité, oublier des petites commissions).</p>
                <p>Comme l’anecdote de ce chef d’entreprise qui oubliait toujours les chèques qu’on lui confiait (retrouvés ensuite au pressing !) : promettre « la prochaine fois je ferai attention » ne marche pas indéfiniment. Il a fini par instaurer une règle simple : ne jamais lui confier de courses, et <strong>confier la comptabilité / paperasse à quelqu’un dont c’est le métier</strong>.</p>
                <div class="dp-org-tip"><strong>💡 Application concrète :</strong> si tu te promets année après année de gérer un truc que tu ne fais jamais (impôts, papiers, rangement, technique), arrête de te sentir coupable : <strong>mets en place une compensation</strong> (un rappel automatique, un échange de services ou quelqu’un de compétent pour s’en charger).</div>
            `
        },
        {
            num: 'Règle 6 / 8',
            readTime: '1 min 30',
            title: 'Maîtriser le téléphone & la règle des « problèmes après 15h »',
            body: `
                <p>Le téléphone est un outil formidable, mais sans règles il détruit ton focus au travail comme à la maison. Voici 3 habitudes simples qui font gagner des heures chaque semaine :</p>
                <ul class="dp-org-ul">
                    <li><strong>Prépare un mini-plan avant d’appeler :</strong> écris les 3 points dont tu veux parler avant de composer le numéro. Tu évites de digresser 20 minutes et d’oublier le point le plus important à la fin de l’appel. En plus, ça te laisse une <strong>trace écrite</strong> de ce qui a été dit.</li>
                    <li><strong>Sache laisser sonner à la maison :</strong> tu n’es pas obligé de décrocher en plein repas ou moment familial. Mettre en silencieux ou ne pas répondre tout de suite protège ta vie personnelle.</li>
                    <li><strong>Regroupe les problèmes après 15h :</strong> quand un petit souci ou une question arrive à 9h du matin, ne casse pas ton travail pour le traiter tout de suite. Note-le pour un créneau dédié l’après-midi (ex. après 15h). Résultat étonnant : <strong>très souvent, le problème se règle tout seul avant 15h</strong> — et tu évites de répéter 10 fois les mêmes explications en regroupant les questions.</li>
                </ul>
            `,
            diagram: SVG_PROBLEMS_15H
        },
        {
            num: 'Règle 7 / 8',
            readTime: '1 min',
            title: 'Rester alerte : moderniser tes méthodes, lire & raccourcir les distances',
            body: `
                <p>On perd un temps énorme par simple habitude, en continuant d’utiliser de vieilles méthodes lentes depuis des années alors qu’une solution moderne prend 10 fois moins de temps (comme continuer à tout calculer à la main au lieu d’utiliser un outil simple sur ordinateur).</p>
                <ul class="dp-org-ul">
                    <li><strong>Fais le tri dans tes habitudes lentes :</strong> demande-toi régulièrement : <em>« Est-ce que cette tâche que je fais en 3 heures ne pourrait pas se faire en 20 minutes avec un meilleur outil ou une meilleure méthode ? »</em></li>
                    <li><strong>« Ne traverse pas la ville avant d’avoir traversé la rue » :</strong> avant de faire 40 kilomètres pour un contact ou une opportunité lointaine, regarde d’abord les opportunités simples juste à côté de toi. Raccourcis les trajets et les détours inutiles.</li>
                    <li><strong>Lis et pioche des idées :</strong> chaque situation est unique. Lire des livres ou résumés sur la gestion du temps t’apporte des astuces sur mesure que tu adaptes à ta propre façon de vivre.</li>
                </ul>
            `
        },
        {
            num: 'Règle 8 / 8',
            readTime: '1 min 15',
            title: 'Poser de vraies questions pour économiser des heures',
            body: `
                <p>Avant de te lancer dans une longue explication ou de conseiller quelqu’un pendant une heure, <strong>pose d’abord des questions</strong>. Sans ça, il est très facile de parler longuement du mauvais sujet — voire de ne pas t’adresser au vrai besoin de la personne.</p>
                <p>Une règle d’or en communication : <strong>au début, les gens expriment presque toujours le problème de surface, pas le vrai problème.</strong> Quelqu’un qui dit « je n’arrive plus à avancer au travail » a peut-être en réalité un souci personnel à la maison. Si tu lui donnes 20 conseils techniques sans avoir creusé, tu perds ton temps et le sien.</p>
                <div class="dp-org-tip"><strong>🎯 Méthode rapide :</strong> pose 2 ou 3 questions ouvertes, écoute vraiment, puis pose 2 ou 3 questions de plus pour aller à la racine. En 3 minutes de bonnes questions, tu économises souvent 1 heure de discussion inutile.</div>
            `,
            diagram: SVG_QUESTIONS_FUNNEL
        }
    ];

    window.DevPersoTempsData = {
        id: TEMPS_ID,
        title: 'Maîtrise du Temps : Méthode Concrète',
        badge: 'Formation complète 10 min · 8 Règles d’Or · 4 Schémas · 11 Questions',
        summary: 'Les 8 règles concrètes pour diriger tes journées : séparer le majeur du mineur, penser sur papier, être 100 % présent, dire non, compenser ses points faibles, maîtriser le téléphone, regrouper les problèmes et poser les bonnes questions.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
