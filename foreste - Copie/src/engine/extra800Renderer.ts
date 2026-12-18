import { EXTRA_800_BLUEPRINTS, type Extra800Blueprint } from '../data/extraCatalog800';
import type { StructureId } from '../types/forest';
import {
  drawArchedPortal,
  drawBannerFlag,
  drawCrenellations,
  drawFacadeWindows,
  drawFoliageBlob,
  drawGoldenDome,
  drawSpireRoof,
  iso,
  isoBox,
  isoColumn,
  isoShadow,
  poly,
} from './megaStructuresRenderer';

/**
 * Draws a crisp isometric gabled (pitched) roof aligned along the U axis.
 */
function drawGableRoof(
  ctx: CanvasRenderingContext2D,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  zBase: number,
  zRidge: number,
  leftCol: string,
  rightCol: string,
  gableCol: string
): void {
  const vm = (v0 + v1) * 0.5;
  const rW = iso(u0, vm, zRidge);
  const rE = iso(u1, vm, zRidge);
  const bNW = iso(u0, v0, zBase);
  const bNE = iso(u1, v0, zBase);
  const bSE = iso(u1, v1, zBase);
  const bSW = iso(u0, v1, zBase);

  // Back slope
  poly(ctx, [bNW, bNE, rE, rW], rightCol, 'rgba(18,28,38,0.22)');
  // Front-left sunlit slope
  poly(ctx, [bSW, bSE, rE, rW], leftCol, 'rgba(18,28,38,0.32)', 0.9);
  // Front-right triangular gable end
  poly(ctx, [bSE, bNE, rE], gableCol, 'rgba(18,28,38,0.28)', 0.85);

  // Crisp ridge highlight
  ctx.strokeStyle = 'rgba(255, 250, 235, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(rW.x, rW.y);
  ctx.lineTo(rE.x, rE.y);
  ctx.stroke();
}

/**
 * Draws a shimmering flat water surface polygon inside isometric bounds.
 */
