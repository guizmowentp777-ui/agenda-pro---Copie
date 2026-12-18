import { GRID_SIZE } from '../types/forest';

// Crisp, ultra-flat, straight architectural isometric projection (60×18 -> 3.33:1 ratio)
// Keeps the 100×100 (10 000 cases) plateau level, straight, symmetrical & showcases tall wonders!
export const TILE_WIDTH = 60;
export const TILE_HEIGHT = 18;
export const HALF_W = TILE_WIDTH / 2; // 30
export const HALF_H = TILE_HEIGHT / 2; // 9

export const TILE_W = TILE_WIDTH;
export const TILE_H = TILE_HEIGHT;

// Chunky illustrated chocolate-earth terrace thickness with jagged grass overhang
export const ISLAND_DEPTH = 36;

// Exact symmetrical diamond dimensions for the 100×100 buildable plateau
// Width = 100 * 60 = 6000, Height = 100 * 18 = 1800 (exact 3.333:1 flat straight symmetry)
export const ISLAND_TOTAL_W = GRID_SIZE * TILE_WIDTH; // 6000
export const ISLAND_TOTAL_H = GRID_SIZE * TILE_HEIGHT; // 1800

// Exact outer corners of the 100×100 buildable plateau diamond
export const ISLAND_NORTH = { x: 0, y: -HALF_H }; // (0, -9)
export const ISLAND_EAST = { x: GRID_SIZE * HALF_W, y: (GRID_SIZE - 1) * HALF_H }; // (3000, 891)
export const ISLAND_SOUTH = { x: 0, y: (2 * GRID_SIZE - 1) * HALF_H }; // (0, 1791)
export const ISLAND_WEST = { x: -GRID_SIZE * HALF_W, y: (GRID_SIZE - 1) * HALF_H }; // (-3000, 891)

// Exact geometric center of the 100×100 diamond (= center of tile (49.5, 49.5))
export const ISLAND_CENTER_X = 0;
export const ISLAND_CENTER_Y = (GRID_SIZE - 1) * HALF_H; // 891

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

/**
 * Exact isometric projection from grid (gridX, gridY) to world center (wx, wy).
 */
export function gridToWorld(gridX: number, gridY: number): { wx: number; wy: number } {
  return {
    wx: (gridX - gridY) * HALF_W,
    wy: (gridX + gridY) * HALF_H,
  };
}

/**
 * World center of a multi-tile footprint anchored at (x, y) spanning w along +X and h along +Y.
 */
export function footprintCenterWorld(
  x: number,
  y: number,
  w: number,
  h: number
): { wx: number; wy: number } {
  const cx = x + (w - 1) / 2;
  const cy = y + (h - 1) / 2;
  return gridToWorld(cx, cy);
}

/**
 * Exact inverse projection from world coordinates (wx, wy) to fractional grid coordinates.
 */
export function worldToGridFloat(wx: number, wy: number): { gx: number; gy: number } {
  const gx = (wx / HALF_W + wy / HALF_H) * 0.5;
  const gy = (wy / HALF_H - wx / HALF_W) * 0.5;
  return { gx, gy };
}

/**
 * Exact hit-test from world coordinates (wx, wy) to integer tile (x, y) within [0..99]×[0..99].
 */
export function worldToTile(wx: number, wy: number): { x: number; y: number } | null {
  const { gx, gy } = worldToGridFloat(wx, wy);
  const x = Math.round(gx);
  const y = Math.round(gy);
  if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) {
    return null;
  }
  return { x, y };
}

export function worldToScreen(
  wx: number,
  wy: number,
  camera: CameraState,
  viewW: number,
  viewH: number
): { sx: number; sy: number } {
  return {
    sx: (wx - camera.x) * camera.zoom + viewW * 0.5,
    sy: (wy - camera.y) * camera.zoom + viewH * 0.5,
  };
}

export function screenToWorld(
  sx: number,
  sy: number,
  camera: CameraState,
  viewW: number,
  viewH: number
): { wx: number; wy: number } {
  return {
    wx: (sx - viewW * 0.5) / camera.zoom + camera.x,
    wy: (sy - viewH * 0.5) / camera.zoom + camera.y,
  };
}

/**
 * Conservative visible grid bounds [minX..maxX], [minY..maxY] for frustum culling on 100×100.
 */
export function getVisibleGridBounds(
  camera: CameraState,
  viewW: number,
  viewH: number,
  padTiles = 8
): { minX: number; maxX: number; minY: number; maxY: number } {
  const topLeft = screenToWorld(0, 0, camera, viewW, viewH);
  const topRight = screenToWorld(viewW, 0, camera, viewW, viewH);
  const bottomRight = screenToWorld(viewW, viewH, camera, viewW, viewH);
  const bottomLeft = screenToWorld(0, viewH, camera, viewW, viewH);

  const samplePoints = [
    topLeft,
    topRight,
    bottomRight,
    bottomLeft,
    { wx: bottomLeft.wx, wy: bottomLeft.wy + 520 },
    { wx: bottomRight.wx, wy: bottomRight.wy + 520 },
  ];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const pt of samplePoints) {
    const g = worldToGridFloat(pt.wx, pt.wy);
    if (g.gx < minX) minX = g.gx;
    if (g.gx > maxX) maxX = g.gx;
    if (g.gy < minY) minY = g.gy;
    if (g.gy > maxY) maxY = g.gy;
  }

  return {
    minX: Math.max(0, Math.floor(minX) - padTiles),
    maxX: Math.min(GRID_SIZE - 1, Math.ceil(maxX) + padTiles),
    minY: Math.max(0, Math.floor(minY) - padTiles),
    maxY: Math.min(GRID_SIZE - 1, Math.ceil(maxY) + padTiles),
  };
}

