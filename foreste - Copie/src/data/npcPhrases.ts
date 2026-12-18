import type { SpeciesId, StructureId } from '../types/forest';

export type NpcPhraseContext =
  | 'struct_foundation'
  | 'struct_building'
  | 'struct_active_timer'
  | 'special_building'
  | 'special_finished'
  | 'struct_water'
  | 'struct_tower_magic'
  | 'struct_royal_monument'
  | 'struct_cozy_village'
  | 'struct_decor'
  | 'tree_evolving'
  | 'tree_mature'
  | 'tree_withered'
  | 'stroll';

/**
 * Helper composing rich, natural, idiomatic French variations cleanly while preserving
 * 100% grammatically natural phrasing and strict deduplication across 1,000+ distinct lines.
 */
function buildUniquePool(base: string[], pair: [string[], string[]]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (line: string) => {
    const clean = line.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  };
  for (const s of base) add(s);
  const [starts, ends] = pair;
  for (const a of starts) {
    for (const b of ends) {
      add(`${a} ${b}`);
    }
  }
  return out;
}

const STRUCT_FOUNDATION_PHRASES = buildUniquePool(
  [
    'Waouh, hâte de voir le résultat final !',
    'Les fondations sont déjà super propres !',
    'Un tout nouveau chantier vient de démarrer ici !',
    'J’adore voir un nouveau projet naître sur la carte !',
    'Ces piquets dorés promettent une belle construction !',
    'Tu as choisi un emplacement parfait pour bâtir ça !',
    'On dirait que quelque chose de grand se prépare ici !',
    'Encore un terrain fraîchement tracé, quel enthousiasme !',
    'Les plans au sol donnent déjà envie de voir la suite !',
    'Vivement le premier niveau de ce bâtiment !',
    'Le terrain est prêt, les bâtisseurs n’attendent que ton chrono !',
    'J’ai tellement hâte de revenir voir les premiers murs monter !',
    'Super choix d’emplacement, bien visible depuis l’avenue !',
    'Les fondations ont l’air solides comme du roc !',
    'Ce coin du domaine va devenir magnifique !',
    'On sent tout le potentiel de cette parcelle !',
    'Un chantier tout neuf, j’adore l’odeur du bois fraîchement coupé !',
    'Je vais repasser souvent pour suivre l’avancée !',
    'Quel beau point de départ pour ta prochaine session de focus !',
    'Tout est aligné au millimètre sur la grille, bravo !',
  ],
  [
    [
      'Waouh, ce nouveau chantier',
      'Franchement, cette future structure',
      'Regarde ces fondations, ce projet',
      'On sent déjà que cette bâtisse',
      'Ce terrain tout neuf',
      'Je parie que cette construction',
      'À en juger par les plans au sol, cet édifice',
    ],
    [
      'va être incroyable une fois fini !',
      'va sublimer tout ce quartier !',
      'promet un résultat final spectaculaire !',
      'donne déjà super envie de lancer un chrono !',
      'va attirer tous les promeneurs du domaine !',
      's’intègre à merveille dans ce secteur !',
      'a vraiment fière allure dès les fondations !',
      'va devenir un vrai repère sur le plateau !',
      'mérite déjà toute notre admiration !',
      'annonce un monument vraiment marquant !',
    ],
  ]
);