function drawWaterSurface(
  ctx: CanvasRenderingContext2D,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  z: number,
  topCol: string,
  deepCol: string,
  shimmerCol: string,
  seed: number
): void {
  const pNW = iso(u0, v0, z);
  const pNE = iso(u1, v0, z);
  const pSE = iso(u1, v1, z);
  const pSW = iso(u0, v1, z);

  const grad = ctx.createLinearGradient(pNW.x, pNW.y, pSE.x, pSE.y);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, deepCol);
  poly(ctx, [pNW, pNE, pSE, pSW], grad);

  // Subtle horizontal specular water ripples
  ctx.strokeStyle = shimmerCol;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  const spanU = u1 - u0;
  const spanV = v1 - v0;
  const count = Math.min(8, Math.max(2, Math.round((spanU + spanV) * 1.4)));
  for (let i = 0; i < count; i++) {
    const f1 = ((seed * 17 + i * 37) % 72) / 100 + 0.14;
    const f2 = ((seed * 29 + i * 53) % 72) / 100 + 0.14;
    const c = iso(u0 + spanU * f1, v0 + spanV * f2, z + 0.4);
    const len = 5 + ((seed + i * 7) % 6);
    ctx.beginPath();
    ctx.moveTo(c.x - len, c.y);
    ctx.lineTo(c.x + len, c.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/**
 * Draws a stylized mini deciduous/cypress tree inside a courtyard or plaza.
 */
function drawMiniTree(
  ctx: CanvasRenderingContext2D,
  u: number,
  v: number,
  z: number,
  size: number,
  foliageDark = '#2E7D32',
  foliageLight = '#66BB6A',
  blossom?: string
): void {
  const base = iso(u, v, z);
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = Math.max(2, size * 0.22);
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(base.x, base.y - size * 1.15);
  ctx.stroke();
  drawFoliageBlob(ctx, base.x, base.y - size * 1.45, size, foliageDark, foliageLight, blossom);
}

/* ============================================================================
 * 1. SPÉCIAUX 20×20 (100 COLOSSES · 10 ARCHETYPES × 10 STYLES)
 * ============================================================================ */
function drawSpecial800(ctx: CanvasRenderingContext2D, bp: Extra800Blueprint): void {
  isoShadow(ctx, 9.8, 9.8, 0.22);

  // Monumental 20×20 base terrace plaza
  isoBox(ctx, -9.6, -9.6, 9.6, 9.6, 0, 14, bp.wallTop, bp.wallLeft, bp.wallRight, 'rgba(30,45,60,0.22)');
  isoBox(ctx, -8.8, -8.8, 8.8, 8.8, 14, 24, bp.wallTop, bp.wallLeft, bp.wallRight, 'rgba(30,45,60,0.18)');

  // Outer perimeter garden trees for scale
  for (const [tu, tv] of [
    [-8.6, 8.6],
    [8.6, -8.6],
    [8.6, 8.6],
    [-8.6, -8.6],
    [0, 8.8],
    [8.8, 0],
  ]) {
    drawMiniTree(ctx, tu, tv, 24, 14, '#2E7D32', '#66BB6A', bp.accent);
  }

  switch (bp.archetype) {
    case 0: {
      // Citadelle Suprême — 4 corner beacon towers + stepped central keep + soaring spire
      drawWaterSurface(ctx, -7.8, -7.8, 7.8, 7.8, 24.5, bp.secondary, '#0277BD', '#E0F7FA', bp.seed);
      isoBox(ctx, -6.2, -6.2, 6.2, 6.2, 24, 52, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawCrenellations(ctx, -6.2, -6.2, 6.2, 6.2, 52, 9, 1.0);
      for (const [cu, cv] of [
        [-6.6, -6.6],
        [6.6, -6.6],
        [-6.6, 6.6],
        [6.6, 6.6],
      ]) {
        isoBox(ctx, cu - 1.3, cv - 1.3, cu + 1.3, cv + 1.3, 24, 155, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, cu, cv, 1.5, 1.5, 155, 225, bp.roofLeft, bp.roofRight, true, bp.accent);
      }
      isoBox(ctx, -3.4, -3.4, 3.4, 3.4, 52, 165, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 3.4, [-2, 0, 2], [90, 130], 9, 16, bp.accent);
      drawFacadeWindows(ctx, 'right', 3.4, [-2, 0, 2], [90, 130], 9, 16, bp.accent);
      drawArchedPortal(ctx, 0, 3.45, 70, 24, 34, '#3E2723', bp.accent);
      isoBox(ctx, -2.0, -2.0, 2.0, 2.0, 165, 248, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, 0, 2.3, 2.3, 248, 365, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 1: {
      // Palais Impérial — U-shaped grand wings + mirror pool + colossal dome
      drawWaterSurface(ctx, -4.4, 2.6, 4.4, 7.6, 24.5, bp.secondary, '#0288D1', '#FFFFFF', bp.seed);
      isoBox(ctx, -7.8, -6.8, 7.8, -1.5, 24, 118, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -7.8, -1.5, -4.8, 6.8, 24, 96, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, 4.8, -1.5, 7.8, 6.8, 24, 96, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 6.8, [-6.8, -5.8, 5.8, 6.8], [52, 78], 8, 14, bp.accent);
      drawFacadeWindows(ctx, 'right', 7.8, [-5, -2.5, 0, 2.5, 5], [52, 78], 8, 14, bp.accent);
      drawSpireRoof(ctx, -6.3, 6.0, 1.5, 1.1, 96, 148, bp.roofLeft, bp.roofRight, true);
      drawSpireRoof(ctx, 6.3, 6.0, 1.5, 1.1, 96, 148, bp.roofLeft, bp.roofRight, true);
      isoBox(ctx, -3.4, -6.2, 3.4, 0.2, 118, 175, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawArchedPortal(ctx, 0, 0.25, 48, 26, 38, '#4E342E', bp.accent);
      drawGoldenDome(ctx, 0, -3.0, 175, 92, 132, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      break;
    }
    case 2: {
      // Cité des Canaux — concentric aquatic rings + 4 radial bridges + island pavilions + central crystal spire
      drawWaterSurface(ctx, -8.6, -8.6, 8.6, 8.6, 24.5, bp.secondary, '#01579B', '#E0F7FA', bp.seed);
      // Outer island ring
      isoBox(ctx, -6.8, -6.8, 6.8, 6.8, 24, 34, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawWaterSurface(ctx, -5.2, -5.2, 5.2, 5.2, 34.4, bp.secondary, '#0277BD', '#FFFFFF', bp.seed + 3);
      // 4 radial golden bridges
      isoBox(ctx, -0.9, -8.5, 0.9, 8.5, 24, 38, bp.accent, bp.roofLeft, bp.roofRight);
      isoBox(ctx, -8.5, -0.9, 8.5, 0.9, 24, 38, bp.accent, bp.roofLeft, bp.roofRight);
      // 4 island pavilions
      for (const [pu, pv] of [
        [-5.8, -5.8],
        [5.8, -5.8],
        [-5.8, 5.8],
        [5.8, 5.8],
      ]) {
        isoBox(ctx, pu - 1.1, pv - 1.1, pu + 1.1, pv + 1.1, 34, 88, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, pu, pv, 1.3, 1.3, 88, 138, bp.roofLeft, bp.roofRight, true);
      }
      // Central island sanctuary
      isoBox(ctx, -2.8, -2.8, 2.8, 2.8, 34, 96, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawGoldenDome(ctx, 0, 0, 96, 68, 92, false, [bp.wallTop, bp.accent, bp.roofRight]);
      drawSpireRoof(ctx, 0, 0, 1.2, 1.2, 180, 315, bp.accent, bp.roofRight, true);
      break;
    }
    case 3: {
      // Grand Sanctuaire — 4 corner multi-tier pagodas + serene central 3-tier sanctuary
      drawWaterSurface(ctx, -7.8, 3.6, 7.8, 7.8, 24.5, bp.secondary, '#00695C', '#E0F7FA', bp.seed);
      isoBox(ctx, -1.2, 3.2, 1.2, 8.2, 24, 32, bp.roofLeft, bp.roofRight, '#3E2723');
      for (const [pu, pv] of [
        [-6.6, -6.6],
        [6.6, -6.6],
        [-6.6, 6.6],
        [6.6, 6.6],
      ]) {
        isoBox(ctx, pu - 1.4, pv - 1.4, pu + 1.4, pv + 1.4, 24, 72, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, pu, pv, 1.85, 1.85, 72, 102, bp.roofLeft, bp.roofRight, false);
        isoBox(ctx, pu - 1.0, pv - 1.0, pu + 1.0, pv + 1.0, 98, 138, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, pu, pv, 1.4, 1.4, 138, 185, bp.roofLeft, bp.roofRight, true);
      }
      // Central 3-tier grand temple
      isoBox(ctx, -3.8, -4.4, 3.8, 2.6, 24, 96, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawArchedPortal(ctx, 0, 2.65, 50, 24, 34, '#3E2723', bp.accent);
      drawSpireRoof(ctx, 0, -0.9, 4.4, 4.0, 96, 148, bp.roofLeft, bp.roofRight, false);
      isoBox(ctx, -2.5, -3.1, 2.5, 1.3, 142, 205, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, -0.9, 3.2, 2.9, 205, 255, bp.roofLeft, bp.roofRight, false);
      isoBox(ctx, -1.5, -2.1, 1.5, 0.3, 248, 292, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, -0.9, 2.0, 1.8, 292, 355, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 4: {
      // Observatoire Cosmique — 4 corner domes + monumental astrolabe dome & golden rings
      isoBox(ctx, -7.2, -7.2, 7.2, 7.2, 24, 46, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const [cu, cv] of [
        [-6.2, -6.2],
        [6.2, -6.2],
        [-6.2, 6.2],
        [6.2, 6.2],
      ]) {
        isoColumn(ctx, cu, cv, 30, 46, 118, bp.wallLeft, bp.wallRight);
        drawGoldenDome(ctx, cu, cv, 118, 32, 46, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      }
      isoColumn(ctx, 0, 0, 88, 46, 146, bp.wallLeft, bp.wallRight);
      drawGoldenDome(ctx, 0, 0, 146, 92, 112, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      // Giant floating celestial armillary rings above apex
      const orbC = iso(0, 0, 310);
      ctx.strokeStyle = bp.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(orbC.x, orbC.y, 48, 19, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(orbC.x, orbC.y, 48, 19, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.arc(orbC.x, orbC.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(orbC.x - 4, orbC.y - 4, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 5: {
      // Jardins Suspendus — 5 stepped lush botanical terraces + waterfalls + summit temple
      const tiers = [
        { r: 8.2, z0: 24, z1: 62 },
        { r: 6.4, z0: 62, z1: 108 },
        { r: 4.8, z0: 108, z1: 158 },
        { r: 3.3, z0: 158, z1: 210 },
        { r: 2.0, z0: 210, z1: 262 },
      ];
      for (const t of tiers) {
        isoBox(ctx, -t.r, -t.r, t.r, t.r, t.z0, t.z1, '#4CAF50', bp.wallLeft, bp.wallRight);
        // Cascading waterfall strips down both front faces
        const wfL = [iso(-0.6, t.r + 0.04, t.z1), iso(0.6, t.r + 0.04, t.z1), iso(0.6, t.r + 0.04, t.z0), iso(-0.6, t.r + 0.04, t.z0)];
        const wfR = [iso(t.r + 0.04, -0.6, t.z1), iso(t.r + 0.04, 0.6, t.z1), iso(t.r + 0.04, 0.6, t.z0), iso(t.r + 0.04, -0.6, t.z0)];
        poly(ctx, wfL, bp.secondary);
        poly(ctx, wfR, '#29B6F6');
        // Lush draped foliage & blossoms on corners
        for (const [bu, bv] of [
          [-t.r + 0.4, t.r - 0.2],
          [t.r - 0.2, -t.r + 0.4],
          [t.r - 0.2, t.r - 0.2],
        ]) {
          const fp = iso(bu, bv, t.z1 + 4);
          drawFoliageBlob(ctx, fp.x, fp.y, 16, '#1B5E20', '#66BB6A', bp.accent);
        }
      }
      // Crown sanctuary at top
      drawGoldenDome(ctx, 0, 0, 262, 46, 70, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      break;
    }
    case 6: {
      // Forteresse Royale — moat + double enceinte + 8 bastion towers + sovereign keep
      drawWaterSurface(ctx, -8.8, -8.8, 8.8, 8.8, 24.4, bp.secondary, '#01579B', '#B3E5FC', bp.seed);
      isoBox(ctx, -7.2, -7.2, 7.2, 7.2, 24, 72, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawCrenellations(ctx, -7.2, -7.2, 7.2, 7.2, 72, 10, 0.9);
      const towerCoords: [number, number][] = [
        [-7.2, -7.2],
        [0, -7.2],
        [7.2, -7.2],
        [-7.2, 0],
        [7.2, 0],
        [-7.2, 7.2],
        [0, 7.2],
        [7.2, 7.2],
      ];
      for (const [tu, tv] of towerCoords) {
        const isCorner = tu !== 0 && tv !== 0;
        const h = isCorner ? 145 : 112;
        isoBox(ctx, tu - 1.0, tv - 1.0, tu + 1.0, tv + 1.0, 24, h, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, tu, tv, 1.25, 1.25, h, h + 58, bp.roofLeft, bp.roofRight, true, isCorner ? bp.accent : undefined);
      }
      isoBox(ctx, -3.5, -3.5, 3.5, 3.5, 72, 198, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 3.5, [-2, 0, 2], [115, 158], 8, 15, bp.accent);
      drawFacadeWindows(ctx, 'right', 3.5, [-2, 0, 2], [115, 158], 8, 15, bp.accent);
      drawSpireRoof(ctx, 0, 0, 3.8, 3.8, 198, 330, bp.roofLeft, bp.roofRight, true, bp.accent);
      break;
    }
    case 7: {
      // Grande Cathédrale — cruciform nave + cloisters + twin spires + rose window + crossing spire
      isoBox(ctx, -7.4, -2.8, 7.4, 2.8, 24, 128, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -2.8, -7.4, 2.8, 7.4, 24, 128, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 2.8, [-6, -4.5, 4.5, 6], [64, 98], 7, 16, bp.accent);
      drawFacadeWindows(ctx, 'right', 2.8, [-6, -4.5, 4.5, 6], [64, 98], 7, 16, bp.accent);
      // Twin front bell towers
      for (const tu of [-2.4, 2.4]) {
        isoBox(ctx, tu - 1.1, 4.6, tu + 1.1, 7.4, 24, 224, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, tu, 6.0, 1.3, 1.4, 224, 335, bp.roofLeft, bp.roofRight, true);
      }
      // Illuminated circular rose window on front facade
      const roseC = iso(0, 7.46, 102);
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.arc(roseC.x, roseC.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = bp.wallTop;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawArchedPortal(ctx, 0, 7.48, 48, 24, 36, '#3E2723', bp.accent);
      // Towering central crossing spire
      isoBox(ctx, -1.6, -1.6, 1.6, 1.6, 128, 248, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, 0, 1.9, 1.9, 248, 395, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 8: {
      // Forum & Arène — 4 obelisks + grand 3-tier circular colosseum arena
      for (const [ou, ov] of [
        [-7.6, -7.6],
        [7.6, -7.6],
        [-7.6, 7.6],
        [7.6, 7.6],
      ]) {
        isoBox(ctx, ou - 0.7, ov - 0.7, ou + 0.7, ov + 0.7, 24, 48, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, ou, ov, 0.55, 0.55, 48, 175, bp.accent, bp.roofRight, true);
      }
      // 3-tier amphitheater drum
      isoColumn(ctx, 0, 0, 165, 24, 78, bp.wallLeft, bp.wallRight);
      isoColumn(ctx, 0, 0, 148, 78, 128, bp.wallTop, bp.wallLeft);
      isoColumn(ctx, 0, 0, 132, 128, 172, bp.wallTop, bp.wallRight);
      // Recessed glowing arena floor inside top rim
      const topC = iso(0, 0, 172);
      ctx.fillStyle = bp.roofRight;
      ctx.beginPath();
      ctx.ellipse(topC.x, topC.y, 114, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.ellipse(topC.x, topC.y + 4, 86, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default: {
      // 9: Pyramide Souveraine — front oasis + 4 pylons + colossal stepped pyramid with golden tip
      drawWaterSurface(ctx, -5.6, 5.2, 5.6, 8.6, 24.5, bp.secondary, '#0288D1', '#E0F7FA', bp.seed);
      for (const [pu, pv] of [
        [-7.4, -7.4],
        [7.4, -7.4],
        [-7.4, 7.4],
        [7.4, 7.4],
      ]) {
        isoBox(ctx, pu - 1.1, pv - 1.1, pu + 1.1, pv + 1.1, 24, 92, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, pu, pv, 0.9, 0.9, 92, 132, bp.accent, bp.roofRight, true);
      }
      // Colossal pyramid
      drawSpireRoof(ctx, 0, -1.2, 6.2, 6.2, 24, 265, bp.wallLeft, bp.wallRight, false);
      // Glowing golden capstone
      drawSpireRoof(ctx, 0, -1.2, 1.5, 1.5, 206, 295, bp.accent, bp.roofRight, true);
      break;
    }
  }
}

/* ============================================================================
 * 2. MERVEILLES & CHÂTEAUX (100 MERVEILLES · 8×6 À 12×12)
 * ============================================================================ */
function drawWonder800(ctx: CanvasRenderingContext2D, bp: Extra800Blueprint): void {
  const uH = bp.width * 0.5 - 0.35;
  const vH = bp.height * 0.5 - 0.35;
  isoShadow(ctx, uH + 0.15, vH + 0.15, 0.24);

  // Monumental base plinth
  isoBox(ctx, -uH, -vH, uH, vH, 0, 12, bp.wallTop, bp.wallLeft, bp.wallRight, 'rgba(30,45,60,0.2)');

  switch (bp.archetype) {
    case 0: {
      // Château Fortifié
      isoBox(ctx, -uH + 0.4, -vH + 0.4, uH - 0.4, vH - 0.4, 12, 54, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawCrenellations(ctx, -uH + 0.4, -vH + 0.4, uH - 0.4, vH - 0.4, 54, 7, 0.72);
      for (const [cu, cv] of [
        [-uH + 0.6, -vH + 0.6],
        [uH - 0.6, -vH + 0.6],
        [-uH + 0.6, vH - 0.6],
        [uH - 0.6, vH - 0.6],
      ]) {
        isoBox(ctx, cu - 0.75, cv - 0.75, cu + 0.75, cv + 0.75, 12, 110, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, cu, cv, 0.9, 0.9, 110, 162, bp.roofLeft, bp.roofRight, true, bp.accent);
      }
      isoBox(ctx, -1.6, -1.6, 1.6, 1.6, 54, 148, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 1.6, [-0.8, 0.8], [86, 120], 7, 13, bp.accent);
      drawSpireRoof(ctx, 0, 0, 1.8, 1.8, 148, 224, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 1: {
      // Palais des Arts (8×6)
      isoBox(ctx, -uH + 0.3, -vH + 0.4, uH - 0.3, vH - 0.4, 12, 82, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', vH - 0.4, [-2.2, -1.1, 0, 1.1, 2.2], [38, 62], 7, 13, bp.accent);
      drawFacadeWindows(ctx, 'right', uH - 0.3, [-1.4, 0, 1.4], [38, 62], 7, 13, bp.accent);
      drawArchedPortal(ctx, 0, vH - 0.35, 30, 20, 30, '#3E2723', bp.accent);
      drawGoldenDome(ctx, 0, 0, 82, 58, 86, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      break;
    }
    case 2: {
      // Grande Académie
      isoBox(ctx, -uH + 0.3, -vH + 0.3, uH - 0.3, -1.3, 12, 68, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -uH + 0.3, -1.3, -1.6, vH - 0.3, 12, 62, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, 1.6, -1.3, uH - 0.3, vH - 0.3, 12, 62, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawMiniTree(ctx, 0, 0.8, 12, 16, '#2E7D32', '#66BB6A', bp.accent);
      drawGableRoof(ctx, -uH + 0.2, -vH + 0.2, uH - 0.2, -1.2, 68, 102, bp.roofLeft, bp.roofRight, bp.wallRight);
      // Central clock belfry
      isoBox(ctx, -0.9, -2.8, 0.9, -1.2, 68, 152, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, -2.0, 1.1, 1.0, 152, 215, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 3: {
      // Basilique Jumelle (10×10)
      isoBox(ctx, -2.6, -4.0, 2.6, 3.6, 12, 92, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -4.0, -1.6, 4.0, 1.6, 12, 82, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const tu of [-2.0, 2.0]) {
        isoBox(ctx, tu - 0.9, 2.0, tu + 0.9, 3.8, 12, 154, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, tu, 2.9, 1.05, 1.05, 154, 245, bp.roofLeft, bp.roofRight, true);
      }
      drawArchedPortal(ctx, 0, 3.65, 34, 20, 30, '#3E2723', bp.accent);
      drawSpireRoof(ctx, 0, 0, 1.4, 1.4, 92, 218, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 4: {
      // Palais Miroir (12×12)
      drawWaterSurface(ctx, -3.2, 1.0, 3.2, 4.8, 12.5, bp.secondary, '#0288D1', '#FFFFFF', bp.seed);
      isoBox(ctx, -5.0, -4.6, 5.0, -0.6, 12, 86, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -5.0, -0.6, -3.4, 4.4, 12, 68, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, 3.4, -0.6, 5.0, 4.4, 12, 68, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', -0.6, [-3.6, -2.2, 2.2, 3.6], [38, 62], 7, 13, bp.accent);
      drawGoldenDome(ctx, 0, -2.5, 86, 68, 96, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      break;
    }
    case 5: {
      // Terrasses Royales (8×8)
      for (const [r, z0, z1] of [
        [3.3, 12, 46],
        [2.3, 46, 84],
        [1.4, 84, 120],
      ]) {
        isoBox(ctx, -r, -r, r, r, z0, z1, '#4CAF50', bp.wallLeft, bp.wallRight);
        const fp = iso(r - 0.1, r - 0.1, z1 + 3);
        drawFoliageBlob(ctx, fp.x, fp.y, 12, '#1B5E20', '#81C784', bp.accent);
      }
      drawGoldenDome(ctx, 0, 0, 120, 34, 52, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      break;
    }
    case 6: {
      // Bibliothèque Impériale (8×8)
      isoBox(ctx, -3.1, -3.1, 3.1, 3.1, 12, 74, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (let i = -2.2; i <= 2.2; i += 1.1) {
        isoColumn(ctx, i, 3.15, 5, 12, 70, bp.wallTop, bp.wallRight);
      }
      drawArchedPortal(ctx, 0, 3.15, 34, 18, 28, '#4E342E', bp.accent);
      isoColumn(ctx, 0, 0, 58, 74, 108, bp.wallTop, bp.wallLeft);
      drawGoldenDome(ctx, 0, 0, 108, 60, 82, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      break;
    }
    case 7: {
      // Citadelle Étoilée (10×10)
      isoBox(ctx, -4.0, -4.0, 4.0, 4.0, 12, 54, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawCrenellations(ctx, -4.0, -4.0, 4.0, 4.0, 54, 7, 0.8);
      for (const [cu, cv] of [
        [-4.0, 0],
        [4.0, 0],
        [0, -4.0],
        [0, 4.0],
      ]) {
        isoBox(ctx, cu - 0.85, cv - 0.85, cu + 0.85, cv + 0.85, 12, 92, bp.wallTop, bp.wallLeft, bp.wallRight);
        drawSpireRoof(ctx, cu, cv, 1.0, 1.0, 92, 138, bp.roofLeft, bp.roofRight, true);
      }
      isoColumn(ctx, 0, 0, 34, 54, 152, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, 0, 1.5, 1.5, 152, 245, bp.accent, bp.roofRight, true);
      break;
    }
    case 8: {
      // Conservatoire Impérial (8×8) — luminous glass dome conservatory
      isoBox(ctx, -3.3, -3.3, 3.3, 3.3, 12, 34, bp.wallTop, bp.wallLeft, bp.wallRight);
      // Translucent glass hall wings
      isoBox(ctx, -3.0, -1.6, 3.0, 1.6, 34, 82, 'rgba(200,245,255,0.55)', 'rgba(130,220,240,0.52)', 'rgba(70,175,205,0.55)', bp.roofRight);
      isoBox(ctx, -1.6, -3.0, 1.6, 3.0, 34, 82, 'rgba(200,245,255,0.55)', 'rgba(130,220,240,0.52)', 'rgba(70,175,205,0.55)', bp.roofRight);
      drawMiniTree(ctx, 0, 0, 34, 24, '#1B5E20', '#69F0AE', bp.accent);
      drawGoldenDome(ctx, 0, 0, 82, 56, 84, true, ['#E0F7FA', bp.accent, bp.roofRight]);
      break;
    }
    default: {
      // 9: Acropole Souveraine (12×12)
      isoBox(ctx, -4.8, -4.8, 4.8, 4.8, 12, 34, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -3.6, -3.6, 3.6, 3.6, 34, 52, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const u of [-2.8, -1.4, 0, 1.4, 2.8]) {
        isoColumn(ctx, u, 3.0, 6.5, 52, 134, bp.wallTop, bp.wallRight);
        isoColumn(ctx, u, -3.0, 6.5, 52, 134, bp.wallTop, bp.wallRight);
      }
      isoBox(ctx, -3.3, -3.3, 3.3, 3.3, 134, 152, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawGableRoof(ctx, -3.5, -3.5, 3.5, 3.5, 152, 208, bp.roofLeft, bp.roofRight, bp.wallLeft);
      break;
    }
  }
}

/* ============================================================================
 * 3. EAU, LACS & CANAUX (100 AMÉNAGEMENTS AQUATIQUES)
 * ============================================================================ */
function drawWater800(ctx: CanvasRenderingContext2D, bp: Extra800Blueprint): void {
  const uH = bp.width * 0.5;
  const vH = bp.height * 0.5;

  switch (bp.archetype) {
    case 0: {
      // Carré de Lac (1×1 seamless edge-to-edge!)
      drawWaterSurface(ctx, -0.52, -0.52, 0.52, 0.52, 0, bp.wallTop, bp.wallLeft, bp.secondary, bp.seed);
      break;
    }
    case 1: {
      // Bassin aux Nénuphars (1×1)
      drawWaterSurface(ctx, -0.52, -0.52, 0.52, 0.52, 0, bp.wallTop, bp.wallLeft, bp.secondary, bp.seed);
      for (const [lu, lv, r] of [
        [-0.18, -0.14, 7.5],
        [0.18, 0.08, 8.5],
        [-0.08, 0.22, 6.2],
      ]) {
        const p = iso(lu, lv, 0.8);
        ctx.fillStyle = '#2E7D32';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, r, r * 0.52, 0, 0.25, Math.PI * 1.9);
        ctx.lineTo(p.x, p.y);
        ctx.closePath();
        ctx.fill();
      }
      const fl = iso(0.18, 0.06, 2.5);
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF59D';
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 2: {
      // Jet d’Eau & Cascade (1×1)
      drawWaterSurface(ctx, -0.52, -0.52, 0.52, 0.52, 0, bp.wallTop, bp.wallLeft, bp.secondary, bp.seed);
      const c = iso(0, 0, 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 13, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      isoColumn(ctx, 0, 0, 5, 0, 12, bp.roofLeft, bp.roofRight);
      ctx.strokeStyle = '#E0F7FA';
      ctx.lineWidth = 2.2;
      for (const dir of [-1, 0, 1]) {
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - 12);
        ctx.quadraticCurveTo(c.x + dir * 7, c.y - 36, c.x + dir * 13, c.y - 2);
        ctx.stroke();
      }
      break;
    }
    case 3: {
      // Ponton & Embarcadère (2×1)
      drawWaterSurface(ctx, -uH - 0.02, -vH - 0.02, uH + 0.02, vH + 0.02, 0, bp.wallTop, bp.wallLeft, bp.secondary, bp.seed);
      // Wooden pilings
      for (const pu of [-0.75, 0, 0.75]) {
        isoColumn(ctx, pu, 0.34, 2.5, 0, 8, bp.roofLeft, bp.roofRight);
      }
      isoBox(ctx, -0.92, -0.35, 0.92, 0.35, 6, 10, bp.roofLeft, bp.roofRight, '#3E2723');
      // Dock lantern post
      isoColumn(ctx, 0.76, -0.24, 1.8, 10, 26, bp.roofRight, '#263238');
      const lp = iso(0.76, -0.24, 27);
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 4: {
      // Canal Sculpté (1×1)
      isoBox(ctx, -0.5, -0.5, 0.5, -0.34, 0, 9, bp.roofLeft, bp.roofRight, '#455A64');
      drawWaterSurface(ctx, -0.5, -0.34, 0.5, 0.34, 2, bp.wallTop, bp.wallLeft, bp.secondary, bp.seed);
      isoBox(ctx, -0.5, 0.34, 0.5, 0.5, 0, 9, bp.roofLeft, bp.roofRight, '#455A64');
      break;
    }
    case 5: {
      // Îlot Paysager (2×2)
      drawWaterSurface(ctx, -1.02, -1.02, 1.02, 1.02, 0, bp.wallTop, bp.wallLeft, bp.secondary, bp.seed);
      const ic = iso(0, 0, 2);
      ctx.fillStyle = '#D4B483';
      ctx.beginPath();
      ctx.ellipse(ic.x, ic.y, 34, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5D9E26';
      ctx.beginPath();
      ctx.ellipse(ic.x, ic.y - 2, 26, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      drawMiniTree(ctx, -0.14, -0.14, 5, 16, '#1B5E20', '#66BB6A', bp.accent);
      drawMiniTree(ctx, 0.24, 0.14, 4, 11, '#2E7D32', '#81C784');
      break;
    }
    case 6: {
      // Barque & Voilier (2×1)
      drawWaterSurface(ctx, -uH - 0.02, -vH - 0.02, uH + 0.02, vH + 0.02, 0, bp.wallTop, bp.wallLeft, bp.secondary, bp.seed);
      isoBox(ctx, -0.58, -0.22, 0.58, 0.22, 1, 9, bp.roofLeft, bp.roofRight, '#3E2723');
      const mastB = iso(0, 0, 9);
      const mastT = iso(0, 0, 44);
      ctx.strokeStyle = '#5D4037';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(mastB.x, mastB.y);
      ctx.lineTo(mastT.x, mastT.y);
      ctx.stroke();
      poly(
        ctx,
        [mastT, { x: mastT.x + 18, y: mastB.y - 6 }, { x: mastB.x + 2, y: mastB.y - 4 }],
        bp.secondary,
        bp.accent,
        1
      );
      break;
    }
    case 7: {
      // Fontaine Monumentale (2×2)
      isoShadow(ctx, 0.96, 0.96, 0.22);
      isoBox(ctx, -0.92, -0.92, 0.92, 0.92, 0, 14, bp.roofLeft, bp.roofRight, '#455A64');
      drawWaterSurface(ctx, -0.74, -0.74, 0.74, 0.74, 14.5, bp.wallTop, bp.wallLeft, '#FFFFFF', bp.seed);
      isoColumn(ctx, 0, 0, 10, 14, 34, bp.roofLeft, bp.roofRight);
      const mid = iso(0, 0, 34);
      ctx.fillStyle = bp.roofLeft;
      ctx.beginPath();
      ctx.ellipse(mid.x, mid.y, 20, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      isoColumn(ctx, 0, 0, 5, 34, 52, bp.accent, bp.roofRight);
      ctx.strokeStyle = '#E0F7FA';
      ctx.lineWidth = 1.8;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(mid.x, mid.y - 18);
        ctx.quadraticCurveTo(mid.x + dir * 16, mid.y - 24, mid.x + dir * 24, mid.y + 18);
        ctx.stroke();
      }
      break;
    }
    case 8: {
      // Thermes & Bassin Chaud (3×2)
      isoShadow(ctx, 1.45, 0.96, 0.22);
      isoBox(ctx, -1.4, -0.92, 1.4, 0.92, 0, 12, bp.roofLeft, bp.roofRight, '#455A64');
      drawWaterSurface(ctx, -1.16, -0.68, 1.16, 0.68, 12.5, bp.wallTop, bp.wallLeft, '#FFFFFF', bp.seed);
      // Warm spa steam curls
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.8;
      for (const su of [-0.55, 0, 0.55]) {
        const sc = iso(su, 0, 14);
        ctx.beginPath();
        ctx.moveTo(sc.x, sc.y);
        ctx.quadraticCurveTo(sc.x - 5, sc.y - 12, sc.x + 4, sc.y - 24);
        ctx.stroke();
      }
      isoColumn(ctx, -1.22, -0.74, 4.5, 12, 34, bp.accent, bp.roofRight);
      isoColumn(ctx, 1.22, -0.74, 4.5, 12, 34, bp.accent, bp.roofRight);
      break;
    }
    default: {
      // 9: Pavillon sur l’Eau (3×3)
      drawWaterSurface(ctx, -1.48, -1.48, 1.48, 1.48, 0, bp.wallTop, bp.wallLeft, bp.secondary, bp.seed);
      isoBox(ctx, -0.32, 0.72, 0.32, 1.46, 2, 8, bp.roofLeft, bp.roofRight, '#3E2723');
      isoBox(ctx, -0.86, -0.86, 0.86, 0.86, 6, 14, bp.roofLeft, bp.roofRight, '#3E2723');
      for (const [cu, cv] of [
        [-0.72, -0.72],
        [0.72, -0.72],
        [-0.72, 0.72],
        [0.72, 0.72],
      ]) {
        isoColumn(ctx, cu, cv, 3.2, 14, 46, bp.accent, bp.roofRight);
      }
      drawSpireRoof(ctx, 0, 0, 1.05, 1.05, 46, 82, bp.roofLeft, bp.roofRight, true);
      break;
    }
  }
}

/* ============================================================================
 * 4. POTAGERS, FERMES & JARDINS (100 CULTURES & FERMES)
 * ============================================================================ */
function drawGarden800(ctx: CanvasRenderingContext2D, bp: Extra800Blueprint): void {
  const uH = bp.width * 0.5 - 0.08;
  const vH = bp.height * 0.5 - 0.08;

  switch (bp.archetype) {
    case 0: {
      // Carré Potager (1×1)
      isoBox(ctx, -0.44, -0.44, 0.44, 0.44, 0, 7, '#4E342E', bp.wallLeft, bp.wallRight);
      for (const u of [-0.22, 0, 0.22]) {
        for (const v of [-0.2, 0.08]) {
          const p = iso(u, v, 8);
          drawFoliageBlob(ctx, p.x, p.y, 5.8, '#2E7D32', '#66BB6A', bp.accent);
        }
      }
      break;
    }
    case 1: {
      // Jardinière Fleurie (1×1)
      isoBox(ctx, -0.42, -0.42, 0.42, 0.42, 0, 10, '#5D4037', bp.wallLeft, bp.wallRight);
      const c = iso(0, 0, 13);
      drawFoliageBlob(ctx, c.x - 6, c.y, 8, '#1B5E20', '#4CAF50', bp.accent);
      drawFoliageBlob(ctx, c.x + 6, c.y + 1, 8, '#2E7D32', '#66BB6A', bp.secondary);
      drawFoliageBlob(ctx, c.x, c.y - 5, 9, '#2E7D32', '#81C784', bp.accent);
      break;
    }
    case 2: {
      // Espalier & Treillis (2×1)
      isoBox(ctx, -0.88, -0.34, 0.88, 0.34, 0, 6, '#5D4037', bp.wallLeft, bp.wallRight);
      for (const u of [-0.72, 0, 0.72]) {
        isoColumn(ctx, u, 0, 2.2, 6, 36, bp.wallLeft, bp.wallRight);
      }
      isoBox(ctx, -0.74, -0.05, 0.74, 0.05, 32, 36, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const u of [-0.52, -0.18, 0.18, 0.52]) {
        const p = iso(u, 0.04, 22);
        drawFoliageBlob(ctx, p.x, p.y, 9, '#1B5E20', '#66BB6A', bp.accent);
      }
      break;
    }
    case 3: {
      // Pergola Végétale (2×2)
      isoBox(ctx, -0.9, -0.9, 0.9, 0.9, 0, 4, '#E0DDD5', '#C2BDB2', '#9E998E');
      for (const [cu, cv] of [
        [-0.74, -0.74],
        [0.74, -0.74],
        [-0.74, 0.74],
        [0.74, 0.74],
      ]) {
        isoColumn(ctx, cu, cv, 3.2, 4, 46, bp.wallLeft, bp.wallRight);
      }
      isoBox(ctx, -0.86, -0.86, 0.86, 0.86, 46, 51, '#388E3C', bp.wallLeft, bp.wallRight);
      for (const [bu, bv] of [
        [-0.5, -0.2],
        [0.4, -0.4],
        [-0.3, 0.5],
        [0.5, 0.4],
      ]) {
        const p = iso(bu, bv, 53);
        drawFoliageBlob(ctx, p.x, p.y, 11, '#2E7D32', '#66BB6A', bp.accent);
      }
      break;
    }
    case 4: {
      // Mini-Serre Vitrée (2×2)
      isoShadow(ctx, 0.92, 0.92, 0.2);
      isoBox(ctx, -0.84, -0.84, 0.84, 0.84, 0, 12, bp.wallTop, bp.wallLeft, bp.wallRight);
      // Visible plants inside
      drawFoliageBlob(ctx, iso(-0.2, 0, 16).x, iso(-0.2, 0, 16).y, 10, '#1B5E20', '#66BB6A', bp.accent);
      drawFoliageBlob(ctx, iso(0.25, 0.1, 16).x, iso(0.25, 0.1, 16).y, 9, '#2E7D32', '#81C784', bp.secondary);
      // Glass enclosure + pitched glass roof
      isoBox(ctx, -0.8, -0.8, 0.8, 0.8, 12, 38, 'rgba(200,245,255,0.45)', 'rgba(160,235,250,0.42)', 'rgba(110,205,230,0.45)', bp.roofRight);
      drawGableRoof(ctx, -0.82, -0.82, 0.82, 0.82, 38, 60, 'rgba(215,248,255,0.58)', 'rgba(140,215,235,0.54)', 'rgba(180,235,248,0.5)');
      break;
    }
    case 5: {
      // Rucher & Prairie (2×1)
      isoBox(ctx, -0.92, -0.44, 0.92, 0.44, 0, 2, '#689F38', '#558B2F', '#33691E');
      for (const hu of [-0.46, 0.12]) {
        isoBox(ctx, hu - 0.18, -0.18, hu + 0.18, 0.18, 2, 18, bp.roofLeft, '#FFE082', '#D4A048');
        drawGableRoof(ctx, hu - 0.22, -0.22, hu + 0.22, 0.22, 18, 25, bp.roofLeft, bp.roofRight, '#6D4C41');
      }
      const fp = iso(0.62, 0.08, 4);
      drawFoliageBlob(ctx, fp.x, fp.y, 8, '#2E7D32', '#8BC34A', bp.accent);
      break;
    }
    case 6: {
      // Champ Cultivé (2×2)
      isoBox(ctx, -0.92, -0.92, 0.92, 0.92, 0, 4, '#5D4037', '#4E342E', '#3E2723');
      for (const u of [-0.62, -0.2, 0.22, 0.62]) {
        for (const v of [-0.55, 0, 0.55]) {
          const p = iso(u, v, 7);
          drawFoliageBlob(ctx, p.x, p.y, 7.2, '#2E7D32', '#7CB342', bp.accent);
        }
      }
      break;
    }
    case 7: {
      // Jardin Paysager (3×3)
      isoBox(ctx, -1.4, -1.4, 1.4, 1.4, 0, 4, '#EFECE6', '#CFD8DC', '#90A4AE');
      for (const [qu, qv] of [
        [-0.74, -0.74],
        [0.74, -0.74],
        [-0.74, 0.74],
        [0.74, 0.74],
      ]) {
        isoBox(ctx, qu - 0.45, qv - 0.45, qu + 0.45, qv + 0.45, 4, 11, '#388E3C', '#2E7D32', '#1B5E20');
        const p = iso(qu, qv, 13);
        drawFoliageBlob(ctx, p.x, p.y, 10, '#2E7D32', '#66BB6A', bp.accent);
      }
      isoColumn(ctx, 0, 0, 6, 4, 24, '#FFFFFF', '#B0BEC5');
      break;
    }
    case 8: {
      // Remise & Grange (3×2)
      isoShadow(ctx, uH, vH, 0.22);
      isoBox(ctx, -1.25, -0.82, 0.85, 0.82, 0, 42, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawGableRoof(ctx, -1.35, -0.9, 0.95, 0.9, 42, 74, bp.roofLeft, bp.roofRight, bp.wallRight);
      drawArchedPortal(ctx, -0.2, 0.84, 16, 16, 22, '#3E2723', bp.accent);
      // Harvest crate outside
      isoBox(ctx, 0.96, -0.2, 1.32, 0.35, 0, 10, bp.accent, '#A67B53', '#6D4C41');
      break;
    }
    default: {
      // 9: Domaine Agricole (4×3)
      isoShadow(ctx, uH, vH, 0.22);
      isoBox(ctx, -1.75, -1.25, 1.75, 1.25, 0, 4, '#C5B99E', '#A89B80', '#877B63');
      // Farmhouse
      isoBox(ctx, -1.55, -1.05, 0.35, 0.25, 4, 46, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawGableRoof(ctx, -1.65, -1.15, 0.45, 0.35, 46, 78, bp.roofLeft, bp.roofRight, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 0.25, [-1.1, -0.3], [26], 6, 11, '#FFE082');
      // Cylindrical grain silo
      isoColumn(ctx, 1.15, -0.65, 16, 4, 62, '#ECEFF1', '#90A4AE');
      drawGoldenDome(ctx, 1.15, -0.65, 62, 16, 18, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      // Front crop garden rows
      for (const u of [-1.0, -0.2, 0.6, 1.2]) {
        drawMiniTree(ctx, u, 0.82, 4, 9, '#2E7D32', '#66BB6A', bp.accent);
      }
      break;
    }
  }
}

/* ============================================================================
 * 5. MAISONS, VILLAGES & MÉTIERS (100 ÉCHOPPES, MAISONS & ATELIERS)
 * ============================================================================ */
function drawVillage800(ctx: CanvasRenderingContext2D, bp: Extra800Blueprint): void {
  const uH = bp.width * 0.5 - 0.12;
  const vH = bp.height * 0.5 - 0.12;
  isoShadow(ctx, uH, vH, 0.24);

  switch (bp.archetype) {
    case 0: {
      // Boutique (2×2)
      isoBox(ctx, -0.84, -0.84, 0.84, 0.84, 0, 42, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawGableRoof(ctx, -0.94, -0.94, 0.94, 0.94, 42, 72, bp.roofLeft, bp.roofRight, bp.wallRight);
      // Striped shop awning + glowing storefront
      isoBox(ctx, -0.68, 0.82, 0.68, 1.06, 20, 26, bp.roofLeft, bp.accent, bp.roofRight);
      drawFacadeWindows(ctx, 'left', 0.84, [-0.36, 0.36], [14], 8, 12, '#FFE082');
      break;
    }
    case 1: {
      // Maison à Colombages (2×2)
      isoBox(ctx, -0.82, -0.82, 0.82, 0.82, 0, 48, bp.wallTop, bp.wallLeft, bp.wallRight);
      // Timber framing trim
      isoBox(ctx, -0.84, -0.84, 0.84, 0.84, 22, 25, '#5D4037', '#4E342E', '#3E2723');
      drawFacadeWindows(ctx, 'left', 0.82, [-0.35, 0.35], [13, 35], 6.5, 11, '#FFE082');
      drawFacadeWindows(ctx, 'right', 0.82, [-0.35, 0.35], [13, 35], 6.5, 11, '#FFE082');
      drawGableRoof(ctx, -0.92, -0.92, 0.92, 0.92, 48, 84, bp.roofLeft, bp.roofRight, bp.wallRight);
      break;
    }
    case 2: {
      // Atelier d’Artisan (3×2)
      isoBox(ctx, -1.32, -0.82, 1.32, 0.82, 0, 46, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawGableRoof(ctx, -1.42, -0.9, 1.42, 0.9, 46, 78, bp.roofLeft, bp.roofRight, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 0.82, [-0.8, 0, 0.8], [22], 8, 13, bp.accent);
      // Brick chimney stack
      isoBox(ctx, 0.72, -0.68, 1.1, -0.3, 56, 94, '#8D6E63', '#6D4C41', '#4E342E');
      break;
    }
    case 3: {
      // Auberge & Café (3×3)
      isoBox(ctx, -1.36, -1.36, 1.36, 1.36, 0, 5, '#D7CCC8', '#BCAAA4', '#8D6E63');
      isoBox(ctx, -1.16, -1.16, 1.16, 0.36, 5, 62, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 0.36, [-0.65, 0, 0.65], [24, 46], 7, 12, '#FFE082');
      drawGableRoof(ctx, -1.28, -1.28, 1.28, 0.48, 62, 98, bp.roofLeft, bp.roofRight, bp.wallRight);
      // Cafe terrace parasols in front
      for (const pu of [-0.65, 0.65]) {
        isoColumn(ctx, pu, 0.92, 1.6, 5, 22, '#5D4037', '#3E2723');
        drawSpireRoof(ctx, pu, 0.92, 0.38, 0.38, 22, 31, bp.accent, bp.roofRight, false);
      }
      break;
    }
    case 4: {
      // Chalet de Montagne (3×3)
      isoBox(ctx, -1.15, -1.15, 1.15, 1.15, 0, 18, '#B0BEC5', '#90A4AE', '#607D8B');
      isoBox(ctx, -1.1, -1.1, 1.1, 1.1, 18, 56, '#D4A373', '#A67B53', '#6D4C41');
      // Overhanging alpine balcony
      isoBox(ctx, -1.25, 1.05, 1.25, 1.32, 32, 40, '#8D6E63', '#6D4C41', '#4E342E');
      drawFacadeWindows(ctx, 'left', 1.1, [-0.55, 0.55], [26, 46], 7, 11, '#FFE082');
      drawGableRoof(ctx, -1.35, -1.35, 1.35, 1.35, 56, 98, bp.roofLeft, bp.roofRight, '#8D6E63');
      break;
    }
    case 5: {
      // Villa Méditerranéenne (3×3)
      isoBox(ctx, -1.25, -1.25, 1.25, 1.25, 0, 6, '#EFEBE9', '#D7CCC8', '#A1887F');
      isoBox(ctx, -1.05, -1.05, 1.05, 0.55, 6, 56, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, -0.25, 1.2, 0.95, 56, 86, bp.roofLeft, bp.roofRight, false);
      drawArchedPortal(ctx, 0, 0.58, 22, 16, 24, '#5D4037', bp.accent);
      // Slender emerald cypresses flanking entrance
      for (const cu of [-1.05, 1.05]) {
        const cp = iso(cu, 1.0, 6);
        ctx.fillStyle = '#1B5E20';
        ctx.beginPath();
        ctx.ellipse(cp.x, cp.y - 18, 5.5, 17, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 6: {
      // Pavillon d’Asie (3×3)
      isoBox(ctx, -1.22, -1.22, 1.22, 1.22, 0, 10, '#A1887F', '#8D6E63', '#5D4037');
      isoBox(ctx, -0.92, -0.92, 0.92, 0.92, 10, 48, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 0.92, [-0.45, 0.45], [29], 9, 16, '#FFF59D', '#3E2723');
      drawSpireRoof(ctx, 0, 0, 1.25, 1.25, 48, 76, bp.roofLeft, bp.roofRight, false);
      isoBox(ctx, -0.58, -0.58, 0.58, 0.58, 74, 96, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, 0, 0.85, 0.85, 96, 122, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 7: {
      // Tour de Guet & Beffroi (2×2)
      isoBox(ctx, -0.78, -0.78, 0.78, 0.78, 0, 16, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.62, -0.62, 0.62, 0.62, 16, 86, bp.wallTop, bp.wallLeft, bp.wallRight);
      // Glowing clock / beacon disc
      const clk = iso(0, 0.64, 68);
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.arc(clk.x, clk.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      drawSpireRoof(ctx, 0, 0, 0.78, 0.78, 86, 126, bp.roofLeft, bp.roofRight, true, bp.accent);
      break;
    }
    case 8: {
      // Moulin Artisanal (3×3)
      isoBox(ctx, -1.25, -1.25, 1.25, 1.25, 0, 6, '#D7CCC8', '#BCAAA4', '#8D6E63');
      isoColumn(ctx, 0, 0, 26, 6, 78, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, 0, 0.9, 0.9, 78, 114, bp.roofLeft, bp.roofRight, true);
      // 4 angled windmill sails on front facade
      const hub = iso(0.45, 0.55, 62);
      ctx.strokeStyle = '#5D4037';
      ctx.lineWidth = 2.6;
      for (let a = 0; a < 4; a++) {
        const ang = a * (Math.PI / 2) + 0.45;
        ctx.beginPath();
        ctx.moveTo(hub.x, hub.y);
        ctx.lineTo(hub.x + Math.cos(ang) * 34, hub.y + Math.sin(ang) * 34);
        ctx.stroke();
        ctx.strokeStyle = bp.secondary;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(hub.x + Math.cos(ang) * 10, hub.y + Math.sin(ang) * 10);
        ctx.lineTo(hub.x + Math.cos(ang) * 32, hub.y + Math.sin(ang) * 32);
        ctx.stroke();
        ctx.strokeStyle = '#5D4037';
        ctx.lineWidth = 2.6;
      }
      break;
    }
    default: {
      // 9: Manoir de Campagne (4×4)
      isoBox(ctx, -1.78, -1.78, 1.78, 1.78, 0, 8, '#E0E6EA', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -1.55, -1.35, 1.55, 0.65, 8, 72, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawFacadeWindows(ctx, 'left', 0.65, [-1.05, -0.45, 0.45, 1.05], [28, 54], 7, 12, '#FFE082');
      drawArchedPortal(ctx, 0, 0.68, 24, 18, 26, '#3E2723', bp.accent);
      drawGableRoof(ctx, -1.65, -1.45, 1.65, 0.75, 72, 110, bp.roofLeft, bp.roofRight, bp.wallRight);
      drawMiniTree(ctx, -1.25, 1.35, 8, 11, '#2E7D32', '#66BB6A', bp.accent);
      drawMiniTree(ctx, 1.25, 1.35, 8, 11, '#2E7D32', '#66BB6A', bp.accent);
      break;
    }
  }
}

/* ============================================================================
 * 6. BANCS, PARCS & LOISIRS (100 MOBILIERS & ATTRACTIONS DE PARC)
 * ============================================================================ */
function drawPark800(ctx: CanvasRenderingContext2D, bp: Extra800Blueprint): void {
  switch (bp.archetype) {
    case 0: {
      // Banc de Parc (1×1)
      isoShadow(ctx, 0.42, 0.3, 0.2);
      isoBox(ctx, -0.36, -0.18, 0.36, 0.18, 6, 10, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.36, -0.22, 0.36, -0.14, 10, 20, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.38, -0.2, -0.3, 0.2, 0, 14, bp.roofLeft, bp.roofRight, '#1C262B');
      isoBox(ctx, 0.3, -0.2, 0.38, 0.2, 0, 14, bp.roofLeft, bp.roofRight, '#1C262B');
      break;
    }
    case 1: {
      // Réverbère & Lanterne (1×1)
      isoShadow(ctx, 0.22, 0.22, 0.2);
      isoBox(ctx, -0.16, -0.16, 0.16, 0.16, 0, 7, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoColumn(ctx, 0, 0, 2.5, 7, 46, bp.roofLeft, bp.roofRight);
      const glow = iso(0, 0, 50);
      ctx.fillStyle = 'rgba(255, 224, 130, 0.26)';
      ctx.beginPath();
      ctx.arc(glow.x, glow.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.arc(glow.x, glow.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 2: {
      // Table de Pique-Nique & Parasol (2×1)
      isoShadow(ctx, 0.82, 0.42, 0.2);
      isoBox(ctx, -0.68, -0.38, 0.68, -0.22, 5, 8, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.68, 0.22, 0.68, 0.38, 5, 8, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.72, -0.18, 0.72, 0.18, 12, 16, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoColumn(ctx, 0, 0, 2.2, 16, 44, '#5D4037', '#3E2723');
      drawSpireRoof(ctx, 0, 0, 0.72, 0.56, 44, 58, bp.roofLeft, bp.roofRight, false);
      break;
    }
    case 3: {
      // Balançoire & Hamac (2×1)
      isoShadow(ctx, 0.85, 0.38, 0.18);
      isoColumn(ctx, -0.72, 0, 3, 0, 44, bp.wallLeft, bp.wallRight);
      isoColumn(ctx, 0.72, 0, 3, 0, 44, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.76, -0.06, 0.76, 0.06, 42, 47, bp.roofLeft, bp.roofRight, '#3E2723');
      // Suspended seat & ropes
      const r1T = iso(-0.28, 0, 42);
      const r1B = iso(-0.28, 0, 14);
      const r2T = iso(0.28, 0, 42);
      const r2B = iso(0.28, 0, 14);
      ctx.strokeStyle = '#D7CCC8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r1T.x, r1T.y);
      ctx.lineTo(r1B.x, r1B.y);
      ctx.moveTo(r2T.x, r2T.y);
      ctx.lineTo(r2B.x, r2B.y);
      ctx.stroke();
      isoBox(ctx, -0.34, -0.16, 0.34, 0.16, 11, 15, bp.accent, bp.roofLeft, bp.roofRight);
      break;
    }
    case 4: {
      // Kiosque & Stand (1×1)
      isoShadow(ctx, 0.44, 0.44, 0.22);
      isoBox(ctx, -0.38, -0.38, 0.38, 0.38, 0, 18, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const [cu, cv] of [
        [-0.34, -0.34],
        [0.34, -0.34],
        [-0.34, 0.34],
        [0.34, 0.34],
      ]) {
        isoColumn(ctx, cu, cv, 1.8, 18, 36, bp.wallLeft, bp.wallRight);
      }
      drawSpireRoof(ctx, 0, 0, 0.48, 0.48, 36, 54, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 5: {
      // Guirlande & Arceau (2×1)
      isoColumn(ctx, -0.78, 0, 2.6, 0, 44, bp.roofLeft, bp.roofRight);
      isoColumn(ctx, 0.78, 0, 2.6, 0, 44, bp.roofLeft, bp.roofRight);
      const pL = iso(-0.78, 0, 42);
      const pR = iso(0.78, 0, 42);
      const midX = (pL.x + pR.x) * 0.5;
      const midY = (pL.y + pR.y) * 0.5 + 14;
      ctx.strokeStyle = '#37474F';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.quadraticCurveTo(midX, midY, pR.x, pR.y);
      ctx.stroke();
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const bx = (1 - t) * (1 - t) * pL.x + 2 * (1 - t) * t * midX + t * t * pR.x;
        const by = (1 - t) * (1 - t) * pL.y + 2 * (1 - t) * t * midY + t * t * pR.y;
        ctx.fillStyle = i % 2 === 0 ? bp.accent : bp.secondary;
        ctx.beginPath();
        ctx.arc(bx, by + 2.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 6: {
      // Feu de Veillée (2×2)
      const c = iso(0, 0, 1);
      ctx.fillStyle = '#78909C';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glowing campfire flame
      ctx.fillStyle = 'rgba(255, 167, 38, 0.3)';
      ctx.beginPath();
      ctx.arc(c.x, c.y - 12, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF7043';
      ctx.beginPath();
      ctx.moveTo(c.x - 9, c.y);
      ctx.quadraticCurveTo(c.x - 4, c.y - 24, c.x, c.y - 28);
      ctx.quadraticCurveTo(c.x + 8, c.y - 18, c.x + 9, c.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.moveTo(c.x - 5, c.y);
      ctx.quadraticCurveTo(c.x, c.y - 18, c.x + 5, c.y);
      ctx.closePath();
      ctx.fill();
      // Surrounding sitting logs
      isoBox(ctx, -0.82, 0.48, -0.1, 0.72, 0, 8, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, 0.48, -0.82, 0.72, -0.1, 0, 8, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.78, -0.72, -0.12, -0.5, 0, 8, bp.wallTop, bp.wallLeft, bp.wallRight);
      break;
    }
    case 7: {
      // Aire de Jeux & Échecs (2×2)
      isoBox(ctx, -0.92, -0.92, 0.92, 0.92, 0, 5, bp.wallTop, bp.wallLeft, bp.wallRight);
      const step = 0.42;
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          const u0 = -0.84 + i * step;
          const v0 = -0.84 + j * step;
          poly(
            ctx,
            [iso(u0, v0, 5.4), iso(u0 + step, v0, 5.4), iso(u0 + step, v0 + step, 5.4), iso(u0, v0 + step, 5.4)],
            (i + j) % 2 === 0 ? bp.wallTop : bp.roofRight
          );
        }
      }
      // Sculpted giant chess pieces
      isoColumn(ctx, -0.42, -0.42, 5.5, 5.4, 26, bp.accent, bp.roofRight);
      isoColumn(ctx, 0.42, 0.42, 5.5, 5.4, 24, '#FFFFFF', '#90A4AE');
      break;
    }
    case 8: {
      // Scène & Kiosque Musical (3×2)
      isoShadow(ctx, 1.4, 0.92, 0.22);
      isoBox(ctx, -1.35, -0.88, 1.35, 0.88, 0, 12, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const cu of [-1.18, 0, 1.18]) {
        isoColumn(ctx, cu, -0.74, 3.2, 12, 54, bp.accent, bp.roofRight);
      }
      drawGableRoof(ctx, -1.38, -0.9, 1.38, 0.85, 54, 82, bp.roofLeft, bp.roofRight, bp.wallRight);
      drawBannerFlag(ctx, iso(0, 0, 82).x, iso(0, 0, 82).y, bp.accent, '#FFFFFF', 14);
      break;
    }
    default: {
      // 9: Manège & Montgolfière (3×3)
      isoShadow(ctx, 1.32, 1.32, 0.24);
      if (bp.styleIndex % 2 === 0) {
        // Festive park carousel
        isoColumn(ctx, 0, 0, 48, 0, 10, bp.wallTop, bp.wallRight);
        isoColumn(ctx, 0, 0, 10, 10, 52, bp.accent, bp.roofRight);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const pu = Math.cos(ang) * 0.85;
          const pv = Math.sin(ang) * 0.85;
          isoColumn(ctx, pu, pv, 2, 10, 48, '#FFE082', '#C5A059');
        }
        drawSpireRoof(ctx, 0, 0, 1.25, 1.25, 48, 92, bp.roofLeft, bp.roofRight, true);
      } else {
        // Tethered hot-air balloon above launch deck
        isoBox(ctx, -0.95, -0.95, 0.95, 0.95, 0, 6, bp.wallTop, bp.wallLeft, bp.wallRight);
        isoBox(ctx, -0.32, -0.32, 0.32, 0.32, 6, 20, '#C49A71', '#A67B53', '#6D4C41');
        const bTop = iso(0, 0, 74);
        const bBot = iso(0, 0, 20);
        ctx.strokeStyle = '#90A4AE';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bBot.x - 8, bBot.y);
        ctx.lineTo(bTop.x - 16, bTop.y + 18);
        ctx.moveTo(bBot.x + 8, bBot.y);
        ctx.lineTo(bTop.x + 16, bTop.y + 18);
        ctx.stroke();
        const grad = ctx.createRadialGradient(bTop.x - 12, bTop.y - 12, 6, bTop.x, bTop.y, 38);
        grad.addColorStop(0, bp.accent);
        grad.addColorStop(0.55, bp.roofLeft);
        grad.addColorStop(1, bp.roofRight);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bTop.x, bTop.y, 32, 36, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }
}

/* ============================================================================
 * 7. CHEMINS, CLÔTURES & PONTS (100 DALLAGES, HAIES, PORTAILS & PONTS)
 * ============================================================================ */
function drawPathsWalls800(ctx: CanvasRenderingContext2D, bp: Extra800Blueprint): void {
  switch (bp.archetype) {
    case 0: {
      // Dallage de Sol (1×1 seamless ground layer!)
      poly(
        ctx,
        [iso(-0.52, -0.52, 0), iso(0.52, -0.52, 0), iso(0.52, 0.52, 0), iso(-0.52, 0.52, 0)],
        bp.wallTop,
        bp.wallRight,
        0.7
      );
      // Staggered stone/plank seams
      ctx.strokeStyle = bp.wallRight;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 0.85;
      for (const t of [-0.18, 0.18]) {
        const a = iso(-0.5, t, 0.2);
        const b = iso(0.5, t, 0.2);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 1: {
      // Mosaïque de Place (1×1 seamless ornate tile!)
      poly(
        ctx,
        [iso(-0.52, -0.52, 0), iso(0.52, -0.52, 0), iso(0.52, 0.52, 0), iso(-0.52, 0.52, 0)],
        bp.wallTop
      );
      poly(
        ctx,
        [iso(0, -0.4, 0.2), iso(0.4, 0, 0.2), iso(0, 0.4, 0.2), iso(-0.4, 0, 0.2)],
        bp.roofLeft,
        bp.accent,
        0.9
      );
      poly(
        ctx,
        [iso(0, -0.18, 0.4), iso(0.18, 0, 0.4), iso(0, 0.18, 0.4), iso(-0.18, 0, 0.4)],
        bp.accent
      );
      break;
    }
    case 2: {
      // Clôture Basse (1×1)
      for (const u of [-0.42, 0, 0.42]) {
        isoBox(ctx, u - 0.06, -0.06, u + 0.06, 0.06, 0, 20, bp.wallTop, bp.wallLeft, bp.wallRight);
      }
      isoBox(ctx, -0.46, -0.04, 0.46, 0.04, 7, 10, bp.roofLeft, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.46, -0.04, 0.46, 0.04, 14, 17, bp.roofLeft, bp.wallLeft, bp.wallRight);
      break;
    }
    case 3: {
      // Haie Sculptée (1×1)
      isoBox(ctx, -0.48, -0.18, 0.48, 0.18, 0, 5, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.46, -0.16, 0.46, 0.16, 5, 24, '#66BB6A', '#388E3C', '#1B5E20');
      const p1 = iso(-0.2, 0, 25);
      const p2 = iso(0.22, 0, 25);
      drawFoliageBlob(ctx, p1.x, p1.y, 6, '#2E7D32', '#81C784', bp.accent);
      drawFoliageBlob(ctx, p2.x, p2.y, 6, '#2E7D32', '#81C784', bp.accent);
      break;
    }
    case 4: {
      // Muret & Rempart (1×1)
      isoBox(ctx, -0.48, -0.18, 0.48, 0.18, 0, 22, bp.wallTop, bp.wallLeft, bp.wallRight, 'rgba(20,30,40,0.2)');
      isoBox(ctx, -0.5, -0.22, 0.5, 0.22, 22, 26, bp.roofLeft, bp.wallLeft, bp.roofRight);
      break;
    }
    case 5: {
      // Pilier d’Angle (1×1)
      isoShadow(ctx, 0.34, 0.34, 0.22);
      isoBox(ctx, -0.26, -0.26, 0.26, 0.26, 0, 34, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.32, -0.32, 0.32, 0.32, 34, 39, bp.roofLeft, bp.wallLeft, bp.roofRight);
      const lp = iso(0, 0, 45);
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 6: {
      // Portail & Arche (2×1)
      isoShadow(ctx, 0.92, 0.36, 0.2);
      isoBox(ctx, -0.88, -0.22, -0.52, 0.22, 0, 52, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, 0.52, -0.22, 0.88, 0.22, 0, 52, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.94, -0.26, 0.94, 0.26, 52, 64, bp.roofLeft, bp.wallLeft, bp.roofRight);
      drawSpireRoof(ctx, 0, 0, 0.55, 0.28, 64, 78, bp.accent, bp.roofRight, true);
      break;
    }
    case 7: {
      // Passerelle Cintrée (2×1)
      isoShadow(ctx, 0.92, 0.44, 0.2);
      isoBox(ctx, -0.96, -0.38, -0.45, 0.38, 0, 10, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.48, -0.38, 0.48, 0.38, 6, 16, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, 0.45, -0.38, 0.96, 0.38, 0, 10, bp.wallTop, bp.wallLeft, bp.wallRight);
      // Balustrade rails
      isoBox(ctx, -0.92, 0.32, 0.92, 0.38, 12, 22, bp.roofLeft, bp.wallLeft, bp.roofRight);
      break;
    }
    case 8: {
      // Pont Couvert (3×1)
      isoShadow(ctx, 1.42, 0.46, 0.22);
      isoBox(ctx, -1.42, -0.42, 1.42, 0.42, 4, 14, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const u of [-1.25, -0.42, 0.42, 1.25]) {
        isoColumn(ctx, u, 0.36, 2.4, 14, 42, bp.wallLeft, bp.wallRight);
        isoColumn(ctx, u, -0.36, 2.4, 14, 42, bp.wallLeft, bp.wallRight);
      }
      drawGableRoof(ctx, -1.48, -0.48, 1.48, 0.48, 42, 66, bp.roofLeft, bp.roofRight, bp.wallRight);
      break;
    }
    default: {
      // 9: Viaduc à Arches (4×2)
      isoShadow(ctx, 1.9, 0.9, 0.22);
      // 4 massive stone piers
      for (const u of [-1.65, -0.55, 0.55, 1.65]) {
        isoBox(ctx, u - 0.24, -0.78, u + 0.24, 0.78, 0, 42, bp.wallTop, bp.wallLeft, bp.wallRight);
      }
      // Roadway deck + parapets
      isoBox(ctx, -1.9, -0.84, 1.9, 0.84, 38, 52, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -1.9, 0.72, 1.9, 0.86, 52, 62, bp.roofLeft, bp.wallLeft, bp.roofRight);
      isoBox(ctx, -1.9, -0.86, 1.9, -0.72, 52, 62, bp.roofLeft, bp.wallLeft, bp.roofRight);
      // Warm lanterns along bridge
      for (const lu of [-1.1, 0, 1.1]) {
        const lp = iso(lu, 0.78, 69);
        ctx.fillStyle = bp.accent;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }
}

/* ============================================================================
 * 8. STATUES, ART & MONUMENTS (100 SCULPTURES & MONUMENTS)
 * ============================================================================ */
function drawMonument800(ctx: CanvasRenderingContext2D, bp: Extra800Blueprint): void {
  switch (bp.archetype) {
    case 0: {
      // Obélisque Gravé (1×1)
      isoShadow(ctx, 0.42, 0.42, 0.22);
      isoBox(ctx, -0.36, -0.36, 0.36, 0.36, 0, 12, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.22, -0.22, 0.22, 0.22, 12, 68, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawSpireRoof(ctx, 0, 0, 0.22, 0.22, 68, 92, bp.accent, bp.roofRight, true);
      break;
    }
    case 1: {
      // Pilier Cristallin (1×1)
      isoShadow(ctx, 0.38, 0.38, 0.2);
      isoBox(ctx, -0.32, -0.32, 0.32, 0.32, 0, 18, bp.wallTop, bp.wallLeft, bp.wallRight);
      const c = iso(0, 0, 48);
      ctx.fillStyle = `${bp.accent}33`;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 18, 0, Math.PI * 2);
      ctx.fill();
      // Floating faceted crystal diamond
      poly(
        ctx,
        [
          { x: c.x, y: c.y - 22 },
          { x: c.x + 10, y: c.y },
          { x: c.x, y: c.y + 18 },
          { x: c.x - 10, y: c.y },
        ],
        bp.accent,
        bp.secondary,
        1.1
      );
      ctx.strokeStyle = bp.secondary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 16, 6, 0.28, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 2: {
      // Statue Gardienne (1×1)
      isoShadow(ctx, 0.4, 0.4, 0.22);
      isoBox(ctx, -0.34, -0.34, 0.34, 0.34, 0, 18, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoColumn(ctx, 0, 0, 8, 18, 48, bp.roofLeft, bp.roofRight);
      const head = iso(0, 0, 56);
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      // Stylized sculptural wings
      poly(
        ctx,
        [
          { x: head.x - 4, y: head.y + 10 },
          { x: head.x - 20, y: head.y - 6 },
          { x: head.x - 8, y: head.y + 20 },
        ],
        bp.roofLeft
      );
      poly(
        ctx,
        [
          { x: head.x + 4, y: head.y + 10 },
          { x: head.x + 20, y: head.y - 6 },
          { x: head.x + 8, y: head.y + 20 },
        ],
        bp.roofRight
      );
      break;
    }
    case 3: {
      // Cadran & Astrolabe (2×2)
      isoShadow(ctx, 0.9, 0.9, 0.22);
      isoBox(ctx, -0.84, -0.84, 0.84, 0.84, 0, 8, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoColumn(ctx, 0, 0, 12, 8, 36, bp.wallLeft, bp.wallRight);
      const c = iso(0, 0, 58);
      ctx.strokeStyle = bp.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 24, 10, 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 24, 10, -0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c.x, c.y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = bp.secondary;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 4: {
      // Sculpture Totem (2×2)
      isoShadow(ctx, 0.88, 0.88, 0.22);
      isoBox(ctx, -0.82, -0.82, 0.82, 0.82, 0, 12, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -0.44, -0.44, 0.44, 0.44, 12, 58, bp.roofLeft, bp.wallLeft, bp.roofRight);
      drawSpireRoof(ctx, 0, 0, 0.52, 0.52, 58, 92, bp.accent, bp.roofRight, true);
      drawFoliageBlob(ctx, iso(-0.62, 0.62, 14).x, iso(-0.62, 0.62, 14).y, 8, '#2E7D32', '#66BB6A', bp.accent);
      drawFoliageBlob(ctx, iso(0.62, -0.62, 14).x, iso(0.62, -0.62, 14).y, 8, '#2E7D32', '#66BB6A', bp.accent);
      break;
    }
    case 5: {
      // Beffroi à Cloche (2×2)
      isoShadow(ctx, 0.9, 0.9, 0.22);
      isoBox(ctx, -0.85, -0.85, 0.85, 0.85, 0, 10, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const [cu, cv] of [
        [-0.66, -0.66],
        [0.66, -0.66],
        [-0.66, 0.66],
        [0.66, 0.66],
      ]) {
        isoColumn(ctx, cu, cv, 3.6, 10, 56, bp.wallLeft, bp.wallRight);
      }
      // Ornate hanging bell
      const bell = iso(0, 0, 34);
      ctx.fillStyle = bp.accent;
      ctx.beginPath();
      ctx.moveTo(bell.x - 11, bell.y + 8);
      ctx.quadraticCurveTo(bell.x - 9, bell.y - 12, bell.x, bell.y - 14);
      ctx.quadraticCurveTo(bell.x + 9, bell.y - 12, bell.x + 11, bell.y + 8);
      ctx.closePath();
      ctx.fill();
      drawSpireRoof(ctx, 0, 0, 0.95, 0.95, 56, 94, bp.roofLeft, bp.roofRight, true);
      break;
    }
    case 6: {
      // Cercle Runique (2×2)
      const c = iso(0, 0, 1);
      ctx.fillStyle = `${bp.accent}24`;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 44, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = bp.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 34, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const mu = Math.cos(ang) * 0.72;
        const mv = Math.sin(ang) * 0.72;
        isoBox(ctx, mu - 0.12, mv - 0.12, mu + 0.12, mv + 0.12, 0, 34 + (i % 2) * 10, bp.wallTop, bp.wallLeft, bp.wallRight);
      }
      break;
    }
    case 7: {
      // Colonnade Antique (3×2)
      isoShadow(ctx, 1.4, 0.9, 0.22);
      isoBox(ctx, -1.36, -0.84, 1.36, 0.84, 0, 10, bp.wallTop, bp.wallLeft, bp.wallRight);
      for (const u of [-1.1, -0.55, 0, 0.55, 1.1]) {
        isoColumn(ctx, u, 0.52, 4.5, 10, 62, bp.wallTop, bp.wallRight);
        isoColumn(ctx, u, -0.52, 4.5, 10, 62, bp.wallTop, bp.wallRight);
      }
      isoBox(ctx, -1.36, -0.78, 1.36, 0.78, 62, 74, bp.wallTop, bp.wallLeft, bp.wallRight);
      drawGableRoof(ctx, -1.4, -0.82, 1.4, 0.82, 74, 96, bp.roofLeft, bp.roofRight, bp.accent);
      break;
    }
    case 8: {
      // Rotonde des Muses (3×3)
      isoShadow(ctx, 1.35, 1.35, 0.24);
      isoColumn(ctx, 0, 0, 48, 0, 10, bp.wallTop, bp.wallRight);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        isoColumn(ctx, Math.cos(ang) * 0.92, Math.sin(ang) * 0.92, 4.8, 10, 66, bp.wallTop, bp.wallRight);
      }
      isoColumn(ctx, 0, 0, 8, 10, 44, bp.accent, bp.roofRight);
      drawGoldenDome(ctx, 0, 0, 66, 48, 56, false, [bp.wallTop, bp.roofLeft, bp.roofRight]);
      break;
    }
    default: {
      // 9: Arc de Triomphe (4×2)
      isoShadow(ctx, 1.88, 0.9, 0.24);
      isoBox(ctx, -1.8, -0.78, -0.65, 0.78, 0, 74, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, 0.65, -0.78, 1.8, 0.78, 0, 74, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -1.85, -0.82, 1.85, 0.82, 62, 96, bp.wallTop, bp.wallLeft, bp.wallRight);
      isoBox(ctx, -1.9, -0.86, 1.9, 0.86, 94, 102, bp.roofLeft, bp.accent, bp.roofRight);
      // Golden triumphal crest
      isoColumn(ctx, 0, 0, 12, 102, 122, bp.accent, bp.roofRight);
      break;
    }
  }
}

/**
 * Parametric renderer dispatching all 800 new category structures (`x8_<category>_1..100`).
 */
export function drawExtra800Structure(
  ctx: CanvasRenderingContext2D,
  structureId: StructureId
): boolean {
  const bp = EXTRA_800_BLUEPRINTS[structureId];
  if (!bp) return false;

  switch (bp.category) {
    case 'specials':
      drawSpecial800(ctx, bp);
      return true;
    case 'wonders':
      drawWonder800(ctx, bp);
      return true;
    case 'water_lakes':
      drawWater800(ctx, bp);
      return true;
    case 'gardens_farm':
      drawGarden800(ctx, bp);
      return true;
    case 'village_crafts':
      drawVillage800(ctx, bp);
      return true;
    case 'furniture_parks':
      drawPark800(ctx, bp);
      return true;
    case 'paths_walls':
      drawPathsWalls800(ctx, bp);
      return true;
    case 'monuments_art':
      drawMonument800(ctx, bp);
      return true;
  }
}
