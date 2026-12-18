// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : MAÎTRISE ÉMOTIONNELLE & ART DU LÂCHER-PRISE
// Lecture ~10 min · 7 Chapitres · 4 Schémas visuels · 11 Questions (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const EMOTIONS_ID = 'formation-maitrise-emotionnelle';

    const QUESTIONS = [
        {
            id: 'eq01', pillar: 'Thermomètre émotionnel',
            label: '1. Sur l’échelle des émotions (de la honte/culpabilité en bas jusqu’à la paix/joie/amour en haut), à quel niveau te situes-tu le plus souvent cette semaine — et quel palier veux-tu viser en priorité ?',
            hint: 'Tes émotions sont le thermomètre de ton énergie vitale. Sois simplement honnête, sans jugement.',
            placeholder: 'Mon niveau moyen actuel : …\nLe palier que je veux cultiver (ex : neutralité, courage, paix) : …'
        },
        {
            id: 'eq02', pillar: 'Déclencheurs quotidiens',
            label: '2. Quels sont les 2 ou 3 déclencheurs précis qui te font redescendre brusquement dans la colère, la peur ou la frustration (trajet, finances, réseaux sociaux, remarque d’un proche…) ?',
            hint: 'Repérer ce qui te tire vers le bas est déjà la moitié du chemin pour ne plus le subir.',
            placeholder: 'Mes déclencheurs les plus fréquents : …'
        },
        {
            id: 'eq03', pillar: 'Piège du manque',
            label: '3. Dans quel domaine te retrouves-tu parfois dans l’énergie du manque ou du besoin d’approbation (« si seulement… », « j’aimerais tellement… », te comparer aux autres) ?',
            hint: 'Vouloir à tout prix la validation extérieure ou la vie d’un autre te maintient dans la sensation de manque.',
            placeholder: 'Là où je cherche trop l’approbation ou où je me compare : …'
        },
        {
            id: 'eq04', pillar: 'Culpabilité & Fuite',
            label: '4. Y a-t-il un sujet qui réveille encore de la culpabilité ou de la honte chez toi — et quelles distractions utilises-tu d’habitude pour éviter de ressentir cette gêne ?',
            hint: 'Culpabilité et honte sont les énergies les plus basses : on a souvent tendance à les fuir au lieu de les traverser.',
            placeholder: 'Le sujet sensible : …\nMa façon habituelle de le fuir (écrans, distraction, agitation…) : …'
        },
        {
            id: 'eq05', pillar: 'Étape 1 · Le Rocher',
            label: '5. Quel est le « rocher » concret (un événement, un souvenir, une relation ou un souci) qui te retient le plus au sol en ce moment ?',
            hint: 'Nomme clairement ce dont tu veux te détacher, comme dans la métaphore de la montgolfière.',
            placeholder: 'Le rocher précis que j’identifie aujourd’hui : …'
        },
        {
            id: 'eq06', pillar: 'Étape 1 · La Corde',
            label: '6. Quelle est « la corde » — c’est-à-dire l’histoire ou la croyance que tu te racontes à propos de ce rocher ?',
            hint: 'Ex : « Si j’échoue, je suis nul », « J’ai besoin de cette personne pour me sentir entier », « Je n’aurais jamais dû… ».',
            placeholder: 'L’histoire que je me raconte et qui m’attache à ce rocher : …'
        },
        {
            id: 'eq07', pillar: 'Étape 2 · Observer',
            label: '7. Quelles pensées reviennent le plus souvent en boucle dans ta tête sur ce sujet ? Écris-les simplement comme un observateur calme, sans les juger bonnes ou mauvaises.',
            hint: 'Observer une pensée plutôt que d’y réagir ou de vouloir la contrôler à force coupe déjà son pouvoir.',
            placeholder: 'Les pensées en boucle que j’observe de l’extérieur : …'
        },
        {
            id: 'eq08', pillar: 'Étape 3 · Ressentir',
            label: '8. Quelle émotion précise se cache sous ces pensées (tristesse, colère, peur, déception) — et où la sens-tu dans ton corps quand tu t’autorises simplement à la laisser exister ?',
            hint: 'Une émotion qu’on laisse vivre dans son corps sans la bloquer finit par se vider et s’estomper naturellement.',
            placeholder: 'L’émotion ressentie et la sensation physique (gorge, poitrine, ventre…) : …'
        },
        {
            id: 'eq09', pillar: 'Étape 4 · Pardon',
            label: '9. À qui (une autre personne, ou toi-même pour tes erreurs passées) peux-tu offrir un début de pardon aujourd’hui pour neutraliser la charge émotionnelle ?',
            hint: 'Pardonner ne veut pas dire valider ce qui a fait mal : c’est couper la corde qui te garde attaché à la souffrance.',
            placeholder: 'Ce que je choisis de pardonner (aux autres ou à moi-même) : …'
        },
        {
            id: 'eq10', pillar: 'Étape 4 · Bénéfices cachés',
            label: '10. En posant un regard neutre sur cette histoire difficile, quel bénéfice caché, quelle force ou quelle leçon t’a-t-elle malgré tout apporté ?',
            hint: 'Tu peux rester conscient que le rocher existe dans ton passé, tout en cessant d’y être attaché émotionnellement.',
            placeholder: 'Ce que cette épreuve m’a appris ou m’a permis de devenir : …'
        },
        {
            id: 'eq11', pillar: 'Rituel immédiat',
            label: '11. À quel moment précis de ta journée (ou face à quelle situation) vas-tu appliquer dès aujourd’hui la pause de 2 minutes « Identifier → Observer → Ressentir → Neutraliser » ?',
            hint: 'Une seule pratique concrète sur un vrai moment de tension vaut mieux que 10 lectures théoriques.',
            placeholder: 'Le moment précis où je vais pratiquer ce lâcher-prise aujourd’hui : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (THÈME AURORE SÉRÉNITÉ · ROSE CORAIL & OR)
    // ----------------------------------------------------------------------
    const SVG_EMOTION_SCALE = `
        <svg class="dp-org-svg" viewBox="0 0 720 205" role="img" aria-label="L'échelle des émotions du Dr David Hawkins">
            <text x="14" y="22" fill="#fbcfe8" font-size="12" font-weight="700">🌡️ L’ÉCHELLE DES ÉMOTIONS (THERMOMÈTRE DE TON ÉNERGIE VITALE — DR DAVID HAWKINS)</text>

            <!-- Zone 1 : Sommet -->
            <rect x="14" y="34" width="692" height="36" rx="8" fill="rgba(16,185,129,0.16)" stroke="rgba(52,211,153,0.50)"/>
            <text x="28" y="56" fill="#6ee7b7" font-size="11.5" font-weight="700">☀️ HAUTE ÉNERGIE (État naturel)</text>
            <text x="275" y="56" fill="#ecfdf5" font-size="11.5" font-weight="600">Paix  •  Joie  •  Amour</text>
            <text x="530" y="56" fill="#34d399" font-size="10.5">Qualité de vie maximale</text>

            <!-- Zone 2 : Équilibre & Pivot Neutralité -->
            <rect x="14" y="76" width="692" height="38" rx="8" fill="rgba(244,114,182,0.14)" stroke="rgba(244,114,182,0.48)"/>
            <text x="28" y="99" fill="#f9a8d4" font-size="11.5" font-weight="700">⚖️ ZONE D’ÉQUILIBRE & PIVOT</text>
            <text x="275" y="99" fill="#fdf2f8" font-size="11">Raison • Acceptation • Volonté • </text>
            <rect x="466" y="84" width="84" height="21" rx="5" fill="rgba(245,158,11,0.28)" stroke="rgba(251,191,36,0.75)"/>
            <text x="475" y="98" fill="#fef08a" font-size="10.5" font-weight="700">NEUTRALITÉ</text>
            <text x="558" y="99" fill="#fde68a" font-size="10">← Clé du lâcher-prise</text>

            <!-- Zone 3 : Transition & Tensions -->
            <rect x="14" y="120" width="692" height="36" rx="8" fill="rgba(245,158,11,0.11)" stroke="rgba(251,191,36,0.36)"/>
            <text x="28" y="142" fill="#fcd34d" font-size="11.5" font-weight="700">⚡ TRANSITION & TENSIONS</text>
            <text x="275" y="142" fill="#fef3c7" font-size="11">Courage • Fierté  →  Colère • Désir (manque) • Peur</text>

            <!-- Zone 4 : Basse énergie -->
            <rect x="14" y="162" width="692" height="36" rx="8" fill="rgba(239,68,68,0.12)" stroke="rgba(248,113,113,0.42)"/>
            <text x="28" y="184" fill="#fca5a5" font-size="11.5" font-weight="700">⬇️ ÉNERGIE LA PLUS BASSE</text>
            <text x="275" y="184" fill="#fee2e2" font-size="11">Deuil / Tristesse • Apathie • </text>
            <text x="444" y="184" fill="#f87171" font-size="11.5" font-weight="700">Culpabilité • Honte</text>
            <text x="580" y="184" fill="#fca5a5" font-size="10">Souffrance / fuite</text>
        </svg>
    `;

    const SVG_BALLOON_METAPHOR = `
        <svg class="dp-org-svg" viewBox="0 0 720 164" role="img" aria-label="Métaphore de la montgolfière, de la corde et du rocher">
            <rect x="12" y="14" width="212" height="136" rx="11" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.30)"/>
            <text x="26" y="38" fill="#cbd5e1" font-size="11.5" font-weight="700">🪨 LE ROCHER (Les faits)</text>
            <text x="26" y="62" fill="#94a3b8" font-size="10.8">• Un événement passé</text>
            <text x="26" y="80" fill="#94a3b8" font-size="10.8">• Une personne ou rupture</text>
            <text x="26" y="98" fill="#94a3b8" font-size="10.8">• Une idée ou situation</text>
            <text x="26" y="126" fill="#cbd5e1" font-size="10.2" font-weight="600">Tu n’as pas besoin de</text>
            <text x="26" y="140" fill="#cbd5e1" font-size="10.2" font-weight="600">supprimer le rocher.</text>

            <path d="M229 82 L251 82" stroke="#f472b6" stroke-width="2.2"/><polyline points="245 77 252 82 245 87" fill="none" stroke="#f472b6" stroke-width="2.2"/>

            <rect x="256" y="14" width="210" height="136" rx="11" fill="rgba(244,114,182,0.12)" stroke="rgba(244,114,182,0.45)"/>
            <text x="270" y="38" fill="#f9a8d4" font-size="11.5" font-weight="700">🪢 LA CORDE (Attachement)</text>
            <text x="270" y="62" fill="#f8fafc" font-size="10.8">• L’histoire que tu te</text>
            <text x="270" y="78" fill="#f8fafc" font-size="10.8">  racontes sur le rocher</text>
            <text x="270" y="98" fill="#f8fafc" font-size="10.8">• Le sens & l’émotion</text>
            <text x="270" y="114" fill="#f8fafc" font-size="10.8">  collés dessus</text>
            <text x="270" y="138" fill="#fde68a" font-size="10.5" font-weight="700">✂️ C’est ELLE qu’on lâche !</text>

            <path d="M471 82 L493 82" stroke="#34d399" stroke-width="2.2"/><polyline points="487 77 494 82 487 87" fill="none" stroke="#34d399" stroke-width="2.2"/>

            <rect x="498" y="14" width="210" height="136" rx="11" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.44)"/>
            <text x="512" y="38" fill="#6ee7b7" font-size="11.5" font-weight="700">🎈 LA MONTGOLFIÈRE</text>
            <text x="512" y="62" fill="#e2e8f0" font-size="10.8">• Dès que la corde est</text>
            <text x="512" y="78" fill="#e2e8f0" font-size="10.8">  lâchée, elle décolle</text>
            <text x="512" y="98" fill="#e2e8f0" font-size="10.8">  toute seule vers le haut</text>
            <text x="512" y="128" fill="#34d399" font-size="10.8" font-weight="700">→ Paix, Joie & Amour</text>
        </svg>
    `;

    const SVG_4_STEPS_LETGO = `
        <svg class="dp-org-svg" viewBox="0 0 720 146" role="img" aria-label="Les 4 étapes concrètes du lâcher-prise">
            <rect x="10" y="14" width="162" height="118" rx="10" fill="rgba(244,114,182,0.10)" stroke="rgba(244,114,182,0.36)"/>
            <text x="22" y="36" fill="#f9a8d4" font-size="11" font-weight="700">1. IDENTIFIER</text>
            <text x="22" y="58" fill="#e2e8f0" font-size="10.2">Nomme le « rocher » :</text>
            <text x="22" y="75" fill="#cbd5e1" font-size="10">pensée, souvenir,</text>
            <text x="22" y="91" fill="#cbd5e1" font-size="10">personne ou souci</text>
            <text x="22" y="114" fill="#f472b6" font-size="9.8" font-weight="600">Clarté immédiate</text>

            <path d="M176 73 L189 73" stroke="#f472b6" stroke-width="2"/>

            <rect x="192" y="14" width="162" height="118" rx="10" fill="rgba(168,85,247,0.10)" stroke="rgba(192,132,252,0.36)"/>
            <text x="204" y="36" fill="#d8b4fe" font-size="11" font-weight="700">2. OBSERVER</text>
            <text x="204" y="58" fill="#e2e8f0" font-size="10.2">Regarde tes pensées</text>
            <text x="204" y="75" fill="#cbd5e1" font-size="10">sans réagir ni les</text>
            <text x="204" y="91" fill="#cbd5e1" font-size="10">juger bonnes/mauvaises</text>
            <text x="204" y="114" fill="#c084fc" font-size="9.8" font-weight="600">« Elle est juste là »</text>

            <path d="M358 73 L371 73" stroke="#f472b6" stroke-width="2"/>

            <rect x="374" y="14" width="162" height="118" rx="10" fill="rgba(245,158,11,0.10)" stroke="rgba(251,191,36,0.38)"/>
            <text x="386" y="36" fill="#fcd34d" font-size="11" font-weight="700">3. RESSENTIR</text>
            <text x="386" y="58" fill="#e2e8f0" font-size="10.2">Autorise l’émotion à</text>
            <text x="386" y="75" fill="#cbd5e1" font-size="10">exister dans ton corps</text>
            <text x="386" y="91" fill="#cbd5e1" font-size="10">sans la bloquer/fuir</text>
            <text x="386" y="114" fill="#fde68a" font-size="9.8" font-weight="600">La charge s’estompe</text>

            <path d="M540 73 L553 73" stroke="#34d399" stroke-width="2"/>

            <rect x="556" y="14" width="154" height="118" rx="10" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.44)"/>
            <text x="568" y="36" fill="#6ee7b7" font-size="11" font-weight="700">4. NEUTRALISER</text>
            <text x="568" y="58" fill="#e2e8f0" font-size="10.2">Regard neutre via :</text>
            <text x="568" y="75" fill="#cbd5e1" font-size="10">• Le Pardon</text>
            <text x="568" y="91" fill="#cbd5e1" font-size="10">• Les Bénéfices cachés</text>
            <text x="568" y="114" fill="#34d399" font-size="9.8" font-weight="700">Corde lâchée ✓</text>
        </svg>
    `;

    const SVG_CYCLE_SHIFT = `
        <svg class="dp-org-svg" viewBox="0 0 720 142" role="img" aria-label="Boucle de souffrance versus élévation émotionnelle par la conscience">
            <rect x="12" y="14" width="322" height="114" rx="10" fill="rgba(239,68,68,0.08)" stroke="rgba(248,113,113,0.34)"/>
            <text x="28" y="38" fill="#fca5a5" font-size="11.5" font-weight="700">🔁 BOUCLE QUI ÉPUISE (ATTACHEMENT)</text>
            <text x="28" y="62" fill="#cbd5e1" font-size="10.8">• Tu luttes contre la pensée ou tu la fuis</text>
            <text x="28" y="81" fill="#cbd5e1" font-size="10.8">• Tant que la charge reste là, la pensée tourne en boucle</text>
            <text x="28" y="106" fill="#f87171" font-size="10.8" font-weight="600">→ Tu restes coincé en bas (peur, colère, manque)</text>

            <path d="M342 71 L374 71" stroke="#34d399" stroke-width="2.5"/><polyline points="366 64 375 71 366 78" fill="none" stroke="#34d399" stroke-width="2.5"/>

            <rect x="384" y="14" width="324" height="114" rx="10" fill="rgba(16,185,129,0.10)" stroke="rgba(52,211,153,0.42)"/>
            <text x="400" y="38" fill="#6ee7b7" font-size="11.5" font-weight="700">🕊️ CONSCIENCE SANS ATTACHEMENT</text>
            <text x="400" y="62" fill="#e2e8f0" font-size="10.8">• Tu sais que le rocher existe, sans t’y accrocher</text>
            <text x="400" y="81" fill="#e2e8f0" font-size="10.8">• Lâcher les émotions lourdes ne laisse pas du vide…</text>
            <text x="400" y="106" fill="#34d399" font-size="10.8" font-weight="700">→ Ça libère l’espace naturel : Paix, Joie & Amour</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Chapitre 1 / 7',
            readTime: '1 min 15',
            title: 'Pourquoi ton état émotionnel façonne ta qualité de vie',
            body: `
                <p>Même si tu es quelqu’un de très rationnel et que l’expression « fréquence vibratoire » peut te faire froncer les sourcils au départ, le principe derrière est <strong>très simple et très concret</strong>.</p>
                <p>Ta « fréquence vibratoire », c’est tout simplement <strong>le niveau d’énergie émotionnelle que tu portes à l’intérieur de toi au quotidien</strong>. Les personnes que tu attires, les relations que tu construis, les opportunités que tu saisis et ton niveau de bien-être sont directement liés à cet état intérieur.</p>
                <div class="dp-org-quote dp-emo-quote">🌡️ <strong>L’image du thermomètre :</strong> tes émotions sont le meilleur indicateur de ta qualité de vie — elles jouent le rôle de <strong>thermomètre de ton énergie vitale</strong> (la vitalité qui circule en toi). Plus tu élèves ton état émotionnel, plus tu attires des relations et des expériences saines, et plus ta vie s’améliore immédiatement.</div>
            `
        },
        {
            num: 'Chapitre 2 / 7',
            readTime: '1 min 30',
            title: 'L’échelle des émotions (Dr David Hawkins)',
            body: `
                <p>Dans son livre célèbre <em>Lâcher prise</em> (<em>Letting Go</em>), le docteur <strong>David Hawkins</strong> a montré que toutes nos émotions peuvent se ranger sur une échelle claire, du plus lourd (souffrance, faible énergie) au plus léger (sérénité, forte énergie) :</p>
                <ul class="dp-org-ul">
                    <li><strong>Tout en haut (énergie vitale maximale) :</strong> la <strong>Paix</strong>, la <strong>Joie</strong> et l’<strong>Amour</strong>.</li>
                    <li><strong>Zone d’équilibre et de force :</strong> la <strong>Raison</strong>, l’<strong>Acceptation</strong>, la <strong>Volonté</strong> et la <strong>Neutralité</strong>.</li>
                    <li><strong>Zone de transition puis de tensions :</strong> le <strong>Courage</strong>, la <strong>Fierté</strong>, puis la <strong>Colère</strong>, le <strong>Désir</strong> (sensation de manque) et la <strong>Peur</strong>.</li>
                    <li><strong>Tout en bas (énergie vitale la plus faible) :</strong> le <strong>Deuil / Tristesse</strong>, l’<strong>Apathie</strong> (manque total d’envie et d’élan), et tout au fond la <strong>Culpabilité</strong> et la <strong>Honte</strong>.</li>
                </ul>
                <div class="dp-org-tip"><strong>🔎 Point surprenant :</strong> l’énergie la plus basse n’est ni la colère ni la peur — c’est la <strong>culpabilité</strong> et la <strong>honte</strong>. Quand on vit tout en bas, on a presque envie de disparaître, ou l’on multiplie les distractions pour essayer d’oublier ces sensations trop pénibles.</div>
            `,
            diagram: SVG_EMOTION_SCALE
        },
        {
            num: 'Chapitre 3 / 7',
            readTime: '1 min 30',
            title: 'Ce qui nous tire vers le bas au quotidien (et le piège du manque)',
            body: `
                <p>Une vérité rassurante : <strong>à chaque instant, nous aspirons tous naturellement à vivre dans la paix, la joie et l’amour.</strong> En l’absence de perturbations, c’est notre état naturel. Mais dans la vraie vie, trois choses nous tirent régulièrement vers le bas : <strong>des événements</strong>, <strong>nos pensées / croyances</strong> et <strong>certaines personnes</strong>.</p>
                <ul class="dp-org-ul">
                    <li><strong>Les chocs du quotidien :</strong> une voiture te fait une queue de poisson → frayeur et colère instantanées ; un examen approche → anxiété (« je vais rater ») ; un rêve gênant où tout le monde se moque → honte au réveil.</li>
                    <li><strong>Les pensées de pression :</strong> tu ouvres ton application bancaire, tu vois un solde bas → colère, peur, frustration, suivies de phrases qui pèsent : <em>« il faut absolument que… », « si seulement… », « je n’aurais jamais dû… »</em>.</li>
                    <li><strong>Le piège du désir et du manque :</strong> tu fais défiler les réseaux sociaux, tu vois des vies idéalisées, et tu bascules dans le désir anxieux : vouloir absolument être comme quelqu’un d’autre, ou courir après l’attention, la validation et l’amour d’une personne. Quand tu <em>veux à tout prix</em> l’approbation de quelqu’un, tu confirmes en réalité à ton cerveau que tu es dans le <strong>manque</strong> — et tu restes crispé et tendu.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 4 / 7',
            readTime: '1 min 30',
            title: 'Comment lâcher prise vraiment : la Montgolfière, le Rocher et la Corde',
            body: `
                <p>Tout le monde répète qu’il faut « lâcher prise », mais presque personne n’explique simplement <strong>comment faire</strong>. Voici une image inoubliable pour tout comprendre d’un coup :</p>
                <p>Imagine que tu es une <strong>montgolfière</strong> qui veut s’envoler (monter vers la paix et la joie), mais qui est retenue au sol par une <strong>corde</strong> attachée à un gros <strong>rocher</strong>.</p>
                <ul class="dp-org-ul">
                    <li><strong>Le Rocher</strong> = l’événement, la personne, le souvenir ou la croyance qui te pèse.</li>
                    <li><strong>La Corde</strong> = <strong>ton attachement</strong>, c’est-à-dire <strong>l’histoire que tu te racontes et le sens que tu colles à ce rocher</strong>. Exemples très fréquents :
                        <br>— <em>« Les autres doivent m’approuver pour que je me sente digne et respecté. »</em>
                        <br>— <em>« Il me faut quelqu’un dans ma vie pour enfin me sentir complet. »</em>
                        <br>— <em>« Je dois rester dans une relation qui ne me rend plus heureux pour le bien de mes enfants. »</em>
                        <br>— <em>« Si je rate ce projet, alors JE suis un échec et ma vie n’a plus de sens. »</em>
                        <br>— <em>« Si j’aime à nouveau, on va finir par rompre et je vais énormément souffrir. »</em>
                    </li>
                </ul>
                <div class="dp-org-quote dp-emo-quote">✂️ <strong>La grande découverte :</strong> tu n’as pas besoin de faire disparaître le rocher ! Ce dont tu veux te libérer, c’est de <strong>la corde</strong> — l’émotion collée à l’histoire que tu te racontes. Lors d’une rupture par exemple, ce n’est pas tant la personne qui fait mal, c’est le sens et l’histoire qu’on y attache. Reconnais l’histoire, libère l’émotion collée dessus, et la corde se détache.</div>
            `,
            diagram: SVG_BALLOON_METAPHOR
        },
        {
            num: 'Chapitre 5 / 7',
            readTime: '1 min 30',
            title: 'Étapes 1, 2 & 3 : Identifier, Observer sans juger, Ressentir',
            body: `
                <p><strong>90 % du chemin pour élever ton état émotionnel consiste à lâcher ce qui te retient en bas.</strong> Voici les 3 premières étapes très simples à appliquer dès que tu te sens tendu :</p>
                <ul class="dp-org-ul">
                    <li><strong>Étape 1 — Identifier le rocher :</strong> pose-toi la question <em>« De quoi est-ce que je veux me détacher là maintenant ? »</em> Nomme clairement la pensée, la personne, le souvenir ou le souci précis.</li>
                    <li><strong>Étape 2 — Observer sans réagir ni contrôler :</strong> regarde les pensées qui tournent en boucle dans ta tête (colère, regrets sur ce que tu aurais pu mieux faire). La clé qui change tout : <strong>observer tes pensées de l’extérieur au lieu de vouloir les contrôler ou d’y réagir</strong>. Ne les classe pas en « bonnes » ou « mauvaises » — constate simplement : <em>« ok, cette pensée est là »</em>.</li>
                    <li><strong>Étape 3 — Autoriser l’émotion à vivre dans ton corps :</strong> demande-toi <em>« Est-ce que j’autorise cette émotion à rester là un instant ? »</em> Au lieu de la repousser, de la refouler, de la fuir ou de réagir sur le coup, <strong>laisse-la exister et ressens-la pleinement dans ton corps</strong> (tristesse, colère, peur). Une émotion qu’on laisse vivre sans lutte finit par se vider de sa charge… et <strong>elle s’estompe d’elle-même</strong>.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 6 / 7',
            readTime: '1 min 30',
            title: 'Étape 4 : Le super-pouvoir de la Neutralité (Pardon & Bénéfices cachés)',
            body: `
                <p>Sur l’échelle des émotions, juste sous la Volonté, se trouve le levier le plus puissant pour débrancher les émotions lourdes : <strong>la Neutralité</strong> (<em>« Est-ce que je peux poser un regard neutre sur cette situation ? »</em>).</p>
                <p>Pourquoi la neutralité fonctionne-t-elle si bien ? Parce que nos pensées continuent de tourner en boucle <strong>tant que la charge émotionnelle reste accrochée dessus</strong>. Dès que tu neutralises l’histoire, la boucle s’arrête. Voici les <strong>2 méthodes les plus efficaces pour neutraliser</strong> :</p>
                <ul class="dp-org-ul">
                    <li><strong>1. Le Pardon :</strong> pardonne aux personnes qui t’ont fait du mal, et <strong>pardonne-toi à toi-même</strong> pour toutes les situations difficiles dans lesquelles tu t’es mis. Le pardon coupe net la colère, la culpabilité et la honte.</li>
                    <li><strong>2. Découvrir les bénéfices cachés :</strong> prends du recul sur la gravité de ce qui s’est passé et cherche honnêtement ce que cette épreuve t’a quand même apporté : <em>« Comment cette expérience m’a-t-elle rendu plus fort ou conduit à être qui je suis aujourd’hui ? »</em></li>
                </ul>
                <div class="dp-org-tip"><strong>🧭 Conscience vs Attachement :</strong> tu peux garder une pleine <em>conscience</em> du rocher (tu sais que l’événement a existé), sans plus aucun <em>attachement</em> douloureux. C’est toute la différence entre se souvenir librement et souffrir en boucle.</div>
            `,
            diagram: SVG_4_STEPS_LETGO
        },
        {
            num: 'Chapitre 7 / 7',
            readTime: '1 min',
            title: 'L’envol naturel : ce qui apparaît quand tu lâches la corde',
            body: `
                <p>Voici le plus beau dans tout ce processus : dès que tu lâches l’attachement aux histoires qui t’alourdissaient, tu n’as pas à forcer pour aller mieux — <strong>la montgolfière décolle naturellement !</strong></p>
                <p>Se libérer de la peur, de la colère, de la frustration, du manque et de la honte ne laisse pas un « vide » : cela dévoile l’espace qui était déjà là en dessous — <strong>un espace de paix, de joie et d’amour</strong>.</p>
                <div class="dp-org-quote dp-emo-quote">⏱️ <strong>Ta routine éclair de 2 minutes :</strong> dès qu’une tension monte dans la journée → <strong>1)</strong> Je nomme le rocher → <strong>2)</strong> J’observe mes pensées sans juger → <strong>3)</strong> Je laisse l’émotion traverser mon corps sans fuir → <strong>4)</strong> Je pose un regard neutre (pardon + leçon utile) → <strong>Je lâche la corde et je respire.</strong></div>
            `,
            diagram: SVG_CYCLE_SHIFT
        }
    ];

    window.DevPersoEmotionsData = {
        id: EMOTIONS_ID,
        title: 'Maîtrise Émotionnelle & Art du Lâcher-Prise',
        badge: 'Formation complète 10 min · 7 Chapitres · 4 Schémas · 11 Questions',
        summary: 'Comprendre l’échelle des émotions (du bas vers la paix), repérer les déclencheurs du quotidien, lâcher la corde plutôt que le rocher (montgolfière) et pratiquer les 4 étapes du lâcher-prise & de la neutralité.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