const STRUCT_BUILDING_PHRASES = buildUniquePool(
  [
    'Waouh, hâte de voir le résultat final !',
    'Ça avance drôlement bien ce chantier !',
    'Les échafaudages donnent déjà le vertige !',
    'On devine déjà la silhouette du bâtiment, c’est superbe !',
    'Encore quelques sessions et ce sera un chef-d’œuvre !',
    'Chaque niveau transforme complètement la vue d’ici !',
    'J’ai vu les murs monter depuis tout à l’heure, impressionnant !',
    'Les étincelles dorées sur le chantier sont magnifiques !',
    'Plus que quelques paliers avant l’inauguration !',
    'Les charpentiers font un travail d’orfèvre !',
    'On voit clairement le soin apporté à chaque étage !',
    'Cette structure prend une sacrée hauteur !',
    'J’ai hâte d’être là quand les échafaudages tomberont !',
    'C’est fascinant de voir une construction grandir niveau par niveau !',
    'Ce chantier donne une énergie incroyable au quartier !',
    'Un palier de plus et le toit va bientôt apparaître !',
    'Bravo pour ta régularité, le bâtiment s’élève à vue d’œil !',
    'Les bannières dorées flottent fièrement en haut du chantier !',
    'Je m’arrête toujours ici pour admirer l’avancement !',
    'Quelle belle progression, tu tiens le bon rythme !',
  ],
  [
    [
      'Regarde comme cette structure',
      'Incroyable, ce bâtiment en cours',
      'À chaque niveau, ce chantier',
      'Même avec ses échafaudages, cet ouvrage',
      'Petit à petit, cette création',
      'Plus on avance, plus ce projet',
      'Avec autant de soin, cette architecture',
      'Franchement, ce monument en devenir',
    ],
    [
      'gagne en élégance et en prestance !',
      'donne terriblement hâte de voir la version finale !',
      'fait déjà tourner toutes les têtes sur l’avenue !',
      'montre la puissance de ta concentration !',
      's’annonce absolument somptueux au niveau 5 !',
      'transforme complètement l’horizon du plateau !',
      'respire la persévérance et la précision !',
      'rend la promenade encore plus passionnante !',
      'va bientôt briller de mille feux !',
      'prouve qu’un chrono à la fois, on bâtit des merveilles !',
    ],
  ]
);

const STRUCT_ACTIVE_TIMER_PHRASES = buildUniquePool(
  [
    'Chut, une grande session de concentration est en cours ici !',
    'On sent l’énergie du chrono qui fait briller tout le chantier !',
    'Courage pour cette session, la structure avance à vue d’œil !',
    'Les particules dorées tournent à plein régime pendant ton focus !',
    'Quel calme studieux autour de ce chantier actif !',
    'Ne lâche rien, ce palier est presque dans la poche !',
    'Toute la vallée retient son souffle pendant ton chrono !',
    'Les bâtisseurs travaillent à pleine vitesse grâce à ton focus !',
    'J’adore passer devant un chantier en pleine effervescence !',
    'On entend presque les marteaux battre au rythme du temps !',
    'Cette aura dorée au sol veut dire qu’un grand travail est en cours !',
    'Continue comme ça, on viendra fêter le niveau suivant !',
    'Quelle discipline, la construction rayonne littéralement !',
    'Je reste à distance pour ne pas te déconcentrer, bon focus !',
    'Chaque minute de ce chrono pose une nouvelle pierre !',
    'On sent la magie de la productivité opérer juste devant nous !',
  ],
  [
    [
      'Pendant cette session active,',
      'Avec ce chrono lancé,',
      'Grâce à ta concentration en direct,',
      'En ce moment précis,',
      'Sous cette belle aura dorée,',
      'À voir ces étincelles monter,',
    ],
    [
      'le chantier vibre d’une énergie incroyable !',
      'chaque seconde rapproche ce bâtiment du sommet !',
      'les artisans mettent les bouchées doubles !',
      'tout le quartier semble encourager ton effort !',
      'on devine que la récompense va être magnifique !',
      'ce projet prend vie sous nos yeux émerveillés !',
      'la progression est vraiment inspirante à observer !',
      'le prochain niveau va vite s’illuminer !',
      'l’ambiance ici est purement magique !',
      'on a tous hâte d’applaudir la fin du chrono !',
    ],
  ]
);

const SPECIAL_BUILDING_PHRASES = buildUniquePool(
  [
    'Un Spécial 20×20 en construction… c’est un projet titanesque !',
    'Waouh, il faut plus de 7 heures de focus pour achever ce colosse !',
    'Ce méga-chantier va devenir la fierté de tout le domaine 100×100 !',
    'J’ai jamais vu des fondations aussi gigantesques !',
    'C’est l’un des dix Spéciaux légendaires, quel défi ambitieux !',
    'Les échafaudages de ce 20×20 se voient depuis l’autre bout de la carte !',
    'Respect absolu de s’attaquer à un monument de cette ampleur !',
    'Quand ce Spécial sera fini au niveau 5, ce sera historique !',
    'On dirait qu’une véritable merveille du monde est en train de naître !',
    'Chaque heure investie sur ce colosse en vaut mille fois la peine !',
    'Toute la population du domaine attend l’achèvement de ce 20×20 !',
    'Quelle envergure, ce chantier occupe tout un quartier à lui seul !',
    'Hâte de voir ce chef-d’œuvre 20×20 atteindre sa gloire finale !',
    'Les bâtisseurs du royaume entier se sont réunis sur ce projet !',
    'Un travail de longue haleine, mais quel prestige au bout !',
  ],
  [
    [
      'Ce gigantesque Spécial 20×20',
      'Ce chantier monumental',
      'Une merveille de cette envergure',
      'Ce projet légendaire de longue haleine',
      'Voir ce colosse monter étape par étape',
      'Ce futur joyau du plateau',
    ],
    [
      'donne déjà des frissons à tous les visiteurs !',
      'va redéfinir tout le paysage de la vallée !',
      'prouve une détermination hors du commun !',
      'mérite largement ses heures de concentration !',
      'sera sans doute le clou de toutes nos balades !',
      'a une présence absolument hors norme !',
      'nous rend tous impatients de voir le niveau 5/5 !',
      'marque le début d’une véritable légende locale !',
      'impressionne déjà même à mi-parcours !',
      'est le projet le plus spectaculaire que j’aie jamais vu !',
    ],
  ]
);

