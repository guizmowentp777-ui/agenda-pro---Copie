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

function bush(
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

/**
 * Luxury handcrafted isometric renderers for all 20 extra architectural structures!
 */
export function drawExtraStructureVector(
  ctx: CanvasRenderingContext2D,
  structureId: StructureId
): boolean {
  switch (structureId) {
    // 1. BRASERO SACRÉ EN PIERRE & BRONZE (1×1)
    case 'brazier': {
      isoShadow(ctx, 0.42, 0.42, 0.25);
      isoBox(ctx, -0.38, -0.38, 0.38, 0.38, 0, 6, '#DCE3E8', '#9BAEB8', '#6B828F');
      isoBox(ctx, -0.26, -0.26, 0.26, 0.26, 6, 11, '#F2F5F7', '#B8C6CE', '#7D929E');
      isoColumn(ctx, 0, 0, 9.5, 11, 24, '#FAF8F3', '#8A9CA6');
      // Sculpted bronze fire bowl with golden rim & glowing embers
      const bowl = iso(0, 0, 24);
      ctx.fillStyle = '#37474F';
      ctx.beginPath();
      ctx.ellipse(bowl.x, bowl.y + 3, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D7B670';
      ctx.beginPath();
      ctx.ellipse(bowl.x, bowl.y, 14.5, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#BF360C';
      ctx.beginPath();
      ctx.ellipse(bowl.x, bowl.y, 11, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(bowl.x, bowl.y - 10, 2, bowl.x, bowl.y - 10, 30);
      g.addColorStop(0, 'rgba(255, 224, 110, 0.85)');
      g.addColorStop(0.5, 'rgba(255, 143, 0, 0.32)');
      g.addColorStop(1, 'rgba(255, 111, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bowl.x, bowl.y - 10, 30, 0, Math.PI * 2);
      ctx.fill();

      // Multi-layered flickering golden flame
      ctx.fillStyle = '#FF6F00';
      ctx.beginPath();
      ctx.moveTo(bowl.x - 8, bowl.y);
      ctx.quadraticCurveTo(bowl.x - 5, bowl.y - 15, bowl.x, bowl.y - 23);
      ctx.quadraticCurveTo(bowl.x + 6, bowl.y - 13, bowl.x + 8, bowl.y);
      ctx.fill();
      ctx.fillStyle = '#FFCA28';
      ctx.beginPath();
      ctx.moveTo(bowl.x - 5, bowl.y);
      ctx.quadraticCurveTo(bowl.x - 2, bowl.y - 12, bowl.x + 1, bowl.y - 17);
      ctx.quadraticCurveTo(bowl.x + 4, bowl.y - 10, bowl.x + 5, bowl.y);
      ctx.fill();
      ctx.fillStyle = '#FFFDE7';
      ctx.beginPath();
      ctx.moveTo(bowl.x - 2.6, bowl.y);
      ctx.quadraticCurveTo(bowl.x, bowl.y - 10, bowl.x + 2.6, bowl.y);
      ctx.fill();
      return true;
    }

    // 2. CERCLE DE PIERRES RUNIQUES (2×2 — luminous engraved runes & mystic central altar!)
    case 'rune_circle': {
      isoShadow(ctx, 0.94, 0.94, 0.24);
      const c0 = iso(0, 0, 1);
      // Carved circular granite dais with luminous concentric arcane rings
      ctx.fillStyle = '#455A64';
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y + 3, 48, 17.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#607D8B';
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 47, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing arcane cyan star mandala inlaid on floor
      const glow = ctx.createRadialGradient(c0.x, c0.y, 2, c0.x, c0.y, 38);
      glow.addColorStop(0, 'rgba(77, 208, 225, 0.42)');
      glow.addColorStop(1, 'rgba(77, 208, 225, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 38, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#80DEEA';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 34, 12.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 20, 7.2, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Center miniature floating rune crystal altar
      isoColumn(ctx, 0, 0, 6.5, 1, 13, '#CFD8DC', '#607D8B');
      drawSpireRoof(ctx, 0, 0, 0.14, 0.14, 15, 29, '#80DEEA', '#00838F', false);

      // 6 weathered standing monoliths with glowing cyan engraved runes & moss tufts
      const stones: [number, number, number][] = [
        [-0.75, -0.42, 46],
        [0.04, -0.8, 56],
        [0.74, -0.36, 42],
        [-0.7, 0.44, 38],
        [0.64, 0.52, 46],
      ];
      for (const [su, sv, sh] of stones) {
        isoBox(ctx, su - 0.15, sv - 0.12, su + 0.15, sv + 0.12, 2, sh, '#CFD8DC', '#8FA2AE', '#546E7A');
        const rp = iso(su, sv + 0.13, sh * 0.55);
        ctx.fillStyle = '#80DEEA';
        ctx.fillRect(rp.x - 1.8, rp.y - 9, 3.6, 17);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rp.x - 0.8, rp.y - 6, 1.6, 11);
        bush(ctx, su, sv + 0.14, 5, 4.5, '#2E7D32', '#7CB342');
      }
      return true;
    }

    // 3. TORII IMPÉRIAL VERMILLON (2×1 — stone paving, shimenawa rope & flanking lanterns!)
    case 'torii_gate': {
      isoShadow(ctx, 0.96, 0.44, 0.22);
      // Flagstone entrance threshold
      isoBox(ctx, -0.92, -0.34, 0.92, 0.34, 0, 3, '#CFD8DC', '#90A4AE', '#607D8B');
      // Dark granite pillar pedestals
      isoBox(ctx, -0.78, -0.16, -0.56, 0.16, 3, 12, '#455A64', '#263238', '#1A2429');
      isoBox(ctx, 0.56, -0.16, 0.78, 0.16, 3, 12, '#455A64', '#263238', '#1A2429');
      // Sculpted vermilion pillars
      isoColumn(ctx, -0.67, 0, 5.2, 11, 70, '#EF5350', '#B71C1C');
      isoColumn(ctx, 0.67, 0, 5.2, 11, 70, '#EF5350', '#B71C1C');
      // Lower tie beam (nuki) with black end wedges
      isoBox(ctx, -0.96, -0.09, 0.96, 0.09, 53, 59, '#F44336', '#D32F2F', '#9A1414');
      // Upper sweeping curved double lintel (kasagi & shimaki)
      isoBox(ctx, -1.12, -0.13, 1.12, 0.13, 68, 75, '#EF5350', '#C62828', '#8E0000');
      isoBox(ctx, -1.18, -0.15, 1.18, 0.15, 75, 81, '#37474F', '#263238', '#141B1F');
      // Ornate black & gold imperial calligraphy plaque
      isoBox(ctx, -0.14, -0.11, 0.14, 0.11, 57, 69, '#FFE082', '#263238', '#141B1F', '#E6C98B');
      // Flanking miniature warm stone lanterns
      for (const lu of [-0.94, 0.94]) {
        isoColumn(ctx, lu, 0.24, 3, 3, 16, '#ECEFF1', '#90A4AE');
        isoBox(ctx, lu - 0.08, 0.16, lu + 0.08, 0.32, 16, 22, '#FFFDE7', '#FFE082', '#FFB300');
      }
      return true;
    }

    // 4. KIOSQUE À MUSIQUE VICTORIEN (3×3 — octagonal balustrade, wrought iron & golden dome!)
    case 'bandstand': {
      isoShadow(ctx, 1.42, 1.42, 0.25);
      isoBox(ctx, -1.3, -1.3, 1.3, 1.3, 0, 11, '#ECEFF1', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -1.12, -1.12, 1.12, 1.12, 11, 18, '#FAF7F0', '#E0D9CC', '#B8B0A0');
      // Front marble entrance stairs
      isoBox(ctx, -0.36, 1.12, 0.36, 1.38, 0, 14, '#FFFFFF', '#CFD8DC', '#90A4AE');
      // Delicate golden balustrade railing around bandstand perimeter
      isoBox(ctx, -1.04, -1.04, 1.04, -0.94, 18, 28, '#E6C98B', '#C5A059', '#94702E');
      isoBox(ctx, -1.04, -1.04, -0.94, 1.04, 18, 28, '#E6C98B', '#C5A059', '#94702E');
      isoBox(ctx, 0.94, -1.04, 1.04, 1.04, 18, 28, '#E6C98B', '#C5A059', '#94702E');
      // 8 slender ivory Victorian pillars + golden frieze ring
      for (const [cu, cv] of [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95], [0, -1.02], [0, 1.02], [-1.02, 0], [1.02, 0]]) {
        isoColumn(ctx, cu, cv, 3.0, 18, 66, '#FFFFFF', '#A5B6C0');
      }
      isoBox(ctx, -1.12, -1.12, 1.12, 1.12, 63, 68, '#F0D594', '#C5A059', '#94702E');
      // Warm hanging chandelier glow inside gazebo
      const ch = iso(0, 0, 56);
      const cg = ctx.createRadialGradient(ch.x, ch.y, 2, ch.x, ch.y, 24);
      cg.addColorStop(0, 'rgba(255, 232, 150, 0.72)');
      cg.addColorStop(1, 'rgba(255, 232, 150, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(ch.x, ch.y, 24, 0, Math.PI * 2);
      ctx.fill();
      drawSpireRoof(ctx, 0, 0, 1.28, 1.28, 68, 120, '#3A546E', '#1F3042', true, '#C5A059');
      return true;
    }

    // 5. CHALET ALPIN EN BOIS (3×3 — stone basement, flower boxes, timber logs & warm hearth!)
    case 'alpine_chalet': {
      isoShadow(ctx, 1.44, 1.44, 0.25);
      // Stone foundation plinth + stacked firewood & alpine flower planters
      isoBox(ctx, -1.36, -1.36, 1.36, 1.36, 0, 14, '#B0BEC5', '#78909C', '#546E7A');
      drawMasonryCourses(ctx, -1.36, -1.36, 1.36, 1.36, 0, 14, 6);
      // Honey-cedar log chalet body
      isoBox(ctx, -1.12, -1.04, 1.12, 1.04, 14, 60, '#C69769', '#A1744B', '#6D4C41', 'rgba(40,22,12,0.32)');
      drawMasonryCourses(ctx, -1.12, -1.04, 1.12, 1.04, 14, 60, 8);
      // Carved wooden chalet balcony with crimson geranium flower boxes!
      isoBox(ctx, -1.2, 1.0, 1.2, 1.3, 30, 36, '#D4A87B', '#9E7147', '#6D4C41');
      isoBox(ctx, -1.2, 1.22, 1.2, 1.3, 36, 44, '#B68A62', '#8D6E63', '#5D4037');
      for (const fu of [-0.75, 0, 0.75]) {
        bush(ctx, fu, 1.28, 45, 5.2, '#2E7D32', '#66BB6A', '#EF5350');
      }
      // Cozy chalet arched oak door & warm backlit mullioned windows
      drawArchedPortal(ctx, 0, 1.06, 23, 13, 18, '#4E342E', '#D7B670');
      drawFacadeWindows(ctx, 'left', 1.04, [-0.66, 0.66], [26, 48], 8, 10, '#FFE082', '#4E342E');
      drawFacadeWindows(ctx, 'right', 1.12, [-0.45, 0.45], [28, 48], 8, 10, '#FFE082', '#3E2723');
      // Wide pitched alpine shingle roof + stone fireplace chimney
      drawSpireRoof(ctx, 0, 0, 1.44, 1.36, 58, 114, '#7D5442', '#4A3026', false);
      isoBox(ctx, 0.44, -0.6, 0.76, -0.28, 76, 122, '#DCE3E8', '#9BAEB8', '#6B828F');
      isoBox(ctx, 0.4, -0.64, 0.8, -0.24, 120, 125, '#ECEFF1', '#B0BEC5', '#78909C');
      return true;
    }

    // 6. TOUR DE L'ALCHIMISTE / MAGICIEN (3×3 — spiral turrets, astral runes & levitating crystal orb!)
    case 'wizard_tower': {
      isoShadow(ctx, 1.38, 1.38, 0.26);
      isoBox(ctx, -1.28, -1.28, 1.28, 1.28, 0, 12, '#90A4AE', '#607D8B', '#37474F');
      isoColumn(ctx, 0, 0, 34, 12, 92, '#CFD8DC', '#607D8B');
      // Carved cantilevered stone balcony ring
      isoColumn(ctx, 0, 0, 38, 88, 95, '#E6C98B', '#8A6A2E');
      isoColumn(ctx, 0, 0, 27, 95, 152, '#ECEFF1', '#78909C');
      // Flanking miniature alchemist side turret!
      isoColumn(ctx, -0.78, 0.52, 13, 12, 74, '#CFD8DC', '#607D8B');
      drawSpireRoof(ctx, -0.78, 0.52, 0.36, 0.36, 74, 108, '#3949AB', '#1A237E', true);
      // Glowing cyan arcane arched windows & portal
      drawArchedPortal(ctx, 0.1, 0.62, 24, 13, 20, '#1A237E', '#80DEEA');
      for (const z of [52, 80, 122]) {
        const wp = iso(0, 0.48, z);
        ctx.fillStyle = 'rgba(77, 208, 225, 0.35)';
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#80DEEA';
        ctx.beginPath();
        ctx.roundRect(wp.x - 4.5, wp.y - 8, 9, 16, [4.5, 4.5, 1, 1]);
        ctx.fill();
        ctx.strokeStyle = '#C5A059';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      // Steep starry sapphire wizard spire + orbiting golden ring & levitating orb!
      drawSpireRoof(ctx, 0, 0, 0.96, 0.96, 150, 220, '#3F51B5', '#1A237E', false);
      const orb = iso(0, 0, 236);
      const halo = ctx.createRadialGradient(orb.x, orb.y, 3, orb.x, orb.y, 38);
      halo.addColorStop(0, 'rgba(128, 222, 234, 0.95)');
      halo.addColorStop(0.5, 'rgba(92, 107, 192, 0.35)');
      halo.addColorStop(1, 'rgba(77, 208, 225, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(orb.x, orb.y, 16, 6, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#E0F7FA';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 7.2, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    // 7. MOULIN À EAU & ROUE (3×3 — foaming turquoise raceway, half-timbered mill & spoked wheel!)
    case 'watermill': {
      isoShadow(ctx, 1.44, 1.44, 0.24);
      // Stone-lined turquoise millstream canal with white foam
      isoBox(ctx, 0.42, -1.42, 1.42, 1.42, 0, 5, '#4FC3F7', '#0288D1', '#01579B');
      // Half-timbered stone & plaster millhouse
      isoBox(ctx, -1.34, -1.14, 0.52, 1.14, 0, 24, '#CFD8DC', '#90A4AE', '#607D8B');
      isoBox(ctx, -1.3, -1.1, 0.5, 1.1, 24, 58, '#FAF7F0', '#E5DFD3', '#BDB5A6', '#5D4037');
      drawArchedPortal(ctx, -0.42, 1.12, 13, 14, 20, '#5D4037', '#C5A059');
      drawFacadeWindows(ctx, 'left', 1.1, [-0.92, 0.08], [40], 8, 11, '#FFE082', '#4E342E');
      drawSpireRoof(ctx, -0.4, 0, 1.06, 1.24, 58, 108, '#8D5B45', '#543528', false);
      // Detailed wooden paddle waterwheel with splash mist
      const wc = iso(0.7, 0.08, 25);
      ctx.fillStyle = 'rgba(225, 245, 254, 0.72)';
      ctx.beginPath();
      ctx.ellipse(wc.x + 2, wc.y + 20, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4E342E';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.ellipse(wc.x, wc.y, 13, 25, 0.08, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#C49A71';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(wc.x, wc.y);
        ctx.lineTo(wc.x + Math.cos(a) * 13, wc.y + Math.sin(a) * 25);
        ctx.stroke();
      }
      ctx.fillStyle = '#D7B670';
      ctx.beginPath();
      ctx.arc(wc.x, wc.y, 4, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    // 8. ORANGERIE ROYALE (4×3 — Versailles glass arches, marble urns & fruiting orange trees!)
    case 'orangery': {
      isoShadow(ctx, 1.94, 1.44, 0.25);
      isoBox(ctx, -1.88, -1.38, 1.88, 1.38, 0, 10, '#FAF7F0', '#DFD8CA', '#B5AEA0');
      isoBox(ctx, -1.68, -1.14, 1.68, 0.82, 10, 66, '#FFFDF7', '#EAE3D5', '#C2B9A8');
      drawMasonryCourses(ctx, -1.68, -1.14, 1.68, 0.82, 10, 64, 14);
      // Tall sunlit arched conservatory windows with golden mullions
      for (const u of [-1.2, -0.4, 0.4, 1.2]) {
        const w = iso(u, 0.84, 38);
        ctx.fillStyle = 'rgba(128, 222, 234, 0.78)';
        ctx.beginPath();
        ctx.roundRect(w.x - 10, w.y - 20, 20, 38, [10, 10, 0, 0]);
        ctx.fill();
        ctx.strokeStyle = '#C5A059';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w.x, w.y - 19);
        ctx.lineTo(w.x, w.y + 18);
        ctx.moveTo(w.x - 10, w.y);
        ctx.lineTo(w.x + 10, w.y);
        ctx.stroke();
      }
      // Classical golden balustrade & terracotta urn finials along roofline
      isoBox(ctx, -1.78, -1.2, 1.78, 0.9, 66, 74, '#F0D594', '#C5A059', '#94702E');
      for (const u of [-1.5, -0.75, 0, 0.75, 1.5]) {
        isoColumn(ctx, u, 0.82, 3.2, 74, 83, '#FAF8F3', '#C5A059');
      }
      // Potted fruiting orange trees in stone Versailles boxes
      for (const u of [-1.35, -0.45, 0.45, 1.35]) {
        isoBox(ctx, u - 0.14, 0.98, u + 0.14, 1.24, 10, 17, '#ECEFF1', '#CFD8DC', '#90A4AE');
        bush(ctx, u, 1.12, 24, 9.5, '#2E7D32', '#66BB6A', '#FF9800');
      }
      return true;
    }

    // 9. FLÈCHE DE CRISTAL BORÉAL (3×3 — prismatic faceted spire, golden rings & crystal shards!)
    case 'crystal_spire': {
      isoShadow(ctx, 1.36, 1.36, 0.24);
      isoBox(ctx, -1.24, -1.24, 1.24, 1.24, 0, 10, '#DDE4E8', '#9BAEB8', '#6B828F');
      isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 10, 24, '#F0D594', '#C5A059', '#8A6A2E');
      const tip = iso(0, 0, 228);
      const aura = ctx.createRadialGradient(tip.x, tip.y + 68, 10, tip.x, tip.y + 68, 98);
      aura.addColorStop(0, 'rgba(128, 222, 234, 0.65)');
      aura.addColorStop(0.55, 'rgba(179, 136, 255, 0.22)');
      aura.addColorStop(1, 'rgba(77, 208, 225, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y + 68, 98, 0, Math.PI * 2);
      ctx.fill();
      drawSpireRoof(ctx, 0, 0, 0.66, 0.66, 24, 228, '#B2EBF2', '#00838F', true);
      // Orbiting golden celestial rings around crystal core
      for (const rz of [92, 146]) {
        const rc = iso(0, 0, rz);
        ctx.strokeStyle = '#FFE082';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(rc.x, rc.y, 38 - (rz - 92) * 0.2, 12, -0.15, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Flanking prismatic crystal clusters
      drawSpireRoof(ctx, -0.82, 0.42, 0.3, 0.3, 12, 98, '#E0F7FA', '#0097A7', false);
      drawSpireRoof(ctx, 0.82, 0.42, 0.3, 0.3, 12, 88, '#E0F7FA', '#0097A7', false);
      drawSpireRoof(ctx, 0.2, -0.82, 0.26, 0.26, 12, 82, '#E0F7FA', '#0097A7', false);
      return true;
    }

    // 10. VERGER & BASTIDE EN PIERRE (4×4 — Provençal limestone manor, pergolas & blooming vines!)
    case 'vineyard_estate': {
      isoShadow(ctx, 1.94, 1.94, 0.24);
      isoBox(ctx, -1.88, -1.88, 1.88, 1.88, 0, 6, '#DFCFAF', '#BCA886', '#968160');
      // Sunlit golden Provençal bastide house with arched door & warm shutters
      isoBox(ctx, -1.6, -1.65, 0.92, -0.32, 6, 58, '#FAF0DC', '#E6D4B4', '#C2AC88');
      drawArchedPortal(ctx, -0.35, -0.3, 19, 14, 22, '#6D4C41', '#D7B670');
      drawFacadeWindows(ctx, 'left', -0.32, [-1.1, 0.35], [24, 44], 8, 10, '#FFE082', '#5D4037');
      drawSpireRoof(ctx, -0.34, -0.98, 1.34, 0.74, 58, 92, '#D47348', '#964725', false);
      // Stone dovecote tower on right corner
      isoBox(ctx, 0.95, -1.55, 1.62, -0.85, 6, 76, '#FAF0DC', '#E0CEAE', '#BFA886');
      drawSpireRoof(ctx, 1.28, -1.2, 0.4, 0.4, 76, 102, '#D47348', '#964725', true);
      // Parallel lush vineyard trellis rows dotted with purple grape clusters!
      for (const v of [0.22, 0.76, 1.3]) {
        for (let u = -1.45; u <= 1.45; u += 0.52) {
          bush(ctx, u, v, 15, 9.5, '#33691E', '#7CB342', '#AB47BC');
        }
      }
      return true;
    }

    // 11. THERMES ROMAINS & BASSIN (5×4 — marble colonnade, pediment, turquoise thermal bath & steam!)
    case 'roman_baths': {
      isoShadow(ctx, 2.44, 1.94, 0.25);
      isoBox(ctx, -2.38, -1.88, 2.38, 1.88, 0, 12, '#FAF7F0', '#E0D9CC', '#B8B0A0');
      // Recessed luminous turquoise thermal bath with marble edge coping
      isoBox(ctx, -1.8, -1.25, 1.8, 1.28, 10, 14, '#4FC3F7', '#0288D1', '#01579B', '#C5A059');
      poly(
        ctx,
        [iso(-1.55, -1.0, 14.3), iso(1.55, -1.0, 14.3), iso(1.55, 1.05, 14.3), iso(-1.55, 1.05, 14.3)],
        '#81D4FA'
      );
      // Stepped bath entry stairs into pool
      isoBox(ctx, -0.6, 1.15, 0.6, 1.48, 10, 14, '#FFFFFF', '#CFD8DC', '#90A4AE');
      // Grand back classical colonnade & gilded entablature
      for (let u = -2.0; u <= 2.02; u += 0.66) {
        isoColumn(ctx, u, -1.55, 4.8, 12, 62, '#FFFFFF', '#A5B6C0');
      }
      isoBox(ctx, -2.2, -1.78, 2.2, -1.32, 60, 70, '#FAF8F3', '#D5DFE5', '#95A9B5');
      isoBox(ctx, -2.25, -1.82, 2.25, -1.28, 69, 73, '#F0D594', '#C5A059', '#94702E');
      // Corner golden braziers & laurel planters
      for (const [cu, cv] of [[-2.05, 1.55], [2.05, 1.55]]) {
        bush(ctx, cu, cv, 18, 10, '#2E7D32', '#7CB342', '#FFF59D');
      }
      return true;
    }

    // 12. PONT MONUMENTAL À 3 ARCHES (5×2 — sculpted stone arches, keystones & glowing lamp posts!)
    case 'grand_viaduct': {
      isoShadow(ctx, 2.46, 0.94, 0.25);
      for (const pu of [-2.12, -0.7, 0.7, 2.12]) {
        isoBox(ctx, pu - 0.3, -0.8, pu + 0.3, 0.8, 0, 50, '#F2F5F7', '#B8C6CE', '#7D929E');
        isoBox(ctx, pu - 0.36, -0.84, pu + 0.36, 0.84, 0, 8, '#FAF8F3', '#CFD8DC', '#90A4AE');
      }
      // Arch spandrel bridges between piers
      isoBox(ctx, -2.44, -0.84, 2.44, 0.84, 44, 58, '#FAF7F0', '#D5DFE5', '#95A9B5');
      isoBox(ctx, -2.48, -0.88, 2.48, 0.88, 56, 60, '#F0D594', '#C5A059', '#94702E');
      // Stone balustrades on front & back
      isoBox(ctx, -2.44, 0.7, 2.44, 0.84, 60, 69, '#FFFFFF', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -2.44, -0.84, 2.44, -0.7, 60, 69, '#FFFFFF', '#CFD8DC', '#90A4AE');
      // Glowing ornate golden street lanterns lining the viaduct
      for (const lu of [-1.42, 0, 1.42]) {
        isoColumn(ctx, lu, 0.77, 2.2, 69, 82, '#37474F', '#1C262B');
        const lp = iso(lu, 0.77, 84);
        const g = ctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, 16);
        g.addColorStop(0, 'rgba(255, 232, 150, 0.82)');
        g.addColorStop(1, 'rgba(255, 232, 150, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFDE7';
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    // 13. JARDIN LABYRINTHE ROYAL (5×5 — rose-dotted manicured boxwood hedges & golden fountain!)
    case 'hedge_maze': {
      isoShadow(ctx, 2.44, 2.44, 0.22);
      isoBox(ctx, -2.38, -2.38, 2.38, 2.38, 0, 5, '#EFE4CE', '#CDBEA2', '#A8977B');
      const drawHedge = (u0: number, v0: number, u1: number, v1: number) =>
        isoBox(ctx, u0, v0, u1, v1, 5, 24, '#76C256', '#3B8F3B', '#1B5E20');
      drawHedge(-2.22, -2.22, 2.22, -1.86);
      drawHedge(-2.22, -2.22, -1.86, 2.22);
      drawHedge(1.86, -2.22, 2.22, 2.22);
      drawHedge(-2.22, 1.86, -0.45, 2.22);
      drawHedge(0.45, 1.86, 2.22, 2.22);
      drawHedge(-1.32, -1.32, 1.32, -0.98);
      drawHedge(-1.32, -1.32, -0.98, 1.32);
      drawHedge(0.98, -0.42, 1.32, 1.32);
      drawHedge(-1.32, 0.98, 1.32, 1.32);
      // Corner sculpted topiary spheres & blooming roses!
      for (const [tu, tv, fc] of [
        [-2.04, 2.04, '#F48FB1'],
        [2.04, 2.04, '#FFE082'],
        [-2.04, -2.04, '#CE93D8'],
        [2.04, -2.04, '#F48FB1'],
      ] as [number, number, string][]) {
        bush(ctx, tu, tv, 29, 9.5, '#2E7D32', '#81C784', fc);
      }
      // Ornate central turquoise & gold fountain
      const fc = iso(0, 0, 7);
      ctx.fillStyle = '#ECEFF1';
      ctx.beginPath();
      ctx.ellipse(fc.x, fc.y, 22, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4FC3F7';
      ctx.beginPath();
      ctx.ellipse(fc.x, fc.y, 17, 6.4, 0, 0, Math.PI * 2);
      ctx.fill();
      isoColumn(ctx, 0, 0, 7.5, 6, 30, '#FFF8E1', '#C5A059');
      return true;
    }

    // 14. OBSERVATOIRE PLANÉTARIUM (5×5 — starry cosmic dome, golden rings & observatory slit!)
    case 'planetarium': {
      isoShadow(ctx, 2.42, 2.42, 0.26);
      isoBox(ctx, -2.35, -2.35, 2.35, 2.35, 0, 12, '#DDE4E8', '#9BAEB8', '#6B828F');
      isoColumn(ctx, 0, 0, 88, 12, 58, '#FAF8F3', '#95A9B5');
      // Illuminated observatory gallery windows around drum
      for (let a = 0.25; a <= Math.PI - 0.25; a += 0.38) {
        const c = iso(0, 0, 36);
        const wx = c.x + Math.cos(a) * 82;
        const wy = c.y + Math.sin(a) * 28;
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.roundRect(wx - 4, wy - 7, 8, 13, [4, 4, 1, 1]);
        ctx.fill();
      }
      // Starry cosmic indigo planetarium dome with golden meridian ribs
      drawGoldenDome(ctx, 0, 0, 58, 86, 100, false, ['#7986CB', '#283593', '#101742']);
      // Giant tilted golden ecliptic ring + glowing miniature planet!
      const rc = iso(0, 0, 108);
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(rc.x, rc.y, 98, 27, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#4DD0E1';
      ctx.beginPath();
      ctx.arc(rc.x + 86, rc.y - 14, 6.5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    // 15. MONASTÈRE DE MONTAGNE (6×6 — sunlit cloister arcades, terracotta roofs & bell tower!)
    case 'monastery': {
      isoShadow(ctx, 2.92, 2.92, 0.26);
      isoBox(ctx, -2.84, -2.84, 2.84, 2.84, 0, 12, '#E5DED0', '#BEB6A6', '#948C7C');
      isoBox(ctx, -2.58, -2.58, 2.58, -1.6, 12, 56, '#FAF7F0', '#E4DDD0', '#BDB6A8');
      isoBox(ctx, -2.58, -1.6, -1.6, 2.58, 12, 56, '#FAF7F0', '#E4DDD0', '#BDB6A8');
      isoBox(ctx, 1.6, -1.6, 2.58, 2.58, 12, 56, '#FAF7F0', '#E4DDD0', '#BDB6A8');
      isoBox(ctx, -2.58, 1.6, 2.58, 2.58, 12, 44, '#FAF7F0', '#E4DDD0', '#BDB6A8');
      drawArchedPortal(ctx, 0, 2.6, 24, 18, 24, '#5D4037', '#D7B670');
      drawFacadeWindows(ctx, 'left', 2.58, [-1.8, -0.95, 0.95, 1.8], [28], 7, 12, '#FFE082', '#5D4037');
      drawFacadeWindows(ctx, 'right', 2.58, [-1.8, -0.8, 0.2, 1.2], [32], 7, 12, '#FFE082', '#4E342E');
      // Tranquil flowering cloister garden & central stone well
      isoBox(ctx, -1.38, -1.38, 1.38, 1.38, 12, 15, '#7CB342', '#558B2F', '#33691E');
      bush(ctx, 0, 0, 24, 17, '#2E7D32', '#7CB342', '#FFF59D');
      // Warm terracotta pitched roofs on all wings + soaring bell tower!
      drawSpireRoof(ctx, 0, -2.08, 2.64, 0.58, 56, 82, '#D47348', '#914322', false);
      drawSpireRoof(ctx, 2.08, 0.5, 0.56, 2.1, 56, 78, '#D47348', '#914322', false);
      isoBox(ctx, -2.54, -2.54, -1.42, -1.42, 56, 138, '#FFFDF7', '#E0D9CC', '#B5AEA1');
      drawFacadeWindows(ctx, 'left', -1.42, [-1.98], [116], 10, 18, '#FFE082', '#5D4037');
      drawSpireRoof(ctx, -1.98, -1.98, 0.66, 0.66, 138, 192, '#D47348', '#914322', true);
      return true;
    }

    // 16. MARCHÉ COUVERT / HALLE DORÉE (6×4 — Belle Époque glass pavilion & striped awnings!)
    case 'grand_market': {
      isoShadow(ctx, 2.94, 1.94, 0.25);
      isoBox(ctx, -2.84, -1.88, 2.84, 1.88, 0, 9, '#E2D6CC', '#AE988A', '#836A5C');
      // Iron-and-glass Belle Époque market nave with glowing golden interior
      isoBox(ctx, -2.44, -1.32, 2.44, 1.32, 9, 54, 'rgba(255,244,210,0.45)', 'rgba(178,235,242,0.45)', 'rgba(128,222,234,0.36)', '#263238');
      isoBox(ctx, -2.5, -1.38, 2.5, 1.38, 52, 56, '#E6C98B', '#C5A059', '#94702E');
      drawSpireRoof(ctx, 0, 0, 2.6, 1.48, 56, 104, '#466173', '#283A47', true, '#C5A059');
      // Bustling colorful striped artisan stalls along front arcade!
      const stallCols: [string, string][] = [
        ['#EF5350', '#B71C1C'],
        ['#FFA726', '#E65100'],
        ['#66BB6A', '#2E7D32'],
        ['#42A5F5', '#1565C0'],
        ['#AB47BC', '#6A1B9A'],
      ];
      for (let i = 0; i < 5; i++) {
        const su = -2.0 + i * 1.0;
        isoBox(ctx, su - 0.36, 1.28, su + 0.36, 1.76, 9, 21, '#F5EBDC', '#A1887F', '#6D4C41');
        isoBox(ctx, su - 0.4, 1.24, su + 0.4, 1.8, 21, 27, stallCols[i][0], stallCols[i][0], stallCols[i][1]);
      }
      return true;
    }

    // 17. PORT DE PLAISANCE & VOILIER (5×4 — stone quay, harbor beacon, bollards & luxury yacht!)
    case 'harbor_pier': {
      isoShadow(ctx, 2.46, 1.96, 0.22);
      isoBox(ctx, -2.38, -1.88, 2.38, -0.74, 0, 15, '#E2E7EA', '#A5B6C0', '#6E838F');
      isoBox(ctx, -2.38, -0.74, 2.38, 1.88, 0, 4, '#29B6F6', '#0288D1', '#01579B');
      // Timber planked pier projecting into crystal water with mooring bollards
      isoBox(ctx, -1.55, -0.74, -0.72, 1.58, 4, 12, '#CFA57B', '#9E744B', '#6D4C41');
      for (const pv of [-0.2, 0.55, 1.3]) {
        isoColumn(ctx, -0.82, pv, 2.4, 12, 18, '#FFE082', '#8A6A2E');
      }
      // Charming harbor cottage & miniature golden lighthouse
      isoBox(ctx, -0.2, -1.65, 1.6, -0.88, 15, 42, '#FAF7F0', '#DCE3E8', '#9BAEB8');
      drawSpireRoof(ctx, 0.7, -1.26, 0.96, 0.46, 42, 62, '#3A546E', '#1F3042', false);
      isoColumn(ctx, -2.0, -1.35, 9.5, 15, 62, '#FFFFFF', '#B8C6CE');
      drawGoldenDome(ctx, -2.0, -1.35, 62, 11, 16, false);

      // Graceful luxury sailboat moored in the harbor with reflection & pennant!
      const boat = iso(0.68, 0.56, 8);
      ctx.fillStyle = 'rgba(225, 245, 254, 0.42)';
      ctx.beginPath();
      ctx.ellipse(boat.x, boat.y + 4, 30, 10, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4E342E';
      ctx.beginPath();
      ctx.ellipse(boat.x, boat.y, 27, 9, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E6C98B';
      ctx.beginPath();
      ctx.ellipse(boat.x, boat.y - 2, 23, 6.5, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.moveTo(boat.x, boat.y - 4);
      ctx.lineTo(boat.x, boat.y - 56);
      ctx.lineTo(boat.x + 24, boat.y - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#E2E7EA';
      ctx.beginPath();
      ctx.moveTo(boat.x - 2, boat.y - 4);
      ctx.lineTo(boat.x - 2, boat.y - 46);
      ctx.lineTo(boat.x - 18, boat.y - 8);
      ctx.closePath();
      ctx.fill();
      drawBannerFlag(ctx, boat.x, boat.y - 55, '#E53935', '#FFE082', 10);
      return true;
    }

    // 18. TEMPLE SOLAIRE PYRAMIDAL (6×6 — golden ceremonial stairways, flaming braziers & solar disc!)
    case 'sun_temple': {
      isoShadow(ctx, 2.94, 2.94, 0.28);
      const steps = [
        { h: 2.84, z0: 0, z1: 28 },
        { h: 2.24, z0: 28, z1: 60 },
        { h: 1.64, z0: 60, z1: 92 },
        { h: 1.08, z0: 92, z1: 124 },
      ];
      for (const st of steps) {
        isoBox(ctx, -st.h, -st.h, st.h, st.h, st.z0, st.z1, '#F5E8CC', '#DFC698', '#B89B68', 'rgba(110,88,52,0.22)');
        isoBox(ctx, -st.h - 0.03, -st.h - 0.03, st.h + 0.03, st.h + 0.03, st.z1 - 4, st.z1, '#F7DF9E', '#D7B670', '#9E7B39');
      }
      // Ceremonial golden ramp stairways on BOTH front sides
      isoBox(ctx, -0.46, 1.05, 0.46, 2.88, 0, 124, '#F0D594', '#C5A059', '#94702E');
      isoBox(ctx, 1.05, -0.46, 2.88, 0.46, 0, 124, '#F0D594', '#C5A059', '#94702E');
      // Corner golden sanctuary torches
      for (const [tu, tv] of [[-2.5, 2.5], [2.5, 2.5], [2.5, -2.5]]) {
        isoColumn(ctx, tu, tv, 5.5, 28, 44, '#F5E8CC', '#B89B68');
        const fl = iso(tu, tv, 50);
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crowning golden sun sanctuary + radiant levitating solar disc!
      isoBox(ctx, -0.74, -0.74, 0.74, 0.74, 124, 156, '#FFF8D0', '#DFBE74', '#9E7B39');
      drawArchedPortal(ctx, 0, 0.76, 138, 16, 24, '#4E342E', '#FFE082');
      const disc = iso(0, 0, 184);
      const glow = ctx.createRadialGradient(disc.x, disc.y, 5, disc.x, disc.y, 56);
      glow.addColorStop(0, 'rgba(255, 243, 128, 0.95)');
      glow.addColorStop(0.5, 'rgba(255, 213, 79, 0.35)');
      glow.addColorStop(1, 'rgba(255, 213, 79, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(disc.x, disc.y, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc(disc.x, disc.y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFDE7';
      ctx.beginPath();
      ctx.arc(disc.x - 3, disc.y - 3, 8, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    // 19. OPÉRA ROYAL DE MARBRE (8×6 — Palais Garnier grand loggia, gilded statues & copper dome!)
    case 'royal_opera': {
      isoShadow(ctx, 3.9, 2.92, 0.26);
      isoBox(ctx, -3.84, -2.84, 3.84, 2.84, 0, 14, '#F0F3F5', '#CFD8DC', '#90A4AE');
      // Grand ceremonial marble foyer steps
      for (let s = 0; s < 3; s++) {
        isoBox(ctx, -2.2, 2.15 + s * 0.22, 2.2, 2.38 + s * 0.22, 0, 14 - s * 4, '#FFFFFF', '#CFD8DC', '#90A4AE');
      }
      isoBox(ctx, -3.35, -2.25, 3.35, 2.05, 14, 98, '#FAF7F0', '#E6DFD2', '#BEB6A6', 'rgba(65,58,48,0.22)');
      drawMasonryCourses(ctx, -3.35, -2.25, 3.35, 2.05, 14, 94, 16);
      // Glowing Parisian Grand Foyer arched windows & twin marble colonnades!
      drawFacadeWindows(ctx, 'left', 2.05, [-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4], [58], 10, 24, '#FFE082', '#5D4037');
      drawFacadeWindows(ctx, 'right', 3.35, [-1.4, -0.5, 0.4, 1.3], [46, 76], 9, 16, '#FFE082', '#4E342E');
      for (let u = -2.8; u <= 2.85; u += 0.8) {
        isoColumn(ctx, u, 2.12, 4.8, 14, 96, '#FFFFFF', '#A5B6C0');
      }
      // Ornate gilded cornice & sculpted golden corner lyre ornaments
      isoBox(ctx, -3.5, -2.4, 3.5, 2.2, 96, 108, '#F2D896', '#C5A059', '#94702E');
      for (const gu of [-3.1, 0, 3.1]) {
        const gp = iso(gu, 2.18, 114);
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(gp.x, gp.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Signature ribbed Parisian verdigris-copper & gold opera dome!
      drawGoldenDome(ctx, 0, -0.2, 108, 88, 98, false, ['#B2FEF7', '#4DB6AC', '#005B4F']);
      return true;
    }

    // 20. UNIVERSITÉ DES SCIENCES & ARTS (8×8 — collegiate quad, glowing windows & grand clock spire!)
    case 'grand_university': {
      isoShadow(ctx, 3.92, 3.92, 0.26);
      isoBox(ctx, -3.84, -3.84, 3.84, 3.84, 0, 12, '#DDE4E8', '#9BAEB8', '#6B828F');
      isoBox(ctx, -3.54, -3.54, 3.54, -2.1, 12, 86, '#FAF7F0', '#E4DDD0', '#BCB4A4');
      isoBox(ctx, -3.54, -2.1, -2.1, 3.54, 12, 78, '#FAF7F0', '#E4DDD0', '#BCB4A4');
      isoBox(ctx, 2.1, -2.1, 3.54, 3.54, 12, 78, '#FAF7F0', '#E4DDD0', '#BCB4A4');
      isoBox(ctx, -3.54, 2.1, 3.54, 3.54, 12, 68, '#FAF7F0', '#E4DDD0', '#BCB4A4');
      // Collegiate grand archway & warm library windows along all front walls
      drawArchedPortal(ctx, 0, 3.56, 30, 24, 34, '#4E342E', '#D7B670');
      drawFacadeWindows(ctx, 'left', 3.54, [-2.8, -2.0, -1.2, 1.2, 2.0, 2.8], [32, 54], 7.5, 13, '#FFE082', '#5D4037');
      drawFacadeWindows(ctx, 'right', 3.54, [-2.8, -1.8, -0.8, 0.2, 1.2, 2.2, 3.0], [34, 58], 7.5, 13, '#FFE082', '#4E342E');
      // Lush emerald botanical campus quad with flowering trees
      isoBox(ctx, -1.94, -1.94, 1.94, 1.94, 12, 15, '#81BE44', '#558B2F', '#33691E');
      bush(ctx, -1.15, -1.15, 25, 15, '#2E7D32', '#7CB342', '#F8BBD0');
      bush(ctx, 1.15, -1.15, 25, 15, '#2E7D32', '#7CB342', '#FFE082');
      bush(ctx, 0, 0.45, 27, 17, '#1B5E20', '#66BB6A', '#FFFFFF');
      // Textured slate roofs + soaring collegiate clock belfry & crenellations!
      drawSpireRoof(ctx, 0, -2.82, 3.6, 0.8, 86, 122, '#3B526B', '#1F2F42', false);
      drawSpireRoof(ctx, 2.82, 0.72, 0.78, 2.88, 78, 108, '#3B526B', '#1F2F42', false);
      isoBox(ctx, -0.76, -3.58, 0.76, -2.06, 86, 166, '#FFFDF7', '#E0E7EC', '#9EB0BA');
      drawCrenellations(ctx, -0.76, -3.58, 0.76, -2.06, 166, 5, 0.36);
      drawSpireRoof(ctx, 0, -2.82, 0.84, 0.84, 168, 236, '#334E6E', '#1B2B3E', true, '#C5A059');
      return true;
    }

    default:
      return false;
  }
}
