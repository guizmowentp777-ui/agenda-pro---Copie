import type { Extra100StructureId } from '../data/extraCatalog100';
import type { Extra800StructureId } from '../data/extraCatalog800';

export const GRID_SIZE = 100;
export const TOTAL_TILES = GRID_SIZE * GRID_SIZE; // 10 000 cases

export type SpeciesId =
  // 14 original species
  | 'oak'
  | 'pine'
  | 'sakura'
  | 'maple'
  | 'willow'
  | 'ginkgo'
  | 'jacaranda'
  | 'bonsai'
  | 'baobab'
  | 'palm'
  | 'birch'
  | 'sequoia'
  | 'treehouse'
  | 'crystal'
  // 20 new species (total = 34!)
  | 'cypress'
  | 'olive'
  | 'orange_tree'
  | 'lemon_tree'
  | 'magnolia'
  | 'flamboyant'
  | 'wisteria'
  | 'bamboo'
  | 'dragon_blood'
  | 'cedar'
  | 'peach_blossom'
  | 'eucalyptus'
  | 'coral_tree'
  | 'crimson_maple'
  | 'snow_pine'
  | 'lantern_tree'
  | 'amethyst_tree'
  | 'emerald_tree'
  | 'nebula_tree'
  | 'phoenix_tree'
  // 10 famous small flowers (25 min total = 5 levels × 5 min!)
  | 'flower_tulip'
  | 'flower_rose'
  | 'flower_sunflower'
  | 'flower_lavender'
  | 'flower_daisy'
  | 'flower_poppy'
  | 'flower_lily'
  | 'flower_orchid'
  | 'flower_hydrangea'
  | 'flower_daffodil'
  // 6 legendary special carnivorous plants (3h30 to 7h30 total on 5 levels!)
  | 'carniv_venus'
  | 'carniv_nepenthes'
  | 'carniv_sundew'
  | 'carniv_cobra'
  | 'carniv_abyssal'
  | 'carniv_titan';

export type StructureId =
  // Paths & Ambiance (1x1)
  | 'stone_path'
  | 'wood_path'
  | 'bench'
  | 'lamp_post'
  | 'planter'
  | 'stone_wall'
  | 'brazier'
  // Stone, Water & Gardens
  | 'well'
  | 'obelisk'
  | 'stone_arch'
  | 'wood_bridge'
  | 'torii_gate'
  | 'fountain'
  | 'ruins'
  | 'waterfall'
  | 'statue'
  | 'rune_circle'
  | 'zen_pond'
  | 'amphitheater'
  | 'hedge_maze'
  | 'vineyard_estate'
  | 'roman_baths'
  | 'grand_viaduct'
  | 'harbor_pier'
  // Tall Buildings, Towers & Pavilions
  | 'gazebo'
  | 'windmill'
  | 'observatory'
  | 'clock_tower'
  | 'bandstand'
  | 'alpine_chalet'
  | 'wizard_tower'
  | 'watermill'
  | 'crystal_spire'
  | 'greenhouse'
  | 'orangery'
  | 'tea_pavilion'
  | 'pagoda'
  | 'lighthouse'
  | 'manor'
  | 'planetarium'
  | 'botanical_dome'
  | 'monastery'
  | 'grand_market'
  | 'sun_temple'
  // Wonders (8x8 -> 15x15)
  | 'grand_library'
  | 'royal_castle'
  | 'hanging_gardens'
  | 'royal_opera'
  | 'grand_university'
  | 'cathedral'
  | 'imperial_palace'
  | 'my_reality_citadel'
  // 10 Colossal Specials (20x20, >7h each on 5 levels!)
  | 'special_atlantis'
  | 'special_capitol'
  | 'special_sky_fortress'
  | 'special_kyoto_sanctuary'
  | 'special_colosseum'
  | 'special_galactic_obs'
  | 'special_golden_pyramid'
  | 'special_crystal_palace'
  | 'special_world_tree'
  | 'special_my_reality_empire'
  // +100 New Structures (Lakes, Potagers, Villages, Parks, Paths & Art!)
  | Extra100StructureId
  // +800 New Structures (+100 per category across all 8 categories!)
  | Extra800StructureId;