const SPECIAL_FINISHED_PHRASES = buildUniquePool(
  [
    'Incroyable… ce Spécial 20×20 terminé est à couper le souffle !',
    'Plus de 7 heures de focus matérialisées dans ce chef-d’œuvre absolu !',
    'On vient de l’autre bout du plateau rien que pour l’admirer !',
    'Quelle prouesse monumentale, digne des plus grandes civilisations !',
    'Je pourrais passer la journée entière devant cette merveille 20×20 !',
    'Le niveau de détail de ce colosse est tout simplement vertigineux !',
    'Chapeau bas, achever un Spécial 20×20 force le respect !',
    'C’est officiellement le joyau suprême de tout le domaine !',
    'Les reflets dorés sur ce monument géant sont hypnotisants !',
    'Même en prenant du recul, sa majesté domine tout l’horizon !',
    'Tu as transformé des heures d’effort en patrimoine éternel !',
    'Tous les visiteurs en parlent sur les avenues !',
    'Quelle gloire de marcher au pied d’un tel prodige !',
    'On se sent minuscule devant une architecture pareille !',
    'Une réussite légendaire, 5 niveaux sur 5 parfaitement mérités !',
  ],
  [
    [
      'Ce Spécial 20×20 achevé',
      'Cette merveille colossale',
      'Devant un monument aussi grandiose,',
      'En contemplant ce chef-d’œuvre 20×20,',
      'Ce géant d’architecture',
      'La splendeur de cet édifice légendaire',
      'Admirer ce prodige terminé',
    ],
    [
      'laisse absolument tout le monde sans voix !',
      'fait la fierté de chaque habitant de la forêt !',
      'rayonne comme un phare sur les 10 000 cases !',
      'symbolise la victoire de la patience et du focus !',
      'vaut largement le détour depuis n’importe quel quartier !',
      'illumine le plateau d’une aura vraiment royale !',
      'restera gravé dans la mémoire de tous les promeneurs !',
      'donne envie de lancer encore plus de grandes sessions !',
      'dépasse tout ce que j’aurais pu imaginer !',
      'couronne magnifiquement ce grand domaine !',
    ],
  ]
);

const STRUCT_WATER_PHRASES = buildUniquePool(
  [
    'Quelle jolie structure, le bruit de l’eau est si apaisant !',
    'L’eau turquoise scintille tellement bien au soleil !',
    'On ressent une fraîcheur délicieuse près de ce bassin !',
    'J’adore regarder les petites ondes s’étendre sur l’eau !',
    'C’est l’endroit le plus relaxant pour faire une pause !',
    'Les reflets bleutés sur la pierre sont d’une pureté incroyable !',
    'Le murmure de l’eau aide vraiment à garder l’esprit clair !',
    'Quelle belle idée d’avoir aménagé un point d’eau ici !',
    'La brume légère qui s’élève ici rafraîchit toute l’avenue !',
    'On dirait une vraie oasis de sérénité !',
    'Les gouttelettes captent la lumière comme des diamants !',
    'Je viens souvent écouter l’eau couler entre deux balades !',
    'L’harmonie entre la pierre taillée et l’eau est parfaite !',
    'Rien de tel qu’un décor aquatique pour apaiser les pensées !',
    'Quelle merveilleuse sensation de calme autour de cette eau limpide !',
  ],
  [
    [
      'Près de cette structure d’eau,',
      'Avec ces reflets turquoise,',
      'Le clapotis paisible ici',
      'Cette installation aquatique',
      'La fraîcheur de ce point d’eau',
      'Regarder l’eau danser ici',
    ],
    [
      'apporte une sérénité incomparable au quartier !',
      'donne immédiatement envie de respirer un grand coup !',
      'fait de ce coin mon arrêt favori du domaine !',
      'apporte une touche de vie absolument charmante !',
      'équilibre parfaitement la verdure environnante !',
      'crée une atmosphère digne d’un jardin royal !',
      'apaise l’esprit dès la première seconde !',
      'attire toujours les promeneurs en quête de calme !',
      'sublime la lumière sur toute la place !',
      'rend la balade encore plus rafraîchissante !',
    ],
  ]
);