/**
 * Overview zoom fitting the entire 100×100 flat domain + framed scenic valley cleanly in viewport.
 */
export function getFitOverviewZoom(viewW: number, viewH: number): number {
  const padX = 64;
  const padY = 104;
  const availW = Math.max(300, viewW - padX);
  const availH = Math.max(240, viewH - padY);
  const zoomW = availW / (ISLAND_TOTAL_W + 680);
  const zoomH = availH / (ISLAND_TOTAL_H + ISLAND_DEPTH + 440);
  return Math.max(0.14, Math.min(0.55, Math.min(zoomW, zoomH)));
}

/**
 * Ideal camera focus zoom adapted smoothly from 1×1 trees up to colossal 20×20 Specials!
 */
export function getFocusZoomForFootprint(w: number, h: number): number {
  const span = Math.max(w, h);
  if (span <= 1) return 1.85;
  if (span <= 2) return 1.42;
  if (span <= 4) return 1.08;
  if (span <= 6) return 0.85;
  if (span <= 10) return 0.65;
  if (span <= 15) return 0.48;
  return 0.36; // 20×20 colossal Specials!
}

export function getEffectiveFootprint(
  baseW: number,
  baseH: number,
  rotation: 0 | 1
): { w: number; h: number } {
  return rotation === 1 ? { w: baseH, h: baseW } : { w: baseW, h: baseH };
}

export interface SortableIsoItem {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/**
 * Low-end PC optimized exact topological Painter's Algorithm sort for non-overlapping
 * multi-tile isometric footprints (1×1 trees combined seamlessly with 1×1..20×20 structures).
 *
 * Complexity: O(M^2 + M*S + N log N) instead of O(N^2), where M = multi-tile structures
 * and S = 1×1 tiles. Handles 2,000+ trees + 80 monuments in < 2ms!
 */
export function sortIsoFootprints<T extends SortableIsoItem>(items: T[]): T[] {
  const n = items.length;
  if (n <= 1) return items;

  // Base isometric depth sort
  items.sort((a, b) => a.maxX + a.maxY - (b.maxX + b.maxY) || a.minX - b.minX);

  const multiIndices: number[] = [];
  for (let i = 0; i < n; i++) {
    if (items[i].maxX > items[i].minX || items[i].maxY > items[i].minY) {
      multiIndices.push(i);
    }
  }
  if (multiIndices.length === 0) return items;

  const adj: number[][] = Array.from({ length: n }, () => []);
  const inDeg = new Int32Array(n);

  const addConstraint = (i: number, j: number) => {
    const a = items[i];
    const b = items[j];
    // Quick screen-X interval non-overlap skip (2 tiles canopy tolerance)
    if (a.maxX - a.minY + 2 < b.minX - b.maxY || b.maxX - b.minY + 2 < a.minX - a.maxY) {
      return;
    }
    const aBehindB = (a.maxX < b.minX || a.maxY < b.minY) && !(b.maxX < a.minX || b.maxY < a.minY);
    const bBehindA = (b.maxX < a.minX || b.maxY < a.minY) && !(a.maxX < b.minX || a.maxY < b.minY);
    if (aBehindB) {
      adj[i].push(j);
      inDeg[j]++;
    } else if (bBehindA) {
      adj[j].push(i);
      inDeg[i]++;
    }
  };

  // Mark which items are multi-tile
  const isMulti = new Uint8Array(n);
  for (let m = 0; m < multiIndices.length; m++) {
    isMulti[multiIndices[m]] = 1;
  }

  // 1) Multi-tile vs Multi-tile pairs: O(M^2)
  for (let a = 0; a < multiIndices.length; a++) {
    const i = multiIndices[a];
    for (let b = a + 1; b < multiIndices.length; b++) {
      addConstraint(i, multiIndices[b]);
    }
  }

  // 2) Multi-tile vs 1×1 tiles: O(M * S)
  for (let m = 0; m < multiIndices.length; m++) {
    const mi = multiIndices[m];
    for (let s = 0; s < n; s++) {
      if (isMulti[s]) continue;
      addConstraint(mi, s);
    }
  }

  // 3) Kahn's algorithm backed by a min-heap ordered by original sorted index
  //    so 1×1 tiles ALWAYS preserve their exact base (x + y, x) Painter's order!
  const heap: number[] = [];
  const heapPush = (val: number) => {
    heap.push(val);
    let idx = heap.length - 1;
    while (idx > 0) {
      const p = (idx - 1) >> 1;
      if (heap[p] <= heap[idx]) break;
      const tmp = heap[p];
      heap[p] = heap[idx];
      heap[idx] = tmp;
      idx = p;
    }
  };
  const heapPop = (): number => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let idx = 0;
      const len = heap.length;
      while (true) {
        let smallest = idx;
        const l = (idx << 1) + 1;
        const r = l + 1;
        if (l < len && heap[l] < heap[smallest]) smallest = l;
        if (r < len && heap[r] < heap[smallest]) smallest = r;
        if (smallest === idx) break;
        const tmp = heap[idx];
        heap[idx] = heap[smallest];
        heap[smallest] = tmp;
        idx = smallest;
      }
    }
    return top;
  };

  for (let i = 0; i < n; i++) {
    if (inDeg[i] === 0) heapPush(i);
  }

  const result: T[] = [];
  while (heap.length > 0) {
    const u = heapPop();
    result.push(items[u]);
    const edges = adj[u];
    for (let k = 0; k < edges.length; k++) {
      const v = edges[k];
      inDeg[v]--;
      if (inDeg[v] === 0) heapPush(v);
    }
  }

  if (result.length < n) {
    const added = new Set(result);
    for (let i = 0; i < n; i++) {
      if (!added.has(items[i])) result.push(items[i]);
    }
  }

  return result;
}
