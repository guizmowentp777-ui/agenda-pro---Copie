import { gridToWorld } from './isoMath';

export interface NaturalPathSpec {
  id: string;
  width: number;
  points: [number, number][]; // Grid coordinates [gx, gy]
  isMain?: boolean;
}

/**
 * Hand-crafted asymmetric, organic meandering countryside trails across the 100×100 meadow
 * (NO symmetrical crosses, NO rigid straight squares — gentle natural curves & loops!).
 */
export const NATURAL_INNER_PATHS: NaturalPathSpec[] = [
  // 1. Main winding valley road (WSW -> organic S-curve through heart -> ENE mountain pass)
  {
    id: 'valley_main',
    width: 24,
    isMain: true,
    points: [
      [0, 64],
      [9, 61],
      [18, 55],
      [28, 47],
      [38, 49],
      [46, 52],
      [57, 46],
      [68, 38],
      [79, 34],
      [89, 36],
      [99, 27],
    ],
  },
  // 2. Northern alpine trail curving down through the meadow to the southern pass
  {
    id: 'alpine_cross',
    width: 20,
    isMain: true,
    points: [
      [25, 0],
      [29, 12],
      [35, 25],
      [42, 37],
      [46, 52],
      [52, 65],
      [62, 76],
      [61, 88],
      [56, 99],
    ],
  },
  // 3. Cozy western hillside footpath loop
  {
    id: 'west_loop',
    width: 13,
    points: [
      [18, 55],
      [12, 43],
      [14, 29],
      [22, 18],
      [29, 12],
    ],
  },
  // 4. Southern wildflower branch meandering toward the SW lake edge
  {
    id: 'south_branch',
    width: 13,
    points: [
      [52, 65],
      [41, 74],
      [30, 79],
      [22, 87],
      [16, 99],
    ],
  },
  // 5. Eastern sunlit woodland footpath curving back to the south trail
  {
    id: 'east_loop',
    width: 13,
    points: [
      [62, 42],
      [74, 51],
      [84, 62],
      [82, 74],
      [72, 81],
      [62, 76],
    ],
  },
];

/**
 * Seamless outer trail extensions meandering from the 4 natural entry points out into the mountain passes!
 */
export const NATURAL_OUTER_TRAILS: NaturalPathSpec[] = [
  {
    id: 'ext_west',
    width: 22,
    points: [
      [-17, 70],
      [-9, 67],
      [0, 64],
    ],
  },
  {
    id: 'ext_east',
    width: 22,
    points: [
      [99, 27],
      [108, 23],
      [116, 18],
    ],
  },
  {
    id: 'ext_north',
    width: 19,
    points: [
      [20, -16],
      [23, -8],
      [25, 0],
    ],
  },
  {
    id: 'ext_south',
    width: 19,
    points: [
      [56, 99],
      [53, 108],
      [48, 117],
    ],
  },
  {
    id: 'ext_sw',
    width: 12,
    points: [
      [16, 99],
      [12, 108],
    ],
  },
];

// Dense sampled points along every inner path for ultra-fast O(N) distance checks & NPC strolling
const SAMPLED_INNER_POINTS: { gx: number; gy: number; halfW: number }[] = (() => {
  const out: { gx: number; gy: number; halfW: number }[] = [];
  for (const path of NATURAL_INNER_PATHS) {
    const pts = path.points;
    const halfW = path.isMain ? 2.5 : 1.7;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const steps = 6;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        out.push({
          gx: x0 + (x1 - x0) * t,
          gy: y0 + (y1 - y0) * t,
          halfW,
        });
      }
    }
    const last = pts[pts.length - 1];
    out.push({ gx: last[0], gy: last[1], halfW });
  }
  return out;
})();

/**
 * Checks whether grid coordinate (gx, gy) lies on or right next to any natural path or clearing
 * so grass tufts & wildflowers never sprout directly in the middle of a trail.
 */
export function isNearNaturalPath(gx: number, gy: number, pad = 0): boolean {
  // Organic central meadow glade clearing around (46, 52)
  if (Math.hypot(gx - 46, gy - 52) < 4.2 + pad) return true;
  for (let i = 0; i < SAMPLED_INNER_POINTS.length; i++) {
    const p = SAMPLED_INNER_POINTS[i];
    const dx = gx - p.gx;
    const dy = gy - p.gy;
    const r = p.halfW + pad;
    if (dx * dx + dy * dy < r * r) return true;
  }
  return false;
}

/**
 * Picks a scenic strolling point directly along one of the organic winding paths (for the 50 NPCs!).
 */
export function sampleNaturalPathPoint(seed: number): { gx: number; gy: number } {
  const s1 = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  const h1 = s1 - Math.floor(s1);
  const s2 = Math.sin(seed * 269.5 + 183.3) * 43758.5453123;
  const h2 = s2 - Math.floor(s2);
  const s3 = Math.sin(seed * 419.2 + 97.1) * 43758.5453123;
  const h3 = s3 - Math.floor(s3);

  const pick = SAMPLED_INNER_POINTS[Math.floor(h1 * SAMPLED_INNER_POINTS.length)];
  return {
    gx: Math.max(2, Math.min(97, pick.gx + (h2 - 0.5) * 1.8)),
    gy: Math.max(2, Math.min(97, pick.gy + (h3 - 0.5) * 1.8)),
  };
}

