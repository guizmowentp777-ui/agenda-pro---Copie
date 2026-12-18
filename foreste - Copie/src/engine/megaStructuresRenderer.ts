import type { StructureId } from '../types/forest';
import { HALF_H, HALF_W } from './isoMath';

/**
 * Shared strict-isometric architectural projection helpers.
 */
export function iso(u: number, v: number, z = 0): { x: number; y: number } {
  return {
    x: (u - v) * HALF_W,
    y: (u + v) * HALF_H - z,
  };
}

export function poly(
  ctx: CanvasRenderingContext2D,
  pts: { x: number; y: number }[],
  fill: string | CanvasGradient,
  stroke?: string,
  lw = 0.8
): void {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

/**
 * Upgraded luxury architectural isometric box with automatic vertical lighting depth,
 * subtle base ambient occlusion, crisp sunlit top-edge bevel highlight & clean corner ridge!
 */
export function isoBox(
  ctx: CanvasRenderingContext2D,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  z0: number,
  z1: number,
  topCol: string,
  leftCol: string,
  rightCol: string,
  edgeStroke?: string
): void {
  const height = Math.abs(z1 - z0);
  const pNW = iso(u0, v0, z1);
  const pNE = iso(u1, v0, z1);
  const pSE = iso(u1, v1, z1);
  const pSW = iso(u0, v1, z1);
  const bSW = iso(u0, v1, z0);
  const bSE = iso(u1, v1, z0);
  const bNE = iso(u1, v0, z0);

  // Left-front sunlit face (v = v1)
  poly(ctx, [pSW, pSE, bSE, bSW], leftCol, edgeStroke);
  if (height >= 10) {
    const ao = ctx.createLinearGradient(0, pSW.y, 0, bSE.y);
    ao.addColorStop(0, 'rgba(255, 250, 235, 0.12)');
    ao.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    ao.addColorStop(1, 'rgba(15, 23, 35, 0.22)');
    poly(ctx, [pSW, pSE, bSE, bSW], ao);
  }

  // Right-front shaded face (u = u1)
  poly(ctx, [pNE, pSE, bSE, bNE], rightCol, edgeStroke);
  if (height >= 10) {
    const aoR = ctx.createLinearGradient(0, pNE.y, 0, bSE.y);
    aoR.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    aoR.addColorStop(0.55, 'rgba(12, 20, 32, 0.06)');
    aoR.addColorStop(1, 'rgba(10, 16, 26, 0.28)');
    poly(ctx, [pNE, pSE, bSE, bNE], aoR);
  }

  // Top face (z = z1)
  poly(ctx, [pNW, pNE, pSE, pSW], topCol, edgeStroke);
  if (height >= 6) {
    // Soft warm directional sheen across top roof/slab
    const topGrad = ctx.createLinearGradient(pNW.x, pNW.y, pSE.x, pSE.y);
    topGrad.addColorStop(0, 'rgba(255, 252, 238, 0.16)');
    topGrad.addColorStop(1, 'rgba(15, 25, 38, 0.07)');
    poly(ctx, [pNW, pNE, pSE, pSW], topGrad);
  }

  // Crisp sunlit bevel highlight along top front edges & vertical front corner
  if (height >= 5) {
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.36)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(pSW.x, pSW.y);
    ctx.lineTo(pSE.x, pSE.y);
    ctx.lineTo(pNE.x, pNE.y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(18, 28, 40, 0.18)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(pSE.x, pSE.y);
    ctx.lineTo(bSE.x, bSE.y);
    ctx.stroke();
  }
}

/**
 * Rich soft layered isometric contact shadow with ambient falloff.
 */
export function isoShadow(ctx: CanvasRenderingContext2D, uRad: number, vRad: number, alpha = 0.24): void {
  // Soft outer penumbra
  poly(
    ctx,
    [
      iso(-uRad + 0.04, -vRad + 0.04, 0),
      iso(uRad + 0.28, -vRad + 0.04, 0),
      iso(uRad + 0.28, vRad + 0.28, 0),
      iso(-uRad + 0.04, vRad + 0.28, 0),
    ],
    `rgba(10, 24, 14, ${(alpha * 0.48).toFixed(3)})`
  );
  // Crisp inner umbra
  poly(
    ctx,
    [
      iso(-uRad + 0.08, -vRad + 0.08, 0),
      iso(uRad + 0.16, -vRad + 0.08, 0),
      iso(uRad + 0.16, vRad + 0.16, 0),
      iso(-uRad + 0.08, vRad + 0.16, 0),
    ],
    `rgba(10, 24, 14, ${(alpha * 0.85).toFixed(3)})`
  );
}

/**
 * Upgraded sculpted classical cylindrical column with smooth 3D lighting gradient,
 * subtle fluting & carved base/capital moldings!
 */
export function isoColumn(
  ctx: CanvasRenderingContext2D,
  u: number,
  v: number,
  r: number,
  z0: number,
  z1: number,
  lightCol: string,
  darkCol: string
): void {
  const b = iso(u, v, z0);
  const t = iso(u, v, z1);
  const ry = r * 0.38;
  const h = Math.max(1, b.y - t.y);

  // Sculpted cylindrical body with smooth 3D multi-stop lighting
  const grad = ctx.createLinearGradient(t.x - r, t.y, t.x + r, t.y);
  grad.addColorStop(0, darkCol);
  grad.addColorStop(0.28, lightCol);
  grad.addColorStop(0.55, lightCol);
  grad.addColorStop(0.88, darkCol);
  grad.addColorStop(1, darkCol);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(t.x - r, t.y);
  ctx.lineTo(b.x - r, b.y);
  ctx.ellipse(b.x, b.y, r, ry, 0, Math.PI, 0, true);
  ctx.lineTo(t.x + r, t.y);
  ctx.closePath();
  ctx.fill();

  // Base vertical ambient shadow
  if (h > 14) {
    const baseAo = ctx.createLinearGradient(0, t.y, 0, b.y + ry);
    baseAo.addColorStop(0, 'rgba(255,255,255,0.1)');
    baseAo.addColorStop(0.7, 'rgba(0,0,0,0)');
    baseAo.addColorStop(1, 'rgba(12,20,30,0.24)');
    ctx.fillStyle = baseAo;
    ctx.fill();
  }

  // Subtle vertical fluting lines on larger marble pillars/drums
  if (r >= 5.5 && h >= 18) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(t.x - r * 0.38, t.y + ry * 0.4);
    ctx.lineTo(b.x - r * 0.38, b.y + ry * 0.2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(20, 30, 42, 0.14)';
    ctx.beginPath();
    ctx.moveTo(t.x + r * 0.34, t.y + ry * 0.4);
    ctx.lineTo(b.x + r * 0.34, b.y + ry * 0.2);
    ctx.stroke();
  }

  // Moulded base ring
  if (r >= 3 && h >= 14) {
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.35)';
    ctx.lineWidth = Math.min(2.2, r * 0.16);
    ctx.beginPath();
    ctx.ellipse(b.x, b.y - 1, r * 1.07, ry * 1.07, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();
  }

  // Top capital cap + highlight rim
  ctx.fillStyle = lightCol;
  ctx.beginPath();
  ctx.ellipse(t.x, t.y, r * 1.04, ry * 1.04, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 252, 240, 0.48)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
}

/**
 * Draws rows of warm illuminated arched architectural windows along a front-left (v = const)
 * or front-right (u = const) facade!
 */
export function drawFacadeWindows(
  ctx: CanvasRenderingContext2D,
  face: 'left' | 'right',
  fixedCoord: number,
  positions: number[],
  zLevels: number[],
  w = 7,
  h = 13,
  glowCol = '#FFE082',
  frameCol = '#4E342E'
): void {
  for (const z of zLevels) {
    for (const pos of positions) {
      const p = face === 'left' ? iso(pos, fixedCoord + 0.02, z) : iso(fixedCoord + 0.02, pos, z);
      // Warm glowing interior spill
      ctx.fillStyle = glowCol === '#4DD0E1' ? 'rgba(77, 208, 225, 0.28)' : 'rgba(255, 224, 130, 0.24)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, w * 0.9, h * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      // Arched window pane
      ctx.fillStyle = face === 'left' ? glowCol : glowCol === '#FFE082' ? '#FFD25A' : glowCol;
      ctx.beginPath();
      ctx.roundRect(p.x - w * 0.5, p.y - h * 0.5, w, h, [w * 0.5, w * 0.5, 1, 1]);
      ctx.fill();

      // Frame & delicate mullion crossbars
      ctx.strokeStyle = frameCol;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - h * 0.45);
      ctx.lineTo(p.x, p.y + h * 0.48);
      ctx.moveTo(p.x - w * 0.48, p.y + h * 0.04);
      ctx.lineTo(p.x + w * 0.48, p.y + h * 0.04);
      ctx.stroke();

      // Tiny carved stone windowsill
      ctx.strokeStyle = 'rgba(255, 250, 236, 0.72)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(p.x - w * 0.62, p.y + h * 0.54);
      ctx.lineTo(p.x + w * 0.62, p.y + h * 0.54);
      ctx.stroke();
    }
  }
}

/**
 * Draws a grand carved arched portal doorway with stone surround & golden trim.
 */
