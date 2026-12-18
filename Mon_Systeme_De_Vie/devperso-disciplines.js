// ==========================================================================
// MY REALITY · FORMATION COMPLÈTE : PETITES DISCIPLINES, IDÉES & SAISONS DE LA VIE
// Lecture ~10 min · 7 Chapitres · 4 Schémas visuels · 12 Questions (export filtré)
// ==========================================================================
(function () {
    'use strict';

    const DISCIPLINES_ID = 'formation-disciplines-saisons';

    const QUESTIONS = [
        {
            id: 'dq01', pillar: 'Fin des illusions',
            label: '1. Dans quel domaine de ta vie te berces-tu encore de « fausses espérances » (souhaiter que ça change sans agir) — et quelle vérité simple décides-tu d’affronter dès aujourd’hui ?',
            hint: 'Décrète ton « jour où je ne me fais plus d’illusions » : la chance ne remplace jamais une direction choisie.',
            placeholder: 'La réalité que j’arrête d’éviter et ce que je décide de voir en face : …'
        },
        {
            id: 'dq02', pillar: 'Les 5 à 10 % décisifs',
            label: '2. Quels 2 ou 3 petits ajustements simples (seulement 5 à 10 % de changement dans ta routine ou tes pensées) pourraient transformer ton avenir d’ici 1, 3 ou 5 ans ?',
            hint: 'Pas besoin de tout révolutionner de 90 % : quelques petites disciplines régulières changent complètement ta destination dans 10 ans.',
            placeholder: 'Mes 2 ou 3 petits ajustements quotidiens : …'
        },
        {
            id: 'dq03', pillar: 'Chercher des idées',
            label: '3. Face au problème qui te pèse le plus aujourd’hui (finances, projet, santé, relations), quelle nouvelle IDÉE vas-tu chercher activement cette semaine pour le débloquer ?',
            hint: 'Le vrai blocage est rarement le manque d’argent : c’est le manque d’idées pour résoudre le problème. On trouve ce qu’on cherche activement.',
            placeholder: 'Le problème à résoudre : …\nOù et comment je vais chercher de meilleures idées : …'
        },
        {
            id: 'dq04', pillar: 'Journal & Répétition',
            label: '4. Quelle idée forte apprise récemment mérite d’être écrite dans ton journal et relue plusieurs fois cette semaine jusqu’à devenir automatique ?',
            hint: 'Ne surcharge pas ta mémoire : note, relis, répète jusqu’à ce que l’idée prenne racine dans ta vie.',
            placeholder: 'L’idée clé que je vais noter et répéter cette semaine : …'
        },
        {
            id: 'dq05', pillar: 'Lecture ciblée',
            label: '5. Quel livre précis (ou thème essentiel) pourrait te faire gagner 5 ans sur ton objectif principal — et à quel moment fixe (même 15 min) vas-tu le lire chaque jour ?',
            hint: 'Être un travailleur honnête est bien, mais devenir aussi un lecteur assidu change ton niveau de vie.',
            placeholder: 'Le livre ou sujet que je choisis : …\nMon créneau fixe de lecture : …'
        },
        {
            id: 'dq06', pillar: '4 Qualités d’enfant',
            label: '6. Parmi les 4 qualités enfantines (Curiosité, Enthousiasme, Foi pure, Confiance), laquelle as-tu le plus laissée dormir — et comment vas-tu la réveiller cette semaine ?',
            hint: 'Pose des questions sans relâche et retrouve l’élan simple d’essayer sans scepticisme amer.',
            placeholder: 'La qualité que je veux réveiller et une manière concrète de la pratiquer : …'
        },
        {
            id: 'dq07', pillar: 'Influence positive',
            label: '7. Dans quel rôle de ta vie (travail, projet, équipe, famille) veux-tu apprendre à mieux expliquer et faire adhérer les autres à tes idées ?',
            hint: 'Savoir convaincre avec honnêteté vers une bonne idée ou une meilleure vie est une compétence qui s’apprend.',
            placeholder: 'Le domaine où je veux développer mon influence positive : …'
        },
        {
            id: 'dq08', pillar: 'Gratitude vs Cynisme',
            label: '8. Sur quel sujet es-tu devenu un peu amer ou méfiant (« ça ne sert à rien ») — et quelles 3 choses déjà présentes dans ta vie méritent ta gratitude aujourd’hui ?',
            hint: 'Le cynisme ferme la porte aux bonnes idées ; la gratitude ouvre ton esprit aux nouvelles solutions.',
            placeholder: 'Ce que j’arrête de critiquer d’avance : …\n3 choses dont je suis reconnaissant : …'
        },
        {
            id: 'dq09', pillar: 'Écoute & Débat',
            label: '9. Quelle source de bruit inutile (infos anxiogènes, distractions) vas-tu réduire — et quelle personne constructive peux-tu écouter ou solliciter pour challenger tes idées ?',
            hint: 'Pratique l’art d’écouter les voix qui ont de la substance et recherche des questions difficiles qui affinent tes plans.',
            placeholder: 'Bruit à couper : …\nPersonne ou ressource constructive à écouter : …'
        },
        {
            id: 'dq10', pillar: 'Les 4 Saisons',
            label: '10. Dans quelle saison de ta vie es-tu aujourd’hui (Printemps d’opportunités, Été d’efforts et de défis, Automne de récolte, ou Hiver d’épreuve / carrefour décisif) — et comment bien la traverser ?',
            hint: 'Chaque saison appelle une attitude juste : semer, protéger, récolter, ou décider et avancer malgré la tempête.',
            placeholder: 'Ma saison actuelle et la meilleure attitude à adopter maintenant : …'
        },
        {
            id: 'dq11', pillar: 'Corriger la négligence',
            label: '11. Quelle petite action simple et totalement à ta portée négliges-tu depuis trop longtemps (marcher 20 min, lire, passer un appel, régler un dossier) ?',
            hint: 'Maîtrise d’abord les petites disciplines simples : c’est ainsi que la vie t’ouvre de plus grandes opportunités.',
            placeholder: 'La petite négligence que je corrige dès cette semaine : …'
        },
        {
            id: 'dq12', pillar: 'Action dès demain',
            label: '12. Question décisive du mentor : quelle action concrète vas-tu faire DÈS DEMAIN pour que tes 5 prochaines années soient meilleures que tes 5 dernières ?',
            hint: 'Si rien ne change demain, les 5 prochaines années risquent de ressembler exactement aux 5 précédentes.',
            placeholder: 'Mon action concrète dès demain matin : …'
        }
    ];

    // ----------------------------------------------------------------------
    // SCHÉMAS VISUELS VECTORIELS (THÈME PRINTEMPS & CROISSANCE · LIME & OR)
    // ----------------------------------------------------------------------
    const SVG_TRAJECTORY_10Y = `
        <svg class="dp-org-svg" viewBox="0 0 720 172" role="img" aria-label="Effet des 5 à 10 pourcents d'ajustements quotidiens sur 1, 3, 5 et 10 ans">
            <text x="14" y="22" fill="#d9f99d" font-size="12" font-weight="700">📈 LE CERCLE D’AUJOURD’HUI & L’EFFET DES 5 À 10 % D’AJUSTEMENTS SUR 10 ANS</text>

            <!-- Point de départ -->
            <circle cx="58" cy="112" r="26" fill="rgba(132,204,22,0.18)" stroke="#a3e635" stroke-width="2"/>
            <text x="58" y="109" text-anchor="middle" fill="#ecfccb" font-size="9.5" font-weight="700">ICI</text>
            <text x="58" y="122" text-anchor="middle" fill="#bef264" font-size="8.5">Aujourd’hui</text>

            <!-- Trajectoire montante (petites disciplines) -->
            <path d="M84 106 Q 270 96, 610 42" fill="none" stroke="#84cc16" stroke-width="3" stroke-linecap="round"/>
            <circle cx="240" cy="91" r="4.5" fill="#a3e635"/>
            <text x="228" y="80" fill="#bef264" font-size="9.5" font-weight="600">1 an</text>
            <circle cx="385" cy="74" r="4.5" fill="#a3e635"/>
            <text x="372" y="63" fill="#bef264" font-size="9.5" font-weight="600">3 ans</text>
            <circle cx="505" cy="57" r="4.5" fill="#a3e635"/>
            <text x="492" y="46" fill="#bef264" font-size="9.5" font-weight="600">5 ans</text>
            <circle cx="612" cy="42" r="6" fill="#fde047"/>
            <rect x="520" y="64" width="186" height="44" rx="8" fill="rgba(132,204,22,0.14)" stroke="rgba(163,230,53,0.48)"/>
            <text x="532" y="82" fill="#d9f99d" font-size="10.2" font-weight="700">✨ 10 ANS · Nouvelle vie</text>
            <text x="532" y="98" fill="#e2e8f0" font-size="9.4">+5 à 10 % d’habitudes / idées</text>

            <!-- Trajectoire plate/descendante (illusions) -->
            <path d="M84 118 Q 300 132, 610 144" fill="none" stroke="#f87171" stroke-width="2.2" stroke-dasharray="6 5"/>
            <circle cx="612" cy="144" r="5" fill="#ef4444"/>
            <rect x="215" y="130" width="290" height="32" rx="7" fill="rgba(239,68,68,0.10)" stroke="rgba(248,113,113,0.34)"/>
            <text x="228" y="150" fill="#fca5a5" font-size="10">❌ Sans action dès demain : 5 prochaines années = 5 dernières</text>
        </svg>
    `;

    const SVG_4_CHILD_QUALITIES = `
        <svg class="dp-org-svg" viewBox="0 0 720 148" role="img" aria-label="Les 4 qualités d'un enfant pour apprendre sans limite">
            <text x="14" y="22" fill="#fde68a" font-size="12" font-weight="700">🧒 LES 4 QUALITÉS ENFANTINES QUI ACCÉLÈRENT TOUTE TA CROISSANCE</text>

            <rect x="14" y="34" width="166" height="100" rx="10" fill="rgba(132,204,22,0.11)" stroke="rgba(163,230,53,0.38)"/>
            <text x="26" y="56" fill="#bef264" font-size="11" font-weight="700">1. CURIOSITÉ</text>
            <text x="26" y="76" fill="#e2e8f0" font-size="10">Poser des milliers de</text>
            <text x="26" y="92" fill="#e2e8f0" font-size="10">questions sans jamais</text>
            <text x="26" y="108" fill="#e2e8f0" font-size="10">cesser d’apprendre</text>
            <text x="26" y="125" fill="#a3e635" font-size="9.5" font-weight="600">1 livre = 5 ans gagnés</text>

            <rect x="189" y="34" width="166" height="100" rx="10" fill="rgba(245,158,11,0.11)" stroke="rgba(251,191,36,0.38)"/>
            <text x="201" y="56" fill="#fcd34d" font-size="11" font-weight="700">2. ENTHOUSIASME</text>
            <text x="201" y="76" fill="#e2e8f0" font-size="10">Croire avec joie à sa</text>
            <text x="201" y="92" fill="#e2e8f0" font-size="10">capacité de transformer</text>
            <text x="201" y="108" fill="#e2e8f0" font-size="10">son propre monde</text>
            <text x="201" y="125" fill="#fde68a" font-size="9.5" font-weight="600">Élan & vitalité</text>

            <rect x="364" y="34" width="166" height="100" rx="10" fill="rgba(56,189,248,0.11)" stroke="rgba(56,189,248,0.38)"/>
            <text x="376" y="56" fill="#7dd3fc" font-size="11" font-weight="700">3. FOI PURE</text>
            <text x="376" y="76" fill="#e2e8f0" font-size="10">Avancer sans se laisser</text>
            <text x="376" y="92" fill="#e2e8f0" font-size="10">bloquer par le doute</text>
            <text x="376" y="108" fill="#e2e8f0" font-size="10">et le cynisme adulte</text>
            <text x="376" y="125" fill="#38bdf8" font-size="9.5" font-weight="600">Esprit ouvert</text>

            <rect x="539" y="34" width="167" height="100" rx="10" fill="rgba(16,185,129,0.11)" stroke="rgba(52,211,153,0.40)"/>
            <text x="551" y="56" fill="#6ee7b7" font-size="11" font-weight="700">4. CONFIANCE</text>
            <text x="551" y="76" fill="#e2e8f0" font-size="10">Oser tenter avec élan,</text>
            <text x="551" y="92" fill="#e2e8f0" font-size="10">écouter, tester ses idées</text>
            <text x="551" y="108" fill="#e2e8f0" font-size="10">et passer à l’action</text>
            <text x="551" y="125" fill="#34d399" font-size="9.5" font-weight="600">Récompenses durables</text>
        </svg>
    `;

    const SVG_4_SEASONS = `
        <svg class="dp-org-svg" viewBox="0 0 720 154" role="img" aria-label="Les 4 saisons de la vie : Printemps, Été, Automne et Hiver">
            <text x="14" y="22" fill="#d9f99d" font-size="12" font-weight="700">🌍 LES 4 SAISONS DE LA VIE — ADAPTER TON ACTION À TA SAISON</text>

            <rect x="14" y="34" width="164" height="108" rx="10" fill="rgba(132,204,22,0.12)" stroke="rgba(163,230,53,0.42)"/>
            <text x="26" y="56" fill="#bef264" font-size="11" font-weight="700">🌸 PRINTEMPS</text>
            <text x="26" y="76" fill="#e2e8f0" font-size="10">Opportunités nouvelles</text>
            <text x="26" y="92" fill="#cbd5e1" font-size="9.8">qui excitent même sans</text>
            <text x="26" y="106" fill="#cbd5e1" font-size="9.8">tout savoir encore.</text>
            <text x="26" y="129" fill="#a3e635" font-size="9.8" font-weight="700">→ Semer & apprendre</text>

            <path d="M181 88 L190 88" stroke="#94a3b8" stroke-width="1.8"/>

            <rect x="192" y="34" width="164" height="108" rx="10" fill="rgba(245,158,11,0.12)" stroke="rgba(251,191,36,0.42)"/>
            <text x="204" y="56" fill="#fcd34d" font-size="11" font-weight="700">☀️ ÉTÉ</text>
            <text x="204" y="76" fill="#e2e8f0" font-size="10">Défis, « mauvaises herbes »</text>
            <text x="204" y="92" fill="#cbd5e1" font-size="9.8">et factures qui testent</text>
            <text x="204" y="106" fill="#cbd5e1" font-size="9.8">tes valeurs et ta tenue.</text>
            <text x="204" y="129" fill="#fde68a" font-size="9.8" font-weight="700">→ Protéger & persévérer</text>

            <path d="M359 88 L368 88" stroke="#94a3b8" stroke-width="1.8"/>

            <rect x="370" y="34" width="164" height="108" rx="10" fill="rgba(249,115,22,0.12)" stroke="rgba(251,146,60,0.42)"/>
            <text x="382" y="56" fill="#fdba74" font-size="11" font-weight="700">🍂 AUTOMNE</text>
            <text x="382" y="76" fill="#e2e8f0" font-size="10">Période de récolte où</text>
            <text x="382" y="92" fill="#cbd5e1" font-size="9.8">tu recueilles le fruit</text>
            <text x="382" y="106" fill="#cbd5e1" font-size="9.8">de tes disciplines.</text>
            <text x="382" y="129" fill="#fb923c" font-size="9.8" font-weight="700">→ Récolter & célébrer</text>

            <path d="M537 88 L546 88" stroke="#94a3b8" stroke-width="1.8"/>

            <rect x="548" y="34" width="158" height="108" rx="10" fill="rgba(59,130,246,0.12)" stroke="rgba(96,165,250,0.42)"/>
            <text x="560" y="56" fill="#93c5fd" font-size="11" font-weight="700">❄️ HIVER</text>
            <text x="560" y="76" fill="#e2e8f0" font-size="10">Épreuves, pression et</text>
            <text x="560" y="92" fill="#cbd5e1" font-size="9.8">carrefour clé des 5 à</text>
            <text x="560" y="106" fill="#cbd5e1" font-size="9.8">10 prochaines années.</text>
            <text x="560" y="129" fill="#60a5fa" font-size="9.8" font-weight="700">→ Décider & avancer !</text>
        </svg>
    `;

    const SVG_NEGLECT_VS_DISCIPLINE = `
        <svg class="dp-org-svg" viewBox="0 0 720 144" role="img" aria-label="Négligence quotidienne versus petites disciplines qui déclenchent les miracles">
            <rect x="12" y="14" width="322" height="116" rx="10" fill="rgba(239,68,68,0.08)" stroke="rgba(248,113,113,0.34)"/>
            <text x="28" y="38" fill="#fca5a5" font-size="11.5" font-weight="700">⚠️ LA NÉGLIGENCE SILENCIEUSE</text>
            <text x="28" y="61" fill="#cbd5e1" font-size="10.5">• Ne pas faire le tour du quartier → tu t’égares</text>
            <text x="28" y="79" fill="#cbd5e1" font-size="10.5">• Ne pas lire ni passer cet appel → tu t’égares</text>
            <text x="28" y="97" fill="#cbd5e1" font-size="10.5">• Laisser passer l’occasion de changer</text>
            <text x="28" y="118" fill="#f87171" font-size="10.5" font-weight="700">→ La négligence ronge silencieusement ton futur</text>

            <path d="M342 72 L374 72" stroke="#84cc16" stroke-width="2.5"/><polyline points="366 65 375 72 366 79" fill="none" stroke="#84cc16" stroke-width="2.5"/>

            <rect x="384" y="14" width="324" height="116" rx="10" fill="rgba(132,204,22,0.11)" stroke="rgba(163,230,53,0.44)"/>
            <text x="400" y="38" fill="#d9f99d" font-size="11.5" font-weight="700">🌱 CORRIGER LA NÉGLIGENCE</text>
            <text x="400" y="61" fill="#e2e8f0" font-size="10.5">• Fais d’abord ce qui est DÉJÀ à ta portée</text>
            <text x="400" y="79" fill="#e2e8f0" font-size="10.5">• Maîtrise les petites disciplines quotidiennes</text>
            <text x="400" y="97" fill="#e2e8f0" font-size="10.5">• La vie te confie ensuite de plus grands défis</text>
            <text x="400" y="118" fill="#a3e635" font-size="10.5" font-weight="700">→ Les disciplines sont le moteur des miracles</text>
        </svg>
    `;

    const CHAPTERS = [
        {
            num: 'Chapitre 1 / 7',
            readTime: '1 min 30',
            title: 'Le jour où l’on arrête les illusions & la règle des 5 à 10 %',
            body: `
                <p>Il est temps de préparer dès aujourd’hui tes <strong>10 prochaines années</strong> en regardant la réalité en face. À 25 ans, son mentor (âgé de 44 ans) lui a posé une question simple qui a tout déclenché : <em>« Lis-tu aujourd’hui les livres qui vont t’aider à atteindre tes objectifs des 5 prochaines années ? »</em> Si la réponse est non, tu ne les atteindras pas.</p>
                <p>Le plus grand piège à éviter, c’est de se bercer d’illusions : <strong>espérer sans agir</strong> (les « vœux pieux »), compter sur la chance et attendre que ça s’arrange tout seul. Après cette prise de conscience, il a consacré une journée entière qu’il a appelée : <strong>« Le jour où je ne me fais plus d’illusions »</strong>.</p>
                <ul class="dp-org-ul">
                    <li><strong>L’image du petit cercle :</strong> imagine un petit cercle représentant ta situation actuelle. Dans 10 ans, tu auras forcément avancé — la seule question est : <strong>où ?</strong> De petits changements quotidiens (dans ta lecture, ta façon de penser et tes actions) créent un écart gigantesque en 1, 3, 5 ou 10 ans (mentalement, personnellement, spirituellement et financièrement).</li>
                    <li><strong>Tu n’as pas besoin de tout changer de 90 % :</strong> on croit souvent qu’on n’a fait que 10 % de ce qu’il faut. En réalité, c’est presque toujours l’inverse : <strong>il ne te manque souvent que 5 à 10 % d’ajustements intelligents</strong> dans tes habitudes pour tout faire basculer !</li>
                </ul>
                <div class="dp-org-quote dp-dis-quote">🌅 <strong>La question du soir :</strong> « Que vas-tu faire concrètement dès DEMAIN pour orienter ta vie autrement ? » Car si tu ne fais rien de différent demain, il est très facile de prédire ton avenir : <strong>tes 5 prochaines années ressembleront exactement à tes 5 dernières.</strong></div>
            `,
            diagram: SVG_TRAJECTORY_10Y
        },
        {
            num: 'Chapitre 2 / 7',
            readTime: '1 min 30',
            title: 'Le pouvoir des idées : le vrai blocage n’est pas le manque d’argent',
            body: `
                <p>Que faire face à des difficultés financières, une grosse déception, un cœur blessé ou l’impression que rien ne marche ? <strong>Tout changement commence par des idées et de l’inspiration.</strong> Et ces idées sont déjà tout près de toi.</p>
                <ul class="dp-org-ul">
                    <li><strong>Le paradoxe des 3 % :</strong> presque tout le monde habite près d’une bibliothèque remplie de solutions pour transformer sa vie ou sa carrière — et la carte coûte <strong>zéro euro</strong>. Pourtant, seuls <strong>3 %</strong> des gens ont une carte de bibliothèque !</li>
                    <li><strong>La découverte appartient aux chercheurs :</strong> on ne trouve pas simplement ce dont on a <em>besoin</em>, on trouve ce qu’on <strong>cherche activement</strong> (en lisant, en écoutant, en explorant). Il suffit parfois d’une seule bonne idée bien appliquée (affaires, santé, investissement, relations) pour créer un vrai trésor dans le temps.</li>
                    <li><strong>« Ne pas avoir d’argent n’est pas le problème » :</strong> quand il a dit à son mentor <em>« Je n’ai pas d’argent »</em>, le mentor l’a repris aussitôt : <em>« Ce n’est pas ça ton problème ! Ton vrai problème, c’est le <strong>manque d’idées</strong> pour créer de l’argent et de la valeur. »</em> Il n’y a aucun obstacle qu’une bonne idée ne puisse surmonter.</li>
                </ul>
                <div class="dp-org-tip"><strong>📓 Journal + Répétition :</strong> dès que tu découvres une idée utile, ne surcharge pas ta mémoire — <strong>écris-la dans ton journal</strong>, puis <strong>relis-la et répète, répète, répète</strong>. À un moment presque magique, l’idée prend racine et se reflète dans ton compte en banque, ton énergie et ta personnalité.</div>
            `
        },
        {
            num: 'Chapitre 3 / 7',
            readTime: '1 min 30',
            title: 'Étudier ce que tu veux vraiment & devenir un lecteur assidu',
            body: `
                <p>Le conseil le plus direct pour ne plus laisser sa vie au hasard tient en un mot : <strong>étudier</strong>.</p>
                <ul class="dp-org-ul">
                    <li><strong>Étudie exactement ce que tu vises :</strong> tu veux réussir ? Étudie ceux qui réussissent. Tu veux être heureux ? Étudie ce qui rend vraiment heureux. Tu veux bâtir ta richesse ? Apprends auprès de ceux qui ont créé la richesse.</li>
                    <li><strong>Sois un étudiant, pas un suiveur :</strong> écoute plusieurs voix différentes, compare, réfléchis et forge ton propre jugement.</li>
                    <li><strong>Un seul bon livre peut te faire gagner 5 ans :</strong> des centaines de personnes qui ont réussi ont écrit leurs méthodes pour devenir plus fort, plus sûr de soi, meilleur orateur, meilleur leader, ou meilleur partenaire et parent.</li>
                    <li><strong>Travailler dur ne suffit pas :</strong> beaucoup rentrent tard, mangent un morceau, regardent la télé, dorment… pendant que les dettes s’accumulent. Être un travailleur honnête et acharné est très bien, mais pour ne pas finir à sec, il faut aussi être un <strong>lecteur assidu</strong>. Il serait dommage de finir sa vie en n’ayant vécu qu’une infime part du possible, non par manque de chance, mais par manque d’informations.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 4 / 7',
            readTime: '1 min 30',
            title: 'Retrouver les 4 qualités d’un enfant & apprendre l’influence positive',
            body: `
                <p>Pour apprendre vite et transformer ta vie, la <strong>curiosité</strong> est sans doute la plus belle qualité humaine. Regarde un enfant : lorsqu’il veut vraiment savoir, il pose des milliers de questions sans jamais lâcher prise — et quand tu crois qu’il a fini, il en a encore mille en réserve !</p>
                <p>À l’âge adulte, retrouver <strong>4 qualités enfantines</strong> mène à des résultats extraordinaires : la <strong>Curiosité</strong> insatiable, l’<strong>Enthousiasme</strong> pour ta capacité à changer les choses, la <strong>Foi pure</strong> (sans le doute amer des adultes) et la <strong>Confiance</strong> joyeuse.</p>
                <p>En parallèle, lis les livres qui t’aident à progresser dans tous les grands rôles de ta vie (santé, réussite, générosité, couple, famille) et développe une compétence profondément gratifiante : <strong>l’influence positive</strong> — savoir présenter et faire adhérer quelqu’un avec honnêteté à une bonne idée, un bon service, un projet d’équipe ou une meilleure habitude de vie.</p>
            `,
            diagram: SVG_4_CHILD_QUALITIES
        },
        {
            num: 'Chapitre 5 / 7',
            readTime: '1 min 15',
            title: 'Gratitude contre cynisme, art de l’écoute & vitalité intérieure',
            body: `
                <p>Même les meilleures idées du monde rebondissent sur un esprit fermé. Voici les <strong>4 attitudes qui ouvrent grand la porte aux bonnes solutions</strong> :</p>
                <ul class="dp-org-ul">
                    <li><strong>Remplacer le cynisme par la gratitude :</strong> être cynique (critiquer tout d’avance, ne plus croire en rien ni personne) bloque l’arrivée des bonnes idées. Au contraire, <strong>être reconnaissant pour ce que tu as déjà</strong> te rend ouvert aux nouvelles opportunités.</li>
                    <li><strong>Rester avide d’apprendre & aimer les vraies questions :</strong> entoure-toi de personnes capables de débattre de façon constructive et de poser des questions exigeantes — une idée qui résiste aux vraies questions devient en béton !</li>
                    <li><strong>Pratiquer l’art d’écouter :</strong> nous sommes bombardés chaque jour (télévision, radio, pubs, politique, réseaux, entourage). Apprendre à filtrer le bruit et écouter les voix qui ont une vraie substance peut te livrer l’idée qui change ton parcours.</li>
                    <li><strong>Cultiver ton inspiration (vitalité émotionnelle) :</strong> certains débordent d’envie de vivre et de tenter l’aventure pendant que d’autres attendent passivement que la vie s’arrange seule. Le secret : entretenir ton <strong>automotivation</strong> en puisant de l’énergie dans les joies comme dans les défis.</li>
                </ul>
            `
        },
        {
            num: 'Chapitre 6 / 7',
            readTime: '1 min 30',
            title: 'Comprendre les 4 Saisons de la Vie pour agir au bon moment',
            body: `
                <p>Comme la nature, nos vies traversent des <strong>saisons différentes</strong>. Savoir dans quelle saison tu te trouves t’évite de paniquer et te montre exactement quoi faire :</p>
                <ul class="dp-org-ul">
                    <li><strong>🌸 Le Printemps :</strong> saison des nouvelles opportunités qui t’enthousiasment (même si tu ne sais pas encore parfaitement comment les exploiter). C’est le moment d’apprendre et de semer.</li>
                    <li><strong>☀️ L’Été :</strong> saison exigeante où les obstacles apparaissent — comme les mauvaises herbes dans un jardin ou les factures qui pressent. C’est le grand test de ta <strong>persévérance</strong> et de tes valeurs.</li>
                    <li><strong>🍂 L’Automne :</strong> saison de la récolte, où tu recueilles et célèbres les résultats de tes efforts.</li>
                    <li><strong>❄️ L’Hiver :</strong> saison difficile que tout le monde traverse (épreuves, découragement, pression). Mais l’hiver est aussi un <strong>carrefour décisif</strong> : les choix que tu fais pendant ton hiver orientent tes <strong>5 à 10 prochaines années</strong>. Même au cœur de l’hiver, reste en mouvement et agis !</li>
                </ul>
            `,
            diagram: SVG_4_SEASONS
        },
        {
            num: 'Chapitre 7 / 7',
            readTime: '1 min 15',
            title: 'Corriger la négligence : les petites disciplines déclenchent les miracles',
            body: `
                <p>Retiens cette loi simple : <strong>les disciplines sont le moteur des miracles.</strong> Et pour lancer ce moteur, tu n’as pas besoin d’un plan compliqué : <strong>commence simplement par faire ce qui est déjà à ta portée aujourd’hui</strong> — c’est ce qu’on appelle <strong>corriger la négligence</strong>.</p>
                <ul class="dp-org-ul">
                    <li>Tu pourrais marcher faire le tour du quartier pour ta santé, et tu ne le fais pas ? <em>Tu commences à t’égarer.</em></li>
                    <li>Tu sais que tu devrais lire 15 minutes, et tu ne lis pas ? <em>Tu t’égares.</em></li>
                    <li>Tu sais que tu dois passer cet appel important, et tu le remets à plus tard ? <em>Tu t’égares.</em></li>
                    <li>Tu vois une occasion claire de changer, et tu ne la saisis pas ? <em>Tu t’égares.</em></li>
                </ul>
                <div class="dp-org-quote dp-dis-quote">✨ <strong>La promesse finale :</strong> ne laisse plus la négligence grignoter tes journées ni ton futur. Reviens sur tes pas et accomplis avec sérieux les <strong>petites disciplines à ta portée</strong> : c’est exactement comme ça que la vie te confiera ensuite des défis plus grands et des opportunités extraordinaires.</div>
            `,
            diagram: SVG_NEGLECT_VS_DISCIPLINE
        }
    ];

    window.DevPersoDisciplinesData = {
        id: DISCIPLINES_ID,
        title: 'Petites Disciplines, Idées & Saisons de la Vie',
        badge: 'Formation complète 10 min · 7 Chapitres · 4 Schémas · 12 Questions',
        summary: 'Sortir des illusions (« vœux pieux »), activer les 5 à 10 % d’ajustements qui changent tes 10 prochaines années, chercher activement des idées, lire avec une curiosité d’enfant, traverser les 4 saisons et corriger la négligence.',
        chapters: CHAPTERS,
        questions: QUESTIONS
    };
})();
