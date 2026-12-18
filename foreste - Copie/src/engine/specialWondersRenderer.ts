import type { StructureId } from '../types/forest';
import {
  drawArchedPortal,
  drawBannerFlag,
  drawCrenellations,
  drawFacadeWindows,
  drawFoliageBlob,
  drawGoldenDome,
  drawMasonryCourses,
  drawSpireRoof,
  iso,
  isoBox,
  isoColumn,
  isoShadow,
  poly,
} from './megaStructuresRenderer';

function greenery(
  ctx: CanvasRenderingContext2D,
  u: number,
  v: number,
  z: number,
  r: number,
  c1 = '#2E7D32',
  c2 = '#66BB6A',
  flower?: string
): void {
  const p = iso(u, v, z);
  drawFoliageBlob(ctx, p.x, p.y, r, c1, c2, flower);
}

export function isSpecialWonder(id: StructureId): boolean {
  return id.startsWith('special_');
}

/**
 * Diorama-grade isometric renderers for all 10 colossal 20×20 Special Monuments (> 7h each on 5 levels!).
 * Footprint coordinate range: u ∈ [-10..+10], v ∈ [-10..+10].
 */
export function drawSpecialWonderVector(
  ctx: CanvasRenderingContext2D,
  structureId: StructureId
): void {
  switch (structureId) {
    // 1. CITÉ FLOTTANTE D'ATLANTIS (20×20 — concentric marble canals, 12 crystal temples & luminous spire!)
    case 'special_atlantis': {
      isoShadow(ctx, 9.85, 9.85, 0.28);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 14, '#F2F5F7', '#B8C6CE', '#7D929E');
      poly(ctx, [iso(-9.15, -9.15, 14.5), iso(9.15, -9.15, 14.5), iso(9.15, 9.15, 14.5), iso(-9.15, 9.15, 14.5)], '#0277BD');

      const c0 = iso(0, 0, 15);
      // Concentric glowing Atlantean lagoon rings & sculpted white marble ring island
      ctx.fillStyle = '#FAF8F3';
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 415, 128, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#C5A059';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#29B6F6';
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 316, 98, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 247, 250, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 265, 82, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Four grand golden arched causeway bridges with glowing cyan canal lanterns
      isoBox(ctx, -1.15, -9.55, 1.15, 9.55, 14, 26, '#FFFDF7', '#E6C98B', '#C5A059');
      isoBox(ctx, -9.55, -1.15, 9.55, 1.15, 14, 26, '#FFFDF7', '#E6C98B', '#C5A059');

      // 8 Atlantean marble sanctuary towers crowned with ribbed crystal domes
      for (const [pu, pv] of [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.6], [5.6, 5.6], [-7.5, 0], [7.5, 0], [0, -7.5], [0, 7.5]]) {
        isoColumn(ctx, pu, pv, 15, 20, 140, '#FFFFFF', '#90A4AE');
        drawGoldenDome(ctx, pu, pv, 140, 18, 24, true);
      }

      // Elevated concentric marble acropolis with glowing cyan arched galleries!
      isoBox(ctx, -4.5, -4.5, 4.5, 4.5, 15, 70, '#FAF8F3', '#DFE6EB', '#9EB0BA');
      drawFacadeWindows(ctx, 'left', 4.5, [-3.0, -1.5, 0, 1.5, 3.0], [44], 10, 22, '#4DD0E1', '#546E7A');
      drawFacadeWindows(ctx, 'right', 4.5, [-3.0, -1.5, 0, 1.5, 3.0], [44], 10, 22, '#4DD0E1', '#455A64');
      isoBox(ctx, -4.6, -4.6, 4.6, 4.6, 66, 72, '#F0D594', '#C5A059', '#94702E');

      isoBox(ctx, -2.9, -2.9, 2.9, 2.9, 72, 134, '#FFFFFF', '#D5DFE5', '#95A9B5');
      drawFacadeWindows(ctx, 'left', 2.9, [-1.6, 0, 1.6], [104], 10, 24, '#FFE082', '#455A64');
      drawFacadeWindows(ctx, 'right', 2.9, [-1.6, 0, 1.6], [104], 10, 24, '#FFE082', '#37474F');

      // Luminous Atlantean Zenith Crystal Spire + aura!
      const top = iso(0, 0, 265);
      const aura = ctx.createRadialGradient(top.x, top.y, 14, top.x, top.y, 165);
      aura.addColorStop(0, 'rgba(128, 222, 234, 0.65)');
      aura.addColorStop(0.55, 'rgba(255, 224, 130, 0.22)');
      aura.addColorStop(1, 'rgba(77, 208, 225, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(top.x, top.y, 165, 0, Math.PI * 2);
      ctx.fill();
      drawSpireRoof(ctx, 0, 0, 1.9, 1.9, 134, 372, '#B2EBF2', '#00838F', true);
      break;
    }

    // 2. CAPITOLE IMPÉRIAL DE LUMIÈRE (20×20 — grand colonnade, pediment, mirror basin & 3 golden domes!)
    case 'special_capitol': {
      isoShadow(ctx, 9.85, 9.85, 0.28);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 16, '#FAF7F0', '#DBD4C6', '#B3ACA0');
      // Triumphal reflecting basin with golden fountain jets & formal flowering gardens
      isoBox(ctx, -2.25, 2.1, 2.25, 9.25, 16, 22, '#4FC3F7', '#CFD8DC', '#90A4AE', '#C5A059');
      poly(ctx, [iso(-1.85, 2.4, 22.4), iso(1.85, 2.4, 22.4), iso(1.85, 8.9, 22.4), iso(-1.85, 8.9, 22.4)], '#81D4FA');
      for (const fv of [4.2, 6.8]) {
        isoColumn(ctx, 0, fv, 7, 22, 34, '#FFF8E1', '#C5A059');
      }
      for (const gu of [-6.0, 6.0]) {
        isoBox(ctx, gu - 2.65, 2.55, gu + 2.65, 8.65, 16, 20, '#81BE44', '#558B2F', '#33691E');
        greenery(ctx, gu - 1.1, 4.4, 28, 20, '#2E7D32', '#7CB342', '#F8BBD0');
        greenery(ctx, gu + 1.1, 6.6, 28, 20, '#2E7D32', '#7CB342', '#FFE082');
      }
      // Monumental neoclassical Capitol wings with double rows of illuminated arched windows!
      isoBox(ctx, -8.85, -5.85, 8.85, 1.85, 16, 138, '#FFFDF7', '#EAE3D5', '#C2B9A8');
      drawMasonryCourses(ctx, -8.85, -5.85, 8.85, 1.85, 16, 134, 20);
      drawFacadeWindows(ctx, 'left', 1.85, [-7.5, -6.2, -4.9, -3.6, 3.6, 4.9, 6.2, 7.5], [52, 98], 10, 22, '#FFE082', '#5D4037');
      drawFacadeWindows(ctx, 'right', 8.85, [-4.4, -2.8, -1.2, 0.4], [52, 98], 10, 22, '#FFE082', '#4E342E');
      drawArchedPortal(ctx, 0, 1.9, 44, 34, 52, '#4E342E', '#FFE082');

      for (let u = -7.8; u <= 7.85; u += 1.2) {
        isoColumn(ctx, u, 2.2, 6.8, 16, 136, '#FFFFFF', '#A5B6C0');
      }
      isoBox(ctx, -9.05, -6.05, 9.05, 2.35, 134, 148, '#F2D896', '#C5A059', '#94702E');

      // Central grand triangular classical pediment above the front portico!
      const pL = iso(-3.2, 2.38, 148);
      const pR = iso(3.2, 2.38, 148);
      const pT = iso(0, 2.38, 188);
      poly(ctx, [pL, pR, pT], '#FFFDF7', '#C5A059', 2.8);

      // Colossal central gilded Capitol dome + flanking pearl domes!
      isoColumn(ctx, 0, -2.0, 122, 148, 218, '#FAF8F3', '#A5B6C0');
      drawGoldenDome(ctx, 0, -2.0, 218, 126, 148, false);
      drawGoldenDome(ctx, -6.3, -2.0, 148, 50, 58, false, ['#FFFFFF', '#DCE3E8', '#90A4AE']);
      drawGoldenDome(ctx, 6.3, -2.0, 148, 50, 58, false, ['#FFFFFF', '#DCE3E8', '#90A4AE']);
      break;
    }

    // 3. FORTERESSE DES NUAGES & REMPARTS (20×20 — full crenellated ramparts, 8 banner towers & sky keep!)
    case 'special_sky_fortress': {
      isoShadow(ctx, 9.85, 9.85, 0.3);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 12, '#29B6F6', '#546E7A', '#37474F');
      isoBox(ctx, -8.65, -8.65, 8.65, 8.65, 12, 34, '#DDE4E8', '#9BAEB8', '#6B828F');
      // Outer masonry curtain walls with real battlements!
      isoBox(ctx, -8.25, -8.25, 8.25, -7.25, 34, 110, '#F2F5F7', '#B8C6CE', '#7D929E');
      isoBox(ctx, -8.25, 7.25, 8.25, 8.25, 34, 104, '#F2F5F7', '#D5DFE5', '#95A9B5');
      isoBox(ctx, -8.25, -7.25, -7.25, 7.25, 34, 104, '#F2F5F7', '#B8C6CE', '#7D929E');
      isoBox(ctx, 7.25, -7.25, 8.25, 7.25, 34, 104, '#F2F5F7', '#B8C6CE', '#7D929E');
      drawMasonryCourses(ctx, -8.25, 7.25, 8.25, 8.25, 34, 104, 16);
      drawMasonryCourses(ctx, 7.25, -7.25, 8.25, 7.25, 34, 104, 16);
      drawCrenellations(ctx, -8.1, -8.1, 8.1, 8.25, 104, 8, 0.9);

      // Fortified main drawbridge crossing moat + arched iron gatehouse
      isoBox(ctx, -1.1, 8.25, 1.1, 9.78, 10, 20, '#B68A62', '#8D6E63', '#5D4037');
      drawArchedPortal(ctx, 0, 8.28, 54, 38, 48, '#2B1B17', '#E6C98B');

      // 8 soaring cylindrical battlements with navy slate roofs & fluttering heraldic flags!
      const wallTowers: [number, number][] = [
        [-8.05, -8.05], [8.05, -8.05], [-8.05, 8.05], [8.05, 8.05],
        [0, -8.05], [-8.05, 0], [8.05, 0],
      ];
      for (const [tu, tv] of wallTowers) {
        isoColumn(ctx, tu, tv, 24, 34, 170, '#FAF8F3', '#8FA2AE');
        drawSpireRoof(ctx, tu, tv, 1.1, 1.1, 168, 238, '#365478', '#1A2B40', true, '#1E88E5');
      }

      // Towering inner Royal Citadel & glowing stained-glass Keep reaching z = 392px!
      isoBox(ctx, -4.65, -4.65, 4.65, 4.65, 34, 150, '#FAF8F3', '#DFE6EB', '#9EB0BA');
      drawFacadeWindows(ctx, 'left', 4.65, [-2.8, -1.0, 1.0, 2.8], [86, 122], 10, 20, '#FFE082', '#37474F');
      drawFacadeWindows(ctx, 'right', 4.65, [-2.8, -1.0, 1.0, 2.8], [86, 122], 10, 20, '#FFE082', '#263238');
      drawCrenellations(ctx, -4.6, -4.6, 4.6, 4.65, 150, 7, 0.85);

      isoBox(ctx, -2.85, -2.85, 2.85, 2.85, 150, 272, '#FFFFFF', '#E4EAEE', '#A5B6C0');
      drawFacadeWindows(ctx, 'left', 2.85, [-1.4, 0, 1.4], [192, 234], 11, 24, '#FFE082', '#263238');
      drawFacadeWindows(ctx, 'right', 2.85, [-1.4, 0, 1.4], [192, 234], 11, 24, '#FFE082', '#1C262B');
      isoBox(ctx, -3.0, -3.0, 3.0, 3.0, 266, 276, '#F0D594', '#C5A059', '#94702E');
      drawSpireRoof(ctx, 0, 0, 3.05, 3.05, 276, 392, '#335073', '#19293D', true, '#C5A059');
      break;
    }

    // 4. SANCTUAIRE IMPÉRIAL DE KYOTO (20×20 — sakura clouds, crimson bridges, lotus pond & Golden Pavilion!)
    case 'special_kyoto_sanctuary': {
      isoShadow(ctx, 9.85, 9.85, 0.27);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 12, '#7CB342', '#6D4C41', '#4E342E');
      poly(ctx, [iso(-8.45, -8.45, 12.5), iso(8.45, -8.45, 12.5), iso(8.45, 8.45, 12.5), iso(-8.45, 8.45, 12.5)], '#00838F');
      poly(ctx, [iso(-7.85, -7.85, 12.8), iso(7.85, -7.85, 12.8), iso(7.85, 7.85, 12.8), iso(-7.85, 7.85, 12.8)], '#26C6DA');

      // Floating pink lotus pads across the sacred lake
      for (const [lu, lv] of [[-6.8, 3.2], [-6.5, -4.1], [6.6, 3.8], [6.8, -3.4], [3.2, 6.8], [-3.4, 6.6]]) {
        const lp = iso(lu, lv, 13.2);
        ctx.fillStyle = '#43A047';
        ctx.beginPath();
        ctx.ellipse(lp.x, lp.y, 12, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F8BBD0';
        ctx.beginPath();
        ctx.arc(lp.x, lp.y - 2, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Four lacquered crimson arched bridges with golden finial posts
      isoBox(ctx, -1.05, 4.8, 1.05, 9.1, 12, 24, '#EF5350', '#C62828', '#8E0000');
      isoBox(ctx, 4.8, -1.05, 9.1, 1.05, 12, 24, '#EF5350', '#C62828', '#8E0000');
      isoBox(ctx, -1.05, -9.1, 1.05, -4.8, 12, 24, '#EF5350', '#C62828', '#8E0000');
      isoBox(ctx, -9.1, -1.05, -4.8, 1.05, 12, 24, '#EF5350', '#C62828', '#8E0000');

      // Lush flowering sakura groves framing outer sanctuary corners
      for (const [su, sv] of [[-8.6, -8.6], [8.6, -8.6], [-8.6, 8.6], [8.6, 8.6], [-8.6, 3.8], [8.6, 3.8], [-3.8, 8.6], [3.8, 8.6]]) {
        greenery(ctx, su, sv, 34, 30, '#D81B60', '#F8BBD0', '#FFFFFF');
      }

      // Inner granite sanctuary island + 4 multi-tiered corner pagodas with glowing shoji screens!
      isoBox(ctx, -5.65, -5.65, 5.65, 5.65, 12, 34, '#F2F5F7', '#B8C6CE', '#7D929E');
      for (const [pu, pv] of [[-4.5, -4.5], [4.5, -4.5], [-4.5, 4.5], [4.5, 4.5]]) {
        isoBox(ctx, pu - 0.92, pv - 0.92, pu + 0.92, pv + 0.92, 34, 120, '#9E2A2B', '#C62828', '#7A1616');
        drawFacadeWindows(ctx, 'left', pv + 0.92, [pu], [62, 102], 14, 16, '#FFF1C9', '#4E1A16');
        drawFacadeWindows(ctx, 'right', pu + 0.92, [pv], [62, 102], 14, 16, '#FFE0A3', '#3B120F');
        drawSpireRoof(ctx, pu, pv, 1.5, 1.5, 78, 112, '#3B4F5A', '#22313A', false);
        drawSpireRoof(ctx, pu, pv, 1.26, 1.26, 120, 170, '#3B4F5A', '#22313A', true);
      }

      // Grand Golden Kinkaku-ji Sanctuary Pavilion crowning the center!
      isoBox(ctx, -3.3, -3.3, 3.3, 3.3, 34, 116, '#FFF1B8', '#E0BE72', '#A68135');
      drawFacadeWindows(ctx, 'left', 3.3, [-1.8, 0, 1.8], [76], 18, 28, '#FFF8D8', '#7D5C21');
      drawFacadeWindows(ctx, 'right', 3.3, [-1.8, 0, 1.8], [76], 18, 28, '#FFE8A8', '#6B4E1B');
      drawSpireRoof(ctx, 0, 0, 4.25, 4.25, 116, 174, '#3B4F5A', '#1F2C33', false);
      isoBox(ctx, -2.05, -2.05, 2.05, 2.05, 156, 220, '#FFF8D0', '#EDD292', '#B89143');
      drawFacadeWindows(ctx, 'left', 2.05, [-0.85, 0.85], [188], 13, 22, '#FFFDE7', '#7D5C21');
      drawSpireRoof(ctx, 0, 0, 2.9, 2.9, 220, 296, '#3B4F5A', '#1B272D', true);
      break;
    }

    // 5. GRAND COLISÉE & FORUM ANTIQUE (20×20 — glowing arcades, velarium poles, obelisks & sandy arena!)
    case 'special_colosseum': {
      isoShadow(ctx, 9.85, 9.85, 0.28);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 14, '#F5EBDC', '#D4C5AE', '#AD9D85');
      // Four corner triumphal obelisks with laurel groves
      for (const [ou, ov] of [[-8.2, -8.2], [8.2, -8.2], [-8.2, 8.2], [8.2, 8.2]]) {
        isoColumn(ctx, ou, ov, 11, 14, 128, '#FFFDF7', '#B8A990');
        drawSpireRoof(ctx, ou, ov, 0.44, 0.44, 128, 156, '#FFE082', '#C5A059', false);
        greenery(ctx, ou * 0.85, ov * 0.92, 22, 14, '#2E7D32', '#7CB342');
      }
      // Monumental 3-tier travertine Roman Colosseum with glowing inner arcades & cornice trims!
      const c = iso(0, 0, 16);
      const tiers = [
        { z: 16, h: 48, rx: 356, ry: 118, col: '#D6C4A6' },
        { z: 64, h: 46, rx: 346, ry: 114, col: '#E6D6BC' },
        { z: 110, h: 44, rx: 336, ry: 110, col: '#F5E9D4' },
      ];
      for (const tr of tiers) {
        const cy = c.y - tr.z;
        const tGrad = ctx.createLinearGradient(c.x - tr.rx, cy, c.x + tr.rx, cy);
        tGrad.addColorStop(0, '#B5A184');
        tGrad.addColorStop(0.32, '#FAF3E6');
        tGrad.addColorStop(0.68, tr.col);
        tGrad.addColorStop(1, '#9E8B6E');

        ctx.fillStyle = tGrad;
        ctx.beginPath();
        ctx.ellipse(c.x, cy, tr.rx, tr.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(c.x - tr.rx, cy - tr.h, tr.rx * 2, tr.h);

        ctx.fillStyle = '#FCF7ED';
        ctx.beginPath();
        ctx.ellipse(c.x, cy - tr.h, tr.rx, tr.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#C5A059';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Iconic front Roman arches with warm inner torch glow!
        for (let a = 0.22; a <= Math.PI - 0.22; a += 0.2) {
          const ax = c.x + Math.cos(a) * (tr.rx - 4);
          const ay = cy - tr.h * 0.45 + Math.sin(a) * (tr.ry - 4);
          ctx.fillStyle = '#4A3A2C';
          ctx.beginPath();
          ctx.roundRect(ax - 7.5, ay - 13, 15, 25, [7.5, 7.5, 0, 0]);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 224, 130, 0.48)';
          ctx.beginPath();
          ctx.arc(ax, ay - 1, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Sandy arena floor + Velarium golden imperial banners around crown!
      ctx.fillStyle = '#CFAF82';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y - 134, 244, 78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8F7A5B';
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 5) {
        const px = c.x + Math.cos(a) * 324;
        const py = c.y - 154 + Math.sin(a) * 105;
        drawBannerFlag(ctx, px, py, '#C62828', '#FFE082', 14);
      }
      break;
    }

    // 6. GRAND OBSERVATOIRE GALACTIQUE (20×20 — engraved zodiac floor, 4 domes & celestial armillary!)
    case 'special_galactic_obs': {
      isoShadow(ctx, 9.85, 9.85, 0.28);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 18, '#263238', '#1C262B', '#0F161A');
      const c0 = iso(0, 0, 20);
      // Giant star-chart obsidian & gold zodiac floor
      ctx.fillStyle = '#182636';
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 440, 138, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#D7B670';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(77, 208, 225, 0.52)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 285, 90, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 12 radial zodiac compass rays & glowing star nodes
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        ctx.strokeStyle = 'rgba(197, 160, 89, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(c0.x + Math.cos(a) * 140, c0.y + Math.sin(a) * 44);
        ctx.lineTo(c0.x + Math.cos(a) * 430, c0.y + Math.sin(a) * 134);
        ctx.stroke();
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(c0.x + Math.cos(a) * 360, c0.y + Math.sin(a) * 112, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Four peripheral satellite observatory domes with golden ribs
      for (const [du, dv] of [[-6.4, -6.4], [6.4, -6.4], [-6.4, 6.4], [6.4, 6.4]]) {
        isoColumn(ctx, du, dv, 44, 18, 78, '#ECEFF1', '#78909C');
        drawGoldenDome(ctx, du, dv, 78, 46, 56, false, ['#7986CB', '#283593', '#101742']);
      }
      // Colossal central rotunda with glowing gallery windows + Giant Celestial Armillary Sphere!
      isoColumn(ctx, 0, 0, 132, 18, 132, '#FAF8F3', '#90A4AE');
      for (let a = 0.25; a <= Math.PI - 0.25; a += 0.32) {
        const wc = iso(0, 0, 80);
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.roundRect(wc.x + Math.cos(a) * 124 - 5, wc.y + Math.sin(a) * 42 - 12, 10, 22, [5, 5, 1, 1]);
        ctx.fill();
      }
      const sc = iso(0, 0, 240);
      const aura = ctx.createRadialGradient(sc.x, sc.y, 16, sc.x, sc.y, 165);
      aura.addColorStop(0, 'rgba(255, 224, 130, 0.58)');
      aura.addColorStop(0.55, 'rgba(77, 208, 225, 0.25)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, 165, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#D7B670';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, 98, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.ellipse(sc.x, sc.y, 98, 38, -0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#4DD0E1';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(sc.x, sc.y, 98, 38, 0.52, 0, Math.PI * 2);
      ctx.stroke();
      // Orbiting miniature planetary jewels + glowing central solar core
      ctx.fillStyle = '#4DD0E1';
      ctx.beginPath();
      ctx.arc(sc.x - 82, sc.y - 36, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F48FB1';
      ctx.beginPath();
      ctx.arc(sc.x + 86, sc.y + 24, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9C4';
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, 28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // 7. PYRAMIDE D'OR & OASIS SACRÉE (20×20 — limestone stone courses, blazing gold apex & palm oasis!)
    case 'special_golden_pyramid': {
      isoShadow(ctx, 9.85, 9.85, 0.28);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 14, '#EFE0BE', '#D1B886', '#AB8F5C');
      // Crystal turquoise oasis lagoon with golden sand bank & palm clusters
      const op = iso(0, 6.4, 15);
      ctx.fillStyle = '#0097A7';
      ctx.beginPath();
      ctx.ellipse(op.x, op.y, 178, 54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4DD0E1';
      ctx.beginPath();
      ctx.ellipse(op.x, op.y, 138, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [pu, pv] of [[-5.4, 6.2], [5.4, 6.2], [-4.0, 8.1], [4.0, 8.1], [-6.6, 7.4], [6.6, 7.4]]) {
        isoColumn(ctx, pu, pv, 4, 14, 40, '#8D6E63', '#5D4037');
        greenery(ctx, pu, pv, 44, 21, '#2E7D32', '#8BC34A');
      }
      // Monumental Great Pyramid with crisp stepped masonry lines & radiant pure-gold pyramidion!
      drawSpireRoof(ctx, 0, -1.6, 7.7, 7.7, 14, 350, '#F7EBCD', '#C9B082', false);
      // Radiant solar aura behind golden apex
      const apex = iso(0, -1.6, 330);
      const ag = ctx.createRadialGradient(apex.x, apex.y, 8, apex.x, apex.y, 95);
      ag.addColorStop(0, 'rgba(255, 240, 150, 0.65)');
      ag.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(apex.x, apex.y, 95, 0, Math.PI * 2);
      ctx.fill();
      drawSpireRoof(ctx, 0, -1.6, 1.95, 1.95, 265, 350, '#FFF6BE', '#C5A059', true);

      // Ceremonial recessed temple portal + twin golden obelisks guarding the oasis!
      isoBox(ctx, -1.4, 4.4, 1.4, 5.6, 14, 56, '#FAF0DC', '#DFC698', '#B89B68');
      drawArchedPortal(ctx, 0, 5.65, 32, 24, 34, '#3E2723', '#FFE082');
      for (const ou of [-3.5, 3.5]) {
        isoColumn(ctx, ou, 3.7, 11, 14, 114, '#FAF0DC', '#B89E6E');
        drawSpireRoof(ctx, ou, 3.7, 0.45, 0.45, 114, 142, '#FFE082', '#C5A059', false);
      }
      break;
    }

    // 8. PALAIS DE CRISTAL BORÉAL (20×20 — prismatic aurora spires, crystal arches & luminous nave!)
    case 'special_crystal_palace': {
      isoShadow(ctx, 9.85, 9.85, 0.26);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 14, '#E0F7FA', '#80DEEA', '#26C6DA');
      isoBox(ctx, -7.85, -7.85, 7.85, 7.85, 14, 44, '#F4FDFF', '#B2EBF2', '#4DD0E1');
      // Four soaring corner crystalline cathedral towers with glowing amethyst/cyan windows!
      for (const [tu, tv] of [[-6.25, -6.25], [6.25, -6.25], [-6.25, 6.25], [6.25, 6.25]]) {
        isoBox(ctx, tu - 1.15, tv - 1.15, tu + 1.15, tv + 1.15, 44, 158, '#F0FDFF', '#80DEEA', '#00ACC1');
        drawFacadeWindows(ctx, 'left', tv + 1.15, [tu], [92, 130], 10, 22, '#FFFFFF', '#00838F');
        drawFacadeWindows(ctx, 'right', tu + 1.15, [tv], [92, 130], 10, 22, '#FFFFFF', '#006978');
        drawSpireRoof(ctx, tu, tv, 1.3, 1.3, 158, 272, '#E0F7FA', '#00838F', true);
      }
      // Giant translucent bioluminescent crystal palace nave & zenith prism spire!
      isoBox(ctx, -4.45, -4.45, 4.45, 4.45, 44, 174, '#FFFFFF', '#B2EBF2', '#26C6DA');
      drawArchedPortal(ctx, 0, 4.48, 76, 34, 52, '#006978', '#E0F7FA');
      drawFacadeWindows(ctx, 'left', 4.45, [-2.8, -1.5, 1.5, 2.8], [116], 12, 36, '#FFFDE7', '#00838F');
      drawFacadeWindows(ctx, 'right', 4.45, [-2.8, -1.0, 1.0, 2.8], [116], 12, 36, '#FFFDE7', '#006978');

      const haloC = iso(0, 0, 295);
      const aura = ctx.createRadialGradient(haloC.x, haloC.y, 18, haloC.x, haloC.y, 200);
      aura.addColorStop(0, 'rgba(128, 222, 234, 0.72)');
      aura.addColorStop(0.55, 'rgba(179, 136, 255, 0.28)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(haloC.x, haloC.y, 200, 0, Math.PI * 2);
      ctx.fill();
      drawSpireRoof(ctx, 0, 0, 3.3, 3.3, 174, 412, '#F0FDFF', '#00838F', true);
      break;
    }

    // 9. ARBRE-MONDE YGGDRASIL & CITÉ (20×20 — waterfalls, elven treehouses & golden celestial canopy!)
    case 'special_world_tree': {
      isoShadow(ctx, 9.85, 9.85, 0.28);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 16, '#4FC3F7', '#546E7A', '#37474F');
      isoBox(ctx, -7.25, -7.25, 7.25, 7.25, 16, 50, '#81BE44', '#D5DFE5', '#95A9B5');
      isoBox(ctx, -4.65, -4.65, 4.65, 4.65, 50, 88, '#91CB4F', '#FAF8F3', '#B8C6CE');
      // Four shimmering turquoise waterfalls cascading off the sacred terraces with white foam
      poly(ctx, [iso(-0.85, 4.68, 88), iso(0.85, 4.68, 88), iso(1.05, 7.28, 16), iso(-1.05, 7.28, 16)], 'rgba(129,212,250,0.9)');
      poly(ctx, [iso(4.68, -0.85, 88), iso(4.68, 0.85, 88), iso(7.28, 1.05, 16), iso(7.28, -1.05, 16)], 'rgba(79,195,247,0.86)');

      // Miniature glowing elven sanctuary towers guarding the sacred roots!
      for (const [eu, ev] of [[-5.8, 5.8], [5.8, 5.8], [5.8, -5.8]]) {
        isoColumn(ctx, eu, ev, 12, 50, 96, '#FAF8F3', '#95A9B5');
        drawGoldenDome(ctx, eu, ev, 96, 14, 20, false);
      }

      // Colossal gnarled World-Tree trunk with glowing golden door & carved treehouse ledges!
      const base = iso(0, 0, 88);
      const top = iso(0, 0, 264);
      ctx.fillStyle = '#4E342E';
      ctx.beginPath();
      ctx.moveTo(base.x - 74, base.y + 8);
      ctx.quadraticCurveTo(base.x - 34, base.y - 82, top.x - 25, top.y);
      ctx.lineTo(top.x + 25, top.y);
      ctx.quadraticCurveTo(base.x + 34, base.y - 82, base.x + 74, base.y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#795548';
      ctx.beginPath();
      ctx.moveTo(base.x - 56, base.y + 6);
      ctx.quadraticCurveTo(base.x - 24, base.y - 82, top.x - 16, top.y);
      ctx.lineTo(top.x + 5, top.y);
      ctx.quadraticCurveTo(base.x + 5, base.y - 82, base.x + 10, base.y + 8);
      ctx.closePath();
      ctx.fill();
      // Glowing sanctuary gate carved right into the trunk + warm perched elven cabin!
      drawArchedPortal(ctx, 0, 0.8, 108, 22, 34, '#FFE082', '#C5A059');
      isoBox(ctx, -1.2, 0.4, -0.35, 1.1, 182, 206, '#C49A71', '#8D6E63', '#5D4037');
      drawSpireRoof(ctx, -0.78, 0.75, 0.52, 0.46, 206, 226, '#2E7D32', '#1B5E20', true);

      // Colossal radiant emerald, blossom & pure-gold World-Tree canopy!
      const aura = ctx.createRadialGradient(top.x, top.y - 62, 22, top.x, top.y - 62, 230);
      aura.addColorStop(0, 'rgba(255, 224, 130, 0.54)');
      aura.addColorStop(0.55, 'rgba(77, 208, 225, 0.25)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(top.x, top.y - 62, 230, 0, Math.PI * 2);
      ctx.fill();
      const puffs: [number, number, number, string, string, string?][] = [
        [-136, -24, 96, '#1B5E20', '#43A047', '#FFE082'],
        [136, -20, 96, '#1B5E20', '#43A047', '#80DEEA'],
        [0, -18, 134, '#2E7D32', '#66BB6A', '#FFF59D'],
        [-80, -90, 98, '#2E7D32', '#81C784', '#F8BBD0'],
        [84, -86, 98, '#2E7D32', '#81C784', '#FFE082'],
        [0, -138, 114, '#C5A059', '#FFE082', '#FFFFFF'],
      ];
      for (const [dx, dy, r, c1, c2, fl] of puffs) {
        drawFoliageBlob(ctx, top.x + dx, top.y + dy, r, c1, c2, fl);
      }
      break;
    }

    // 10. MÉTROPOLE SOUVERAINE MY REALITY (20×20 — ultimate luxury palace skyline & double crown!)
    case 'special_my_reality_empire': {
      isoShadow(ctx, 9.85, 9.85, 0.3);
      isoBox(ctx, -9.75, -9.75, 9.75, 9.75, 0, 16, '#F2F5F7', '#9BAEB8', '#607D8B');
      poly(ctx, [iso(-9.05, -9.05, 16.5), iso(9.05, -9.05, 16.5), iso(9.05, 9.05, 16.5), iso(-9.05, 9.05, 16.5)], '#00838F');
      poly(ctx, [iso(-8.55, -8.55, 16.8), iso(8.55, -8.55, 16.8), iso(8.55, 8.55, 16.8), iso(-8.55, 8.55, 16.8)], '#4DD0E1');

      // Four grand golden bridges crossing the luminous turquoise moat
      isoBox(ctx, -1.35, -9.65, 1.35, 9.65, 16, 28, '#FFF8E1', '#E6C98B', '#C5A059');
      isoBox(ctx, -9.65, -1.35, 9.65, 1.35, 16, 28, '#FFF8E1', '#E6C98B', '#C5A059');

      // Multi-tiered executive marble acropolis with gilded cornices & flowering gardens
      isoBox(ctx, -7.05, -7.05, 7.05, 7.05, 16, 56, '#FAF8F3', '#DFE6EB', '#9EB0BA');
      isoBox(ctx, -7.12, -7.12, 7.12, 7.12, 53, 57, '#F0D594', '#C5A059', '#94702E');
      isoBox(ctx, -5.05, -5.05, 5.05, 5.05, 57, 106, '#FFFDF7', '#EAE3D5', '#BEB6A6');
      isoBox(ctx, -5.12, -5.12, 5.12, 5.12, 103, 107, '#F0D594', '#C5A059', '#94702E');
      drawFacadeWindows(ctx, 'left', 5.05, [-3.4, -2.0, 2.0, 3.4], [82], 10, 22, '#FFE082', '#5D4037');
      drawFacadeWindows(ctx, 'right', 5.05, [-3.4, -2.0, 2.0, 3.4], [82], 10, 22, '#FFE082', '#4E342E');
      drawArchedPortal(ctx, 0, 5.08, 76, 30, 42, '#3E2723', '#FFE082');

      for (const [gu, gv] of [[-5.8, 3.2], [5.8, 3.2], [-5.8, -3.2], [5.8, -3.2], [-3.2, 5.8], [3.2, 5.8]]) {
        greenery(ctx, gu, gv, 64, 23, '#2E7D32', '#81C784', '#FFE082');
      }

      // Four soaring executive corner towers with illuminated golden window stacks & ribbed domes!
      for (const [tu, tv] of [[-6.15, -6.15], [6.15, -6.15], [-6.15, 6.15], [6.15, 6.15]]) {
        isoBox(ctx, tu - 0.92, tv - 0.92, tu + 0.92, tv + 0.92, 57, 218, '#FFFDF7', '#D5DFE5', '#95A9B5');
        drawFacadeWindows(ctx, 'left', tv + 0.92, [tu], [104, 142, 180], 10, 20, '#FFE082', '#455A64');
        drawFacadeWindows(ctx, 'right', tu + 0.92, [tv], [104, 142, 180], 10, 20, '#FFE082', '#37474F');
        isoBox(ctx, tu - 1.08, tv - 1.08, tu + 1.08, tv + 1.08, 212, 222, '#FFE082', '#C5A059', '#8A6A2E');
        drawGoldenDome(ctx, tu, tv, 222, 35, 46, false);
      }

      // Colossal Central Sovereign Citadel + Double Golden & Crystal Zenith Crown (z -> 438px!)
      isoBox(ctx, -3.35, -3.35, 3.35, 3.35, 107, 234, '#FFFDF7', '#ECE5D7', '#C2B9A8');
      drawFacadeWindows(ctx, 'left', 3.35, [-2.0, -0.7, 0.7, 2.0], [150, 196], 11, 28, '#FFE082', '#5D4037');
      drawFacadeWindows(ctx, 'right', 3.35, [-2.0, -0.7, 0.7, 2.0], [150, 196], 11, 28, '#FFE082', '#4E342E');
      isoBox(ctx, -3.55, -3.55, 3.55, 3.55, 228, 242, '#FFE082', '#C5A059', '#8A6A2E');

      const zenith = iso(0, 0, 336);
      const halo = ctx.createRadialGradient(zenith.x, zenith.y, 18, zenith.x, zenith.y, 192);
      halo.addColorStop(0, 'rgba(255, 224, 130, 0.68)');
      halo.addColorStop(0.5, 'rgba(77, 208, 225, 0.3)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(zenith.x, zenith.y, 192, 0, Math.PI * 2);
      ctx.fill();
      drawGoldenDome(ctx, 0, 0, 242, 100, 108, false);
      drawGoldenDome(ctx, 0, 0, 348, 44, 64, true);
      break;
    }

    default:
      break;
  }
}