export type StructureCategory =
  | 'specials'
  | 'wonders'
  | 'water_lakes'
  | 'gardens_farm'
  | 'village_crafts'
  | 'furniture_parks'
  | 'paths_walls'
  | 'monuments_art';

export type GrowthLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface BuildSessionLog {
  id: string;
  task: string;
  durationSeconds: number;
  completedAt: string; // ISO string
  fromLevel: number;
  toLevel: number;
}

export type TreeSessionLog = BuildSessionLog;

export interface PlantedTree {
  id: string;
  x: number; // 0..99
  y: number; // 0..99
  speciesId: SpeciesId;
  growthLevel: GrowthLevel; // 1..5
  /** Partial focus minutes accumulated toward the next growth level */
  progressMinutes: number;
  plantedAt: string;
  updatedAt: string;
  isWithered?: boolean;
  sessions: BuildSessionLog[];
}

export interface PlacedStructure {
  id: string;
  x: number; // Origin tile X (0..99)
  y: number; // Origin tile Y (0..99)
  structureId: StructureId;
  rotation: 0 | 1;
  /** Construction level: 0 = Chantier/Fondations, 1..5 = construction -> completed at 5/5 */
  level: number;
  /** Partial focus minutes accumulated toward the next construction level */
  progressMinutes: number;
  placedAt: string;
  updatedAt: string;
  sessions: BuildSessionLog[];
}

export interface StructureDefinition {
  id: StructureId;
  index: number;
  name: string;
  category: StructureCategory;
  categoryLabel: string;
  width: number;
  height: number;
  rotatable: boolean;
  isGroundLayer?: boolean;
  /** Always 5 for all buildings, wonders & specials (0 only for instant free ground paths) */
  maxLevel: number;
  /** Exact focus minutes required to gain +1 level out of 5 */
  minutesPerLevel: number;
  tagline: string;
  description: string;
  accentColor: string;
}

export type InventoryItem =
  | {
      id: string;
      kind: 'tree';
      speciesId: SpeciesId;
      growthLevel: GrowthLevel;
      progressMinutes: number;
      storedAt: string;
      sessions: BuildSessionLog[];
    }
  | {
      id: string;
      kind: 'structure';
      structureId: StructureId;
      rotation: 0 | 1;
      level: number;
      progressMinutes: number;
      storedAt: string;
      sessions: BuildSessionLog[];
    };

export type PlacementTool =
  | { kind: 'tree'; speciesId: SpeciesId }
  | { kind: 'structure'; structureId: StructureId; rotation: 0 | 1 }
  | { kind: 'move_tree'; sourceKey: string; tree: PlantedTree }
  | { kind: 'move_structure'; sourceId: string; structure: PlacedStructure; rotation: 0 | 1 }
  | { kind: 'place_inventory'; item: InventoryItem; rotation: 0 | 1 }
  | null;

export interface GlobalSessionEntry {
  id: string;
  targetKind: 'tree' | 'structure';
  targetId: string;
  x: number;
  y: number;
  speciesId?: SpeciesId;
  structureId?: StructureId;
  task: string;
  durationSeconds: number;
  completedAt: string;
  fromLevel: number;
  toLevel: number;
}

export interface ActiveSession {
  targetKind: 'tree' | 'structure';
  targetKey: string;
  x: number;
  y: number;
  footprintW: number;
  footprintH: number;
  speciesId?: SpeciesId;
  structureId?: StructureId;
  displayName: string;
  task: string;
  durationSeconds: number;
  /** Equivalent focus minutes credited upon completion (in Demo 5s mode = 1 full level!) */
  creditedMinutes: number;
  startedAt: number;
  endsAt: number;
  fromLevel: number;
  targetLevel: number;
  maxLevel: number;
  levelsGained: number;
  minutesPerLevel: number;
  isDemo: boolean;
}

export type AtmosphereMode = 'day' | 'sunset' | 'night' | 'aurora';
export type WeatherMode = 'clear' | 'petals' | 'rain' | 'snow';