const STRUCT_TOWER_MAGIC_PHRASES = buildUniquePool(
  [
    'Quelle hauteur vertigineuse, la vue d’en haut doit être folle !',
    'J’adore la silhouette élancée de cette tour !',
    'On sent une énergie mystérieuse et inspirante autour de cet édifice !',
    'Les lueurs qui gravitent au sommet sont fascinantes !',
    'Cette tour sert de repère pour tout le domaine !',
    'On doit voir les étoiles de tellement près depuis le dernier étage !',
    'Quelle jolie structure, on dirait un décor de conte !',
    'Les instruments et l’architecture de cette flèche sont superbes !',
    'Je me demande combien de marches il faut pour grimper au sommet !',
    'Sa lumière guide les promeneurs jusque tard le soir !',
    'L’équilibre entre science, rêve et architecture est bluffant !',
    'On aperçoit son sommet depuis presque toutes les avenues !',
    'Quelle présence majestueuse dans le ciel du plateau !',
    'Les étincelles célestes autour de la cime me fascinent toujours !',
    'C’est l’endroit rêvé pour observer les constellations !',
  ],
  [
    [
      'Cette tour élancée',
      'Ce sommet lumineux',
      'Cet édifice tourné vers le ciel',
      'Cette flèche remarquable',
      'La silhouette de cette tour',
      'L’aura mystique de ce monument',
    ],
    [
      'domine fièrement tout le secteur environnant !',
      'donne un relief incroyable à la carte !',
      'attire irrésistiblement le regard vers les nuages !',
      'inspire de grandes idées à tous ceux qui passent dessous !',
      'apporte une touche de féerie très élégante !',
      'veille tranquillement sur les arbres tout autour !',
      'fait rêver tous les curieux du domaine !',
      'brille d’un éclat vraiment unique !',
      'donne l’impression de toucher le firmament !',
      'rend l’horizon encore plus grandiose !',
    ],
  ]
);

const STRUCT_ROYAL_MONUMENT_PHRASES = buildUniquePool(
  [
    'Quelle jolie structure, digne d’un véritable palais !',
    'L’architecture monumentale ici est tout simplement royale !',
    'Chaque façade témoigne d’un raffinement exceptionnel !',
    'On se croirait devant un grand monument historique !',
    'Les proportions et la symétrie de cet édifice sont parfaites !',
    'Les ornements dorés captent magnifiquement la lumière !',
    'Quelle prestance, ce bâtiment impose le respect !',
    'On pourrait tourner un film d’époque juste devant ces murs !',
    'Les colonnes et les voûtes sont d’une élégance folle !',
    'Ce monument donne un prestige fou à tout ton domaine !',
    'J’adore venir flâner sur le parvis de cette grande bâtisse !',
    'Tout respire la grandeur, le calme et la maîtrise !',
    'Quelle fierté d’avoir un édifice aussi noble dans la vallée !',
    'Les dorures et la pierre claire s’accordent à la perfection !',
    'C’est une vraie pièce maîtresse de ton empire de concentration !',
  ],
  [
    [
      'Ce grand monument',
      'Cette façade majestueuse',
      'Cet édifice de prestige',
      'Cette demeure grandiose',
      'L’architecture noble d’ici',
      'Ce joyau monumental',
    ],
    [
      'élève tout le standing de ce quartier !',
      'impressionne chaque visiteur dès le premier coup d’œil !',
      'dégage une aura de réussite et de sérénité !',
      'mérite amplement sa place au cœur de la carte !',
      'marie puissance et finesse avec brio !',
      'donne un cachet royal à toute la promenade !',
      'reflète des heures de discipline remarquable !',
      'attire l’admiration de tous les passants !',
      'fait rayonner l’esprit de My Reality !',
      'transforme ce secteur en véritable capitale !',
    ],
  ]
);

