import { STRUCTURES_MAP } from './structures';
import { getEffectiveFootprint } from '../engine/isoMath';
import {
  GRID_SIZE,
  tileKey,
  type BuildSessionLog,
  type ForestPersistedState,
  type GlobalSessionEntry,
  type GrowthLevel,
  type PlacedStructure,
  type PlantedTree,
  type SpeciesId,
  type StructureId,
} from '../types/forest';

interface SampleTreePlacement {
  x: number;
  y: number;
  speciesId: SpeciesId;
  growthLevel: GrowthLevel;
}

interface SampleStructurePlacement {
  x: number;
  y: number;
  structureId: StructureId;
  rotation?: 0 | 1;
  level?: number;
}

const SAMPLE_TASKS = [
  'Stratégie produit & feuille de route Q4',
  'Architecture moteur isométrique — Deep Work',
  'Revue financière & budget annuel',
  'Rédaction du mémo exécutif',
  'Design de l’expérience utilisateur',
  'Préparation du comité de direction',
  'Analyse concurrentielle approfondie',
  'Optimisation GPU 60 FPS & sprites',
  'Veille technologique & synthèse',
  'Planification des objectifs trimestriels',
];

/**
 * Grand 100×100 showcase estate centered around (50, 50), displaying:
 *  - Colossal 20×20 Specials (finished + active construction site)
 *  - Tall towers, pavilions, harbors, watermills & wonders
 *  - Huge 32×32 empty South-East clearing ready for your own 20×20 Specials!
 */
const CURATED_STRUCTURES: SampleStructurePlacement[] = [
  // === 3 COLOSSAL 20×20 SPECIALS ===
  { x: 10, y: 10, structureId: 'special_my_reality_empire' }, // 20×20 North-West Ultimate Metropolis!
  { x: 66, y: 10, structureId: 'special_kyoto_sanctuary' }, // 20×20 North-East Kyoto Sanctuary!
  { x: 10, y: 64, structureId: 'special_world_tree', level: 2 }, // 20×20 South-West Yggdrasil active build (2/5)!

  // === WONDERS & LARGE BUILDINGS AROUND CENTRAL AVENUES ===
  { x: 36, y: 14, structureId: 'royal_castle' }, // 8×8
  { x: 52, y: 14, structureId: 'grand_library' }, // 8×8
  { x: 34, y: 66, structureId: 'royal_opera' }, // 8×6
  { x: 46, y: 68, structureId: 'sun_temple' }, // 6×6
  { x: 34, y: 36, structureId: 'botanical_dome' }, // 6×6
  { x: 58, y: 36, structureId: 'planetarium' }, // 5×5
  { x: 34, y: 54, structureId: 'hedge_maze' }, // 5×5
  { x: 56, y: 56, structureId: 'harbor_pier' }, // 5×4
  { x: 64, y: 46, structureId: 'roman_baths' }, // 5×4
  { x: 42, y: 34, structureId: 'pagoda' }, // 4×4
  { x: 52, y: 34, structureId: 'lighthouse' }, // 4×4
  { x: 42, y: 58, structureId: 'amphitheater' }, // 4×4
  { x: 52, y: 58, structureId: 'vineyard_estate' }, // 4×4

  // === HEART PLAZA AROUND (49..51, 49..51) ===
  { x: 49, y: 49, structureId: 'fountain' }, // 2×2 Central Fountain
  { x: 44, y: 44, structureId: 'clock_tower' }, // 3×3 Golden Clock Tower
  { x: 53, y: 44, structureId: 'wizard_tower' }, // 3×3 Alchemist Tower
  { x: 44, y: 53, structureId: 'watermill' }, // 3×3 Watermill
  { x: 53, y: 52, structureId: 'crystal_spire', level: 3 }, // 3×3 Active Crystal Spire (3/5)
  { x: 49, y: 44, structureId: 'gazebo' }, // 2×2
  { x: 49, y: 53, structureId: 'statue' }, // 2×2
  { x: 43, y: 49, structureId: 'windmill' }, // 2×2
  { x: 54, y: 48, structureId: 'observatory' }, // 2×2
  { x: 38, y: 44, structureId: 'alpine_chalet' }, // 3×3
  { x: 38, y: 49, structureId: 'bandstand' }, // 3×3
  { x: 60, y: 42, structureId: 'tea_pavilion' }, // 3×3
  { x: 48, y: 40, structureId: 'waterfall' }, // 2×2
  { x: 48, y: 56, structureId: 'rune_circle' }, // 2×2
  { x: 45, y: 48, structureId: 'torii_gate', rotation: 0 }, // 2×1
  { x: 51, y: 47, structureId: 'stone_arch', rotation: 0 }, // 2×1
  { x: 48, y: 48, structureId: 'brazier' },
  { x: 51, y: 48, structureId: 'brazier' },
  { x: 48, y: 51, structureId: 'lamp_post' },
  { x: 51, y: 51, structureId: 'lamp_post' },
  { x: 47, y: 50, structureId: 'bench', rotation: 0 },
  { x: 52, y: 50, structureId: 'planter' },
  { x: 47, y: 47, structureId: 'well' },
  { x: 53, y: 47, structureId: 'obelisk' },
];