export interface ForestPersistedState {
  version: 1 | 2 | 3 | 4 | 5;
  trees: Record<string, PlantedTree>;
  structures: Record<string, PlacedStructure>;
  /** Finished trees, flowers & structures stashed safely in the player's personal reserve */
  inventory: InventoryItem[];
  totalFocusSeconds: number;
  sessionHistory: GlobalSessionEntry[];
  soundEnabled: boolean;
  /** Visual lighting mood on the canvas (day / golden hour / starry night / polar aurora) */
  atmosphere?: AtmosphereMode;
  /** Live weather particle overlay (clear / drifting petals / gentle rain / alpine snow) */
  weather?: WeatherMode;
  /** Daily focus goal in minutes for the Domain Journal ring */
  dailyGoalMinutes?: number;
}

export interface SpeciesDefinition {
  id: SpeciesId;
  index: number;
  name: string;
  latinName: string;
  tagline: string;
  description: string;
  rarity: 'Classique' | 'Remarquable' | 'Rare' | 'Légendaire';
  /** True for the 10 small famous flowers (25 min full evolution) */
  isFlower?: boolean;
  /** True for the 6 special multi-hour legendary carnivorous plants */
  isCarnivorous?: boolean;
  accentColor: string;
  seedColor: string;
  seedHighlight: string;
  canopyColors: [string, string, string];
  trunkColor: string;
  /** Exact focus minutes required to gain +1 level (5 full levels from 0/5 -> 5/5) */
  minutesPerLevel: number;
}

export interface DurationPreset {
  id: string;
  label: string;
  shortLabel: string;
  seconds: number;
  creditedMinutes: number;
  /** How many levels this choice represents (0.5, 1, 2, 3, 4, or 5) */
  steps?: number;
  isHalfStep?: boolean;
  isDemo?: boolean;
  isRecommended?: boolean;
}

export interface EvolutionEvent {
  id: string;
  targetKind: 'tree' | 'structure';
  targetKey: string;
  x: number;
  y: number;
  speciesId?: SpeciesId;
  structureId?: StructureId;
  displayName: string;
  fromLevel: number;
  toLevel: number;
  maxLevel: number;
  levelsGained: number;
  progressPercent: number;
  task: string;
  durationSeconds: number;
  reachedMax: boolean;
  timestamp: number;
}

export type OccupancyEntry =
  | { kind: 'tree'; key: string; tree: PlantedTree }
  | { kind: 'structure'; id: string; structure: PlacedStructure };

export function tileKey(x: number, y: number): string {
  return `${x},${y}`;
}

/**
 * Pure helper computing exact level progression for any Tree or Structure given a chosen duration.
 */
export function computeLevelOutcome(
  currentLevel: number,
  maxLevel: number,
  currentProgressMinutes: number,
  minutesPerLevel: number,
  creditedMinutes: number
): {
  nextLevel: number;
  levelsGained: number;
  nextProgressMinutes: number;
  progressPercent: number;
  minutesRemainingForNext: number;
  reachedMax: boolean;
} {
  if (currentLevel >= maxLevel || minutesPerLevel <= 0) {
    return {
      nextLevel: maxLevel,
      levelsGained: 0,
      nextProgressMinutes: 0,
      progressPercent: 100,
      minutesRemainingForNext: 0,
      reachedMax: true,
    };
  }

  const totalPool = currentProgressMinutes + creditedMinutes;
  const rawGained = Math.floor((totalPool + 1e-6) / minutesPerLevel);
  const nextLevel = Math.min(maxLevel, currentLevel + rawGained);
  const levelsGained = nextLevel - currentLevel;
  const reachedMax = nextLevel >= maxLevel;
  const nextProgressMinutes = reachedMax
    ? 0
    : Math.max(0, totalPool - rawGained * minutesPerLevel);
  const progressPercent = reachedMax
    ? 100
    : Math.min(99, Math.round((nextProgressMinutes / minutesPerLevel) * 100));
  const minutesRemainingForNext = reachedMax
    ? 0
    : Math.max(0.5, Math.round((minutesPerLevel - nextProgressMinutes) * 2) / 2);

  return {
    nextLevel,
    levelsGained,
    nextProgressMinutes,
    progressPercent,
    minutesRemainingForNext,
    reachedMax,
  };
}
