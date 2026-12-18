import type { StructureId } from '../types/forest';
import {
  drawArchedPortal,
  drawBannerFlag,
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
 * Seamless full-tile isometric diamond slab (fills entire 1×1 tile edge-to-edge so adjacent
 * water squares fuse seamlessly into continuous lakes & rivers!).
 */
function fullWaterTile(
  ctx: CanvasRenderingContext2D,
  uHalf: number,
  vHalf: number,
  cTop: string,
  cCenter: string,
  ripples = true
): void {
  const n = iso(-uHalf, -vHalf, 0);
  const e = iso(uHalf, -vHalf, 0);
  const s = iso(uHalf, vHalf, 0);
  const w = iso(-uHalf, vHalf, 0);
  const grad = ctx.createLinearGradient(n.x, n.y, s.x, s.y);
  grad.addColorStop(0, cTop);
  grad.addColorStop(0.55, cCenter);
  grad.addColorStop(1, cTop);
  poly(ctx, [n, e, s, w], grad);

  // Delicate shore glint edge
  ctx.strokeStyle = 'rgba(224, 247, 250, 0.25)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  if (ripples) {
    const c = iso(0, 0, 0.5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x - 10 * uHalf * 2, c.y - 2);
    ctx.lineTo(c.x - 2 * uHalf * 2, c.y - 2);
    ctx.moveTo(c.x + 3 * uHalf * 2, c.y + 3);
    ctx.lineTo(c.x + 11 * uHalf * 2, c.y + 3);
    ctx.stroke();
  }
}

