import {
  GRID_SIZE,
  tileKey,
  type AtmosphereMode,
  type ForestPersistedState,
  type GrowthLevel,
  type InventoryItem,
  type PlacedStructure,
  type PlantedTree,
  type SpeciesId,
  type StructureId,
  type WeatherMode,
} from '../types/forest';
import { SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import { getEffectiveFootprint } from '../engine/isoMath';

const STORAGE_KEY = 'my_reality_forest_v1';

export function createEmptyState(): ForestPersistedState {
  return {
    version: 5,
    trees: {},
    structures: {},
    inventory: [],
    totalFocusSeconds: 0,
    sessionHistory: [],
    soundEnabled: true,
    atmosphere: 'day',
    weather: 'clear',
    dailyGoalMinutes: 60,
  };
}

export function loadForestState(): ForestPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as unknown;
    const validated = validateForestState(parsed);
    return validated ?? createEmptyState();
  } catch {
    return createEmptyState();
  }
}

export function saveForestState(state: ForestPersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors silently
  }
}

export function validateForestState(data: unknown): ForestPersistedState | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  if (!obj.trees || typeof obj.trees !== 'object') return null;

  const cleanTrees: Record<string, PlantedTree> = {};
  const occupiedTiles = new Set<string>();
  const rawTrees = obj.trees as Record<string, unknown>;

  for (const [, value] of Object.entries(rawTrees)) {
    if (!value || typeof value !== 'object') continue;
    const t = value as Record<string, unknown>;
    const x = Number(t.x);
    const y = Number(t.y);
    const speciesId = String(t.speciesId) as SpeciesId;
    const level = Number(t.growthLevel) as GrowthLevel;

    if (
      !Number.isInteger(x) ||
      !Number.isInteger(y) ||
      x < 0 ||
      x >= GRID_SIZE ||
      y < 0 ||
      y >= GRID_SIZE
    ) {
      continue;
    }
    if (!SPECIES_MAP[speciesId]) continue;
    const clampedLevel = Math.max(0, Math.min(5, Math.round(level))) as GrowthLevel;
    const key = tileKey(x, y);
    occupiedTiles.add(key);

    cleanTrees[key] = {
      id: typeof t.id === 'string' ? t.id : `tree-${key}`,
      x,
      y,
      speciesId,
      growthLevel: clampedLevel,
      progressMinutes: Math.max(0, Number(t.progressMinutes) || 0),
      plantedAt: typeof t.plantedAt === 'string' ? t.plantedAt : new Date().toISOString(),
      updatedAt: typeof t.updatedAt === 'string' ? t.updatedAt : new Date().toISOString(),
      isWithered: Boolean(t.isWithered),
      sessions: Array.isArray(t.sessions)
        ? t.sessions
            .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
            .map((s, idx) => ({
              id: typeof s.id === 'string' ? s.id : `sess-${idx}`,
              task: typeof s.task === 'string' ? s.task : 'Session de concentration',
              durationSeconds: Math.max(1, Number(s.durationSeconds) || 0),
              completedAt:
                typeof s.completedAt === 'string' ? s.completedAt : new Date().toISOString(),
              fromLevel: Math.max(0, Math.min(4, Number(s.fromLevel) || 1)),
              toLevel: Math.max(1, Math.min(5, Number(s.toLevel) || 2)),
            }))
        : [],
    };
  }

  const cleanStructures: Record<string, PlacedStructure> = {};
  if (obj.structures && typeof obj.structures === 'object') {
    const rawStructures = obj.structures as Record<string, unknown>;
    for (const [k, value] of Object.entries(rawStructures)) {
      if (!value || typeof value !== 'object') continue;
      const st = value as Record<string, unknown>;
      const x = Number(st.x);
      const y = Number(st.y);
      const structureId = String(st.structureId) as StructureId;
      const def = STRUCTURES_MAP[structureId];
      if (!def) continue;
      const rotation: 0 | 1 = st.rotation === 1 && def.rotatable ? 1 : 0;
      const { w, h } = getEffectiveFootprint(def.width, def.height, rotation);

      if (
        !Number.isInteger(x) ||
        !Number.isInteger(y) ||
        x < 0 ||
        y < 0 ||
        x + w > GRID_SIZE ||
        y + h > GRID_SIZE
      ) {
        continue;
      }

      let collides = false;
      for (let dx = 0; dx < w && !collides; dx++) {
        for (let dy = 0; dy < h; dy++) {
          if (occupiedTiles.has(tileKey(x + dx, y + dy))) {
            collides = true;
            break;
          }
        }
      }
      if (collides) continue;

      for (let dx = 0; dx < w; dx++) {
        for (let dy = 0; dy < h; dy++) {
          occupiedTiles.add(tileKey(x + dx, y + dy));
        }
      }

      const rawLevel = typeof st.level === 'number' ? Math.round(st.level) : def.maxLevel;
      const clampedLevel = Math.max(0, Math.min(def.maxLevel, rawLevel));
      const placedAt = typeof st.placedAt === 'string' ? st.placedAt : new Date().toISOString();
      const id = typeof st.id === 'string' ? st.id : k || `struct-${x}-${y}`;

      cleanStructures[id] = {
        id,
        x,
        y,
        structureId,
        rotation,
        level: clampedLevel,
        progressMinutes: Math.max(0, Number(st.progressMinutes) || 0),
        placedAt,
        updatedAt: typeof st.updatedAt === 'string' ? st.updatedAt : placedAt,
        sessions: Array.isArray(st.sessions)
          ? st.sessions
              .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
              .map((s, idx) => ({
                id: typeof s.id === 'string' ? s.id : `ssess-${idx}`,
                task: typeof s.task === 'string' ? s.task : 'Construction du domaine',
                durationSeconds: Math.max(1, Number(s.durationSeconds) || 0),
                completedAt:
                  typeof s.completedAt === 'string' ? s.completedAt : new Date().toISOString(),
                fromLevel: Math.max(0, Number(s.fromLevel) || 0),
                toLevel: Math.max(1, Number(s.toLevel) || 1),
              }))
          : [],
      };
    }
  }

  const totalFocusSeconds = Math.max(0, Number(obj.totalFocusSeconds) || 0);
  const soundEnabled = typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : true;
  const sessionHistory = Array.isArray(obj.sessionHistory)
    ? obj.sessionHistory
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .slice(0, 500)
        .map((e, idx) => ({
          id: typeof e.id === 'string' ? e.id : `hist-${idx}`,
          targetKind: (e.targetKind === 'structure' ? 'structure' : 'tree') as 'tree' | 'structure',
          targetId:
            typeof e.targetId === 'string'
              ? e.targetId
              : typeof e.treeId === 'string'
                ? e.treeId
                : 'item',
          x: Number(e.x) || 0,
          y: Number(e.y) || 0,
          speciesId:
            typeof e.speciesId === 'string' && SPECIES_MAP[e.speciesId as SpeciesId]
              ? (e.speciesId as SpeciesId)
              : undefined,
          structureId:
            typeof e.structureId === 'string' && STRUCTURES_MAP[e.structureId as StructureId]
              ? (e.structureId as StructureId)
              : undefined,
          task: typeof e.task === 'string' ? e.task : 'Session de concentration',
          durationSeconds: Math.max(1, Number(e.durationSeconds) || 0),
          completedAt:
            typeof e.completedAt === 'string' ? e.completedAt : new Date().toISOString(),
          fromLevel: Math.max(0, Number(e.fromLevel) || 0),
          toLevel: Math.max(1, Number(e.toLevel) || 1),
        }))
    : [];

  const cleanInventory: InventoryItem[] = [];
  if (Array.isArray(obj.inventory)) {
    for (let i = 0; i < obj.inventory.length; i++) {
      const raw = obj.inventory[i];
      if (!raw || typeof raw !== 'object') continue;
      const item = raw as Record<string, unknown>;
      const storedAt = typeof item.storedAt === 'string' ? item.storedAt : new Date().toISOString();
      const sessions = Array.isArray(item.sessions)
        ? item.sessions
            .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
            .map((s, idx) => ({
              id: typeof s.id === 'string' ? s.id : `isess-${idx}`,
              task: typeof s.task === 'string' ? s.task : 'Session de concentration',
              durationSeconds: Math.max(1, Number(s.durationSeconds) || 0),
              completedAt:
                typeof s.completedAt === 'string' ? s.completedAt : new Date().toISOString(),
              fromLevel: Math.max(0, Number(s.fromLevel) || 0),
              toLevel: Math.max(1, Number(s.toLevel) || 1),
            }))
        : [];
      if (item.kind === 'tree') {
        const sp = String(item.speciesId) as SpeciesId;
        if (!SPECIES_MAP[sp]) continue;
        cleanInventory.push({
          id: typeof item.id === 'string' ? item.id : `inv-tree-${i}`,
          kind: 'tree',
          speciesId: sp,
          growthLevel: Math.max(0, Math.min(5, Math.round(Number(item.growthLevel) || 5))) as GrowthLevel,
          progressMinutes: Math.max(0, Number(item.progressMinutes) || 0),
          storedAt,
          sessions,
        });
      } else if (item.kind === 'structure') {
        const sid = String(item.structureId) as StructureId;
        const def = STRUCTURES_MAP[sid];
        if (!def) continue;
        cleanInventory.push({
          id: typeof item.id === 'string' ? item.id : `inv-struct-${i}`,
          kind: 'structure',
          structureId: sid,
          rotation: item.rotation === 1 && def.rotatable ? 1 : 0,
          level: Math.max(0, Math.min(def.maxLevel, Math.round(Number(item.level) || def.maxLevel))),
          progressMinutes: Math.max(0, Number(item.progressMinutes) || 0),
          storedAt,
          sessions,
        });
      }
    }
  }

  const rawAtmos = String(obj.atmosphere ?? 'day');
  const atmosphere: AtmosphereMode =
    rawAtmos === 'sunset' || rawAtmos === 'night' || rawAtmos === 'aurora' ? rawAtmos : 'day';
  const rawWeather = String(obj.weather ?? 'clear');
  const weather: WeatherMode =
    rawWeather === 'petals' || rawWeather === 'rain' || rawWeather === 'snow' ? rawWeather : 'clear';
  const rawGoal = Number(obj.dailyGoalMinutes);
  const dailyGoalMinutes = Number.isFinite(rawGoal) && rawGoal >= 15 && rawGoal <= 600 ? Math.round(rawGoal) : 60;

  return {
    version: 5,
    trees: cleanTrees,
    structures: cleanStructures,
    inventory: cleanInventory,
    totalFocusSeconds,
    sessionHistory,
    soundEnabled,
    atmosphere,
    weather,
    dailyGoalMinutes,
  };
}

export function exportForestJSON(state: ForestPersistedState): void {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const datePart = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `my-reality-forest-${datePart}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatFocusDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe < 60) {
    return `${safe}s`;
  }
  const totalMinutes = Math.floor(safe / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes}m`;
  }
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

export function formatCountdown(remainingSeconds: number): string {
  const safe = Math.max(0, Math.ceil(remainingSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatFrenchDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const formatted = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatShortFrenchDate(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}