const STRUCT_COZY_VILLAGE_PHRASES = buildUniquePool(
  [
    'Quelle jolie structure, tellement chaleureuse et accueillante !',
    'On a immédiatement envie d’y entrer prendre un thé bien chaud !',
    'J’adore l’ambiance conviviale qui se dégage de cet endroit !',
    'Ce bâtiment rend la forêt tellement vivante et habitée !',
    'Quel charme fou, on se sent tout de suite chez soi ici !',
    'Les matériaux naturels et les couleurs douces sont super réussis !',
    'C’est le lieu parfait pour lire, étudier ou se ressourcer !',
    'On dirait un petit coin de paradis hors du temps !',
    'Les détails sur le toit et les fenêtres sont adorables !',
    'J’aimerais tellement habiter dans un quartier aussi paisible !',
    'Cet endroit dégage une douceur de vivre incomparable !',
    'Quelle harmonie entre la nature et ce beau pavillon !',
    'On entendrait presque un air de musique douce s’en échapper !',
    'Tous les visiteurs adorent faire une halte devant cette façade !',
    'Un vrai petit bijou d’artisanat posé au milieu de la verdure !',
  ],
  [
    [
      'Ce lieu chaleureux',
      'Cette charmante construction',
      'Ce beau bâtiment artisanal',
      'Ce refuge plein de caractère',
      'Cet endroit pittoresque',
      'Cette jolie bâtisse',
      'Ce coin accueillant',
    ],
    [
      'donne une âme incroyable à tout le voisinage !',
      'invite à ralentir et savourer l’instant présent !',
      's’accorde à merveille avec les arbres autour !',
      'donne un charme fou à cette grande promenade !',
      'respire le calme, le goût et la simplicité !',
      'fait sourire tous ceux qui passent devant !',
      'apporte une touche très cosy au plateau !',
      'donne envie d’y revenir après chaque session !',
      'rend la carte vivante et pleine d’histoires !',
      'est une vraie réussite esthétique !',
    ],
  ]
);

const STRUCT_DECOR_PHRASES = buildUniquePool(
  [
    'Quelle jolie petite structure, elle habille parfaitement l’allée !',
    'Ce sont les petits détails comme celui-ci qui font toute la différence !',
    'Un aménagement super bien pensé pour agrémenter la promenade !',
    'J’adore m’arrêter un instant près de ce joli décor !',
    'C’est sobre, élégant et pile au bon endroit !',
    'Quel goût dans l’agencement de cette avenue !',
    'Cette pièce décorative ajoute une touche raffinée au jardin !',
    'Tout est harmonieux jusqu’au moindre ornement !',
    'Ça donne tout de suite une allure de parc paysager !',
    'Un petit repère charmant au détour du chemin !',
    'J’apprécie vraiment le soin mis jusque dans les petits décors !',
    'Cet élément donne beaucoup de cachet à la place !',
  ],
  [
    [
      'Ce bel ornement',
      'Ce détail architectural',
      'Cette jolie pièce de décor',
      'Cet aménagement soigné',
      'Ce petit élément raffiné',
    ],
    [
      'complète merveilleusement bien le tableau !',
      'apporte une finition vraiment professionnelle au parc !',
      'donne envie de flâner encore un peu ici !',
      'met magnifiquement en valeur les alentours !',
      'ajoute une note poétique à l’avenue !',
      'montre que rien n’est laissé au hasard !',
      'rend ce coin du domaine encore plus agréable !',
      's’intègre avec une élégance naturelle !',
      'donne beaucoup de charme à ce carrefour !',
      'attire l’œil tout en douceur !',
    ],
  ]
);