/**
 * Showcases all 34 tree species across Levels 1–5 framing the central 100×100 estate
 * while leaving South-East (x: 64..96, y: 64..96) wide open for 20×20 Specials!
 */
const CURATED_TREES: SampleTreePlacement[] = [
  // All 34 species showcased harmoniously around the heart (x: 32..68, y: 30..64)
  { x: 46, y: 42, speciesId: 'oak', growthLevel: 5 },
  { x: 47, y: 42, speciesId: 'pine', growthLevel: 5 },
  { x: 51, y: 42, speciesId: 'sakura', growthLevel: 5 },
  { x: 52, y: 42, speciesId: 'maple', growthLevel: 5 },
  { x: 56, y: 45, speciesId: 'willow', growthLevel: 5 },
  { x: 57, y: 46, speciesId: 'ginkgo', growthLevel: 5 },
  { x: 58, y: 48, speciesId: 'jacaranda', growthLevel: 5 },
  { x: 57, y: 51, speciesId: 'bonsai', growthLevel: 5 },
  { x: 56, y: 54, speciesId: 'baobab', growthLevel: 5 },
  { x: 53, y: 56, speciesId: 'palm', growthLevel: 5 },
  { x: 47, y: 55, speciesId: 'birch', growthLevel: 5 },
  { x: 42, y: 52, speciesId: 'sequoia', growthLevel: 5 },
  { x: 42, y: 46, speciesId: 'treehouse', growthLevel: 5 },
  { x: 46, y: 47, speciesId: 'crystal', growthLevel: 5 },

  // 20 new tree species around the scenic central groves!
  { x: 41, y: 43, speciesId: 'cypress', growthLevel: 5 },
  { x: 42, y: 42, speciesId: 'olive', growthLevel: 5 },
  { x: 43, y: 41, speciesId: 'orange_tree', growthLevel: 5 },
  { x: 44, y: 40, speciesId: 'lemon_tree', growthLevel: 5 },
  { x: 55, y: 42, speciesId: 'magnolia', growthLevel: 5 },
  { x: 57, y: 43, speciesId: 'flamboyant', growthLevel: 5 },
  { x: 59, y: 45, speciesId: 'wisteria', growthLevel: 5 },
  { x: 59, y: 47, speciesId: 'bamboo', growthLevel: 5 },
  { x: 60, y: 49, speciesId: 'dragon_blood', growthLevel: 5 },
  { x: 60, y: 51, speciesId: 'cedar', growthLevel: 5 },
  { x: 59, y: 53, speciesId: 'peach_blossom', growthLevel: 5 },
  { x: 55, y: 57, speciesId: 'eucalyptus', growthLevel: 5 },
  { x: 51, y: 57, speciesId: 'coral_tree', growthLevel: 5 },
  { x: 46, y: 57, speciesId: 'crimson_maple', growthLevel: 5 },
  { x: 41, y: 55, speciesId: 'snow_pine', growthLevel: 5 },
  { x: 43, y: 54, speciesId: 'lantern_tree', growthLevel: 5 },
  { x: 47, y: 44, speciesId: 'amethyst_tree', growthLevel: 5 },
  { x: 52, y: 44, speciesId: 'emerald_tree', growthLevel: 5 },
  { x: 48, y: 53, speciesId: 'nebula_tree', growthLevel: 5 },
  { x: 52, y: 53, speciesId: 'phoenix_tree', growthLevel: 5 },

  // Levels 0 -> 4 progression samples right beside center!
  { x: 46, y: 49, speciesId: 'phoenix_tree', growthLevel: 0 },
  { x: 46, y: 50, speciesId: 'amethyst_tree', growthLevel: 1 },
  { x: 46, y: 51, speciesId: 'sakura', growthLevel: 3 },
  { x: 53, y: 49, speciesId: 'crystal', growthLevel: 4 },
  { x: 53, y: 50, speciesId: 'wisteria', growthLevel: 2 },
];

