import type { StructureCategory, StructureDefinition } from '../types/forest';

export type Extra800StructureId = `x8_${StructureCategory}_${number}`;

export interface Extra800Blueprint {
  category: StructureCategory;
  archetype: number; // 0..9 distinct architectural silhouette within category
  styleIndex: number; // 0..9 distinct regional/material/botanical palette
  width: number;
  height: number;
  wallTop: string;
  wallLeft: string;
  wallRight: string;
  roofLeft: string;
  roofRight: string;
  accent: string;
  secondary: string;
  isGroundLayer?: boolean;
  seed: number;
}

interface ArchetypeTemplate {
  nameBase: string;
  w: number;
  h: number;
  rotatable: boolean;
  minutesPerLevel: number;
  maxLevel: number;
  isGroundLayer?: boolean;
  taglinePrefix: string;
  descTemplate: string; // uses {style}
}

interface StyleTheme {
  suffix: string;
  label: string;
  wallTop: string;
  wallLeft: string;
  wallRight: string;
  roofLeft: string;
  roofRight: string;
  accent: string;
  secondary: string;
  timeDelta?: number; // even delta added to minutesPerLevel for authentic variety
}

interface CategoryGeneratorSpec {
  category: StructureCategory;
  categoryLabel: string;
  archetypes: ArchetypeTemplate[]; // 10 distinct silhouettes
  styles: StyleTheme[]; // 10 distinct palettes/materials -> 10 × 10 = 100 unique structures!
}

