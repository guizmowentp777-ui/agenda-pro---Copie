import type { StructureDefinition } from '../types/forest';

export type Extra100StructureId =
  // === 18 WATER, LAKES & CANALS ===
  | 'water_tile_clear'
  | 'water_tile_deep'
  | 'water_tile_lilies'
  | 'water_tile_koi'
  | 'water_tile_reeds'
  | 'water_tile_rocks'
  | 'water_tile_swans'
  | 'water_tile_dock'
  | 'water_tile_rowboat'
  | 'water_tile_fountain_jet'
  | 'water_tile_stepping'
  | 'water_tile_canal_stone'
  | 'water_tile_cascade_mini'
  | 'water_tile_island_palm'
  | 'water_tile_hot_spring'
  | 'water_tile_sand_beach'
  | 'water_tile_duck_pond'
  | 'water_tile_water_gazebo'
  // === 24 GARDENS, KITCHEN-GARDENS (POTAGERS) & FARMS ===
  | 'veg_carrots'
  | 'veg_tomatoes'
  | 'veg_pumpkins'
  | 'veg_strawberries'
  | 'veg_sunflowers'
  | 'veg_lavender'
  | 'veg_wheat'
  | 'veg_herbs'
  | 'veg_tulips'
  | 'veg_roses'
  | 'farm_beehives'
  | 'farm_scarecrow'
  | 'farm_chicken_coop'
  | 'farm_barn'
  | 'farm_silo'
  | 'farm_greenhouse_mini'
  | 'farm_compost_shed'
  | 'farm_wheelbarrow'
  | 'farm_pergola_wisteria'
  | 'farm_berry_bushes'
  | 'farm_mushroom_log'
  | 'farm_orchard_trellis'
  | 'farm_zen_sand'
  | 'farm_flower_arch'
  // === 20 VILLAGE SHOPS, COTTAGES & CRAFTS ===
  | 'shop_bakery'
  | 'shop_cafe'
  | 'shop_bookshop'
  | 'shop_florist'
  | 'shop_atelier'
  | 'shop_blacksmith'
  | 'shop_tavern'
  | 'shop_pottery'
  | 'shop_music_luthier'
  | 'shop_tea_house_mini'
  | 'home_cottage'
  | 'home_stone_house'
  | 'home_timber_house'
  | 'home_fisherman'
  | 'home_yurt'
  | 'home_glamping'
  | 'home_caravan'
  | 'home_tree_stump'
  | 'home_dovecote'
  | 'home_wood_cabin'
  // === 18 PARK BENCHES, FURNITURE & LEISURE ===
  | 'bench_marble'
  | 'bench_flower'
  | 'bench_picnic'
  | 'park_swing'
  | 'park_hammock'
  | 'park_campfire'
  | 'park_chess'
  | 'park_stage'
  | 'park_balloon'
  | 'park_carousel'
  | 'park_telescope'
  | 'park_easel'
  | 'park_mailbox'
  | 'park_signpost'
  | 'park_birdbath'
  | 'park_sundial_gold'
  | 'park_string_lights'
  | 'park_newsstand'
  // === 14 PATHS, FENCES, HEDGES & BRIDGES ===
  | 'path_marble'
  | 'path_brick'
  | 'path_cobble'
  | 'path_sand'
  | 'path_mosaic'
  | 'path_gravel_zen'
  | 'fence_wood'
  | 'fence_iron'
  | 'fence_hedge'
  | 'fence_hedge_flowers'
  | 'fence_bamboo'
  | 'fence_pillar_gold'
  | 'gate_iron_arch'
  | 'bridge_marble'
  // === 6 ART & MYSTIC MONUMENTS ===
  | 'art_lion_statue'
  | 'art_golden_stag'
  | 'art_triumph_arch'
  | 'art_temple_bell'
  | 'art_crystal_lantern'
  | 'art_celestial_globe';

/**
 * 100 brand-new distinct structures (modular lake tiles, potagers, farms, village shops,
 * benches, leisure parks, fences, paths & art monuments).
 * Every buildable item uses 5 levels with even minutesPerLevel for clean 6-choice timers!
 */
