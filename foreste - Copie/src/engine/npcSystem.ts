import {
  pickNpcPhrase,
  resolveStructurePhraseContext,
  resolveTreePhraseContext,
  type NpcPhraseContext,
} from '../data/npcPhrases';
import { SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import {
  GRID_SIZE,
  type ActiveSession,
  type PlacedStructure,
  type PlantedTree,
} from '../types/forest';
import {
  getEffectiveFootprint,
  gridToWorld,
  worldToScreen,
  type CameraState,
} from './isoMath';
import { sampleNaturalPathPoint } from './naturalPaths';

export const NPC_COUNT = 50;

export type NpcHatKind = 'none' | 'beret' | 'cap' | 'straw';

export interface NpcAgent {
  id: number;
  gx: number;
  gy: number;
  targetGx: number;
  targetGy: number;
  speed: number;
  state: 'walking' | 'visiting';
  stateTimer: number;
  facingX: -1 | 1;
  walkPhase: number;
  cloakColor: string;
  accentColor: string;
  skinColor: string;
  hairColor: string;
  hatKind: NpcHatKind;
  targetKind: 'structure' | 'tree' | 'stroll';
  targetId: string | null;
  targetName: string;
  bubbleText: string | null;
  bubbleTimer: number;
  bubblePriority: number;
  lastPhrase: string;
  phraseCounter: number;
}

const CLOAK_PALETTE: [string, string][] = [
  ['#C5A059', '#FFF3C4'], // Executive champagne gold
  ['#2E7D6F', '#B2DFDB'], // Deep forest emerald
  ['#3B6EA5', '#BBDEFB'], // Royal cobalt
  ['#A64B5E', '#F8BBD0'], // Rose burgundy
  ['#7B5EA7', '#E1BEE7'], // Jacaranda violet
  ['#C4713E', '#FFE0B2'], // Autumn terracotta
  ['#4C7C47', '#DCEDC8'], // Meadow sage
  ['#3A5A78', '#CFD8DC'], // Slate navy
  ['#B85D43', '#FFCCBC'], // Warm coral
  ['#6D7F52', '#F0F4C3'], // Olive moss
];

const SKIN_TONES = ['#F5D6BA', '#EBC09D', '#D9A47B', '#B8805A', '#8D5B3E'];
const HAIR_TONES = ['#2B211A', '#4E342E', '#795548', '#C69249', '#37474F', '#6D4C41'];
const HAT_KINDS: NpcHatKind[] = ['none', 'none', 'beret', 'cap', 'straw'];

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function clampGrid(v: number): number {
  return Math.max(1.2, Math.min(GRID_SIZE - 2.2, v));
}

/**
 * Picks a scenic strolling point along the organic meandering natural paths across the 100×100 meadow.
 */
function pickAvenuePoint(seed: number): { gx: number; gy: number } {
  return sampleNaturalPathPoint(seed);
}

/**
 * Computes a clean viewing coordinate strictly 2 blocks IN FRONT of a structure footprint
 * so visiting NPCs admire monuments comfortably from 2 tiles away (never clipping into walls!).
 */
function pickStructureViewingSpot(
  st: PlacedStructure,
  seed: number
): { gx: number; gy: number; lookDirX: -1 | 1 } {
  const def = STRUCTURES_MAP[st.structureId];
  const { w, h } = getEffectiveFootprint(def.width, def.height, st.rotation);
  const chooseSouthWest = seeded(seed * 19.3) < 0.5;
  if (chooseSouthWest) {
    // Front-left edge (+Y face): last occupied tile is st.y + h - 1 -> 2 blocks away = st.y + h + 1.0..1.35
    const along = st.x + seeded(seed * 29.1) * Math.max(0.4, w - 0.4);
    return {
      gx: clampGrid(along),
      gy: clampGrid(st.y + h + 1.05 + seeded(seed * 11.1) * 0.3),
      lookDirX: 1,
    };
  }
  // Front-right edge (+X face): last occupied tile is st.x + w - 1 -> 2 blocks away = st.x + w + 1.0..1.35
  const along = st.y + seeded(seed * 31.7) * Math.max(0.4, h - 0.4);
  return {
    gx: clampGrid(st.x + w + 1.05 + seeded(seed * 13.3) * 0.3),
    gy: clampGrid(along),
    lookDirX: -1,
  };
}

/**
 * Computes a clean viewing coordinate strictly 2 blocks IN FRONT of a planted tree.
 */
function pickTreeViewingSpot(
  tree: PlantedTree,
  seed: number
): { gx: number; gy: number; lookDirX: -1 | 1 } {
  const side = seeded(seed * 17.9) < 0.5;
  if (side) {
    return {
      gx: clampGrid(tree.x + (seeded(seed * 5.3) - 0.5) * 0.45),
      gy: clampGrid(tree.y + 2.0 + seeded(seed * 7.1) * 0.25),
      lookDirX: 1,
    };
  }
  return {
    gx: clampGrid(tree.x + 2.0 + seeded(seed * 9.7) * 0.25),
    gy: clampGrid(tree.y + (seeded(seed * 11.9) - 0.5) * 0.45),
    lookDirX: -1,
  };
}

/**
 * Creates 50 simple, diverse NPC visitors distributed evenly across the entire 100×100 plateau.
 */
export function createInitialNpcs(): NpcAgent[] {
  const npcs: NpcAgent[] = [];
  for (let i = 0; i < NPC_COUNT; i++) {
    // Spread 50 NPCs harmoniously: ~22 near the heart & avenues, ~28 across all 4 quadrants
    let start: { gx: number; gy: number };
    if (i < 22) {
      start = pickAvenuePoint(i + 11);
    } else {
      const q = i % 4;
      const qx = q === 0 || q === 2 ? 10 + seeded(i * 17.3) * 36 : 54 + seeded(i * 17.3) * 36;
      const qy = q === 0 || q === 1 ? 10 + seeded(i * 23.7) * 36 : 54 + seeded(i * 23.7) * 36;
      start = { gx: clampGrid(qx), gy: clampGrid(qy) };
    }

    const [cloakColor, accentColor] = CLOAK_PALETTE[i % CLOAK_PALETTE.length];
    const dest = pickAvenuePoint(i + 101);

    npcs.push({
      id: i,
      gx: start.gx,
      gy: start.gy,
      targetGx: dest.gx,
      targetGy: dest.gy,
      speed: 0.42 + seeded(i * 41.3) * 0.28,
      state: 'walking',
      stateTimer: 0.4 + seeded(i * 53.7) * 2.5,
      facingX: dest.gx >= start.gx ? 1 : -1,
      walkPhase: seeded(i * 19.7) * Math.PI * 2,
      cloakColor,
      accentColor,
      skinColor: SKIN_TONES[i % SKIN_TONES.length],
      hairColor: HAIR_TONES[(i * 3) % HAIR_TONES.length],
      hatKind: HAT_KINDS[i % HAT_KINDS.length],
      targetKind: 'stroll',
      targetId: null,
      targetName: '',
      bubbleText: null,
      bubbleTimer: 0,
      bubblePriority: 0,
      lastPhrase: '',
      phraseCounter: i * 17,
    });
  }
  return npcs;
}

/**
 * Assigns a fresh destination to an NPC: prefers nearby monuments, active builds,
 * under-construction structures & evolving trees, falling back to avenue strolls.
 */
function assignNextTarget(
  npc: NpcAgent,
  standingStructures: PlacedStructure[],
  treeList: PlantedTree[],
  activeSession: ActiveSession | null,
  nowSec: number
): void {
  const roll = Math.random();
  const hasStructs = standingStructures.length > 0;
  const hasTrees = treeList.length > 0;

  // 15% chance to admire the active focus session target directly if one is running!
  if (activeSession && roll < 0.14) {
    if (activeSession.targetKind === 'structure') {
      const st = standingStructures.find((s) => s.id === activeSession.targetKey);
      if (st) {
        const spot = pickStructureViewingSpot(st, nowSec * 10 + npc.id * 7);
        npc.targetGx = spot.gx;
        npc.targetGy = spot.gy;
        npc.targetKind = 'structure';
        npc.targetId = st.id;
        npc.targetName = STRUCTURES_MAP[st.structureId]?.name ?? '';
        npc.state = 'walking';
        return;
      }
    } else {
      const tr = treeList.find((t) => `${t.x},${t.y}` === activeSession.targetKey);
      if (tr) {
        const spot = pickTreeViewingSpot(tr, nowSec * 10 + npc.id * 7);
        npc.targetGx = spot.gx;
        npc.targetGy = spot.gy;
        npc.targetKind = 'tree';
        npc.targetId = `${tr.x},${tr.y}`;
        npc.targetName = SPECIES_MAP[tr.speciesId]?.name ?? '';
        npc.state = 'walking';
        return;
      }
    }
  }

  // Pick a placed structure (~58% when structures exist)
  if (hasStructs && (roll < 0.62 || !hasTrees)) {
    // Sample up to 6 candidates and prefer closer or under-construction monuments
    let best: PlacedStructure =
      standingStructures[Math.floor(Math.random() * standingStructures.length)];
    let bestScore = Infinity;
    const tries = Math.min(6, standingStructures.length);
    for (let k = 0; k < tries; k++) {
      const cand = standingStructures[Math.floor(Math.random() * standingStructures.length)];
      const def = STRUCTURES_MAP[cand.structureId];
      if (!def) continue;
      const dist = Math.hypot(cand.x - npc.gx, cand.y - npc.gy);
      const isBuilding = def.maxLevel > 0 && cand.level < def.maxLevel;
      const score = dist * (isBuilding ? 0.65 : 1.0) + Math.random() * 14;
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    const spot = pickStructureViewingSpot(best, nowSec * 13 + npc.id * 11 + npc.phraseCounter);
    npc.targetGx = spot.gx;
    npc.targetGy = spot.gy;
    npc.targetKind = 'structure';
    npc.targetId = best.id;
    npc.targetName = STRUCTURES_MAP[best.structureId]?.name ?? '';
    npc.state = 'walking';
    return;
  }

  // Pick a planted tree (~24% when trees exist)
  if (hasTrees && roll < 0.86) {
    let best: PlantedTree = treeList[Math.floor(Math.random() * treeList.length)];
    let bestScore = Infinity;
    const tries = Math.min(6, treeList.length);
    for (let k = 0; k < tries; k++) {
      const cand = treeList[Math.floor(Math.random() * treeList.length)];
      const dist = Math.hypot(cand.x - npc.gx, cand.y - npc.gy);
      const isGrowing = cand.growthLevel < 5 && !cand.isWithered;
      const score = dist * (isGrowing ? 0.72 : 1.0) + Math.random() * 14;
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    const spot = pickTreeViewingSpot(best, nowSec * 11 + npc.id * 13 + npc.phraseCounter);
    npc.targetGx = spot.gx;
    npc.targetGy = spot.gy;
    npc.targetKind = 'tree';
    npc.targetId = `${best.x},${best.y}`;
    npc.targetName = SPECIES_MAP[best.speciesId]?.name ?? '';
    npc.state = 'walking';
    return;
  }

  // Scenic avenue stroll
  const pt = pickAvenuePoint(nowSec * 3.7 + npc.id * 19 + npc.phraseCounter);
  npc.targetGx = pt.gx;
  npc.targetGy = pt.gy;
  npc.targetKind = 'stroll';
  npc.targetId = null;
  npc.targetName = '';
  npc.state = 'walking';
}

/**
 * Triggers a context-aware phrase when an NPC arrives in front of a monument, plant, or stroll stop.
 */
function triggerNpcArrivalPhrase(
  npc: NpcAgent,
  structures: Record<string, PlacedStructure>,
  trees: Record<string, PlantedTree>,
  activeSession: ActiveSession | null
): void {
  npc.phraseCounter++;
  let ctx: NpcPhraseContext = 'stroll';
  let priority = 1;

  if (npc.targetKind === 'structure' && npc.targetId && structures[npc.targetId]) {
    const st = structures[npc.targetId];
    const def = STRUCTURES_MAP[st.structureId];
    if (def) {
      const isActive =
        activeSession?.targetKind === 'structure' && activeSession.targetKey === st.id;
      ctx = resolveStructurePhraseContext(st.structureId, st.level, def.maxLevel, isActive);
      priority = isActive ? 5 : st.level < def.maxLevel ? 4 : def.category === 'specials' ? 3 : 2;
      // Face toward the structure center
      const { w, h } = getEffectiveFootprint(def.width, def.height, st.rotation);
      const cx = st.x + w * 0.5;
      const cy = st.y + h * 0.5;
      const sWorld = gridToWorld(cx, cy);
      const nWorld = gridToWorld(npc.gx, npc.gy);
      npc.facingX = sWorld.wx >= nWorld.wx ? 1 : -1;
    }
  } else if (npc.targetKind === 'tree' && npc.targetId && trees[npc.targetId]) {
    const tr = trees[npc.targetId];
    const isActive =
      activeSession?.targetKind === 'tree' && activeSession.targetKey === npc.targetId;
    ctx = resolveTreePhraseContext(tr.speciesId, tr.growthLevel, Boolean(tr.isWithered), isActive);
    priority = isActive ? 5 : tr.growthLevel < 5 ? 3 : 2;
    const tWorld = gridToWorld(tr.x, tr.y);
    const nWorld = gridToWorld(npc.gx, npc.gy);
    npc.facingX = tWorld.wx >= nWorld.wx ? 1 : -1;
  }

  const seed = npc.id * 97 + npc.phraseCounter * 31 + Math.floor(Math.random() * 1000);
  const phrase = pickNpcPhrase(ctx, seed, npc.lastPhrase);
  npc.lastPhrase = phrase;
  npc.bubbleText = phrase;
  npc.bubbleTimer = 5.4 + Math.random() * 2.8;
  npc.bubblePriority = priority;
}

/**
 * Redirects 3 nearest NPCs to immediately walk over and admire a newly placed structure or tree!
 */
export function attractNearbyNpcsToTarget(
  npcs: NpcAgent[],
  targetKind: 'structure' | 'tree',
  targetId: string,
  structures: Record<string, PlacedStructure>,
  trees: Record<string, PlantedTree>
): void {
  let tx = 50;
  let ty = 50;
  if (targetKind === 'structure' && structures[targetId]) {
    const st = structures[targetId];
    tx = st.x;
    ty = st.y;
  } else if (targetKind === 'tree' && trees[targetId]) {
    const tr = trees[targetId];
    tx = tr.x;
    ty = tr.y;
  } else {
    return;
  }

  const ranked = npcs
    .map((npc) => ({ npc, dist: Math.hypot(npc.gx - tx, npc.gy - ty) }))
    .sort((a, b) => a.dist - b.dist);

  const count = Math.min(3, ranked.length);
  for (let i = 0; i < count; i++) {
    const npc = ranked[i].npc;
    if (targetKind === 'structure' && structures[targetId]) {
      const st = structures[targetId];
      const spot = pickStructureViewingSpot(st, npc.id * 17 + i * 29 + Math.random() * 100);
      npc.targetGx = spot.gx;
      npc.targetGy = spot.gy;
      npc.targetKind = 'structure';
      npc.targetId = st.id;
      npc.targetName = STRUCTURES_MAP[st.structureId]?.name ?? '';
    } else if (targetKind === 'tree' && trees[targetId]) {
      const tr = trees[targetId];
      const spot = pickTreeViewingSpot(tr, npc.id * 17 + i * 29 + Math.random() * 100);
      npc.targetGx = spot.gx;
      npc.targetGy = spot.gy;
      npc.targetKind = 'tree';
      npc.targetId = targetId;
      npc.targetName = SPECIES_MAP[tr.speciesId]?.name ?? '';
    }
    npc.state = 'walking';
    npc.bubbleText = null;
    npc.bubbleTimer = 0;
    npc.bubblePriority = 5;
  }
}

/**
 * Advances all 50 NPCs each frame (ultra-fast pure math: < 0.05ms per frame).
 */
export function updateNpcs(
  npcs: NpcAgent[],
  dt: number,
  nowSec: number,
  structures: Record<string, PlacedStructure>,
  trees: Record<string, PlantedTree>,
  activeSession: ActiveSession | null
): void {
  let standingStructures: PlacedStructure[] | null = null;
  let treeList: PlantedTree[] | null = null;

  const ensureLists = () => {
    if (!standingStructures) {
      standingStructures = Object.values(structures).filter(
        (s) => !STRUCTURES_MAP[s.structureId]?.isGroundLayer
      );
    }
    if (!treeList) {
      treeList = Object.values(trees);
    }
  };

  for (let i = 0; i < npcs.length; i++) {
    const npc = npcs[i];

    if (npc.bubbleTimer > 0) {
      npc.bubbleTimer -= dt;
      if (npc.bubbleTimer <= 0) {
        npc.bubbleText = null;
        npc.bubbleTimer = 0;
      }
    }

    if (npc.state === 'visiting') {
      npc.stateTimer -= dt;
      if (npc.stateTimer <= 0) {
        ensureLists();
        assignNextTarget(npc, standingStructures!, treeList!, activeSession, nowSec);
      }
      continue;
    }

    // Walking state
    const dx = npc.targetGx - npc.gx;
    const dy = npc.targetGy - npc.gy;
    const dist = Math.hypot(dx, dy);

    if (dist < 0.16) {
      npc.gx = npc.targetGx;
      npc.gy = npc.targetGy;
      npc.state = 'visiting';
      npc.stateTimer = 7.0 + Math.random() * 5.0;
      triggerNpcArrivalPhrase(npc, structures, trees, activeSession);
    } else {
      const step = Math.min(dist, npc.speed * dt);
      const nx = (dx / dist) * step;
      const ny = (dy / dist) * step;
      npc.gx = clampGrid(npc.gx + nx);
      npc.gy = clampGrid(npc.gy + ny);
      npc.walkPhase += dt * (3.6 + npc.speed * 3.0);

      // Determine screen horizontal facing direction: iso screenX = (gx - gy)
      const isoDeltaX = nx - ny;
      if (Math.abs(isoDeltaX) > 0.001) {
        npc.facingX = isoDeltaX >= 0 ? 1 : -1;
      }
    }
  }
}

/**
 * Draws a charming, richly shaded miniature NPC visitor at world coordinates (wx, wy).
 * Optionally carries a warm glowing miniature paper lantern during Night & Aurora!
 */
export function drawSimpleNpc(
  ctx: CanvasRenderingContext2D,
  npc: NpcAgent,
  wx: number,
  wy: number,
  carryLantern = false
): void {
  const isWalking = npc.state === 'walking';
  const bob = isWalking ? Math.abs(Math.sin(npc.walkPhase)) * 2.2 : Math.sin(npc.walkPhase * 0.5) * 0.4;
  const footSwing = isWalking ? Math.sin(npc.walkPhase) * 2.4 : 0;
  const armSwing = isWalking ? -Math.sin(npc.walkPhase) * 1.9 : 0;

  // Soft layered ground contact shadow
  ctx.fillStyle = 'rgba(10, 20, 14, 0.36)';
  ctx.beginPath();
  ctx.ellipse(wx, wy + 1.5, 6.4, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny animated boots
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.ellipse(wx - 2.1 + footSwing, wy - 0.3, 1.85, 1.15, 0, 0, Math.PI * 2);
  ctx.ellipse(wx + 2.1 - footSwing, wy - 0.3, 1.85, 1.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cozy layered cloak / tunic with subtle highlight & shaded hem
  const bodyY = wy - 2 - bob;
  ctx.fillStyle = npc.cloakColor;
  ctx.beginPath();
  ctx.moveTo(wx - 4.8, bodyY);
  ctx.quadraticCurveTo(wx - 4.3, bodyY - 9.5, wx, bodyY - 10.8);
  ctx.quadraticCurveTo(wx + 4.3, bodyY - 9.5, wx + 4.8, bodyY);
  ctx.closePath();
  ctx.fill();

  // Sunlit left cloak highlight fold
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.beginPath();
  ctx.moveTo(wx - 3.6, bodyY - 0.5);
  ctx.quadraticCurveTo(wx - 3.2, bodyY - 8.5, wx - 0.4, bodyY - 10.2);
  ctx.lineTo(wx - 0.2, bodyY - 0.5);
  ctx.closePath();
  ctx.fill();

  // Shaded right cloak edge & bottom hem
  ctx.fillStyle = 'rgba(10, 18, 28, 0.2)';
  ctx.beginPath();
  ctx.moveTo(wx + 0.6, bodyY - 10.0);
  ctx.quadraticCurveTo(wx + 4.2, bodyY - 8.8, wx + 4.8, bodyY);
  ctx.lineTo(wx + 1.2, bodyY);
  ctx.closePath();
  ctx.fill();

  // Subtle scarf / collar accent with tiny trailing knot
  ctx.fillStyle = npc.accentColor;
  ctx.fillRect(wx - 3.3, bodyY - 9.3, 6.6, 2.1);

  // Tiny swinging front hand (and warm miniature lantern at night/aurora!)
  const handX = wx + npc.facingX * (3.6 + armSwing * 0.55);
  const handY = bodyY - 4.6;
  ctx.fillStyle = npc.skinColor;
  ctx.beginPath();
  ctx.arc(handX, handY, 1.15, 0, Math.PI * 2);
  ctx.fill();

  if (carryLantern) {
    const lanX = handX + npc.facingX * 1.4;
    const lanY = handY + 2.4;
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(lanX, lanY - 1.4);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
    ctx.beginPath();
    ctx.arc(lanX, lanY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF5B8';
    ctx.beginPath();
    ctx.arc(lanX, lanY, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head with subtle warm chin shading
  const headY = bodyY - 13.0;
  ctx.fillStyle = npc.skinColor;
  ctx.beginPath();
  ctx.arc(wx, headY, 3.65, 0, Math.PI * 2);
  ctx.fill();

  // Soft rosy cheek
  ctx.fillStyle = 'rgba(244, 143, 177, 0.38)';
  ctx.beginPath();
  ctx.arc(wx + npc.facingX * 1.9, headY + 1.0, 0.85, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = npc.hairColor;
  ctx.beginPath();
  ctx.arc(wx, headY - 0.8, 3.7, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();

  // Hat variation with crisp trim
  if (npc.hatKind === 'straw') {
    ctx.fillStyle = '#E6C27A';
    ctx.beginPath();
    ctx.ellipse(wx, headY - 2.6, 5.7, 1.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C5A059';
    ctx.beginPath();
    ctx.arc(wx, headY - 3.0, 2.85, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = npc.accentColor;
    ctx.fillRect(wx - 2.7, headY - 3.3, 5.4, 0.85);
  } else if (npc.hatKind === 'beret') {
    ctx.fillStyle = npc.cloakColor;
    ctx.beginPath();
    ctx.ellipse(wx + npc.facingX * 0.8, headY - 3.1, 4.1, 1.85, -0.15 * npc.facingX, 0, Math.PI * 2);
    ctx.fill();
  } else if (npc.hatKind === 'cap') {
    ctx.fillStyle = '#263238';
    ctx.beginPath();
    ctx.arc(wx, headY - 1.9, 3.55, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(wx + (npc.facingX > 0 ? 0 : -5.1), headY - 2.2, 5.1, 1.25);
  }

  // Tiny expressive eye facing direction with highlight glint
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(wx + npc.facingX * 1.5, headY + 0.2, 0.72, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws tiny, world-scaled miniature speech bubbles right above active talking NPCs!
 * Strictly proportioned to ~20 aligned NPC widths (192 world px max) so they scale naturally with zoom.
 */
export function drawNpcSpeechBubbles(
  ctx: CanvasRenderingContext2D,
  npcs: NpcAgent[],
  camera: CameraState,
  viewW: number,
  viewH: number,
  dpr: number,
  hoveredTile: { x: number; y: number } | null
): void {
  interface CandidateBubble {
    npc: NpcAgent;
    sx: number;
    sy: number;
    score: number;
  }

  const z = camera.zoom;
  const candidates: CandidateBubble[] = [];

  for (let i = 0; i < npcs.length; i++) {
    const npc = npcs[i];
    if (!npc.bubbleText || npc.bubbleTimer <= 0) continue;

    const { wx, wy } = gridToWorld(npc.gx, npc.gy);
    const { sx, sy } = worldToScreen(wx, wy, camera, viewW, viewH);

    // Viewport margin cull
    if (sx < 24 || sx > viewW - 24 || sy < 56 || sy > viewH - 20) continue;

    let score = npc.bubblePriority * 10 + Math.min(4, npc.bubbleTimer);
    if (hoveredTile) {
      const hDist = Math.hypot(npc.gx - hoveredTile.x, npc.gy - hoveredTile.y);
      if (hDist < 4.5) score += 60 - hDist * 8;
    }
    const centerDist = Math.hypot(sx - viewW * 0.5, sy - viewH * 0.5) / Math.max(viewW, viewH);
    score -= centerDist * 6;

    candidates.push({ npc, sx, sy, score });
  }

  if (candidates.length === 0) return;
  candidates.sort((a, b) => b.score - a.score);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Far-out overview (< 34% zoom): show ultra-subtle golden micro-dots instead of sub-pixel text
  if (z < 0.34) {
    ctx.fillStyle = 'rgba(255, 224, 130, 0.72)';
    const dotLimit = Math.min(18, candidates.length);
    for (let i = 0; i < dotLimit; i++) {
      const { sx, sy } = candidates[i];
      ctx.beginPath();
      ctx.arc(sx, sy - 21 * z - 3, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Exact miniature world proportions:
  // 1 NPC width = 9.6 world px -> 20 NPCs aligned = 192 world px max bubble width!
  const fontPx = Math.max(4.5, 6.2 * z);
  const maxBubbleW = 192 * z;
  const boxH = Math.max(9, 11.4 * z);
  const padX = Math.max(3, 4.5 * z);
  const dotR = Math.max(1.2, 1.6 * z);
  const dotSpace = dotR * 2 + padX * 0.7;
  const cornerR = Math.max(3, 4.2 * z);
  const tailH = Math.max(2, 3.0 * z);
  const tailHalfW = Math.max(1.8, 2.5 * z);
  const gap = Math.max(3, 4 * z);

  ctx.font = `500 ${fontPx.toFixed(2)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const maxBubbles = z >= 0.9 ? 16 : 10;
  const placedBoxes: { x0: number; y0: number; x1: number; y1: number }[] = [];
  const zoomFade = Math.min(1, (z - 0.34) / 0.14);

  let shown = 0;
  for (let i = 0; i < candidates.length; i++) {
    const { npc, sx, sy } = candidates[i];
    const headScreenY = sy - 20.5 * z;

    if (shown >= maxBubbles) break;

    const text = npc.bubbleText!;
    const textW = ctx.measureText(text).width;
    const boxW = Math.min(maxBubbleW, textW + padX * 2 + dotSpace);
    const bx = sx - boxW * 0.5;
    const by = headScreenY - boxH - tailH - 1.5 * z;

    if (bx < 8 || bx + boxW > viewW - 8 || by < 52 || by + boxH > viewH - 8) continue;

    // Anti-overlap test
    let overlaps = false;
    for (let j = 0; j < placedBoxes.length; j++) {
      const b = placedBoxes[j];
      if (!(bx + boxW + gap < b.x0 || bx > b.x1 + gap || by + boxH + gap < b.y0 || by > b.y1 + gap)) {
        overlaps = true;
        break;
      }
    }
    if (overlaps) continue;

    placedBoxes.push({ x0: bx, y0: by, x1: bx + boxW, y1: by + boxH });
    shown++;

    const alpha = Math.min(1, npc.bubbleTimer / 0.65) * 0.94 * zoomFade;
    ctx.globalAlpha = alpha;

    // Miniature dark-glass pill bubble right above NPC head
    ctx.fillStyle = 'rgba(9, 17, 27, 0.9)';
    ctx.strokeStyle =
      npc.bubblePriority >= 4 ? 'rgba(255, 224, 130, 0.82)' : 'rgba(197, 160, 89, 0.58)';
    ctx.lineWidth = Math.max(0.7, 0.9 * z);

    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, cornerR);
    ctx.fill();
    ctx.stroke();

    // Tiny pointer tail pointing directly at NPC head
    ctx.fillStyle = 'rgba(9, 17, 27, 0.9)';
    ctx.beginPath();
    ctx.moveTo(sx - tailHalfW, by + boxH - 0.4);
    ctx.lineTo(sx, by + boxH + tailH);
    ctx.lineTo(sx + tailHalfW, by + boxH - 0.4);
    ctx.closePath();
    ctx.fill();

    // Tiny NPC color dot
    ctx.fillStyle = npc.cloakColor;
    ctx.beginPath();
    ctx.arc(bx + padX + dotR, by + boxH * 0.5, dotR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp miniature message text capped cleanly within ~20 NPC widths
    ctx.fillStyle = '#F4F1EA';
    ctx.fillText(text, bx + padX + dotSpace, by + boxH * 0.5 + 0.3, boxW - padX * 2 - dotSpace);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}