const CATEGORY_SPECS: CategoryGeneratorSpec[] = [
  // =========================================================================
  // 1. SPÉCIAUX 20×20 (+100 COLOSSES · 7h 30 À 10h CHACUN · 5 NIVEAUX)
  // =========================================================================
  {
    category: 'specials',
    categoryLabel: 'Spécial 20×20',
    archetypes: [
      {
        nameBase: 'Citadelle Suprême',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 120,
        taglinePrefix: 'Acropole 20×20, 4 tours-phares & donjon',
        descTemplate: 'Immense complexe souverain 20×20 de style {style} avec esplanades, bassins miroirs et flèche centrale.',
      },
      {
        nameBase: 'Palais Impérial',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 110,
        taglinePrefix: 'Cour d’honneur 20×20 & dôme monumental',
        descTemplate: 'Palais colossal 20×20 en {style} entouré de galeries à colonnades et jardins géométriques.',
      },
      {
        nameBase: 'Cité des Canaux',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 108,
        taglinePrefix: 'Lacs concentriques 20×20 & ponts d’or',
        descTemplate: 'Métropole aquatique 20×20 d’inspiration {style} parcourue de canaux turquoise et pavillons insulaires.',
      },
      {
        nameBase: 'Grand Sanctuaire',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 100,
        taglinePrefix: 'Temple sacré 20×20 & 4 pagodes d’angle',
        descTemplate: 'Sanctuaire monumental 20×20 aux finitions {style}, patios arborés et hautes flèches cérémonielles.',
      },
      {
        nameBase: 'Observatoire Cosmique',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 108,
        taglinePrefix: 'Sphère céleste 20×20 & 4 coupoles',
        descTemplate: 'Grand ensemble astronomique 20×20 en {style} coiffé d’une immense coupole étoilée.',
      },
      {
        nameBase: 'Jardins Suspendus',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 96,
        taglinePrefix: 'Terrasses végétales 20×20 & cascades',
        descTemplate: 'Pyramide botanique 20×20 de style {style} aux cinq terrasses fleuries reliées par des chutes d’eau.',
      },
      {
        nameBase: 'Forteresse Royale',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 100,
        taglinePrefix: 'Double enceinte 20×20 & 8 remparts',
        descTemplate: 'Forteresse monumentale 20×20 en {style} protégée par huit tours d’angle et un donjon souverain.',
      },
      {
        nameBase: 'Grande Cathédrale',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 110,
        taglinePrefix: 'Flèches vertigineuses 20×20 & cloître',
        descTemplate: 'Cathédrale majestueuse 20×20 d’esthétique {style} encadrée de cloîtres et jardins d’apparat.',
      },
      {
        nameBase: 'Forum & Arène',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 96,
        taglinePrefix: 'Colisée antique 20×20 & avenue d’obélisques',
        descTemplate: 'Vaste forum monumental 20×20 en {style} dominé par une arène à trois niveaux d’arches.',
      },
      {
        nameBase: 'Pyramide Souveraine',
        w: 20,
        h: 20,
        rotatable: false,
        maxLevel: 5,
        minutesPerLevel: 90,
        taglinePrefix: 'Pyramide 20×20, oasis & 4 pylônes',
        descTemplate: 'Complexe pyramidal colossal 20×20 de style {style} bordé d’une oasis cristalline et de jardins.',
      },
    ],
    styles: [
      { suffix: 'd’Or & Marbre', label: 'marbre blanc et or pur', wallTop: '#FFFDF7', wallLeft: '#E6DFD1', wallRight: '#BFB5A2', roofLeft: '#FFE082', roofRight: '#C5A059', accent: '#FFE082', secondary: '#4FC3F7' },
      { suffix: 'de Cristal Boréal', label: 'cristal glacé et azur', wallTop: '#E0F7FA', wallLeft: '#80DEEA', wallRight: '#26C6DA', roofLeft: '#B2EBF2', roofRight: '#00838F', accent: '#4DD0E1', secondary: '#E1F5FE' },
      { suffix: 'de Jade Impérial', label: 'jade sculpté et laque', wallTop: '#E8F5E9', wallLeft: '#A5D6A7', wallRight: '#4CAF50', roofLeft: '#2E7D32', roofRight: '#1B5E20', accent: '#69F0AE', secondary: '#FFE082' },
      { suffix: 'de Saphir Nocturne', label: 'ardoise bleue et argent', wallTop: '#E3F2FD', wallLeft: '#90CAF9', wallRight: '#3949AB', roofLeft: '#1A237E', roofRight: '#0D133D', accent: '#64B5F6', secondary: '#FFE082' },
      { suffix: 'd’Améthyste Astrale', label: 'améthyste et or pâle', wallTop: '#F3E5F5', wallLeft: '#CE93D8', wallRight: '#7B1FA2', roofLeft: '#6A1B9A', roofRight: '#38006B', accent: '#E040FB', secondary: '#FFE082' },
      { suffix: 'du Soleil d’Ambre', label: 'grès doré et cuivre', wallTop: '#FFF8E1', wallLeft: '#FFE082', wallRight: '#D4A048', roofLeft: '#FF8F00', roofRight: '#BF360C', accent: '#FFD54F', secondary: '#29B6F6' },
      { suffix: 'de Corail & Perle', label: 'nacre rose et marbre', wallTop: '#FFF3F0', wallLeft: '#FFCCBC', wallRight: '#D8836E', roofLeft: '#F06292', roofRight: '#AD1457', accent: '#FF8A80', secondary: '#4DD0E1' },
      { suffix: 'd’Émeraude Sylvestre', label: 'pierre claire et lierre', wallTop: '#F1F8E9', wallLeft: '#C5E1A5', wallRight: '#7CB342', roofLeft: '#388E3C', roofRight: '#1B5E20', accent: '#8BC34A', secondary: '#FFE082' },
      { suffix: 'd’Obsidienne & Rubis', label: 'basalte sombre et rubis', wallTop: '#CFD8DC', wallLeft: '#546E7A', wallRight: '#263238', roofLeft: '#C62828', roofRight: '#7F0000', accent: '#EF5350', secondary: '#FFE082' },
      { suffix: 'de Turquoise Marine', label: 'calcaire blanc et cuivre oxydé', wallTop: '#FFFFFF', wallLeft: '#DCE6EA', wallRight: '#9FB3BC', roofLeft: '#26A69A', roofRight: '#00695C', accent: '#4DB6AC', secondary: '#4FC3F7' },
    ],
  },

  // =========================================================================
  // 2. MERVEILLES & CHÂTEAUX (+100 MERVEILLES 8×8 À 14×14 · 4h À 6h 40)
  // =========================================================================
  {
    category: 'wonders',
    categoryLabel: 'Merveilles & Châteaux',
    archetypes: [
      { nameBase: 'Château Fortifié', w: 8, h: 8, rotatable: false, maxLevel: 5, minutesPerLevel: 50, taglinePrefix: '4 tours d’angle & haut donjon', descTemplate: 'Château royal 8×8 de style {style} entouré de courtines crénelées et d’une cour d’honneur.' },
      { nameBase: 'Palais des Arts', w: 8, h: 6, rotatable: true, maxLevel: 5, minutesPerLevel: 50, taglinePrefix: 'Façade monumentale & grande coupole', descTemplate: 'Opéra et palais 8×6 en {style} aux colonnades illuminées et fronton sculpté.' },
      { nameBase: 'Grande Académie', w: 8, h: 8, rotatable: false, maxLevel: 5, minutesPerLevel: 54, taglinePrefix: 'Cloître carré, ailes & beffroi', descTemplate: 'Université prestigieuse 8×8 de style {style} organisée autour d’une cour arborée.' },
      { nameBase: 'Basilique Jumelle', w: 10, h: 10, rotatable: false, maxLevel: 5, minutesPerLevel: 60, taglinePrefix: 'Clochers jumeaux, nef & rosace', descTemplate: 'Grande basilique 10×10 en {style} élancée vers le ciel avec vitraux lumineux.' },
      { nameBase: 'Palais Miroir', w: 12, h: 12, rotatable: false, maxLevel: 5, minutesPerLevel: 70, taglinePrefix: 'Grand bassin miroir & ailes royales', descTemplate: 'Palais symétrique 12×12 d’esthétique {style} reflété dans un large bassin central.' },
      { nameBase: 'Terrasses Royales', w: 8, h: 8, rotatable: false, maxLevel: 5, minutesPerLevel: 50, taglinePrefix: '3 degrés fleuris & pavillon haut', descTemplate: 'Ensemble de jardins en terrasses 8×8 en {style} agrémentés de bassins et colonnades.' },
      { nameBase: 'Bibliothèque Impériale', w: 8, h: 8, rotatable: false, maxLevel: 5, minutesPerLevel: 54, taglinePrefix: 'Grand escalier, rotonde & dôme', descTemplate: 'Temple monumental du savoir 8×8 de style {style} couronné d’une coupole ajourée.' },
      { nameBase: 'Citadelle Étoilée', w: 10, h: 10, rotatable: false, maxLevel: 5, minutesPerLevel: 60, taglinePrefix: 'Bastions d’angle & tour céleste', descTemplate: 'Citadelle 10×10 en {style} combinant remparts sculptés et flèche astronomique.' },
      { nameBase: 'Conservatoire Impérial', w: 8, h: 8, rotatable: false, maxLevel: 5, minutesPerLevel: 50, taglinePrefix: 'Immense verrière & palmeraie', descTemplate: 'Palais de verre 8×8 d’inspiration {style} abritant une flore tropicale rayonnante.' },
      { nameBase: 'Acropole Souveraine', w: 12, h: 12, rotatable: false, maxLevel: 5, minutesPerLevel: 72, taglinePrefix: 'Temple colonnade & parvis sacré', descTemplate: 'Acropole grandiose 12×12 de style {style} dominant la vallée sur son socle monumental.' },
    ],
    styles: [
      { suffix: 'de Versailles', label: 'pierre blonde et ardoise dorée', wallTop: '#FAF5E8', wallLeft: '#E6DBC4', wallRight: '#BFB094', roofLeft: '#3B526B', roofRight: '#1E2D3D', accent: '#FFE082', secondary: '#4FC3F7' },
      { suffix: 'de Florence', label: 'marbre crème et tuiles terracotta', wallTop: '#FFF8F0', wallLeft: '#EBD9C8', wallRight: '#C7B09B', roofLeft: '#D46A43', roofRight: '#9A3F20', accent: '#FFAB91', secondary: '#FFE082' },
      { suffix: 'de Kyoto', label: 'bois laqué et tuiles sombres', wallTop: '#FFFDF7', wallLeft: '#E6D8C3', wallRight: '#B8A58C', roofLeft: '#2E3B46', roofRight: '#182026', accent: '#EF5350', secondary: '#F48FB1' },
      { suffix: 'de Prague', label: 'calcaire chaud et cuivre vert-de-gris', wallTop: '#F5EFE4', wallLeft: '#DFD2BC', wallRight: '#B5A58B', roofLeft: '#4DB6AC', roofRight: '#00695C', accent: '#80CBC4', secondary: '#FFE082' },
      { suffix: 'd’Alhambra', label: 'ocre rose et céramique azur', wallTop: '#FCEEE6', wallLeft: '#E5BEB0', wallRight: '#BD8E7D', roofLeft: '#0288D1', roofRight: '#01579B', accent: '#4FC3F7', secondary: '#FFD54F' },
      { suffix: 'd’Écosse', label: 'granit gris-bleu et ardoise', wallTop: '#ECEFF1', wallLeft: '#B0BEC5', wallRight: '#78909C', roofLeft: '#37474F', roofRight: '#1C262B', accent: '#90CAF9', secondary: '#CFD8DC' },
      { suffix: 'de Venise', label: 'marbre rose et coupoles dorées', wallTop: '#FFF0F3', wallLeft: '#F2CFD7', wallRight: '#C79FA8', roofLeft: '#D7B670', roofRight: '#9A742B', accent: '#F48FB1', secondary: '#4DD0E1' },
      { suffix: 'de Byzance', label: 'brique dorée et dômes émeraude', wallTop: '#FFF6E5', wallLeft: '#E2C396', wallRight: '#B59262', roofLeft: '#2E7D32', roofRight: '#1B5E20', accent: '#81C784', secondary: '#FFE082' },
      { suffix: 'des Glaces', label: 'albâtre blanc et flèches cyan', wallTop: '#FFFFFF', wallLeft: '#DCEAF2', wallRight: '#9EB8C7', roofLeft: '#4DD0E1', roofRight: '#00838F', accent: '#80DEEA', secondary: '#FFFFFF' },
      { suffix: 'd’Améthyste', label: 'marbre clair et toits pourpres', wallTop: '#FAF7FC', wallLeft: '#DCD2E8', wallRight: '#ABA0BF', roofLeft: '#7B1FA2', roofRight: '#4A148C', accent: '#CE93D8', secondary: '#FFE082' },
    ],
  },

  // =========================================================================
  // 3. EAU, LACS & CANAUX (+100 AMÉNAGEMENTS AQUATIQUES · POSE LIBRE & 5 NIV.)
  // =========================================================================
  {
    category: 'water_lakes',
    categoryLabel: 'Eau & Lacs',
    archetypes: [
      { nameBase: 'Carré de Lac', w: 1, h: 1, rotatable: false, maxLevel: 0, minutesPerLevel: 0, isGroundLayer: true, taglinePrefix: 'Pose libre · Eau raccordable bord à bord', descTemplate: 'Tuile d’eau raccordable de nuance {style} pour composer des lacs et rivières sur mesure.' },
      { nameBase: 'Bassin aux Nénuphars', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 10, taglinePrefix: 'Eau fleurie, nénuphars & reflets', descTemplate: 'Carré d’eau paisible aux tons {style} garni de feuilles flottantes et fleurs aquatiques.' },
      { nameBase: 'Jet d’Eau & Cascade', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 12, taglinePrefix: 'Gerbe cristalline & remous lumineux', descTemplate: 'Fontaine aquatique de style {style} animant le centre de vos lacs et canaux.' },
      { nameBase: 'Ponton & Embarcadère', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 14, taglinePrefix: 'Jetée sur pilotis, lanterne & amarrage', descTemplate: 'Ponton élégant d’inspiration {style} s’avançant au-dessus de l’eau claire.' },
      { nameBase: 'Canal Sculpté', w: 1, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 12, taglinePrefix: 'Quais en pierre & courant limpide', descTemplate: 'Tronçon de canal bordé de murets {style} pour traverser vos quartiers.' },
      { nameBase: 'Îlot Paysager', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 20, taglinePrefix: 'Petite île arborée entourée d’eau', descTemplate: 'Charmant îlot naturel de thème {style} émergeant au milieu d’un lagon clair.' },
      { nameBase: 'Barque & Voilier', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 16, taglinePrefix: 'Embarcation amarrée sur eau calme', descTemplate: 'Jolie embarcation de style {style} flottant paisiblement sur votre plan d’eau.' },
      { nameBase: 'Fontaine Monumentale', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 24, taglinePrefix: 'Bassin sculpté à double vasque', descTemplate: 'Grande fontaine d’apparat en {style} projetant des arcs d’eau étincelants.' },
      { nameBase: 'Thermes & Bassin Chaud', w: 3, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 28, taglinePrefix: 'Source thermale, rochers & vapeur', descTemplate: 'Bassin de détente aquatique d’ambiance {style} entouré de pierres chaudes et lanternes.' },
      { nameBase: 'Pavillon sur l’Eau', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 32, taglinePrefix: 'Kiosque lacustre & passerelle', descTemplate: 'Élégant pavillon posé sur pilotis de style {style} au cœur d’un étang miroir.' },
    ],
    styles: [
      { suffix: 'Turquoise Alpin', label: 'turquoise alpin', wallTop: '#4FC3F7', wallLeft: '#29B6F6', wallRight: '#0288D1', roofLeft: '#ECEFF1', roofRight: '#90A4AE', accent: '#4FC3F7', secondary: '#E0F7FA' },
      { suffix: 'Saphir Profond', label: 'bleu saphir profond', wallTop: '#29B6F6', wallLeft: '#0277BD', wallRight: '#01579B', roofLeft: '#CFD8DC', roofRight: '#607D8B', accent: '#29B6F6', secondary: '#B3E5FC' },
      { suffix: 'Émeraude Tropical', label: 'lagon émeraude', wallTop: '#4DD0E1', wallLeft: '#26A69A', wallRight: '#00796B', roofLeft: '#D4A373', roofRight: '#8D6E63', accent: '#4DB6AC', secondary: '#B2DFDB' },
      { suffix: 'Lotus Rose', label: 'eau claire aux lotus roses', wallTop: '#4FC3F7', wallLeft: '#039BE5', wallRight: '#0277BD', roofLeft: '#F48FB1', roofRight: '#C2185B', accent: '#F48FB1', secondary: '#FCE4EC' },
      { suffix: 'Vénitien Doré', label: 'marbre crème et or vénitien', wallTop: '#4DD0E1', wallLeft: '#0097A7', wallRight: '#006064', roofLeft: '#FFE082', roofRight: '#C5A059', accent: '#FFE082', secondary: '#FAF8F3' },
      { suffix: 'Japonais Zen', label: 'étang zen aux carpes koï', wallTop: '#26C6DA', wallLeft: '#00838F', wallRight: '#005662', roofLeft: '#37474F', roofRight: '#1B252B', accent: '#FF7043', secondary: '#8BC34A' },
      { suffix: 'de Source Glaciaire', label: 'eau glaciaire limpide', wallTop: '#81D4FA', wallLeft: '#4FC3F7', wallRight: '#0288D1', roofLeft: '#FFFFFF', roofRight: '#B0BEC5', accent: '#B3E5FC', secondary: '#FFFFFF' },
      { suffix: 'Céleste Étoilé', label: 'bassin miroir nocturne', wallTop: '#5C6BC0', wallLeft: '#283593', wallRight: '#1A237E', roofLeft: '#FFE082', roofRight: '#9A742B', accent: '#7986CB', secondary: '#FFE082' },
      { suffix: 'Champêtre aux Roseaux', label: 'étang naturel aux roseaux', wallTop: '#4DB6AC', wallLeft: '#2E8B7A', wallRight: '#1B5E50', roofLeft: '#A67B53', roofRight: '#6D4C41', accent: '#8BC34A', secondary: '#D7CCC8' },
      { suffix: 'de Corail Azur', label: 'récif clair et sable doré', wallTop: '#80DEEA', wallLeft: '#26C6DA', wallRight: '#0097A7', roofLeft: '#FFAB91', roofRight: '#D84315', accent: '#FF8A65', secondary: '#FFE082' },
    ],
  },

  // =========================================================================
  // 4. POTAGERS, FERMES & JARDINS (+100 CULTURES, VERGERS & BÂTIMENTS RURAUX)
  // =========================================================================
  {
    category: 'gardens_farm',
    categoryLabel: 'Potagers & Fermes',
    archetypes: [
      { nameBase: 'Carré Potager', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 10, taglinePrefix: 'Bac en chêne & récolte généreuse', descTemplate: 'Parcelle de potager soignée dédiée à la culture de {style}.' },
      { nameBase: 'Jardinière Fleurie', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 10, taglinePrefix: 'Massif coloré en bordure de pierre', descTemplate: 'Massif botanique débordant de {style} pour égayer vos sentiers.' },
      { nameBase: 'Espalier & Treillis', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 14, taglinePrefix: 'Palissage en bois & fruits mûrs', descTemplate: 'Ligne de culture verticale en bois garnie de {style}.' },
      { nameBase: 'Pergola Végétale', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 18, taglinePrefix: 'Tonnelle ombragée & fleurs grimpantes', descTemplate: 'Agréable pergola de jardin recouverte de {style}.' },
      { nameBase: 'Mini-Serre Vitrée', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 20, taglinePrefix: 'Verrière lumineuse & semis rares', descTemplate: 'Serre maraîchère baignée de soleil abritant des plants de {style}.' },
      { nameBase: 'Rucher & Prairie', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 14, taglinePrefix: 'Ruches en bois & fleurs mellifères', descTemplate: 'Coin apicole paisible entouré d’une prairie de {style}.' },
      { nameBase: 'Champ Cultivé', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 16, taglinePrefix: 'Sillons fertiles & épis abondants', descTemplate: 'Belle parcelle agricole 2×2 plantée en rangs réguliers de {style}.' },
      { nameBase: 'Jardin Paysager', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 26, taglinePrefix: 'Allées en croix, buis & parterres', descTemplate: 'Grand jardin d’agrément 3×3 composé de massifs de {style}.' },
      { nameBase: 'Remise & Grange', w: 3, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 24, taglinePrefix: 'Charpente rurale & récoltes en caisses', descTemplate: 'Bâtiment de ferme pittoresque entouré de paniers de {style}.' },
      { nameBase: 'Domaine Agricole', w: 4, h: 3, rotatable: true, maxLevel: 5, minutesPerLevel: 34, taglinePrefix: 'Corps de ferme, silo & verger', descTemplate: 'Vaste domaine champêtre spécialisé dans la récolte de {style}.' },
    ],
    styles: [
      { suffix: 'd’Aubergines & Courges', label: 'aubergines violettes et courges', wallTop: '#6D4C41', wallLeft: '#8D6E63', wallRight: '#5D4037', roofLeft: '#A67B53', roofRight: '#6D4C41', accent: '#AB47BC', secondary: '#FFA726' },
      { suffix: 'de Framboises & Mûres', label: 'framboises rubis et mûres', wallTop: '#5D4037', wallLeft: '#795548', wallRight: '#4E342E', roofLeft: '#C62828', roofRight: '#8E0000', accent: '#EC407A', secondary: '#43A047' },
      { suffix: 'de Pivoines Roses', label: 'pivoines roses parfumées', wallTop: '#EFEBE9', wallLeft: '#CFD8DC', wallRight: '#90A4AE', roofLeft: '#F48FB1', roofRight: '#C2185B', accent: '#F48FB1', secondary: '#66BB6A' },
      { suffix: 'de Poivrons & Piments', label: 'poivrons rouges et dorés', wallTop: '#6D4C41', wallLeft: '#A1887F', wallRight: '#6D4C41', roofLeft: '#D47348', roofRight: '#9E3E1C', accent: '#EF5350', secondary: '#FFD54F' },
      { suffix: 'de Myrtilles Bleues', label: 'myrtilles sauvages bleu nuit', wallTop: '#5D4037', wallLeft: '#8D6E63', wallRight: '#4E342E', roofLeft: '#5C6BC0', roofRight: '#283593', accent: '#42A5F5', secondary: '#66BB6A' },
      { suffix: 'de Camomille & Verveine', label: 'camomille blanche et verveine', wallTop: '#795548', wallLeft: '#BCAAA4', wallRight: '#8D6E63', roofLeft: '#8BC34A', roofRight: '#558B2F', accent: '#FFF59D', secondary: '#FFFFFF' },
      { suffix: 'de Safran & Iris', label: 'crocus à safran et iris violets', wallTop: '#6D4C41', wallLeft: '#A67B53', wallRight: '#6D4C41', roofLeft: '#7E57C2', roofRight: '#4527A0', accent: '#9575CD', secondary: '#FF7043' },
      { suffix: 'de Vignes & Raisins', label: 'vignes ensoleillées et grappes', wallTop: '#8D6E63', wallLeft: '#C49A71', wallRight: '#795548', roofLeft: '#D47348', roofRight: '#8D4925', accent: '#8E24AA', secondary: '#9CCC65' },
      { suffix: 'de Pommes & Poires', label: 'pommiers et poiriers fruitiers', wallTop: '#6D4C41', wallLeft: '#A67B53', wallRight: '#5D4037', roofLeft: '#B71C1C', roofRight: '#7F0000', accent: '#EF5350', secondary: '#AED581' },
      { suffix: 'de Tournesols & Colza', label: 'tournesols dorés et fleurs jaunes', wallTop: '#5D4037', wallLeft: '#A67B53', wallRight: '#5D4037', roofLeft: '#F9A825', roofRight: '#C17900', accent: '#FFD54F', secondary: '#66BB6A' },
    ],
  },

  // =========================================================================
  // 5. MAISONS, VILLAGES & MÉTIERS (+100 ÉCHOPPES, MAISONS & ATELIERS)
  // =========================================================================
  {
    category: 'village_crafts',
    categoryLabel: 'Villages & Métiers',
    archetypes: [
      { nameBase: 'Boutique', w: 2, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 18, taglinePrefix: 'Façade vitrée, auvent rayé & enseigne', descTemplate: 'Charmante échoppe de village 2×2 dédiée à {style}.' },
      { nameBase: 'Maison à Colombages', w: 2, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 18, taglinePrefix: 'Poutres apparentes & fenêtres chaudes', descTemplate: 'Demeure traditionnelle 2×2 abritant un artisan de {style}.' },
      { nameBase: 'Atelier d’Artisan', w: 3, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 22, taglinePrefix: 'Grand atelier lumineux & cheminée', descTemplate: 'Atelier chaleureux 3×2 spécialisé dans {style}.' },
      { nameBase: 'Auberge & Café', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 26, taglinePrefix: 'Terrasse animée, lanternes & balcons', descTemplate: 'Lieu de rencontre convivial 3×3 sur le thème de {style}.' },
      { nameBase: 'Chalet de Montagne', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 24, taglinePrefix: 'Rondins de mélèze & balcon fleuri', descTemplate: 'Chalet chaleureux 3×3 d’inspiration {style}.' },
      { nameBase: 'Villa Méditerranéenne', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 26, taglinePrefix: 'Murs ocrés, pergola & cyprès', descTemplate: 'Élégante maison du sud 3×3 consacrée à {style}.' },
      { nameBase: 'Pavillon d’Asie', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 24, taglinePrefix: 'Toit recourbé, shoji & lanterne', descTemplate: 'Pavillon raffiné 3×3 dédié à l’art de {style}.' },
      { nameBase: 'Tour de Guet & Beffroi', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 26, taglinePrefix: 'Haute tour élancée & clocheton', descTemplate: 'Tour de village 2×2 au charme {style} dominant les toits.' },
      { nameBase: 'Moulin Artisanal', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 28, taglinePrefix: 'Tour en pierre, ailes & cour', descTemplate: 'Moulin traditionnel 3×3 au service de {style}.' },
      { nameBase: 'Manoir de Campagne', w: 4, h: 4, rotatable: false, maxLevel: 5, minutesPerLevel: 34, taglinePrefix: 'Demeure noble, lucarnes & jardin', descTemplate: 'Vaste manoir 4×4 reflétant le savoir-faire de {style}.' },
    ],
    styles: [
      { suffix: 'du Pâtissier', label: 'la pâtisserie fine', wallTop: '#FFF8F0', wallLeft: '#F5E4D6', wallRight: '#D4BEA9', roofLeft: '#EC407A', roofRight: '#AD1457', accent: '#F48FB1', secondary: '#FFE082' },
      { suffix: 'du Fromager', label: 'la fromagerie alpine', wallTop: '#FFFDF5', wallLeft: '#EFE6CC', wallRight: '#C9BC9C', roofLeft: '#D47348', roofRight: '#964020', accent: '#FFD54F', secondary: '#8D6E63' },
      { suffix: 'de l’Horloger', label: 'l’horlogerie de précision', wallTop: '#F0F4F8', wallLeft: '#CFD8DC', wallRight: '#90A4AE', roofLeft: '#37474F', roofRight: '#1C262B', accent: '#FFE082', secondary: '#4FC3F7' },
      { suffix: 'du Chocolatier', label: 'la chocolaterie artisanale', wallTop: '#FBF3EC', wallLeft: '#E0C7B5', wallRight: '#B3937D', roofLeft: '#6D4C41', roofRight: '#3E2723', accent: '#D4A373', secondary: '#FFE082' },
      { suffix: 'du Parfumeur', label: 'la parfumerie florale', wallTop: '#FAF5FC', wallLeft: '#E6D8F2', wallRight: '#BDABD1', roofLeft: '#7E57C2', roofRight: '#4527A0', accent: '#CE93D8', secondary: '#F8BBD0' },
      { suffix: 'du Verrier', label: 'la verrerie soufflée', wallTop: '#F2FAFC', wallLeft: '#CFE8EE', wallRight: '#96BDC7', roofLeft: '#0288D1', roofRight: '#01579B', accent: '#4DD0E1', secondary: '#FFE082' },
      { suffix: 'du Relieur', label: 'la reliure et calligraphie', wallTop: '#F7F3EA', wallLeft: '#DED4C1', wallRight: '#B3A68E', roofLeft: '#2E7D32', roofRight: '#1B5E20', accent: '#81C784', secondary: '#C5A059' },
      { suffix: 'du Tisserand', label: 'le tissage et la soierie', wallTop: '#FFF5F2', wallLeft: '#EBD3CC', wallRight: '#C4A59C', roofLeft: '#C62828', roofRight: '#8E0000', accent: '#FF8A80', secondary: '#FFE082' },
      { suffix: 'de l’Herboriste', label: 'l’herboristerie naturelle', wallTop: '#F4F8F0', wallLeft: '#D6E3CB', wallRight: '#A7BA99', roofLeft: '#4E7A38', roofRight: '#2D4D1E', accent: '#9CCC65', secondary: '#FFF59D' },
      { suffix: 'du Cartographe', label: 'la cartographie céleste', wallTop: '#F2F5FA', wallLeft: '#D1DAE8', wallRight: '#9FAEC4', roofLeft: '#283593', roofRight: '#141B52', accent: '#90CAF9', secondary: '#FFE082' },
    ],
  },

  // =========================================================================
  // 6. BANCS, PARCS & LOISIRS (+100 MOBILIERS, JEUX & ÉQUIPEMENTS DE PARC)
  // =========================================================================
  {
    category: 'furniture_parks',
    categoryLabel: 'Bancs & Parcs',
    archetypes: [
      { nameBase: 'Banc de Parc', w: 1, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 10, taglinePrefix: 'Assise élégante pour promeneurs', descTemplate: 'Joli banc de parc finition {style} invitant à la contemplation.' },
      { nameBase: 'Réverbère & Lanterne', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 10, taglinePrefix: 'Halo lumineux chaleureux', descTemplate: 'Lampadaire décoratif de style {style} éclairant vos allées.' },
      { nameBase: 'Table de Pique-Nique', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 12, taglinePrefix: 'Table conviviale & parasol', descTemplate: 'Espace pique-nique accueillant habillé de {style}.' },
      { nameBase: 'Balançoire & Hamac', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 12, taglinePrefix: 'Coin détente suspendu au grand air', descTemplate: 'Installation de repos plein air de style {style}.' },
      { nameBase: 'Kiosque & Stand', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 12, taglinePrefix: 'Petit kiosque animé de promenade', descTemplate: 'Kiosque de parc pittoresque aux finitions {style}.' },
      { nameBase: 'Guirlande & Arceau', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 12, taglinePrefix: 'Poteaux lumineux & fanions', descTemplate: 'Guirlande festive suspendue de thème {style}.' },
      { nameBase: 'Feu de Veillée', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 16, taglinePrefix: 'Foyer convivial & rondins assis', descTemplate: 'Aire de veillée chaleureuse aménagée en {style}.' },
      { nameBase: 'Aire de Jeux & Échecs', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 18, taglinePrefix: 'Plateau ludique de jardin', descTemplate: 'Espace de loisir plein air 2×2 d’esthétique {style}.' },
      { nameBase: 'Scène & Kiosque Musical', w: 3, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 26, taglinePrefix: 'Estrade, coupole & éclairages', descTemplate: 'Pavillon de musique et spectacles 3×2 de style {style}.' },
      { nameBase: 'Manège & Montgolfière', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 32, taglinePrefix: 'Attraction féerique lumineuse', descTemplate: 'Grande attraction festive 3×3 habillée de {style}.' },
    ],
    styles: [
      { suffix: 'Chêne & Fer Forgé', label: 'chêne verni et fer forgé', wallTop: '#D4A373', wallLeft: '#A67B53', wallRight: '#6D4C41', roofLeft: '#37474F', roofRight: '#1C262B', accent: '#FFE082', secondary: '#C49A71' },
      { suffix: 'Marbre & Dorures', label: 'marbre blanc et or', wallTop: '#FFFFFF', wallLeft: '#E0E6EA', wallRight: '#B0BEC5', roofLeft: '#FFE082', roofRight: '#C5A059', accent: '#FFE082', secondary: '#FFFFFF' },
      { suffix: 'Parisien Émeraude', label: 'fonte vert parisien', wallTop: '#E8F5E9', wallLeft: '#43A047', wallRight: '#1B5E20', roofLeft: '#2E7D32', roofRight: '#124016', accent: '#81C784', secondary: '#FFF59D' },
      { suffix: 'Bohème Pastel', label: 'bois blanchi et toile rose', wallTop: '#FFF5F8', wallLeft: '#F8BBD0', wallRight: '#EC407A', roofLeft: '#F48FB1', roofRight: '#AD1457', accent: '#F48FB1', secondary: '#FFF59D' },
      { suffix: 'Bord de Mer', label: 'bois flotté et rayures azur', wallTop: '#F0F9FF', wallLeft: '#81D4FA', wallRight: '#0288D1', roofLeft: '#29B6F6', roofRight: '#0277BD', accent: '#4FC3F7', secondary: '#FFFFFF' },
      { suffix: 'Japonais Bambou', label: 'bambou doré et laque rouge', wallTop: '#F1F8E9', wallLeft: '#AED581', wallRight: '#689F38', roofLeft: '#E53935', roofRight: '#9A0007', accent: '#EF5350', secondary: '#AED581' },
      { suffix: 'Fête Foraine', label: 'rayures carmin et crème', wallTop: '#FFFDF7', wallLeft: '#EF5350', wallRight: '#B71C1C', roofLeft: '#E53935', roofRight: '#9A0007', accent: '#FFE082', secondary: '#EF5350' },
      { suffix: 'Féerique Lavande', label: 'fer clair et fleurs de lavande', wallTop: '#F5F0FA', wallLeft: '#CE93D8', wallRight: '#7B1FA2', roofLeft: '#9575CD', roofRight: '#512DA8', accent: '#CE93D8', secondary: '#FFF59D' },
      { suffix: 'Alpin en Mélèze', label: 'bois brut montagnard', wallTop: '#E6CCB2', wallLeft: '#B08968', wallRight: '#7F5539', roofLeft: '#5D4037', roofRight: '#3E2723', accent: '#FFAB91', secondary: '#FFE082' },
      { suffix: 'Nocturne Stellaire', label: 'bleu nuit et ampoules d’or', wallTop: '#E8EAF6', wallLeft: '#3949AB', wallRight: '#1A237E', roofLeft: '#283593', roofRight: '#11184F', accent: '#FFE082', secondary: '#80DEEA' },
    ],
  },

  // =========================================================================
  // 7. CHEMINS, CLÔTURES & PONTS (+100 DALLAGES, HAIES, MURETS, PORTAILS & PONTS)
  // =========================================================================
  {
    category: 'paths_walls',
    categoryLabel: 'Chemins & Clôtures',
    archetypes: [
      { nameBase: 'Dallage de Sol', w: 1, h: 1, rotatable: false, maxLevel: 0, minutesPerLevel: 0, isGroundLayer: true, taglinePrefix: 'Pose libre · Revêtement raccordable', descTemplate: 'Dalle de sol raccordable en {style} pour composer places et avenues.' },
      { nameBase: 'Mosaïque de Place', w: 1, h: 1, rotatable: false, maxLevel: 0, minutesPerLevel: 0, isGroundLayer: true, taglinePrefix: 'Pose libre · Motif géométrique', descTemplate: 'Carreau artistique décoratif en {style} pour vos esplanades.' },
      { nameBase: 'Clôture Basse', w: 1, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 10, taglinePrefix: 'Barrière modulable & poteaux', descTemplate: 'Clôture élégante en {style} pour délimiter jardins et sentiers.' },
      { nameBase: 'Haie Sculptée', w: 1, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 10, taglinePrefix: 'Buis taillé & touches florales', descTemplate: 'Haie paysagère géométrique assortie à {style}.' },
      { nameBase: 'Muret & Rempart', w: 1, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 12, taglinePrefix: 'Mur d’enceinte travaillé', descTemplate: 'Muret architectural robuste en {style}.' },
      { nameBase: 'Pilier d’Angle', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 10, taglinePrefix: 'Colonne d’entrée & lanterne', descTemplate: 'Pilier de ponctuation sculpté en {style}.' },
      { nameBase: 'Portail & Arche', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 16, taglinePrefix: 'Passage monumental encadré', descTemplate: 'Beau portail d’entrée 2×1 réalisé en {style}.' },
      { nameBase: 'Passerelle Cintrée', w: 2, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 16, taglinePrefix: 'Petit pont arqué à balustrades', descTemplate: 'Pont gracieux 2×1 en {style} pour franchir vos lacs et ruisseaux.' },
      { nameBase: 'Pont Couvert', w: 3, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 20, taglinePrefix: 'Pont abrité sous charpente', descTemplate: 'Pittoresque pont couvert 3×1 d’architecture {style}.' },
      { nameBase: 'Viaduc à Arches', w: 4, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 26, taglinePrefix: 'Grand pont monumental à 3 arches', descTemplate: 'Viaduc majestueux 4×2 bâti en {style} avec lanternes.' },
    ],
    styles: [
      { suffix: 'Marbre Blanc', label: 'marbre blanc veiné', wallTop: '#FFFFFF', wallLeft: '#E6EAEE', wallRight: '#B8C4CC', roofLeft: '#FFE082', roofRight: '#C5A059', accent: '#FFE082', secondary: '#FFFFFF' },
      { suffix: 'Brique Terracotta', label: 'brique rouge chaleureuse', wallTop: '#D47348', wallLeft: '#BD5D34', wallRight: '#8E3E1C', roofLeft: '#E69A73', roofRight: '#9E4722', accent: '#FFAB91', secondary: '#F5E4D0' },
      { suffix: 'Ardoise Bleue', label: 'ardoise gris-bleu', wallTop: '#78909C', wallLeft: '#546E7A', wallRight: '#37474F', roofLeft: '#90A4AE', roofRight: '#455A64', accent: '#90CAF9', secondary: '#CFD8DC' },
      { suffix: 'Pierre Blonde', label: 'travertin doré du sud', wallTop: '#F2E5C9', wallLeft: '#DFCBAA', wallRight: '#B59E7A', roofLeft: '#E6C98B', roofRight: '#A6884E', accent: '#FFE082', secondary: '#FAF5E8' },
      { suffix: 'Chêne Rustique', label: 'bois de chêne naturel', wallTop: '#C49A71', wallLeft: '#A67B53', wallRight: '#6D4C41', roofLeft: '#8D6E63', roofRight: '#4E342E', accent: '#D4A373', secondary: '#FFE082' },
      { suffix: 'Granit Rose', label: 'granit rose taillé', wallTop: '#EED6D3', wallLeft: '#D6B1AC', wallRight: '#A8827D', roofLeft: '#C4918B', roofRight: '#875B56', accent: '#F8BBD0', secondary: '#FFE082' },
      { suffix: 'Jade & Bambou', label: 'pierre jade et bambou', wallTop: '#C8E6C9', wallLeft: '#81C784', wallRight: '#388E3C', roofLeft: '#66BB6A', roofRight: '#2E7D32', accent: '#8BC34A', secondary: '#FFE082' },
      { suffix: 'Fer Forgé Royal', label: 'fer forgé noir et pointes d’or', wallTop: '#455A64', wallLeft: '#263238', wallRight: '#10181C', roofLeft: '#FFE082', roofRight: '#C5A059', accent: '#FFE082', secondary: '#CFD8DC' },
      { suffix: 'Gravier Zen', label: 'gravier clair et galets', wallTop: '#F5F7F8', wallLeft: '#DCE2E6', wallRight: '#A8B5BD', roofLeft: '#607D8B', roofRight: '#37474F', accent: '#80DEEA', secondary: '#FFFFFF' },
      { suffix: 'Saphir & Or', label: 'pierre nuit et filets d’or', wallTop: '#263B59', wallLeft: '#1A2B42', wallRight: '#0F1B2B', roofLeft: '#FFE082', roofRight: '#C5A059', accent: '#4FC3F7', secondary: '#FFE082' },
    ],
  },

  // =========================================================================
  // 8. STATUES, ART & MONUMENTS (+100 SCULPTURES, OBÉLISQUES & SANCTUAIRES)
  // =========================================================================
  {
    category: 'monuments_art',
    categoryLabel: 'Statues & Art',
    archetypes: [
      { nameBase: 'Obélisque Gravé', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 12, taglinePrefix: 'Haute stèle élancée & pointe brillante', descTemplate: 'Obélisque commémoratif sculpté en {style}.' },
      { nameBase: 'Pilier Cristallin', w: 1, h: 1, rotatable: false, maxLevel: 5, minutesPerLevel: 14, taglinePrefix: 'Cristal flottant cerclé sur socle', descTemplate: 'Balise artistique lumineuse réalisée en {style}.' },
      { nameBase: 'Statue Gardienne', w: 1, h: 1, rotatable: true, maxLevel: 5, minutesPerLevel: 14, taglinePrefix: 'Sculpture noble sur piédestal', descTemplate: 'Statue emblématique façonnée en {style} pour orner vos places.' },
      { nameBase: 'Cadran & Astrolabe', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 20, taglinePrefix: 'Sphère armillaire & anneaux célestes', descTemplate: 'Sculpture astronomique 2×2 ciselée en {style}.' },
      { nameBase: 'Sculpture Totem', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 22, taglinePrefix: 'Figure majestueuse sur marbre', descTemplate: 'Grande œuvre sculpturale 2×2 en {style} entourée de massifs.' },
      { nameBase: 'Beffroi à Cloche', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 24, taglinePrefix: 'Cloche monumentale sous toit courbé', descTemplate: 'Pavillon de cloche cérémonielle 2×2 en {style}.' },
      { nameBase: 'Cercle Runique', w: 2, h: 2, rotatable: false, maxLevel: 5, minutesPerLevel: 22, taglinePrefix: 'Monolithes gravés & halo mystique', descTemplate: 'Cercle sacré 2×2 de pierres dressées en {style}.' },
      { nameBase: 'Colonnade Antique', w: 3, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 26, taglinePrefix: 'Colonnes cannelées & fronton d’art', descTemplate: 'Galerie sculpturale 3×2 d’inspiration {style}.' },
      { nameBase: 'Rotonde des Muses', w: 3, h: 3, rotatable: false, maxLevel: 5, minutesPerLevel: 30, taglinePrefix: 'Coupole ouverte sur 6 colonnes', descTemplate: 'Rotonde artistique 3×3 en {style} abritant une statue centrale.' },
      { nameBase: 'Arc de Triomphe', w: 4, h: 2, rotatable: true, maxLevel: 5, minutesPerLevel: 40, taglinePrefix: 'Arche triomphale & bas-reliefs', descTemplate: 'Monument triomphal 4×2 sculpté en {style} pour vos grandes avenues.' },
    ],
    styles: [
      { suffix: 'd’Or Pur', label: 'bronze doré et marbre blanc', wallTop: '#FFFDF7', wallLeft: '#E6DFD1', wallRight: '#BFB5A2', roofLeft: '#FFE082', roofRight: '#C5A059', accent: '#FFE082', secondary: '#FFF5CC' },
      { suffix: 'de Marbre Blanc', label: 'marbre de Carrare immaculé', wallTop: '#FFFFFF', wallLeft: '#E3E8EC', wallRight: '#B0BEC5', roofLeft: '#FAF8F3', roofRight: '#CFD8DC', accent: '#FFFFFF', secondary: '#FFE082' },
      { suffix: 'de Jade Vert', label: 'jade impérial translucide', wallTop: '#E8F5E9', wallLeft: '#81C784', wallRight: '#2E7D32', roofLeft: '#69F0AE', roofRight: '#00A152', accent: '#69F0AE', secondary: '#FFE082' },
      { suffix: 'de Cristal Cyan', label: 'cristal boréal luminescent', wallTop: '#E0F7FA', wallLeft: '#80DEEA', wallRight: '#0097A7', roofLeft: '#4DD0E1', roofRight: '#006064', accent: '#4DD0E1', secondary: '#E0F7FA' },
      { suffix: 'd’Améthyste', label: 'quartz améthyste et or', wallTop: '#F3E5F5', wallLeft: '#CE93D8', wallRight: '#6A1B9A', roofLeft: '#BA68C8', roofRight: '#4A148C', accent: '#CE93D8', secondary: '#FFE082' },
      { suffix: 'de Bronze Patiné', label: 'bronze antique vert-de-gris', wallTop: '#E0F2F1', wallLeft: '#80CBC4', wallRight: '#00695C', roofLeft: '#4DB6AC', roofRight: '#004D40', accent: '#4DB6AC', secondary: '#FFE082' },
      { suffix: 'd’Obsidienne', label: 'obsidienne polie et filets d’or', wallTop: '#B0BEC5', wallLeft: '#455A64', wallRight: '#1C262B', roofLeft: '#37474F', roofRight: '#10181C', accent: '#FFE082', secondary: '#FF7043' },
      { suffix: 'de Quartz Rose', label: 'quartz rose et albâtre', wallTop: '#FFF0F5', wallLeft: '#F8BBD0', wallRight: '#C2185B', roofLeft: '#F48FB1', roofRight: '#880E4F', accent: '#F48FB1', secondary: '#FFF59D' },
      { suffix: 'de Saphir Royal', label: 'lapis-lazuli et laiton', wallTop: '#E8EAF6', wallLeft: '#5C6BC0', wallRight: '#1A237E', roofLeft: '#3949AB', roofRight: '#0D133D', accent: '#64B5F6', secondary: '#FFE082' },
      { suffix: 'de Grès Solaire', label: 'grès ambré et or solaire', wallTop: '#FFF8E1', wallLeft: '#E6C27A', wallRight: '#A67C32', roofLeft: '#FFB74D', roofRight: '#E65100', accent: '#FFD54F', secondary: '#FFF59D' },
    ],
  },
];

