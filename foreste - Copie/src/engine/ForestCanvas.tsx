import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Camera, Crosshair, Eye, EyeOff, Layers, Maximize2, Minus, Plus, RotateCw, X } from 'lucide-react';
import { SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP, formatMinutesCompact } from '../data/structures';
import {
  GRID_SIZE,
  tileKey,
  type ActiveSession,
  type AtmosphereMode,
  type OccupancyEntry,
  type PlacedStructure,
  type PlacementTool,
  type PlantedTree,
  type WeatherMode,
} from '../types/forest';
import {
  drawDriftingCloudShadows,
  drawDynamicWorldLights,
  drawLivingWorldCreatures,
  drawOuterLakeLiveSparkles,
  drawPostAtmosphereLighting,
  drawSkyAtmosphereBackdrop,
} from './atmosphereEffects';
import {
  ISLAND_CENTER_X,
  ISLAND_CENTER_Y,
  ISLAND_TOTAL_H,
  ISLAND_TOTAL_W,
  footprintCenterWorld,
  getEffectiveFootprint,
  getFitOverviewZoom,
  getFocusZoomForFootprint,
  getVisibleGridBounds,
  gridToWorld,
  screenToWorld,
  sortIsoFootprints,
  worldToTile,
  type CameraState,
} from './isoMath';
import {
  WINDMILL_HUB_OFFSET,
  getStructureSprite,
  getTreeSprite,
  getWindmillBladesSprite,
  prewarmSpriteCache,
} from './spriteCache';
import {
  VALLEY_CY,
  VALLEY_RX,
  VALLEY_RY,
  buildTerrainAtlas,
  renderStaticTerrainLayer,
  traceFootprintDiamond,
  traceTileDiamond,
  type TerrainAtlas,
} from './terrainRenderer';
import {
  attractNearbyNpcsToTarget,
  createInitialNpcs,
  drawNpcSpeechBubbles,
  drawSimpleNpc,
  updateNpcs,
  type NpcAgent,
} from './npcSystem';

export interface ForestCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  fitIsland: () => void;
  centerOnFootprint: (x: number, y: number, w?: number, h?: number, zoom?: number) => void;
  panToGrid: (gx: number, gy: number) => void;
  captureSnapshot: () => void;
  triggerLevelUpBurst: (x: number, y: number, w: number, h: number, reachedMax: boolean) => void;
  triggerPlantBurst: (x: number, y: number, w?: number, h?: number) => void;
}

interface ForestCanvasProps {
  trees: Record<string, PlantedTree>;
  structures: Record<string, PlacedStructure>;
  occupancyMap: Map<string, OccupancyEntry>;
  placementTool: PlacementTool;
  continuousPlace: boolean;
  onToggleContinuousPlace: () => void;
  onCancelPlacement: () => void;
  onTogglePlacementRotation: () => void;
  selectedTile: { x: number; y: number } | null;
  selectedStructureKey: string | null;
  activeSession: ActiveSession | null;
  atmosphere: AtmosphereMode;
  weather: WeatherMode;
  zenMode: boolean;
  onToggleZenMode: () => void;
  onCaptureToast?: () => void;
  onViewportChange?: (camX: number, camY: number, zoom: number, viewW: number, viewH: number) => void;
  onTileClick: (x: number, y: number) => void;
}

interface Particle {
  wx: number;
  wy: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Shockwave {
  wx: number;
  wy: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  color: string;
}

interface BounceAnim {
  startTime: number;
  duration: number;
  intensity: number;
}

const MIN_ZOOM = 0.14;
const MAX_ZOOM = 2.6;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function tileHash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// 52 precomputed live twinkling celestial stars (masked cleanly outside the floating valley!)
const TWINKLE_STARS = Array.from({ length: 52 }, (_, i) => ({
  nx: tileHash(i * 19.7 + 3.1),
  ny: tileHash(i * 31.3 + 8.7),
  speed: 1.4 + tileHash(i * 11.9) * 2.2,
  phase: tileHash(i * 23.1) * Math.PI * 2,
  size: 1.3 + tileHash(i * 7.7) * 1.4,
  parallax: 0.055,
  color: i % 3 === 0 ? '#FFE8B3' : i % 3 === 1 ? '#FFFFFF' : '#BCE8FF',
}));

// 28 gentle golden fireflies drifting softly across the sunlit 100×100 meadow
const MEADOW_FIREFLIES = Array.from({ length: 28 }, (_, i) => ({
  baseGx: 6 + tileHash(i * 17.3 + 2.5) * 88,
  baseGy: 6 + tileHash(i * 29.1 + 9.4) * 88,
  speed: 0.35 + tileHash(i * 13.7) * 0.45,
  phase: tileHash(i * 41.9) * Math.PI * 2,
  radius: 2.2 + tileHash(i * 5.9) * 3.8,
  gold: i % 4 !== 0,
}));

/**
 * Draws live twinkling 4-point celestial stars & periodic golden shooting stars
 * strictly in the deep cosmos surrounding the floating valley (< 0.04ms/frame!).
 */
function drawLiveTwinklingSky(
  ctx: CanvasRenderingContext2D,
  camera: CameraState,
  viewW: number,
  viewH: number,
  time: number
): void {
  const isInsideValley = (sx: number, sy: number) => {
    const wx = (sx - viewW * 0.5) / camera.zoom + camera.x;
    const wy = (sy - viewH * 0.5) / camera.zoom + camera.y;
    const nx = wx / (VALLEY_RX * 0.96);
    const ny = (wy - VALLEY_CY) / (VALLEY_RY * 0.96);
    return nx * nx + ny * ny < 1.0;
  };

  for (let i = 0; i < TWINKLE_STARS.length; i++) {
    const st = TWINKLE_STARS[i];
    const px = (((st.nx * viewW - camera.x * st.parallax) % viewW) + viewW) % viewW;
    const py = (((st.ny * viewH - camera.y * st.parallax) % viewH) + viewH) % viewH;
    if (isInsideValley(px, py)) continue;

    const pulse = 0.5 + 0.5 * Math.sin(time * st.speed + st.phase);
    if (pulse < 0.22) continue;

    const alpha = (pulse - 0.22) / 0.78;
    const arm = st.size * (2.2 + pulse * 2.8);

    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = st.color;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(px - arm, py);
    ctx.lineTo(px + arm, py);
    ctx.moveTo(px, py - arm);
    ctx.lineTo(px, py + arm);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px, py, st.size * (0.45 + pulse * 0.45), 0, Math.PI * 2);
    ctx.fill();
  }

