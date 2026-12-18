// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : TRANSFORMER UNE IDÉE EN RÉALITÉ
// Lecture ~10 min · 7 Chapitres · 4 Schémas visuels · 11 Questions (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const CREATION_ID = 'formation-idee-realite';

    const QUESTIONS = [
        {
            id: 'cq01', pillar: 'Étape 1 · Vision claire',
            label: '1. Quelle idée ou quel projet important (encore invisible aujourd’hui) peux-tu décrire avec autant de détails précis que la « maison dans l’Idaho » avant même qu’il existe ?',
            hint: 'Plus ta vision intérieure est claire et détaillée, plus elle devient facile à concrétiser.',
            placeholder: 'Mon projet / ma vision décrite concrètement comme si j’y étais déjà : …'
        },
        {
            id: 'cq02', pillar: 'Étape 2 · Ton témoignage',
            label: '2. Quelle réussite ou difficulté déjà surmontée dans ta vie te prouve aujourd’hui : « Si j’ai déjà réussi une fois, je peux le refaire » ?',
            hint: 'Tes propres victoires passées sont l’un des carburants les plus puissants de ta confiance.',
            placeholder: 'Une preuve réelle tirée de mon propre parcours : …'
        },
        {
            id: 'cq03', pillar: 'Étape 2 · Inspiration',
            label: '3. Quelle histoire vraie (une personne partie de rien ou de dettes qui a réussi) t’inspire le plus à croire que c’est aussi possible pour toi ?',
            hint: 'Lire et écouter de vrais témoignages rappelle à ton esprit que les possibilités sont immenses.',
            placeholder: 'Un parcours ou exemple qui renforce ma conviction : …'
        },
        {
            id: 'cq04', pillar: 'Foi lucide · Réalité',
            label: '4. Sur le domaine qui compte le plus pour toi maintenant, quelle réalité dois-tu regarder en face sans te mentir (sans l’ignorer, mais sans l’exagérer par 10 non plus) ?',
            hint: 'La vraie confiance n’a pas peur d’appeler un désordre un désordre : c’est le point de départ pour le réparer.',
            placeholder: 'La situation réelle telle qu’elle est aujourd’hui, simplement et sans drame : …'
        },
        {
            id: 'cq05', pillar: 'Regarder sous la surface',
            label: '5. Y a-t-il un sujet (finances, santé, organisation, relation) où tu ne regardes que la surface — et quelle vérification honnête dois-tu faire pour tout voir clairement ?',
            hint: 'Regarder sous la surface évite les mauvaises surprises et te redonne le contrôle.',
            placeholder: 'Ce que je décide de vérifier lucidement cette semaine : …'
        },
        {
            id: 'cq06', pillar: 'Foi vs Folie',
            label: '6. À quoi ressemblerait cette situation en mieux dans 6 à 12 mois — avec un objectif à la fois ambitieux (foi) et réaliste dans le temps (sans illusions) ?',
            hint: 'Vise grand dans un délai raisonnable : l’abondance est accessible sans attendre un miracle tombé du ciel.',
            placeholder: 'Ma vision ambitieuse mais réaliste à 6–12 mois : …'
        },
        {
            id: 'cq07', pillar: 'Étape 3 · Action disciplinée',
            label: '7. Quelle compétence précise dois-tu apprendre — ou quelle discipline régulière dois-tu accueillir (au lieu de t’agiter au hasard) — pour rendre cette idée réelle ?',
            hint: 'La conviction sans action ne crée rien ; l’action habile et disciplinée termine le processus.',
            placeholder: 'La discipline concrète ou compétence que j’accueille maintenant : …'
        },
        {
            id: 'cq08', pillar: 'Règle des 30 mètres',
            label: '8. Même si tout le chemin reste encore dans le brouillard, quels sont les « 30 premiers mètres » déjà visibles que tu peux parcourir dès cette semaine ?',
            hint: 'Ne cherche pas à voir toute la route : marche sur les 30 premiers mètres, et les 30 suivants apparaîtront.',
            placeholder: 'Les 2 ou 3 étapes déjà claires juste devant moi : …'
        },
        {
            id: 'cq09', pillar: 'Horizon élargi',
            label: '9. Une fois ces premiers 30 mètres franchis, quelle opportunité encore plus grande pourrais-tu découvrir pour la suite ?',
            hint: 'Laisse-toi la chance de découvrir que ton avenir peut dépasser ce que tu arrives à imaginer aujourd’hui.',
            placeholder: 'Ce qui pourrait s’ouvrir ensuite si je tiens mes premiers pas : …'
        },
        {
            id: 'cq10', pillar: 'Rythme 6 + 1 jours',
            label: '10. Comment vas-tu protéger un vrai jour (ou créneau sacré) de repos et de recul chaque semaine (proches, spiritualité, relecture de tes notes) pour aiguiser ton plan ?',
            hint: '6 jours d’action disciplinée + 1 jour pour souffler, prendre du recul et affiner ta méthode.',
            placeholder: 'Mon temps hebdomadaire de repos, de recul et de bilan : …'
        },
        {
            id: 'cq11', pillar: 'Premier pas immédiat',
            label: '11. Quel est LE tout premier pas concret (15 à 30 minutes) que tu vas faire dès aujourd’hui pour transformer ton idée invisible en action réelle ?',
            hint: 'Une petite action réelle aujourd’hui vaut mille idées qui dorment dans la tête.',
            placeholder: 'Mon tout premier pas concret dès aujourd’hui : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (THÈME LUMIÈRE CRÉATRICE · OR SOLAIRE & CHAMPAGNE)
    // ----------------------------------------------------------------------
    const SVG_3_STEP_MIRACLE = `
        <svg class="dp-org-svg" viewBox="0 0 720 150" role="img" aria-label="Les 3 étapes pour transformer une idée invisible en réalité concrète">
            <text x="14" y="22" fill="#fef08a" font-size="12" font-weight="700">✨ TRANSFORMER « RIEN » (UNE IDÉE) EN RÉALITÉ CONCRÈTE — LA FORMULE EN 3 ÉTAPES</text>

            <rect x="14" y="34" width="212" height="104" rx="10" fill="rgba(234,179,8,0.12)" stroke="rgba(250,204,21,0.44)"/>
            <text x="28" y="56" fill="#fde047" font-size="11.2" font-weight="700">1. IMAGINER (VISION)</text>
            <text x="28" y="76" fill="#f8fafc" font-size="10.2">Voir clairement ce qui est</text>
            <text x="28" y="92" fill="#f8fafc" font-size="10.2">possible avant que ça existe</text>
            <text x="28" y="114" fill="#fef08a" font-size="9.8" font-weight="600">Ex : faire visiter sa future</text>
            <text x="28" y="128" fill="#fef08a" font-size="9.8" font-weight="600">maison sur un terrain vide</text>

            <path d="M232 86 L254 86" stroke="#eab308" stroke-width="2.3"/><polyline points="248 81 255 86 248 91" fill="none" stroke="#eab308" stroke-width="2.3"/>

            <rect x="258" y="34" width="212" height="104" rx="10" fill="rgba(249,115,22,0.12)" stroke="rgba(251,146,60,0.44)"/>
            <text x="272" y="56" fill="#fdba74" font-size="11.2" font-weight="700">2. CROIRE (POUR TOI)</text>
            <text x="272" y="76" fill="#f8fafc" font-size="10.2">Passer de « c’est possible »</text>
            <text x="272" y="92" fill="#f8fafc" font-size="10.2">à « c’est possible POUR MOI »</text>
            <text x="272" y="114" fill="#fed7aa" font-size="9.8" font-weight="600">• Témoignages des autres</text>
            <text x="272" y="128" fill="#fed7aa" font-size="9.8" font-weight="600">• Tes propres victoires</text>

            <path d="M476 86 L498 86" stroke="#34d399" stroke-width="2.3"/><polyline points="492 81 499 86 492 91" fill="none" stroke="#34d399" stroke-width="2.3"/>

            <rect x="502" y="34" width="204" height="104" rx="10" fill="rgba(16,185,129,0.13)" stroke="rgba(52,211,153,0.46)"/>
            <text x="516" y="56" fill="#6ee7b7" font-size="11.2" font-weight="700">3. ACTION DISCIPLINÉE</text>
            <text x="516" y="76" fill="#f8fafc" font-size="10.2">Travail habile & régulier</text>
            <text x="516" y="92" fill="#f8fafc" font-size="10.2">(jamais au hasard)</text>
            <text x="516" y="116" fill="#34d399" font-size="10" font-weight="700">→ Hôtel, santé, entreprise,</text>
            <text x="516" y="130" fill="#34d399" font-size="10" font-weight="700">   projet réel & vivant ✓</text>
        </svg>
    `;

    const SVG_3_STEP_FAITH = `
        <svg class="dp-org-svg" viewBox="0 0 720 140" role="img" aria-label="Les 3 étapes de la foi lucide : voir tel que c'est, voir mieux, rendre meilleur">
            <rect x="12" y="14" width="214" height="112" rx="10" fill="rgba(148,163,184,0.09)" stroke="rgba(148,163,184,0.34)"/>
            <text x="26" y="38" fill="#e2e8f0" font-size="11.2" font-weight="700">1. VOIR TEL QUE C’EST</text>
            <text x="26" y="60" fill="#cbd5e1" font-size="10.2">Regarder les faits en face :</text>
            <text x="26" y="77" fill="#cbd5e1" font-size="10.2">si c’est cassé ou en désordre,</text>
            <text x="26" y="94" fill="#cbd5e1" font-size="10.2">l’admettre sans se mentir.</text>
            <text x="26" y="115" fill="#94a3b8" font-size="9.8" font-weight="600">Lucidité totale</text>

            <path d="M232 70 L252 70" stroke="#eab308" stroke-width="2.2"/><polyline points="246 65 253 70 246 75" fill="none" stroke="#eab308" stroke-width="2.2"/>

            <rect x="256" y="14" width="214" height="112" rx="10" fill="rgba(234,179,8,0.12)" stroke="rgba(250,204,21,0.44)"/>
            <text x="270" y="38" fill="#fde047" font-size="11.2" font-weight="700">2. VOIR MIEUX QUE C’EST</text>
            <text x="270" y="60" fill="#f8fafc" font-size="10.2">Le désordre est pour aujourd’hui.</text>
            <text x="270" y="77" fill="#f8fafc" font-size="10.2">Regarde vers demain, projette,</text>
            <text x="270" y="94" fill="#f8fafc" font-size="10.2">imagine une meilleure suite.</text>
            <text x="270" y="115" fill="#fef08a" font-size="9.8" font-weight="600">Vision d’avenir</text>

            <path d="M476 70 L496 70" stroke="#34d399" stroke-width="2.2"/><polyline points="490 65 497 70 490 75" fill="none" stroke="#34d399" stroke-width="2.2"/>

            <rect x="500" y="14" width="208" height="112" rx="10" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.44)"/>
            <text x="514" y="38" fill="#6ee7b7" font-size="11.2" font-weight="700">3. RENDRE MEILLEUR</text>
            <text x="514" y="60" fill="#e2e8f0" font-size="10.2">Investir ta foi dans le muscle</text>
            <text x="514" y="77" fill="#e2e8f0" font-size="10.2">et dans des actions concrètes</text>
            <text x="514" y="94" fill="#e2e8f0" font-size="10.2">qui transforment la situation.</text>
            <text x="514" y="115" fill="#34d399" font-size="9.8" font-weight="700">→ Résultat réel ✓</text>
        </svg>
    `;

    const SVG_FAITH_GUARDRAILS = `
        <svg class="dp-org-svg" viewBox="0 0 720 144" role="img" aria-label="Les garde-fous entre dramatisation, foi lucide et folie irréaliste">
            <rect x="12" y="14" width="210" height="116" rx="10" fill="rgba(239,68,68,0.08)" stroke="rgba(248,113,113,0.36)"/>
            <text x="26" y="38" fill="#fca5a5" font-size="11" font-weight="700">⚠️ PIÈGE 1 : EXAGÉRER</text>
            <text x="26" y="60" fill="#cbd5e1" font-size="10.2">• Multiplier un souci ×10</text>
            <text x="26" y="78" fill="#cbd5e1" font-size="10.2">• Ou à l’inverse, ne regarder</text>
            <text x="26" y="94" fill="#cbd5e1" font-size="10.2">  que la surface sans vérifier</text>
            <text x="26" y="116" fill="#f87171" font-size="9.8" font-weight="600">→ Paralysie ou déni</text>

            <rect x="236" y="14" width="248" height="116" rx="10" fill="rgba(234,179,8,0.14)" stroke="rgba(250,204,21,0.52)"/>
            <text x="252" y="38" fill="#fef08a" font-size="11.2" font-weight="700">🎯 ZONE JUSTE : FOI LUCIDE</text>
            <text x="252" y="60" fill="#f8fafc" font-size="10.2">• Problème vu à sa juste taille</text>
            <text x="252" y="78" fill="#f8fafc" font-size="10.2">• Objectifs grands dans un délai</text>
            <text x="252" y="94" fill="#f8fafc" font-size="10.2">  raisonnable & ouvert à plus grand</text>
            <text x="252" y="116" fill="#fde047" font-size="10" font-weight="700">✅ Abondance sans perdre la tête</text>

            <rect x="498" y="14" width="210" height="116" rx="10" fill="rgba(168,85,247,0.09)" stroke="rgba(192,132,252,0.36)"/>
            <text x="512" y="38" fill="#e9d5ff" font-size="11" font-weight="700">⚠️ PIÈGE 2 : LA FOLIE</text>
            <text x="512" y="60" fill="#cbd5e1" font-size="10.2">• Croire que la réussite tombe</text>
            <text x="512" y="78" fill="#cbd5e1" font-size="10.2">  du ciel du jour au lendemain</text>
            <text x="512" y="94" fill="#cbd5e1" font-size="10.2">  sans travail ni durée</text>
            <text x="512" y="116" fill="#d8b4fe" font-size="9.8" font-weight="600">→ Désillusion rapide</text>
        </svg>
    `;

    const SVG_FOG_30M = `
        <svg class="dp-org-svg" viewBox="0 0 720 132" role="img" aria-label="La règle des 30 mètres dans le brouillard et le rythme 6 jours plus 1">
            <rect x="12" y="18" width="208" height="96" rx="10" fill="rgba(148,163,184,0.10)" stroke="rgba(148,163,184,0.36)"/>
            <text x="26" y="42" fill="#e2e8f0" font-size="11" font-weight="700">🌫️ 1. PREMIERS 30 MÈTRES</text>
            <text x="26" y="64" fill="#cbd5e1" font-size="10">Dans le brouillard, tu ne vois</text>
            <text x="26" y="80" fill="#cbd5e1" font-size="10">que 30 m devant toi ?</text>
            <text x="26" y="98" fill="#fef08a" font-size="10" font-weight="700">→ Marche ces 30 mètres !</text>

            <path d="M226 66 L252 66" stroke="#eab308" stroke-width="2.2"/><polyline points="246 61 253 66 246 71" fill="none" stroke="#eab308" stroke-width="2.2"/>

            <rect x="256" y="18" width="208" height="96" rx="10" fill="rgba(234,179,8,0.12)" stroke="rgba(250,204,21,0.44)"/>
            <text x="270" y="42" fill="#fde047" font-size="11" font-weight="700">🔭 2. +30 MÈTRES VISIBLES</text>
            <text x="270" y="64" fill="#f8fafc" font-size="10">En avançant, 30 nouveaux</text>
            <text x="270" y="80" fill="#f8fafc" font-size="10">mètres s’éclairent et ta</text>
            <text x="270" y="98" fill="#fde047" font-size="10" font-weight="700">confiance grandit vite !</text>

            <path d="M470 66 L496 66" stroke="#34d399" stroke-width="2.2"/><polyline points="490 61 497 66 490 71" fill="none" stroke="#34d399" stroke-width="2.2"/>

            <rect x="500" y="18" width="208" height="96" rx="10" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.44)"/>
            <text x="514" y="42" fill="#6ee7b7" font-size="11" font-weight="700">📅 3. RYTHME 6 J + 1 J</text>
            <text x="514" y="64" fill="#e2e8f0" font-size="10">6 jours d’action disciplinée</text>
            <text x="514" y="80" fill="#e2e8f0" font-size="10">+ 1 jour de repos, proches</text>
            <text x="514" y="98" fill="#34d399" font-size="10" font-weight="700">& recul pour affiner le plan</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Chapitre 1 / 7',
            readTime: '1 min 30',
            title: 'Étape 1 : Imaginer les possibilités (l’histoire de la maison dans l’Idaho)',
            body: `
                <p>Comment transforme-t-on « rien » en quelque chose de concret ? Tout commence par <strong>les idées et l’imagination</strong>. On les appelle « rien » uniquement parce qu’on ne peut pas encore les toucher comme un meuble — mais un hôtel, une entreprise, une grande chanson ou un vaccin contre la polio (comme le vaccin Salk) sont tous nés d’une simple idée !</p>
                <p>Albert Einstein disait que rien ne va plus vite que la vitesse de la lumière. Un mentor lui a répondu : <em>« Peut-être que la pensée va encore plus vite ! »</em> — en un seul instant, ton esprit peut explorer ton passé et projeter ton avenir.</p>
                <div class="dp-org-quote dp-cre-quote">🏡 <strong>La visite de la maison invisible :</strong> avant de poser une seule brique pour la maison de sa famille dans l’Idaho, il emmenait ses amis sur le terrain vide et leur faisait <em>visiter la maison</em> : « Ici c’est le garage pour 3 voitures… ici la cheminée en brique d’un côté et en pierre de l’autre… et voici la cuisine avec cette belle vue par la fenêtre ! » Sa vision était si vivante que ses amis regardaient littéralement par la fenêtre imaginaire.</div>
                <p>Pour élargir ton imagination, nourris-toi de livres, de conférences et de vraies histoires de personnes parties de zéro : elles prouvent que <strong>les possibilités sont illimitées</strong>.</p>
            `
        },
        {
            num: 'Chapitre 2 / 7',
            readTime: '1 min 30',
            title: 'Étape 2 : Croire que c’est possible POUR TOI (la force des 2 témoignages)',
            body: `
                <p>Imaginer que de belles choses existent est la première étape. La deuxième étape — décisive — consiste à <strong>croire que ce qui est possible est aussi possible POUR TOI</strong>. C’est ce qu’on appelle la foi (la conviction intérieure).</p>
                <ul class="dp-org-ul">
                    <li><strong>1. Le témoignage des autres :</strong> entendre quelqu’un qui a démarré « sous la cave », avec des dettes et pas un centime, puis qui a tout redressé te dire : <em>« Si j’ai pu le faire, tu peux le faire ; si j’ai pu changer, tu peux changer ! »</em></li>
                    <li><strong>2. Ton propre témoignage :</strong> te souvenir de tes victoires passées : <em>« Si je l’ai déjà fait une fois, je peux le refaire ; si j’ai réussi l’an dernier, je peux recommencer cette année ! »</em></li>
                </ul>
                <p>Un grand auteur résume ainsi cette conviction : elle est déjà <strong>une première pièce du réel et une preuve intérieure</strong>. On ne la voit pas encore avec les yeux physiques, mais on la voit déjà clairement avec « l’œil intérieur » — prête à prendre forme.</p>
            `
        },
        {
            num: 'Chapitre 3 / 7',
            readTime: '1 min 30',
            title: 'Étape 3 : L’Action Disciplinée — la pièce qui achève le miracle',
            body: `
                <p>Voici la troisième et dernière étape indispensable : <strong>se mettre au travail et rendre la vision réelle.</strong> Retiens cette règle d’or : <strong>la conviction sans action ne sert à rien ; la conviction investie dans l’action disciplinée crée la réalité.</strong></p>
                <p>C’est par l’action que l’idée devient une carrière, une entreprise utile aux autres, une bonne santé, un bon mariage, une association ou une œuvre musicale.</p>
                <ul class="dp-org-ul">
                    <li><strong>Activité disciplinée ≠ agitation au hasard :</strong> il ne s’agit pas de foncer tête baissée en agitant les bras ! Les grands artistes, écrivains et bâtisseurs pratiquent une <strong>activité habile et disciplinée</strong> : suivre des cours pour apprendre les compétences, fréquenter des personnes qui enseignent les bonnes méthodes.</li>
                    <li><strong>Accueillir les disciplines avec maturité :</strong> beaucoup repoussent les disciplines parce qu’elles demandent des efforts. Dès que tu comprends qu’elles sont <strong>la dernière pièce qui rend le miracle possible</strong>, tu les accueilles avec respect et enthousiasme !</li>
                </ul>
            `,
            diagram: SVG_3_STEP_MIRACLE
        },
        {
            num: 'Chapitre 4 / 7',
            readTime: '1 min 30',
            title: 'La Foi lucide en 3 temps : voir vrai, voir mieux, rendre meilleur',
            body: `
                <p>Beaucoup croient à tort qu’avoir la foi signifie fermer les yeux sur les problèmes. C’est tout le contraire ! Si tout allait parfaitement bien, tu n’aurais pas besoin de foi. La vraie foi n’ignore jamais le négatif — <strong>elle s’en sert comme point de départ</strong> en 3 temps simples :</p>
                <ul class="dp-org-ul">
                    <li><strong>1. Voir les choses telles qu’elles sont :</strong> si c’est en désordre, appelle ça un désordre ; si c’est cassé, admets que c’est cassé. Pas besoin de faire semblant : regarder la réalité en face est le début de la force.</li>
                    <li><strong>2. Les voir MEILLEURES qu’elles ne sont :</strong> le désordre est pour aujourd’hui, mais en tant qu’être humain tu peux regarder vers demain et la semaine prochaine — faire des projets et imaginer une issue bien meilleure.</li>
                    <li><strong>3. Les RENDRE meilleures qu’elles ne sont :</strong> investis ta conviction dans « le muscle » — dans des actions concrètes qui transforment réellement la situation !</li>
                </ul>
            `,
            diagram: SVG_3_STEP_FAITH
        },
        {
            num: 'Chapitre 5 / 7',
            readTime: '1 min 30',
            title: 'Les 4 garde-fous pour rester lucide (Foi vs Folie)',
            body: `
                <p>Pour que ta confiance reste solide et efficace, garde toujours en tête <strong>4 garde-fous très concrets</strong> :</p>
                <ul class="dp-org-ul">
                    <li><strong>1. Ne vois pas le problème PIRE qu’il n’est :</strong> n’en fais pas une montagne en multipliant sa gravité par 10 dans ta tête. Prends-le exactement pour ce qu’il est.</li>
                    <li><strong>2. Regarde quand même sous la surface :</strong> sans dramatiser, assure-toi de ne pas regarder uniquement la surface — vérifie les vrais faits en dessous pour agir sur du solide.</li>
                    <li><strong>3. Ne franchis pas la ligne entre la Foi et la Folie :</strong> oui, il est tout à fait possible de bâtir l’abondance et la prospérité dans un délai raisonnable ; mais attendre que tout tombe du ciel du jour au lendemain sans effort, c’est de la folie, pas de la foi.</li>
                    <li><strong>4. Laisse la porte ouverte à plus grand que ce que tu vois au départ :</strong> ta vision d’aujourd’hui n’est qu’un point de départ — en avançant, tu découvriras que beaucoup plus est possible !</li>
                </ul>
            `,
            diagram: SVG_FAITH_GUARDRAILS
        },
        {
            num: 'Chapitre 6 / 7',
            readTime: '1 min 15',
            title: 'La règle des 30 mètres dans le brouillard',
            body: `
                <p>Tu n’as jamais besoin de voir les 10 prochains kilomètres pour commencer à avancer ! Retiens l’image simple de la <strong>nuit de brouillard</strong> :</p>
                <div class="dp-org-tip"><strong>🌫️ Avance sur ce que tu vois déjà :</strong> si tout ce que tu arrives à voir dans le brouillard devant toi, ce sont les <strong>30 premiers mètres</strong>, marche simplement sur ces 30 premiers mètres ! Une fois arrivé là, tu verras automatiquement <strong>30 mètres de plus</strong> — et ainsi de suite jusqu’au bout.</div>
                <p>Fais le premier pas sur ce que tu crois déjà possible aujourd’hui. Dès que tu mets ta confiance en mouvement, ton imagination et tes possibilités s’élargissent d’elles-mêmes.</p>
            `
        },
        {
            num: 'Chapitre 7 / 7',
            readTime: '1 min 15',
            title: 'Le rythme durable : 6 jours d’action disciplinée + 1 jour de recul',
            body: `
                <p>L’action termine le processus de création — et l’ancienne formule de vie propose un rythme remarquablement intelligent pour tenir sur la durée :</p>
                <ul class="dp-org-ul">
                    <li><strong>6 jours d’activité disciplinée</strong> pour construire pas à pas tes projets, tes compétences, ta santé et tes résultats.</li>
                    <li><strong>1 jour de repos, de recul et d’étude (le 7e jour) :</strong> souffler, nourrir ta vie spirituelle, profiter de ta famille et de tes amis, et <strong>prendre du recul sur ta semaine</strong> : <em>« Comment avance mon processus ? Comment puis-je aiguiser et améliorer mes actions dès lundi pour obtenir de meilleurs résultats ? »</em></li>
                </ul>
            `,
            diagram: SVG_FOG_30M
        }
    ];

    window.DevPersoCreationData = {
        id: CREATION_ID,
        title: 'Transformer une Idée en Réalité : Imagination, Foi & Action',
        badge: 'Formation complète 10 min · 7 Chapitres · 4 Schémas · 11 Questions',
        summary: 'Passer d’une idée invisible au concret en 3 étapes (imaginer la « maison dans l’Idaho », croire que c’est possible pour toi, agir avec discipline), garder une foi lucide sans nier les problèmes, avancer de 30 m dans le brouillard et adopter le rythme 6 + 1 jours.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