export function drawArchedPortal(
  ctx: CanvasRenderingContext2D,
  u: number,
  v: number,
  z: number,
  w = 18,
  h = 26,
  woodCol = '#4E342E',
  trimCol = '#D7B670'
): void {
  const p = iso(u, v, z);
  // Outer carved stone/gold frame
  ctx.fillStyle = trimCol;
  ctx.beginPath();
  ctx.roundRect(p.x - w * 0.5 - 2.5, p.y - h * 0.5 - 2.5, w + 5, h + 3, [w * 0.55, w * 0.55, 1, 1]);
  ctx.fill();
  // Recessed dark timber double doors
  ctx.fillStyle = woodCol;
  ctx.beginPath();
  ctx.roundRect(p.x - w * 0.5, p.y - h * 0.5, w, h, [w * 0.5, w * 0.5, 0, 0]);
  ctx.fill();
  // Center seam & warm brass rings
  ctx.strokeStyle = 'rgba(255, 224, 130, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - h * 0.46);
  ctx.lineTo(p.x, p.y + h * 0.48);
  ctx.stroke();
  ctx.fillStyle = '#FFE082';
  ctx.beginPath();
  ctx.arc(p.x - w * 0.18, p.y + 2, 1.4, 0, Math.PI * 2);
  ctx.arc(p.x + w * 0.18, p.y + 2, 1.4, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws stone masonry horizontal courses along both front faces of a wall box.
 */
export function drawMasonryCourses(
  ctx: CanvasRenderingContext2D,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  z0: number,
  z1: number,
  stepZ = 14
): void {
  ctx.strokeStyle = 'rgba(38, 50, 56, 0.14)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let z = z0 + stepZ; z < z1 - 3; z += stepZ) {
    const sw = iso(u0, v1, z);
    const se = iso(u1, v1, z);
    const ne = iso(u1, v0, z);
    ctx.moveTo(sw.x, sw.y);
    ctx.lineTo(se.x, se.y);
    ctx.lineTo(ne.x, ne.y);
  }
  ctx.stroke();
}

/**
 * Draws medieval stone crenellation merlons crowning a parapet wall!
 */
export function drawCrenellations(
  ctx: CanvasRenderingContext2D,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  z: number,
  merlonH = 7,
  step = 0.48
): void {
  // Along front-left edge (v = v1)
  for (let u = u0 + 0.12; u <= u1 - 0.25; u += step) {
    isoBox(ctx, u, v1 - 0.16, u + step * 0.52, v1, z, z + merlonH, '#FAF8F3', '#CFD8DC', '#90A4AE');
  }
  // Along front-right edge (u = u1)
  for (let v = v0 + 0.12; v <= v1 - 0.25; v += step) {
    isoBox(ctx, u1 - 0.16, v, u1, v + step * 0.52, z, z + merlonH, '#FAF8F3', '#CFD8DC', '#90A4AE');
  }
}

/**
 * Draws a fluttering silk pennant banner at world tip (x, y).
 */
export function drawBannerFlag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color = '#C5A059',
  trim = '#FFF5CC',
  len = 16
): void {
  ctx.strokeStyle = '#FFE082';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 14);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + 0.5, y - 13);
  ctx.quadraticCurveTo(x + len * 0.55, y - 15, x + len, y - 10);
  ctx.lineTo(x + len * 0.78, y - 7.5);
  ctx.lineTo(x + len, y - 5);
  ctx.quadraticCurveTo(x + len * 0.5, y - 6.5, x + 0.5, y - 5);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = trim;
  ctx.lineWidth = 0.8;
  ctx.stroke();
}

/**
 * Detailed textured pyramidal spire roof with slate/shingle rows, sunlit ridge lines & golden finial!
 */