  // Graceful periodic golden shooting star ("étoile filante") every 9 seconds!
  const cycleSec = 9.0;
  const cycleIdx = Math.floor(time / cycleSec);
  const localT = time % cycleSec;
  if (localT < 1.15) {
    const p = localT / 1.15;
    const startX = viewW * (0.12 + tileHash(cycleIdx * 13.7) * 0.58);
    const startY = viewH * (0.04 + tileHash(cycleIdx * 27.1) * 0.24);
    const travelX = 240 + tileHash(cycleIdx * 7.3) * 140;
    const travelY = 85 + tileHash(cycleIdx * 9.1) * 55;
    const headX = startX + travelX * p;
    const headY = startY + travelY * p;

    if (!isInsideValley(headX, headY)) {
      const tailLen = 0.22;
      const tailP = Math.max(0, p - tailLen);
      const tailX = startX + travelX * tailP;
      const tailY = startY + travelY * tailP;
      const fade = Math.sin(p * Math.PI);

      const grad = ctx.createLinearGradient(tailX, tailY, headX, headY);
      grad.addColorStop(0, 'rgba(255, 232, 165, 0)');
      grad.addColorStop(0.7, `rgba(255, 232, 165, ${(fade * 0.55).toFixed(2)})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${(fade * 0.95).toFixed(2)})`);

      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 250, 224, ${(fade * 0.95).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(headX, headY, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
}

/**
 * Draws lightweight GPU-friendly per-level ambient animations for EVERY structure level (0/5 -> 5/5)!
 */
function drawStructureLevelAnimation(
  ctx: CanvasRenderingContext2D,
  st: PlacedStructure,
  wx: number,
  wy: number,
  w: number,
  h: number,
  time: number
): void {
  const def = STRUCTURES_MAP[st.structureId];
  if (!def || def.isGroundLayer) return;

  const span = Math.max(w, h);
  const spread = Math.min(260, (w + h) * 10);
  const seed = st.x * 31 + st.y * 17;
  const isFinished = def.maxLevel === 0 || st.level >= def.maxLevel;

  // === CONSTRUCTION LEVELS 0, 1, 2, 3, 4 (Unique animated cues for EVERY construction stage!) ===
  if (!isFinished) {
    if (st.level === 0) {
      // Level 0 (Fondations): Pulsing golden corner survey beacons + blueprint shimmer
      const pulse = 0.45 + 0.55 * Math.sin(time * 3.4 + seed);
      ctx.fillStyle = `rgba(255, 224, 130, ${pulse.toFixed(2)})`;
      for (const [dx, dy] of [[-spread * 0.7, 0], [spread * 0.7, 0], [0, -spread * 0.25], [0, spread * 0.25]]) {
        ctx.beginPath();
        ctx.arc(wx + dx, wy + dy - 10, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Levels 1..4: Rising golden sparks & scaffolding work shimmer scaling up with current level!
      const sparkCount = st.level + 2;
      const climbH = (26 + st.level * 18) * Math.min(2.4, 0.8 + span * 0.14);
      for (let k = 0; k < sparkCount; k++) {
        const cyc = (time * (0.42 + st.level * 0.06) + k / sparkCount + tileHash(seed + k)) % 1;
        const sx = wx + Math.sin(time * 1.4 + k * 2.1 + seed) * spread * 0.65;
        const sy = wy - 10 - cyc * climbH;
        const alpha = Math.sin(cyc * Math.PI) * 0.88;
        ctx.fillStyle =
          st.level >= 4 && k % 2 === 0
            ? `rgba(178, 235, 242, ${alpha.toFixed(2)})`
            : `rgba(255, 224, 130, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, st.level >= 3 ? 2.3 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  // === LEVEL 5/5 FINISHED STRUCTURE AMBIENT ANIMATIONS (EVERY FINISHED BUILDING IS ALIVE!) ===
  const id = st.structureId;

  if (id === 'windmill') {
    const blades = getWindmillBladesSprite();
    ctx.save();
    ctx.translate(wx + WINDMILL_HUB_OFFSET.x, wy + WINDMILL_HUB_OFFSET.y);
    ctx.rotate(time * 0.72 + seed * 0.1);
    ctx.drawImage(blades.canvas, -blades.anchorX, -blades.anchorY, blades.logicalW, blades.logicalH);
    ctx.restore();
    return;
  }

  if (id === 'watermill') {
    // Rotating waterwheel spray droplets
    for (let k = 0; k < 4; k++) {
      const cyc = (time * 1.3 + k * 0.25) % 1;
      ctx.fillStyle = `rgba(225, 245, 254, ${(1 - cyc).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(wx + 24 + cyc * 14, wy - 12 + cyc * 18, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (
    id === 'fountain' ||
    id === 'waterfall' ||
    id === 'zen_pond' ||
    id === 'roman_baths' ||
    id === 'harbor_pier' ||
    id === 'hanging_gardens' ||
    id === 'my_reality_citadel' ||
    id === 'special_atlantis' ||
    id === 'special_kyoto_sanctuary' ||
    id === 'special_world_tree' ||
    def.category === 'water_lakes'
  ) {
    // Animated shimmering turquoise water ripples + rising mist sparkles
    const rCycle = (time * 0.85 + tileHash(seed)) % 1;
    const rx = Math.min(180, 14 + span * 10) * (0.45 + rCycle * 0.75);
    ctx.strokeStyle = `rgba(224, 247, 250, ${((1 - rCycle) * 0.62).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(wx, wy - 8, rx, rx * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();

    const motes = span >= 12 ? 6 : 3;
    for (let k = 0; k < motes; k++) {
      const cyc = (time * 0.55 + k / motes) % 1;
      const mx = wx + Math.cos(time + k * 2.1) * spread * 0.55;
      const my = wy - 18 - cyc * (45 + span * 10);
      ctx.fillStyle = `rgba(178, 235, 242, ${(Math.sin(cyc * Math.PI) * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (
    id === 'brazier' ||
    id === 'alpine_chalet' ||
    id === 'manor' ||
    id === 'lamp_post' ||
    id === 'lighthouse' ||
    id === 'sun_temple' ||
    id === 'special_golden_pyramid'
  ) {
    // Warm flickering golden flame/beacon pulse + gentle ascending ember/smoke wisps
    const topY =
      id === 'lighthouse'
        ? wy - 212
        : id === 'sun_temple'
          ? wy - 178
          : id === 'special_golden_pyramid'
            ? wy - 335
            : id === 'alpine_chalet' || id === 'manor'
              ? wy - 122
              : id === 'lamp_post'
                ? wy - 56
                : wy - 28;
    const pulse = 0.55 + 0.45 * Math.sin(time * 4.2 + seed);
    ctx.fillStyle = `rgba(255, 241, 168, ${(pulse * 0.75).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(wx, topY, id === 'lighthouse' || id === 'special_golden_pyramid' ? 9 + pulse * 5 : 4 + pulse * 2.5, 0, Math.PI * 2);
    ctx.fill();

    for (let k = 0; k < 3; k++) {
      const cyc = (time * 0.48 + k * 0.33) % 1;
      const px = wx + Math.sin(time * 2 + k * 2) * 8;
      const py = topY - cyc * 34;
      ctx.fillStyle =
        id === 'alpine_chalet' || id === 'manor'
          ? `rgba(220, 230, 238, ${((1 - cyc) * 0.48).toFixed(2)})`
          : `rgba(255, 213, 79, ${((1 - cyc) * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.4 + cyc * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (
    id === 'wizard_tower' ||
    id === 'crystal_spire' ||
    id === 'rune_circle' ||
    id === 'planetarium' ||
    id === 'statue' ||
    id === 'special_galactic_obs' ||
    id === 'special_crystal_palace' ||
    id === 'special_my_reality_empire' ||
    def.category === 'specials' ||
    def.category === 'monuments_art'
  ) {
    // Orbiting luminous celestial / crystalline particles around tower/crown!
    const crownY = wy - Math.min(340, 48 + span * 15);
    const orbitR = Math.min(130, 22 + span * 6);
    const count = span >= 12 ? 7 : 4;
    for (let k = 0; k < count; k++) {
      const ang = time * 0.85 + (k * Math.PI * 2) / count + seed;
      const px = wx + Math.cos(ang) * orbitR;
      const py = crownY + Math.sin(ang) * orbitR * 0.36;
      ctx.fillStyle = k % 2 === 0 ? 'rgba(128, 222, 234, 0.9)' : 'rgba(255, 224, 130, 0.9)';
      ctx.beginPath();
      ctx.arc(px, py, span >= 12 ? 3.2 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // All remaining completed classical buildings, towers, castles, cathedrals & specials:
  // Gentle floating golden starlight / banner gleams around the roofline!
  const roofY = wy - Math.min(310, 42 + span * 14);
  for (let k = 0; k < (span >= 8 ? 4 : 2); k++) {
    const cyc = (time * 0.36 + k * 0.25 + tileHash(seed + k * 3)) % 1;
    const tw = Math.sin(cyc * Math.PI);
    const px = wx + Math.cos(seed + k * 2.4 + time * 0.4) * Math.min(120, 18 + span * 6);
    const py = roofY + Math.sin(k * 1.9) * 18 - cyc * 16;
    ctx.fillStyle = `rgba(255, 236, 179, ${(tw * 0.82).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export const ForestCanvas = forwardRef<ForestCanvasHandle, ForestCanvasProps>(
  function ForestCanvas(
    {
      trees,
      structures,
      occupancyMap,
      placementTool,
      continuousPlace,
      onToggleContinuousPlace,
      onCancelPlacement,
      onTogglePlacementRotation,
      selectedTile,
      selectedStructureKey,
      activeSession,
      atmosphere,
      weather,
      zenMode,
      onToggleZenMode,
      onCaptureToast,
      onViewportChange,
      onTileClick,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const terrainCanvasRef = useRef<HTMLCanvasElement>(null);
    const worldCanvasRef = useRef<HTMLCanvasElement>(null);
    const terrainAtlasRef = useRef<TerrainAtlas | null>(null);

    const zoomBadgeRef = useRef<HTMLDivElement>(null);
    const hoverReadoutRef = useRef<HTMLDivElement>(null);

    const treesRef = useRef(trees);
    treesRef.current = trees;
    const structuresRef = useRef(structures);
    structuresRef.current = structures;
    const occupancyRef = useRef(occupancyMap);
    occupancyRef.current = occupancyMap;
    const placementToolRef = useRef(placementTool);
    placementToolRef.current = placementTool;
    const selectedTileRef = useRef(selectedTile);
    selectedTileRef.current = selectedTile;
    const selectedStructureKeyRef = useRef(selectedStructureKey);
    selectedStructureKeyRef.current = selectedStructureKey;
    const activeSessionRef = useRef(activeSession);
    activeSessionRef.current = activeSession;
    const atmosphereRef = useRef<AtmosphereMode>(atmosphere);
    atmosphereRef.current = atmosphere;
    const weatherRef = useRef<WeatherMode>(weather);
    weatherRef.current = weather;
    const keysPressedRef = useRef<Set<string>>(new Set());
    const onViewportChangeRef = useRef(onViewportChange);
    onViewportChangeRef.current = onViewportChange;
    const lastViewportEmitRef = useRef(0);

    const viewSizeRef = useRef({ w: 1280, h: 800, dpr: 1 });
    const cameraRef = useRef<CameraState>({
      x: ISLAND_CENTER_X,
      y: ISLAND_CENTER_Y,
      zoom: 0.42,
    });
    const targetCameraRef = useRef<CameraState>({
      x: ISLAND_CENTER_X,
      y: ISLAND_CENTER_Y,
      zoom: 0.42,
    });

    const lastTerrainCamRef = useRef({ x: NaN, y: NaN, zoom: NaN, w: 0, h: 0 });
    const hoveredTileRef = useRef<{ x: number; y: number } | null>(null);
    const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
    const dragStateRef = useRef({
      active: false,
      moved: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
    });
    const pinchLastDistRef = useRef<number | null>(null);

    const particlesRef = useRef<Particle[]>([]);
    const shockwavesRef = useRef<Shockwave[]>([]);
    const bouncesRef = useRef<Map<string, BounceAnim>>(new Map());

    // === LOW-END PC OPTIMIZATION: CACHED TOPOLOGICAL DEPTH SORT + 50 VISITING NPCS ===
    type CachedStaticItem =
      | {
        kind: 'tree';
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
        tree: PlantedTree;
      }
      | {
        kind: 'structure';
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
        structure: PlacedStructure;
        effW: number;
        effH: number;
      };

    type GroundStructureItem = {
      structure: PlacedStructure;
      effW: number;
      effH: number;
      maxX: number;
      maxY: number;
    };

    const sortedStaticRef = useRef<CachedStaticItem[]>([]);
    const groundStructuresRef = useRef<GroundStructureItem[]>([]);
    const npcsRef = useRef<NpcAgent[]>(createInitialNpcs());
    const prevStructIdsRef = useRef<Set<string>>(new Set());
    const prevTreeKeysRef = useRef<Set<string>>(new Set());

    useEffect(() => {
      // 1. Rebuild cached sorted static render list ONCE per placement/update (never 60×/sec!)
      const ground: GroundStructureItem[] = [];
      const standing: CachedStaticItem[] = [];

      for (const st of Object.values(structures)) {
        const def = STRUCTURES_MAP[st.structureId];
        if (!def) continue;
        const { w, h } = getEffectiveFootprint(def.width, def.height, st.rotation);
        const maxX = st.x + w - 1;
        const maxY = st.y + h - 1;
        if (def.isGroundLayer) {
          ground.push({ structure: st, effW: w, effH: h, maxX, maxY });
        } else {
          standing.push({
            kind: 'structure',
            minX: st.x,
            minY: st.y,
            maxX,
            maxY,
            structure: st,
            effW: w,
            effH: h,
          });
        }
      }

      for (const tree of Object.values(trees)) {
        standing.push({
          kind: 'tree',
          minX: tree.x,
          minY: tree.y,
          maxX: tree.x,
          maxY: tree.y,
          tree,
        });
      }

      groundStructuresRef.current = ground;
      sortedStaticRef.current = sortIsoFootprints(standing);

      // 2. Detect newly placed structures/trees (1-2 new items) and attract 3 nearby NPCs!
      const nextStructIds = new Set(Object.keys(structures));
      const newStructIds: string[] = [];
      for (const id of nextStructIds) {
        if (!prevStructIdsRef.current.has(id)) newStructIds.push(id);
      }
      prevStructIdsRef.current = nextStructIds;

      if (newStructIds.length > 0 && newStructIds.length <= 2) {
        const latestId = newStructIds[newStructIds.length - 1];
        const st = structures[latestId];
        if (st && !STRUCTURES_MAP[st.structureId]?.isGroundLayer) {
          attractNearbyNpcsToTarget(npcsRef.current, 'structure', latestId, structures, trees);
        }
      }

      const nextTreeKeys = new Set(Object.keys(trees));
      const newTreeKeys: string[] = [];
      for (const k of nextTreeKeys) {
        if (!prevTreeKeysRef.current.has(k)) newTreeKeys.push(k);
      }
      prevTreeKeysRef.current = nextTreeKeys;

      if (newTreeKeys.length > 0 && newTreeKeys.length <= 2) {
        const latestKey = newTreeKeys[newTreeKeys.length - 1];
        attractNearbyNpcsToTarget(npcsRef.current, 'tree', latestKey, structures, trees);
      }
    }, [trees, structures]);

    const clampCameraTarget = (target: CameraState) => {
      const boundX = ISLAND_TOTAL_W * 0.64;
      const boundYMin = -360;
      const boundYMax = ISLAND_TOTAL_H + 380;
      target.x = clamp(target.x, -boundX, boundX);
      target.y = clamp(target.y, boundYMin, boundYMax);
      target.zoom = clamp(target.zoom, MIN_ZOOM, MAX_ZOOM);
    };

    const updateHoverDomReadout = (tile: { x: number; y: number } | null) => {
      const el = hoverReadoutRef.current;
      if (!el) return;

      const tool = placementToolRef.current;
      if (!tile) {
        if (tool) {
          const isMove = tool.kind === 'move_tree' || tool.kind === 'move_structure';
          const isInv = tool.kind === 'place_inventory';
          const name =
            tool.kind === 'tree'
              ? SPECIES_MAP[tool.speciesId].name
              : tool.kind === 'structure'
                ? STRUCTURES_MAP[tool.structureId].name
                : tool.kind === 'move_tree'
                  ? SPECIES_MAP[tool.tree.speciesId].name
                  : tool.kind === 'move_structure'
                    ? STRUCTURES_MAP[tool.structure.structureId].name
                    : tool.item.kind === 'tree'
                      ? SPECIES_MAP[tool.item.speciesId].name
                      : STRUCTURES_MAP[tool.item.structureId].name;
          const verb = isMove
            ? 'Mode déplacement'
            : isInv
              ? 'Pose depuis l’Inventaire'
              : 'Mode pose';
          el.innerHTML = `<span class="text-[#FFE082]">${verb} : ${name}</span><span class="text-[#8FA2B7]">· Cliquez sur le domaine 100×100 (Échap pour annuler)</span>`;
        } else {
          el.innerHTML =
            '<span class="text-[#8FA2B7]">Domaine 100×100 (10 000 cases) · Ouvrez le Coffre ou l’Inventaire</span>';
        }
        return;
      }

      const occ = occupancyRef.current.get(tileKey(tile.x, tile.y));
      const coordHtml = `<span class="font-mono text-[11px] text-[#C5A059] bg-[#C5A059]/12 px-1.5 py-0.5 rounded">(${tile.x + 1}, ${tile.y + 1})</span>`;

      if (tool && !activeSessionRef.current) {
        const structId =
          tool.kind === 'structure'
            ? tool.structureId
            : tool.kind === 'move_structure'
              ? tool.structure.structureId
              : tool.kind === 'place_inventory' && tool.item.kind === 'structure'
                ? tool.item.structureId
                : null;
        if (structId) {
          const def = STRUCTURES_MAP[structId];
          const toolRot =
            tool.kind === 'structure' || tool.kind === 'move_structure' || tool.kind === 'place_inventory'
              ? tool.rotation
              : 0;
          const rot: 0 | 1 = def.rotatable ? toolRot : 0;
          const { w, h } = getEffectiveFootprint(def.width, def.height, rot);
          const ignoreStructId = tool.kind === 'move_structure' ? tool.sourceId : null;
          let canPlace = tile.x + w <= GRID_SIZE && tile.y + h <= GRID_SIZE;
          if (canPlace) {
            for (let dx = 0; dx < w && canPlace; dx++) {
              for (let dy = 0; dy < h; dy++) {
                const entry = occupancyRef.current.get(tileKey(tile.x + dx, tile.y + dy));
                if (entry && !(ignoreStructId && entry.kind === 'structure' && entry.id === ignoreStructId)) {
                  canPlace = false;
                  break;
                }
              }
            }
          }
          if (canPlace) {
            const actionTxt = tool.kind === 'move_structure' ? 'déplacer' : 'poser';
            el.innerHTML = `${coordHtml}<span class="text-[#FFE8B3]">Cliquer pour ${actionTxt} <strong class="text-[#F4F1EA]">${def.name}</strong> (${w}×${h})</span>`;
          } else {
            el.innerHTML = `${coordHtml}<span class="text-rose-300">Emplacement indisponible (${w}×${h} requis)</span>`;
          }
        } else {
          const spId =
            tool.kind === 'tree'
              ? tool.speciesId
              : tool.kind === 'move_tree'
                ? tool.tree.speciesId
                : tool.kind === 'place_inventory' && tool.item.kind === 'tree'
                  ? tool.item.speciesId
                  : null;
          if (spId) {
            const spec = SPECIES_MAP[spId];
            const ignoreTreeKey = tool.kind === 'move_tree' ? tool.sourceKey : null;
            const blocked = Boolean(
              occ && !(ignoreTreeKey && occ.kind === 'tree' && occ.key === ignoreTreeKey)
            );
            if (!blocked) {
              const actionTxt = tool.kind === 'move_tree' ? 'déplacer' : 'planter';
              el.innerHTML = `${coordHtml}<span class="text-[#FFE8B3]">Cliquer pour ${actionTxt} <strong class="text-[#F4F1EA]">${spec.name}</strong></span>`;
            } else {
              el.innerHTML = `${coordHtml}<span class="text-rose-300">Case déjà occupée</span>`;
            }
          }
        }
        return;
      }

      if (occ?.kind === 'tree') {
        const spec = SPECIES_MAP[occ.tree.speciesId];
        el.innerHTML = `${coordHtml}<span class="inline-block w-2 h-2 rounded-full" style="background:${spec.accentColor}"></span><span class="font-medium text-[#F4F1EA]">${spec.name}</span><span class="text-[#8FA2B7]">Niveau ${occ.tree.growthLevel}/5 · Cliquer pour chrono</span>`;
      } else if (occ?.kind === 'structure') {
        const stDef = STRUCTURES_MAP[occ.structure.structureId];
        const statusLabel =
          stDef.maxLevel === 0 || occ.structure.level >= stDef.maxLevel
            ? 'Achevé (5/5)'
            : `Niveau ${occ.structure.level}/${stDef.maxLevel} · Cliquer pour construire`;
        el.innerHTML = `${coordHtml}<span class="inline-block w-2 h-2 rounded-full" style="background:${stDef.accentColor}"></span><span class="font-medium text-[#F4F1EA]">${stDef.name}</span><span class="text-[#FFE082]">${statusLabel}</span>`;
      } else {
        el.innerHTML = `${coordHtml}<span class="text-[#8FA2B7]">Terrain libre · Ouvrez le Coffre pour planter ou bâtir</span>`;
      }
    };

    const spawnLevelUpBurst = (x: number, y: number, w: number, h: number, reachedMax: boolean) => {
      const { wx, wy } = footprintCenterWorld(x, y, w, h);
      const spanScale = 1 + Math.min(2.8, (Math.max(w, h) - 1) * 0.18);
      const count = reachedMax ? 58 : 30;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = (reachedMax ? 58 : 38) * spanScale + Math.random() * 64;
        const colors = reachedMax
          ? ['#FFE082', '#C5A059', '#FFF9C4', '#4DD0E1', '#FFFFFF']
          : ['#FFE082', '#C5A059', '#FFF8E1', '#AED581'];
        particlesRef.current.push({
          wx: wx + (Math.random() - 0.5) * 24 * spanScale,
          wy: wy - 20 - Math.random() * 34 * spanScale,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.5 - (reachedMax ? 62 : 40),
          life: 0,
          maxLife: (reachedMax ? 1.5 : 1.0) + Math.random() * 0.5,
          size: (reachedMax ? 3.0 : 2.1) + Math.random() * 2.2,
          color: colors[i % colors.length],
        });
      }
      shockwavesRef.current.push({
        wx,
        wy,
        life: 0,
        maxLife: reachedMax ? 1.15 : 0.8,
        maxRadius: (reachedMax ? 115 : 68) * spanScale,
        color: reachedMax ? '#FFE082' : '#C5A059',
      });
      bouncesRef.current.set(tileKey(x, y), {
        startTime: performance.now() / 1000,
        duration: reachedMax ? 0.9 : 0.65,
        intensity: reachedMax ? 0.22 : 0.16,
      });
    };

    const spawnPlantBurst = (x: number, y: number, w = 1, h = 1) => {
      const { wx, wy } = footprintCenterWorld(x, y, w, h);
      const spanScale = 1 + Math.min(2.4, (Math.max(w, h) - 1) * 0.16);
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.25;
        const speed = (24 + Math.random() * 34) * spanScale;
        particlesRef.current.push({
          wx,
          wy: wy - 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.4 - 20,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.25,
          size: 2.0 + Math.random() * 1.4,
          color: i % 2 === 0 ? '#FFE082' : '#AED581',
        });
      }
      shockwavesRef.current.push({
        wx,
        wy,
        life: 0,
        maxLife: 0.55,
        maxRadius: 42 * spanScale,
        color: '#C5A059',
      });
      bouncesRef.current.set(tileKey(x, y), {
        startTime: performance.now() / 1000,
        duration: 0.45,
        intensity: 0.18,
      });
    };

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        targetCameraRef.current.zoom = clamp(targetCameraRef.current.zoom * 1.32, MIN_ZOOM, MAX_ZOOM);
        clampCameraTarget(targetCameraRef.current);
      },
      zoomOut: () => {
        targetCameraRef.current.zoom = clamp(targetCameraRef.current.zoom / 1.32, MIN_ZOOM, MAX_ZOOM);
        clampCameraTarget(targetCameraRef.current);
      },
      fitIsland: () => {
        const { w, h } = viewSizeRef.current;
        targetCameraRef.current = {
          x: ISLAND_CENTER_X,
          y: ISLAND_CENTER_Y + 14,
          zoom: getFitOverviewZoom(w, h),
        };
      },
      centerOnFootprint: (x: number, y: number, w = 1, h = 1, zoom?: number) => {
        const { wx, wy } = footprintCenterWorld(x, y, w, h);
        const z = zoom ?? getFocusZoomForFootprint(w, h);
        const vertLift = Math.max(22, Math.max(w, h) * 8);
        targetCameraRef.current = {
          x: wx,
          y: wy - vertLift,
          zoom: clamp(z, MIN_ZOOM, MAX_ZOOM),
        };
        clampCameraTarget(targetCameraRef.current);
      },
      panToGrid: (gx: number, gy: number) => {
        const { wx, wy } = gridToWorld(gx, gy);
        targetCameraRef.current.x = wx;
        targetCameraRef.current.y = wy;
        clampCameraTarget(targetCameraRef.current);
      },
      captureSnapshot: () => {
        const tCan = terrainCanvasRef.current;
        const wCan = worldCanvasRef.current;
        if (!tCan || !wCan) return;
        const out = document.createElement('canvas');
        out.width = tCan.width;
        out.height = tCan.height;
        const oCtx = out.getContext('2d');
        if (!oCtx) return;
        oCtx.drawImage(tCan, 0, 0);
        oCtx.drawImage(wCan, 0, 0);
        // Subtle luxury golden postcard signature in bottom-right corner
        oCtx.save();
        const pad = Math.round(out.width * 0.018);
        oCtx.font = `600 ${Math.max(18, Math.round(out.width * 0.014))}px "Cormorant Garamond", Georgia, serif`;
        oCtx.textAlign = 'right';
        oCtx.textBaseline = 'bottom';
        oCtx.fillStyle = 'rgba(255, 232, 179, 0.85)';
        oCtx.shadowColor = 'rgba(0,0,0,0.65)';
        oCtx.shadowBlur = 8;
        oCtx.fillText('My Reality · Forest 100×100', out.width - pad, out.height - pad);
        oCtx.restore();
        const url = out.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = `my-reality-forest-${new Date().toISOString().slice(0, 10)}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        onCaptureToast?.();
      },
      triggerLevelUpBurst: spawnLevelUpBurst,
      triggerPlantBurst: spawnPlantBurst,
    }));

    useEffect(() => {
      prewarmSpriteCache();
      terrainAtlasRef.current = buildTerrainAtlas();

      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        viewSizeRef.current = {
          w: Math.max(320, rect.width),
          h: Math.max(240, rect.height),
          dpr,
        };
        const initialZoom = clamp(getFitOverviewZoom(rect.width, rect.height) * 1.38, 0.26, 0.56);
        cameraRef.current = { x: ISLAND_CENTER_X, y: ISLAND_CENTER_Y - 12, zoom: initialZoom };
        targetCameraRef.current = { ...cameraRef.current };
      }
    }, []);

    useEffect(() => {
      updateHoverDomReadout(hoveredTileRef.current);
    }, [placementTool, trees, structures]);

    useEffect(() => {
      const container = containerRef.current;
      const terrainCanvas = terrainCanvasRef.current;
      const worldCanvas = worldCanvasRef.current;
      if (!container || !terrainCanvas || !worldCanvas) return;

      const resizeCanvases = () => {
        const rect = container.getBoundingClientRect();
        const w = Math.max(1, Math.floor(rect.width));
        const h = Math.max(1, Math.floor(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        viewSizeRef.current = { w, h, dpr };

        for (const c of [terrainCanvas, worldCanvas]) {
          c.width = Math.floor(w * dpr);
          c.height = Math.floor(h * dpr);
          c.style.width = `${w}px`;
          c.style.height = `${h}px`;
        }
        lastTerrainCamRef.current.w = 0;
      };

      resizeCanvases();
      const ro = new ResizeObserver(resizeCanvases);
      ro.observe(container);

      const onKeyDownCam = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const k = e.key.toLowerCase();
        if (
          k === 'arrowup' ||
          k === 'arrowdown' ||
          k === 'arrowleft' ||
          k === 'arrowright' ||
          k === 'w' ||
          k === 'a' ||
          k === 's' ||
          k === 'd' ||
          k === 'z' ||
          k === 'q'
        ) {
          keysPressedRef.current.add(k);
        }
      };
      const onKeyUpCam = (e: KeyboardEvent) => {
        keysPressedRef.current.delete(e.key.toLowerCase());
      };
      const onBlurCam = () => keysPressedRef.current.clear();
      window.addEventListener('keydown', onKeyDownCam);
      window.addEventListener('keyup', onKeyUpCam);
      window.addEventListener('blur', onBlurCam);

      let rafId = 0;
      let lastFrameMs = performance.now();
      let lastZoomDisplay = -1;

      const renderFrame = (nowMs: number) => {
        const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
        lastFrameMs = nowMs;
        const time = nowMs / 1000;

        const { w: viewW, h: viewH, dpr } = viewSizeRef.current;
        const cam = cameraRef.current;
        const tgt = targetCameraRef.current;

        // Smooth 60 FPS WASD / ZQSD + Arrow-Key camera gliding!
        if (keysPressedRef.current.size > 0) {
          const keys = keysPressedRef.current;
          let mx = 0;
          let my = 0;
          if (keys.has('arrowleft') || keys.has('a') || keys.has('q')) mx -= 1;
          if (keys.has('arrowright') || keys.has('d')) mx += 1;
          if (keys.has('arrowup') || keys.has('w') || keys.has('z')) my -= 1;
          if (keys.has('arrowdown') || keys.has('s')) my += 1;
          if (mx !== 0 || my !== 0) {
            const norm = Math.hypot(mx, my);
            const panSpeed = (620 / Math.max(0.18, cam.zoom)) * dt;
            tgt.x += (mx / norm) * panSpeed;
            tgt.y += (my / norm) * panSpeed;
            clampCameraTarget(tgt);
          }
        }

        const dx = tgt.x - cam.x;
        const dy = tgt.y - cam.y;
        const dz = tgt.zoom - cam.zoom;
        if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05 || Math.abs(dz) > 0.0004) {
          const ease = 1 - Math.exp(-dt * 12);
          cam.x += dx * ease;
          cam.y += dy * ease;
          cam.zoom += dz * ease;
        } else {
          cam.x = tgt.x;
          cam.y = tgt.y;
          cam.zoom = tgt.zoom;
        }

        const pct = Math.round(cam.zoom * 100);
        if (pct !== lastZoomDisplay && zoomBadgeRef.current) {
          lastZoomDisplay = pct;
          zoomBadgeRef.current.textContent = `${pct}%`;
        }

        // === LAYER 1: STATIC 100×100 + FULL-CIRCLE FOREST ATLAS ===
        const lastT = lastTerrainCamRef.current;
        const terrainDirty =
          lastT.w !== viewW ||
          lastT.h !== viewH ||
          Math.abs(lastT.x - cam.x) > 0.01 ||
          Math.abs(lastT.y - cam.y) > 0.01 ||
          Math.abs(lastT.zoom - cam.zoom) > 0.0001;

        if (terrainDirty && terrainAtlasRef.current) {
          const tCtx = terrainCanvas.getContext('2d', { alpha: false });
          if (tCtx) {
            renderStaticTerrainLayer(tCtx, terrainAtlasRef.current, cam, viewW, viewH, dpr);
          }
          lastT.x = cam.x;
          lastT.y = cam.y;
          lastT.zoom = cam.zoom;
          lastT.w = viewW;
          lastT.h = viewH;

          // Throttled viewport notification for interactive MiniMap (~12 Hz max while panning)
          if (onViewportChangeRef.current && nowMs - lastViewportEmitRef.current > 80) {
            lastViewportEmitRef.current = nowMs;
            onViewportChangeRef.current(cam.x, cam.y, cam.zoom, viewW, viewH);
          }
        }

        // === LAYER 2: DYNAMIC SPRITES, LIVING CREATURES & ATMOSPHERIC LIGHTING ===
        const ctx = worldCanvas.getContext('2d');
        if (!ctx) {
          rafId = requestAnimationFrame(renderFrame);
          return;
        }

        const atmos = atmosphereRef.current;
        const curWeather = weatherRef.current;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, viewW, viewH);

        // Polar aurora curtains / sunset sky bloom + live twinkling stars & shooting stars!
        drawSkyAtmosphereBackdrop(ctx, cam, viewW, viewH, time, atmos);
        drawLiveTwinklingSky(ctx, cam, viewW, viewH, time);

        ctx.save();
        ctx.translate(viewW * 0.5, viewH * 0.5);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.translate(-cam.x, -cam.y);

        // Gentle drifting cloud shadows across sunlit meadow + live outer alpine lake sparkles!
        drawDriftingCloudShadows(ctx, time, atmos, curWeather);
        drawOuterLakeLiveSparkles(ctx, cam, viewW, viewH, time, atmos);

        const bounds = getVisibleGridBounds(cam, viewW, viewH, 10);
        const currentTrees = treesRef.current;
        const currentStructures = structuresRef.current;
        const hovered = hoveredTileRef.current;
        const selected = selectedTileRef.current;
        const selectedStructId = selectedStructureKeyRef.current;
        const activeSess = activeSessionRef.current;
        const tool = placementToolRef.current;

        // Advance all 50 simple visiting NPCs smoothly (< 0.05ms)
        updateNpcs(npcsRef.current, dt, time, currentStructures, currentTrees, activeSess);

        type DynamicOverlayItem =
          | {
            kind: 'ghost_tree';
            minX: number;
            minY: number;
            maxX: number;
            maxY: number;
            speciesId: NonNullable<PlacementTool & { kind: 'tree' }>['speciesId'];
            level: 0 | 1 | 2 | 3 | 4 | 5;
          }
          | {
            kind: 'ghost_structure';
            minX: number;
            minY: number;
            maxX: number;
            maxY: number;
            structureId: NonNullable<PlacementTool & { kind: 'structure' }>['structureId'];
            rotation: 0 | 1;
            effW: number;
            effH: number;
            level: number;
          };

        type RenderEntry = CachedStaticItem | DynamicOverlayItem | { kind: 'npc'; npc: NpcAgent };

        let ghostOverlay: DynamicOverlayItem | null = null;

        // PASS A: Ground paths (cached list, frustum culled)
        const groundList = groundStructuresRef.current;
        for (let i = 0; i < groundList.length; i++) {
          const g = groundList[i];
          const st = g.structure;
          if (
            g.maxX < bounds.minX ||
            st.x > bounds.maxX ||
            g.maxY < bounds.minY ||
            st.y > bounds.maxY
          ) {
            continue;
          }
          const { wx, wy } = footprintCenterWorld(st.x, st.y, g.effW, g.effH);
          const sprite = getStructureSprite(st.structureId, st.rotation, st.level);
          ctx.drawImage(
            sprite.canvas,
            wx - sprite.anchorX,
            wy - sprite.anchorY,
            sprite.logicalW,
            sprite.logicalH
          );
          // Subtle live sunlight shimmer on placed seamless water lake tiles!
          if (
            cam.zoom >= 0.4 &&
            STRUCTURES_MAP[st.structureId]?.category === 'water_lakes'
          ) {
            const shimmer = 0.5 + 0.5 * Math.sin(time * 2.2 + st.x * 1.7 + st.y * 2.3);
            if (shimmer > 0.45) {
              ctx.strokeStyle = `rgba(232, 252, 255, ${((shimmer - 0.45) * 0.85).toFixed(2)})`;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(wx - 7, wy - 1);
              ctx.lineTo(wx + 7, wy - 1);
              ctx.stroke();
            }
          }
        }

        // PASS B: Selections, Active Chrono Aura & Placement / Idle Hover
        if (selected) {
          const { wx, wy } = gridToWorld(selected.x, selected.y);
          traceTileDiamond(ctx, wx, wy, 1);
          ctx.fillStyle = 'rgba(197, 160, 89, 0.24)';
          ctx.fill();
          ctx.strokeStyle = '#FFE082';
          ctx.lineWidth = Math.max(1.5, 2.2 / cam.zoom);
          ctx.stroke();
        }

        if (selectedStructId && currentStructures[selectedStructId]) {
          const st = currentStructures[selectedStructId];
          const def = STRUCTURES_MAP[st.structureId];
          const { w, h } = getEffectiveFootprint(def.width, def.height, st.rotation);
          traceFootprintDiamond(ctx, st.x, st.y, w, h, 1);
          ctx.fillStyle = 'rgba(197, 160, 89, 0.2)';
          ctx.fill();
          ctx.strokeStyle = '#FFE082';
          ctx.lineWidth = Math.max(1.8, 2.4 / cam.zoom);
          ctx.stroke();
        }

        if (activeSess) {
          const pulse = 0.5 + 0.5 * Math.sin(time * 3.2);
          traceFootprintDiamond(ctx, activeSess.x, activeSess.y, activeSess.footprintW, activeSess.footprintH, 0.5);
          ctx.fillStyle = `rgba(197, 160, 89, ${(0.22 + pulse * 0.14).toFixed(2)})`;
          ctx.fill();
          ctx.strokeStyle = '#FFE082';
          ctx.lineWidth = Math.max(2.0, 2.8 / cam.zoom);
          ctx.stroke();

          const { wx, wy } = footprintCenterWorld(
            activeSess.x,
            activeSess.y,
            activeSess.footprintW,
            activeSess.footprintH
          );
          const expand = (time * 0.6) % 1;
          const baseRx = (activeSess.footprintW + activeSess.footprintH) * 16;
          ctx.strokeStyle = `rgba(255, 224, 130, ${((1 - expand) * 0.62).toFixed(2)})`;
          ctx.lineWidth = Math.max(1.4, 2 / cam.zoom);
          ctx.beginPath();
          ctx.ellipse(
            wx,
            wy,
            baseRx * (0.9 + expand * 0.45),
            baseRx * 0.357 * (0.9 + expand * 0.45),
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        if (hovered) {
          if (tool && !activeSess) {
            const structId =
              tool.kind === 'structure'
                ? tool.structureId
                : tool.kind === 'move_structure'
                  ? tool.structure.structureId
                  : tool.kind === 'place_inventory' && tool.item.kind === 'structure'
                    ? tool.item.structureId
                    : null;

            if (structId) {
              const def = STRUCTURES_MAP[structId];
              const toolRot =
                tool.kind === 'structure' || tool.kind === 'move_structure' || tool.kind === 'place_inventory'
                  ? tool.rotation
                  : 0;
              const rot: 0 | 1 = def.rotatable ? toolRot : 0;
              const { w, h } = getEffectiveFootprint(def.width, def.height, rot);
              const ignoreStructId = tool.kind === 'move_structure' ? tool.sourceId : null;
              const ghostLevel =
                tool.kind === 'move_structure'
                  ? tool.structure.level
                  : tool.kind === 'place_inventory' && tool.item.kind === 'structure'
                    ? tool.item.level
                    : def.maxLevel;

              let allValid = hovered.x + w <= GRID_SIZE && hovered.y + h <= GRID_SIZE;
              const blockedCells: [number, number][] = [];

              for (let dx = 0; dx < w; dx++) {
                for (let dy = 0; dy < h; dy++) {
                  const tx = hovered.x + dx;
                  const ty = hovered.y + dy;
                  if (tx >= GRID_SIZE || ty >= GRID_SIZE) {
                    allValid = false;
                  } else {
                    const entry = occupancyRef.current.get(tileKey(tx, ty));
                    if (entry && !(ignoreStructId && entry.kind === 'structure' && entry.id === ignoreStructId)) {
                      allValid = false;
                      if (blockedCells.length < 120) blockedCells.push([tx, ty]);
                    }
                  }
                }
              }

              const clampedW = Math.min(w, GRID_SIZE - hovered.x);
              const clampedH = Math.min(h, GRID_SIZE - hovered.y);
              if (clampedW > 0 && clampedH > 0) {
                traceFootprintDiamond(ctx, hovered.x, hovered.y, clampedW, clampedH, 0.5);
                ctx.fillStyle = allValid
                  ? 'rgba(197, 160, 89, 0.26)'
                  : 'rgba(244, 63, 94, 0.24)';
                ctx.fill();
                ctx.strokeStyle = allValid ? '#FFE082' : '#FB7185';
                ctx.lineWidth = Math.max(1.8, 2.5 / cam.zoom);
                ctx.stroke();
              }

              for (let i = 0; i < blockedCells.length; i++) {
                const [bx, by] = blockedCells[i];
                const { wx, wy } = gridToWorld(bx, by);
                traceTileDiamond(ctx, wx, wy, 1);
                ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
                ctx.fill();
              }

              if (allValid) {
                if (def.isGroundLayer) {
                  const { wx, wy } = footprintCenterWorld(hovered.x, hovered.y, w, h);
                  const sprite = getStructureSprite(def.id, rot, ghostLevel);
                  ctx.save();
                  ctx.globalAlpha = 0.82;
                  ctx.drawImage(sprite.canvas, wx - sprite.anchorX, wy - sprite.anchorY, sprite.logicalW, sprite.logicalH);
                  ctx.restore();
                } else {
                  ghostOverlay = {
                    kind: 'ghost_structure',
                    minX: hovered.x,
                    minY: hovered.y,
                    maxX: hovered.x + w - 1,
                    maxY: hovered.y + h - 1,
                    structureId: def.id,
                    rotation: rot,
                    effW: w,
                    effH: h,
                    level: ghostLevel,
                  };
                }
              }
            } else {
              const spId =
                tool.kind === 'tree'
                  ? tool.speciesId
                  : tool.kind === 'move_tree'
                    ? tool.tree.speciesId
                    : tool.kind === 'place_inventory' && tool.item.kind === 'tree'
                      ? tool.item.speciesId
                      : null;
              if (spId) {
                const ignoreTreeKey = tool.kind === 'move_tree' ? tool.sourceKey : null;
                const occEntry = occupancyRef.current.get(tileKey(hovered.x, hovered.y));
                const occupied = Boolean(
                  occEntry && !(ignoreTreeKey && occEntry.kind === 'tree' && occEntry.key === ignoreTreeKey)
                );
                const { wx, wy } = gridToWorld(hovered.x, hovered.y);
                traceTileDiamond(ctx, wx, wy, 0.5);
                ctx.fillStyle = occupied ? 'rgba(244, 63, 94, 0.32)' : 'rgba(197, 160, 89, 0.3)';
                ctx.fill();
                ctx.strokeStyle = occupied ? '#FB7185' : '#FFE082';
                ctx.lineWidth = Math.max(1.6, 2.2 / cam.zoom);
                ctx.stroke();

                if (!occupied) {
                  const ghostLvl =
                    tool.kind === 'move_tree'
                      ? tool.tree.growthLevel
                      : tool.kind === 'place_inventory' && tool.item.kind === 'tree'
                        ? tool.item.growthLevel
                        : 1;
                  ghostOverlay = {
                    kind: 'ghost_tree',
                    minX: hovered.x,
                    minY: hovered.y,
                    maxX: hovered.x,
                    maxY: hovered.y,
                    speciesId: spId,
                    level: ghostLvl,
                  };
                }
              }
            }
          } else {
            const occ = occupancyRef.current.get(tileKey(hovered.x, hovered.y));
            if (occ?.kind === 'structure') {
              const def = STRUCTURES_MAP[occ.structure.structureId];
              const { w, h } = getEffectiveFootprint(def.width, def.height, occ.structure.rotation);
              traceFootprintDiamond(ctx, occ.structure.x, occ.structure.y, w, h, 0.8);
              ctx.fillStyle = 'rgba(197, 160, 89, 0.14)';
              ctx.fill();
              ctx.strokeStyle = 'rgba(230, 201, 139, 0.78)';
              ctx.lineWidth = Math.max(1.4, 2 / cam.zoom);
              ctx.stroke();
            } else {
              const { wx, wy } = gridToWorld(hovered.x, hovered.y);
              traceTileDiamond(ctx, wx, wy, 0.8);
              ctx.fillStyle = occ ? 'rgba(197, 160, 89, 0.16)' : 'rgba(255, 255, 255, 0.08)';
              ctx.fill();
              ctx.strokeStyle = occ ? '#C5A059' : 'rgba(255, 255, 255, 0.35)';
              ctx.lineWidth = Math.max(1.1, 1.5 / cam.zoom);
              ctx.stroke();
            }
          }
        }

        // Shockwaves
        for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
          const sw = shockwavesRef.current[i];
          sw.life += dt;
          if (sw.life >= sw.maxLife) {
            shockwavesRef.current.splice(i, 1);
            continue;
          }
          if (sw.life < 0) continue;
          const p = sw.life / sw.maxLife;
          const r = 12 + (1 - Math.pow(1 - p, 3)) * sw.maxRadius;
          ctx.save();
          ctx.globalAlpha = (1 - p) * 0.85;
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = Math.max(1.5, (1 - p) * 4);
          ctx.beginPath();
          ctx.ellipse(sw.wx, sw.wy, r, r * 0.357, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Collect frustum-culled items from PRE-SORTED static cache (ZERO O(n^2) sort per frame!)
        const visibleStatic: CachedStaticItem[] = [];
        const visibleMultiIndices: number[] = [];
        const cachedStatic = sortedStaticRef.current;
        for (let i = 0; i < cachedStatic.length; i++) {
          const item = cachedStatic[i];
          if (
            item.maxX < bounds.minX ||
            item.minX > bounds.maxX ||
            item.maxY < bounds.minY ||
            item.minY > bounds.maxY
          ) {
            continue;
          }
          if (item.maxX > item.minX || item.maxY > item.minY) {
            visibleMultiIndices.push(visibleStatic.length);
          }
          visibleStatic.push(item);
        }

        // Collect frustum-culled NPCs (out of 50) & map each to its exact occlusion slot!
        const npcList = npcsRef.current;
        const visibleNpcs: NpcAgent[] = [];
        for (let i = 0; i < npcList.length; i++) {
          const npc = npcList[i];
          if (
            npc.gx >= bounds.minX &&
            npc.gx <= bounds.maxX &&
            npc.gy >= bounds.minY &&
            npc.gy <= bounds.maxY
          ) {
            visibleNpcs.push(npc);
          }
        }
        visibleNpcs.sort((a, b) => a.gx + a.gy - (b.gx + b.gy));

        // Slot map: bucket[slot] = dynamic items drawn right BEFORE visibleStatic[slot]
        // (bucket[visibleStatic.length] = items drawn AFTER all static items)
        const vLen = visibleStatic.length;
        const dynamicBuckets = new Map<number, RenderEntry[]>();
        const pushBucket = (slot: number, entry: RenderEntry) => {
          let arr = dynamicBuckets.get(slot);
          if (!arr) {
            arr = [];
            dynamicBuckets.set(slot, arr);
          }
          arr.push(entry);
        };

        const computeInsertSlot = (minX: number, minY: number, maxX: number, maxY: number): number => {
          let lo = 0;
          let hi = vLen;
          // Respect exact occlusion against all visible multi-tile structures (up to 20×20!)
          for (let m = 0; m < visibleMultiIndices.length; m++) {
            const idx = visibleMultiIndices[m];
            const st = visibleStatic[idx];
            const behindSt =
              (maxX < st.minX || maxY < st.minY) && !(st.maxX < minX || st.maxY < minY);
            const frontOfSt =
              (st.maxX < minX || st.maxY < minY) && !(maxX < st.minX || maxY < st.minY);
            if (frontOfSt && idx + 1 > lo) lo = idx + 1;
            if (behindSt && idx < hi) hi = idx;
          }
          if (lo >= hi) return lo;
          // Within [lo..hi], find first static item with depth > (maxX + maxY)
          const depth = maxX + maxY;
          let slot = lo;
          while (slot < hi && visibleStatic[slot].maxX + visibleStatic[slot].maxY <= depth) {
            slot++;
          }
          return slot;
        };

        for (let i = 0; i < visibleNpcs.length; i++) {
          const npc = visibleNpcs[i];
          const slot = computeInsertSlot(npc.gx, npc.gy, npc.gx, npc.gy);
          pushBucket(slot, { kind: 'npc', npc });
        }

        if (ghostOverlay) {
          const slot = computeInsertSlot(
            ghostOverlay.minX,
            ghostOverlay.minY,
            ghostOverlay.maxX,
            ghostOverlay.maxY
          );
          pushBucket(slot, ghostOverlay);
        }

        const sortedQueue: RenderEntry[] = [];
        for (let i = 0; i <= vLen; i++) {
          const bucket = dynamicBuckets.get(i);
          if (bucket) {
            for (let b = 0; b < bucket.length; b++) sortedQueue.push(bucket[b]);
          }
          if (i < vLen) sortedQueue.push(visibleStatic[i]);
        }

        const allowAnim = cam.zoom >= 0.32;
        const constructionBadges: { wx: number; wy: number; label: string; isActive: boolean }[] = [];
        const visibleNpcWorldCoords: { wx: number; wy: number }[] = [];
        const npcLanterns = atmos === 'night' || atmos === 'aurora';

        // PASS C: Fast Sprite Blitting + Per-Level Animations + 50 Detailed Visiting NPCs!
        for (let i = 0; i < sortedQueue.length; i++) {
          const item = sortedQueue[i];

          if (item.kind === 'npc') {
            const { wx, wy } = gridToWorld(item.npc.gx, item.npc.gy);
            drawSimpleNpc(ctx, item.npc, wx, wy, npcLanterns);
            if (npcLanterns) visibleNpcWorldCoords.push({ wx, wy });
            continue;
          }

          if (item.kind === 'ghost_tree') {
            const { wx, wy } = gridToWorld(item.minX, item.minY);
            if (item.level >= 5) {
              const matureSprite = getTreeSprite(item.speciesId, 5, false);
              ctx.save();
              ctx.globalAlpha = 0.82;
              ctx.drawImage(
                matureSprite.canvas,
                wx - matureSprite.anchorX,
                wy - matureSprite.anchorY,
                matureSprite.logicalW,
                matureSprite.logicalH
              );
              ctx.restore();
            } else {
              const futureSprite = getTreeSprite(item.speciesId, 5, false);
              const sproutSprite = getTreeSprite(item.speciesId, 1, false);
              ctx.save();
              ctx.globalAlpha = 0.22;
              ctx.drawImage(
                futureSprite.canvas,
                wx - futureSprite.anchorX * 0.72,
                wy - futureSprite.anchorY * 0.72,
                futureSprite.logicalW * 0.72,
                futureSprite.logicalH * 0.72
              );
              ctx.globalAlpha = 0.88;
              ctx.drawImage(sproutSprite.canvas, wx - sproutSprite.anchorX, wy - sproutSprite.anchorY, sproutSprite.logicalW, sproutSprite.logicalH);
              ctx.restore();
            }
            continue;
          }

          if (item.kind === 'ghost_structure') {
            const { wx, wy } = footprintCenterWorld(item.minX, item.minY, item.effW, item.effH);
            const sprite = getStructureSprite(item.structureId, item.rotation, item.level);
            ctx.save();
            ctx.globalAlpha = 0.78;
            ctx.drawImage(sprite.canvas, wx - sprite.anchorX, wy - sprite.anchorY, sprite.logicalW, sprite.logicalH);
            if (item.structureId === 'windmill') {
              const blades = getWindmillBladesSprite();
              ctx.translate(wx + WINDMILL_HUB_OFFSET.x, wy + WINDMILL_HUB_OFFSET.y);
              ctx.rotate(time * 0.65);
              ctx.drawImage(blades.canvas, -blades.anchorX, -blades.anchorY, blades.logicalW, blades.logicalH);
            }
            ctx.restore();
            continue;
          }

          if (item.kind === 'structure') {
            const st = item.structure;
            const def = STRUCTURES_MAP[st.structureId];
            const { wx, wy } = footprintCenterWorld(st.x, st.y, item.effW, item.effH);
            const sprite = getStructureSprite(st.structureId, st.rotation, st.level);
            const isMovingSource = tool?.kind === 'move_structure' && tool.sourceId === st.id;

            let bounceScale = 1;
            const bAnim = bouncesRef.current.get(tileKey(st.x, st.y));
            if (bAnim) {
              const elapsed = time - bAnim.startTime;
              if (elapsed >= bAnim.duration) {
                bouncesRef.current.delete(tileKey(st.x, st.y));
              } else {
                const p = elapsed / bAnim.duration;
                bounceScale = 1 + Math.sin(p * Math.PI * 2.5) * Math.exp(-p * 3.8) * bAnim.intensity;
              }
            }

            if (bounceScale === 1 && !isMovingSource) {
              ctx.drawImage(sprite.canvas, wx - sprite.anchorX, wy - sprite.anchorY, sprite.logicalW, sprite.logicalH);
            } else {
              ctx.save();
              if (isMovingSource) ctx.globalAlpha = 0.28;
              ctx.translate(wx, wy);
              ctx.scale(1 / Math.sqrt(bounceScale), bounceScale);
              ctx.drawImage(sprite.canvas, -sprite.anchorX, -sprite.anchorY, sprite.logicalW, sprite.logicalH);
              ctx.restore();
            }

            // Per-level live animation for EVERY structure level (0/5 -> 5/5)!
            if (allowAnim) {
              drawStructureLevelAnimation(ctx, st, wx, wy, item.effW, item.effH, time);
            }

            const isFinished = def.maxLevel === 0 || st.level >= def.maxLevel;
            if (!isFinished && cam.zoom >= 0.34) {
              const isActiveBuild =
                activeSess?.targetKind === 'structure' && activeSess.targetKey === st.id;
              constructionBadges.push({
                wx,
                wy: wy + (item.effW + item.effH) * 4.8,
                label: isActiveBuild
                  ? `En cours · ${st.level}/${def.maxLevel}`
                  : `Niv. ${st.level}/${def.maxLevel}`,
                isActive: isActiveBuild,
              });
            }

            if (activeSess?.targetKind === 'structure' && activeSess.targetKey === st.id) {
              const spanR = (item.effW + item.effH) * 11;
              for (let m = 0; m < 8; m++) {
                const cycle = (time * 0.38 + m / 8) % 1;
                const ang = time * 1.2 + m * 1.7;
                const mx = wx + Math.cos(ang) * spanR;
                const my = wy - cycle * (75 + Math.max(item.effW, item.effH) * 12);
                ctx.fillStyle = `rgba(255, 232, 152, ${(Math.sin(cycle * Math.PI) * 0.92).toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            continue;
          }

          // === TREE SPRITE BLIT + PER-LEVEL LIVE ANIMATION FOR EVERY SINGLE LEVEL (1/5 -> 5/5)! ===
          const t = item.tree;
          const { wx, wy } = gridToWorld(t.x, t.y);
          const sprite = getTreeSprite(t.speciesId, t.growthLevel, Boolean(t.isWithered));
          const seed = t.x * 57 + t.y * 13 + 7;
          const allowFlip = t.speciesId !== 'treehouse' && t.speciesId !== 'bonsai';
          const flipX = allowFlip && tileHash(seed) > 0.5 ? -1 : 1;

          let bounceScale = 1;
          const bAnim = bouncesRef.current.get(tileKey(t.x, t.y));
          if (bAnim) {
            const elapsed = time - bAnim.startTime;
            if (elapsed >= bAnim.duration) {
              bouncesRef.current.delete(tileKey(t.x, t.y));
            } else {
              const p = elapsed / bAnim.duration;
              bounceScale = 1 + Math.sin(p * Math.PI * 2.5) * Math.exp(-p * 3.8) * bAnim.intensity;
            }
          }

          // Distinct lively breeze/breathing motion at EVERY level 1..5!
          const isMovingTreeSource =
            tool?.kind === 'move_tree' && tool.sourceKey === tileKey(t.x, t.y);
          const liveMotion = allowAnim && !t.isWithered;
          if (!liveMotion && flipX === 1 && bounceScale === 1 && !isMovingTreeSource) {
            ctx.drawImage(sprite.canvas, wx - sprite.anchorX, wy - sprite.anchorY, sprite.logicalW, sprite.logicalH);
          } else {
            ctx.save();
            if (isMovingTreeSource) ctx.globalAlpha = 0.28;
            ctx.translate(wx, wy);
            if (liveMotion) {
              if (t.growthLevel === 0) {
                // L0 Freshly planted seed subtle beckoning pulse
                const pulse = 1 + Math.sin(time * 2.4 + seed) * 0.035;
                ctx.transform(pulse, 0, 0, pulse, 0, 0);
              } else if (t.growthLevel === 1) {
                // L1 Sprout lively breathing & tilt!
                const breath = 1 + Math.sin(time * 2.8 + seed) * 0.045;
                const tilt = Math.sin(time * 2.2 + seed) * 0.038;
                ctx.transform(1, 0, tilt, breath, 0, 0);
              } else {
                // L2..L5 Progressive wind sway amplitude!
                const speed = 2.1 - t.growthLevel * 0.14;
                const amp = 0.018 + t.growthLevel * 0.0025;
                const sway = Math.sin(time * speed + seed * 0.35) * amp;
                ctx.transform(1, 0, sway, 1, 0, 0);
              }
            }
            if (flipX === -1 || bounceScale !== 1) {
              const sx = flipX / Math.sqrt(Math.max(0.5, bounceScale));
              ctx.scale(sx, bounceScale);
            }
            ctx.drawImage(sprite.canvas, -sprite.anchorX, -sprite.anchorY, sprite.logicalW, sprite.logicalH);
            ctx.restore();
          }

          // Per-level ambient particles for EVERY tree level 1..5 when zoomed nicely!
          if (liveMotion && cam.zoom >= 0.58) {
            const spec = SPECIES_MAP[t.speciesId];
            if (t.growthLevel === 0) {
              // Gentle golden seed sparkle on newly planted 0/5 seed
              const cyc = (time * 0.55 + tileHash(seed)) % 1;
              ctx.fillStyle = `rgba(255, 232, 148, ${(Math.sin(cyc * Math.PI) * 0.85).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(wx + Math.sin(time * 1.8 + seed) * 5, wy - 6 - cyc * 14, 1.5, 0, Math.PI * 2);
              ctx.fill();
            } else if (t.growthLevel === 1) {
              // Rising morning dew sparkle on sprout
              const cyc = (time * 0.5 + tileHash(seed)) % 1;
              ctx.fillStyle = `rgba(174, 213, 129, ${(Math.sin(cyc * Math.PI) * 0.8).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(wx + Math.sin(time * 2 + seed) * 6, wy - 10 - cyc * 16, 1.5, 0, Math.PI * 2);
              ctx.fill();
            } else if (t.growthLevel === 2 || t.growthLevel === 3) {
              // Floating sun-fleck / species bud shimmer
              const cyc = (time * 0.42 + tileHash(seed * 2)) % 1;
              ctx.fillStyle = spec.accentColor;
              ctx.globalAlpha = Math.sin(cyc * Math.PI) * 0.72;
              ctx.beginPath();
              ctx.arc(
                wx + Math.cos(time * 1.5 + seed) * (10 + t.growthLevel * 3),
                wy - 18 - t.growthLevel * 8 - cyc * 16,
                1.7,
                0,
                Math.PI * 2
              );
              ctx.fill();
              ctx.globalAlpha = 1;
            } else if (t.growthLevel === 4) {
              // 2 gentle drifting species leaves / blossoms
              ctx.fillStyle = spec.accentColor;
              for (let p = 0; p < 2; p++) {
                const cyc = (time * 0.3 + tileHash(seed + p * 6.1)) % 1;
                ctx.globalAlpha = Math.sin(cyc * Math.PI) * 0.8;
                ctx.beginPath();
                ctx.ellipse(
                  wx + (-12 + p * 24 + Math.sin(time * 1.8 + p + seed) * 5),
                  wy - 48 + cyc * 44,
                  2.0,
                  1.1,
                  time + p,
                  0,
                  Math.PI * 2
                );
                ctx.fill();
              }
              ctx.globalAlpha = 1;
            } else if (t.growthLevel === 5) {
              // Signature Level 5 rich species particles!
              const isLegendaryGlow =
                t.speciesId === 'crystal' ||
                t.speciesId === 'amethyst_tree' ||
                t.speciesId === 'emerald_tree' ||
                t.speciesId === 'nebula_tree' ||
                t.speciesId === 'phoenix_tree' ||
                t.speciesId === 'lantern_tree' ||
                t.speciesId.startsWith('carniv_');

              if (isLegendaryGlow) {
                for (let p = 0; p < 4; p++) {
                  const ang = time * 0.8 + p * 1.57 + seed;
                  const px = wx + Math.cos(ang) * 26;
                  const py = wy - 60 + Math.sin(ang * 1.4) * 20;
                  ctx.fillStyle = p % 2 === 0 ? spec.accentColor : '#FFF59D';
                  ctx.beginPath();
                  ctx.arc(px, py, 2.1, 0, Math.PI * 2);
                  ctx.fill();
                }
              } else {
                // Falling blossoms / autumn leaves / golden pollen
                ctx.fillStyle = spec.accentColor;
                for (let p = 0; p < 3; p++) {
                  const cyc = (time * 0.25 + tileHash(seed + p * 7.3)) % 1;
                  ctx.globalAlpha = Math.sin(cyc * Math.PI) * 0.85;
                  ctx.beginPath();
                  ctx.ellipse(
                    wx + (-18 + p * 18 + Math.sin(time * 2 + p + seed) * 5),
                    wy - 58 + cyc * 56,
                    2.2,
                    1.2,
                    time + p,
                    0,
                    Math.PI * 2
                  );
                  ctx.fill();
                }
                ctx.globalAlpha = 1;
              }
            }
          }

          if (activeSess?.targetKind === 'tree' && activeSess.x === t.x && activeSess.y === t.y) {
            for (let m = 0; m < 6; m++) {
              const cycle = (time * 0.42 + m / 6) % 1;
              const ang = time * 1.5 + m * 1.9;
              const mx = wx + Math.cos(ang) * (16 + (m % 3) * 5);
              const my = wy - cycle * 96;
              ctx.fillStyle = `rgba(255, 232, 152, ${(Math.sin(cycle * Math.PI) * 0.92).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(mx, my, 2.0 + (m % 2) * 0.7, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Construction badges
        if (constructionBadges.length > 0) {
          const invZoom = 1 / Math.max(0.5, cam.zoom);
          ctx.font = `600 ${Math.round(11 * invZoom)}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (const b of constructionBadges) {
            const metrics = ctx.measureText(b.label);
            const padX = 8 * invZoom;
            const bw = metrics.width + padX * 2;
            const bh = 20 * invZoom;
            ctx.fillStyle = b.isActive ? 'rgba(197, 160, 89, 0.94)' : 'rgba(9, 17, 27, 0.84)';
            ctx.strokeStyle = b.isActive ? '#FFF5CC' : 'rgba(197, 160, 89, 0.65)';
            ctx.lineWidth = 1.2 * invZoom;
            ctx.beginPath();
            ctx.roundRect(b.wx - bw / 2, b.wy - bh / 2, bw, bh, 6 * invZoom);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = b.isActive ? '#09111B' : '#FFE8B3';
            ctx.fillText(b.label, b.wx, b.wy + 0.5 * invZoom);
          }
        }

        // Real additive point lights (night lamps, cottage windows, glowing crystals, NPC lanterns & focus beam!)
        drawDynamicWorldLights(
          ctx,
          currentStructures,
          currentTrees,
          visibleNpcWorldCoords,
          activeSess,
          bounds,
          time,
          atmos,
          cam.zoom
        );

        // Living meadow butterflies, rain splash ripples & soaring sky birds!
        drawLivingWorldCreatures(ctx, bounds, time, atmos, curWeather, cam.zoom);

        // Gentle sunlit meadow fireflies / nocturnal stardust motes (glowing brighter at Night & Aurora!)
        if (cam.zoom >= 0.28) {
          const nightBoost = atmos === 'night' || atmos === 'aurora' ? 1.55 : atmos === 'sunset' ? 1.25 : 1.0;
          for (let i = 0; i < MEADOW_FIREFLIES.length; i++) {
            const ff = MEADOW_FIREFLIES[i];
            const gx = ff.baseGx + Math.cos(time * ff.speed + ff.phase) * ff.radius;
            const gy = ff.baseGy + Math.sin(time * ff.speed * 0.85 + ff.phase) * ff.radius;
            if (gx < bounds.minX || gx > bounds.maxX || gy < bounds.minY || gy > bounds.maxY) {
              continue;
            }
            const { wx, wy } = gridToWorld(gx, gy);
            const hoverY = wy - 14 - Math.sin(time * 1.6 + ff.phase) * 9;
            const glow = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(time * 2.4 + ff.phase * 1.7));
            ctx.globalAlpha = Math.min(1, glow * 0.85 * nightBoost);
            ctx.fillStyle = ff.gold ? '#FFE8A3' : '#C8F7FF';
            ctx.beginPath();
            ctx.arc(wx, hoverY, (1.9 + glow * 1.2) * (nightBoost > 1.2 ? 1.25 : 1), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        // Celebratory particles
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const pt = particlesRef.current[i];
          pt.life += dt;
          if (pt.life >= pt.maxLife) {
            particlesRef.current.splice(i, 1);
            continue;
          }
          pt.wx += pt.vx * dt;
          pt.wy += pt.vy * dt;
          pt.vy += 48 * dt;
          pt.vx *= 0.985;
          ctx.globalAlpha = 1 - pt.life / pt.maxLife;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.wx, pt.wy, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.restore();

        // Atmospheric mood lighting veil + volumetric sunbeams + live weather particles!
        drawPostAtmosphereLighting(ctx, viewW, viewH, time, atmos, curWeather);

        // PASS D: Crisp screen-space speech bubbles for visiting NPCs (always legible at any zoom!)
        drawNpcSpeechBubbles(ctx, npcsRef.current, cam, viewW, viewH, dpr, hovered);

        rafId = requestAnimationFrame(renderFrame);
      };

      rafId = requestAnimationFrame(renderFrame);
      return () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        window.removeEventListener('keydown', onKeyDownCam);
        window.removeEventListener('keyup', onKeyUpCam);
        window.removeEventListener('blur', onBlurCam);
      };
    }, []);

    useEffect(() => {
      const canvas = worldCanvasRef.current;
      if (!canvas) return;
      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const { w: viewW, h: viewH } = viewSizeRef.current;

        const before = screenToWorld(sx, sy, targetCameraRef.current, viewW, viewH);
        const zoomFactor = Math.exp(-e.deltaY * 0.00145);
        targetCameraRef.current.zoom = clamp(
          targetCameraRef.current.zoom * zoomFactor,
          MIN_ZOOM,
          MAX_ZOOM
        );
        const after = screenToWorld(sx, sy, targetCameraRef.current, viewW, viewH);
        targetCameraRef.current.x += before.wx - after.wx;
        targetCameraRef.current.y += before.wy - after.wy;
        clampCameraTarget(targetCameraRef.current);
      };
      canvas.addEventListener('wheel', onWheel, { passive: false });
      return () => canvas.removeEventListener('wheel', onWheel);
    }, []);

    const updateHoveredTileFromClient = (clientX: number, clientY: number) => {
      const canvas = worldCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const { wx, wy } = screenToWorld(
        sx,
        sy,
        cameraRef.current,
        viewSizeRef.current.w,
        viewSizeRef.current.h
      );
      const tile = worldToTile(wx, wy);
      const prev = hoveredTileRef.current;
      if (tile?.x !== prev?.x || tile?.y !== prev?.y) {
        hoveredTileRef.current = tile;
        updateHoverDomReadout(tile);
      }
    };

    const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 1) {
        dragStateRef.current = {
          active: true,
          moved: false,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
        };
        pinchLastDistRef.current = null;
      } else if (pointersRef.current.size === 2) {
        dragStateRef.current.moved = true;
        const pts = Array.from(pointersRef.current.values());
        pinchLastDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    };

    const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      if (pointersRef.current.has(e.pointerId)) {
        pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (pointersRef.current.size === 2) {
        const pts = Array.from(pointersRef.current.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (pinchLastDistRef.current && pinchLastDistRef.current > 0) {
          targetCameraRef.current.zoom = clamp(
            targetCameraRef.current.zoom * (dist / pinchLastDistRef.current),
            MIN_ZOOM,
            MAX_ZOOM
          );
          clampCameraTarget(targetCameraRef.current);
        }
        pinchLastDistRef.current = dist;
        return;
      }
      const drag = dragStateRef.current;
      if (drag.active) {
        const dx = e.clientX - drag.lastX;
        const dy = e.clientY - drag.lastY;
        if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 5) {
          drag.moved = true;
        }
        if (drag.moved) {
          const z = cameraRef.current.zoom;
          targetCameraRef.current.x -= dx / z;
          targetCameraRef.current.y -= dy / z;
          clampCameraTarget(targetCameraRef.current);
        }
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
      } else {
        updateHoveredTileFromClient(e.clientX, e.clientY);
      }
    };

    const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      const drag = dragStateRef.current;
      const wasClick = drag.active && !drag.moved && pointersRef.current.size <= 1;

      pointersRef.current.delete(e.pointerId);
      if (pointersRef.current.size < 2) pinchLastDistRef.current = null;
      if (pointersRef.current.size === 0) dragStateRef.current.active = false;

      if (wasClick) {
        const canvas = worldCanvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const { wx, wy } = screenToWorld(
          sx,
          sy,
          cameraRef.current,
          viewSizeRef.current.w,
          viewSizeRef.current.h
        );
        const tile = worldToTile(wx, wy);
        if (tile) onTileClick(tile.x, tile.y);
      }
    };

    const handlePointerLeave = () => {
      if (!dragStateRef.current.active) {
        hoveredTileRef.current = null;
        updateHoverDomReadout(null);
      }
    };

    const placementMeta = (() => {
      if (!placementTool) return null;
      if (placementTool.kind === 'tree') {
        const sp = SPECIES_MAP[placementTool.speciesId];
        return {
          prefix: 'Cliquez sur la carte pour planter : ',
          name: sp.name,
          size: '1×1',
          durationHint: `Total ${formatMinutesCompact(5 * sp.minutesPerLevel)} · 5 niv. × ${formatMinutesCompact(sp.minutesPerLevel)}`,
          rotatable: false,
        };
      }
      if (placementTool.kind === 'structure') {
        const def = STRUCTURES_MAP[placementTool.structureId];
        const { w, h } = getEffectiveFootprint(def.width, def.height, placementTool.rotation);
        return {
          prefix: 'Cliquez sur la carte pour poser : ',
          name: def.name,
          size: `${w}×${h}`,
          durationHint:
            def.maxLevel === 0
              ? 'Pose libre immédiate'
              : `5 niv. · ${formatMinutesCompact(def.minutesPerLevel)}/niv. (Total ${formatMinutesCompact(def.maxLevel * def.minutesPerLevel)})`,
          rotatable: def.rotatable,
        };
      }
      if (placementTool.kind === 'move_tree') {
        const sp = SPECIES_MAP[placementTool.tree.speciesId];
        return {
          prefix: 'Déplacer vers une case libre : ',
          name: sp.name,
          size: '1×1',
          durationHint: 'Niveau 5/5 conservé',
          rotatable: false,
        };
      }
      if (placementTool.kind === 'move_structure') {
        const def = STRUCTURES_MAP[placementTool.structure.structureId];
        const { w, h } = getEffectiveFootprint(def.width, def.height, placementTool.rotation);
        return {
          prefix: 'Déplacer vers un nouvel emplacement : ',
          name: def.name,
          size: `${w}×${h}`,
          durationHint: def.maxLevel === 0 ? 'Déplacement libre' : 'Niveau 5/5 conservé',
          rotatable: def.rotatable,
        };
      }
      if (placementTool.kind === 'place_inventory') {
        if (placementTool.item.kind === 'tree') {
          const sp = SPECIES_MAP[placementTool.item.speciesId];
          return {
            prefix: 'Poser depuis votre Inventaire : ',
            name: sp.name,
            size: '1×1',
            durationHint: `Déjà Niveau ${placementTool.item.growthLevel}/5`,
            rotatable: false,
          };
        }
        const def = STRUCTURES_MAP[placementTool.item.structureId];
        const { w, h } = getEffectiveFootprint(def.width, def.height, placementTool.rotation);
        return {
          prefix: 'Poser depuis votre Inventaire : ',
          name: def.name,
          size: `${w}×${h}`,
          durationHint: def.maxLevel === 0 ? 'Pose libre' : `Déjà Niveau ${placementTool.item.level}/5`,
          rotatable: def.rotatable,
        };
      }
      return null;
    })();

    return (
      <div ref={containerRef} className="relative w-full h-full overflow-hidden">
        <canvas
          ref={terrainCanvasRef}
          className="absolute inset-0 block w-full h-full pointer-events-none"
        />
        <canvas
          ref={worldCanvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          className={`absolute inset-0 block w-full h-full touch-none ${placementTool ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
            }`}
        />

        {placementMeta && !activeSession && (
          <div className="fixed top-[76px] left-1/2 -translate-x-1/2 z-30 pointer-events-auto animate-float-in">
            <div className="mr-glass rounded-2xl px-4 py-2.5 flex items-center gap-3 border-[#C5A059]/60 shadow-[0_12px_36px_rgba(0,0,0,0.58)]">
              <span className="w-2 h-2 rounded-full bg-[#FFE082] animate-pulse shrink-0" />
              <div className="text-xs leading-tight">
                <span className="text-[#8FA2B7]">{placementMeta.prefix}</span>
                <strong className="text-[#F4F1EA] font-semibold">{placementMeta.name}</strong>
                <span className="ml-1.5 font-mono text-[11px] text-[#FFE082] bg-[#C5A059]/18 px-1.5 py-0.5 rounded">
                  {placementMeta.size}
                </span>
                <span className="ml-2 text-[11px] text-[#A8BACD] hidden md:inline">
                  {placementMeta.durationHint}
                </span>
              </div>

              {placementMeta.rotatable && (
                <button
                  type="button"
                  onClick={onTogglePlacementRotation}
                  className="px-2.5 py-1 rounded-lg bg-[#C5A059]/22 hover:bg-[#C5A059]/34 border border-[#C5A059]/45 text-[11px] font-semibold text-[#FFE8B3] flex items-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Pivoter (R)</span>
                </button>
              )}

              {(placementTool?.kind === 'structure' || placementTool?.kind === 'tree') && (
                <button
                  type="button"
                  onClick={onToggleContinuousPlace}
                  title="Garder l’outil actif après chaque clic pour poser en série (lacs, chemins, jardins…)"
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                    continuousPlace
                      ? 'bg-emerald-500/24 border-emerald-400/55 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.22)]'
                      : 'bg-white/6 hover:bg-white/12 border-white/12 text-[#B8C7D6]'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span className="hidden sm:inline">En série</span>
                </button>
              )}

              <button
                type="button"
                onClick={onCancelPlacement}
                className="px-2 py-1 rounded-lg bg-white/8 hover:bg-rose-500/20 text-[11px] text-[#C9D3DF] hover:text-rose-200 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Annuler</span>
              </button>
            </div>
          </div>
        )}

        <div className="fixed left-4 bottom-4 z-20 flex flex-col gap-2">
          <div className="mr-glass rounded-xl p-1 flex flex-col items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                targetCameraRef.current.zoom = clamp(
                  targetCameraRef.current.zoom * 1.32,
                  MIN_ZOOM,
                  MAX_ZOOM
                );
                clampCameraTarget(targetCameraRef.current);
              }}
              title="Zoom avant (+)"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#D8CFC0] hover:text-[#F4F1EA] hover:bg-[#C5A059]/20 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <div
              ref={zoomBadgeRef}
              className="text-[10px] font-medium text-[#C5A059] tabular-nums py-0.5"
            >
              42%
            </div>
            <button
              type="button"
              onClick={() => {
                targetCameraRef.current.zoom = clamp(
                  targetCameraRef.current.zoom / 1.32,
                  MIN_ZOOM,
                  MAX_ZOOM
                );
                clampCameraTarget(targetCameraRef.current);
              }}
              title="Zoom arrière (−)"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#D8CFC0] hover:text-[#F4F1EA] hover:bg-[#C5A059]/20 transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <div className="w-5 h-px bg-[#C5A059]/20 my-0.5" />
            <button
              type="button"
              onClick={() => {
                const { w, h } = viewSizeRef.current;
                targetCameraRef.current = {
                  x: ISLAND_CENTER_X,
                  y: ISLAND_CENTER_Y + 14,
                  zoom: getFitOverviewZoom(w, h),
                };
              }}
              title="Vue d’ensemble 100×100 (touche 0)"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#D8CFC0] hover:text-[#F4F1EA] hover:bg-[#C5A059]/20 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeSession) {
                  const { wx, wy } = footprintCenterWorld(
                    activeSession.x,
                    activeSession.y,
                    activeSession.footprintW,
                    activeSession.footprintH
                  );
                  targetCameraRef.current = {
                    x: wx,
                    y: wy - Math.max(24, Math.max(activeSession.footprintW, activeSession.footprintH) * 8),
                    zoom: getFocusZoomForFootprint(activeSession.footprintW, activeSession.footprintH),
                  };
                } else {
                  const { wx, wy } = gridToWorld(Math.floor(GRID_SIZE / 2), Math.floor(GRID_SIZE / 2));
                  targetCameraRef.current = { x: wx, y: wy - 10, zoom: 0.62 };
                }
                clampCameraTarget(targetCameraRef.current);
              }}
              title={activeSession ? 'Centrer sur l’objectif actif' : 'Centrer sur la place centrale'}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#D8CFC0] hover:text-[#F4F1EA] hover:bg-[#C5A059]/20 transition-colors cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
            </button>
            <div className="w-5 h-px bg-[#C5A059]/20 my-0.5" />
            <button
              type="button"
              onClick={onToggleZenMode}
              title={zenMode ? 'Réafficher l’interface' : 'Mode Zen / Contemplation (masquer l’interface)'}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                zenMode
                  ? 'bg-[#C5A059]/30 text-[#FFE082]'
                  : 'text-[#D8CFC0] hover:text-[#F4F1EA] hover:bg-[#C5A059]/20'
              }`}
            >
              {zenMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                const tCan = terrainCanvasRef.current;
                const wCan = worldCanvasRef.current;
                if (!tCan || !wCan) return;
                const out = document.createElement('canvas');
                out.width = tCan.width;
                out.height = tCan.height;
                const oCtx = out.getContext('2d');
                if (!oCtx) return;
                oCtx.drawImage(tCan, 0, 0);
                oCtx.drawImage(wCan, 0, 0);
                oCtx.save();
                const pad = Math.round(out.width * 0.018);
                oCtx.font = `600 ${Math.max(18, Math.round(out.width * 0.014))}px "Cormorant Garamond", Georgia, serif`;
                oCtx.textAlign = 'right';
                oCtx.textBaseline = 'bottom';
                oCtx.fillStyle = 'rgba(255, 232, 179, 0.85)';
                oCtx.shadowColor = 'rgba(0,0,0,0.65)';
                oCtx.shadowBlur = 8;
                oCtx.fillText('My Reality · Forest 100×100', out.width - pad, out.height - pad);
                oCtx.restore();
                const url = out.toDataURL('image/png');
                const a = document.createElement('a');
                a.href = url;
                a.download = `my-reality-forest-${new Date().toISOString().slice(0, 10)}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                onCaptureToast?.();
              }}
              title="Capturer une carte postale PNG du domaine"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#D8CFC0] hover:text-[#FFE082] hover:bg-[#C5A059]/20 transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {!zenMode && (
          <div className="fixed left-16 bottom-4 z-20 pointer-events-none hidden sm:block">
            <div
              ref={hoverReadoutRef}
              className="mr-glass rounded-xl px-3.5 py-2 flex items-center gap-2 text-xs"
            >
              <span className="text-[#8FA2B7]">
                Domaine 100×100 (10 000 cases) · Ouvrez le Coffre ou l’Inventaire
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }
);
