import type { StructureCategory, StructureDefinition, StructureId } from '../types/forest';
import { EXTRA_100_STRUCTURES } from './extraCatalog100';
import { EXTRA_800_STRUCTURES } from './extraCatalog800';

export const STRUCTURE_CATEGORIES: { id: 'all' | StructureCategory; label: string }[] = [
  { id: 'all', label: 'Tout (962)' },
  { id: 'specials', label: '★ Spéciaux 20×20 (110)' },
  { id: 'wonders', label: 'Merveilles & Châteaux (108)' },
  { id: 'water_lakes', label: 'Eau, Lacs & Canaux (125)' },
  { id: 'gardens_farm', label: 'Potagers, Fermes & Jardins (129)' },
  { id: 'village_crafts', label: 'Maisons, Villages & Métiers (137)' },
  { id: 'furniture_parks', label: 'Bancs, Parcs & Loisirs (121)' },
  { id: 'paths_walls', label: 'Chemins, Clôtures & Ponts (121)' },
  { id: 'monuments_art', label: 'Statues & Art (111)' },
];

export const STRUCTURES_CATALOG: StructureDefinition[] = [
  // =========================================================================
  // 10 SPÉCIAUX COLOSSAUX 20×20 (> 7 HEURES CHACUN, 5 NIVEAUX!)
  // =========================================================================
  {
    id: 'special_my_reality_empire',
    index: 1,
    name: 'Métropole Souveraine My Reality',
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 120, // 5 × 2h = 10h 00
    tagline: 'Esplanade miroir, 4 phares d’or & flèche suprême',
    description:
      'Merveille ultime 20×20 : jardins suspendus, bassins miroirs, quatre tours-phares dorées et cathédrale de cristal au zénith.',
    accentColor: '#FFE082',
  },
  {
    id: 'special_world_tree',
    index: 2,
    name: 'Arbre-Monde Yggdrasil & Cité',
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 108, // 5 × 1h55 = 9h 35
    tagline: 'Arbre titan doré & citadelle aux cascades',
    description:
      'Sanctuaire circulaire 20×20 aux cascades émeraude d’où jaillit un arbre-monde titanesque couronné de lumière stellaire.',
    accentColor: '#80CBC4',
  },
  {
    id: 'special_crystal_palace',
    index: 3,
    name: 'Palais de Cristal Boréal',
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 110, // 5 × 1h50 = 9h 10
    tagline: 'Cathédrale de cristal cyan & aurores',
    description:
      'Palais bioluminescent 20×20 aux flèches de cristal glacé, miroirs d’eau turquoise et jardins d’aurore.',
    accentColor: '#4DD0E1',
  },
  {
    id: 'special_galactic_obs',
    index: 4,
    name: 'Grand Observatoire Galactique',
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 108, // 5 × 1h45 = 8h 45
    tagline: 'Sphère armillaire géante & 4 dômes',
    description:
      'Complexe astronomique 20×20 en marbre et laiton couronné d’une immense sphère armillaire dorée en rotation.',
    accentColor: '#FFD54F',
  },
  {
    id: 'special_sky_fortress',
    index: 5,
    name: 'Forteresse des Nuages & Remparts',
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 100, // 5 × 1h40 = 8h 20
    tagline: 'Double enceinte, 8 tours & donjon géant',
    description:
      'Citadelle médiévale monumentale 20×20 entourée de douves, ponts fortifiés, huit tours d’ardoise et donjon royal.',
    accentColor: '#B0BEC5',
  },
  {
    id: 'special_colosseum',
    index: 6,
    name: 'Grand Colisée & Forum Antique',
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 100, // 5 × 1h40 = 8h 20
    tagline: 'Arène ovale à 3 étages & obélisques',
    description:
      'Colisée antique monumental 20×20 aux trois étages d’arches en travertin entouré d’un forum de marbre et d’obélisques.',
    accentColor: '#E6D3B3',
  },
  {
    id: 'special_capitol',
    index: 7,
    name: 'Capitole Impérial de Lumière',
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 96, // 5 × 1h35 = 7h 55
    tagline: 'Avenue triomphale & dôme monumental',
    description:
      'Ensemble architectural néoclassique 20×20 composé d’ailes colonnades, jardins à la française et dôme d’or souverain.',
    accentColor: '#F4F1EA',
  },
  {
    id: 'special_kyoto_sanctuary',
    index: 8,
    name: 'Sanctuaire Impérial de Kyoto',
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 96, // 5 × 1h35 = 7h 55
    tagline: 'Lacs aux lotus, 4 pagodes & grand temple',
    description:
      'Vaste domaine impérial japonais 20×20 avec étangs aux nénuphars, ponts vermillon, quatre pagodes et temple doré.',
    accentColor: '#F48FB1',
  },
  {
    id: 'special_golden_pyramid',
    index: 9,
    name: "Pyramide d'Or & Oasis Sacrée",
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 96, // 5 × 1h35 = 7h 55
    tagline: 'Pyramide géante à pointe d’or & oasis',
    description:
      'Pyramide monumentale 20×20 en calcaire clair coiffée d’or pur, allée d’obélisques et oasis turquoise bordée de palmiers.',
    accentColor: '#FDD835',
  },
  {
    id: 'special_atlantis',
    index: 10,
    name: "Cité Flottante d'Atlantis",
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    width: 20,
    height: 20,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 90, // 5 × 1h30 = 7h 30
    tagline: 'Anneaux de marbre, canaux & cristal',
    description:
      'Cité mythique 20×20 organisée en anneaux concentriques d’eau turquoise, ponts dorés et sanctuaire cristallin central.',
    accentColor: '#29B6F6',
  },

  // =========================================================================
  // MERVEILLES 8×8 À 15×15 (TOUTES EN 5 NIVEAUX!)
  // =========================================================================
  {
    id: 'my_reality_citadel',
    index: 11,
    name: 'Citadelle My Reality',
    category: 'wonders',
    categoryLabel: 'Merveille 15×15',
    width: 15,
    height: 15,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 80, // 5 × 1h20 = 6h 40
    tagline: 'Acropole monumentale & flèche céleste',
    description:
      'Citadelle 15×15 : esplanades concentriques, canaux turquoise, 4 tours d’observation et sanctuaire central doré.',
    accentColor: '#FFE082',
  },
  {
    id: 'imperial_palace',
    index: 12,
    name: "Palais Impérial & Cour d'Honneur",
    category: 'wonders',
    categoryLabel: 'Merveille 12×12',
    width: 12,
    height: 12,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 70, // 5 × 1h10 = 5h 50
    tagline: 'Bassin miroir, ailes royales & dôme d’or',
    description:
      'Palais symétrique 12×12 avec cour d’honneur pavée, grand bassin miroir, galeries latérales et dôme doré monumental.',
    accentColor: '#D7B670',
  },
  {
    id: 'cathedral',
    index: 13,
    name: 'Cathédrale Astrale Gothique',
    category: 'wonders',
    categoryLabel: 'Merveille 10×10',
    width: 10,
    height: 10,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 60, // 5 × 1h = 5h
    tagline: 'Flèches jumelles, rosace & nef haute',
    description:
      'Chef-d’œuvre gothique élancé 10×10 aux deux hauts clochers, rosace lumineuse et flèche centrale vertigineuse.',
    accentColor: '#90CAF9',
  },
  {
    id: 'royal_castle',
    index: 14,
    name: 'Château Royal aux 4 Tours',
    category: 'wonders',
    categoryLabel: 'Merveille 8×8',
    width: 8,
    height: 8,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 60, // 5 × 55m = 4h 35
    tagline: 'Remparts, 4 tours hautes & donjon',
    description:
      'Forteresse royale 8×8 flanquée de quatre hautes tours à toits d’ardoise, cour intérieure et grand donjon central.',
    accentColor: '#B0BEC5',
  },
  {
    id: 'grand_library',
    index: 15,
    name: "Grande Bibliothèque d'Alexandrie",
    category: 'wonders',
    categoryLabel: 'Merveille 8×8',
    width: 8,
    height: 8,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 50, // 5 × 50m = 4h 10
    tagline: 'Colonnades de marbre & coupole d’or',
    description:
      'Temple monumental du savoir 8×8 à grand escalier d’honneur, colonnade classique et vaste coupole dorée.',
    accentColor: '#E6C98B',
  },
  {
    id: 'hanging_gardens',
    index: 16,
    name: 'Jardins Suspendus en Terrasses',
    category: 'wonders',
    categoryLabel: 'Merveille 8×8',
    width: 8,
    height: 8,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 50, // 5 × 50m = 4h 10
    tagline: '4 terrasses végétales & cascades',
    description:
      'Pyramide monumentale 8×8 à 4 niveaux de terrasses fleuries reliées par des cascades turquoise.',
    accentColor: '#81C784',
  },
  {
    id: 'grand_university',
    index: 17,
    name: 'Université des Sciences & Arts',
    category: 'wonders',
    categoryLabel: 'Merveille 8×8',
    width: 8,
    height: 8,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 60, // 5 × 55m = 4h 35
    tagline: 'Campus fermé, cloître & tours horloges',
    description:
      'Vaste université classique 8×8 organisée autour d’une cour arborée avec pavillons de recherche et beffroi.',
    accentColor: '#CFD8DC',
  },
  {
    id: 'royal_opera',
    index: 18,
    name: 'Opéra Royal de Marbre',
    category: 'wonders',
    categoryLabel: 'Merveille 8×6',
    width: 8,
    height: 6,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 50, // 5 × 50m = 4h 10
    tagline: 'Façade néoclassique & dôme cuivre-or',
    description:
      'Grand palais des arts 8×6 au parvis solennel, loggias illuminées et haute coupole vert-de-gris et or.',
    accentColor: '#80CBC4',
  },

  // =========================================================================
  // BÂTIMENTS, TOURS & PAVILLONS (2×2 à 6×6 — TOUS EN 5 NIVEAUX!)
  // =========================================================================
  {
    id: 'botanical_dome',
    index: 19,
    name: 'Grand Dôme Botanique de Cristal',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 6,
    height: 6,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 40, // 3h 20
    tagline: 'Verrière monumentale & flore lumineuse',
    description:
      'Conservatoire victorien 6×6 sous un grand dôme vitré abritant une serre tropicale bioluminescente.',
    accentColor: '#4DD0E1',
  },
  {
    id: 'monastery',
    index: 20,
    name: 'Monastère de Montagne',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 6,
    height: 6,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 40, // 3h 20
    tagline: 'Cloître paisible & haut clocher',
    description:
      'Sanctuaire de sérénité 6×6 en pierre claire avec cloître fleuri, toits de tuiles et haut clocher.',
    accentColor: '#D7CCC8',
  },
  {
    id: 'sun_temple',
    index: 21,
    name: 'Temple Solaire Pyramidal',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 6,
    height: 6,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 48, // 3h 45
    tagline: 'Degrés de pierre & disque solaire d’or',
    description:
      'Pyramide sacrée 6×6 à escaliers monumentaux couronnée d’un sanctuaire solaire doré étincelant.',
    accentColor: '#FFD54F',
  },
  {
    id: 'grand_market',
    index: 22,
    name: 'Marché Couvert / Halle Dorée',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 6,
    height: 4,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 36, // 2h 55
    tagline: 'Grande halle vitrée & étals vivants',
    description:
      'Halle marchande 6×4 à verrière cintrée, charpente sombre et auvents colorés animés.',
    accentColor: '#FFB74D',
  },
  {
    id: 'manor',
    index: 23,
    name: 'Manoir Exécutif & Jardins',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 5,
    height: 5,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 36, // 2h 55
    tagline: 'Demeure en pierre, ardoise & parvis',
    description:
      'Élégant manoir 5×5 aux hautes toitures d’ardoise, lucarnes éclairées, cheminées fumantes et jardin.',
    accentColor: '#CFD8DC',
  },
  {
    id: 'planetarium',
    index: 24,
    name: 'Observatoire Planétarium',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 5,
    height: 5,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 36, // 2h 55
    tagline: 'Grand dôme astronomique & anneaux d’or',
    description:
      'Planétarium 5×5 au dôme bleu nuit ceinturé d’anneaux célestes dorés et galerie d’observation.',
    accentColor: '#5C6BC0',
  },
  {
    id: 'orangery',
    index: 25,
    name: 'Orangerie Royale',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Fermes',
    width: 4,
    height: 3,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Galerie cintrée & orangers en bacs',
    description:
      'Pavillon royal vitré 4×3 en pierre calcaire bordé d’orangers en caisses de bois.',
    accentColor: '#FFA726',
  },
  {
    id: 'pagoda',
    index: 26,
    name: 'Grande Pagode Impériale',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 4,
    height: 4,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 36, // 2h 55
    tagline: '5 étages de toits recourbés & or',
    description:
      'Haute pagode traditionnelle 4×4 s’élevant sur cinq étages en bois laqué, tuiles sombres et flèche dorée.',
    accentColor: '#E57373',
  },
  {
    id: 'lighthouse',
    index: 27,
    name: 'Phare Céleste de Lumière',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 4,
    height: 4,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 36, // 2h 55
    tagline: 'Tour élancée & fanal doré',
    description:
      'Grand phare majestueux 4×4 en pierre claire et anneaux dorés diffusant un halo lumineux sur la forêt.',
    accentColor: '#FFE082',
  },
  {
    id: 'clock_tower',
    index: 28,
    name: "Beffroi / Tour de l'Horloge",
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 3,
    height: 3,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Haute tour & cadrans dorés lumineux',
    description:
      'Beffroi monumental 3×3 en pierre taillée coiffé de cadrans d’horloge illuminés et d’une haute flèche.',
    accentColor: '#C5A059',
  },
  {
    id: 'wizard_tower',
    index: 29,
    name: "Tour de l'Alchimiste",
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 3,
    height: 3,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Tour élancée & orbe cyan flottant',
    description:
      'Haute tour mystique 3×3 coiffée d’un toit indigo pointu et d’un cristal lumineux en lévitation.',
    accentColor: '#4DD0E1',
  },
  {
    id: 'crystal_spire',
    index: 30,
    name: 'Flèche de Cristal Boréal',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 3,
    height: 3,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 36, // 2h 55
    tagline: 'Obélisque cristallin bioluminescent',
    description:
      'Haute flèche de cristal pur 3×3 sertie d’anneaux dorés projetant des étincelles azur.',
    accentColor: '#80DEEA',
  },
  {
    id: 'watermill',
    index: 31,
    name: 'Moulin à Eau & Roue',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 3,
    height: 3,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h 05
    tagline: 'Maison de pierre & roue à aubes animée',
    description:
      'Moulin rustique 3×3 en pierre et bois bordé d’un bief turquoise entraînant sa grande roue.',
    accentColor: '#4FC3F7',
  },
  {
    id: 'alpine_chalet',
    index: 32,
    name: 'Chalet Alpin en Bois',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 3,
    height: 3,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h 05
    tagline: 'Rondins chaleureux & cheminée fumante',
    description:
      'Chalet montagnard 3×3 en bois chaud avec balcons fleuris, fenêtres dorées et douce fumée.',
    accentColor: '#A1887F',
  },
  {
    id: 'bandstand',
    index: 33,
    name: 'Kiosque à Musique Victorien',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 3,
    height: 3,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 20, // 1h 40
    tagline: 'Estrade octogonale & dôme ardoise',
    description:
      'Kiosque à musique 3×3 en ferronnerie claire et toit octogonal élégant pour les parcs.',
    accentColor: '#ECEFF1',
  },
  {
    id: 'tea_pavilion',
    index: 34,
    name: 'Pavillon de Thé Japonais',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 3,
    height: 3,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h 05
    tagline: 'Bois sombre, shoji & terrasse zen',
    description:
      'Maisonnette traditionnelle 3×3 en bois sombre avec panneaux shoji éclairés et toit tuilé recourbé.',
    accentColor: '#D4A373',
  },
  {
    id: 'greenhouse',
    index: 35,
    name: 'Serre Botanique en Verre',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Fermes',
    width: 3,
    height: 2,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 20, // 1h 40
    tagline: 'Verrière fine & plantes rares',
    description:
      'Structure vitrée 3×2 à armature métallique sombre abritant une collection de plantes rares.',
    accentColor: '#80DEEA',
  },
  {
    id: 'observatory',
    index: 36,
    name: "Tour d'Observation & Bibliothèque",
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h 05
    tagline: 'Haute tour pierre & télescope laiton',
    description:
      'Haute tour élancée 2×2 en pierre et bois à flèche pointue équipée d’un télescope céleste.',
    accentColor: '#90A4AE',
  },
  {
    id: 'windmill',
    index: 37,
    name: 'Moulin à Vent Champêtre',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h 05
    tagline: 'Haute tour blanche & ailes animées',
    description:
      'Tour champêtre 2×2 en pierre blanche coiffée de bois, dotée d’ailes entoilées qui tournent lentement.',
    accentColor: '#ECEFF1',
  },
  {
    id: 'gazebo',
    index: 38,
    name: 'Belvédère / Kiosque Doré',
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 20, // 1h 40
    tagline: 'Colonnes fines & coupole dorée',
    description:
      'Pavillon ouvert 2×2 aux colonnes élancées couronné d’une haute coupole dorée.',
    accentColor: '#E6C27A',
  },

  // =========================================================================
  // PIERRE, EAU & JARDINS (1×1 à 5×5 — TOUS EN 5 NIVEAUX!)
  // =========================================================================
  {
    id: 'hedge_maze',
    index: 39,
    name: 'Jardin Labyrinthe Royal',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Fermes',
    width: 5,
    height: 5,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Haies taillées & fontaine centrale',
    description:
      'Labyrinthe géométrique 5×5 de haies émeraude taillées au cordeau menant à une fontaine dorée.',
    accentColor: '#66BB6A',
  },
  {
    id: 'roman_baths',
    index: 40,
    name: 'Thermes Romains & Bassin',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 5,
    height: 4,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Colonnades antiques & eaux chaudes',
    description:
      'Grands thermes 5×4 de marbre clair entourant un bassin turquoise apaisant à vapeur légère.',
    accentColor: '#4FC3F7',
  },
  {
    id: 'harbor_pier',
    index: 41,
    name: 'Port de Plaisance & Voilier',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 5,
    height: 4,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Bassin bleu, ponton chêne & voilier',
    description:
      'Petit port paisible 5×4 avec quai en pierre, jetée en bois, voilier blanc amarré et balise lumineuse.',
    accentColor: '#29B6F6',
  },
  {
    id: 'grand_viaduct',
    index: 42,
    name: 'Pont Monumental à 3 Arches',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 5,
    height: 2,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h 05
    tagline: 'Haut viaduc en pierre & lanternes',
    description:
      'Viaduc monumental 5×2 en pierre taillée à trois arches majestueuses bordé de lanternes dorées.',
    accentColor: '#B0BEC5',
  },
  {
    id: 'amphitheater',
    index: 43,
    name: 'Amphithéâtre de Marbre',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 4,
    height: 4,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 30, // 2h 30
    tagline: 'Gradins concentriques & colonnade',
    description:
      'Théâtre antique 4×4 en marbre clair avec gradins semi-circulaires, scène pavée et colonnade.',
    accentColor: '#E0E6EA',
  },
  {
    id: 'vineyard_estate',
    index: 44,
    name: 'Verger & Bastide en Pierre',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Fermes',
    width: 4,
    height: 4,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h 05
    tagline: 'Bastide dorée, vignes & pergola',
    description:
      'Domaine provençal 4×4 alliant bastide en pierre chaude, pergola ombragée et rangées de vignes.',
    accentColor: '#9CCC65',
  },
  {
    id: 'zen_pond',
    index: 45,
    name: 'Bassin Zen & Pont de Pierre',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 3,
    height: 2,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 20, // 1h 40
    tagline: 'Étang aux nénuphars & pont arqué',
    description:
      'Étang paisible 3×2 parsemé de nénuphars, carpes koï et franchi par un petit pont arqué en pierre.',
    accentColor: '#26C6DA',
  },
  {
    id: 'fountain',
    index: 46,
    name: 'Fontaine Royale en Pierre',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 24, // 2h 05
    tagline: 'Bassin octogonal & jet cristallin',
    description:
      'Bassin octogonal 2×2 en pierre taillée avec eau animée et jet central cristallin.',
    accentColor: '#4FC3F7',
  },
  {
    id: 'waterfall',
    index: 47,
    name: 'Cascade Rocheuse',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 2,
    height: 2,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 20, // 1h 40
    tagline: 'Rochers élevés & chute cristalline',
    description:
      'Massif rocheux 2×2 d’où jaillit une haute cascade cristalline vers un bassin turquoise.',
    accentColor: '#29B6F6',
  },
  {
    id: 'statue',
    index: 48,
    name: 'Sculpture Armillaire Dorée',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 20, // 1h 40
    tagline: 'Piédestal haut & sphère dorée',
    description:
      'Piédestal monumental 2×2 en pierre taillée surmonté d’une grande sphère armillaire dorée.',
    accentColor: '#D4AF37',
  },
  {
    id: 'rune_circle',
    index: 49,
    name: 'Cercle de Pierres Runiques',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 2,
    height: 2,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 20, // 1h 40
    tagline: 'Menhirs gravés & lueur cyan',
    description:
      'Cercle mystique 2×2 de monolithes sculptés parcourus de runes bleutées bioluminescentes.',
    accentColor: '#4DD0E1',
  },
  {
    id: 'ruins',
    index: 50,
    name: 'Ruines Antiques & Colonnes',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 2,
    height: 2,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 15
    tagline: 'Marbre clair & végétation libre',
    description:
      'Colonnes cannelées 2×2 en marbre clair envahies par la mousse et le lierre.',
    accentColor: '#CFD8DC',
  },
  {
    id: 'torii_gate',
    index: 51,
    name: 'Torii Impérial Vermillon',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 15
    tagline: 'Portail sacré laqué rouge & noir',
    description:
      'Grand portail torii 2×1 en bois laqué vermillon et linteaux recourbés sombres.',
    accentColor: '#EF5350',
  },
  {
    id: 'stone_arch',
    index: 52,
    name: 'Arche de Pierre Moussue',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 18, // 1h 15
    tagline: 'Passage monumental & lierre',
    description:
      'Haute arche 2×1 en pierre sculptée habillée de lierre grimpant et clé de voûte dorée.',
    accentColor: '#90A4AE',
  },
  {
    id: 'wood_bridge',
    index: 53,
    name: 'Petit Pont de Bois',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 2,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Passerelle & rambardes en chêne',
    description:
      'Passerelle élégante 2×1 en bois chaleureux munie de rambardes sculptées.',
    accentColor: '#A1887F',
  },
  {
    id: 'obelisk',
    index: 54,
    name: 'Obélisque & Cadran Solaire',
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 12, // 1h
    tagline: 'Haute stèle gravée & pointe d’or',
    description:
      'Haute stèle 1×1 en pierre gravée surmontée d’une pointe dorée solaire.',
    accentColor: '#C5A059',
  },
  {
    id: 'well',
    index: 55,
    name: 'Puits Ancien en Pierre',
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50m
    tagline: 'Margelle moussue & toit en bois',
    description:
      'Margelle en pierres moussues coiffée d’un petit toit en bois traditionnel.',
    accentColor: '#8D6E63',
  },

  // =========================================================================
  // CHEMINS, MOBILIER & AMBIANCE (1×1)
  // =========================================================================
  {
    id: 'stone_path',
    index: 56,
    name: 'Dalle de Chemin en Pierre',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: true,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Pose libre · Pavés clairs',
    description: 'Pavés irréguliers en pierre claire pour tracer des allées librement.',
    accentColor: '#CFD8DC',
  },
  {
    id: 'wood_path',
    index: 57,
    name: 'Allée en Bois / Caillebotis',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: true,
    isGroundLayer: true,
    maxLevel: 0,
    minutesPerLevel: 0,
    tagline: 'Pose libre · Planches chaudes',
    description: 'Planches de bois chaleureuses pour dessiner des sentiers jardinés.',
    accentColor: '#BC8A5F',
  },
  {
    id: 'brazier',
    index: 58,
    name: 'Brasero Sacré en Pierre',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50m
    tagline: 'Coupe sculptée & flamme vivante',
    description: 'Brasero antique en pierre taillée abritant une flamme dorée dansante.',
    accentColor: '#FF8F00',
  },
  {
    id: 'lamp_post',
    index: 59,
    name: 'Lanterne sur Pied',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50m
    tagline: 'Réverbère haut & halo doré',
    description: 'Réverbère vintage élancé en fonte diffusant un halo chaud doré apaisant.',
    accentColor: '#FFE082',
  },
  {
    id: 'bench',
    index: 60,
    name: 'Banc en Fer Forgé & Bois',
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50m
    tagline: 'Banc de parc orientable',
    description: 'Banc de parc élégant en bois verni et fer forgé, orientable sur deux axes.',
    accentColor: '#A67C52',
  },
  {
    id: 'planter',
    index: 61,
    name: 'Jardinière Fleurie en Pierre',
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Fermes',
    width: 1,
    height: 1,
    rotatable: false,
    maxLevel: 5,
    minutesPerLevel: 10, // 50m
    tagline: 'Bac en pierre & fleurs vives',
    description: 'Bac en pierre taillée rempli d’un massif de fleurs colorées.',
    accentColor: '#F48FB1',
  },
  {
    id: 'stone_wall',
    index: 62,
    name: 'Mur de Pierre & Lanterne',
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    width: 1,
    height: 1,
    rotatable: true,
    maxLevel: 5,
    minutesPerLevel: 10, // 50m
    tagline: 'Muret modulable lumineux',
    description: 'Muret décoratif en pierre taillée avec lanterne pour délimiter vos jardins.',
    accentColor: '#B0BEC5',
  },
  ...EXTRA_100_STRUCTURES,
  ...EXTRA_800_STRUCTURES,
];

export const STRUCTURES_MAP: Record<StructureId, StructureDefinition> = STRUCTURES_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<StructureId, StructureDefinition>
);

export function formatMinutesCompact(totalMinutes: number): string {
  if (totalMinutes <= 0) return 'Pose libre';
  const totalSec = Math.round(totalMinutes * 60);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h === 0) {
    if (s === 0) return `${m} min`;
    return `${m}m ${String(s).padStart(2, '0')}s`;
  }
  if (m === 0 && s === 0) return `${h}h`;
  return `${h}h ${String(m).padStart(2, '0')}`;
}