/**
 * Traces a smooth organic quadratic Bézier spline through world-projected grid coordinates.
 */
export function traceOrganicSpline(ctx: CanvasRenderingContext2D, gridPts: [number, number][]): void {
  const pts = gridPts.map(([gx, gy]) => gridToWorld(gx, gy));
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].wx, pts[0].wy);
  if (pts.length === 2) {
    ctx.lineTo(pts[1].wx, pts[1].wy);
    return;
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].wx + pts[i + 1].wx) * 0.5;
    const midY = (pts[i].wy + pts[i + 1].wy) * 0.5;
    ctx.quadraticCurveTo(pts[i].wx, pts[i].wy, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.wx, last.wy);
}

/**
 * Paints warm, natural, illustrated countryside dirt-and-flagstone trails with soft mossy shoulders,
 * warm wheel-track patina, and scattered hand-laid stones (no rigid geometric curbs!).
 */
export function paintOrganicPathList(ctx: CanvasRenderingContext2D, paths: NaturalPathSpec[]): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Wide soft meadow-to-path ambient occlusion edge
  for (const p of paths) {
    traceOrganicSpline(ctx, p.points);
    ctx.strokeStyle = 'rgba(32, 66, 14, 0.34)';
    ctx.lineWidth = p.width + 16;
    ctx.stroke();
  }

  // 2. Mossy grass shoulder blending seamlessly into the lawn
  for (const p of paths) {
    traceOrganicSpline(ctx, p.points);
    ctx.strokeStyle = 'rgba(56, 102, 22, 0.56)';
    ctx.lineWidth = p.width + 9;
    ctx.stroke();
  }

  // 3. Warm earthy sandstone & damp soil border
  for (const p of paths) {
    traceOrganicSpline(ctx, p.points);
    ctx.strokeStyle = '#AE9265';
    ctx.lineWidth = p.width + 3.5;
    ctx.stroke();
  }

  // 4. Sunlit sandy-gravel trail body
  for (const p of paths) {
    traceOrganicSpline(ctx, p.points);
    ctx.strokeStyle = '#D5BF94';
    ctx.lineWidth = p.width - 1;
    ctx.stroke();
  }

  // 5. Warm golden sandy highlight core with organic subtle texture
  for (const p of paths) {
    traceOrganicSpline(ctx, p.points);
    ctx.strokeStyle = 'rgba(247, 236, 206, 0.62)';
    ctx.lineWidth = p.width * 0.44;
    ctx.stroke();
  }

  // 6. Natural hand-laid rounded stepping stones, gravel speckles & mossy shoulder tufts!
  for (let pi = 0; pi < paths.length; pi++) {
    const p = paths[pi];
    for (let i = 0; i < p.points.length - 1; i++) {
      const [x0, y0] = p.points[i];
      const [x1, y1] = p.points[i + 1];
      const count = p.isMain ? 7 : 4;
      for (let k = 0; k < count; k++) {
        const t = (k + 0.28) / count;
        const seed = pi * 131 + i * 29 + k * 7;
        const h1 = Math.sin(seed * 12.9898) * 43758.5453;
        const r1 = h1 - Math.floor(h1);
        const h2 = Math.sin(seed * 78.233) * 43758.5453;
        const r2 = h2 - Math.floor(h2);
        const gx = x0 + (x1 - x0) * t + (r1 - 0.5) * 0.62;
        const gy = y0 + (y1 - y0) * t + (r2 - 0.5) * 0.62;
        const { wx, wy } = gridToWorld(gx, gy);
        const rx = (p.isMain ? 4.8 : 3.3) + r1 * 2.6;
        const ry = rx * 0.42;
        const rot = (r2 - 0.5) * 0.45;

        // Subtle stone shadow rim
        ctx.fillStyle = 'rgba(116, 98, 70, 0.38)';
        ctx.beginPath();
        ctx.ellipse(wx + 0.7, wy + 0.9, rx * 1.04, ry * 1.04, rot, 0, Math.PI * 2);
        ctx.fill();

        // Sunlit warm flagstone face
        ctx.fillStyle =
          k % 3 === 0
            ? 'rgba(244, 234, 210, 0.82)'
            : k % 3 === 1
              ? 'rgba(210, 194, 162, 0.68)'
              : 'rgba(182, 168, 138, 0.58)';
        ctx.beginPath();
        ctx.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();

        // Tiny gravel pebble accent beside stepping stone
        ctx.fillStyle = 'rgba(148, 126, 94, 0.52)';
        ctx.beginPath();
        ctx.arc(wx + (r2 - 0.5) * 9, wy + (r1 - 0.5) * 4, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}