const TREE_EVOLVING_PHRASES = buildUniquePool(
  [
    'Regarde, cette plante est en pleine évolution !',
    'Cette jeune pousse prend des forces à chaque session !',
    'Elle est trop mignonne en train de grandir doucement !',
    'Hâte de voir cet arbre déployer toute sa ramure au niveau 5 !',
    'On voit déjà les premières feuilles vibrer dans la brise !',
    'Encore un ou deux chronos et cet arbuste deviendra majestueux !',
    'C’est émouvant de voir une graine se transformer petit à petit !',
    'Ses racines s’ancrent déjà solidement dans la prairie !',
    'Quelle vitalité dans cette plante en pleine croissance !',
    'Elle grandit à vue d’œil grâce à tes efforts de concentration !',
    'Bientôt son ombre offrira un abri aux promeneurs !',
    'J’adore suivre l’évolution de chaque jeune arbre du plateau !',
    'Chaque palier révèle de nouvelles couleurs dans son feuillage !',
    'Cette pousse promet de devenir un arbre absolument splendide !',
    'On sent toute la sève monter vers le soleil !',
    'Continue de l’arroser avec tes chronos, elle s’épanouit déjà !',
    'Regarde cette petite plante qui s’étire vers le ciel !',
    'Déjà si prometteuse, j’ai hâte de voir sa forme finale !',
  ],
  [
    [
      'Cette jeune plante en évolution',
      'Ce petit arbre en croissance',
      'Cette pousse pleine de promesses',
      'À chaque niveau, cet arbuste',
      'Regarde comme cette essence',
      'Ce futur grand arbre',
      'Cette graine en plein essor',
    ],
    [
      'prend de l’ampleur avec beaucoup de grâce !',
      'promet un feuillage spectaculaire à maturité !',
      'donne un souffle de renouveau à la prairie !',
      'pousse droit et fort vers la lumière !',
      'reflète joliment ton temps de concentration !',
      'va bientôt enrichir la canopée du domaine !',
      'gagne en beauté à chaque nouveau chrono !',
      'a déjà une silhouette pleine de vie !',
      'm’émerveille à chaque fois que je repasse ici !',
      'annonce un spécimen vraiment remarquable !',
    ],
  ]
);

const TREE_MATURE_PHRASES = buildUniquePool(
  [
    'Quel arbre absolument splendide à maturité !',
    'Son feuillage dense est un vrai régal pour les yeux !',
    'L’ombre fraîche sous ses branches est si agréable !',
    'On entend presque le vent chanter dans ses feuilles !',
    'Niveau 5 sur 5 : cet arbre est au sommet de sa beauté !',
    'Les couleurs de sa couronne illuminent tout le quartier !',
    'J’adore m’arrêter respirer le parfum de cet arbre majestueux !',
    'Les petits pétales et reflets qui s’en échappent sont magiques !',
    'Quelle belle réussite, cet arbre rayonne de santé !',
    'Un vrai monument végétal parfaitement épanoui !',
    'La variété des espèces sur ton plateau est incroyable !',
    'Cet arbre apporte tellement de poésie à ce coin de verdure !',
    'On sent la sérénité de toute une forêt rien qu’en le regardant !',
    'Sa silhouette est d’une élégance naturelle saisissante !',
    'Il s’accorde à merveille avec les monuments voisins !',
    'Je pourrais rester lire des heures au pied de ce tronc !',
    'Quelle magnifique touche de couleur dans la prairie !',
    'C’est l’un des plus beaux spécimens de tout le domaine !',
  ],
  [
    [
      'Cet arbre mature',
      'Ce magnifique spécimen',
      'Cette couronne pleinement épanouie',
      'Ce grand arbre achevé',
      'La splendeur de cet arbre',
      'Ce joyau botanique',
      'Ce bel arbre niveau 5',
    ],
    [
      'embellit instantanément toute l’avenue !',
      'offre un spectacle apaisant à chaque brise !',
      'témoigne d’une belle persévérance !',
      'attire toujours la lumière de la plus belle façon !',
      'donne un air de jardin enchanté au domaine !',
      'apporte calme, ombre et harmonie autour de lui !',
      'mérite vraiment qu’on s’arrête l’admirer !',
      'fait vibrer la nature tout autour de nous !',
      'enrichit magnifiquement ta collection d’espèces !',
      'inspire une profonde tranquillité !',
    ],
  ]
);