export const EXTRA_800_STRUCTURES: StructureDefinition[] = [];
export const EXTRA_800_BLUEPRINTS: Record<string, Extra800Blueprint> = {};

let runningIndex = 163;
for (const spec of CATEGORY_SPECS) {
  let numInCat = 1;
  for (let aIdx = 0; aIdx < spec.archetypes.length; aIdx++) {
    const arch = spec.archetypes[aIdx];
    for (let sIdx = 0; sIdx < spec.styles.length; sIdx++) {
      const st = spec.styles[sIdx];
      const id: Extra800StructureId = `x8_${spec.category}_${numInCat}`;

      // Keep every buildable minutesPerLevel strictly even for clean 6-choice timers!
      const rawMins = arch.maxLevel === 0 ? 0 : Math.max(10, arch.minutesPerLevel + (st.timeDelta ?? 0) + (sIdx % 3 === 2 ? 2 : 0));
      const evenMins = arch.maxLevel === 0 ? 0 : rawMins - (rawMins % 2);

      EXTRA_800_STRUCTURES.push({
        id,
        index: runningIndex++,
        name: `${arch.nameBase} ${st.suffix}`,
        category: spec.category,
        categoryLabel: spec.categoryLabel,
        width: arch.w,
        height: arch.h,
        rotatable: arch.rotatable,
        isGroundLayer: arch.isGroundLayer,
        maxLevel: arch.maxLevel,
        minutesPerLevel: evenMins,
        tagline: `${arch.taglinePrefix} · ${st.label}`,
        description: arch.descTemplate.replace('{style}', st.label),
        accentColor: st.accent,
      });

      EXTRA_800_BLUEPRINTS[id] = {
        category: spec.category,
        archetype: aIdx,
        styleIndex: sIdx,
        width: arch.w,
        height: arch.h,
        wallTop: st.wallTop,
        wallLeft: st.wallLeft,
        wallRight: st.wallRight,
        roofLeft: st.roofLeft,
        roofRight: st.roofRight,
        accent: st.accent,
        secondary: st.secondary,
        isGroundLayer: arch.isGroundLayer,
        seed: aIdx * 31 + sIdx * 17 + runningIndex,
      };

      numInCat++;
    }
  }
}