function drawLilyPad(ctx: CanvasRenderingContext2D, u: number, v: number, z: number, r: number, lotus?: string): void {
  const p = iso(u, v, z);
  ctx.fillStyle = '#388E3C';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.44, 0, 0.25, Math.PI * 2 - 0.25);
  ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#66BB6A';
  ctx.beginPath();
  ctx.ellipse(p.x - r * 0.12, p.y - r * 0.08, r * 0.68, r * 0.3, 0, 0.3, Math.PI * 2 - 0.3);
  ctx.fill();
  if (lotus) {
    ctx.fillStyle = lotus;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 1.8, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE082';
    ctx.beginPath();
    ctx.arc(p.x, p.y - 2.2, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGardenBed(
  ctx: CanvasRenderingContext2D,
  uHalf: number,
  vHalf: number,
  soilCol = '#5D4037',
  borderCol = '#A67B53'
): void {
  isoShadow(ctx, uHalf, vHalf, 0.2);
  isoBox(ctx, -uHalf, -vHalf, uHalf, vHalf, 0, 4.5, borderCol, '#8D6E63', '#5D4037');
  poly(
    ctx,
    [
      iso(-uHalf + 0.08, -vHalf + 0.08, 4.7),
      iso(uHalf - 0.08, -vHalf + 0.08, 4.7),
      iso(uHalf - 0.08, vHalf - 0.08, 4.7),
      iso(-uHalf + 0.08, vHalf - 0.08, 4.7),
    ],
    soilCol
  );
}

function drawCozyHouseBase(
  ctx: CanvasRenderingContext2D,
  wallTop: string,
  wallLeft: string,
  wallRight: string,
  roofLeft: string,
  roofRight: string,
  awningCol?: string,
  chimney = true
): void {
  isoShadow(ctx, 0.96, 0.96, 0.25);
  isoBox(ctx, -0.92, -0.92, 0.92, 0.92, 0, 6, '#DCE3E8', '#9BAEB8', '#6B828F');
  isoBox(ctx, -0.78, -0.78, 0.78, 0.72, 6, 46, wallTop, wallLeft, wallRight, 'rgba(45,35,28,0.22)');
  drawArchedPortal(ctx, -0.26, 0.74, 17, 13, 19, '#4E342E', '#D7B670');
  drawFacadeWindows(ctx, 'left', 0.72, [0.34], [24], 9, 11, '#FFE082', '#4E342E');
  drawFacadeWindows(ctx, 'right', 0.78, [-0.24, 0.3], [26], 8, 10, '#FFE082', '#3E2723');

  if (awningCol) {
    // Striped boutique shop awning projecting forward!
    isoBox(ctx, -0.74, 0.7, 0.74, 0.96, 30, 36, awningCol, awningCol, '#37474F');
  }

  drawSpireRoof(ctx, 0, -0.03, 0.88, 0.84, 46, 82, roofLeft, roofRight, false);
  if (chimney) {
    isoBox(ctx, 0.3, -0.45, 0.54, -0.22, 56, 86, '#ECEFF1', '#B0BEC5', '#78909C');
  }
}

/**
 * Bespoke isometric renderers for Part 1 of the +100 structures:
 *  - 18 Water, Lakes & Canals
 *  - 24 Potagers, Gardens & Farms
 *  - 20 Village Shops, Cottages & Crafts
 */
export function drawExtra100Part1(
  ctx: CanvasRenderingContext2D,
  structureId: StructureId
): boolean {
  switch (structureId) {
    // =========================================================================
    // 18 WATER, LAKES & CANALS
    // =========================================================================
    case 'water_tile_clear': {
      fullWaterTile(ctx, 0.52, 0.52, '#29B6F6', '#4FC3F7', true);
      return true;
    }
    case 'water_tile_deep': {
      fullWaterTile(ctx, 0.52, 0.52, '#0277BD', '#039BE5', true);
      return true;
    }
    case 'water_tile_sand_beach': {
      const n = iso(-0.52, -0.52, 0);
      const e = iso(0.52, -0.52, 0);
      const s = iso(0.52, 0.52, 0);
      const w = iso(-0.52, 0.52, 0);
      poly(ctx, [n, e, s, w], '#EDD6A4');
      // Tiny seashells & pebbles
      for (const [u, v, col] of [[-0.2, -0.1, '#FFF8E1'], [0.18, 0.14, '#FFAB91'], [-0.08, 0.22, '#D7CCC8']] as [number, number, string][]) {
        const p = iso(u, v, 0.5);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'water_tile_lilies': {
      fullWaterTile(ctx, 0.52, 0.52, '#039BE5', '#29B6F6', false);
      drawLilyPad(ctx, -0.22, -0.12, 0.8, 6.5, '#F8BBD0');
      drawLilyPad(ctx, 0.18, 0.16, 0.8, 5.5, '#FCE4EC');
      drawLilyPad(ctx, -0.05, 0.24, 0.8, 4.5);
      return true;
    }
    case 'water_tile_koi': {
      fullWaterTile(ctx, 0.52, 0.52, '#0288D1', '#4FC3F7', true);
      for (const [u, v, col, rot] of [[-0.16, -0.06, '#FF7043', -0.35], [0.16, 0.12, '#FFE082', 0.4], [-0.02, 0.18, '#FFFFFF', -0.1]] as [number, number, string, number][]) {
        const p = iso(u, v, 0.8);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 5.2, 1.9, rot, 0, Math.PI * 2);
        ctx.fill();
      }
      drawLilyPad(ctx, 0.25, -0.2, 0.8, 4.8);
      return true;
    }
    case 'water_tile_reeds': {
      fullWaterTile(ctx, 0.52, 0.52, '#0288D1', '#29B6F6', false);
      for (const [u, v, h] of [[-0.28, -0.12, 18], [-0.18, 0.05, 22], [-0.05, -0.2, 16], [0.16, 0.18, 19], [0.26, -0.06, 15]]) {
        const b = iso(u, v, 0.5);
        ctx.strokeStyle = '#33691E';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.quadraticCurveTo(b.x + 2, b.y - h * 0.6, b.x + 3.5, b.y - h);
        ctx.stroke();
        ctx.fillStyle = '#5D4037';
        ctx.beginPath();
        ctx.ellipse(b.x + 2.8, b.y - h * 0.78, 1.5, 3.4, 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'water_tile_rocks': {
      fullWaterTile(ctx, 0.52, 0.52, '#0288D1', '#4FC3F7', true);
      for (const [u, v, rx, ry] of [[-0.14, -0.06, 9, 5.2], [0.18, 0.1, 6.5, 3.8], [0.04, -0.22, 5.5, 3.2]]) {
        const p = iso(u, v, 2);
        ctx.fillStyle = 'rgba(225,245,254,0.55)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 1.5, rx + 2.5, ry + 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#607D8B';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#90A4AE';
        ctx.beginPath();
        ctx.ellipse(p.x - rx * 0.22, p.y - ry * 0.2, rx * 0.55, ry * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'water_tile_dock': {
      fullWaterTile(ctx, 0.52, 0.52, '#0288D1', '#29B6F6', false);
      for (const [pu, pv] of [[-0.36, -0.34], [0.36, -0.34], [-0.36, 0.34], [0.36, 0.34]]) {
        isoColumn(ctx, pu, pv, 2.2, 0, 11, '#8D6E63', '#4E342E');
      }
      isoBox(ctx, -0.44, -0.42, 0.44, 0.42, 6, 9.5, '#CFA57B', '#9E744B', '#6D4C41');
      isoColumn(ctx, 0.34, 0.32, 2.4, 9.5, 16, '#D7B670', '#8A6A2E');
      return true;
    }
    case 'water_tile_fountain_jet': {
      fullWaterTile(ctx, 0.52, 0.52, '#0288D1', '#4FC3F7', false);
      const c = iso(0, 0, 1);
      ctx.fillStyle = 'rgba(225, 245, 254, 0.78)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#E1F5FE';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x, c.y - 26);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - 24);
        ctx.quadraticCurveTo(c.x + d * 10, c.y - 28, c.x + d * 14, c.y - 2);
        ctx.stroke();
      }
      return true;
    }
    case 'water_tile_stepping': {
      fullWaterTile(ctx, 0.52, 0.52, '#0288D1', '#4FC3F7', false);
      for (const u of [-0.32, 0, 0.32]) {
        isoBox(ctx, u - 0.12, -0.14, u + 0.12, 0.14, 0, 3, '#ECEFF1', '#B0BEC5', '#78909C');
      }
      return true;
    }
    case 'water_tile_canal_stone': {
      fullWaterTile(ctx, 0.52, 0.52, '#0288D1', '#4FC3F7', true);
      isoBox(ctx, -0.5, -0.5, 0.5, -0.34, 0, 7, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.5, 0.34, 0.5, 0.5, 0, 7, '#FAF8F3', '#CFD8DC', '#90A4AE');
      return true;
    }
    case 'water_tile_cascade_mini': {
      fullWaterTile(ctx, 0.52, 0.52, '#0288D1', '#4FC3F7', false);
      isoBox(ctx, -0.44, -0.44, 0.12, -0.02, 0, 18, '#90A4AE', '#607D8B', '#455A64');
      poly(ctx, [iso(-0.18, -0.02, 16), iso(0.06, -0.02, 16), iso(0.16, 0.28, 1), iso(-0.08, 0.28, 1)], '#B3E5FC');
      const sp = iso(0.04, 0.28, 1.5);
      ctx.fillStyle = 'rgba(225,245,254,0.88)';
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, 9, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    case 'water_tile_rowboat': {
      fullWaterTile(ctx, 1.02, 0.52, '#0288D1', '#4FC3F7', true);
      const b = iso(0, 0, 2);
      ctx.fillStyle = '#5D4037';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 24, 8.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#A67B53';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y - 2, 20, 6.2, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7D5A3C';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y - 2, 16, 4.2, -0.1, 0, Math.PI * 2);
      ctx.fill();
      // Tiny golden lantern on bow
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc(b.x + 17, b.y - 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    case 'water_tile_swans': {
      fullWaterTile(ctx, 1.02, 1.02, '#0288D1', '#4FC3F7', true);
      drawLilyPad(ctx, -0.58, -0.45, 0.8, 7, '#F8BBD0');
      drawLilyPad(ctx, 0.58, 0.45, 0.8, 6.5, '#FCE4EC');
      // Two graceful white swans!
      for (const [su, sv, dir] of [[-0.2, 0.05, 1], [0.28, -0.16, -1]] as [number, number, number][]) {
        const p = iso(su, sv, 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 8.5, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(p.x + dir * 5, p.y - 1);
        ctx.quadraticCurveTo(p.x + dir * 8, p.y - 10, p.x + dir * 4, p.y - 11);
        ctx.stroke();
        ctx.fillStyle = '#FF7043';
        ctx.beginPath();
        ctx.arc(p.x + dir * 3, p.y - 10.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'water_tile_duck_pond': {
      fullWaterTile(ctx, 1.02, 1.02, '#039BE5', '#4FC3F7', true);
      for (const [u, v, col] of [[-0.25, 0.1, '#FFCA28'], [0.15, -0.1, '#FFF59D'], [0.35, 0.18, '#FFD54F']] as [number, number, string][]) {
        const p = iso(u, v, 2);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 5, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x + 3.5, p.y - 3.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      drawLilyPad(ctx, -0.6, -0.5, 0.8, 7.5);
      drawLilyPad(ctx, 0.55, -0.45, 0.8, 6);
      return true;
    }
    case 'water_tile_island_palm': {
      fullWaterTile(ctx, 1.02, 1.02, '#0288D1', '#4DD0E1', true);
      const c = iso(0, 0, 2);
      ctx.fillStyle = '#EDD6A4';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 32, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Mini curved palm trunk + tropical fronds
      ctx.strokeStyle = '#795548';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(c.x - 4, c.y);
      ctx.quadraticCurveTo(c.x - 10, c.y - 22, c.x + 4, c.y - 38);
      ctx.stroke();
      for (const ang of [-2.4, -1.5, -0.6, 0.2, 0.9]) {
        ctx.strokeStyle = '#43A047';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(c.x + 4, c.y - 38);
        ctx.quadraticCurveTo(c.x + 4 + Math.cos(ang) * 14, c.y - 44 + Math.sin(ang) * 6, c.x + 4 + Math.cos(ang) * 24, c.y - 30 + Math.sin(ang) * 12);
        ctx.stroke();
      }
      return true;
    }
    case 'water_tile_hot_spring': {
      isoShadow(ctx, 0.95, 0.95, 0.22);
      const c = iso(0, 0, 2);
      ctx.fillStyle = '#546E7A';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 48, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4DD0E1';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 39, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rising thermal steam cloud
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.beginPath();
      ctx.ellipse(c.x - 8, c.y - 12, 14, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 10, c.y - 18, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Surrounding volcanic rocks & bamboo spout
      for (const [u, v, r] of [[-0.68, -0.4, 9], [0.62, -0.45, 8], [-0.55, 0.55, 7], [0.65, 0.4, 8.5]]) {
        const p = iso(u, v, 4);
        ctx.fillStyle = '#455A64';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, r, r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      isoBox(ctx, -0.68, -0.68, -0.52, -0.52, 4, 24, '#8BC34A', '#689F38', '#33691E');
      return true;
    }
    case 'water_tile_water_gazebo': {
      fullWaterTile(ctx, 1.02, 1.02, '#0288D1', '#4FC3F7', true);
      for (const [u, v] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]]) {
        isoColumn(ctx, u, v, 3, 0, 44, '#A67B53', '#5D4037');
      }
      isoBox(ctx, -0.74, -0.74, 0.74, 0.74, 7, 11, '#CFA57B', '#9E744B', '#6D4C41');
      drawSpireRoof(ctx, 0, 0, 0.88, 0.88, 44, 78, '#3B526B', '#1F2F42', true);
      return true;
    }

    // =========================================================================
    // 24 POTAGERS, GARDENS & FARMS
    // =========================================================================
    case 'veg_carrots': {
      drawGardenBed(ctx, 0.44, 0.44);
      for (const u of [-0.22, 0, 0.22]) {
        for (const v of [-0.2, 0.05, 0.24]) {
          const p = iso(u, v, 6);
          ctx.fillStyle = '#FF7043';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#43A047';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y - 3.5, 3, 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }
    case 'veg_tomatoes': {
      drawGardenBed(ctx, 0.44, 0.44);
      for (const [u, v] of [[-0.22, -0.14], [0.18, -0.18], [-0.14, 0.2], [0.22, 0.18]]) {
        isoColumn(ctx, u, v, 1.1, 4.5, 22, '#A67B53', '#6D4C41');
        const p = iso(u, v, 15);
        drawFoliageBlob(ctx, p.x, p.y, 6, '#2E7D32', '#66BB6A', '#EF5350');
      }
      return true;
    }
    case 'veg_strawberries': {
      drawGardenBed(ctx, 0.44, 0.44);
      for (const u of [-0.22, 0.02, 0.24]) {
        for (const v of [-0.18, 0.16]) {
          const p = iso(u, v, 7);
          drawFoliageBlob(ctx, p.x, p.y, 5.5, '#2E7D32', '#7CB342', '#EC407A');
        }
      }
      return true;
    }
    case 'veg_herbs': {
      drawGardenBed(ctx, 0.44, 0.44);
      const cols: [number, number, string, string][] = [
        [-0.2, -0.18, '#2E7D32', '#66BB6A'],
        [0.2, -0.18, '#00897B', '#4DB6AC'],
        [-0.2, 0.18, '#558B2F', '#AED581'],
        [0.2, 0.18, '#388E3C', '#9575CD'],
      ];
      for (const [u, v, c1, c2] of cols) {
        const p = iso(u, v, 8);
        drawFoliageBlob(ctx, p.x, p.y, 6.2, c1, c2);
      }
      return true;
    }
    case 'veg_tulips': {
      drawGardenBed(ctx, 0.44, 0.44, '#4E342E', '#CFD8DC');
      const tc = ['#FF7043', '#FFE082', '#F06292', '#FFCA28'];
      let idx = 0;
      for (const u of [-0.24, 0, 0.24]) {
        for (const v of [-0.2, 0.04, 0.24]) {
          const p = iso(u, v, 10);
          ctx.strokeStyle = '#388E3C';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + 5);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.fillStyle = tc[idx++ % tc.length];
          ctx.beginPath();
          ctx.arc(p.x, p.y - 1, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }
    case 'veg_pumpkins': {
      drawGardenBed(ctx, 0.92, 0.44);
      for (const [u, v, r] of [[-0.55, 0, 6.2], [0, -0.08, 7.2], [0.52, 0.08, 6.5]]) {
        const p = iso(u, v, 8);
        ctx.fillStyle = '#E65100';
        ctx.beginPath();
        ctx.ellipse(p.x + 1, p.y + 1, r, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FB8C00';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, r * 0.88, r * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#33691E';
        ctx.fillRect(p.x - 1, p.y - r * 0.85, 2.2, 3.5);
      }
      return true;
    }
    case 'veg_lavender': {
      drawGardenBed(ctx, 0.92, 0.44, '#6D4C41', '#D7C4A3');
      for (const v of [-0.22, 0, 0.22]) {
        for (let u = -0.72; u <= 0.74; u += 0.28) {
          const p = iso(u, v, 10);
          drawFoliageBlob(ctx, p.x, p.y, 5.2, '#5E35B1', '#B39DDB', '#EDE7F6');
        }
      }
      return true;
    }
    case 'veg_roses': {
      drawGardenBed(ctx, 0.92, 0.44, '#4E342E', '#ECEFF1');
      for (let u = -0.68; u <= 0.7; u += 0.34) {
        const p = iso(u, 0, 10);
        drawFoliageBlob(ctx, p.x, p.y, 7.2, '#1B5E20', '#43A047', '#F06292');
      }
      return true;
    }
    case 'veg_sunflowers': {
      drawGardenBed(ctx, 0.94, 0.94);
      for (const u of [-0.55, 0, 0.55]) {
        for (const v of [-0.55, 0, 0.55]) {
          const b = iso(u, v, 5);
          ctx.strokeStyle = '#388E3C';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x, b.y - 20);
          ctx.stroke();
          ctx.fillStyle = '#FDD835';
          ctx.beginPath();
          ctx.arc(b.x, b.y - 21, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#4E342E';
          ctx.beginPath();
          ctx.arc(b.x, b.y - 21, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }
    case 'veg_wheat': {
      drawGardenBed(ctx, 0.94, 0.94, '#8D6E63', '#A67B53');
      for (let u = -0.74; u <= 0.76; u += 0.25) {
        for (let v = -0.72; v <= 0.74; v += 0.34) {
          const b = iso(u, v, 5);
          ctx.strokeStyle = '#FBC02D';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x + 2, b.y - 14);
          ctx.stroke();
          ctx.fillStyle = '#FFE082';
          ctx.beginPath();
          ctx.ellipse(b.x + 2.2, b.y - 15, 2, 4.2, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }
    case 'farm_beehives': {
      isoShadow(ctx, 0.44, 0.44, 0.22);
      isoBox(ctx, -0.36, -0.28, -0.04, 0.06, 0, 19, '#FFF59D', '#FFD54F', '#FBC02D');
      isoBox(ctx, 0.06, -0.06, 0.38, 0.28, 0, 17, '#FFCCBC', '#FFAB91', '#FF8A65');
      const fl = iso(-0.18, 0.28, 5);
      drawFoliageBlob(ctx, fl.x, fl.y, 6, '#2E7D32', '#8BC34A', '#FFE082');
      return true;
    }
    case 'farm_scarecrow': {
      isoShadow(ctx, 0.36, 0.36, 0.22);
      isoColumn(ctx, 0, 0, 2, 0, 32, '#8D6E63', '#4E342E');
      isoBox(ctx, -0.32, -0.04, 0.32, 0.04, 20, 23, '#A67B53', '#8D6E63', '#5D4037');
      isoBox(ctx, -0.14, -0.1, 0.14, 0.1, 13, 25, '#3B6EA5', '#2C5480', '#1D3A59');
      const head = iso(0, 0, 30);
      ctx.fillStyle = '#FFE0B2';
      ctx.beginPath();
      ctx.arc(head.x, head.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E6C27A';
      ctx.beginPath();
      ctx.ellipse(head.x, head.y - 3, 9, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    case 'farm_compost_shed': {
      isoShadow(ctx, 0.44, 0.44, 0.24);
      isoBox(ctx, -0.38, -0.36, 0.38, 0.36, 0, 26, '#B68A62', '#8D6E63', '#5D4037');
      drawArchedPortal(ctx, 0, 0.38, 10, 10, 16, '#4E342E', '#D7B670');
      drawSpireRoof(ctx, 0, 0, 0.46, 0.44, 26, 44, '#558B2F', '#33691E', false);
      return true;
    }
    case 'farm_wheelbarrow': {
      isoShadow(ctx, 0.4, 0.32, 0.2);
      isoBox(ctx, -0.26, -0.18, 0.2, 0.18, 5, 13, '#A67B53', '#8D6E63', '#5D4037');
      const wh = iso(0.28, 0, 5);
      ctx.strokeStyle = '#4E342E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(wh.x, wh.y, 4.8, 0, Math.PI * 2);
      ctx.stroke();
      const fl = iso(-0.04, 0, 15);
      drawFoliageBlob(ctx, fl.x, fl.y, 8, '#2E7D32', '#66BB6A', '#F48FB1');
      return true;
    }
    case 'farm_berry_bushes': {
      isoShadow(ctx, 0.44, 0.44, 0.2);
      for (const [u, v, r] of [[-0.18, -0.1, 8.5], [0.18, -0.06, 8], [0, 0.16, 9]]) {
        const p = iso(u, v, 8);
        drawFoliageBlob(ctx, p.x, p.y, r, '#1B5E20', '#43A047', '#E91E63');
      }
      return true;
    }
    case 'farm_mushroom_log': {
      isoShadow(ctx, 0.44, 0.34, 0.22);
      isoBox(ctx, -0.36, -0.14, 0.36, 0.14, 0, 9, '#795548', '#5D4037', '#3E2723');
      for (const [u, v, z, col] of [[-0.2, 0, 12, '#EF5350'], [0.06, 0.08, 14, '#FF7043'], [0.24, -0.04, 11, '#FFE082']] as [number, number, number, string][]) {
        const p = iso(u, v, z);
        ctx.fillStyle = '#FAF8F3';
        ctx.fillRect(p.x - 1.5, p.y, 3, 5);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, Math.PI, 0);
        ctx.fill();
      }
      return true;
    }
    case 'farm_chicken_coop': {
      isoShadow(ctx, 0.92, 0.45, 0.22);
      isoBox(ctx, -0.88, -0.38, -0.06, 0.36, 6, 28, '#C69769', '#A1744B', '#6D4C41');
      drawSpireRoof(ctx, -0.47, -0.01, 0.48, 0.44, 28, 46, '#C62828', '#8E0000', false);
      // Little fenced chicken run with white hens
      isoBox(ctx, -0.04, -0.36, 0.88, 0.36, 0, 3, '#E6D4B4', '#C4B090', '#9E8C70');
      for (const [u, v] of [[0.24, 0.05], [0.58, -0.08]]) {
        const p = iso(u, v, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 4.5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EF5350';
        ctx.beginPath();
        ctx.arc(p.x + 3.5, p.y - 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'farm_greenhouse_mini': {
      isoShadow(ctx, 0.94, 0.45, 0.22);
      isoBox(ctx, -0.88, -0.38, 0.88, 0.38, 0, 6, '#ECEFF1', '#B0BEC5', '#78909C');
      isoBox(ctx, -0.84, -0.34, 0.84, 0.34, 6, 26, 'rgba(224,247,250,0.65)', 'rgba(128,222,234,0.52)', 'rgba(77,208,225,0.42)', '#FFFFFF');
      drawSpireRoof(ctx, 0, 0, 0.88, 0.38, 26, 40, 'rgba(224,247,250,0.75)', 'rgba(128,222,234,0.55)', false);
      return true;
    }
    case 'farm_orchard_trellis': {
      drawGardenBed(ctx, 0.92, 0.4, '#5D4037', '#8D6E63');
      for (const u of [-0.55, 0, 0.55]) {
        isoColumn(ctx, u, 0, 1.5, 4, 28, '#6D4C41', '#4E342E');
        const p = iso(u, 0, 22);
        drawFoliageBlob(ctx, p.x, p.y, 9.5, '#2E7D32', '#66BB6A', '#EF5350');
      }
      return true;
    }
    case 'farm_flower_arch': {
      isoShadow(ctx, 0.92, 0.4, 0.2);
      isoColumn(ctx, -0.72, 0, 3.2, 0, 42, '#37474F', '#1C262B');
      isoColumn(ctx, 0.72, 0, 3.2, 0, 42, '#37474F', '#1C262B');
      for (let t = 0; t <= 6; t++) {
        const u = -0.72 + (t / 6) * 1.44;
        const z = 42 + Math.sin((t / 6) * Math.PI) * 18;
        const p = iso(u, 0, z);
        drawFoliageBlob(ctx, p.x, p.y, 7.5, '#2E7D32', '#66BB6A', t % 2 === 0 ? '#F48FB1' : '#FFF59D');
      }
      return true;
    }
    case 'farm_pergola_wisteria': {
      isoShadow(ctx, 0.94, 0.94, 0.22);
      isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 0, 4, '#EFE4CE', '#CDBEA2', '#A8977B');
      for (const [u, v] of [[-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]]) {
        isoColumn(ctx, u, v, 3.2, 4, 48, '#A67B53', '#5D4037');
      }
      isoBox(ctx, -0.84, -0.84, 0.84, 0.84, 48, 52, '#8D6E63', '#6D4C41', '#4E342E');
      for (const [u, v] of [[-0.5, -0.3], [0.4, -0.4], [-0.2, 0.5], [0.5, 0.3], [0, 0]]) {
        const p = iso(u, v, 53);
        drawFoliageBlob(ctx, p.x, p.y, 12, '#6A1B9A', '#CE93D8', '#F3E5F5');
      }
      return true;
    }
    case 'farm_zen_sand': {
      isoShadow(ctx, 0.94, 0.94, 0.2);
      isoBox(ctx, -0.92, -0.92, 0.92, 0.92, 0, 4, '#6D4C41', '#5D4037', '#3E2723');
      poly(ctx, [iso(-0.84, -0.84, 4.3), iso(0.84, -0.84, 4.3), iso(0.84, 0.84, 4.3), iso(-0.84, 0.84, 4.3)], '#F2F4F6');
      // Zen raked concentric ripples around stones
      const c = iso(-0.22, -0.1, 4.6);
      ctx.strokeStyle = 'rgba(144, 164, 174, 0.65)';
      ctx.lineWidth = 1.1;
      for (const r of [12, 18, 24]) {
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, r, r * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      isoBox(ctx, -0.32, -0.2, -0.1, 0.02, 4.5, 16, '#90A4AE', '#607D8B', '#455A64');
      isoBox(ctx, 0.28, 0.16, 0.48, 0.34, 4.5, 12, '#90A4AE', '#607D8B', '#455A64');
      return true;
    }
    case 'farm_silo': {
      isoShadow(ctx, 0.9, 0.9, 0.25);
      isoBox(ctx, -0.82, -0.82, 0.82, 0.82, 0, 8, '#CFD8DC', '#90A4AE', '#607D8B');
      isoColumn(ctx, 0, 0, 26, 8, 96, '#D4A87B', '#8D6E63');
      drawGoldenDome(ctx, 0, 0, 96, 27, 26, false, ['#FFFFFF', '#CFD8DC', '#78909C']);
      return true;
    }
    case 'farm_barn': {
      isoShadow(ctx, 1.44, 1.44, 0.26);
      isoBox(ctx, -1.36, -1.36, 1.36, 1.36, 0, 8, '#CFD8DC', '#90A4AE', '#607D8B');
      isoBox(ctx, -1.2, -1.12, 1.2, 1.12, 8, 62, '#EF5350', '#D32F2F', '#9A1414', '#FFFFFF');
      drawArchedPortal(ctx, 0, 1.14, 26, 26, 34, '#B71C1C', '#FFFFFF');
      drawFacadeWindows(ctx, 'left', 1.12, [-0.72, 0.72], [42], 9, 10, '#FFE082', '#FFFFFF');
      drawSpireRoof(ctx, 0, 0, 1.34, 1.26, 62, 118, '#546E7A', '#263238', true, '#FFE082');
      return true;
    }

    // =========================================================================
    // 20 VILLAGE SHOPS, COTTAGES & CRAFTS
    // =========================================================================
    case 'shop_bakery': {
      drawCozyHouseBase(ctx, '#FFF8E1', '#F5E6C8', '#D7C29E', '#D47348', '#964725', '#FFB74D', true);
      return true;
    }
    case 'shop_cafe': {
      drawCozyHouseBase(ctx, '#FAF7F0', '#ECE3D3', '#C8BDA9', '#3B526B', '#1F3042', '#C62828', true);
      // Tiny outdoor bistro umbrella on right front
      isoColumn(ctx, 0.82, 0.78, 1.2, 6, 22, '#5D4037', '#3E2723');
      drawGoldenDome(ctx, 0.82, 0.78, 22, 11, 7, false, ['#FFFDF7', '#EF5350', '#B71C1C']);
      return true;
    }
    case 'shop_bookshop': {
      drawCozyHouseBase(ctx, '#E8F5E9', '#388E3C', '#1B5E20', '#5D4037', '#3E2723', '#C5A059', true);
      return true;
    }
    case 'shop_florist': {
      drawCozyHouseBase(ctx, '#FCE4EC', '#F8BBD0', '#EC407A', '#558B2F', '#33691E', '#FFFFFF', false);
      for (const u of [-0.55, 0, 0.55]) {
        const p = iso(u, 0.88, 11);
        drawFoliageBlob(ctx, p.x, p.y, 6, '#2E7D32', '#66BB6A', '#FFE082');
      }
      return true;
    }
    case 'shop_atelier': {
      drawCozyHouseBase(ctx, '#FAF7F0', '#DCE3E8', '#9EB0BA', '#42A5F5', '#1565C0', '#80DEEA', false);
      return true;
    }
    case 'shop_blacksmith': {
      drawCozyHouseBase(ctx, '#90A4AE', '#607D8B', '#37474F', '#455A64', '#263238', '#FF7043', true);
      const embers = iso(0.75, 0.65, 10);
      ctx.fillStyle = '#FF6F00';
      ctx.beginPath();
      ctx.arc(embers.x, embers.y, 5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    case 'shop_pottery': {
      drawCozyHouseBase(ctx, '#FAF0DC', '#E8D2A6', '#C9AE7A', '#D47348', '#8F4526', '#E6C98B', true);
      return true;
    }
    case 'shop_music_luthier': {
      drawCozyHouseBase(ctx, '#EFE4CE', '#C49A71', '#8D6E63', '#4E342E', '#2B1B17', '#D7B670', true);
      return true;
    }
    case 'shop_tea_house_mini': {
      drawCozyHouseBase(ctx, '#E0F2F1', '#B2DFDB', '#80CBC4', '#37474F', '#1C262B', '#F8BBD0', false);
      return true;
    }
    case 'shop_tavern': {
      isoShadow(ctx, 1.44, 0.96, 0.25);
      isoBox(ctx, -1.36, -0.9, 1.36, 0.9, 0, 6, '#CFD8DC', '#90A4AE', '#607D8B');
      isoBox(ctx, -1.24, -0.78, 1.24, 0.72, 6, 52, '#FAF0DC', '#E0CEAE', '#B8A27E', '#5D4037');
      drawArchedPortal(ctx, 0, 0.74, 18, 16, 22, '#4E342E', '#D7B670');
      drawFacadeWindows(ctx, 'left', 0.72, [-0.75, 0.75], [22, 40], 8, 10, '#FFE082', '#4E342E');
      drawSpireRoof(ctx, 0, -0.02, 1.38, 0.88, 52, 96, '#7D4E2A', '#4E2E17', false);
      isoBox(ctx, 0.65, -0.45, 0.92, -0.18, 66, 98, '#ECEFF1', '#B0BEC5', '#78909C');
      return true;
    }
    case 'home_cottage': {
      drawCozyHouseBase(ctx, '#FFFDF7', '#EFE6D5', '#CFC2AA', '#E6C27A', '#B59048', undefined, true);
      return true;
    }
    case 'home_stone_house': {
      drawCozyHouseBase(ctx, '#FAF8F3', '#DCE3E8', '#A5B6C0', '#C86D44', '#8F4526', '#64B5F6', true);
      return true;
    }
    case 'home_timber_house': {
      drawCozyHouseBase(ctx, '#FAF7F0', '#EFE4CE', '#CBBFA8', '#3B526B', '#1F3042', '#A67B53', true);
      return true;
    }
    case 'home_fisherman': {
      drawCozyHouseBase(ctx, '#E1F5FE', '#81D4FA', '#0288D1', '#455A64', '#263238', '#FFFFFF', true);
      return true;
    }
    case 'home_wood_cabin': {
      drawCozyHouseBase(ctx, '#C49A71', '#9E744B', '#6D4C41', '#5D4037', '#3E2723', undefined, true);
      return true;
    }
    case 'home_yurt': {
      isoShadow(ctx, 0.9, 0.9, 0.24);
      isoBox(ctx, -0.84, -0.84, 0.84, 0.84, 0, 5, '#D7C4A3', '#B8A07E', '#947E5E');
      isoColumn(ctx, 0, 0, 32, 5, 30, '#FFFDF7', '#DCD7CC');
      drawArchedPortal(ctx, 0, 0.56, 15, 13, 18, '#00897B', '#FFE082');
      drawGoldenDome(ctx, 0, 0, 30, 34, 24, false, ['#FFFDF7', '#E6C98B', '#B89143']);
      return true;
    }
    case 'home_glamping': {
      isoShadow(ctx, 0.94, 0.94, 0.24);
      isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 0, 6, '#C49A71', '#8D6E63', '#5D4037');
      drawSpireRoof(ctx, 0, 0, 0.78, 0.78, 6, 56, '#FFFDF7', '#DFD8CA', true, '#FFE082');
      drawArchedPortal(ctx, 0, 0.78, 17, 15, 22, '#263238', '#FFE082');
      return true;
    }
    case 'home_caravan': {
      isoShadow(ctx, 0.9, 0.44, 0.22);
      isoBox(ctx, -0.78, -0.34, 0.78, 0.34, 8, 34, '#AB47BC', '#8E24AA', '#4A148C');
      isoBox(ctx, -0.84, -0.38, 0.84, 0.38, 34, 41, '#FFE082', '#C5A059', '#8A6A2E');
      drawFacadeWindows(ctx, 'left', 0.34, [-0.36, 0.24], [22], 8, 9, '#FFF59D', '#FFE082');
      for (const wu of [-0.46, 0.46]) {
        const w = iso(wu, 0.36, 7);
        ctx.strokeStyle = '#C5A059';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(w.x, w.y, 6.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      return true;
    }
    case 'home_tree_stump': {
      isoShadow(ctx, 0.92, 0.92, 0.24);
      isoColumn(ctx, 0, 0, 32, 0, 42, '#795548', '#4E342E');
      drawArchedPortal(ctx, 0, 0.56, 15, 14, 18, '#FFE082', '#5D4037');
      for (const [u, v, r] of [[-0.4, -0.2, 16], [0.4, -0.1, 15], [0, 0.1, 18]]) {
        const p = iso(u, v, 46);
        drawFoliageBlob(ctx, p.x, p.y, r, '#2E7D32', '#8BC34A', '#EF5350');
      }
      return true;
    }
    case 'home_dovecote': {
      isoShadow(ctx, 0.42, 0.42, 0.24);
      isoColumn(ctx, 0, 0, 14, 0, 46, '#FAF8F3', '#9BAEB8');
      drawSpireRoof(ctx, 0, 0, 0.38, 0.38, 46, 72, '#3B526B', '#1F3042', true);
      const pk = iso(0, 0, 74);
      drawBannerFlag(ctx, pk.x, pk.y, '#C5A059', '#FFF5CC', 9);
      return true;
    }

    default:
      return false;
  }
}