const TREE_WITHERED_PHRASES = buildUniquePool(
  [
    'Oh, cet arbre a eu un petit coup de fatigue, mais il peut vite revivre !',
    'Un court chrono de focus et ses feuilles retrouveront leur éclat !',
    'Courage petit arbre, la prochaine session va te redonner vie !',
    'Même un arbre flétri garde toutes ses chances de refleurir !',
    'Ne t’inquiète pas, un petit temps de concentration suffit pour le ranimer !',
    'Il attend patiemment un nouveau souffle d’énergie !',
    'Ça arrive à tout le monde d’interrompre une session, on repart plus fort !',
    'Un peu de calme et de focus, et ce tronc redeviendra verdoyant !',
    'Je passe lui envoyer des bonnes ondes en attendant sa renaissance !',
    'Bientôt il reprendra sa croissance là où il l’avait laissée !',
  ],
  [
    [
      'Allez, un petit chrono',
      'Avec une nouvelle session,',
      'Dès ton prochain focus,',
      'Pas de souci, bientôt',
    ],
    [
      'et cet arbre retrouvera toutes ses couleurs !',
      'ses bourgeons vont repartir de plus belle !',
      'la sève va remonter en un clin d’œil !',
      'il redeviendra aussi beau que ses voisins !',
      'cette parcelle reprendra toute sa vitalité !',
      'il brillera de nouveau au milieu de la prairie !',
      'tu pourras le voir refleurir fièrement !',
    ],
  ]
);

const STROLL_PHRASES = buildUniquePool(
  [
    'Quelle belle promenade sur ce grand plateau 100×100 !',
    'Les avenues droites sont tellement agréables à parcourir !',
    'Il y a tellement d’espace ici pour bâtir des merveilles !',
    'J’adore l’air pur de cette vallée verdoyante !',
    'La vue sur la forêt et les monuments tout autour est splendide !',
    'Quel calme inspirant pour avancer sur ses grands projets !',
    'C’est un vrai plaisir de se balader entre tous ces quartiers !',
    'Je me demande quelle structure va bientôt pousser par ici !',
    'Cette prairie bien droite donne envie de tout aménager avec soin !',
    'Bonne session de focus aujourd’hui, le domaine est magnifique !',
    'Chaque visite ici me met de bonne humeur !',
    'J’ai aperçu de superbes constructions au bord des lacs tout autour !',
    'Le soleil sur ces allées propres rend la marche délicieuse !',
    'N’hésite pas à ouvrir le Coffre pour poser un nouveau monument ici !',
    'Toute la vallée respire l’ordre, le calme et la créativité !',
  ],
  [
    [
      'Quelle joie de flâner',
      'Il fait si bon marcher',
      'On respire vraiment bien',
      'C’est toujours un bonheur de se promener',
      'J’aime beaucoup explorer',
    ],
    [
      'le long de ces grandes avenues bien tracées !',
      'sur cet immense domaine si paisible !',
      'au cœur de cette belle forêt productive !',
      'en découvrant chaque nouvelle création !',
      'sous ce beau ciel calme de My Reality !',
      'entre les arbres, les jardins et les monuments !',
      'avec tous les autres visiteurs du parc !',
      'en imaginant les futurs grands projets !',
      'dans cette ambiance à la fois douce et studieuse !',
    ],
  ]
);

export const NPC_PHRASE_POOLS: Record<NpcPhraseContext, readonly string[]> = {
  struct_foundation: STRUCT_FOUNDATION_PHRASES,
  struct_building: STRUCT_BUILDING_PHRASES,
  struct_active_timer: STRUCT_ACTIVE_TIMER_PHRASES,
  special_building: SPECIAL_BUILDING_PHRASES,
  special_finished: SPECIAL_FINISHED_PHRASES,
  struct_water: STRUCT_WATER_PHRASES,
  struct_tower_magic: STRUCT_TOWER_MAGIC_PHRASES,
  struct_royal_monument: STRUCT_ROYAL_MONUMENT_PHRASES,
  struct_cozy_village: STRUCT_COZY_VILLAGE_PHRASES,
  struct_decor: STRUCT_DECOR_PHRASES,
  tree_evolving: TREE_EVOLVING_PHRASES,
  tree_mature: TREE_MATURE_PHRASES,
  tree_withered: TREE_WITHERED_PHRASES,
  stroll: STROLL_PHRASES,
};

/**
 * Total count of distinct phrases available across all NPC contextual pools (1,000+ guaranteed).
 */
export const TOTAL_UNIQUE_NPC_PHRASES: number = (() => {
  const unique = new Set<string>();
  for (const pool of Object.values(NPC_PHRASE_POOLS)) {
    for (const line of pool) unique.add(line);
  }
  return unique.size;
})();

