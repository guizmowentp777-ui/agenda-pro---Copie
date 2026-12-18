import { GRID_SIZE } from '../types/forest';
import {
  HALF_H,
  HALF_W,
  ISLAND_CENTER_Y,
  ISLAND_EAST,
  ISLAND_NORTH,
  ISLAND_SOUTH,
  ISLAND_TOTAL_H,
  ISLAND_TOTAL_W,
  ISLAND_WEST,
  gridToWorld,
  type CameraState,
} from './isoMath';
import {
  NATURAL_INNER_PATHS,
  isNearNaturalPath,
  paintOrganicPathList,
} from './naturalPaths';
import {
  VALLEY_CY,
  VALLEY_RX,
  VALLEY_RY,
  generateOrganizedOuterScenery,
  getScenicLakes,
  paintFlushEstateBoundary,
  paintOrganizedOuterValleyFloor,
  paintOuterDecorItem,
  type OuterDecorItem,
  type ScenicLake,
} from './outerSceneryRenderer';

export { VALLEY_CY, VALLEY_RX, VALLEY_RY };

const GRASS_LIGHT = '#5A9C20';
const GRASS_DARK = '#51901C';

// Scenic surrounding alpine valley wrapping the flush 100×100 meadow (extra top room for towering snow peaks!)
const SCENERY_PAD_X = 1320;
const SCENERY_PAD_TOP = 660;
const SCENERY_PAD_BOTTOM = 600;

export const WORLD_MIN_X = ISLAND_WEST.x - SCENERY_PAD_X;
export const WORLD_MIN_Y = ISLAND_NORTH.y - SCENERY_PAD_TOP;
export const WORLD_TOTAL_W = ISLAND_TOTAL_W + SCENERY_PAD_X * 2;
export const WORLD_TOTAL_H = ISLAND_TOTAL_H + SCENERY_PAD_TOP + SCENERY_PAD_BOTTOM;

// 4×2 chunked offscreen atlas (8 GPU-friendly chunks at full 1.0× world scale for ultra-sharp zoomed details!)
const CHUNK_COLS = 4;
const CHUNK_ROWS = 2;
const CHUNK_SCALE = 1.0;

export interface TerrainChunk {
  canvas: HTMLCanvasElement;
  worldX: number;
  worldY: number;
  worldW: number;
  worldH: number;
}

export interface TerrainAtlas {
  chunks: TerrainChunk[];
  worldMinX: number;
  worldMinY: number;
  worldW: number;
  worldH: number;
}

function seededRand(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// Precomputed screen-normalized static starfield (210 crisp multi-depth stars in deep space!)
interface SkyStar {
  nx: number;
  ny: number;
  r: number;
  alpha: number;
  color: string;
  parallax: number;
  cross: boolean;
}

const STATIC_SKY_STARS: SkyStar[] = (() => {
  const colors = ['#FFFFFF', '#FFF4D2', '#CFEFFF', '#FFE4B5', '#E8F4FF', '#FFD9A8'];
  const stars: SkyStar[] = [];
  for (let i = 0; i < 210; i++) {
    const r = seededRand(i * 19.3 + 7);
    const bright = r > 0.84;
    stars.push({
      nx: seededRand(i * 7.13 + 1.9),
      ny: seededRand(i * 13.71 + 4.3),
      r: bright ? 1.35 + seededRand(i * 29.1) * 0.95 : 0.65 + seededRand(i * 23.3) * 0.65,
      alpha: bright ? 0.72 + seededRand(i * 31.7) * 0.25 : 0.28 + seededRand(i * 37.3) * 0.42,
      color: colors[i % colors.length],
      parallax: bright ? 0.055 : 0.025,
      cross: r > 0.92,
    });
  }
  return stars;
})();

export function traceTileDiamond(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  inset = 0
): void {
  const hw = HALF_W - inset;
  const hh = HALF_H - inset * (HALF_H / HALF_W);
  ctx.beginPath();
  ctx.moveTo(wx, wy - hh);
  ctx.lineTo(wx + hw, wy);
  ctx.lineTo(wx, wy + hh);
  ctx.lineTo(wx - hw, wy);
  ctx.closePath();
}

export function traceFootprintDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  inset = 0
): void {
  const nTile = gridToWorld(x, y);
  const eTile = gridToWorld(x + w - 1, y);
  const sTile = gridToWorld(x + w - 1, y + h - 1);
  const wTile = gridToWorld(x, y + h - 1);

  const ratio = HALF_H / HALF_W;
  ctx.beginPath();
  ctx.moveTo(nTile.wx, nTile.wy - HALF_H + inset * ratio);
  ctx.lineTo(eTile.wx + HALF_W - inset, eTile.wy);
  ctx.lineTo(sTile.wx, sTile.wy + HALF_H - inset * ratio);
  ctx.lineTo(wTile.wx - HALF_W + inset, wTile.wy);
  ctx.closePath();
}