export function drawSpireRoof(
  ctx: CanvasRenderingContext2D,
  u: number,
  v: number,
  uHalf: number,
  vHalf: number,
  zBase: number,
  zPeak: number,
  leftCol: string,
  rightCol: string,
  finialGold = true,
  bannerCol?: string
): void {
  const peak = iso(u, v, zPeak);
  const s = iso(u + uHalf, v + vHalf, zBase);
  const w = iso(u - uHalf, v + vHalf, zBase);
  const e = iso(u + uHalf, v - vHalf, zBase);
  const n = iso(u - uHalf, v - vHalf, zBase);

  poly(ctx, [n, w, peak], leftCol, 'rgba(18,28,38,0.22)');
  poly(ctx, [n, e, peak], rightCol, 'rgba(18,28,38,0.22)');

  // Left-front slope with gradient depth
  const lGrad = ctx.createLinearGradient(peak.x, peak.y, s.x, s.y);
  lGrad.addColorStop(0, leftCol);
  lGrad.addColorStop(1, rightCol);
  poly(ctx, [w, s, peak], lGrad, 'rgba(18,28,38,0.32)', 0.9);
  poly(ctx, [s, e, peak], rightCol, 'rgba(18,28,38,0.34)', 0.9);

  // Subtle horizontal roof tile/slate courses
  ctx.strokeStyle = 'rgba(255, 250, 238, 0.14)';
  ctx.lineWidth = 0.8;
  const rows = Math.min(7, Math.max(2, Math.floor((zPeak - zBase) / 14)));
  ctx.beginPath();
  for (let i = 1; i <= rows; i++) {
    const t = i / (rows + 1);
    const lwX = peak.x + (w.x - peak.x) * t;
    const lwY = peak.y + (w.y - peak.y) * t;
    const lsX = peak.x + (s.x - peak.x) * t;
    const lsY = peak.y + (s.y - peak.y) * t;
    const leX = peak.x + (e.x - peak.x) * t;
    const leY = peak.y + (e.y - peak.y) * t;
    ctx.moveTo(lwX, lwY);
    ctx.lineTo(lsX, lsY);
    ctx.lineTo(leX, leY);
  }
  ctx.stroke();

  // Golden ornamental hip ridge along front central spine
  ctx.strokeStyle = 'rgba(230, 201, 139, 0.55)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(peak.x, peak.y);
  ctx.lineTo(s.x, s.y);
  ctx.stroke();

  if (bannerCol) {
    drawBannerFlag(ctx, peak.x, peak.y, bannerCol, '#FFE082', 16);
  } else if (finialGold) {
    ctx.strokeStyle = '#FFE082';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(peak.x, peak.y);
    ctx.lineTo(peak.x, peak.y - 14);
    ctx.stroke();
    ctx.fillStyle = '#FFF9C4';
    ctx.beginPath();
    ctx.arc(peak.x, peak.y - 14, 3.0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Upgraded ribbed architectural cupola dome with golden drum ring, meridian ribs,
 * specular sunlit sheen & cupola lantern finial!
 */
export function drawGoldenDome(
  ctx: CanvasRenderingContext2D,
  u: number,
  v: number,
  zBase: number,
  radiusX: number,
  height: number,
  cyanTint = false,
  customPalette?: [string, string, string]
): void {
  const c = iso(u, v, zBase);
  const ry = radiusX * 0.36;

  // Carved drum cornice ring
  ctx.fillStyle = cyanTint ? '#005662' : '#7D5C21';
  ctx.beginPath();
  ctx.ellipse(c.x, c.y + 3.5, radiusX + 4, ry + 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cyanTint ? '#80DEEA' : '#E6C98B';
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, radiusX + 3, ry + 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(c.x - radiusX, c.y - height, c.x + radiusX, c.y);
  if (customPalette) {
    grad.addColorStop(0, customPalette[0]);
    grad.addColorStop(0.45, customPalette[1]);
    grad.addColorStop(1, customPalette[2]);
  } else if (cyanTint) {
    grad.addColorStop(0, '#F0FDFF');
    grad.addColorStop(0.42, '#4DD0E1');
    grad.addColorStop(1, '#005662');
  } else {
    grad.addColorStop(0, '#FFF8D0');
    grad.addColorStop(0.45, '#D7B670');
    grad.addColorStop(1, '#6E4F1A');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(c.x - radiusX, c.y);
  ctx.bezierCurveTo(
    c.x - radiusX * 0.94,
    c.y - height * 1.14,
    c.x + radiusX * 0.94,
    c.y - height * 1.14,
    c.x + radiusX,
    c.y
  );
  ctx.ellipse(c.x, c.y, radiusX, ry, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  // Architectural meridian ribs
  const apexY = c.y - height * 0.86;
  ctx.strokeStyle = cyanTint ? 'rgba(224, 247, 250, 0.42)' : 'rgba(255, 248, 220, 0.42)';
  ctx.lineWidth = Math.max(0.9, radiusX * 0.022);
  for (const frac of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.moveTo(c.x, apexY);
    ctx.quadraticCurveTo(c.x + radiusX * frac * 1.18, c.y - height * 0.42, c.x + radiusX * frac, c.y + ry * (1 - Math.abs(frac) * 0.6));
    ctx.stroke();
  }

  // Sunlit specular crescent sheen on left-top dome shoulder
  ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.beginPath();
  ctx.ellipse(c.x - radiusX * 0.34, c.y - height * 0.46, radiusX * 0.16, height * 0.24, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Lantern oculus drum + gleaming spire finial
  if (radiusX >= 22) {
    const lanR = Math.max(5, radiusX * 0.15);
    ctx.fillStyle = '#FFE082';
    ctx.fillRect(c.x - lanR, apexY - lanR * 1.1, lanR * 2, lanR * 1.1);
    ctx.fillStyle = cyanTint ? '#4DD0E1' : '#C5A059';
    ctx.beginPath();
    ctx.arc(c.x, apexY - lanR * 1.1, lanR * 1.05, Math.PI, 0);
    ctx.fill();
  }

  ctx.strokeStyle = '#FFE082';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(c.x, apexY - (radiusX >= 22 ? radiusX * 0.22 : 0));
  ctx.lineTo(c.x, apexY - 22 - (radiusX >= 22 ? radiusX * 0.16 : 0));
  ctx.stroke();
  ctx.fillStyle = '#FFFDE7';
  ctx.beginPath();
  ctx.arc(c.x, apexY - 22 - (radiusX >= 22 ? radiusX * 0.16 : 0), 3.6, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFoliageBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  col1 = '#2E7D32',
  col2 = '#66BB6A',
  flowerCol?: string
): void {
  ctx.fillStyle = 'rgba(12, 30, 14, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 3, r * 0.95, r * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = col1;
  ctx.beginPath();
  ctx.ellipse(x + 1, y + 1, r, r * 0.66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = col2;
  ctx.beginPath();
  ctx.ellipse(x - r * 0.16, y - r * 0.16, r * 0.72, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 248, 190, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.32, y - r * 0.28, r * 0.34, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  if (flowerCol) {
    ctx.fillStyle = flowerCol;
    for (const [dx, dy] of [[-0.35, -0.15], [0.22, -0.22], [0.05, 0.15], [-0.15, 0.2]]) {
      ctx.beginPath();
      ctx.arc(x + dx * r, y + dy * r, Math.max(1.5, r * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/* ============================================================================
 * 12 LUXURY HANDCRAFTED TALL BUILDINGS & MONUMENTAL WONDERS
 * ============================================================================ */

// 1. BEFFROI / TOUR DE L'HORLOGE DORÉE (3×3 — richly detailed gothic-executive tower!)
function drawClockTower(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 1.42, 1.42, 0.26);

  // Broad stepped marble plinth + corner floral planters
  isoBox(ctx, -1.38, -1.38, 1.38, 1.38, 0, 8, '#DDE4E8', '#9BAEB8', '#6B828F');
  isoBox(ctx, -1.08, -1.08, 1.08, 1.08, 8, 18, '#F2F5F7', '#BCCAD2', '#8398A4');
  for (const [fu, fv] of [[-1.16, 1.16], [1.16, 1.16], [1.16, -1.16]]) {
    const p = iso(fu, fv, 13);
    drawFoliageBlob(ctx, p.x, p.y, 7.5, '#2E7D32', '#66BB6A', '#FFE082');
  }

  // Towering stone shaft with masonry courses & arched portal
  isoBox(ctx, -0.74, -0.74, 0.74, 0.74, 18, 132, '#F2F5F7', '#D5DFE5', '#95A9B5', 'rgba(55,71,79,0.22)');
  drawMasonryCourses(ctx, -0.74, -0.74, 0.74, 0.74, 18, 128, 16);
  drawArchedPortal(ctx, 0, 0.75, 31, 14, 22, '#4E342E', '#D7B670');

  // Four ornate buttresses crowned with tiny golden gothic pinnacles
  for (const [bu, bv] of [[-0.78, 0.78], [0.78, 0.78], [0.78, -0.78]]) {
    isoBox(ctx, bu - 0.11, bv - 0.11, bu + 0.11, bv + 0.11, 18, 132, '#FAF8F3', '#BDCAD2', '#8195A1');
    drawSpireRoof(ctx, bu, bv, 0.12, 0.12, 132, 148, '#D7B670', '#9E7B39', false);
  }

  // Warm illuminated arched lancet windows on both facades
  drawFacadeWindows(ctx, 'left', 0.74, [0], [64, 98], 9, 20, '#FFE082', '#5D4037');
  drawFacadeWindows(ctx, 'right', 0.74, [0], [64, 98], 9, 20, '#FFE082', '#4E342E');

  // Ornate golden cornice gallery & belfry clock chamber (z: 132 -> 170)
  isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 128, 137, '#F0D594', '#C5A059', '#94702E');
  isoBox(ctx, -0.78, -0.78, 0.78, 0.78, 137, 170, '#FAF8F3', '#E0E7EC', '#A0B2BC', 'rgba(55,71,79,0.25)');

  // Detailed glowing golden clock faces with radial hour ticks & ornate hands!
  const drawClockFace = (cx: number, cy: number, skewY: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.transform(1, skewY, 0, 1, 0, 0);
    // Warm clock backlight halo
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 22);
    g.addColorStop(0, 'rgba(255, 232, 150, 0.52)');
    g.addColorStop(1, 'rgba(255, 232, 150, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B89143';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF0';
    ctx.beginPath();
    ctx.arc(0, 0, 12.2, 0, Math.PI * 2);
    ctx.fill();

    // 12 radial hour tick marks
    ctx.strokeStyle = '#6D4C41';
    ctx.lineWidth = 1;
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      const rIn = k % 3 === 0 ? 8.2 : 9.6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      ctx.lineTo(Math.cos(a) * 11.2, Math.sin(a) * 11.2);
      ctx.stroke();
    }

    // Ornate hands + gold hub
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -8.5);
    ctx.moveTo(0, 0);
    ctx.lineTo(6.8, 2.5);
    ctx.stroke();
    ctx.fillStyle = '#C5A059';
    ctx.beginPath();
    ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  const cfL = iso(0, 0.8, 153);
  const cfR = iso(0.8, 0, 153);
  drawClockFace(cfL.x, cfL.y, 0.3);
  drawClockFace(cfR.x, cfR.y, -0.3);

  // Steep textured slate & gold belfry spire + fluttering royal pennant!
  isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 170, 176, '#EDD292', '#C5A059', '#8A6A2E');
  drawSpireRoof(ctx, 0, 0, 0.8, 0.8, 176, 236, '#3A526B', '#1F2F40', true, '#C5A059');
}

// 2. AMPHITHÉÂTRE DE MARBRE (4×4 — radial stairs, golden mosaic & laurel garden!)
function drawAmphitheater(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 1.94, 1.94, 0.24);
  isoBox(ctx, -1.9, -1.9, 1.9, 1.9, 0, 8, '#F2F4F6', '#D4DCE0', '#9AAAB3');
  isoBox(ctx, -1.78, -1.78, 1.78, 1.78, 8, 11, '#E6C98B', '#C5A059', '#94702E');

  // 4 rising semi-circular marble seating tiers with crisp seat steps
  const tierColors: [string, string][] = [
    ['#FAF8F3', '#B8C5CC'],
    ['#F1F3F5', '#A5B4BC'],
    ['#E8ECEF', '#95A6B0'],
    ['#DFE5E9', '#8295A0'],
  ];
  for (let t = 3; t >= 0; t--) {
    const r = 1.74 - t * 0.27;
    const z = 11 + (3 - t) * 11;
    const c = iso(0, 0, z);
    ctx.fillStyle = tierColors[t][1];
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 8, r * HALF_W * 1.38, r * HALF_H * 1.45, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = tierColors[t][0];
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, r * HALF_W * 1.38, r * HALF_H * 1.45, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(197, 160, 89, 0.32)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Sunlit mosaic orchestra stage with inlaid golden star
  const stage = iso(0.18, 0.2, 11.5);
  ctx.fillStyle = '#F7F1E3';
  ctx.beginPath();
  ctx.ellipse(stage.x, stage.y, 50, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C5A059';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(197, 160, 89, 0.28)';
  ctx.beginPath();
  ctx.ellipse(stage.x, stage.y, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Classical marble colonnade & gilded entablature crowning the back semicircle
  const colPositions: [number, number][] = [
    [-1.42, -0.38],
    [-1.22, -1.02],
    [-0.55, -1.36],
    [0.2, -1.42],
    [0.92, -1.16],
    [1.36, -0.48],
  ];
  for (const [cu, cv] of colPositions) {
    isoColumn(ctx, cu, cv, 4.5, 42, 78, '#FFFFFF', '#A5B6C0');
  }
  ctx.strokeStyle = '#F5F2EB';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  colPositions.forEach(([cu, cv], idx) => {
    const p = iso(cu, cv, 78);
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.strokeStyle = '#C5A059';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Flanking Mediterranean laurel cypress tufts at front corners
  for (const [lu, lv] of [[-1.5, 1.45], [1.5, 1.45]]) {
    const p = iso(lu, lv, 16);
    drawFoliageBlob(ctx, p.x, p.y, 11, '#2E7D32', '#7CB342', '#FFF59D');
  }
}

// 3. GRANDE PAGODE IMPÉRIALE — 5 ÉTAGES (4×4 — lacquered balconies, glowing shoji & hanging lanterns!)
function drawPagoda(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 1.94, 1.94, 0.26);
  // Multi-tiered granite foundation + welcoming front stone stairs
  isoBox(ctx, -1.86, -1.86, 1.86, 1.86, 0, 10, '#DCE3E8', '#90A4AE', '#607D8B');
  isoBox(ctx, -1.56, -1.56, 1.56, 1.56, 10, 18, '#F2F5F7', '#B8C6CE', '#7D929E');
  isoBox(ctx, -0.5, 1.56, 0.5, 1.9, 0, 14, '#FAF8F3', '#CFD8DC', '#90A4AE');

  // Ornamental bonsai cherry shrubs flanking front entrance
  for (const bu of [-1.45, 1.45]) {
    const p = iso(bu, 1.45, 15);
    drawFoliageBlob(ctx, p.x, p.y, 10, '#C2185B', '#F8BBD0', '#FFFFFF');
  }

  let z = 18;
  for (let i = 0; i < 5; i++) {
    const wallHalf = 1.2 - i * 0.16;
    const eaveHalf = wallHalf + 0.45;
    const storyH = 34 - i * 2.4;

    // Vermilion balustrade deck around every floor
    isoBox(
      ctx,
      -wallHalf - 0.14,
      -wallHalf - 0.14,
      wallHalf + 0.14,
      wallHalf + 0.14,
      z,
      z + 6,
      '#B71C1C',
      '#D32F2F',
      '#7F0000'
    );

    // Lacquered crimson & cream timber story core
    isoBox(
      ctx,
      -wallHalf,
      -wallHalf,
      wallHalf,
      wallHalf,
      z + 5,
      z + storyH,
      '#5D2E2A',
      '#9E2A2B',
      '#6E1919',
      'rgba(30,12,10,0.3)'
    );

    // Warm glowing shoji lattice windows
    const winW = wallHalf * 0.68;
    poly(
      ctx,
      [iso(-winW, wallHalf + 0.02, z + 9), iso(winW, wallHalf + 0.02, z + 9), iso(winW, wallHalf + 0.02, z + storyH - 7), iso(-winW, wallHalf + 0.02, z + storyH - 7)],
      '#FFF1C9',
      '#4E1A16',
      1
    );
    poly(
      ctx,
      [iso(wallHalf + 0.02, -winW, z + 9), iso(wallHalf + 0.02, winW, z + 9), iso(wallHalf + 0.02, winW, z + storyH - 7), iso(wallHalf + 0.02, -winW, z + storyH - 7)],
      '#FFD98E',
      '#3B120F',
      1
    );

    // Sweeping dark tiled overhanging pagoda eaves with upturned corner tips
    const eN = iso(-eaveHalf, -eaveHalf, z + storyH - 4);
    const eE = iso(eaveHalf, -eaveHalf, z + storyH - 2);
    const eS = iso(eaveHalf, eaveHalf, z + storyH - 2);
    const eW = iso(-eaveHalf, eaveHalf, z + storyH - 2);
    const tHalf = wallHalf * 0.78;
    const tN = iso(-tHalf, -tHalf, z + storyH + 13);
    const tE = iso(tHalf, -tHalf, z + storyH + 13);
    const tS = iso(tHalf, tHalf, z + storyH + 13);
    const tW = iso(-tHalf, tHalf, z + storyH + 13);

    poly(ctx, [eN, eW, tW, tN], '#455A64', '#263238', 1);
    poly(ctx, [eN, eE, tE, tN], '#37474F', '#263238', 1);
    poly(ctx, [eW, eS, tS, tW], '#3B4F5A', '#1C262B', 1.1);
    poly(ctx, [eS, eE, tE, tS], '#243138', '#141B1F', 1.1);

    // Golden corner bells & tiny warm hanging red-gold lanterns!
    for (const pt of [eW, eS, eE]) {
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
      if (i < 3) {
        ctx.fillStyle = '#FF7043';
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y + 5.5, 2.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF59D';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y + 5.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    z += storyH + 10;
  }

  // Top pyramid roof & ornate golden sorin sacred spire
  drawSpireRoof(ctx, 0, 0, 0.72, 0.72, z - 4, z + 28, '#3B4F5A', '#22313B', false);
  const apex = iso(0, 0, z + 28);
  ctx.strokeStyle = '#FFE082';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(apex.x, apex.y);
  ctx.lineTo(apex.x, apex.y - 38);
  ctx.stroke();
  for (let r = 8; r <= 28; r += 5) {
    ctx.fillStyle = '#E6C98B';
    ctx.fillRect(apex.x - 4.5, apex.y - r, 9, 2);
  }
  ctx.fillStyle = '#FFF9C4';
  ctx.beginPath();
  ctx.arc(apex.x, apex.y - 39, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

// 4. PHARE CÉLESTE DE LUMIÈRE (4×4 — coastal surf, sweeping light beams & cozy keeper's house!)
function drawLighthouse(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 1.94, 1.94, 0.25);
  // Coastal rocky island base with turquoise sea foam splash
  isoBox(ctx, -1.85, -1.85, 1.85, 1.85, 0, 6, '#29B6F6', '#0288D1', '#01579B');
  isoBox(ctx, -1.68, -1.68, 1.68, 1.68, 6, 16, '#90A4AE', '#607D8B', '#455A64');
  isoBox(ctx, -1.48, -1.48, 1.48, 1.48, 16, 23, '#DCE3E8', '#9BAEB8', '#78909C');

  // Charming keeper's stone cottage with red door, glowing windows & chimney
  isoBox(ctx, -1.32, 0.2, -0.32, 1.24, 23, 56, '#FAF8F3', '#DCE3E8', '#9EB0BA');
  drawArchedPortal(ctx, -0.82, 1.25, 34, 11, 16, '#8E352E', '#D7B670');
  drawFacadeWindows(ctx, 'left', 1.24, [-1.1, -0.52], [44], 7, 9, '#FFE082', '#4E342E');
  drawSpireRoof(ctx, -0.82, 0.72, 0.56, 0.58, 56, 80, '#36506B', '#1F3042', false);
  isoBox(ctx, -1.12, 0.44, -0.94, 0.62, 66, 86, '#ECEFF1', '#B0BEC5', '#78909C');

  // Towering tapered ivory lighthouse shaft with smooth 3D gradient & crimson-gold bands
  const baseC = iso(0.16, -0.16, 23);
  const topC = iso(0.16, -0.16, 198);
  const rBot = 37;
  const rTop = 19;

  const cylGrad = ctx.createLinearGradient(baseC.x - rBot, baseC.y, baseC.x + rBot, baseC.y);
  cylGrad.addColorStop(0, '#B0BEC5');
  cylGrad.addColorStop(0.28, '#FFFFFF');
  cylGrad.addColorStop(0.56, '#F5F2EB');
  cylGrad.addColorStop(0.88, '#9BAEB8');
  cylGrad.addColorStop(1, '#78909C');

  ctx.fillStyle = cylGrad;
  ctx.beginPath();
  ctx.moveTo(baseC.x - rBot, baseC.y);
  ctx.lineTo(topC.x - rTop, topC.y);
  ctx.lineTo(topC.x + rTop, topC.y);
  ctx.lineTo(baseC.x + rBot, baseC.y);
  ctx.ellipse(baseC.x, baseC.y, rBot, rBot * 0.36, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  // Signature royal gold & deep navy architectural bands + spiral slit windows!
  const bands: [number, string][] = [
    [0.24, '#C5A059'],
    [0.52, '#2B425B'],
    [0.78, '#C5A059'],
  ];
  for (const [frac, col] of bands) {
    const sy = baseC.y + (topC.y - baseC.y) * frac;
    const sr = rBot + (rTop - rBot) * frac;
    ctx.strokeStyle = col;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.ellipse(baseC.x, sy, sr, sr * 0.36, 0, 0.08, Math.PI - 0.08);
    ctx.stroke();
  }
  for (const frac of [0.38, 0.66]) {
    const wy = baseC.y + (topC.y - baseC.y) * frac;
    ctx.fillStyle = '#FFE082';
    ctx.beginPath();
    ctx.roundRect(baseC.x - 4, wy - 7, 8, 13, [4, 4, 1, 1]);
    ctx.fill();
    ctx.strokeStyle = '#37474F';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Ornate viewing gallery balcony with iron railing posts
  ctx.fillStyle = '#263238';
  ctx.beginPath();
  ctx.ellipse(topC.x, topC.y + 4, 29, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E6C98B';
  ctx.beginPath();
  ctx.ellipse(topC.x, topC.y, 29, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#37474F';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(topC.x, topC.y - 6, 28, 10, 0, 0, Math.PI);
  ctx.stroke();

  // Sweeping luminous golden light-beams radiating left & right from lantern!
  const bulb = iso(0.16, -0.16, 214);
  for (const dir of [-1, 1]) {
    const bGrad = ctx.createLinearGradient(bulb.x, bulb.y, bulb.x + dir * 105, bulb.y - 16);
    bGrad.addColorStop(0, 'rgba(255, 245, 185, 0.55)');
    bGrad.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(bulb.x, bulb.y - 4);
    ctx.lineTo(bulb.x + dir * 105, bulb.y - 34);
    ctx.lineTo(bulb.x + dir * 105, bulb.y + 16);
    ctx.lineTo(bulb.x, bulb.y + 4);
    ctx.closePath();
    ctx.fill();
  }

  const glow = ctx.createRadialGradient(bulb.x, bulb.y, 4, bulb.x, bulb.y, 70);
  glow.addColorStop(0, 'rgba(255, 248, 200, 0.95)');
  glow.addColorStop(0.4, 'rgba(255, 213, 79, 0.36)');
  glow.addColorStop(1, 'rgba(255, 213, 79, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(bulb.x, bulb.y, 70, 0, Math.PI * 2);
  ctx.fill();

  isoColumn(ctx, 0.16, -0.16, 14, 198, 226, '#FFFDE7', '#FFE082');
  drawGoldenDome(ctx, 0.16, -0.16, 226, 18, 26, false);
}

// 5. MANOIR EXÉCUTIF & JARDINS (5×5 — French chateau with formal courtyard fountain & dormers!)
function drawManor(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 2.44, 2.44, 0.25);
  isoBox(ctx, -2.38, -2.38, 2.38, 2.38, 0, 8, '#DDE4E8', '#9BAEB8', '#6B828F');
  isoBox(ctx, -2.0, 0.3, 2.0, 2.2, 8, 10, '#EFE6D5', '#CFC2AA', '#ACA089');

  // Miniature turquoise courtyard fountain + formal sculpted boxwood parterres!
  const fc = iso(0, 1.5, 10.6);
  ctx.fillStyle = '#ECEFF1';
  ctx.beginPath();
  ctx.ellipse(fc.x, fc.y, 18, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4FC3F7';
  ctx.beginPath();
  ctx.ellipse(fc.x, fc.y, 13.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const [hx, hv] of [[-1.55, 1.55], [1.55, 1.55], [-1.55, 0.95], [1.55, 0.95]]) {
    const p = iso(hx, hv, 14);
    drawFoliageBlob(ctx, p.x, p.y, 11.5, '#2E7D32', '#66BB6A', '#F8BBD0');
  }

  // Symmetrical left & right chateau wings + masonry trim
  isoBox(ctx, -2.05, -1.15, -0.9, 1.15, 8, 68, '#FAF7F0', '#E2DBD0', '#BDB5A6', 'rgba(60,55,48,0.2)');
  isoBox(ctx, 0.9, -1.15, 2.05, 1.15, 8, 68, '#FAF7F0', '#E2DBD0', '#BDB5A6', 'rgba(60,55,48,0.2)');
  isoBox(ctx, -1.15, -1.5, 1.15, 0.72, 8, 90, '#FFFDF7', '#EAE3D5', '#C2B9A8', 'rgba(60,55,48,0.22)');

  // Golden frieze trim & classical entry portico
  isoBox(ctx, -1.2, -1.54, 1.2, 0.76, 86, 92, '#F0D594', '#C5A059', '#94702E');
  isoColumn(ctx, -0.42, 0.88, 3.2, 8, 46, '#FFFFFF', '#B0BEC5');
  isoColumn(ctx, 0.42, 0.88, 3.2, 8, 46, '#FFFFFF', '#B0BEC5');
  isoBox(ctx, -0.54, 0.72, 0.54, 0.96, 46, 52, '#FAF8F3', '#D5DFE5', '#9AAAB3');
  drawArchedPortal(ctx, 0, 0.73, 24, 15, 24, '#4E342E', '#D7B670');

  // Glowing French mullioned windows across wings & central corps
  drawFacadeWindows(ctx, 'left', 1.15, [-1.62, -1.22, 1.22, 1.62], [28, 52], 7.5, 12, '#FFE082', '#5D4037');
  drawFacadeWindows(ctx, 'left', 0.72, [-0.68, 0.68], [30, 62], 8, 13, '#FFE082', '#5D4037');
  drawFacadeWindows(ctx, 'left', 0.72, [0], [66], 9, 14, '#FFE082', '#5D4037');
  drawFacadeWindows(ctx, 'right', 2.05, [-0.55, 0.1, 0.68], [28, 52], 7.5, 12, '#FFE082', '#4E342E');

  // Steep textured French slate mansard roofs + golden finials & twin chimneys
  drawSpireRoof(ctx, -1.47, 0, 0.64, 1.22, 68, 108, '#3B526B', '#203042', true);
  drawSpireRoof(ctx, 1.47, 0, 0.64, 1.22, 68, 108, '#3B526B', '#203042', true);
  drawSpireRoof(ctx, 0, -0.39, 1.24, 1.18, 92, 152, '#486280', '#26384B', true, '#C5A059');

  isoBox(ctx, -0.82, -0.88, -0.56, -0.62, 108, 140, '#FAF8F3', '#CFD8DC', '#90A4AE');
  isoBox(ctx, 0.56, -0.88, 0.82, -0.62, 108, 140, '#FAF8F3', '#CFD8DC', '#90A4AE');
}

// 6. GRAND DÔME BOTANIQUE DE CRISTAL (6×6 — ornate Victorian glass ironwork & blooming interior!)
function drawBotanicalDome(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 2.92, 2.92, 0.25);
  isoBox(ctx, -2.85, -2.85, 2.85, 2.85, 0, 12, '#DDE4E8', '#9BAEB8', '#6B828F');

  // Outer floral rose parterres decorating the 4 corners
  for (const [cu, cv, fc] of [
    [-2.2, 2.2, '#F48FB1'],
    [2.2, 2.2, '#FFE082'],
    [2.2, -2.2, '#CE93D8'],
    [-2.2, -2.2, '#80DEEA'],
  ] as [number, number, string][]) {
    const p = iso(cu, cv, 18);
    drawFoliageBlob(ctx, p.x, p.y, 14, '#2E7D32', '#66BB6A', fc);
  }

  // Four radiating crystal glass transept wings with fine dark iron mullions
  const drawGlassWing = (u0: number, v0: number, u1: number, v1: number, zTop: number) => {
    isoBox(ctx, u0, v0, u1, v1, 12, 24, '#F5F7F8', '#C5D2D9', '#8C9FA9');
    isoBox(
      ctx,
      u0 + 0.06,
      v0 + 0.06,
      u1 - 0.06,
      v1 - 0.06,
      24,
      zTop,
      'rgba(224, 247, 250, 0.62)',
      'rgba(128, 222, 234, 0.48)',
      'rgba(77, 208, 225, 0.38)',
      '#263238'
    );
    // Golden arched cornice edging
    isoBox(ctx, u0, v0, u1, v1, zTop, zTop + 4, '#E6C98B', '#C5A059', '#8A6A2E');
  };
  drawGlassWing(-2.55, -0.88, 2.55, 0.88, 64);
  drawGlassWing(-0.88, -2.55, 0.88, 2.55, 64);

  // Grand arched conservatory doorway
  drawArchedPortal(ctx, 0, 2.56, 38, 20, 30, '#263238', '#E6C98B');

  // Lush exotic tropical flora thriving visibly inside the glass rotunda!
  for (const [pu, pv, col, fl] of [
    [-0.95, -0.4, '#1B5E20', '#FFE082'],
    [0.85, -0.5, '#00796B', '#80DEEA'],
    [0, 0.1, '#2E7D32', '#F8BBD0'],
    [-0.45, 0.72, '#C2185B', '#FCE4EC'],
    [0.62, 0.62, '#388E3C', '#FFF59D'],
  ] as [number, number, string, string][]) {
    const p = iso(pu, pv, 46);
    drawFoliageBlob(ctx, p.x, p.y, 24, col, '#81C784', fl);
  }

  // Monumental central Victorian glass & iron rotunda dome with specular glare
  const domeC = iso(0, 0, 62);
  const radX = 98;
  const height = 118;

  const glassGrad = ctx.createRadialGradient(domeC.x - 28, domeC.y - 52, 12, domeC.x, domeC.y - 24, radX * 1.12);
  glassGrad.addColorStop(0, 'rgba(248, 254, 255, 0.88)');
  glassGrad.addColorStop(0.48, 'rgba(128, 222, 234, 0.58)');
  glassGrad.addColorStop(1, 'rgba(0, 105, 120, 0.52)');

  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(domeC.x - radX, domeC.y);
  ctx.bezierCurveTo(
    domeC.x - radX * 0.94,
    domeC.y - height * 1.15,
    domeC.x + radX * 0.94,
    domeC.y - height * 1.15,
    domeC.x + radX,
    domeC.y
  );
  ctx.ellipse(domeC.x, domeC.y, radX, radX * 0.36, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal & vertical ironwork glass ribs
  ctx.strokeStyle = 'rgba(38, 50, 56, 0.65)';
  ctx.lineWidth = 1.4;
  for (const off of [-68, -40, -14, 14, 40, 68]) {
    ctx.beginPath();
    ctx.moveTo(domeC.x, domeC.y - height * 0.88);
    ctx.quadraticCurveTo(domeC.x + off * 1.22, domeC.y - height * 0.4, domeC.x + off, domeC.y + 28);
    ctx.stroke();
  }
  for (const frac of [0.3, 0.6]) {
    ctx.beginPath();
    const yLat = domeC.y - height * frac * 0.82;
    const rxLat = radX * Math.cos(frac * 1.05);
    ctx.ellipse(domeC.x, yLat, rxLat, rxLat * 0.34, 0, 0.08, Math.PI - 0.08);
    ctx.stroke();
  }

  drawGoldenDome(ctx, 0, 0, 160, 24, 30, false);
}

// 7. GRANDE BIBLIOTHÈQUE D'ALEXANDRIE (8×8 — pediment relief, grand colonnade & glowing scrolls!)
function drawGrandLibrary(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 3.92, 3.92, 0.26);
  isoBox(ctx, -3.85, -3.85, 3.85, 3.85, 0, 12, '#DDE4E8', '#A5B6C0', '#758A96');
  isoBox(ctx, -3.35, -3.35, 3.35, 3.35, 12, 24, '#EFECE6', '#CFC9BC', '#A49D8F');
  isoBox(ctx, -2.85, -2.85, 2.85, 2.85, 24, 34, '#FAF7F0', '#DFD8CA', '#B5AEA0');

  // Grand ceremonial marble steps with flanking golden braziers
  for (let s = 0; s < 5; s++) {
    isoBox(ctx, -1.5, 2.85 + s * 0.2, 1.5, 3.05 + s * 0.2, 0, 32 - s * 6, '#FFFFFF', '#D5DFE5', '#9AAAB3');
  }
  for (const bu of [-1.72, 1.72]) {
    isoColumn(ctx, bu, 3.45, 7, 12, 34, '#FAF8F3', '#90A4AE');
    const fl = iso(bu, 3.45, 42);
    ctx.fillStyle = '#FFE082';
    ctx.beginPath();
    ctx.arc(fl.x, fl.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main marble sanctuary hall with glowing arched archive windows
  isoBox(ctx, -2.45, -2.35, 2.45, 1.65, 34, 118, '#FAF7F0', '#E2DBD0', '#B8B0A0', 'rgba(65,58,48,0.2)');
  drawMasonryCourses(ctx, -2.45, -2.35, 2.45, 1.65, 34, 114, 18);
  drawArchedPortal(ctx, 0, 1.67, 56, 26, 42, '#4E342E', '#E6C98B');
  drawFacadeWindows(ctx, 'left', 1.65, [-1.8, -1.05, 1.05, 1.8], [62, 92], 9, 18, '#FFE082', '#6D4C41');
  drawFacadeWindows(ctx, 'right', 2.45, [-1.5, -0.7, 0.1, 0.9], [62, 92], 9, 18, '#FFE082', '#5D4037');

  // Towering fluted classical colonnade
  for (let u = -2.25; u <= 2.3; u += 0.64) {
    isoColumn(ctx, u, 2.28, 6.2, 34, 116, '#FFFFFF', '#A5B6C0');
  }
  for (let v = -2.0; v <= 1.7; v += 0.74) {
    isoColumn(ctx, 2.52, v, 6.2, 34, 116, '#FFFFFF', '#A5B6C0');
  }

  // Golden entablature cornice & sculpted classical pediment with sunburst medallion
  isoBox(ctx, -2.68, -2.55, 2.7, 2.48, 114, 126, '#F2D896', '#C5A059', '#94702E');
  const pedL = iso(-2.45, 2.48, 126);
  const pedR = iso(2.45, 2.48, 126);
  const pedTop = iso(0, 2.48, 160);
  poly(ctx, [pedL, pedR, pedTop], '#FAF7F0', '#C5A059', 2.4);
  const med = iso(0, 2.48, 138);
  ctx.fillStyle = '#D7B670';
  ctx.beginPath();
  ctx.arc(med.x, med.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF9C4';
  ctx.beginPath();
  ctx.arc(med.x, med.y, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Colossal golden rotunda dome rising proudly above the colonnade!
  isoColumn(ctx, 0, -0.2, 76, 126, 152, '#FAF8F3', '#9EB0BA');
  drawGoldenDome(ctx, 0, -0.2, 152, 78, 88, false);
}

// 8. CHÂTEAU ROYAL AUX 4 TOURS (8×8 — turquoise moat, crenellations, banners & glowing keep!)
function drawRoyalCastle(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 3.94, 3.94, 0.28);

  // Shimmering turquoise moat rimmed with dressed stone!
  isoBox(ctx, -3.9, -3.9, 3.9, 3.9, 0, 10, '#29B6F6', '#546E7A', '#37474F');
  isoBox(ctx, -3.55, -3.55, 3.55, 3.55, 10, 24, '#DDE4E8', '#9BAEB8', '#6B828F');

  // Four high crenellated stone curtain walls with masonry courses
  isoBox(ctx, -3.25, -3.25, 3.25, -2.55, 24, 88, '#F2F5F7', '#BDCAD2', '#8398A4');
  isoBox(ctx, -3.25, -3.25, -2.55, 3.25, 24, 88, '#F2F5F7', '#BDCAD2', '#8398A4');
  isoBox(ctx, -3.25, 2.55, 3.25, 3.25, 24, 84, '#F2F5F7', '#D5DFE5', '#95A9B5');
  isoBox(ctx, 2.55, -3.25, 3.25, 3.25, 24, 84, '#F2F5F7', '#BDCAD2', '#8398A4');
  drawMasonryCourses(ctx, -3.25, 2.55, 3.25, 3.25, 24, 84, 15);
  drawMasonryCourses(ctx, 2.55, -3.25, 3.25, 3.25, 24, 84, 15);
  drawCrenellations(ctx, -3.15, -3.15, 3.15, 3.25, 84, 7, 0.56);

  // Wooden drawbridge spanning moat + fortified gatehouse with iron portcullis
  isoBox(ctx, -0.68, 3.25, 0.68, 3.94, 8, 15, '#B68A62', '#8D6E63', '#5D4037');
  isoBox(ctx, -1.0, 2.4, 1.0, 3.45, 24, 112, '#FAF8F3', '#D5DFE5', '#95A9B5', 'rgba(40,50,60,0.25)');
  drawCrenellations(ctx, -0.96, 2.45, 0.96, 3.45, 112, 6, 0.48);
  drawArchedPortal(ctx, 0, 3.47, 45, 30, 38, '#2B1B17', '#D7B670');

  // Towering central royal Keep with golden frieze, glowing lancet windows & heraldic banner!
  isoBox(ctx, -1.7, -1.7, 1.7, 1.7, 24, 182, '#FFFDF7', '#E0E7EC', '#9EB0BA', 'rgba(40,50,60,0.24)');
  drawMasonryCourses(ctx, -1.7, -1.7, 1.7, 1.7, 68, 174, 18);
  drawFacadeWindows(ctx, 'left', 1.7, [-0.82, 0, 0.82], [112, 148], 9, 18, '#FFE082', '#37474F');
  drawFacadeWindows(ctx, 'right', 1.7, [-0.82, 0, 0.82], [112, 148], 9, 18, '#FFE082', '#263238');
  isoBox(ctx, -1.85, -1.85, 1.85, 1.85, 176, 186, '#F0D594', '#C5A059', '#94702E');
  drawSpireRoof(ctx, 0, 0, 1.78, 1.78, 186, 272, '#335073', '#19293D', true, '#C5A059');

  // Four soaring cylindrical corner watchtowers with pointed slate roofs & royal banners
  const towers: [number, number][] = [
    [-3.18, -3.18],
    [3.18, -3.18],
    [-3.18, 3.18],
    [3.18, 3.18],
  ];
  for (const [tu, tv] of towers) {
    isoColumn(ctx, tu, tv, 23, 24, 148, '#FAF8F3', '#8FA2AE');
    // Tower golden machicolation ring
    const ring = iso(tu, tv, 145);
    ctx.fillStyle = '#C5A059';
    ctx.beginPath();
    ctx.ellipse(ring.x, ring.y, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    const cTop = iso(tu, tv, 148);
    const tip = iso(tu, tv, 212);
    const rGrad = ctx.createLinearGradient(cTop.x - 26, tip.y, cTop.x + 26, cTop.y);
    rGrad.addColorStop(0, '#46688F');
    rGrad.addColorStop(0.55, '#2A4361');
    rGrad.addColorStop(1, '#162538');
    ctx.fillStyle = rGrad;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(cTop.x + 27, cTop.y + 3);
    ctx.ellipse(cTop.x, cTop.y + 3, 27, 10, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    drawBannerFlag(ctx, tip.x, tip.y, '#1E88E5', '#FFE082', 15);
  }
}

// 9. JARDINS SUSPENDUS EN TERRASSES (8×8 — flowering bougainvillea vines, arches & waterfalls!)
function drawHangingGardens(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 3.92, 3.92, 0.26);

  const levels = [
    { half: 3.78, z0: 0, z1: 42 },
    { half: 2.88, z0: 42, z1: 88 },
    { half: 2.0, z0: 88, z1: 134 },
    { half: 1.18, z0: 134, z1: 176 },
  ];
  const blooms = ['#F48FB1', '#FFE082', '#CE93D8', '#FFAB91'];

  levels.forEach((lv, idx) => {
    isoBox(
      ctx,
      -lv.half,
      -lv.half,
      lv.half,
      lv.half,
      lv.z0,
      lv.z1,
      '#84BE46',
      '#E8D9BE',
      '#C6B392',
      'rgba(100,82,58,0.22)'
    );
    // Golden terrace cornice coping
    isoBox(
      ctx,
      -lv.half - 0.04,
      -lv.half - 0.04,
      lv.half + 0.04,
      lv.half + 0.04,
      lv.z1 - 4,
      lv.z1,
      '#8CC64E',
      '#DFC388',
      '#B59556'
    );

    // Illuminated Babylonian arched colonnade alcoves on both front walls
    const step = 0.82;
    for (let p = -lv.half + 0.55; p <= lv.half - 0.55; p += step) {
      if (Math.abs(p) < 0.35) continue; // Keep space for waterfall
      const aL = iso(p, lv.half + 0.02, (lv.z0 + lv.z1) * 0.48);
      ctx.fillStyle = '#5D4834';
      ctx.beginPath();
      ctx.roundRect(aL.x - 5.5, aL.y - 11, 11, 20, [5.5, 5.5, 0, 0]);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 224, 130, 0.55)';
      ctx.beginPath();
      ctx.arc(aL.x, aL.y - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();

      const aR = iso(lv.half + 0.02, p, (lv.z0 + lv.z1) * 0.48);
      ctx.fillStyle = '#4A3828';
      ctx.beginPath();
      ctx.roundRect(aR.x - 5.5, aR.y - 11, 11, 20, [5.5, 5.5, 0, 0]);
      ctx.fill();
    }

    // Lush overflowing flowering vines draping off every terrace lip!
    for (let p = -lv.half + 0.35; p <= lv.half - 0.35; p += 0.62) {
      const fl = blooms[(idx + Math.round(Math.abs(p * 3))) % blooms.length];
      const bL = iso(p, lv.half, lv.z1);
      drawFoliageBlob(ctx, bL.x, bL.y + 4, 11.5, '#2E7D32', '#7CB342', fl);
      const bR = iso(lv.half, p, lv.z1);
      drawFoliageBlob(ctx, bR.x, bR.y + 4, 11.5, '#1B5E20', '#558B2F', fl);
    }

    // Sparkling waterfalls tumbling down BOTH front faces with foam clouds!
    const drawCascade = (face: 'left' | 'right') => {
      const pts =
        face === 'left'
          ? [iso(-0.26, lv.half + 0.03, lv.z1), iso(0.26, lv.half + 0.03, lv.z1), iso(0.32, lv.half + 0.18, lv.z0), iso(-0.32, lv.half + 0.18, lv.z0)]
          : [iso(lv.half + 0.03, -0.26, lv.z1), iso(lv.half + 0.03, 0.26, lv.z1), iso(lv.half + 0.18, 0.32, lv.z0), iso(lv.half + 0.18, -0.32, lv.z0)];
      poly(ctx, pts, 'rgba(79, 195, 247, 0.88)');
      const sp = face === 'left' ? iso(0, lv.half + 0.18, lv.z0) : iso(lv.half + 0.18, 0, lv.z0);
      ctx.fillStyle = 'rgba(225, 245, 254, 0.9)';
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCascade('left');
    drawCascade('right');
  });

  // Crowning golden temple pavilion atop summit terrace!
  for (const [cu, cv] of [[-0.68, -0.68], [0.68, -0.68], [-0.68, 0.68], [0.68, 0.68]]) {
    isoColumn(ctx, cu, cv, 4.4, 176, 208, '#FFF8E1', '#C5A059');
  }
  drawGoldenDome(ctx, 0, 0, 208, 38, 40, false);
}

// 10. CATHÉDRALE ASTRALE GOTHIQUE (10×10 — stained-glass traceried rose, pinnacles & lancets!)
function drawCathedral(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 4.92, 4.92, 0.28);
  isoBox(ctx, -4.85, -4.85, 4.85, 4.85, 0, 14, '#DDE4E8', '#9BAEB8', '#6B828F');

  // Cruciform nave & grand transept with masonry & glowing tall lancet stained-glass windows!
  isoBox(ctx, -1.85, -4.25, 1.85, 4.25, 14, 136, '#F5F7F8', '#D5DFE5', '#9EB0BA', 'rgba(40,50,60,0.22)');
  isoBox(ctx, -4.15, -1.55, 4.15, 1.55, 14, 126, '#F5F7F8', '#D5DFE5', '#9EB0BA', 'rgba(40,50,60,0.22)');
  drawMasonryCourses(ctx, -1.85, -4.25, 1.85, 4.25, 14, 132, 18);
  drawFacadeWindows(ctx, 'right', 1.85, [-3.3, -2.6, 2.4, 3.1], [54, 96], 8, 22, '#FFE082', '#37474F');
  drawFacadeWindows(ctx, 'left', 1.55, [-3.3, -2.5, 2.5, 3.3], [54, 92], 8, 22, '#4DD0E1', '#37474F');

  // Steep textured slate nave & transept roofs
  drawSpireRoof(ctx, 0, 0, 1.92, 4.3, 136, 192, '#3B526B', '#1F2F42', false);
  drawSpireRoof(ctx, 0, 0, 4.22, 1.62, 126, 180, '#3B526B', '#1F2F42', false);

  // Flying buttress piers crowned with miniature gothic pinnacles!
  for (const v of [-3.0, -2.2, 2.2, 3.0]) {
    isoBox(ctx, 1.85, v - 0.16, 2.6, v + 0.16, 14, 98, '#FAF8F3', '#BDCAD2', '#8195A1');
    drawSpireRoof(ctx, 2.42, v, 0.16, 0.16, 98, 118, '#FAF8F3', '#90A4AE', false);
    isoBox(ctx, -2.6, v - 0.16, -1.85, v + 0.16, 14, 98, '#FAF8F3', '#BDCAD2', '#8195A1');
    drawSpireRoof(ctx, -2.42, v, 0.16, 0.16, 98, 118, '#FAF8F3', '#90A4AE', false);
  }

  // Soaring Twin Front Gothic Bell Towers with belfry lancets & golden cornices
  for (const tu of [-1.48, 1.48]) {
    isoBox(ctx, tu - 0.74, 2.85, tu + 0.74, 4.32, 14, 198, '#FAF8F3', '#DFE6EB', '#9EB0BA', 'rgba(40,50,60,0.25)');
    drawFacadeWindows(ctx, 'left', 4.32, [tu - 0.25, tu + 0.25], [148, 178], 6.5, 18, '#FFE082', '#37474F');
    isoBox(ctx, tu - 0.82, 2.78, tu + 0.82, 4.4, 194, 202, '#F0D594', '#C5A059', '#94702E');
    drawSpireRoof(ctx, tu, 3.58, 0.8, 0.8, 202, 294, '#36506E', '#1B2B3E', true);
  }

  // Radiant Stained-Glass Traceried Rose Window between twin towers!
  const rose = iso(0, 4.3, 112);
  const rGlow = ctx.createRadialGradient(rose.x, rose.y, 4, rose.x, rose.y, 34);
  rGlow.addColorStop(0, 'rgba(255, 224, 130, 0.55)');
  rGlow.addColorStop(1, 'rgba(77, 208, 225, 0)');
  ctx.fillStyle = rGlow;
  ctx.beginPath();
  ctx.arc(rose.x, rose.y, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#C5A059';
  ctx.beginPath();
  ctx.arc(rose.x, rose.y, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3949AB';
  ctx.beginPath();
  ctx.arc(rose.x, rose.y, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFE082';
  ctx.beginPath();
  ctx.arc(rose.x, rose.y, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4DD0E1';
  ctx.beginPath();
  ctx.arc(rose.x, rose.y, 6.8, 0, Math.PI * 2);
  ctx.fill();

  // Radial gothic stone tracery spokes inside the rose window
  ctx.strokeStyle = '#37474F';
  ctx.lineWidth = 1.2;
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(rose.x, rose.y);
    ctx.lineTo(rose.x + Math.cos(a) * 20, rose.y + Math.sin(a) * 20);
    ctx.stroke();
  }

  // Carved Triple Gothic Portals!
  drawArchedPortal(ctx, 0, 4.32, 40, 26, 40, '#3E2723', '#D7B670');
  drawArchedPortal(ctx, -1.48, 4.34, 34, 14, 28, '#3E2723', '#CFD8DC');
  drawArchedPortal(ctx, 1.48, 4.34, 34, 14, 28, '#3E2723', '#CFD8DC');

  // Sky-piercing Golden Central Crossing Spire reaching z = 340px!
  isoBox(ctx, -0.92, -0.92, 0.92, 0.92, 174, 226, '#FAF8F3', '#D5DFE5', '#95A9B5');
  drawSpireRoof(ctx, 0, 0, 0.98, 0.98, 226, 338, '#E6C98B', '#9E7B39', true);
}

// 11. PALAIS IMPÉRIAL & COUR D'HONNEUR (12×12 — Versailles-grade colonnades, gilded gate & mirror pool!)
function drawImperialPalace(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 5.94, 5.94, 0.28);

  isoBox(ctx, -5.88, -5.88, 5.88, 5.88, 0, 14, '#F0F3F5', '#CFD8DC', '#90A4AE');
  isoBox(ctx, -5.45, -5.45, 5.45, 5.45, 14, 20, '#FAF7F0', '#E0D9CC', '#B8B0A0');

  // Grand Turquoise Mirror Reflecting Pool with sculpted golden fountain jets!
  isoBox(ctx, -1.95, 1.35, 1.95, 5.05, 20, 25, '#29B6F6', '#CFD8DC', '#90A4AE', '#C5A059');
  poly(
    ctx,
    [iso(-1.6, 1.65, 25.4), iso(1.6, 1.65, 25.4), iso(1.6, 4.75, 25.4), iso(-1.6, 4.75, 25.4)],
    '#81D4FA'
  );
  // Subtle fountain centerpiece in pool
  isoColumn(ctx, 0, 3.2, 8, 25, 38, '#FFF8E1', '#C5A059');

  // Formal Versailles garden hedges & flowering beds flanking the pool
  for (const gu of [-3.65, 3.65]) {
    isoBox(ctx, gu - 1.1, 1.6, gu + 1.1, 4.9, 20, 22, '#7CB342', '#558B2F', '#33691E');
    for (let gv = 2.0; gv <= 4.6; gv += 0.85) {
      const p = iso(gu, gv, 27);
      drawFoliageBlob(ctx, p.x, p.y, 13, '#2E7D32', '#81C784', gv % 1.7 > 0.5 ? '#F8BBD0' : '#FFE082');
    }
  }

  // Ornate gilded Royal Entrance Gate at front of Cour d'Honneur
  for (const gu of [-2.2, -1.0, 1.0, 2.2]) {
    isoColumn(ctx, gu, 5.4, 4.5, 20, 48, '#FFF8E1', '#C5A059');
  }

  // Symmetrical Left & Right Royal Colonnaded Wings with full glowing window rows!
  isoBox(ctx, -5.05, -3.45, -2.5, 4.25, 20, 104, '#FAF7F0', '#E6DFD2', '#BEB6A6', 'rgba(70,60,48,0.2)');
  isoBox(ctx, 2.5, -3.45, 5.05, 4.25, 20, 104, '#FAF7F0', '#E6DFD2', '#BEB6A6', 'rgba(70,60,48,0.2)');
  drawFacadeWindows(ctx, 'left', 4.25, [-4.3, -3.75, -3.2, 3.2, 3.75, 4.3], [48, 80], 7.5, 14, '#FFE082', '#5D4037');
  drawFacadeWindows(ctx, 'right', 5.05, [-2.4, -1.3, -0.2, 0.9, 2.0, 3.1], [48, 80], 7.5, 14, '#FFE082', '#4E342E');
  isoBox(ctx, -5.12, -3.52, -2.42, 4.32, 100, 106, '#F0D594', '#C5A059', '#94702E');
  isoBox(ctx, 2.42, -3.52, 5.12, 4.32, 100, 106, '#F0D594', '#C5A059', '#94702E');
  drawSpireRoof(ctx, -3.77, 0.4, 1.34, 3.9, 106, 152, '#3B526B', '#1F2F42', true);
  drawSpireRoof(ctx, 3.77, 0.4, 1.34, 3.9, 106, 152, '#3B526B', '#1F2F42', true);

  // Grand Central Imperial Palace Block rising majestically behind the court
  isoBox(ctx, -3.45, -4.85, 3.45, 0.65, 20, 146, '#FFFDF7', '#ECE5D7', '#C4BCB0', 'rgba(70,60,48,0.22)');
  drawArchedPortal(ctx, 0, 0.68, 44, 24, 36, '#4E342E', '#FFE082');
  drawFacadeWindows(ctx, 'left', 0.65, [-2.5, -1.7, -0.9, 0.9, 1.7, 2.5], [58, 102], 9, 18, '#FFE082', '#5D4037');
  isoBox(ctx, -3.6, -5.0, 3.6, 0.8, 142, 154, '#F0D594', '#C5A059', '#94702E');

  for (let u = -2.85; u <= 2.9; u += 0.72) {
    isoColumn(ctx, u, 0.9, 5.6, 20, 142, '#FFFFFF', '#A5B6C0');
  }

  // Colossal Ribbed Central Golden Throne Dome + Flanking Cupolas
  isoColumn(ctx, 0, -2.1, 88, 154, 190, '#FAF7F0', '#A5B6C0');
  drawGoldenDome(ctx, 0, -2.1, 190, 94, 110, false);
  drawGoldenDome(ctx, -3.75, -2.2, 148, 35, 44, false);
  drawGoldenDome(ctx, 3.75, -2.2, 148, 35, 44, false);
}

// 12. CITADELLE MY REALITY — MERVEILLE ULTIME (15×15 — colossal luminous golden-crystal acropolis!)
function drawMyRealityCitadel(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 7.45, 7.45, 0.3);

  // 1. Vast outer marble quay & encircling turquoise luminous canal
  isoBox(ctx, -7.4, -7.4, 7.4, 7.4, 0, 14, '#DCE3E8', '#95A9B5', '#607D8B');
  poly(
    ctx,
    [iso(-6.85, -6.85, 14.5), iso(6.85, -6.85, 14.5), iso(6.85, 6.85, 14.5), iso(-6.85, 6.85, 14.5)],
    '#0288D1'
  );
  poly(
    ctx,
    [iso(-6.45, -6.45, 14.8), iso(6.45, -6.45, 14.8), iso(6.45, 6.45, 14.8), iso(-6.45, 6.45, 14.8)],
    '#4DD0E1'
  );

  // 2. Four golden ceremonial bridges with glowing lantern posts
  isoBox(ctx, -1.15, 5.2, 1.15, 7.42, 14, 24, '#FAF7F0', '#E6C98B', '#C5A059');
  isoBox(ctx, 5.2, -1.15, 7.42, 1.15, 14, 24, '#FAF7F0', '#E6C98B', '#C5A059');
  isoBox(ctx, -1.15, -7.42, 1.15, -5.2, 14, 24, '#FAF7F0', '#E6C98B', '#C5A059');
  isoBox(ctx, -7.42, -1.15, -5.2, 1.15, 14, 24, '#FAF7F0', '#E6C98B', '#C5A059');

  // 3. Elevated multi-tiered marble acropolis with gilded trim & grand steps
  isoBox(ctx, -5.45, -5.45, 5.45, 5.45, 14, 44, '#FAF7F0', '#DFE6EB', '#9EB0BA', 'rgba(40,55,70,0.2)');
  isoBox(ctx, -5.52, -5.52, 5.52, 5.52, 41, 45, '#F0D594', '#C5A059', '#94702E');
  isoBox(ctx, -4.15, -4.15, 4.15, 4.15, 45, 78, '#FFFDF7', '#E8E1D4', '#B8B0A0', 'rgba(40,55,70,0.22)');
  isoBox(ctx, -4.22, -4.22, 4.22, 4.22, 75, 79, '#F0D594', '#C5A059', '#94702E');

  // Flowering citadel garden groves across terrace quadrants
  for (const [gu, gv] of [[-4.6, 2.8], [4.6, 2.8], [-4.6, -2.8], [4.6, -2.8], [-2.8, 4.6], [2.8, 4.6]]) {
    const p = iso(gu, gv, 50);
    drawFoliageBlob(ctx, p.x, p.y, 19, '#2E7D32', '#81C784', '#FFE082');
  }

  // 4. Four soaring corner celestial towers with illuminated window columns & crystal domes
  const cornerTowers: [number, number][] = [
    [-4.68, -4.68],
    [4.68, -4.68],
    [-4.68, 4.68],
    [4.68, 4.68],
  ];
  for (const [tu, tv] of cornerTowers) {
    isoBox(ctx, tu - 0.74, tv - 0.74, tu + 0.74, tv + 0.74, 45, 156, '#FFFDF7', '#D5DFE5', '#95A9B5');
    drawFacadeWindows(ctx, 'left', tv + 0.74, [tu], [84, 118], 8, 16, '#4DD0E1', '#37474F');
    drawFacadeWindows(ctx, 'right', tu + 0.74, [tv], [84, 118], 8, 16, '#4DD0E1', '#263238');
    isoBox(ctx, tu - 0.85, tv - 0.85, tu + 0.85, tv + 0.85, 152, 160, '#F0D594', '#C5A059', '#94702E');
    drawGoldenDome(ctx, tu, tv, 160, 29, 40, true);
  }

  // 5. Colossal Central Executive Sanctuary with illuminated cathedral lancets & double crown dome!
  isoBox(ctx, -2.65, -2.65, 2.65, 2.65, 79, 178, '#FFFDF7', '#EAE3D5', '#B8B0A0', 'rgba(50,60,70,0.22)');
  drawArchedPortal(ctx, 0, 2.68, 96, 26, 36, '#3E2723', '#FFE082');
  drawFacadeWindows(ctx, 'left', 2.65, [-1.5, -0.55, 0.55, 1.5], [136], 10, 32, '#FFE082', '#5D4037');
  drawFacadeWindows(ctx, 'right', 2.65, [-1.5, -0.55, 0.55, 1.5], [136], 10, 32, '#FFE082', '#4E342E');
  isoBox(ctx, -2.8, -2.8, 2.8, 2.8, 174, 186, '#F0D594', '#C5A059', '#94702E');

  isoColumn(ctx, 0, 0, 66, 186, 236, '#FFFDF7', '#A5B6C0');
  const crownCenter = iso(0, 0, 294);
  const aura = ctx.createRadialGradient(crownCenter.x, crownCenter.y, 14, crownCenter.x, crownCenter.y, 140);
  aura.addColorStop(0, 'rgba(77, 208, 225, 0.48)');
  aura.addColorStop(0.5, 'rgba(255, 224, 130, 0.24)');
  aura.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(crownCenter.x, crownCenter.y, 140, 0, Math.PI * 2);
  ctx.fill();

  drawGoldenDome(ctx, 0, 0, 236, 74, 82, false);
  drawGoldenDome(ctx, 0, 0, 318, 30, 48, true);
}

export function isMegaStructure(id: StructureId): boolean {
  return (
    id === 'clock_tower' ||
    id === 'amphitheater' ||
    id === 'pagoda' ||
    id === 'lighthouse' ||
    id === 'manor' ||
    id === 'botanical_dome' ||
    id === 'grand_library' ||
    id === 'royal_castle' ||
    id === 'hanging_gardens' ||
    id === 'cathedral' ||
    id === 'imperial_palace' ||
    id === 'my_reality_citadel'
  );
}

export function drawMegaStructureVector(
  ctx: CanvasRenderingContext2D,
  structureId: StructureId
): void {
  switch (structureId) {
    case 'clock_tower':
      drawClockTower(ctx);
      break;
    case 'amphitheater':
      drawAmphitheater(ctx);
      break;
    case 'pagoda':
      drawPagoda(ctx);
      break;
    case 'lighthouse':
      drawLighthouse(ctx);
      break;
    case 'manor':
      drawManor(ctx);
      break;
    case 'botanical_dome':
      drawBotanicalDome(ctx);
      break;
    case 'grand_library':
      drawGrandLibrary(ctx);
      break;
    case 'royal_castle':
      drawRoyalCastle(ctx);
      break;
    case 'hanging_gardens':
      drawHangingGardens(ctx);
      break;
    case 'cathedral':
      drawCathedral(ctx);
      break;
    case 'imperial_palace':
      drawImperialPalace(ctx);
      break;
    case 'my_reality_citadel':
      drawMyRealityCitadel(ctx);
      break;
    default:
      break;
  }
}