export const EXTRA_100_STRUCTURES: StructureDefinition[] = [
  // =========================================================================
  // 1. EAU, LACS & CANAUX MODULABLES (18)
  // =========================================================================
  {
    id: 'water_tile_clear',
    index: 63,
    name: 'Carré d’Eau Cristalline',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Tuile d’eau turquoise pour dessiner vos lacs',
    description: 'Carré d’eau limpide raccordable bord à bord pour créer des lacs, étangs ou rivières sur mesure.',
    accentColor: '#4FC3F7',
  },
  {
    id: 'water_tile_deep',
    index: 64,
    name: 'Carré d’Eau Profonde',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Cœur bleu saphir pour grands lacs',
    description: 'Eau profonde aux nuances océaniques pour donner du relief au centre de vos lacs.',
    accentColor: '#0288D1',
  },
  {
    id: 'water_tile_sand_beach',
    index: 65,
    name: 'Plage de Sable Doré',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Rivage doux pour border vos lacs',
    description: 'Carré de sable chaud parsemé de coquillages pour aménager de jolies berges.',
    accentColor: '#FFE082',
  },
  {
    id: 'water_tile_lilies',
    index: 66,
    name: 'Eau aux Nénuphars & Lotus',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Nénuphars émeraude et lotus roses',
    description: 'Carré d’eau paisible couvert de nénuphars et de fleurs de lotus roses épanouies.',
    accentColor: '#F48FB1',
  },
  {
    id: 'water_tile_koi',
    index: 67,
    name: 'Eau aux Carpes Koï',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Carpes koï orangées en nage paisible',
    description: 'Bassin clair où évoluent de lumineuses carpes koï japonaises rouge et or.',
    accentColor: '#FF7043',
  },
  {
    id: 'water_tile_reeds',
    index: 68,
    name: 'Bord de Lac & Roseaux',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Roseaux sauvages et quenouilles',
    description: 'Carré d’eau naturelle agrémenté de roseaux élancés et de plantes aquatiques.',
    accentColor: '#8BC34A',
  },
  {
    id: 'water_tile_rocks',
    index: 69,
    name: 'Eau & Rochers de Rivière',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Galets moussus et remous clairs',
    description: 'Rochers arrondis recouverts de mousse au milieu d’un courant cristallin.',
    accentColor: '#90A4AE',
  },
  {
    id: 'water_tile_dock',
    index: 70,
    name: 'Ponton de Lac en Bois',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Jetée en planches avec bitte d’amarrage',
    description: 'Petit ponton en chêne posé sur l’eau avec lanterne de berge pour prolonger vos quais.',
    accentColor: '#C49A71',
  },
  {
    id: 'water_tile_fountain_jet',
    index: 71,
    name: 'Jet d’Eau sur Lac',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Gerbe d’eau lumineuse et écume',
    description: 'Fontaine immergée projetant un panache d’eau étincelant au cœur de votre lac.',
    accentColor: '#81D4FA',
  },
  {
    id: 'water_tile_stepping',
    index: 72,
    name: 'Pas Japonais sur l’Eau',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Pierres plates traversant le bassin',
    description: 'Suite de dalles naturelles affleurant la surface de l’eau pour franchir un étang à pied.',
    accentColor: '#CFD8DC',
  },
  {
    id: 'water_tile_canal_stone',
    index: 73,
    name: 'Canal Pavé en Pierre',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Canal vénitien bordé de quais',
    description: 'Tronçon de canal élégant encadré de deux murets en pierre claire.',
    accentColor: '#4DD0E1',
  },
  {
    id: 'water_tile_cascade_mini',
    index: 74,
    name: 'Source Bouillonnante',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Source rocheuse alimentant un ruisseau',
    description: 'Petite résurgence claire jaillissant entre des pierres moussues.',
    accentColor: '#29B6F6',
  },
  {
    id: 'water_tile_rowboat',
    index: 75,
    name: 'Barque sur Eau Calme',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Canot en bois et rames sur l’eau',
    description: 'Jolie barque artisanale amarrée sur un plan d’eau paisible avec sa lanterne.',
    accentColor: '#BC8A5F',
  },
  {
    id: 'water_tile_swans',
    index: 76,
    name: 'Bassin aux Cygnes Blancs',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Couple de cygnes royaux et lotus',
    description: 'Plan d’eau romantique animé par deux cygnes blancs glissant entre les nénuphars.',
    accentColor: '#E1F5FE',
  },
  {
    id: 'water_tile_duck_pond',
    index: 77,
    name: 'Mare aux Canards',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Étang champêtre, roseaux et canetons',
    description: 'Mare bucolique bordée d’herbes hautes où barbotent de petits canards.',
    accentColor: '#4FC3F7',
  },
  {
    id: 'water_tile_island_palm',
    index: 78,
    name: 'Îlot Tropical sur Lac',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Banc de sable, lagon clair et mini-palmier',
    description: 'Charmant petit îlot de sable doré entouré d’eau turquoise avec son palmier penché.',
    accentColor: '#26C6DA',
  },
  {
    id: 'water_tile_hot_spring',
    index: 79,
    name: 'Source Chaude Onsen',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Bain thermal naturel fumant & bambou',
    description: 'Source thermale japonaise bordée de pierres volcaniques, fontaine en bambou et brume douce.',
    accentColor: '#80DEEA',
  },
  {
    id: 'water_tile_water_gazebo',
    index: 80,
    name: 'Pavillon sur Pilotis',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Kiosque en bois flottant sur l’eau',
    description: 'Élégant pavillon d’observation posé sur pilotis au-dessus d’un carré d’eau claire.',
    accentColor: '#D7B670',
  },

  // =========================================================================
  // 2. POTAGERS, FERMES & JARDINS (24)
  // =========================================================================
  {
    id: 'veg_carrots',
    index: 81,
    name: 'Potager de Carottes',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Sillons de terre riche & fanes fraîches',
    description: 'Carré potager en bois regorgeant de carottes croquantes prêtes à être récoltées.',
    accentColor: '#FF7043',
  },
  {
    id: 'veg_tomatoes',
    index: 82,
    name: 'Potager de Tomates',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Tuteurs en bois & tomates rubis',
    description: 'Bacs potagers garnis de plants de tomates rouges mûries au soleil sur leurs tuteurs.',
    accentColor: '#EF5350',
  },
  {
    id: 'veg_strawberries',
    index: 83,
    name: 'Carré de Fraisiers',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Feuillage dense & fraises sucrées',
    description: 'Planche de fraisiers gourmands constellés de fruits rouges et de petites fleurs blanches.',
    accentColor: '#EC407A',
  },
  {
    id: 'veg_herbs',
    index: 84,
    name: 'Jardin d’Herbes Aromatiques',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Basilic, romarin, menthe & thym en bacs',
    description: 'Carré divisé en quatre parcelles parfumées d’herbes aromatiques fraîches.',
    accentColor: '#66BB6A',
  },
  {
    id: 'veg_tulips',
    index: 85,
    name: 'Parterre de Tulipes Royales',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Rangées de tulipes orange, or et rose',
    description: 'Massif hollandais éclatant composé de tulipes multicolores alignées au cordeau.',
    accentColor: '#FFA726',
  },
  {
    id: 'veg_pumpkins',
    index: 86,
    name: 'Carré de Citrouilles Dorées',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Potirons dodus & feuilles rampantes',
    description: 'Parcelle d’automne généreuse où mûrissent de belles citrouilles orange vif.',
    accentColor: '#FB8C00',
  },
  {
    id: 'veg_lavender',
    index: 87,
    name: 'Rangées de Lavande',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Sillons violets parfumés de Provence',
    description: 'Trois belles rangées de lavande violette attirant papillons et abeilles.',
    accentColor: '#9575CD',
  },
  {
    id: 'veg_roses',
    index: 88,
    name: 'Roseraie en Arceau',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Roses rouges, blanches et trellis doré',
    description: 'Massif de rosiers soigneusement taillés entourant un arceau fleuri.',
    accentColor: '#F06292',
  },
  {
    id: 'veg_sunflowers',
    index: 89,
    name: 'Champ de Tournesols',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Tournesols géants tournés vers le soleil',
    description: 'Parcelle lumineuse couverte de hauts tournesols jaune d’or rayonnants.',
    accentColor: '#FDD835',
  },
  {
    id: 'veg_wheat',
    index: 90,
    name: 'Champ de Blé Doré',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Épis dorés ondulants et clôture rustique',
    description: 'Carré de blé mûr prêt pour la moisson, encadré de petits piquets champêtres.',
    accentColor: '#FBC02D',
  },
  {
    id: 'farm_beehives',
    index: 91,
    name: 'Rucher & Fleurs de Miel',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Ruches en bois pastel et fleurs dorées',
    description: 'Deux adorables ruches artisanales posées au milieu d’un massif mellifère.',
    accentColor: '#FFD54F',
  },
  {
    id: 'farm_scarecrow',
    index: 92,
    name: 'Épouvantail Champêtre',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Gardien souriant au chapeau de paille',
    description: 'Épouvantail traditionnel veillant sur vos potagers avec son chapeau de paille et sa citrouille.',
    accentColor: '#D4A359',
  },
  {
    id: 'farm_compost_shed',
    index: 93,
    name: 'Abri de Jardinage & Outils',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Cabanon bois, arrosoir et pots en terre',
    description: 'Petit cabanon de jardinier très soigné avec étagère de semis et arrosoir en cuivre.',
    accentColor: '#8D6E63',
  },
  {
    id: 'farm_wheelbarrow',
    index: 94,
    name: 'Brouette Fleurie',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Brouette rustique débordante de fleurs',
    description: 'Ancienne brouette en bois reconvertie en jardinière fleurie pleine de charme.',
    accentColor: '#F48FB1',
  },
  {
    id: 'farm_berry_bushes',
    index: 95,
    name: 'Haie de Framboisiers',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Buissons gourmands de baies rouges',
    description: 'Massif de framboisiers et groseilliers chargé de fruits d’été.',
    accentColor: '#E91E63',
  },
  {
    id: 'farm_mushroom_log',
    index: 96,
    name: 'Sous-Bois aux Champignons',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Tronc moussu & champignons féeriques',
    description: 'Rondin forestier tapissé de mousse et de charmants champignons colorés.',
    accentColor: '#EF5350',
  },
  {
    id: 'farm_chicken_coop',
    index: 97,
    name: 'Poulailler en Bois',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Abri surélevé, enclos et petites poules',
    description: 'Coquet poulailler en cèdre avec petit parc grillagé et poules blanches.',
    accentColor: '#FFCA28',
  },
  {
    id: 'farm_greenhouse_mini',
    index: 98,
    name: 'Petite Serre Potagère',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Serre vitrée compacte pour semis rares',
    description: 'Jolie serre vitrée à armature blanche abritant vos plants et fleurs toute l’année.',
    accentColor: '#80DEEA',
  },
  {
    id: 'farm_orchard_trellis',
    index: 99,
    name: 'Espalier de Pommiers',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Arbres fruitiers palissés & pommes rouges',
    description: 'Treillis de verger royal garni de pommiers taillés et de paniers de récolte.',
    accentColor: '#8BC34A',
  },
  {
    id: 'farm_flower_arch',
    index: 100,
    name: 'Arche Fleurie de Roses',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Portique romantique couvert de rosiers',
    description: 'Arche en fer forgé entièrement tapissée de roses pastel et de lierre grimpant.',
    accentColor: '#F8BBD0',
  },
  {
    id: 'farm_pergola_wisteria',
    index: 101,
    name: 'Pergola aux Glycines',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Tonnelle en bois & grappes violettes',
    description: 'Ombrage poétique composé d’une pergola en cèdre drapée de glycines mauves.',
    accentColor: '#B39DDB',
  },
  {
    id: 'farm_zen_sand',
    index: 102,
    name: 'Jardin de Sable Zen Ratissé',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Sable blanc strié & pierres d’équilibre',
    description: 'Jardin sec japonais Karesansui aux vagues de sable ratissé et rochers moussus.',
    accentColor: '#ECEFF1',
  },
  {
    id: 'farm_silo',
    index: 103,
    name: 'Silo à Grains Champêtre',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Tour cylindrique en bois & dôme métallique',
    description: 'Haut silo de ferme traditionnel avec échelle latérale et coupole argentée.',
    accentColor: '#CFD8DC',
  },
  {
    id: 'farm_barn',
    index: 104,
    name: 'Grange Rouge Traditionnelle',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Jardins',
    width: 3,
    height: 3,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Grande grange vermillon, foin & girouette',
    description: 'Majestueuse grange champêtre aux portes blanches croisées et toit mansardé.',
    accentColor: '#E53935',
  },

  // =========================================================================
  // 3. MAISONS, VILLAGES & MÉTIERS (20)
  // =========================================================================
  {
    id: 'shop_bakery',
    index: 105,
    name: 'Boulangerie Artisanale',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Auvent rayé doré & fournil chaleureux',
    description: 'Charmante boulangerie de quartier à la vitrine éclairée et cheminée fumante.',
    accentColor: '#FFB74D',
  },
  {
    id: 'shop_cafe',
    index: 106,
    name: 'Café-Terrasse Parisien',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Store bordeaux, petites tables et parasols',
    description: 'Bistrot élégant avec sa terrasse ensoleillée, ses tables rondes et son auvent rouge.',
    accentColor: '#C62828',
  },
  {
    id: 'shop_bookshop',
    index: 107,
    name: 'Librairie Ancienne',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Façade vert anglais & étals de livres',
    description: 'Petite librairie chaleureuse aux boiseries vert forêt et vitrines dorées.',
    accentColor: '#2E7D32',
  },
  {
    id: 'shop_florist',
    index: 108,
    name: 'Boutique du Fleuriste',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Étal multicolore de bouquets frais',
    description: 'Échoppe lumineuse bordée de seaux de fleurs pastel, roses et tournesols.',
    accentColor: '#F48FB1',
  },
  {
    id: 'shop_atelier',
    index: 109,
    name: 'Atelier de Peintre',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Verrière d’artiste & toiles colorées',
    description: 'Atelier baigné de lumière naturelle avec grande verrière de toit et chevalet en façade.',
    accentColor: '#42A5F5',
  },
  {
    id: 'shop_blacksmith',
    index: 110,
    name: 'Forge & Enclume',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Foyer rougeoyant, soufflet et enclume',
    description: 'Atelier de forgeron en pierre sombre avec foyer incandescent et auvent de travail.',
    accentColor: '#FF7043',
  },
  {
    id: 'shop_pottery',
    index: 111,
    name: 'Atelier de Poterie',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Amphores en terre cuite & four céramique',
    description: 'Échoppe méditerranéenne ornée de vases en terre cuite et d’un petit four rond.',
    accentColor: '#D47348',
  },
  {
    id: 'shop_music_luthier',
    index: 112,
    name: 'Maison du Luthier',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Boiseries nobles & enseigne lyre d’or',
    description: 'Atelier d’instruments à cordes à la façade boisée raffinée et enseigne dorée.',
    accentColor: '#C5A059',
  },
  {
    id: 'shop_tea_house_mini',
    index: 113,
    name: 'Salon de Thé Cosy',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Façade pastel, lanternes et terrasse',
    description: 'Doux salon de thé menthe et crème parfait pour une pause entre deux sessions.',
    accentColor: '#80CBC4',
  },
  {
    id: 'shop_tavern',
    index: 114,
    name: 'Auberge Chaleureuse',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 3,
    height: 2,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Grande auberge à colombages & tonneaux',
    description: 'Belle auberge accueillante aux fenêtres dorées, toit pentu et terrasse en bois.',
    accentColor: '#FFA726',
  },
  {
    id: 'home_cottage',
    index: 115,
    name: 'Chaumière Fleurie',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Toit de chaume doré & jardin fleuri',
    description: 'Adorable chaumière de conte de fées au toit de chaume rond et jardinières fleuries.',
    accentColor: '#E6C27A',
  },
  {
    id: 'home_stone_house',
    index: 116,
    name: 'Maison de Village en Pierre',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Pierre claire, volets bleus & tuiles',
    description: 'Maison de campagne en pierre taillée aux volets bleu azur et toit en tuiles chaudes.',
    accentColor: '#64B5F6',
  },
  {
    id: 'home_timber_house',
    index: 117,
    name: 'Maison à Colombages',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Poutres apparentes & balcons fleuris',
    description: 'Demeure alsacienne pleine de charme aux colombages sombres et géraniums rouges.',
    accentColor: '#BC8A5F',
  },
  {
    id: 'home_fisherman',
    index: 118,
    name: 'Cabane de Pêcheur',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Planches bleutées, filets & bouée',
    description: 'Petite cabane côtière en bois blanchi idéale au bord de vos lacs personnalisés.',
    accentColor: '#4FC3F7',
  },
  {
    id: 'home_wood_cabin',
    index: 119,
    name: 'Cabane Forestière',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Refuge en rondins au cœur des bois',
    description: 'Refuge chaleureux en rondins bruts avec porche couvert et tas de bûches.',
    accentColor: '#8D6E63',
  },
  {
    id: 'home_yurt',
    index: 120,
    name: 'Yourte Nomade Dorée',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Tente ronde brodée d’or et turquoise',
    description: 'Yourte élégante en toile crème décorée de frises dorées et d’une porte sculptée.',
    accentColor: '#FFE082',
  },
  {
    id: 'home_glamping',
    index: 121,
    name: 'Tente Glamping Étoilée',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Tente de luxe sur terrasse & guirlande',
    description: 'Tente safari de luxe dressée sur un plancher en bois avec lanternes douces.',
    accentColor: '#FFF59D',
  },
  {
    id: 'home_caravan',
    index: 122,
    name: 'Roulotte Bohème',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Roulotte en bois sculpté & roues d’or',
    description: 'Jolie roulotte nomade colorée avec escalier en bois et petit poêle.',
    accentColor: '#AB47BC',
  },
  {
    id: 'home_tree_stump',
    index: 123,
    name: 'Maisonnette Lutin',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Souche creusée, porte ronde & champignons',
    description: 'Refuge féerique sculpté dans une vieille souche moussue à la porte ronde éclairée.',
    accentColor: '#8BC34A',
  },
  {
    id: 'home_dovecote',
    index: 124,
    name: 'Pigeonnier en Pierre',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Tourelle ronde coiffée d’ardoise',
    description: 'Élégant pigeonnier champêtre en pierre claire avec toit conique et colombes.',
    accentColor: '#B0BEC5',
  },

  // =========================================================================
  // 4. BANCS, PARCS & LOISIRS (18)
  // =========================================================================
  {
    id: 'bench_marble',
    index: 125,
    name: 'Banc Royal en Marbre',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Banc sculpté en marbre blanc & dorures',
    description: 'Assise monumentale en marbre blanc aux pieds sculptés pour orner vos places.',
    accentColor: '#ECEFF1',
  },
  {
    id: 'bench_flower',
    index: 126,
    name: 'Banc sous Tonnelle Fleurie',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Banc en bois abrité sous un arceau de roses',
    description: 'Banc romantique entouré d’un petit treillis fleuri et de deux lanternes.',
    accentColor: '#F48FB1',
  },
  {
    id: 'bench_picnic',
    index: 127,
    name: 'Table de Pique-Nique',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Table en bois, nappe vichy et panier',
    description: 'Conviviale table de pique-nique champêtre garnie d’un panier en osier.',
    accentColor: '#EF5350',
  },
  {
    id: 'park_swing',
    index: 128,
    name: 'Balançoire en Bois Fleurie',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Portique en cèdre garni de lierre fleuri',
    description: 'Charmante balançoire suspendue par des cordes à un portique en bois fleuri.',
    accentColor: '#C49A71',
  },
  {
    id: 'park_hammock',
    index: 129,
    name: 'Hamac de Détente',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Toile crème tendue entre deux poteaux',
    description: 'Hamac douillet invitant à savourer la pause après un grand chrono.',
    accentColor: '#FFE082',
  },
  {
    id: 'park_telescope',
    index: 130,
    name: 'Longue-Vue sur Trépied',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Télescope en laiton pointé vers les étoiles',
    description: 'Instrument d’astronomie en laiton doré installé sur un petit dallage circulaire.',
    accentColor: '#D7B670',
  },
  {
    id: 'park_easel',
    index: 131,
    name: 'Chevalet d’Artiste',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Toile paysagère & tabouret en plein air',
    description: 'Chevalet en bois présentant une toile lumineuse face aux monuments du parc.',
    accentColor: '#42A5F5',
  },
  {
    id: 'park_mailbox',
    index: 132,
    name: 'Boîte aux Lettres Vintage',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Colonne postale dorée & fleurs au pied',
    description: 'Jolie boîte aux lettres rétro bleu nuit et or entourée de petites fleurs.',
    accentColor: '#3B6EA5',
  },
  {
    id: 'park_signpost',
    index: 133,
    name: 'Panneau Directionnel',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Flèches en bois gravées pour vos carrefours',
    description: 'Poteau indicateur en chêne guidant les 50 visiteurs à travers vos quartiers.',
    accentColor: '#A67B53',
  },
  {
    id: 'park_birdbath',
    index: 134,
    name: 'Bain d’Oiseaux en Marbre',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Vasque sculptée remplie d’eau claire',
    description: 'Petite vasque sur pied en marbre blanc où viennent se poser de jolis oiseaux bleus.',
    accentColor: '#81D4FA',
  },
  {
    id: 'park_sundial_gold',
    index: 135,
    name: 'Cadran Solaire Doré',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Table astronomique en laiton sur colonne',
    description: 'Cadran solaire ciselé en laiton posé sur un socle cannelé en pierre.',
    accentColor: '#FFE082',
  },
  {
    id: 'park_newsstand',
    index: 136,
    name: 'Kiosque à Journaux Parisien',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Kiosque vert émeraude & coupole rétro',
    description: 'Authentique kiosque haussmannien vert foncé à petit dôme et vitrine éclairée.',
    accentColor: '#2E7D32',
  },
  {
    id: 'park_string_lights',
    index: 137,
    name: 'Guirlande Lumineuse',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Poteaux en bois & ampoules dorées suspendues',
    description: 'Guirlande guinguette chaleureuse illuminant vos allées, cafés et places.',
    accentColor: '#FFF59D',
  },
  {
    id: 'park_campfire',
    index: 138,
    name: 'Feu de Camp & Rondins',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Foyer en pierres, flammes & bancs en rondins',
    description: 'Cercle de veillée convivial entouré de quatre gros rondins autour d’un feu crépitant.',
    accentColor: '#FF7043',
  },
  {
    id: 'park_chess',
    index: 139,
    name: 'Échiquier Géant de Jardin',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Damier en marbre noir & blanc avec pièces',
    description: 'Grand plateau d’échecs de plein air orné de pièces sculptées ivoire et obsidienne.',
    accentColor: '#CFD8DC',
  },
  {
    id: 'park_balloon',
    index: 140,
    name: 'Montgolfière Amarrée',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Ballon rayé or & bleu flottant au-dessus du pré',
    description: 'Superbe montgolfière prête au décollage retenue par des cordages sur son aire circulaire.',
    accentColor: '#FFE082',
  },
  {
    id: 'park_stage',
    index: 141,
    name: 'Scène Acoustique de Parc',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 3,
    height: 2,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Estrade en bois, rideaux pourpres & spots',
    description: 'Scène culturelle en plein air avec rideaux velours, toit cintré et éclairages chauds.',
    accentColor: '#E53935',
  },
  {
    id: 'park_carousel',
    index: 142,
    name: 'Manège Vintage Doré',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 3,
    height: 3,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 36, // 3h
    tagline: 'Carrousel festif rayé rouge & or',
    description: 'Manège féerique à chapiteau rayé, colonnes dorées et lumières de fête.',
    accentColor: '#EF5350',
  },

  // =========================================================================
  // 5. CHEMINS, CLÔTURES & PONTS (14)
  // =========================================================================
  {
    id: 'path_marble',
    index: 143,
    name: 'Dallage Marbre Royal',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Dalles de marbre blanc bordées d’or',
    description: 'Revêtement de sol prestigieux en marbre clair avec fin filet doré.',
    accentColor: '#FAF8F3',
  },
  {
    id: 'path_brick',
    index: 144,
    name: 'Allée en Briques Rouges',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Briques chaleureuses posées en chevrons',
    description: 'Allée pittoresque en briques terracotta idéale pour vos villages et potagers.',
    accentColor: '#D47348',
  },
  {
    id: 'path_cobble',
    index: 145,
    name: 'Pavés Anciens',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Pavés de village gris-bleu authentiques',
    description: 'Dalle pavée à l’ancienne pour tracer des ruelles médiévales et places.',
    accentColor: '#90A4AE',
  },
  {
    id: 'path_sand',
    index: 146,
    name: 'Chemin de Sable Doré',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Sentier doux couleur sable chaud',
    description: 'Chemin de parc sablé aux bords arrondis pour relier vos clairières.',
    accentColor: '#E6C98B',
  },
  {
    id: 'path_mosaic',
    index: 147,
    name: 'Mosaïque Dorée',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Motif géométrique bleu nuit et or',
    description: 'Pavage artistique en mosaïque inspiré des grands palais.',
    accentColor: '#C5A059',
  },
  {
    id: 'path_gravel_zen',
    index: 148,
    name: 'Gravier Zen Blanc',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: false,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Gravier clair ratissé de jardin japonais',
    description: 'Carré de gravier blanc finement peigné pour composer des jardins zen.',
    accentColor: '#ECEFF1',
  },
  {
    id: 'fence_wood',
    index: 149,
    name: 'Clôture Champêtre en Bois',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Barrière en chêne pour potagers & fermes',
    description: 'Jolie clôture rustique à deux lisses pour délimiter vos champs et vergers.',
    accentColor: '#A67B53',
  },
  {
    id: 'fence_iron',
    index: 150,
    name: 'Grille en Fer Forgé & Or',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Barreau sombre sur muret à pointes dorées',
    description: 'Clôture prestigieuse de parc royal en fer forgé rehaussé de lances dorées.',
    accentColor: '#D7B670',
  },
  {
    id: 'fence_hedge',
    index: 151,
    name: 'Haie Taillée Émeraude',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Buis géométrique parfaitement sculpté',
    description: 'Haie végétale dense et rectiligne pour dessiner vos jardins à la française.',
    accentColor: '#43A047',
  },
  {
    id: 'fence_hedge_flowers',
    index: 152,
    name: 'Haie Fleurie de Roses',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Buis parfumé constellé de fleurs pastel',
    description: 'Haie taillée égayée de fleurs roses, blanches et dorées.',
    accentColor: '#F48FB1',
  },
  {
    id: 'fence_bamboo',
    index: 153,
    name: 'Palissade en Bambou Zen',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Clôture traditionnelle nouée de corde',
    description: 'Palissade japonaise en tiges de bambou naturel liées par une corde sombre.',
    accentColor: '#8BC34A',
  },
  {
    id: 'fence_pillar_gold',
    index: 154,
    name: 'Pilier d’Entrée Doré',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50 min
    tagline: 'Colonne en pierre surmontée d’une sphère d’or',
    description: 'Pilier d’angle élégant coiffé d’un globe doré pour ponctuer vos clôtures.',
    accentColor: '#FFE082',
  },
  {
    id: 'gate_iron_arch',
    index: 155,
    name: 'Portail Royal en Fer Forgé',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Double piliers en pierre & arche dorée',
    description: 'Grand portail ouvert en fer forgé couronné d’arabesques dorées.',
    accentColor: '#E6C98B',
  },
  {
    id: 'bridge_marble',
    index: 156,
    name: 'Pont en Marbre Blanc',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 30
    tagline: 'Pont cintré à balustrades et lanternes',
    description: 'Raffiné pont en marbre blanc enjambant avec grâce vos canaux et bassins.',
    accentColor: '#FFFFFF',
  },

  // =========================================================================
  // 6. STATUES, ART & MONUMENTS (6)
  // =========================================================================
  {
    id: 'art_lion_statue',
    index: 157,
    name: 'Statue du Lion Gardien',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Lion doré majestueux sur piédestal',
    description: 'Sculpture noble d’un lion veillant sur l’entrée de vos palais et avenues.',
    accentColor: '#D7B670',
  },
  {
    id: 'art_golden_stag',
    index: 158,
    name: 'Statue du Cerf d’Or',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Cerf royal en bronze doré & bois majestueux',
    description: 'Sculpture emblématique de la forêt représentant un cerf doré sur socle de marbre.',
    accentColor: '#FFE082',
  },
  {
    id: 'art_temple_bell',
    index: 159,
    name: 'Beffroi de la Cloche Zen',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Grande cloche de bronze sous toit courbé',
    description: 'Pavillon traditionnel abritant une lourde cloche de temple en bronze patiné.',
    accentColor: '#4DB6AC',
  },
  {
    id: 'art_crystal_lantern',
    index: 160,
    name: 'Pilier de Cristal Lumineux',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Cristal flottant cerclé d’or sur socle',
    description: 'Balise féerique rayonnante composée d’un cristal cyan en lévitation.',
    accentColor: '#4DD0E1',
  },
  {
    id: 'art_celestial_globe',
    index: 161,
    name: 'Grand Globe Céleste',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h
    tagline: 'Sphère étoilée saphir cerclée de laiton',
    description: 'Globe astronomique monumental figurant les constellations sur marbre blanc.',
    accentColor: '#5C6BC0',
  },
  {
    id: 'art_triumph_arch',
    index: 162,
    name: 'Arc de Triomphe Royal',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 4,
    height: 2,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 48, // 4h
    tagline: 'Arche monumentale en pierre blonde & dorures',
    description: 'Grand arc de triomphe sculpté pour couronner vos avenues impériales.',
    accentColor: '#E6C98B',
  },
];