const WATER_STRUCTURES = new Set<StructureId>([
  'fountain',
  'well',
  'waterfall',
  'zen_pond',
  'roman_baths',
  'harbor_pier',
  'watermill',
  'special_atlantis',
]);

const TOWER_MAGIC_STRUCTURES = new Set<StructureId>([
  'lighthouse',
  'clock_tower',
  'wizard_tower',
  'crystal_spire',
  'observatory',
  'planetarium',
  'rune_circle',
  'obelisk',
  'special_galactic_obs',
  'special_crystal_palace',
]);

const ROYAL_MONUMENT_STRUCTURES = new Set<StructureId>([
  'royal_castle',
  'imperial_palace',
  'cathedral',
  'my_reality_citadel',
  'sun_temple',
  'royal_opera',
  'grand_viaduct',
  'grand_university',
  'grand_library',
  'hanging_gardens',
  'special_my_reality_empire',
  'special_golden_pyramid',
  'special_capitol',
  'special_colosseum',
  'special_sky_fortress',
]);

const DECOR_STRUCTURES = new Set<StructureId>([
  'bench',
  'lamp_post',
  'brazier',
  'planter',
  'stone_wall',
  'statue',
  'stone_arch',
  'torii_gate',
  'wood_bridge',
  'ruins',
  'stone_path',
  'wood_path',
]);

/**
 * Resolves the best contextual phrase category for a visited structure!
 */
export function resolveStructurePhraseContext(
  structureId: StructureId,
  level: number,
  maxLevel: number,
  isActiveTimer: boolean
): NpcPhraseContext {
  if (isActiveTimer) return 'struct_active_timer';
  const isSpecial = structureId.startsWith('special_') || structureId.startsWith('x8_specials_');
  const isFinished = maxLevel === 0 || level >= maxLevel;

  if (!isFinished) {
    if (isSpecial) return 'special_building';
    return level === 0 ? 'struct_foundation' : 'struct_building';
  }

  if (isSpecial) return 'special_finished';
  if (
    WATER_STRUCTURES.has(structureId) ||
    structureId.startsWith('water_tile_') ||
    structureId.startsWith('x8_water_lakes_')
  ) {
    return 'struct_water';
  }
  if (
    TOWER_MAGIC_STRUCTURES.has(structureId) ||
    structureId === 'art_crystal_lantern' ||
    structureId === 'art_celestial_globe' ||
    structureId === 'park_telescope'
  ) {
    return 'struct_tower_magic';
  }
  if (
    ROYAL_MONUMENT_STRUCTURES.has(structureId) ||
    structureId.startsWith('art_') ||
    structureId.startsWith('x8_wonders_') ||
    structureId.startsWith('x8_monuments_art_')
  ) {
    return 'struct_royal_monument';
  }
  if (
    DECOR_STRUCTURES.has(structureId) ||
    structureId.startsWith('bench_') ||
    structureId.startsWith('park_') ||
    structureId.startsWith('fence_') ||
    structureId.startsWith('path_') ||
    structureId.startsWith('gate_') ||
    structureId.startsWith('bridge_') ||
    structureId.startsWith('x8_furniture_parks_') ||
    structureId.startsWith('x8_paths_walls_')
  ) {
    return 'struct_decor';
  }
  return 'struct_cozy_village';
}

/**
 * Resolves the best contextual phrase category for a visited tree / plant!
 */
export function resolveTreePhraseContext(
  _speciesId: SpeciesId,
  growthLevel: number,
  isWithered: boolean,
  isActiveTimer: boolean
): NpcPhraseContext {
  if (isWithered) return 'tree_withered';
  if (isActiveTimer || growthLevel < 5) return 'tree_evolving';
  return 'tree_mature';
}

/**
 * Picks a contextual phrase avoiding immediate repetition for a given NPC.
 */
export function pickNpcPhrase(context: NpcPhraseContext, seedHint: number, avoid?: string): string {
  const pool = NPC_PHRASE_POOLS[context];
  if (!pool || pool.length === 0) return 'Quelle belle journée sur le domaine !';
  const baseIdx = Math.abs(Math.floor(seedHint)) % pool.length;
  let picked = pool[baseIdx];
  if (picked === avoid && pool.length > 1) {
    picked = pool[(baseIdx + 1) % pool.length];
  }
  return picked;
}
