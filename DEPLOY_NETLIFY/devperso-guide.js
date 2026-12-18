// ==========================================================================
// MY REALITY · GUIDE D'AIDE & RECADRAGE MENTAL (113 SITUATIONS CONCRÈTES)
// 13 principes fondateurs enrichis + 100 situations complémentaires inédites
// Chaque entrée : { id, cat, trigger, answer, question }
// ==========================================================================
(function () {
    'use strict';

    const CATEGORIES = [
        { id: 'all', label: 'Toutes (113)' },
        { id: 'croissance', label: '🔥 Croissance & Action' },
        { id: 'mental', label: '🧠 Mental & Échecs' },
        { id: 'discipline', label: '⚡ Discipline & Focus' },
        { id: 'argent', label: '💰 Valeur, Argent & Succès' },
        { id: 'relations', label: '🤝 Relations & Confiance' },
        { id: 'vision', label: '🎯 Vision & Clarté' }
    ];

    const ITEMS = [
        // ==================================================================
        // TES 13 PRINCIPES FONDATEURS (ENRICHIS & COMPLÉTÉS)
        // ==================================================================
        {
            id: 'g001', cat: 'croissance',
            trigger: 'Si tu veux grandir…',
            answer: 'Si tu veux vraiment grandir, apprendre, te développer et passer au niveau supérieur : mets-toi volontairement dans l’inconfort. Tout ce que tu veux se trouve juste derrière la zone que tu évites.',
            question: 'Comment peux-tu te mettre dans l’inconfort dès aujourd’hui ? Quelle action concrète peux-tu faire ?'
        },
        {
            id: 'g002', cat: 'croissance',
            trigger: 'Si tu veux t’améliorer…',
            answer: 'Si tu veux vraiment t’améliorer, devenir plus fort et élever ton niveau : défie-toi chaque jour. Sans défi clair, tu répètes simplement ce que tu sais déjà faire.',
            question: 'Quel défi concret et légèrement au-dessus de ton niveau actuel peux-tu te lancer cette semaine ?'
        },
        {
            id: 'g003', cat: 'croissance',
            trigger: 'Si tu veux apprendre…',
            answer: 'Si tu veux vraiment apprendre vite, maîtriser une compétence et progresser pour de bon : fais des erreurs volontairement en passant à l’action. Chaque erreur te montre exactement quoi ajuster.',
            question: 'Dans quel domaine as-tu trop peur de mal faire ? Quel premier essai imparfait peux-tu lancer aujourd’hui ?'
        },
        {
            id: 'g004', cat: 'croissance',
            trigger: 'Si tu veux te démarquer…',
            answer: 'Si tu veux vraiment te démarquer des autres et devenir incontournable : persiste là où 95 % des gens abandonnent dès que ça devient lent, ennuyeux ou difficile.',
            question: 'Sur quel projet ou quelle habitude dois-tu tenir bon encore 30 jours sans lâcher ?'
        },
        {
            id: 'g005', cat: 'croissance',
            trigger: 'Si tu veux des résultats…',
            answer: 'Si tu veux vraiment des résultats concrets et visibles dans ta vie : agis maintenant. Réfléchir, planifier et regarder des vidéos ne produisent rien tant que tu ne passes pas à l’acte.',
            question: 'Quelle action directe de 15 minutes peux-tu exécuter tout de suite pour produire un vrai résultat ?'
        },
        {
            id: 'g006', cat: 'croissance',
            trigger: 'Si tu veux du changement…',
            answer: 'Si tu veux vraiment du changement dans ton quotidien : provoque-le toi-même. Attendre le bon moment, la chance ou un déclic extérieur ne fera que prolonger ta situation actuelle.',
            question: 'Quelle décision claire peux-tu prendre aujourd’hui pour provoquer le changement que tu attends ?'
        },
        {
            id: 'g007', cat: 'croissance',
            trigger: 'Si tu veux avancer…',
            answer: 'Si tu veux vraiment avancer plus léger et plus vite : lâche prise sur ce que tu ne contrôles pas, sur tes anciens regrets et sur ce qui te retient en arrière.',
            question: 'Qu’est-ce que tu dois accepter de lâcher aujourd’hui pour libérer ton énergie ?'
        },
        {
            id: 'g008', cat: 'argent',
            trigger: 'Tu veux plus d’argent ?',
            answer: 'Au lieu de courir après l’argent, pose-toi la vraie question : comment puis-je créer une valeur réelle qui résout un problème et améliore concrètement la vie des gens, pour que l’argent devienne une conséquence naturelle ?',
            question: 'Quel problème précis peux-tu résoudre pour d’autres personnes avec tes compétences actuelles ou futures ?'
        },
        {
            id: 'g009', cat: 'argent',
            trigger: 'Pourquoi ont-ils plus de succès que moi ?',
            answer: 'Remplace la comparaison et la frustration par la curiosité : que puis-je observer, analyser et apprendre de leur succès, de leurs habitudes et de leur stratégie pour l’appliquer à ma vie ?',
            question: 'Qui t’inspire aujourd’hui et quelle habitude précise de cette personne peux-tu copier dès demain ?'
        },
        {
            id: 'g010', cat: 'mental',
            trigger: 'Pourquoi cela m’arrive toujours ?',
            answer: 'Sors du rôle de victime et renverse la question : qu’est-ce que cette situation répétitive essaie de m’apprendre, et quelle limite ou habitude dois-je enfin corriger ?',
            question: 'Quelle leçon claire se cache derrière ce schéma qui revient dans ta vie ?'
        },
        {
            id: 'g011', cat: 'mental',
            trigger: 'Quand est-ce que cela va changer ?',
            answer: 'Le temps seul ne change rien. La vraie question est : qu’est-ce qui doit changer en moi — dans mon identité, mes choix ou mes habitudes — pour que ce schéma change définitivement ?',
            question: 'Quel comportement précis dois-tu arrêter ou adopter dès aujourd’hui pour casser ce cycle ?'
        },
        {
            id: 'g012', cat: 'mental',
            trigger: 'Je ne veux pas échouer…',
            answer: 'Transforme la peur de l’échec en curiosité : je veux apprendre, tester et me développer, quel que soit le résultat immédiat. Un essai raté est une donnée, jamais une condamnation.',
            question: 'Si tu savais que cet essai était juste une expérience pour apprendre, que tenterais-tu aujourd’hui ?'
        },
        {
            id: 'g013', cat: 'argent',
            trigger: 'Comment puis-je gagner des abonnés ?',
            answer: 'Ne cherche pas des chiffres, cherche l’impact : comment puis-je inspirer, aider, divertir ou transformer la journée des gens au point qu’ils aient naturellement envie de me suivre et de partager ?',
            question: 'Quel contenu utile, sincère ou inspirant peux-tu publier cette semaine pour aider une vraie personne ?'
        },

        // ==================================================================
        // 100 NOUVELLES SITUATIONS COMPLÉMENTAIRES (14 À 113)
        // ==================================================================
        // --- CROISSANCE & ACTION (14..30) ---
        {
            id: 'g014', cat: 'croissance',
            trigger: 'Si tu veux devenir confiant…',
            answer: 'La confiance ne vient pas avant l’action, elle vient après : tiens les petites promesses que tu te fais à toi-même chaque jour, même quand personne ne regarde.',
            question: 'Quelle petite promesse personnelle vas-tu tenir aujourd’hui sans exception ?'
        },
        {
            id: 'g015', cat: 'croissance',
            trigger: 'Si tu veux maîtriser une compétence…',
            answer: 'Pratique 30 minutes par jour avec intention au lieu d’attendre 5 heures libres le week-end. La fréquence bat toujours l’intensité ponctuelle.',
            question: 'Quelle compétence veux-tu maîtriser et à quelle heure exacte vas-tu pratiquer 30 minutes ?'
        },
        {
            id: 'g016', cat: 'croissance',
            trigger: 'Si tu veux te sentir fier ce soir…',
            answer: 'Fais en premier la seule tâche difficile que tu as envie de repousser à demain. Le soulagement et la fierté qui suivent changent toute la journée.',
            question: 'Quelle est la tâche difficile que tu peux attaquer en premier aujourd’hui ?'
        },
        {
            id: 'g017', cat: 'croissance',
            trigger: 'Si tu veux accélérer tes progrès…',
            answer: 'Demande des retours honnêtes à des personnes meilleures que toi et applique immédiatement leurs corrections sans ego.',
            question: 'À qui peux-tu demander un avis honnête cette semaine sur ton travail ou ton projet ?'
        },
        {
            id: 'g018', cat: 'croissance',
            trigger: 'Si tu veux sortir de la médiocrité…',
            answer: 'Élève tes standards sur les petits détails : comment tu ranges, comment tu parles, comment tu finis ce que tu commences.',
            question: 'Quel petit standard de ton quotidien peux-tu immédiatement relever aujourd’hui ?'
        },
        {
            id: 'g019', cat: 'croissance',
            trigger: 'Si tu veux avoir plus de chance…',
            answer: 'Augmente ta surface d’exposition : parle à plus de gens, publie plus, teste plus d’idées, envoie plus de messages. La chance récompense le volume d’actions.',
            question: 'Quelle action visible peux-tu faire aujourd’hui pour provoquer une nouvelle opportunité ?'
        },
        {
            id: 'g020', cat: 'croissance',
            trigger: 'Si tu veux retrouver de l’élan…',
            answer: 'Réduis ton objectif du moment à une micro-action ridicule de 5 minutes. Le mouvement crée la motivation, jamais l’inverse.',
            question: 'Quelle micro-action de 5 minutes peux-tu lancer maintenant pour briser l’inertie ?'
        },
        {
            id: 'g021', cat: 'croissance',
            trigger: 'Si tu veux devenir plus fort mentalement…',
            answer: 'Fais volontairement une chose difficile chaque matin avant que ton cerveau n’ait le temps de négocier (sport, douche froide, travail profond).',
            question: 'Quelle habitude difficile mais saine vas-tu choisir comme premier geste de demain matin ?'
        },
        {
            id: 'g022', cat: 'croissance',
            trigger: 'Si tu veux arrêter de stagner…',
            answer: 'Change ton environnement, tes lectures ou les personnes que tu fréquentes : on finit toujours par s’adapter à son milieu.',
            question: 'Qu’est-ce que tu peux changer dans ton environnement cette semaine pour te tirer vers le haut ?'
        },
        {
            id: 'g023', cat: 'croissance',
            trigger: 'Si tu veux transformer une idée en réalité…',
            answer: 'Construis une version imparfaite en 48 heures et montre-la au monde réel au lieu de la polir en secret pendant 6 mois.',
            question: 'À quoi ressemblerait la version ultra-simple de ton idée que tu peux créer en 48h ?'
        },
        {
            id: 'g024', cat: 'croissance',
            trigger: 'Si tu veux devenir plus créatif…',
            answer: 'Consomme moins de contenu passif, marche sans téléphone et note 10 idées brutes par jour sans les juger.',
            question: 'À quel moment aujourd’hui peux-tu marcher 20 minutes sans écran pour laisser venir tes idées ?'
        },
        {
            id: 'g025', cat: 'croissance',
            trigger: 'Si tu veux gagner en expérience vite…',
            answer: 'Dis oui aux missions qui te font un peu peur et apprends en marchant : la pression positive accélère l’apprentissage par 5.',
            question: 'Quelle opportunité légèrement intimidante peux-tu accepter ou créer cette semaine ?'
        },
        {
            id: 'g026', cat: 'croissance',
            trigger: 'Si tu veux construire une vraie réputation…',
            answer: 'Livre toujours un peu plus que ce que tu as promis et sois irréprochable sur les délais.',
            question: 'Sur quel engagement actuel peux-tu dépasser les attentes ?'
        },
        {
            id: 'g027', cat: 'croissance',
            trigger: 'Si tu veux arrêter de douter de ton niveau…',
            answer: 'Documente tes progrès chaque semaine : tes preuves passées sont le meilleur antidote contre le doute.',
            question: 'Quelles sont les 3 preuves concrètes que tu as déjà progressé ces 6 derniers mois ?'
        },
        {
            id: 'g028', cat: 'croissance',
            trigger: 'Si tu veux être prêt quand l’opportunité arrive…',
            answer: 'Prépare-toi dans le silence quand personne ne t’applaudit : les résultats publics récompensent toujours un travail invisible.',
            question: 'Quel travail silencieux et fondamental dois-tu faire cette semaine ?'
        },
        {
            id: 'g029', cat: 'croissance',
            trigger: 'Si tu veux devenir autonome…',
            answer: 'Cherche d’abord la solution par toi-même pendant 20 minutes avant de demander de l’aide : tu muscles ton cerveau à résoudre des problèmes.',
            question: 'Quel problème actuel peux-tu résoudre seul aujourd’hui en creusant 20 minutes ?'
        },
        {
            id: 'g030', cat: 'croissance',
            trigger: 'Si tu veux passer de rêveur à bâtisseur…',
            answer: 'Bloque des créneaux fixes dans ton agenda pour tes projets : ce qui n’est pas planifié reste un souhait.',
            question: 'Quel créneau précis vas-tu bloquer dans ton Agenda pour ton projet prioritaire ?'
        },

        // --- MENTAL, PEURS & ÉCHECS (31..48) ---
        {
            id: 'g031', cat: 'mental',
            trigger: 'J’ai peur du regard des autres…',
            answer: 'Comprends une vérité libératrice : les gens pensent 99 % du temps à eux-mêmes, pas à toi. Et ceux qui critiquent ne bâtissent généralement rien.',
            question: 'Que ferais-tu dès aujourd’hui si tu savais que personne ne te jugerait ?'
        },
        {
            id: 'g032', cat: 'mental',
            trigger: 'Je me sens submergé par tout ce que j’ai à faire…',
            answer: 'Vide tout sur papier, choisis UNE seule priorité qui rend le reste plus facile, et ignore temporairement tout le reste.',
            question: 'Quelle est l’unique tâche qui, une fois terminée aujourd’hui, te soulagerait le plus ?'
        },
        {
            id: 'g033', cat: 'mental',
            trigger: 'Je rumine une erreur du passé…',
            answer: 'Tu ne peux pas réécrire le chapitre précédent, mais tu décides de la phrase suivante. Extrais la leçon en 1 ligne et ferme le dossier.',
            question: 'Quelle leçon utile gardes-tu de cette erreur pour ne plus la répéter ?'
        },
        {
            id: 'g034', cat: 'mental',
            trigger: 'Je me sens anxieux face à l’avenir…',
            answer: 'L’anxiété naît quand tu veux contrôler l’année entière au lieu de maîtriser l’heure qui vient. Reviens au présent et fais la prochaine étape.',
            question: 'Quelle est la seule chose sous ton contrôle dans les 2 prochaines heures ?'
        },
        {
            id: 'g035', cat: 'mental',
            trigger: 'J’ai l’impression de ne pas être assez bon…',
            answer: 'Le syndrome de l’imposteur touche surtout ceux qui progressent. Tu n’as pas besoin d’être parfait pour aider ou avancer : juste d’avoir un pas d’avance et d’être honnête.',
            question: 'Quelle qualité ou compétence réelle possèdes-tu déjà que tu sous-estimes ?'
        },
        {
            id: 'g036', cat: 'mental',
            trigger: 'Je suis jaloux de la réussite de quelqu’un…',
            answer: 'La jalousie est un GPS mal réglé : elle te montre exactement ce que tu désires au fond de toi. Transforme-la en carburant d’action.',
            question: 'Que révèle cette émotion sur ce que tu veux vraiment construire dans ta propre vie ?'
        },
        {
            id: 'g037', cat: 'mental',
            trigger: 'Je n’ai pas le moral aujourd’hui…',
            answer: 'Ne prends pas de grandes décisions sur une émotion passagère : bouge ton corps 20 minutes, prends l’air, bois de l’eau et fais une petite action utile.',
            question: 'Quelle action physique simple peux-tu faire dans les 10 prochaines minutes pour changer ton état ?'
        },
        {
            id: 'g038', cat: 'mental',
            trigger: 'Je pense trop et je n’agis pas…',
            answer: 'L’excès d’analyse est une peur déguisée en intelligence. Fixe-toi un minuteur de 10 minutes pour décider, puis teste dans le réel.',
            question: 'Sur quel sujet réfléchis-tu en boucle depuis trop longtemps ? Quelle décision prends-tu maintenant ?'
        },
        {
            id: 'g039', cat: 'mental',
            trigger: 'J’ai pris un rejet ou un « non »…',
            answer: 'Un « non » ne mesure pas ta valeur humaine : c’est juste une étape statistique normale vers le bon « oui ». Encaisse, ajuste et passe au suivant.',
            question: 'Qu’est-ce que ce refus t’apprend et quelle est ta prochaine tentative ?'
        },
        {
            id: 'g040', cat: 'mental',
            trigger: 'Je veux que tout soit parfait avant de lancer…',
            answer: 'Le perfectionnisme est une forme chic de procrastination. « Fait et imparfait » bat toujours « parfait dans ta tête ».',
            question: 'Quel travail peux-tu publier, envoyer ou valider à 80 % dès aujourd’hui ?'
        },
        {
            id: 'g041', cat: 'mental',
            trigger: 'Je me sens découragé parce que c’est long…',
            answer: 'Les grands résultats poussent comme le bambou : longtemps sous terre avant d’exploser. Mesure tes efforts quotidiens plutôt que le résultat final.',
            question: 'Quel signe discret prouve que tu avances quand même dans la bonne direction ?'
        },
        {
            id: 'g042', cat: 'mental',
            trigger: 'Je perds mon calme facilement…',
            answer: 'Entre un événement et ta réaction, il existe un espace de 3 secondes. Respire profondément 3 fois avant de répondre : la maîtrise de soi est un super-pouvoir.',
            question: 'Quel déclencheur te fait souvent réagir trop vite et comment veux-tu y répondre la prochaine fois ?'
        },
        {
            id: 'g043', cat: 'mental',
            trigger: 'J’ai peur de recommencer à zéro…',
            answer: 'Tu ne recommences jamais vraiment à zéro : tu recommences avec toute ton expérience, tes leçons et ta lucidité.',
            question: 'Quel atout d’expérience gardes-tu avec toi pour ce nouveau départ ?'
        },
        {
            id: 'g044', cat: 'mental',
            trigger: 'Je me plains souvent de ma situation…',
            answer: 'Se plaindre soulage 5 secondes mais t’enferme dans l’impuissance. Remplace chaque plainte par une question : « Qu’est-ce que je fais de différent maintenant ? »',
            question: 'Quelle plainte récente peux-tu transformer en plan d’action concret aujourd’hui ?'
        },
        {
            id: 'g045', cat: 'mental',
            trigger: 'J’ai l’impression d’être en retard sur mon âge…',
            answer: 'Chacun a sa propre horloge. Comparer ton chapitre 2 au chapitre 20 de quelqu’un d’autre détruit ta paix sans t’aider à avancer.',
            question: 'Sur quoi peux-tu concentrer 100 % de ton énergie cette année pour rattraper et dépasser tes propres attentes ?'
        },
        {
            id: 'g046', cat: 'mental',
            trigger: 'Je doute de mériter une meilleure vie…',
            answer: 'Tu mérites ce que tu es prêt à construire et à assumer par tes actions quotidiennes. Remplace la culpabilité par la responsabilité.',
            question: 'Quelle action digne de la vie que tu veux vas-tu accomplir aujourd’hui ?'
        },
        {
            id: 'g047', cat: 'mental',
            trigger: 'Je suis épuisé mentalement…',
            answer: 'Le vrai repos n’est pas de scroller sur un écran : c’est le silence, la nature, le sommeil profond et une coupure nette sans culpabilité.',
            question: 'Comment peux-tu t’offrir 1 heure de vrai repos sans écran aujourd’hui ?'
        },
        {
            id: 'g048', cat: 'mental',
            trigger: 'J’ai peur de décevoir mes proches…',
            answer: 'Vivre pour éviter de décevoir les autres garantit de te décevoir toi-même. Assume tes choix avec respect et prouve leur justesse par tes actes.',
            question: 'Quel choix personnel hésites-tu à assumer pleinement ?'
        },

        // --- DISCIPLINE & FOCUS (49..66) ---
        {
            id: 'g049', cat: 'discipline',
            trigger: 'Je n’ai aucune motivation aujourd’hui…',
            answer: 'La discipline sert précisément les jours où la motivation est absente. Fais le minimum prévu pendant 10 minutes : souvent l’envie arrive en cours de route.',
            question: 'Quelle est la version minimale (10 min) de ta tâche importante que tu t’engages à faire ?'
        },
        {
            id: 'g050', cat: 'discipline',
            trigger: 'Je passe trop de temps sur mon téléphone…',
            answer: 'Ne compte pas sur ta volonté face à des algorithmes conçus pour te capter : pose ton téléphone dans une autre pièce pendant tes blocs de travail.',
            question: 'À quelles heures précises vas-tu mettre ton téléphone en mode avion dans une autre pièce ?'
        },
        {
            id: 'g051', cat: 'discipline',
            trigger: 'Je procrastine sur une tâche importante…',
            answer: 'On procrastine quand une tâche paraît trop floue ou trop grosse. Découpe-la en une première étape minuscule de 15 minutes et lance le chrono.',
            question: 'Quelle est la toute première micro-étape de 15 minutes pour démarrer cette tâche ?'
        },
        {
            id: 'g052', cat: 'discipline',
            trigger: 'Je n’arrive pas à garder mes habitudes…',
            answer: 'Rends l’habitude tellement petite qu’il est impossible d’échouer (2 pages, 10 pompes, 5 minutes) et ne rate jamais deux jours de suite.',
            question: 'Quelle habitude dois-tu simplifier pour être sûr de la tenir tous les jours ?'
        },
        {
            id: 'g053', cat: 'discipline',
            trigger: 'Je commence plein de choses mais je ne finis rien…',
            answer: 'Avoir 5 projets en cours, c’est n’en finir aucun. Choisis UN projet prioritaire à terminer avant d’avoir le droit d’en ouvrir un autre.',
            question: 'Quel projet unique vas-tu finir en priorité avant de toucher au reste ?'
        },
        {
            id: 'g054', cat: 'discipline',
            trigger: 'Je manque toujours de temps…',
            answer: 'Tu ne manques pas de temps, tu manques de « non ». Supprime 2 activités sans impact pour récupérer 1 heure pure chaque jour.',
            question: 'Quelles 2 distractions ou obligations inutiles peux-tu éliminer dès cette semaine ?'
        },
        {
            id: 'g055', cat: 'discipline',
            trigger: 'Je me couche trop tard et je suis fatigué le matin…',
            answer: 'Une bonne journée commence la veille au soir. Fixe une alarme « extinction des écrans » 45 minutes avant de dormir.',
            question: 'À quelle heure exacte coupes-tu les écrans ce soir ?'
        },
        {
            id: 'g056', cat: 'discipline',
            trigger: 'Je me laisse distraire toutes les 5 minutes…',
            answer: 'Travaille en blocs fermés de 45 minutes avec un seul onglet ouvert et un papier à côté pour noter les pensées parasites.',
            question: 'Sur quelle tâche vas-tu faire un bloc de 45 minutes sans aucune interruption ?'
        },
        {
            id: 'g057', cat: 'discipline',
            trigger: 'J’ai craqué et j’ai cassé ma série…',
            answer: 'Un écart n’efface pas tes efforts. Le vrai danger, c’est le « foutu pour foutu ». Reprends immédiatement au repas ou au créneau suivant.',
            question: 'Quelle action immédiate fais-tu maintenant pour repartir proprement ?'
        },
        {
            id: 'g058', cat: 'discipline',
            trigger: 'Mon espace de travail est en désordre…',
            answer: 'Un bureau encombré crée un esprit encombré. Prends 5 minutes chrono pour tout remettre à zéro avant de travailler.',
            question: 'Peux-tu bloquer 5 minutes maintenant pour nettoyer ton bureau et ton écran ?'
        },
        {
            id: 'g059', cat: 'discipline',
            trigger: 'Je remets toujours le sport à demain…',
            answer: 'Prépare ta tenue la veille et considère ta séance comme un rendez-vous médical non négociable dans ton agenda.',
            question: 'Quel jour et quelle heure bloques-tu ta prochaine séance de sport ?'
        },
        {
            id: 'g060', cat: 'discipline',
            trigger: 'Je veux lire plus mais je n’y arrive pas…',
            answer: 'Remplace simplement 15 minutes de réseaux sociaux le soir par 10 pages d’un livre posé sur ton oreiller.',
            question: 'Quel livre poses-tu en évidence aujourd’hui pour lire 10 pages ce soir ?'
        },
        {
            id: 'g061', cat: 'discipline',
            trigger: 'Mes journées passent sans que j’aie avancé…',
            answer: 'Définis tes 3 Victoires Capitales la veille au soir : si tu fais ces 3 choses, ta journée est déjà gagnée.',
            question: 'Quelles sont tes 3 vraies priorités pour demain ?'
        },
        {
            id: 'g062', cat: 'discipline',
            trigger: 'Je fais du multitâche toute la journée…',
            answer: 'Le multitâche divise ton QI pratique et double le temps nécessaire. Une tâche à la fois, terminée proprement, va deux fois plus vite.',
            question: 'Quelle tâche unique vas-tu traiter en mode monotâche dans l’heure qui vient ?'
        },
        {
            id: 'g063', cat: 'discipline',
            trigger: 'J’attends d’être inspiré pour travailler…',
            answer: 'Les amateurs attendent l’inspiration ; les professionnels se présentent à heure fixe et l’inspiration les rejoint au travail.',
            question: 'À quelle heure fixe vas-tu t’asseoir pour produire demain, quoi qu’il arrive ?'
        },
        {
            id: 'g064', cat: 'discipline',
            trigger: 'J’ai du mal à me lever le matin…',
            answer: 'Pose ton réveil loin du lit et donne-toi une raison excitante ou claire de te lever dès les 10 premières minutes.',
            question: 'Quelle première action simple rendrait ton réveil de demain plus clair et énergisant ?'
        },
        {
            id: 'g065', cat: 'discipline',
            trigger: 'Je dis « oui » à trop de demandes…',
            answer: 'Chaque « oui » aux priorités des autres est un « non » silencieux à tes propres objectifs. Protège ton agenda.',
            question: 'À quelle demande non essentielle peux-tu dire non poliment cette semaine ?'
        },
        {
            id: 'g066', cat: 'discipline',
            trigger: 'Je perds mon énergie dans des tâches secondaires…',
            answer: 'Applique la loi de Pareto (80/20) : 20 % de tes actions créent 80 % de tes résultats. Fais ces 20 % en premier.',
            question: 'Quelle est la tâche à plus fort impact que tu dois placer en premier demain ?'
        },

        // --- VALEUR, ARGENT & SUCCÈS (67..83) ---
        {
            id: 'g067', cat: 'argent',
            trigger: 'Je n’arrive pas à trouver des clients…',
            answer: 'Parle directement à 10 personnes concernées par ton service, écoute leur problème réel et propose une aide concrète sans discours robotique.',
            question: 'Quelles 5 personnes ou entreprises peux-tu contacter utilement cette semaine ?'
        },
        {
            id: 'g068', cat: 'argent',
            trigger: 'J’ai peur de vendre ou de proposer mes services…',
            answer: 'Vendre, ce n’est pas manipuler : c’est aider quelqu’un à résoudre un vrai problème qu’il n’arrive pas à régler seul.',
            question: 'En quoi ton travail ou ton service fait-il vraiment gagner du temps, de l’argent ou de la sérénité ?'
        },
        {
            id: 'g069', cat: 'argent',
            trigger: 'Je ne sais pas quel prix demander…',
            answer: 'Ne facture pas seulement tes heures, facture la valeur du résultat et la tranquillité d’esprit que tu apportes.',
            question: 'Quelle valeur réelle ton client obtient-il grâce à ton travail ?'
        },
        {
            id: 'g070', cat: 'argent',
            trigger: 'Je n’arrive pas à épargner…',
            answer: 'Paye-toi en premier : mets de côté un pourcentage fixe dès que l’argent arrive, pas ce qu’il reste à la fin du mois.',
            question: 'Quel montant automatique peux-tu mettre de côté dès ta prochaine rentrée d’argent ?'
        },
        {
            id: 'g071', cat: 'argent',
            trigger: 'Je dépense de façon impulsive…',
            answer: 'Applique la règle des 48 heures : pour tout achat non essentiel, attends 2 jours avant de valider. 80 % des envies disparaissent.',
            question: 'Quel type de dépense inutile peux-tu soumettre à la règle des 48 heures ?'
        },
        {
            id: 'g072', cat: 'argent',
            trigger: 'Je veux lancer un projet mais je n’ai pas d’argent…',
            answer: 'Commence avec du temps, des compétences et des outils gratuits : vends un service simple avant de dépenser pour un produit complexe.',
            question: 'Quel service simple peux-tu offrir dès cette semaine avec 0 € d’investissement ?'
        },
        {
            id: 'g073', cat: 'argent',
            trigger: 'Mon projet ne décolle pas encore…',
            answer: 'Parle à tes utilisateurs ou prospects : soit le problème n’est pas assez douloureux, soit ton message n’est pas assez clair.',
            question: 'À qui peux-tu poser 3 questions franches sur ton offre cette semaine ?'
        },
        {
            id: 'g074', cat: 'argent',
            trigger: 'Je veux augmenter mes revenus cette année…',
            answer: 'Tes revenus suivent la rareté et l’utilité de tes compétences. Investis 1 heure par jour dans une compétence très demandée.',
            question: 'Quelle compétence à forte valeur vas-tu développer en priorité ce trimestre ?'
        },
        {
            id: 'g075', cat: 'argent',
            trigger: 'Je ne sais pas comment me faire connaître…',
            answer: 'Partage publiquement ce que tu apprends, ce que tu construis et les problèmes que tu résous : montrer ton travail attire les bonnes personnes.',
            question: 'Quelle réalisation ou leçon concrète peux-tu partager publiquement cette semaine ?'
        },
        {
            id: 'g076', cat: 'argent',
            trigger: 'J’ai peur de la concurrence…',
            answer: 'La concurrence prouve qu’il existe un vrai marché. Personne n’a ta personnalité, ton histoire et ta façon unique d’aider.',
            question: 'Qu’est-ce qui rend ta façon de travailler ou de communiquer unique ?'
        },
        {
            id: 'g077', cat: 'argent',
            trigger: 'Je n’ose pas négocier…',
            answer: 'Qui ne demande rien n’obtient rien. Prépare 3 arguments chiffrés sur ta valeur et demande calmement ce qui est juste.',
            question: 'Quelle discussion financière ou professionnelle dois-tu préparer avec des faits concrets ?'
        },
        {
            id: 'g078', cat: 'argent',
            trigger: 'Je veux devenir libre financièrement…',
            answer: 'Construis sur 3 piliers simples : augmente ta capacité à créer de la valeur, garde un train de vie maîtrisé et investis la différence avec patience.',
            question: 'Sur lequel de ces 3 piliers dois-tu progresser en premier ce mois-ci ?'
        },
        {
            id: 'g079', cat: 'argent',
            trigger: 'Je veux décrocher un meilleur travail…',
            answer: 'Ne te contente pas d’envoyer un CV générique : montre concrètement comment tu peux résoudre un besoin précis de l’entreprise ciblée.',
            question: 'Pour quelle entreprise peux-tu préparer une candidature ultra-ciblée cette semaine ?'
        },
        {
            id: 'g080', cat: 'argent',
            trigger: 'Mes contenus ne font pas beaucoup de vues…',
            answer: 'Travaille les 3 premières secondes (l’accroche) et pose-toi cette question : « Pourquoi un inconnu s’arrêterait-il dessus ? »',
            question: 'Comment peux-tu rendre l’accroche de ton prochain contenu beaucoup plus claire et utile ?'
        },
        {
            id: 'g081', cat: 'argent',
            trigger: 'Je travaille beaucoup mais je gagne peu…',
            answer: 'L’effort seul n’est pas récompensé, l’effet de levier oui : choisis des tâches qui ont un impact durable plutôt que juste te fatiguer.',
            question: 'Quelle activité répétitive peux-tu améliorer, déléguer ou remplacer par une action à plus forte valeur ?'
        },
        {
            id: 'g082', cat: 'argent',
            trigger: 'Je n’ai pas de réseau professionnel…',
            answer: 'Un vrai réseau se construit en donnant d’abord : félicite sincèrement, partage des ressources utiles et intéresse-toi vraiment aux autres.',
            question: 'À quelles 2 personnes intéressantes peux-tu envoyer un message sincère sans rien demander en retour ?'
        },
        {
            id: 'g083', cat: 'argent',
            trigger: 'Je veux que les gens me fassent confiance vite…',
            answer: 'Montre des preuves concrètes (exemples, avant/après, résultats réels) et sois transparent sur ce que tu sais et ne sais pas faire.',
            question: 'Quelle preuve concrète de ton sérieux peux-tu mettre en avant dès cette semaine ?'
        },

        // --- RELATIONS & CONFIANCE (84..98) ---
        {
            id: 'g084', cat: 'relations',
            trigger: 'Comment me faire respecter davantage ?',
            answer: 'Respecte-toi d’abord : pose des limites calmes et claires, tiens ta parole et ne tolère pas ce qui te manque de respect.',
            question: 'Quelle limite saine dois-tu exprimer calmement dans une de tes relations ?'
        },
        {
            id: 'g085', cat: 'relations',
            trigger: 'Je me sens entouré de personnes négatives…',
            answer: 'Tu ne peux pas changer les gens malgré eux, mais tu choisis le temps que tu leur accordes. Protège ton énergie et rapproche-toi de gens qui avancent.',
            question: 'De qui dois-tu prendre un peu de distance et de qui veux-tu te rapprocher ?'
        },
        {
            id: 'g086', cat: 'relations',
            trigger: 'J’ai du mal à parler à des inconnus…',
            answer: 'N’essaie pas d’être intéressant : sois sincèrement intéressé. Pose une question simple et écoute vraiment la réponse.',
            question: 'Quelle question simple peux-tu poser lors de ta prochaine rencontre pour briser la glace ?'
        },
        {
            id: 'g087', cat: 'relations',
            trigger: 'Je suis en conflit avec quelqu’un…',
            answer: 'Cherche à comprendre avant de vouloir avoir raison. Parle de ce que tu ressens avec calme au lieu d’attaquer l’autre.',
            question: 'Quelle conversation honnête et calme peux-tu initier pour apaiser ou clarifier la situation ?'
        },
        {
            id: 'g088', cat: 'relations',
            trigger: 'Je me sens souvent seul…',
            answer: 'La solitude est un signal pour créer du lien actif : rejoins un club, un sport, une association ou propose un café à quelqu’un que tu apprécies.',
            question: 'À qui peux-tu proposer un moment simple (café, marche, appel) cette semaine ?'
        },
        {
            id: 'g089', cat: 'relations',
            trigger: 'On critique mes ambitions…',
            answer: 'Les gens projettent souvent leurs propres peurs sur tes projets. Parle moins de tes plans et laisse tes résultats parler.',
            question: 'Quel projet vas-tu protéger en le travaillant discrètement jusqu’aux premiers résultats ?'
        },
        {
            id: 'g090', cat: 'relations',
            trigger: 'Je n’ose pas dire ce que je pense…',
            answer: 'Exprime ta vérité avec bienveillance et fermeté : se taire par peur crée du ressentiment silencieux.',
            question: 'Quelle chose importante as-tu besoin d’exprimer clairement mais respectueusement ?'
        },
        {
            id: 'g091', cat: 'relations',
            trigger: 'Comment devenir plus charismatique ?',
            answer: 'Sois pleinement présent quand tu parles à quelqu’un : regarde dans les yeux, parle posément et fais sentir à l’autre qu’il compte.',
            question: 'Lors de ta prochaine discussion, comment peux-tu être 100 % présent sans regarder ton téléphone ?'
        },
        {
            id: 'g092', cat: 'relations',
            trigger: 'J’attends trop des autres et je suis déçu…',
            answer: 'Communique tes attentes clairement au lieu d’espérer qu’on devine, et fonde ton bonheur sur tes propres choix.',
            question: 'Quelle attente silencieuse peux-tu clarifier ou relâcher aujourd’hui ?'
        },
        {
            id: 'g093', cat: 'relations',
            trigger: 'Je veux améliorer ma relation avec ma famille / mon couple…',
            answer: 'Les relations se nourrissent de petits gestes réguliers, pas de grands discours rares : écoute vraie, gratitude exprimée et temps de qualité.',
            question: 'Quel petit geste attentionné peux-tu faire dès aujourd’hui pour un proche ?'
        },
        {
            id: 'g094', cat: 'relations',
            trigger: 'Quelqu’un m’a blessé et j’ai de la rancœur…',
            answer: 'Garder la rancœur, c’est boire du poison en espérant que l’autre ait mal. Pardonner ne veut pas dire accepter à nouveau : c’est te libérer.',
            question: 'Comment peux-tu te libérer de ce poids tout en gardant des limites saines ?'
        },
        {
            id: 'g095', cat: 'relations',
            trigger: 'J’ai peur de parler en public…',
            answer: 'Concentre-toi sur ce que tu veux apporter à ton audience plutôt que sur l’image que tu renvoies. La préparation réduit 80 % du trac.',
            question: 'Quel message clé utile veux-tu transmettre lors de ta prochaine prise de parole ?'
        },
        {
            id: 'g096', cat: 'relations',
            trigger: 'Comment savoir si une relation est saine ?',
            answer: 'Observe comment tu te sens après avoir vu cette personne : plus léger, respecté et inspiré, ou vidé et sur la défensive ?',
            question: 'Quelles relations te donnent vraiment de l’énergie et méritent plus de place dans ta vie ?'
        },
        {
            id: 'g097', cat: 'relations',
            trigger: 'Je veux inspirer les gens autour de moi…',
            answer: 'On n’inspire pas en donnant des leçons, mais en incarnant par l’exemple ce qu’on prône : discipline, calme, bienveillance et constance.',
            question: 'Quel comportement exemplaire veux-tu incarner aujourd’hui sans même en parler ?'
        },
        {
            id: 'g098', cat: 'relations',
            trigger: 'J’ai peur de demander de l’aide…',
            answer: 'Demander de l’aide avec précision n’est pas une faiblesse : c’est une marque d’intelligence qui fait gagner des mois.',
            question: 'À qui peux-tu poser une question précise aujourd’hui pour débloquer une situation ?'
        },

        // --- VISION, SENS & CLARTÉ (99..113) ---
        {
            id: 'g099', cat: 'vision',
            trigger: 'Je me sens perdu, je ne sais pas quoi faire de ma vie…',
            answer: 'La clarté ne vient pas en réfléchissant seul dans une pièce : elle vient en testant des expériences réelles et en observant ce qui t’énergise.',
            question: 'Quels sont les 2 domaines qui piquent ta curiosité et que tu peux explorer concrètement ce mois-ci ?'
        },
        {
            id: 'g100', cat: 'vision',
            trigger: 'J’hésite entre deux choix importants…',
            answer: 'Demande-toi : « Dans 5 ans, lequel des deux choix vais-je regretter de ne pas avoir tenté ? » Choisis la croissance plutôt que la peur.',
            question: 'Quel choix te rapproche le plus de la personne que tu veux devenir dans 5 ans ?'
        },
        {
            id: 'g101', cat: 'vision',
            trigger: 'J’ai l’impression de vivre en pilote automatique…',
            answer: 'Casse la routine dès aujourd’hui : change un trajet, coupe les distractions le matin et prends 15 minutes pour écrire ce que tu veux vraiment.',
            question: 'Quelle habitude en pilote automatique vas-tu consciemment interrompre aujourd’hui ?'
        },
        {
            id: 'g102', cat: 'vision',
            trigger: 'Je ne sais pas quelle est ma vraie priorité…',
            answer: 'Pose-toi la question : « Si je ne pouvais réussir qu’UNE seule chose dans les 90 prochains jours, laquelle transformerait le plus ma vie ? »',
            question: 'Quelle est ton unique priorité des 90 prochains jours ?'
        },
        {
            id: 'g103', cat: 'vision',
            trigger: 'Je veux être plus heureux au quotidien…',
            answer: 'Le bonheur durable combine 3 choses simples : un corps en mouvement, des liens sincères et le sentiment de progresser vers un but qui a du sens.',
            question: 'Lequel de ces 3 piliers mérite ton attention dès aujourd’hui ?'
        },
        {
            id: 'g104', cat: 'vision',
            trigger: 'Je veux avoir plus d’énergie physique…',
            answer: 'Reviens aux fondamentaux avant les gadgets : sommeil régulier, hydratation, lumière naturelle le matin, vraie nourriture et mouvement quotidien.',
            question: 'Quel fondamental d’énergie vas-tu corriger en premier dès demain ?'
        },
        {
            id: 'g105', cat: 'vision',
            trigger: 'Je veux arrêter de courir après tout…',
            answer: 'La vraie puissance est dans la simplicité : fais moins de choses, mais fais-les avec profondeur, calme et excellence.',
            question: 'Qu’est-ce que tu peux simplifier ou retirer de ton emploi du temps cette semaine ?'
        },
        {
            id: 'g106', cat: 'vision',
            trigger: 'Je veux donner plus de sens à mes journées…',
            answer: 'Le sens apparaît quand tes efforts servent quelque chose de plus grand que ton simple confort : aider, créer, apprendre ou protéger ceux que tu aimes.',
            question: 'Comment peux-tu rendre ta journée utile à quelqu’un d’autre aujourd’hui ?'
        },
        {
            id: 'g107', cat: 'vision',
            trigger: 'J’ai peur de gaspiller ma jeunesse / mon temps…',
            answer: 'Le temps est bien investi dès que tu apprends, crées des souvenirs vrais, prends soin de ta santé ou bâtis tes compétences.',
            question: 'Quelle activité qui te fait perdre ton temps vas-tu remplacer par une qui te rend fier ?'
        },
        {
            id: 'g108', cat: 'vision',
            trigger: 'Je veux rester calme quand tout s’accélère…',
            answer: 'Ralentis volontairement ta respiration et ton débit de parole. La lenteur maîtrisée donne de la clarté et de l’autorité.',
            question: 'À quel moment de ta journée peux-tu instaurer une pause calme de 5 minutes ?'
        },
        {
            id: 'g109', cat: 'vision',
            trigger: 'Je ne sais pas par où commencer ma transformation…',
            answer: 'Commence par maîtriser la première heure de ta journée et la dernière heure de ta soirée : le reste suivra naturellement.',
            question: 'À quoi ressembleront ta première heure du matin et ta dernière heure du soir ?'
        },
        {
            id: 'g110', cat: 'vision',
            trigger: 'Je veux être plus patient…',
            answer: 'Sois impatient dans tes actions quotidiennes, mais infiniment patient sur les résultats. Plante les graines tous les jours sans les déterrer.',
            question: 'Sur quel objectif dois-tu continuer à planter des graines avec patience ce mois-ci ?'
        },
        {
            id: 'g111', cat: 'vision',
            trigger: 'Je veux retrouver la foi en moi…',
            answer: 'Repense à toutes les épreuves que tu as déjà traversées jusqu’ici : tu as 100 % de taux de survie. Tu es plus solide que tu ne le crois.',
            question: 'Quelle épreuve passée prouve que tu es capable de surmonter celle d’aujourd’hui ?'
        },
        {
            id: 'g112', cat: 'vision',
            trigger: 'Je veux construire une vie qui me ressemble vraiment…',
            answer: 'Écris ce que tu refuses absolument (ton anti-vision) et ce que tu veux vraiment (ta vision), puis aligne une décision par semaine dessus.',
            question: 'Quelle décision de cette semaine t’aligne davantage avec la vie que tu veux ?'
        },
        {
            id: 'g113', cat: 'vision',
            trigger: 'Par quoi commencer tout de suite, maintenant ?',
            answer: 'Ferme les distractions, choisis une seule carte de ce guide qui te parle le plus aujourd’hui, écris ton action et bloque-la dans ton Agenda.',
            question: 'Quelle est ton action concrète n°1 à faire dans les prochaines 24 heures ?'
        }
    ];

    window.DevPersoGuideData = {
        id: 'guide-recadrage-113',
        title: 'Guide d’Aide & Recadrage Mental',
        badge: 'Programme d’aide · 113 Situations · Q&R + Agenda & Notes',
        summary: '113 situations concrètes de la vie (tes 13 principes enrichis + 100 situations clés) : clique sur la flèche pour révéler la clé, répondre à la question et l’ajouter dans tes Notes ou ton Agenda.',
        categories: CATEGORIES,
        items: ITEMS
    };
})();