/**
 * Paints asymmetric, organic meandering countryside stone-and-sand trails, a rounded natural
 * flagstone glade where the main trails meet, and gentle meadow wildflowers across the 100×100 lawn!
 */
function paintNaturalEstateTrails(ctx: CanvasRenderingContext2D): void {
  // 1. All 5 organic meandering paths (NO symmetrical crosses or rigid straight lines!)
  paintOrganicPathList(ctx, NATURAL_INNER_PATHS);

  // 2. Organic rounded natural flagstone meadow glade where the two main paths cross around (46, 52)
  const glade = gridToWorld(46, 52);
  ctx.save();
  ctx.fillStyle = 'rgba(42, 82, 18, 0.36)';
  ctx.beginPath();
  ctx.ellipse(glade.wx, glade.wy + 2, 108, 34, -0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#B89E72';
  ctx.beginPath();
  ctx.ellipse(glade.wx, glade.wy, 100, 31, -0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#D7C298';
  ctx.beginPath();
  ctx.ellipse(glade.wx - 4, glade.wy - 1, 90, 27, -0.04, 0, Math.PI * 2);
  ctx.fill();

  // Scattered natural flagstones inside the organic glade
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.3;
    const dist = 24 + seededRand(i * 19.7) * 52;
    const sx = glade.wx + Math.cos(a) * dist;
    const sy = glade.wy + Math.sin(a) * dist * 0.32;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 232, 204, 0.72)' : 'rgba(186, 170, 140, 0.56)';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 8 + (i % 3) * 2.5, 3.4 + (i % 2), (i % 3 - 1) * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Natural wildflower & clover meadow clusters dotting open grass (keeping winding trails cleanly clear!)
  const flowerColors = ['#FFF59D', '#F8BBD0', '#FFFFFF', '#FFE082', '#CE93D8', '#B3E5FC'];
  for (let i = 0; i < 540; i++) {
    const gx = 2.5 + seededRand(i * 11.7 + 2) * 95;
    const gy = 2.5 + seededRand(i * 17.3 + 5) * 95;
    if (isNearNaturalPath(gx, gy, 0.55)) continue;
    const { wx, wy } = gridToWorld(gx, gy);

    // Lush dark clover base cushion
    ctx.fillStyle = 'rgba(38, 84, 18, 0.52)';
    ctx.beginPath();
    ctx.ellipse(wx, wy + 1.2, 6.2, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fresh bright leaf highlight
    ctx.fillStyle = 'rgba(116, 184, 48, 0.55)';
    ctx.beginPath();
    ctx.ellipse(wx - 1.2, wy + 0.3, 3.6, 1.4, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Trio of delicate meadow blossoms
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    ctx.globalAlpha = 0.86;
    ctx.beginPath();
    ctx.arc(wx - 2.6, wy - 0.8, 1.45, 0, Math.PI * 2);
    ctx.arc(wx + 2.2, wy + 0.2, 1.3, 0, Math.PI * 2);
    ctx.arc(wx + 0.2, wy - 2.1, 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Tiny natural mossy meadow pebbles scattered organically across open clearings
  for (let i = 0; i < 160; i++) {
    const gx = 4 + seededRand(i * 41.3 + 9) * 92;
    const gy = 4 + seededRand(i * 53.7 + 3) * 92;
    if (isNearNaturalPath(gx, gy, 0.4)) continue;
    const { wx, wy } = gridToWorld(gx, gy);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = i % 2 === 0 ? '#9EA9AD' : '#7C8B91';
    ctx.beginPath();
    ctx.ellipse(wx, wy, 2.6 + (i % 3) * 0.7, 1.2 + (i % 2) * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/**
 * Draws charming illustrated 3-blade grass tufts inside open meadow tiles (culled per chunk!).
 */
function paintMeadowGrassTufts(
  ctx: CanvasRenderingContext2D,
  chunkWorldX: number,
  chunkWorldY: number,
  chunkWorldW: number,
  chunkWorldH: number
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#386C13';
  ctx.lineWidth = 1.35;
  ctx.beginPath();

  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      if (isNearNaturalPath(x, y, 0.2)) continue;

      const h = seededRand(x * 73.1 + y * 139.7 + 11);
      if (h < 0.34) continue;

      const { wx, wy } = gridToWorld(x, y);
      if (wx + 24 < chunkWorldX || wx - 24 > chunkWorldX + chunkWorldW) continue;
      if (wy + 14 < chunkWorldY || wy - 14 > chunkWorldY + chunkWorldH) continue;

      const ox = wx + (seededRand(x * 31.3 + y * 17.9) - 0.5) * 26;
      const oy = wy + (seededRand(x * 19.1 + y * 43.7) - 0.5) * 7.5;
      const sc = 0.8 + seededRand(x * 53.7 + y * 29.3) * 0.45;

      ctx.moveTo(ox, oy);
      ctx.lineTo(ox - 3.6 * sc, oy - 4.4 * sc);
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + 0.3 * sc, oy - 5.6 * sc);
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + 3.9 * sc, oy - 4.1 * sc);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function paintChunkWorld(
  ctx: CanvasRenderingContext2D,
  chunkWorldX: number,
  chunkWorldY: number,
  chunkWorldW: number,
  chunkWorldH: number,
  lakes: ScenicLake[],
  decor: { back: OuterDecorItem[]; front: OuterDecorItem[] }
): void {
  const cMinX = chunkWorldX - 460;
  const cMaxX = chunkWorldX + chunkWorldW + 460;
  const cMinY = chunkWorldY - 460;
  const cMaxY = chunkWorldY + chunkWorldH + 540;

  // 1. Unified single-level lush valley floor, 5 lakes, winding brooks, flower ribbons & outer ring road!
  paintOrganizedOuterValleyFloor(ctx, lakes);

  // 2. Back exclusive outer scenery (alpine ridges, cliff waterfalls, rolling hills & airy groves)
  for (let i = 0; i < decor.back.length; i++) {
    const d = decor.back[i];
    if (d.wx < cMinX || d.wx > cMaxX || d.wy < cMinY || d.wy > cMaxY) continue;
    paintOuterDecorItem(ctx, d);
  }

  // 3. Flush 100×100 buildable estate sitting directly at the EXACT same level as the outer platform!
  // (NO elevated earth cliff, NO drop shadow, NO step — one continuous sunlit platform!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ISLAND_NORTH.x, ISLAND_NORTH.y);
  ctx.lineTo(ISLAND_EAST.x, ISLAND_EAST.y);
  ctx.lineTo(ISLAND_SOUTH.x, ISLAND_SOUTH.y);
  ctx.lineTo(ISLAND_WEST.x, ISLAND_WEST.y);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = GRASS_DARK;
  ctx.fillRect(ISLAND_WEST.x - 2, ISLAND_NORTH.y - 2, ISLAND_TOTAL_W + 4, ISLAND_TOTAL_H + 4);

  // Subtle checkerboard tiles (culled per chunk for fast startup)
  ctx.fillStyle = GRASS_LIGHT;
  ctx.beginPath();
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      if ((x + y) % 2 !== 0) continue;
      const { wx, wy } = gridToWorld(x, y);
      if (wx + HALF_W < chunkWorldX || wx - HALF_W > chunkWorldX + chunkWorldW) continue;
      if (wy + HALF_H < chunkWorldY || wy - HALF_H > chunkWorldY + chunkWorldH) continue;
      ctx.moveTo(wx, wy - HALF_H);
      ctx.lineTo(wx + HALF_W, wy);
      ctx.lineTo(wx, wy + HALF_H);
      ctx.lineTo(wx - HALF_W, wy);
      ctx.closePath();
    }
  }
  ctx.fill();

  // Organic painterly sunlit meadow variations (soft clover patches & warm sunlit glades!)
  for (let p = 0; p < 56; p++) {
    const gx = 6 + seededRand(p * 23.1 + 4) * 88;
    const gy = 6 + seededRand(p * 37.9 + 8) * 88;
    const { wx, wy } = gridToWorld(gx, gy);
    const rx = 95 + seededRand(p * 13.7) * 185;
    const ry = rx * 0.36;
    if (wx + rx < chunkWorldX || wx - rx > chunkWorldX + chunkWorldW) continue;
    if (wy + ry < chunkWorldY || wy - ry > chunkWorldY + chunkWorldH) continue;
    const warm = p % 2 === 0;
    const patchGrad = ctx.createRadialGradient(wx, wy, 8, wx, wy, rx);
    patchGrad.addColorStop(
      0,
      warm ? 'rgba(148, 212, 62, 0.14)' : 'rgba(34, 82, 18, 0.11)'
    );
    patchGrad.addColorStop(1, 'rgba(86, 151, 30, 0)');
    ctx.fillStyle = patchGrad;
    ctx.beginPath();
    ctx.ellipse(wx, wy, rx, ry, (seededRand(p * 7.3) - 0.5) * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle natural daylight across the flush buildable lawn (matching outer meadow seamlessly)
  const sunGlow = ctx.createRadialGradient(-260, ISLAND_CENTER_Y - 220, 160, 0, ISLAND_CENTER_Y + 60, 3250);
  sunGlow.addColorStop(0, 'rgba(165, 228, 92, 0.12)');
  sunGlow.addColorStop(0.45, 'rgba(115, 185, 48, 0.04)');
  sunGlow.addColorStop(0.84, 'rgba(34, 76, 16, 0.06)');
  sunGlow.addColorStop(1, 'rgba(26, 62, 14, 0.12)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(ISLAND_WEST.x - 2, ISLAND_NORTH.y - 2, ISLAND_TOTAL_W + 4, ISLAND_TOTAL_H + 4);

  // Natural asymmetric meandering paths, organic pebble glade & wildflowers
  paintNaturalEstateTrails(ctx);

  // Illustrated 3-blade grass tufts across open meadow tiles
  paintMeadowGrassTufts(ctx, chunkWorldX, chunkWorldY, chunkWorldW, chunkWorldH);

  // Whisper-subtle 1×1 tile grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let i = 1; i < GRID_SIZE; i++) {
    if (i % 10 === 0) continue;
    const lx0 = ISLAND_NORTH.x - i * HALF_W;
    const ly0 = ISLAND_NORTH.y + i * HALF_H;
    ctx.moveTo(lx0, ly0);
    ctx.lineTo(lx0 + GRID_SIZE * HALF_W, ly0 + GRID_SIZE * HALF_H);

    const rx0 = ISLAND_NORTH.x + i * HALF_W;
    const ry0 = ISLAND_NORTH.y + i * HALF_H;
    ctx.moveTo(rx0, ry0);
    ctx.lineTo(rx0 - GRID_SIZE * HALF_W, ry0 + GRID_SIZE * HALF_H);
  }
  ctx.stroke();

  // Delicate 10×10 sector alignment marks
  ctx.strokeStyle = 'rgba(255, 252, 210, 0.11)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  for (let i = 10; i < GRID_SIZE; i += 10) {
    const lx0 = ISLAND_NORTH.x - i * HALF_W;
    const ly0 = ISLAND_NORTH.y + i * HALF_H;
    ctx.moveTo(lx0, ly0);
    ctx.lineTo(lx0 + GRID_SIZE * HALF_W, ly0 + GRID_SIZE * HALF_H);

    const rx0 = ISLAND_NORTH.x + i * HALF_W;
    const ry0 = ISLAND_NORTH.y + i * HALF_H;
    ctx.moveTo(rx0, ry0);
    ctx.lineTo(rx0 - GRID_SIZE * HALF_W, ry0 + GRID_SIZE * HALF_H);
  }
  ctx.stroke();

  ctx.restore();

  // 4. Flush ground-level travertine & gold estate boundary curb seamlessly joining the 4 outer avenues
  paintFlushEstateBoundary(ctx);

  // 5. Front exclusive outer scenery (organized southern groves, lakeside reeds, hills & entrance markers)
  for (let i = 0; i < decor.front.length; i++) {
    const d = decor.front[i];
    if (d.wx < cMinX || d.wx > cMaxX || d.wy < cMinY || d.wy > cMaxY) continue;
    paintOuterDecorItem(ctx, d);
  }
}

/**
 * Pre-renders the entire unified flush 100×100 platform + organized exclusive outer scenery ONCE
 * into a 4×2 chunked offscreen atlas (transparent outside the valley so the starry cosmos shines!).
 */
export function buildTerrainAtlas(): TerrainAtlas {
  const chunkW = WORLD_TOTAL_W / CHUNK_COLS;
  const chunkH = WORLD_TOTAL_H / CHUNK_ROWS;
  const chunks: TerrainChunk[] = [];
  const lakes = getScenicLakes();
  const decor = generateOrganizedOuterScenery(lakes);

  for (let r = 0; r < CHUNK_ROWS; r++) {
    for (let c = 0; c < CHUNK_COLS; c++) {
      const worldX = WORLD_MIN_X + c * chunkW;
      const worldY = WORLD_MIN_Y + r * chunkH;

      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(chunkW * CHUNK_SCALE);
      canvas.height = Math.ceil(chunkH * CHUNK_SCALE);

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.scale(CHUNK_SCALE, CHUNK_SCALE);
        ctx.translate(-worldX, -worldY);
        paintChunkWorld(ctx, worldX, worldY, chunkW, chunkH, lakes, decor);
        ctx.restore();
      }

      chunks.push({
        canvas,
        worldX,
        worldY,
        worldW: chunkW,
        worldH: chunkH,
      });
    }
  }

  return {
    chunks,
    worldMinX: WORLD_MIN_X,
    worldMinY: WORLD_MIN_Y,
    worldW: WORLD_TOTAL_W,
    worldH: WORLD_TOTAL_H,
  };
}

/**
 * Paints the rich starry midnight cosmos + soft aurora/nebula wisps behind the floating world!
 */
function paintStarryCosmosBackdrop(
  ctx: CanvasRenderingContext2D,
  camera: CameraState,
  viewW: number,
  viewH: number
): void {
  const skyGrad = ctx.createLinearGradient(0, 0, viewW * 0.4, viewH);
  skyGrad.addColorStop(0, '#050B14');
  skyGrad.addColorStop(0.45, '#091424');
  skyGrad.addColorStop(0.82, '#0C1B2E');
  skyGrad.addColorStop(1, '#07101C');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  const neb1 = ctx.createRadialGradient(
    viewW * 0.2,
    viewH * 0.22,
    20,
    viewW * 0.2,
    viewH * 0.22,
    Math.max(viewW, viewH) * 0.46
  );
  neb1.addColorStop(0, 'rgba(56, 128, 198, 0.14)');
  neb1.addColorStop(0.5, 'rgba(30, 74, 130, 0.06)');
  neb1.addColorStop(1, 'rgba(5, 11, 20, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, viewW, viewH);

  const neb2 = ctx.createRadialGradient(
    viewW * 0.82,
    viewH * 0.78,
    20,
    viewW * 0.82,
    viewH * 0.78,
    Math.max(viewW, viewH) * 0.42
  );
  neb2.addColorStop(0, 'rgba(197, 160, 89, 0.11)');
  neb2.addColorStop(0.55, 'rgba(120, 92, 160, 0.05)');
  neb2.addColorStop(1, 'rgba(5, 11, 20, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, viewW, viewH);

  for (let i = 0; i < STATIC_SKY_STARS.length; i++) {
    const st = STATIC_SKY_STARS[i];
    const px = (((st.nx * viewW - camera.x * st.parallax) % viewW) + viewW) % viewW;
    const py = (((st.ny * viewH - camera.y * st.parallax) % viewH) + viewH) % viewH;

    ctx.globalAlpha = st.alpha;
    ctx.fillStyle = st.color;
    ctx.beginPath();
    ctx.arc(px, py, st.r, 0, Math.PI * 2);
    ctx.fill();

    if (st.cross) {
      const arm = st.r * 3.1;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(px - arm, py);
      ctx.lineTo(px + arm, py);
      ctx.moveTo(px, py - arm);
      ctx.lineTo(px, py + arm);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

export function renderStaticTerrainLayer(
  ctx: CanvasRenderingContext2D,
  atlas: TerrainAtlas,
  camera: CameraState,
  viewW: number,
  viewH: number,
  dpr: number
): void {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  paintStarryCosmosBackdrop(ctx, camera, viewW, viewH);

  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  const visMinX = camera.x - (viewW * 0.5) / camera.zoom;
  const visMaxX = camera.x + (viewW * 0.5) / camera.zoom;
  const visMinY = camera.y - (viewH * 0.5) / camera.zoom;
  const visMaxY = camera.y + (viewH * 0.5) / camera.zoom;

  for (let i = 0; i < atlas.chunks.length; i++) {
    const ch = atlas.chunks[i];
    if (
      ch.worldX + ch.worldW < visMinX ||
      ch.worldX > visMaxX ||
      ch.worldY + ch.worldH < visMinY ||
      ch.worldY > visMaxY
    ) {
      continue;
    }
    ctx.drawImage(ch.canvas, ch.worldX, ch.worldY, ch.worldW + 1.1, ch.worldH + 1.1);
  }

  ctx.restore();
}