export function generateSampleForestState(soundEnabled: boolean): ForestPersistedState {
  const trees: Record<string, PlantedTree> = {};
  const structures: Record<string, PlacedStructure> = {};
  const occupied = new Set<string>();
  const sessionHistory: GlobalSessionEntry[] = [];
  let totalFocusSeconds = 0;

  const now = Date.now();

  CURATED_STRUCTURES.forEach((item, idx) => {
    const def = STRUCTURES_MAP[item.structureId];
    if (!def) return;
    const rotation: 0 | 1 = item.rotation === 1 && def.rotatable ? 1 : 0;
    const { w, h } = getEffectiveFootprint(def.width, def.height, rotation);
    if (item.x < 0 || item.y < 0 || item.x + w > GRID_SIZE || item.y + h > GRID_SIZE) return;

    for (let dx = 0; dx < w; dx++) {
      for (let dy = 0; dy < h; dy++) {
        if (occupied.has(tileKey(item.x + dx, item.y + dy))) return;
      }
    }
    for (let dx = 0; dx < w; dx++) {
      for (let dy = 0; dy < h; dy++) {
        occupied.add(tileKey(item.x + dx, item.y + dy));
      }
    }

    const level =
      item.level !== undefined ? Math.max(0, Math.min(def.maxLevel, item.level)) : def.maxLevel;
    const placedAt = new Date(now - (idx + 2) * 7200_000).toISOString();
    const sessions: BuildSessionLog[] = [];
    const id = `sample-struct-${idx}-${item.structureId}`;

    for (let s = 0; s < level; s++) {
      const durationSeconds = Math.max(60, def.minutesPerLevel * 60);
      const completedAt = new Date(now - (idx + level - s) * 3600_000).toISOString();
      const task = SAMPLE_TASKS[(idx + s * 2) % SAMPLE_TASKS.length];
      const sessId = `sample-ssess-${idx}-${s}`;
      sessions.push({
        id: sessId,
        task,
        durationSeconds,
        completedAt,
        fromLevel: s,
        toLevel: s + 1,
      });
      totalFocusSeconds += durationSeconds;
      sessionHistory.push({
        id: sessId,
        targetKind: 'structure',
        targetId: id,
        x: item.x,
        y: item.y,
        structureId: item.structureId,
        task,
        durationSeconds,
        completedAt,
        fromLevel: s,
        toLevel: s + 1,
      });
    }

    structures[id] = {
      id,
      x: item.x,
      y: item.y,
      structureId: item.structureId,
      rotation,
      level,
      progressMinutes: 0,
      placedAt,
      updatedAt: sessions.length > 0 ? sessions[sessions.length - 1].completedAt : placedAt,
      sessions,
    };
  });

  CURATED_TREES.forEach((item, idx) => {
    const key = tileKey(item.x, item.y);
    if (occupied.has(key)) return;
    occupied.add(key);

    const daysAgo = 14 - (idx % 14);
    const plantedTime = new Date(now - daysAgo * 86400_000 - idx * 1800_000);
    const sessions: BuildSessionLog[] = [];

    const transitions = item.growthLevel;
    for (let s = 0; s < transitions; s++) {
      const fromLevel = s;
      const toLevel = s + 1;
      const durationSeconds = 25 * 60;
      const completedAt = new Date(plantedTime.getTime() + (s + 1) * 3600_000 * 5).toISOString();
      const task = SAMPLE_TASKS[(idx * 3 + s) % SAMPLE_TASKS.length];
      const sessId = `sample-sess-${idx}-${s}`;

      sessions.push({
        id: sessId,
        task,
        durationSeconds,
        completedAt,
        fromLevel,
        toLevel,
      });

      totalFocusSeconds += durationSeconds;
      sessionHistory.push({
        id: sessId,
        targetKind: 'tree',
        targetId: `sample-tree-${key}`,
        x: item.x,
        y: item.y,
        speciesId: item.speciesId,
        task,
        durationSeconds,
        completedAt,
        fromLevel,
        toLevel,
      });
    }

    trees[key] = {
      id: `sample-tree-${key}`,
      x: item.x,
      y: item.y,
      speciesId: item.speciesId,
      growthLevel: item.growthLevel,
      progressMinutes: 0,
      plantedAt: plantedTime.toISOString(),
      updatedAt:
        sessions.length > 0 ? sessions[sessions.length - 1].completedAt : plantedTime.toISOString(),
      isWithered: false,
      sessions,
    };
  });

  sessionHistory.sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  return {
    version: 5,
    trees,
    structures,
    inventory: [],
    totalFocusSeconds,
    sessionHistory,
    soundEnabled,
  };
}
