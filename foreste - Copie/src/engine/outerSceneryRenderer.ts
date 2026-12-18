import { GRID_SIZE, type SpeciesId } from '../types/forest';
import {
  HALF_H,
  HALF_W,
  ISLAND_CENTER_Y,
  ISLAND_EAST,
  ISLAND_NORTH,
  ISLAND_SOUTH,
  ISLAND_WEST,
  gridToWorld,
  worldToGridFloat,
} from './isoMath';
import { NATURAL_OUTER_TRAILS, paintOrganicPathList } from './naturalPaths';
import { getTreeSprite } from './spriteCache';

export const VALLEY_RX = 4220;
export const VALLEY_RY = 1440;
export const VALLEY_CY = ISLAND_CENTER_Y + 14;

export interface ScenicLake {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  lobes: [number, number, number, number][];
  hasLotuses?: boolean;
  hasSwans?: boolean;
}

export interface OuterDecorItem {
  wx: number;
  wy: number;
  kind: 'tree' | 'mountain' | 'hill' | 'rock_cluster' | 'reed_clump' | 'flower_bush';
  speciesId?: SpeciesId;
  scale: number;
  flip: boolean;
  color?: string;
  hasWaterfall?: boolean;
  snowLevel?: number;
  variant?: number;
}

function seededRand(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Computes exact normalized radial progress `t` from the 100×100 buildable map boundary (`t = 0`)
 * to the outermost oval rim of the floating world (`t = 1`).
 *   - `t ∈ [0.46 .. 1.00]` -> OUTER HALF: grand 360° realistic alpine mountain belt!
 *   - `t ∈ [0.02 .. 0.56]` -> INNER HALF: dense classic green natural forest reaching right up to the map edge!
 */
function computeOuterRingFactor(wx: number, wy: number): {
  insideMap: boolean;
  outerNorm: number;
  ringProgress: number;
} {
  const { gx, gy } = worldToGridFloat(wx, wy);
  const insideMap = gx >= -0.2 && gx <= GRID_SIZE - 0.8 && gy >= -0.2 && gy <= GRID_SIZE - 0.8;
  const outerNorm = Math.hypot(wx / VALLEY_RX, (wy - VALLEY_CY) / VALLEY_RY);
  // Diamond distance from center of 100×100 map (1.0 exactly on the 100×100 boundary!)
  const mapNorm =
    Math.abs(wx) / (GRID_SIZE * HALF_W) + Math.abs(wy - ISLAND_CENTER_Y) / (GRID_SIZE * HALF_H);
  // Estimate distance from map border to outer oval along the current ray
  const span = Math.max(0.18, 1.0 - outerNorm / Math.max(1.0, mapNorm));
  const distFromMap = Math.max(0, outerNorm - outerNorm / Math.max(1.0, mapNorm));
  const ringProgress = Math.max(0, Math.min(1, distFromMap / span));
  return { insideMap, outerNorm, ringProgress };
}

/**
 * Seven realistic, organic glacial alpine lakes nestled naturally at the foot of the outer mountain belt.
 */
export function getScenicLakes(): ScenicLake[] {
  const nwTarn = gridToWorld(-11, 22);
  const northGlacier = gridToWorld(46, -12);
  const neFjord = gridToWorld(84, -11);
  const eastLagoon = gridToWorld(111, 48);
  const southCove = gridToWorld(74, 111);
  const swLake = gridToWorld(30, 111);
  const westLoch = gridToWorld(-12, 82);

  return [
    {
      cx: nwTarn.wx,
      cy: nwTarn.wy,
      rx: 265,
      ry: 84,
      lobes: [
        [-0.52, 0.22, 0.52, 0.58],
        [0.48, -0.2, 0.45, 0.52],
      ],
      hasSwans: true,
    },
    {
      cx: northGlacier.wx,
      cy: northGlacier.wy,
      rx: 320,
      ry: 95,
      lobes: [
        [-0.58, -0.1, 0.5, 0.56],
        [0.54, 0.2, 0.48, 0.54],
      ],
      hasSwans: true,
    },
    {
      cx: neFjord.wx,
      cy: neFjord.wy,
      rx: 285,
      ry: 88,
      lobes: [[-0.48, 0.25, 0.52, 0.55]],
      hasLotuses: true,
    },
    {
      cx: eastLagoon.wx,
      cy: eastLagoon.wy,
      rx: 330,
      ry: 100,
      lobes: [
        [-0.44, -0.28, 0.5, 0.55],
        [0.48, 0.25, 0.48, 0.54],
      ],
      hasLotuses: true,
      hasSwans: true,
    },
    {
      cx: southCove.wx,
      cy: southCove.wy,
      rx: 280,
      ry: 86,
      lobes: [[-0.5, -0.16, 0.5, 0.56]],
      hasSwans: true,
    },
    {
      cx: swLake.wx,
      cy: swLake.wy,
      rx: 315,
      ry: 94,
      lobes: [
        [-0.48, 0.2, 0.52, 0.56],
        [0.5, -0.2, 0.46, 0.52],
      ],
      hasLotuses: true,
      hasSwans: true,
    },
    {
      cx: westLoch.wx,
      cy: westLoch.wy,
      rx: 255,
      ry: 80,
      lobes: [[-0.4, -0.25, 0.5, 0.54]],
      hasSwans: true,
    },
  ];
}

function isPointInLake(wx: number, wy: number, lk: ScenicLake, padX = 24, padY = 15): boolean {
  if (Math.hypot((wx - lk.cx) / (lk.rx + padX), (wy - lk.cy) / (lk.ry + padY)) < 1.0) return true;
  for (const [dxR, dyR, rxR, ryR] of lk.lobes) {
    const lcx = lk.cx + dxR * lk.rx;
    const lcy = lk.cy + dyR * lk.ry;
    const lrx = lk.rx * rxR + padX;
    const lry = lk.ry * ryR + padY;
    if (Math.hypot((wx - lcx) / lrx, (wy - lcy) / lry) < 1.0) return true;
  }
  return false;
}

function paintMountainRiver(
  ctx: CanvasRenderingContext2D,
  gridPoints: [number, number][],
  width: number
): void {
  const pts = gridPoints.map(([gx, gy]) => gridToWorld(gx, gy));
  if (pts.length < 2) return;

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].wx, pts[0].wy);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].wx + pts[i + 1].wx) * 0.5;
      const my = (pts[i].wy + pts[i + 1].wy) * 0.5;
      ctx.quadraticCurveTo(pts[i].wx, pts[i].wy, mx, my);
    }
    ctx.lineTo(pts[pts.length - 1].wx, pts[pts.length - 1].wy);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  trace();
  ctx.strokeStyle = 'rgba(186, 174, 142, 0.7)';
  ctx.lineWidth = width + 10;
  ctx.stroke();

  trace();
  ctx.strokeStyle = '#0288D1';
  ctx.lineWidth = width;
  ctx.stroke();

  trace();
  ctx.strokeStyle = '#4FC3F7';
  ctx.lineWidth = width * 0.55;
  ctx.stroke();

  trace();
  ctx.strokeStyle = 'rgba(232, 249, 255, 0.55)';
  ctx.lineWidth = Math.max(1.4, width * 0.16);
  ctx.setLineDash([14, 22]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function paintOrganicLake(ctx: CanvasRenderingContext2D, lk: ScenicLake, seedIdx: number): void {
  ctx.save();
  ctx.translate(lk.cx, lk.cy);

  const drawShape = (inflateX: number, inflateY: number, yShift = 0) => {
    ctx.beginPath();
    ctx.ellipse(0, yShift, lk.rx + inflateX, lk.ry + inflateY, 0, 0, Math.PI * 2);
    for (const [dxR, dyR, rxR, ryR] of lk.lobes) {
      ctx.moveTo(dxR * lk.rx + lk.rx * rxR + inflateX, dyR * lk.ry + yShift);
      ctx.ellipse(
        dxR * lk.rx,
        dyR * lk.ry + yShift,
        lk.rx * rxR + inflateX,
        lk.ry * ryR + inflateY,
        0,
        0,
        Math.PI * 2
      );
    }
  };

  drawShape(26, 12, 2.5);
  ctx.fillStyle = 'rgba(26, 62, 16, 0.44)';
  ctx.fill();

  // Warm sandy-pebble beach bank
  drawShape(14, 6.6, 0);
  ctx.fillStyle = '#C9B98E';
  ctx.fill();

  // Translucent shallow emerald-turquoise coastal shelf
  drawShape(5, 2.4, 0.8);
  ctx.fillStyle = '#48C2E0';
  ctx.fill();

  const wGrad = ctx.createRadialGradient(-lk.rx * 0.22, -lk.ry * 0.22, 18, 0, 0, lk.rx * 1.18);
  wGrad.addColorStop(0, '#66D6F9');
  wGrad.addColorStop(0.35, '#22A8DF');
  wGrad.addColorStop(0.72, '#0E72AE');
  wGrad.addColorStop(1, '#073D64');
  drawShape(0, 0, 1.5);
  ctx.fillStyle = wGrad;
  ctx.fill();

  // Soft reflected snow-peak shimmer inside the glacial lake
  ctx.fillStyle = 'rgba(220, 246, 255, 0.14)';
  ctx.beginPath();
  ctx.ellipse(-lk.rx * 0.14, -lk.ry * 0.22, lk.rx * 0.44, lk.ry * 0.26, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Double concentric coastal ripple rings
  drawShape(-6.5, -3.0, 1.5);
  ctx.strokeStyle = 'rgba(218, 248, 255, 0.5)';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  drawShape(-16, -7.2, 1.5);
  ctx.strokeStyle = 'rgba(218, 248, 255, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Scattered shoreline pebbles & tiny half-submerged river boulders
  for (let p = 0; p < 12; p++) {
    const ang = (p / 12) * Math.PI * 2 + seedIdx * 0.5;
    const px = Math.cos(ang) * (lk.rx + 7 + (p % 3) * 2);
    const py = Math.sin(ang) * (lk.ry + 3.2 + (p % 2));
    ctx.fillStyle = p % 2 === 0 ? '#9AA9B0' : '#788991';
    ctx.beginPath();
    ctx.ellipse(px, py, 4.2 + (p % 3) * 1.3, 2.0 + (p % 2) * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255, 252, 232, 0.54)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-lk.rx * 0.28 + i * 32, i * 9 - 2);
    ctx.lineTo(-lk.rx * 0.06 + i * 32, i * 9 - 2);
    ctx.stroke();
  }

  if (lk.hasLotuses) {
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + seedIdx * 0.7;
      const lx = Math.cos(ang) * lk.rx * 0.65;
      const ly = Math.sin(ang) * lk.ry * 0.62;
      ctx.fillStyle = '#2E7D32';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 6.8, 3.0, 0, 0.3, Math.PI * 2 - 0.3);
      ctx.fill();
      if (k % 2 === 0) {
        ctx.fillStyle = '#FFF9E6';
        ctx.beginPath();
        ctx.arc(lx, ly - 1.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (lk.hasSwans) {
    for (const [sx, sy] of [
      [-lk.rx * 0.15, -lk.ry * 0.1],
      [lk.rx * 0.17, lk.ry * 0.13],
    ]) {
      ctx.strokeStyle = 'rgba(225, 245, 254, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 2, 9, 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 4.8, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx + 3.6, sy - 3.3, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Paints the unified flush valley floor, glacial lakes, winding streams, and natural trail passes.
 */
export function paintOrganizedOuterValleyFloor(
  ctx: CanvasRenderingContext2D,
  lakes: ScenicLake[]
): void {
  const haloGrad = ctx.createRadialGradient(0, VALLEY_CY, VALLEY_RX * 0.72, 0, VALLEY_CY, VALLEY_RX + 150);
  haloGrad.addColorStop(0, 'rgba(94, 180, 128, 0.22)');
  haloGrad.addColorStop(0.55, 'rgba(56, 130, 145, 0.13)');
  haloGrad.addColorStop(1, 'rgba(6, 12, 22, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.ellipse(0, VALLEY_CY, VALLEY_RX + 145, VALLEY_RY + 75, 0, 0, Math.PI * 2);
  ctx.fill();

  const outerGrad = ctx.createRadialGradient(0, VALLEY_CY - 80, 780, 0, VALLEY_CY, VALLEY_RX);
  outerGrad.addColorStop(0, '#56971E');
  outerGrad.addColorStop(0.56, '#4F8D1C');
  outerGrad.addColorStop(0.75, '#3B701A');
  outerGrad.addColorStop(0.9, '#244C1D');
  outerGrad.addColorStop(0.96, '#163520');
  outerGrad.addColorStop(1, 'rgba(13, 28, 30, 0)');

  ctx.fillStyle = outerGrad;
  ctx.beginPath();
  ctx.ellipse(0, VALLEY_CY, VALLEY_RX, VALLEY_RY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural mountain brooks flowing down from the snow peaks into our alpine lakes
  paintMountainRiver(
    ctx,
    [
      [-21, 14],
      [-15, 19],
      [-11, 22],
      [-10, 44],
      [-12, 68],
      [-12, 82],
    ],
    14
  );
  paintMountainRiver(
    ctx,
    [
      [38, -20],
      [43, -15],
      [46, -12],
      [66, -12],
      [84, -11],
      [104, 4],
      [110, 28],
      [111, 48],
    ],
    15
  );
  paintMountainRiver(
    ctx,
    [
      [111, 56],
      [108, 82],
      [96, 102],
      [74, 111],
    ],
    14
  );
  paintMountainRiver(
    ctx,
    [
      [-12, 88],
      [2, 104],
      [16, 110],
      [30, 111],
    ],
    14
  );

  for (let i = 0; i < lakes.length; i++) {
    paintOrganicLake(ctx, lakes[i], i);
  }

  paintOrganicPathList(ctx, NATURAL_OUTER_TRAILS);
}

/**
 * Flush whisper-subtle ground boundary marking the exact 100×100 buildable meadow.
 */
export function paintFlushEstateBoundary(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(ISLAND_NORTH.x, ISLAND_NORTH.y);
  ctx.lineTo(ISLAND_EAST.x, ISLAND_EAST.y);
  ctx.lineTo(ISLAND_SOUTH.x, ISLAND_SOUTH.y);
  ctx.lineTo(ISLAND_WEST.x, ISLAND_WEST.y);
  ctx.closePath();

  ctx.strokeStyle = 'rgba(235, 224, 185, 0.36)';
  ctx.lineWidth = 4.2;
  ctx.setLineDash([14, 10]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(255, 246, 212, 0.24)';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();
}

/**
 * Generates a REALISTIC, PERFECTLY LAYERED ALPINE VALLEY surrounding the 100×100 map:
 *   1. OUTER HALF (from outermost valley rim inward to halfway): Continuous 360° majestic
 *      multi-tier mountain ranges (outermost towering snow peaks + inner rocky ridges & waterfalls!).
 *   2. INNER HALF (from mountain foothills almost right up to the 100×100 buildable border!):
 *      Dense, authentic natural green forest (classic green pines, oaks, sequoias, cedars,
 *      cypresses, willows + subtle natural birch/snow-pine touches — NO fantasy/pink trees!).
 */
export function generateOrganizedOuterScenery(
  lakes: ScenicLake[]
): { back: OuterDecorItem[]; front: OuterDecorItem[] } {
  const back: OuterDecorItem[] = [];
  const front: OuterDecorItem[] = [];
  const peakCores: { wx: number; wy: number; r: number }[] = [];

  const nearAnyOuterPass = (gx: number, gy: number): boolean =>
    (gx < 0 && Math.abs(gy - (64 - gx * 0.35)) < 2.9) ||
    (gx > 99 && Math.abs(gy - (27 - (gx - 99) * 0.5)) < 2.9) ||
    (gy < 0 && Math.abs(gx - (25 + gy * 0.3)) < 2.9) ||
    (gy > 99 && Math.abs(gx - (56 - (gy - 99) * 0.4)) < 2.9);

  // === ZONE 1: CONTINUOUS 360° REALISTIC MOUNTAIN RANGES (OUTER RIM TO HALFWAY!) ===
  // Two concentric organic alpine mountain rings around all 360° of the valley!
  const mountainRings: { count: number; rFactor: number; baseScale: number; snow: number }[] = [
    // Outermost towering alpine snow-capped summit ring (hugging the farthest outer edge!)
    { count: 44, rFactor: 0.92, baseScale: 2.05, snow: 0.92 },
    // Mid-outer mountain ridge & foothill massif ring (reaching inward to the halfway mark!)
    { count: 34, rFactor: 0.78, baseScale: 1.52, snow: 0.62 },
  ];

  let mSeed = 1;
  for (let ringIdx = 0; ringIdx < mountainRings.length; ringIdx++) {
    const ring = mountainRings[ringIdx];
    for (let i = 0; i < ring.count; i++) {
      mSeed++;
      const angle = (i / ring.count) * Math.PI * 2 + ringIdx * 0.08 + (seededRand(mSeed * 5.7) - 0.5) * 0.05;
      const jitterR = ring.rFactor + (seededRand(mSeed * 11.3) - 0.5) * 0.06;
      const wx = Math.cos(angle) * VALLEY_RX * jitterR;
      const wy = VALLEY_CY + Math.sin(angle) * VALLEY_RY * jitterR;

      const { insideMap, ringProgress } = computeOuterRingFactor(wx, wy);
      // Strictly stay in the outer half (from halfway ~0.44 out to the far rim!)
      if (insideMap || ringProgress < 0.44) continue;

      const { gx, gy } = worldToGridFloat(wx, wy);
      // Leave narrow natural mountain passes where the 4 countryside trails enter!
      if (nearAnyOuterPass(gx, gy)) continue;

      // Don't drop a mountain directly into the middle of an alpine lake
      let inLake = false;
      for (let li = 0; li < lakes.length; li++) {
        if (isPointInLake(wx, wy, lakes[li], 10, 6)) {
          inLake = true;
          break;
        }
      }
      if (inLake) continue;

      // Taller majestic peaks in the upper half (backdrop), natural lower ridge crags in the far south so view stays open!
      const northBoost = wy < VALLEY_CY ? 1.15 : 0.88;
      const sc = (ring.baseScale + (seededRand(mSeed * 19.1) - 0.5) * 0.42) * northBoost;
      const hasWaterfall = ringIdx === 1 && wy < VALLEY_CY + 160 && seededRand(mSeed * 29.3) > 0.78;
      const isFront = gx > GRID_SIZE - 0.5 || gy > GRID_SIZE - 0.5;

      const item: OuterDecorItem = {
        wx,
        wy,
        kind: 'mountain',
        scale: sc,
        flip: seededRand(mSeed * 7.1) > 0.5,
        hasWaterfall,
        snowLevel: ring.snow,
        variant: mSeed % 3,
      };
      if (isFront) front.push(item);
      else back.push(item);

      peakCores.push({ wx, wy, r: 92 * Math.min(1.8, sc * 0.65) });
    }
  }

  // === ZONE 2: LAKESIDE REEDS & NATURAL MOSSY RIVER ROCKS ===
  for (let li = 0; li < lakes.length; li++) {
    const lk = lakes[li];
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2 + li * 0.37;
      const sx = lk.cx + Math.cos(ang) * (lk.rx + 18);
      const sy = lk.cy + Math.sin(ang) * (lk.ry + 9);
      const { gx, gy } = worldToGridFloat(sx, sy);
      if (gx > -0.8 && gx < GRID_SIZE - 0.2 && gy > -0.8 && gy < GRID_SIZE - 0.2) continue;
      const isFront = gx > GRID_SIZE - 0.5 || gy > GRID_SIZE - 0.5;
      const item: OuterDecorItem =
        k % 2 === 0
          ? { wx: sx, wy: sy, kind: 'rock_cluster', scale: 0.9 + (k % 3) * 0.2, flip: k % 4 === 0 }
          : { wx: sx, wy: sy, kind: 'reed_clump', scale: 1.05, flip: k % 3 === 0 };
      if (isFront) front.push(item);
      else back.push(item);
    }
  }

  // === ZONE 3: AUTHENTIC CLASSIC GREEN NATURAL FOREST FROM FOOTHILLS RIGHT UP TO THE MAP EDGE! ===
  // 86% classic deep/fresh green trees (pine, oak, sequoia, cedar, cypress, willow)
  // + 14% realistic subtle nature accents (birch, snow_pine near peaks, olive) — ZERO pink/purple fantasy trees!
  const classicGreenPool: SpeciesId[] = [
    'pine',
    'pine',
    'oak',
    'oak',
    'sequoia',
    'cedar',
    'cedar',
    'cypress',
    'willow',
  ];
  const subtleNatureAccentPool: SpeciesId[] = ['birch', 'birch', 'olive', 'snow_pine'];

  let idx = 1;
  for (let wy = VALLEY_CY - VALLEY_RY + 48; wy <= VALLEY_CY + VALLEY_RY - 36; wy += 48) {
    for (let wx = -VALLEY_RX + 95; wx <= VALLEY_RX - 95; wx += 92) {
      idx++;
      const jx = wx + (seededRand(idx * 3.17) - 0.5) * 74;
      const jy = wy + (seededRand(idx * 5.41) - 0.5) * 36;

      const { insideMap, outerNorm, ringProgress } = computeOuterRingFactor(jx, jy);
      if (insideMap || outerNorm > 0.95) continue;

      // Dense lush forest from right beside the 100×100 border (ringProgress ~0.02) up into the foothills (~0.66)!
      // Beyond 0.66 (deep inside the outer mountain peaks), keep only sparse alpine pines between peaks.
      if (ringProgress > 0.66 && seededRand(idx * 41.3) > 0.28) continue;

      const { gx, gy } = worldToGridFloat(jx, jy);

      // Hug almost right up to the buildable 100×100 edge (only 0.75 tile margin so trunks stay cleanly outside!)
      if (gx > -0.75 && gx < GRID_SIZE - 0.25 && gy > -0.75 && gy < GRID_SIZE - 0.25) continue;

      // Keep the 4 natural trails clear
      if (nearAnyOuterPass(gx, gy)) continue;

      // Keep lakes clear
      let inLake = false;
      for (let li = 0; li < lakes.length; li++) {
        if (isPointInLake(jx, jy, lakes[li], 16, 10)) {
          inLake = true;
          break;
        }
      }
      if (inLake) continue;

      // Keep inside rock mountain peak cores clear so trees hug the foothills realistically
      let insidePeak = false;
      for (let k = 0; k < peakCores.length; k++) {
        const pk = peakCores[k];
        if (Math.hypot((jx - pk.wx) / (pk.r * 0.72), (jy - pk.wy) / (pk.r * 0.28)) < 1.0) {
          insidePeak = true;
          break;
        }
      }
      if (insidePeak) continue;

      const isFront = gx > GRID_SIZE - 0.5 || gy > GRID_SIZE - 0.5;
      const rPick = seededRand(idx * 13.73);

      if (rPick < 0.91) {
        let speciesId: SpeciesId;
        if (ringProgress > 0.5) {
          // Higher alpine foothills: conifers (pine, sequoia, cedar, occasional snow_pine)
          const alpinePool: SpeciesId[] = ['pine', 'pine', 'sequoia', 'cedar', 'snow_pine'];
          speciesId = alpinePool[Math.floor(seededRand(idx * 17.3) * alpinePool.length)];
        } else if (seededRand(idx * 29.7) < 0.86) {
          speciesId = classicGreenPool[Math.floor(seededRand(idx * 17.3) * classicGreenPool.length)];
        } else {
          speciesId =
            subtleNatureAccentPool[Math.floor(seededRand(idx * 31.1) * subtleNatureAccentPool.length)];
        }

        // Slightly more compact right next to the buildable edge so they frame the 100×100 lawn without blocking it
        const edgeTightScale = ringProgress < 0.14 ? 0.84 : 1.0;
        const scale = (0.88 + seededRand(idx * 9.13) * 0.42) * edgeTightScale;

        const item: OuterDecorItem = {
          wx: jx,
          wy: jy,
          kind: 'tree',
          speciesId,
          scale,
          flip: seededRand(idx * 23.1) > 0.5,
        };
        if (isFront) front.push(item);
        else back.push(item);
      } else if (rPick < 0.96) {
        const item: OuterDecorItem = {
          wx: jx,
          wy: jy,
          kind: 'rock_cluster',
          scale: 0.8 + seededRand(idx * 7.7) * 0.55,
          flip: seededRand(idx * 19.1) > 0.5,
        };
        if (isFront) front.push(item);
        else back.push(item);
      } else {
        // Tiny subtle natural white/yellow meadow clover bush
        const item: OuterDecorItem = {
          wx: jx,
          wy: jy,
          kind: 'flower_bush',
          scale: 0.9,
          flip: false,
          color: idx % 2 === 0 ? '#FFFFFF' : '#FFF59D',
        };
        if (isFront) front.push(item);
        else back.push(item);
      }
    }
  }

  back.sort((a, b) => a.wy - b.wy);
  front.sort((a, b) => a.wy - b.wy);
  return { back, front };
}

/**
 * Renders realistic multi-peak alpine mountains, mossy rocks, lakeside reeds, and natural forest trees.
 */
export function paintOuterDecorItem(ctx: CanvasRenderingContext2D, item: OuterDecorItem): void {
  const { wx, wy, scale: sc } = item;

  if (item.kind === 'mountain') {
    ctx.save();
    ctx.translate(wx, wy);
    if (item.flip) ctx.scale(-1, 1);

    const w = 132 * sc;
    const h = 120 * sc;
    const v = item.variant ?? 0;

    // Grounded alpine shadow & subtle misty valley aura behind base
    ctx.fillStyle = 'rgba(16, 40, 16, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 9 * sc, w * 1.06, 26 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left secondary alpine peak with crisp sunlit granite & deep slate shade
    const shLX = -w * (v === 2 ? 0.54 : 0.47);
    const shLH = h * (v === 2 ? 0.74 : 0.65);
    ctx.fillStyle = '#7993A4';
    ctx.beginPath();
    ctx.moveTo(-w * 1.04, 6);
    ctx.lineTo(-w * 0.76, -shLH * 0.52);
    ctx.lineTo(shLX, -shLH);
    ctx.lineTo(-w * 0.08, 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#475E70';
    ctx.beginPath();
    ctx.moveTo(shLX, -shLH);
    ctx.lineTo(-w * 0.26, -shLH * 0.42);
    ctx.lineTo(-w * 0.04, 8);
    ctx.lineTo(-w * 0.36, 8);
    ctx.closePath();
    ctx.fill();

    // Right secondary ridge buttress with jagged contour
    const shRX = w * (v === 1 ? 0.55 : 0.48);
    const shRH = h * (v === 1 ? 0.68 : 0.6);
    ctx.fillStyle = '#627C8E';
    ctx.beginPath();
    ctx.moveTo(w * 0.06, 8);
    ctx.lineTo(shRX, -shRH);
    ctx.lineTo(w * 0.78, -shRH * 0.46);
    ctx.lineTo(w * 1.04, 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#384D5D';
    ctx.beginPath();
    ctx.moveTo(shRX, -shRH);
    ctx.lineTo(w * 0.78, -shRH * 0.46);
    ctx.lineTo(w * 1.04, 6);
    ctx.lineTo(w * 0.4, 8);
    ctx.closePath();
    ctx.fill();

    // Main central alpine peak — sunlit sculpted granite left face
    const leftGrad = ctx.createLinearGradient(-w * 0.65, -h, 0, 12);
    leftGrad.addColorStop(0, '#AEC3CF');
    leftGrad.addColorStop(0.45, '#7F99A9');
    leftGrad.addColorStop(1, '#546B7A');
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.8, 8);
    ctx.lineTo(-w * 0.44, -h * 0.42);
    ctx.lineTo(-w * 0.22, -h * 0.64);
    ctx.lineTo(0, -h);
    ctx.lineTo(w * 0.07, 11);
    ctx.closePath();
    ctx.fill();

    // Subtle secondary rock spur facet on left face for genuine 3D granite relief
    ctx.fillStyle = 'rgba(220, 236, 245, 0.18)';
    ctx.beginPath();
    ctx.moveTo(-w * 0.22, -h * 0.64);
    ctx.lineTo(0, -h);
    ctx.lineTo(-w * 0.14, -h * 0.24);
    ctx.lineTo(-w * 0.46, 8);
    ctx.closePath();
    ctx.fill();

    // Main central alpine peak — deep blue-slate shaded right face
    const rightGrad = ctx.createLinearGradient(0, -h, w * 0.75, 12);
    rightGrad.addColorStop(0, '#607B90');
    rightGrad.addColorStop(0.48, '#3E5467');
    rightGrad.addColorStop(1, '#293B4A');
    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w * 0.28, -h * 0.58);
    ctx.lineTo(w * 0.56, -h * 0.32);
    ctx.lineTo(w * 0.86, 7);
    ctx.lineTo(w * 0.07, 11);
    ctx.closePath();
    ctx.fill();

    // Carved dark glacial crevices & ridge ribs down the rock face
    ctx.strokeStyle = 'rgba(24, 38, 50, 0.34)';
    ctx.lineWidth = Math.max(1.1, 1.5 * sc);
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w * 0.02, -h * 0.52);
    ctx.lineTo(w * 0.07, 8);
    ctx.moveTo(-w * 0.22, -h * 0.64);
    ctx.lineTo(-w * 0.34, -h * 0.18);
    ctx.moveTo(w * 0.28, -h * 0.58);
    ctx.lineTo(w * 0.44, -h * 0.12);
    ctx.stroke();

    // Sunlit warm-white alpine snowcap + glacier tongues clinging down crevices
    const snowRatio = item.snowLevel ?? 0.82;
    const snowY = -h * (1 - 0.41 * snowRatio);
    ctx.fillStyle = '#FAFDFE';
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(-w * 0.26 * snowRatio, snowY + 10 * sc);
    ctx.lineTo(-w * 0.14 * snowRatio, snowY - 2 * sc);
    ctx.lineTo(-w * 0.05 * snowRatio, snowY + 16 * sc);
    ctx.lineTo(w * 0.03, snowY + 10 * sc);
    ctx.lineTo(w * 0.13 * snowRatio, snowY - 1 * sc);
    ctx.lineTo(w * 0.27 * snowRatio, snowY + 11 * sc);
    ctx.closePath();
    ctx.fill();

    // Cool glacier-blue shadow on right side of snowcap
    ctx.fillStyle = '#C4DFEF';
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w * 0.03, snowY + 10 * sc);
    ctx.lineTo(w * 0.13 * snowRatio, snowY - 1 * sc);
    ctx.lineTo(w * 0.27 * snowRatio, snowY + 11 * sc);
    ctx.closePath();
    ctx.fill();

    // Snowcaps on BOTH left & right secondary ridges
    ctx.fillStyle = '#F0F8FD';
    ctx.beginPath();
    ctx.moveTo(shLX, -shLH);
    ctx.lineTo(shLX - w * 0.14, -shLH * 0.7);
    ctx.lineTo(shLX + w * 0.02, -shLH * 0.76);
    ctx.lineTo(shLX + w * 0.13, -shLH * 0.69);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#D5E8F5';
    ctx.beginPath();
    ctx.moveTo(shRX, -shRH);
    ctx.lineTo(shRX - w * 0.1, -shRH * 0.74);
    ctx.lineTo(shRX + w * 0.02, -shRH * 0.78);
    ctx.lineTo(shRX + w * 0.12, -shRH * 0.72);
    ctx.closePath();
    ctx.fill();

    // Soft atmospheric mountain valley mist hugging the lower rock slopes
    const mistGrad = ctx.createLinearGradient(0, -h * 0.22, 0, 14 * sc);
    mistGrad.addColorStop(0, 'rgba(218, 238, 248, 0)');
    mistGrad.addColorStop(0.55, 'rgba(210, 234, 245, 0.18)');
    mistGrad.addColorStop(1, 'rgba(210, 234, 245, 0)');
    ctx.fillStyle = mistGrad;
    ctx.beginPath();
    ctx.ellipse(0, -4 * sc, w * 0.94, 26 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Natural forest-green alpine meadow skirts & scree stones around base
    ctx.fillStyle = '#3F7918';
    ctx.beginPath();
    ctx.ellipse(-w * 0.42, 8, w * 0.48, 14 * sc, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.4, 9, w * 0.46, 13 * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#56971E';
    ctx.beginPath();
    ctx.ellipse(0, 11, w * 0.4, 11.5 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    if (item.hasWaterfall) {
      const wfGrad = ctx.createLinearGradient(0, -h * 0.56, 0, 14 * sc);
      wfGrad.addColorStop(0, 'rgba(225, 248, 255, 0.95)');
      wfGrad.addColorStop(0.55, 'rgba(100, 210, 255, 0.9)');
      wfGrad.addColorStop(1, 'rgba(232, 252, 255, 0.95)');
      ctx.fillStyle = wfGrad;
      ctx.beginPath();
      ctx.moveTo(-4 * sc, -h * 0.56);
      ctx.lineTo(6 * sc, -h * 0.56);
      ctx.lineTo(14 * sc, 12 * sc);
      ctx.lineTo(-9 * sc, 12 * sc);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(232, 252, 255, 0.88)';
      ctx.beginPath();
      ctx.ellipse(2.5 * sc, 13 * sc, 21 * sc, 7.5 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  if (item.kind === 'reed_clump') {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.strokeStyle = '#387216';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      const h = (14 + (2 - Math.abs(i)) * 4) * sc;
      ctx.beginPath();
      ctx.moveTo(i * 3.5, 0);
      ctx.quadraticCurveTo(i * 5, -h * 0.5, i * 6.5, -h);
      ctx.stroke();
      if (i === -1 || i === 1) {
        ctx.fillStyle = '#6D4C41';
        ctx.beginPath();
        ctx.ellipse(i * 6.2, -h + 3, 1.8, 3.8, 0.1 * i, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (item.kind === 'rock_cluster') {
    const r = 13 * sc;
    ctx.fillStyle = 'rgba(20, 48, 16, 0.34)';
    ctx.beginPath();
    ctx.ellipse(wx + 2, wy + 2.5, r * 1.15, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#607D8B';
    ctx.beginPath();
    ctx.ellipse(wx + r * 0.35, wy + 1, r * 0.72, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#90A4AE';
    ctx.beginPath();
    ctx.ellipse(wx - r * 0.15, wy - 1.5, r * 0.85, r * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#558B2F';
    ctx.beginPath();
    ctx.ellipse(wx - r * 0.32, wy - r * 0.22, r * 0.4, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (item.kind === 'flower_bush') {
    const r = 11 * sc;
    ctx.fillStyle = 'rgba(22, 54, 16, 0.28)';
    ctx.beginPath();
    ctx.ellipse(wx, wy + 2, r * 1.12, r * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#387A19';
    ctx.beginPath();
    ctx.ellipse(wx, wy - 2, r, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5CA224';
    ctx.beginPath();
    ctx.ellipse(wx - r * 0.18, wy - 4, r * 0.62, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = item.color ?? '#FFFFFF';
    for (const [dx, dy] of [
      [-4, -3.5],
      [0, -6],
      [4.5, -2.5],
      [2, 0],
    ]) {
      ctx.beginPath();
      ctx.arc(wx + dx * sc, wy + dy * sc, 1.6 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (item.kind === 'tree' && item.speciesId) {
    const sprite = getTreeSprite(item.speciesId, 5, false);
    if (!item.flip) {
      ctx.drawImage(
        sprite.canvas,
        wx - sprite.anchorX * sc,
        wy - sprite.anchorY * sc,
        sprite.logicalW * sc,
        sprite.logicalH * sc
      );
    } else {
      ctx.save();
      ctx.translate(wx, wy);
      ctx.scale(-sc, sc);
      ctx.drawImage(sprite.canvas, -sprite.anchorX, -sprite.anchorY, sprite.logicalW, sprite.logicalH);
      ctx.restore();
    }
  }
}

export { HALF_W, HALF_H };
