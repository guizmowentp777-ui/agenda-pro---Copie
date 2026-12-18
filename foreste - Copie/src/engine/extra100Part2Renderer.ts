import type { StructureId } from '../types/forest';
import {
  drawBannerFlag,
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
 * Seamless full-tile isometric diamond slab (-0.52..+0.52) so adjacent ground path tiles
 * fuse cleanly into wide boulevards, plazas & zen gardens.
 */
function fullPathSlab(
  ctx: CanvasRenderingContext2D,
  cTop: string,
  cBottom: string,
  stroke?: string
): void {
  const r = 0.52;
  const n = iso(-r, -r, 0);
  const e = iso(r, -r, 0);
  const s = iso(r, r, 0);
  const w = iso(-r, r, 0);
  const grad = ctx.createLinearGradient(n.x, n.y, s.x, s.y);
  grad.addColorStop(0, cTop);
  grad.addColorStop(1, cBottom);
  poly(ctx, [n, e, s, w], grad, stroke, stroke ? 0.8 : 0);
}

/**
 * Bespoke high-detail isometric renderers for the remaining 38 new structures:
 * 18 furniture_parks + 14 paths_walls + 6 monuments_art.
 * Returns true if the structureId was handled.
 */
export function drawExtra100Part2(
  ctx: CanvasRenderingContext2D,
  structureId: StructureId
): boolean {
  switch (structureId) {
    // =========================================================================
    // 4. BANCS, PARCS & LOISIRS (18)
    // =========================================================================
    case 'bench_marble': {
      isoShadow(ctx, 0.44, 0.34, 0.22);
      // Marble paving plinth
      isoBox(ctx, -0.44, -0.34, 0.44, 0.34, 0, 2.5, '#F5F7F8', '#CFD8DC', '#90A4AE');
      // Sculpted marble bench supports
      isoBox(ctx, -0.34, -0.14, -0.22, 0.16, 2.5, 11, '#FFFFFF', '#CFD8DC', '#90A4AE');
      isoBox(ctx, 0.22, -0.14, 0.34, 0.16, 2.5, 11, '#FFFFFF', '#CFD8DC', '#90A4AE');
      // Seat slab & gold trim
      isoBox(ctx, -0.38, -0.17, 0.38, 0.19, 11, 14.5, '#FFFFFF', '#E0E6EA', '#B0BEC5', 'rgba(90,105,115,0.28)');
      // Sculpted backrest with golden cresting
      isoBox(ctx, -0.36, -0.17, 0.36, -0.09, 14.5, 24, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.38, -0.18, 0.38, -0.08, 24, 26, '#FFE082', '#C5A059', '#8A6A2E');
      // Curved gold-capped armrests
      isoBox(ctx, -0.38, -0.15, -0.3, 0.17, 14.5, 19.5, '#FFE082', '#C5A059', '#8A6A2E');
      isoBox(ctx, 0.3, -0.15, 0.38, 0.17, 14.5, 19.5, '#FFE082', '#C5A059', '#8A6A2E');
      return true;
    }

    case 'bench_flower': {
      isoShadow(ctx, 0.46, 0.42, 0.24);
      isoBox(ctx, -0.44, -0.38, 0.44, 0.38, 0, 2.5, '#DCE3E8', '#9BAEB8', '#78909C');
      // Timber bench inside arbor
      isoBox(ctx, -0.3, -0.08, 0.3, 0.16, 2.5, 11.5, '#C49A71', '#8D6E63', '#5D4037');
      isoBox(ctx, -0.3, -0.12, 0.3, -0.04, 11.5, 21, '#A67B53', '#795548', '#4E342E');
      // Twin floral arbor posts
      isoBox(ctx, -0.38, -0.22, -0.3, -0.14, 2.5, 42, '#8D6E63', '#6D4C41', '#4E342E');
      isoBox(ctx, 0.3, -0.22, 0.38, -0.14, 2.5, 42, '#8D6E63', '#6D4C41', '#4E342E');
      isoBox(ctx, -0.38, 0.16, -0.3, 0.24, 2.5, 42, '#8D6E63', '#6D4C41', '#4E342E');
      isoBox(ctx, 0.3, 0.16, 0.38, 0.24, 2.5, 42, '#8D6E63', '#6D4C41', '#4E342E');
      // Arched top trellis roof
      isoBox(ctx, -0.42, -0.26, 0.42, 0.26, 41, 45, '#A67B53', '#795548', '#4E342E');
      // Lush climbing roses over the arbor
      for (const [u, v, z, r, fl] of [
        [-0.3, -0.15, 46, 10, '#F48FB1'],
        [0, -0.12, 49, 12, '#FFF176'],
        [0.3, -0.14, 46, 10, '#F06292'],
        [-0.18, 0.14, 47, 10, '#F48FB1'],
        [0.2, 0.16, 47, 10, '#FF8A80'],
      ] as [number, number, number, number, string][]) {
        const p = iso(u, v, z);
        drawFoliageBlob(ctx, p.x, p.y, r, '#2E7D32', '#66BB6A', fl);
      }
      // Twin hanging lanterns
      for (const lu of [-0.28, 0.28]) {
        const lp = iso(lu, 0.22, 36);
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'bench_picnic': {
      isoShadow(ctx, 0.88, 0.44, 0.22);
      // Attached benches (front & back)
      isoBox(ctx, -0.78, -0.36, 0.78, -0.2, 0, 10, '#C49A71', '#8D6E63', '#5D4037');
      isoBox(ctx, -0.78, 0.2, 0.78, 0.36, 0, 10, '#C49A71', '#8D6E63', '#5D4037');
      // Table support legs
      isoBox(ctx, -0.58, -0.18, -0.46, 0.18, 0, 17, '#8D6E63', '#6D4C41', '#4E342E');
      isoBox(ctx, 0.46, -0.18, 0.58, 0.18, 0, 17, '#8D6E63', '#6D4C41', '#4E342E');
      // Tabletop
      isoBox(ctx, -0.82, -0.2, 0.82, 0.2, 17, 20.5, '#D4A373', '#A67B53', '#6D4C41');
      // Red-and-white picnic cloth runner
      isoBox(ctx, -0.38, -0.21, 0.38, 0.21, 20.5, 21.4, '#FFFFFF', '#EF5350', '#C62828');
      for (let i = -2; i <= 2; i++) {
        isoBox(ctx, i * 0.14 - 0.04, -0.21, i * 0.14 + 0.04, 0.21, 21.4, 21.8, '#EF5350', '#C62828', '#B71C1C');
      }
      // Wicker picnic basket on tabletop
      isoBox(ctx, -0.2, -0.11, 0.12, 0.11, 21.8, 29.5, '#E6C27A', '#C59A4B', '#8D6E33');
      const bh = iso(-0.04, 0, 30);
      ctx.strokeStyle = '#6D4C41';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bh.x, bh.y - 2, 6, Math.PI, 0);
      ctx.stroke();
      // Little ceramic teapot beside basket
      const tp = iso(0.32, 0, 24);
      ctx.fillStyle = '#80DEEA';
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'park_swing': {
      isoShadow(ctx, 0.44, 0.42, 0.22);
      // Soft mulch/stone ground patch
      isoBox(ctx, -0.4, -0.36, 0.4, 0.36, 0, 2, '#E6C98B', '#C5A059', '#9A7938');
      // Cedar A-frame legs
      const topL = iso(-0.32, 0, 48);
      const topR = iso(0.32, 0, 48);
      ctx.strokeStyle = '#6D4C41';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      for (const [u, top] of [[-0.34, topL], [0.34, topR]] as [number, { x: number; y: number }][]) {
        const b1 = iso(u, -0.3, 2);
        const b2 = iso(u, 0.3, 2);
        ctx.beginPath();
        ctx.moveTo(b1.x, b1.y);
        ctx.lineTo(top.x, top.y);
        ctx.lineTo(b2.x, b2.y);
        ctx.stroke();
      }
      // Crossbar beam
      ctx.strokeStyle = '#8D6E63';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(topL.x - 4, topL.y);
      ctx.lineTo(topR.x + 4, topR.y);
      ctx.stroke();
      // Ropes & hanging wooden seat
      const r1Top = iso(-0.14, 0, 47);
      const r2Top = iso(0.14, 0, 47);
      const r1Bot = iso(-0.14, 0.05, 16);
      const r2Bot = iso(0.14, 0.05, 16);
      ctx.strokeStyle = '#E6D3B3';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r1Top.x, r1Top.y);
      ctx.lineTo(r1Bot.x, r1Bot.y);
      ctx.moveTo(r2Top.x, r2Top.y);
      ctx.lineTo(r2Bot.x, r2Bot.y);
      ctx.stroke();
      isoBox(ctx, -0.18, -0.05, 0.18, 0.14, 14, 17, '#D4A373', '#A67B53', '#6D4C41');
      // Flowering ivy garlands on the top beam
      for (const [u, fl] of [[-0.28, '#F48FB1'], [0, '#FFF176'], [0.28, '#CE93D8']] as [number, string][]) {
        const p = iso(u, 0, 50);
        drawFoliageBlob(ctx, p.x, p.y, 7.5, '#2E7D32', '#66BB6A', fl);
      }
      return true;
    }

    case 'park_hammock': {
      isoShadow(ctx, 0.88, 0.36, 0.2);
      // Two cedar end posts with golden caps
      isoBox(ctx, -0.82, -0.07, -0.72, 0.07, 0, 34, '#A67B53', '#795548', '#4E342E');
      isoBox(ctx, 0.72, -0.07, 0.82, 0.07, 0, 34, '#A67B53', '#795548', '#4E342E');
      isoBox(ctx, -0.83, -0.08, -0.71, 0.08, 34, 36.5, '#FFE082', '#C5A059', '#8A6A2E');
      isoBox(ctx, 0.71, -0.08, 0.83, 0.08, 34, 36.5, '#FFE082', '#C5A059', '#8A6A2E');
      // Hanging cream & gold woven hammock
      const pL = iso(-0.72, 0, 29);
      const pR = iso(0.72, 0, 29);
      const midTop = iso(0, -0.12, 16);
      const midBot = iso(0, 0.16, 11);
      ctx.fillStyle = '#FFF8E7';
      ctx.strokeStyle = '#C5A059';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.quadraticCurveTo(midTop.x, midTop.y, pR.x, pR.y);
      ctx.quadraticCurveTo(midBot.x, midBot.y, pL.x, pL.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Decorative turquoise accent stripe + cozy pillow
      ctx.strokeStyle = '#4DD0E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pL.x + (pR.x - pL.x) * 0.2, pL.y + 4);
      ctx.quadraticCurveTo(midBot.x, midBot.y - 4, pR.x - (pR.x - pL.x) * 0.2, pR.y + 4);
      ctx.stroke();
      const pil = iso(-0.34, 0, 21);
      ctx.fillStyle = '#F48FB1';
      ctx.beginPath();
      ctx.ellipse(pil.x, pil.y, 7.5, 4.2, -0.25, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'park_telescope': {
      isoShadow(ctx, 0.42, 0.42, 0.22);
      // Circular marble viewing pad
      const base = iso(0, 0, 0);
      ctx.fillStyle = '#B0BEC5';
      ctx.beginPath();
      ctx.ellipse(base.x, base.y + 2, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ECEFF1';
      ctx.beginPath();
      ctx.ellipse(base.x, base.y, 21, 9.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tripod wooden legs
      const pivot = iso(0, 0, 28);
      ctx.strokeStyle = '#6D4C41';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (const [u, v] of [[-0.24, 0.2], [0.24, 0.2], [0, -0.25]]) {
        const foot = iso(u, v, 1);
        ctx.beginPath();
        ctx.moveTo(foot.x, foot.y);
        ctx.lineTo(pivot.x, pivot.y);
        ctx.stroke();
      }
      // Brass yoke + gleaming diagonal telescope tube
      ctx.fillStyle = '#C5A059';
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(pivot.x - 11, pivot.y + 7);
      ctx.lineTo(pivot.x + 16, pivot.y - 14);
      ctx.stroke();
      ctx.strokeStyle = '#8A6A2E';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pivot.x - 11, pivot.y + 7);
      ctx.lineTo(pivot.x + 16, pivot.y - 14);
      ctx.stroke();
      // Glowing cyan objective lens
      ctx.fillStyle = '#80DEEA';
      ctx.beginPath();
      ctx.ellipse(pivot.x + 16.5, pivot.y - 14.5, 4.2, 2.8, -0.7, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'park_easel': {
      isoShadow(ctx, 0.4, 0.4, 0.2);
      // Small painter stool beside easel
      isoBox(ctx, 0.16, 0.14, 0.34, 0.3, 0, 11, '#C49A71', '#8D6E63', '#5D4037');
      // Wooden A-frame easel legs
      const topE = iso(-0.08, -0.06, 44);
      ctx.strokeStyle = '#8D6E63';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (const [u, v] of [[-0.26, 0.16], [0.12, 0.22], [-0.14, -0.28]]) {
        const f = iso(u, v, 0);
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(topE.x, topE.y);
        ctx.stroke();
      }
      // Framed landscape painting canvas
      const c1 = iso(-0.24, 0.08, 17);
      const c2 = iso(0.1, 0.14, 17);
      const c3 = iso(0.08, 0.06, 39);
      const c4 = iso(-0.26, 0, 39);
      poly(ctx, [c1, c2, c3, c4], '#FFFDF7', '#6D4C41', 1.8);
      // Sky + sunlit hill painted on canvas
      const midL = { x: (c1.x + c4.x) * 0.5, y: (c1.y + c4.y) * 0.5 };
      const midR = { x: (c2.x + c3.x) * 0.5, y: (c2.y + c3.y) * 0.5 };
      poly(ctx, [midL, midR, c3, c4], '#4FC3F7');
      poly(ctx, [c1, c2, midR, midL], '#8BC34A');
      // Tiny golden sun in painting
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc((c3.x + c4.x) * 0.5 + 3, (c3.y + c4.y) * 0.5 + 5, 2.8, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'park_mailbox': {
      isoShadow(ctx, 0.34, 0.34, 0.22);
      // Stone base + flowers
      isoBox(ctx, -0.28, -0.28, 0.28, 0.28, 0, 4, '#DCE3E8', '#9BAEB8', '#6B828F');
      // Midnight-blue cast-iron pillar mailbox
      isoColumn(ctx, 0, 0, 9.5, 4, 34, '#3B6EA5', '#1C3B61');
      // Rounded gold-rimmed cap
      drawGoldenDome(ctx, 0, 0, 10.5, 34, 9, false, ['#5C8EC9', '#2E5685', '#172E4D']);
      // Brass mail slot & royal crest
      const slot = iso(0, 0.2, 26);
      ctx.fillStyle = '#FFE082';
      ctx.fillRect(slot.x - 4.5, slot.y - 1.2, 9, 2.4);
      // Small flowers at base
      for (const [u, v, col] of [[-0.24, 0.24, '#F48FB1'], [0.24, 0.22, '#FFF176']] as [number, number, string][]) {
        const fp = iso(u, v, 5);
        drawFoliageBlob(ctx, fp.x, fp.y, 5.5, '#2E7D32', '#66BB6A', col);
      }
      return true;
    }

    case 'park_signpost': {
      isoShadow(ctx, 0.32, 0.32, 0.22);
      // Grass/stone base collar
      isoBox(ctx, -0.22, -0.22, 0.22, 0.22, 0, 4, '#CFD8DC', '#90A4AE', '#607D8B');
      // Tall oak timber post
      isoBox(ctx, -0.08, -0.08, 0.08, 0.08, 4, 48, '#A67B53', '#795548', '#4E342E');
      isoBox(ctx, -0.1, -0.1, 0.1, 0.1, 48, 51, '#FFE082', '#C5A059', '#8A6A2E');
      // Three directional wooden arrow boards
      isoBox(ctx, -0.44, -0.05, 0.06, 0.05, 37, 43, '#E6C98B', '#C5A059', '#8A6A2E');
      isoBox(ctx, -0.04, -0.05, 0.46, 0.05, 30, 36, '#D4A373', '#A67B53', '#6D4C41');
      isoBox(ctx, -0.05, -0.42, 0.05, 0.06, 23, 29, '#E6C98B', '#C5A059', '#8A6A2E');
      return true;
    }

    case 'park_birdbath': {
      isoShadow(ctx, 0.36, 0.36, 0.2);
      // Stepped marble plinth + fluted pedestal
      isoBox(ctx, -0.28, -0.28, 0.28, 0.28, 0, 4, '#F5F7F8', '#CFD8DC', '#90A4AE');
      isoColumn(ctx, 0, 0, 6.5, 4, 24, '#FFFFFF', '#B0BEC5');
      // Sculpted water basin
      const bowl = iso(0, 0, 26);
      ctx.fillStyle = '#B0BEC5';
      ctx.beginPath();
      ctx.ellipse(bowl.x, bowl.y + 3, 17, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(bowl.x, bowl.y, 17, 7.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4FC3F7';
      ctx.beginPath();
      ctx.ellipse(bowl.x, bowl.y, 13.2, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Two cute azure songbirds perched on rim
      for (const dx of [-11, 10]) {
        ctx.fillStyle = '#29B6F6';
        ctx.beginPath();
        ctx.arc(bowl.x + dx, bowl.y - 3, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(bowl.x + dx + (dx < 0 ? 2.5 : -2.5), bowl.y - 3.4, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'park_sundial_gold': {
      isoShadow(ctx, 0.38, 0.38, 0.22);
      isoBox(ctx, -0.34, -0.34, 0.34, 0.34, 0, 5, '#FAF8F3', '#D4CBB8', '#A19682');
      isoColumn(ctx, 0, 0, 8.5, 5, 29, '#FAF8F3', '#BDB5A4');
      isoBox(ctx, -0.22, -0.22, 0.22, 0.22, 29, 32, '#FFE082', '#C5A059', '#8A6A2E');
      // Brass dial face & triangular gnomon
      const dial = iso(0, 0, 32.5);
      ctx.fillStyle = '#FFF2C2';
      ctx.strokeStyle = '#8A6A2E';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(dial.x, dial.y, 12, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      poly(
        ctx,
        [
          { x: dial.x - 4, y: dial.y },
          { x: dial.x + 5, y: dial.y },
          { x: dial.x + 3, y: dial.y - 12 },
        ],
        '#D7B670',
        '#7A5B22',
        1
      );
      return true;
    }

    case 'park_newsstand': {
      isoShadow(ctx, 0.44, 0.44, 0.24);
      // Stone curb base
      isoBox(ctx, -0.42, -0.42, 0.42, 0.42, 0, 4, '#CFD8DC', '#90A4AE', '#607D8B');
      // Parisian dark-emerald octagonal kiosk body
      isoBox(ctx, -0.34, -0.34, 0.34, 0.34, 4, 38, '#2E7D32', '#1B5E20', '#124016');
      // Warm illuminated magazine showcase window on front
      isoBox(ctx, -0.24, 0.33, 0.24, 0.36, 12, 31, '#FFE082', '#FFF59D', '#C5A059');
      // Colorful mini magazine covers inside showcase
      for (const [u, col] of [[-0.14, '#EF5350'], [0, '#42A5F5'], [0.14, '#FFA726']] as [number, string][]) {
        const m = iso(u, 0.37, 22);
        ctx.fillStyle = col;
        ctx.fillRect(m.x - 2.6, m.y - 4, 5.2, 7.5);
      }
      // Overhanging scrolled cornice & dome
      isoBox(ctx, -0.42, -0.42, 0.42, 0.42, 38, 42, '#C5A059', '#1B5E20', '#0F3813');
      drawGoldenDome(ctx, 0, 0, 22, 42, 18, true, ['#43A047', '#1B5E20', '#0D3311']);
      return true;
    }

    case 'park_string_lights': {
      isoShadow(ctx, 0.88, 0.24, 0.16);
      // Twin cedar light poles
      isoBox(ctx, -0.82, -0.06, -0.74, 0.06, 0, 50, '#8D6E63', '#6D4C41', '#4E342E');
      isoBox(ctx, 0.74, -0.06, 0.82, 0.06, 0, 50, '#8D6E63', '#6D4C41', '#4E342E');
      // Catenary wire draped between poles
      const pL = iso(-0.78, 0, 48);
      const pR = iso(0.78, 0, 48);
      const pM = iso(0, 0, 34);
      ctx.strokeStyle = '#37474F';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.quadraticCurveTo(pM.x, pM.y, pR.x, pR.y);
      ctx.stroke();
      // 7 glowing golden guinguette bulbs along the curve
      for (let i = 1; i <= 7; i++) {
        const t = i / 8;
        const bx = (1 - t) * (1 - t) * pL.x + 2 * (1 - t) * t * pM.x + t * t * pR.x;
        const by = (1 - t) * (1 - t) * pL.y + 2 * (1 - t) * t * pM.y + t * t * pR.y;
        const halo = ctx.createRadialGradient(bx, by + 2, 0.5, bx, by + 2, 9);
        halo.addColorStop(0, 'rgba(255, 245, 157, 0.95)');
        halo.addColorStop(0.45, 'rgba(255, 213, 79, 0.45)');
        halo.addColorStop(1, 'rgba(255, 213, 79, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(bx, by + 2, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFDE7';
        ctx.beginPath();
        ctx.arc(bx, by + 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'park_campfire': {
      isoShadow(ctx, 0.92, 0.92, 0.2);
      // Warm dirt clearing pad
      const center = iso(0, 0, 0);
      ctx.fillStyle = 'rgba(141, 110, 99, 0.55)';
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, 44, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      // Four log benches around the fire ring
      isoBox(ctx, -0.64, -0.82, 0.24, -0.62, 0, 9, '#A67B53', '#795548', '#4E342E');
      isoBox(ctx, -0.24, 0.62, 0.64, 0.82, 0, 9, '#A67B53', '#795548', '#4E342E');
      isoBox(ctx, -0.84, -0.3, -0.64, 0.54, 0, 9, '#A67B53', '#795548', '#4E342E');
      isoBox(ctx, 0.64, -0.54, 0.84, 0.3, 0, 9, '#A67B53', '#795548', '#4E342E');
      // Ring of fieldstones
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const st = iso(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 3);
        ctx.fillStyle = i % 2 === 0 ? '#90A4AE' : '#78909C';
        ctx.beginPath();
        ctx.ellipse(st.x, st.y, 5.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crossed firewood logs & glowing embers
      isoBox(ctx, -0.22, -0.07, 0.22, 0.07, 1, 6, '#5D4037', '#4E342E', '#3E2723');
      isoBox(ctx, -0.07, -0.22, 0.07, 0.22, 1, 6, '#6D4C41', '#4E342E', '#3E2723');
      // Warm campfire glow & layered flame
      const fBase = iso(0, 0, 7);
      const glow = ctx.createRadialGradient(fBase.x, fBase.y - 6, 2, fBase.x, fBase.y - 6, 26);
      glow.addColorStop(0, 'rgba(255, 224, 130, 0.85)');
      glow.addColorStop(0.5, 'rgba(255, 112, 67, 0.35)');
      glow.addColorStop(1, 'rgba(255, 112, 67, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fBase.x, fBase.y - 6, 26, 0, Math.PI * 2);
      ctx.fill();
      poly(
        ctx,
        [
          { x: fBase.x - 9, y: fBase.y + 2 },
          { x: fBase.x, y: fBase.y - 22 },
          { x: fBase.x + 9, y: fBase.y + 2 },
        ],
        '#FF7043'
      );
      poly(
        ctx,
        [
          { x: fBase.x - 5, y: fBase.y + 1 },
          { x: fBase.x, y: fBase.y - 15 },
          { x: fBase.x + 5, y: fBase.y + 1 },
        ],
        '#FFE082'
      );
      return true;
    }

    case 'park_chess': {
      isoShadow(ctx, 0.96, 0.96, 0.22);
      // Marble terrace frame
      isoBox(ctx, -0.94, -0.94, 0.94, 0.94, 0, 5, '#C5A059', '#9A7938', '#6B5220');
      // 4×4 giant chessboard squares
      const step = 0.42;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const u0 = -0.84 + c * step;
          const v0 = -0.84 + r * step;
          const isLight = (r + c) % 2 === 0;
          poly(
            ctx,
            [
              iso(u0, v0, 5.2),
              iso(u0 + step, v0, 5.2),
              iso(u0 + step, v0 + step, 5.2),
              iso(u0, v0 + step, 5.2),
            ],
            isLight ? '#FAF8F3' : '#263238'
          );
        }
      }
      // Sculpted giant ivory & onyx chess pieces
      const pieces: [number, number, boolean, number][] = [
        [-0.63, -0.63, false, 24],
        [-0.21, -0.63, false, 29],
        [0.63, -0.21, false, 20],
        [-0.21, 0.21, true, 22],
        [0.21, 0.63, true, 29],
        [0.63, 0.63, true, 24],
      ];
      for (const [u, v, white, h] of pieces) {
        isoColumn(
          ctx,
          u,
          v,
          6.5,
          5.2,
          5.2 + h,
          white ? '#FFFDF7' : '#37474F',
          white ? '#B0BEC5' : '#101820'
        );
        const top = iso(u, v, 5.2 + h + 2);
        ctx.fillStyle = white ? '#FFE082' : '#90A4AE';
        ctx.beginPath();
        ctx.arc(top.x, top.y, h > 26 ? 5 : 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'park_balloon': {
      isoShadow(ctx, 0.92, 0.92, 0.24);
      // Circular stone launch pad & timber bollards
      const base = iso(0, 0, 0);
      ctx.fillStyle = '#9BAEB8';
      ctx.beginPath();
      ctx.ellipse(base.x, base.y + 3, 44, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E6D3B3';
      ctx.beginPath();
      ctx.ellipse(base.x, base.y, 42, 16.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Woven wicker basket floating just above ground
      isoBox(ctx, -0.28, -0.28, 0.28, 0.28, 8, 25, '#D4A373', '#A67B53', '#6D4C41');
      // Tether ropes to bollards
      ctx.strokeStyle = '#C5A059';
      ctx.lineWidth = 1.2;
      for (const [u, v] of [[-0.7, 0.1], [0.7, 0.1], [0, 0.68]]) {
        const b = iso(u, v, 4);
        const c = iso(u * 0.35, v * 0.35, 16);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.stroke();
      }
      // Suspension lines & burner glow
      const bTop = iso(0, 0, 44);
      ctx.strokeStyle = '#5D4037';
      ctx.lineWidth = 1.5;
      for (const [u, v] of [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]]) {
        const bp = iso(u, v, 25);
        ctx.beginPath();
        ctx.moveTo(bp.x, bp.y);
        ctx.lineTo(bTop.x, bTop.y);
        ctx.stroke();
      }
      const flame = iso(0, 0, 34);
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc(flame.x, flame.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Grand gold & royal-blue striped hot-air balloon envelope floating high!
      const env = iso(0, 0, 88);
      const rX = 40;
      const rY = 44;
      // Balloon base teardrop silhouette
      const grad = ctx.createRadialGradient(env.x - 12, env.y - 14, 6, env.x, env.y, 48);
      grad.addColorStop(0, '#FFF5CC');
      grad.addColorStop(0.55, '#C5A059');
      grad.addColorStop(1, '#7A5B22');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(env.x - 12, env.y + 42);
      ctx.bezierCurveTo(env.x - rX - 6, env.y + 16, env.x - rX, env.y - rY, env.x, env.y - rY);
      ctx.bezierCurveTo(env.x + rX, env.y - rY, env.x + rX + 6, env.y + 16, env.x + 12, env.y + 42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6D4C23';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Royal midnight-blue vertical gores
      ctx.fillStyle = '#1E467A';
      for (const [dx1, dx2] of [[-22, -9], [9, 22]]) {
        ctx.beginPath();
        ctx.moveTo(env.x + dx1 * 0.35, env.y + 41);
        ctx.quadraticCurveTo(env.x + dx1 * 1.45, env.y - 4, env.x, env.y - rY + 1);
        ctx.quadraticCurveTo(env.x + dx2 * 1.45, env.y - 4, env.x + dx2 * 0.35, env.y + 41);
        ctx.closePath();
        ctx.fill();
      }
      // Equatorial golden ornamental band
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(env.x - 38, env.y - 3);
      ctx.quadraticCurveTo(env.x, env.y + 8, env.x + 38, env.y - 3);
      ctx.stroke();
      return true;
    }

    case 'park_stage': {
      isoShadow(ctx, 1.44, 0.94, 0.25);
      // Raised oak acoustic deck with front steps
      isoBox(ctx, -1.4, -0.88, 1.4, 0.88, 0, 14, '#C49A71', '#8D6E63', '#5D4037');
      isoBox(ctx, -0.65, 0.88, 0.65, 1.02, 0, 7, '#D4A373', '#A67B53', '#6D4C41');
      // Back wall & crimson velvet theatre curtains
      isoBox(ctx, -1.32, -0.82, 1.32, -0.68, 14, 58, '#263238', '#37474F', '#1B252B');
      isoBox(ctx, -1.26, -0.68, -0.82, -0.5, 14, 56, '#E53935', '#C62828', '#8E0000');
      isoBox(ctx, 0.82, -0.68, 1.26, -0.5, 14, 56, '#E53935', '#C62828', '#8E0000');
      // Corner golden proscenium columns
      isoColumn(ctx, -1.25, 0.72, 6, 14, 58, '#FFF8E1', '#C5A059');
      isoColumn(ctx, 1.25, 0.72, 6, 14, 58, '#FFF8E1', '#C5A059');
      // Arched acoustic white-and-gold canopy roof
      isoBox(ctx, -1.42, -0.9, 1.42, 0.86, 58, 65, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -1.26, -0.74, 1.26, 0.7, 65, 72, '#FFFDF7', '#E6C98B', '#B89143');
      // Grand piano silhouette on stage + warm footlights
      isoBox(ctx, -0.42, -0.22, 0.22, 0.22, 14, 29, '#263238', '#151D22', '#0D1318');
      for (const fu of [-0.95, -0.45, 0, 0.45, 0.95]) {
        const fl = iso(fu, 0.8, 15.5);
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'park_carousel': {
      isoShadow(ctx, 1.42, 1.42, 0.26);
      // Stepped circular wooden festive platform
      const c0 = iso(0, 0, 0);
      ctx.fillStyle = '#8D6E63';
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y + 4, 68, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D4A373';
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y - 3, 66, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      // Center ornate gilded drum
      isoColumn(ctx, 0, 0, 18, 6, 56, '#FFF5CC', '#C5A059');
      // 6 outer golden carousel poles + cute painted horses
      const horseCols = ['#FFFFFF', '#FFCC80', '#F48FB1', '#81D4FA', '#FFE082', '#CE93D8'];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const u = Math.cos(a) * 0.92;
        const v = Math.sin(a) * 0.92;
        const pBot = iso(u, v, 6);
        const pTop = iso(u, v, 56);
        ctx.strokeStyle = '#FFE082';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(pBot.x, pBot.y);
        ctx.lineTo(pTop.x, pTop.y);
        ctx.stroke();
        // Painted carousel horse
        const hPos = iso(u, v, 24 + (i % 2) * 7);
        ctx.fillStyle = horseCols[i];
        ctx.beginPath();
        ctx.ellipse(hPos.x, hPos.y, 8, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E53935';
        ctx.fillRect(hPos.x - 3, hPos.y - 3, 6, 3);
      }
      // Festive scalloped valance rim with glowing fairy bulbs
      const rim = iso(0, 0, 56);
      ctx.fillStyle = '#C62828';
      ctx.beginPath();
      ctx.ellipse(rim.x, rim.y + 5, 68, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.ellipse(rim.x, rim.y + 1, 68, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      // Red & cream striped conical big-top roof
      const apex = iso(0, 0, 108);
      for (let i = 0; i < 12; i++) {
        const a1 = (i / 12) * Math.PI * 2;
        const a2 = ((i + 1) / 12) * Math.PI * 2;
        const p1 = { x: rim.x + Math.cos(a1) * 67, y: rim.y + Math.sin(a1) * 24 };
        const p2 = { x: rim.x + Math.cos(a2) * 67, y: rim.y + Math.sin(a2) * 24 };
        poly(ctx, [p1, p2, apex], i % 2 === 0 ? '#E53935' : '#FFFDF7', 'rgba(120,40,30,0.2)', 0.6);
      }
      // Warm perimeter lights + summit pennant flag
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI;
        const lx = rim.x + Math.cos(a) * 62;
        const ly = rim.y + 6 + Math.sin(a) * 21;
        ctx.fillStyle = '#FFF9C4';
        ctx.beginPath();
        ctx.arc(lx, ly, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      drawBannerFlag(ctx, apex.x, apex.y, '#C5A059', '#FFE082', 16);
      return true;
    }

    // =========================================================================
    // 5. CHEMINS, CLÔTURES & PONTS (14)
    // =========================================================================
    case 'path_marble': {
      fullPathSlab(ctx, '#FFFFFF', '#E6E9ED', 'rgba(197,160,89,0.55)');
      // Inner gilded inlay diamond
      const r = 0.39;
      poly(
        ctx,
        [iso(-r, -r, 0.2), iso(r, -r, 0.2), iso(r, r, 0.2), iso(-r, r, 0.2)],
        'rgba(255, 255, 255, 0.35)',
        '#C5A059',
        1.1
      );
      return true;
    }

    case 'path_brick': {
      fullPathSlab(ctx, '#D47348', '#B85A34', 'rgba(93,50,35,0.35)');
      // Terracotta mortar grid lines
      ctx.strokeStyle = 'rgba(245, 222, 195, 0.45)';
      ctx.lineWidth = 0.9;
      for (const t of [-0.25, 0, 0.25]) {
        const a = iso(-0.48, t, 0.2);
        const b = iso(0.48, t, 0.2);
        const c = iso(t, -0.48, 0.2);
        const d = iso(t, 0.48, 0.2);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }
      return true;
    }

    case 'path_cobble': {
      fullPathSlab(ctx, '#8A9CA6', '#6D808C', 'rgba(45,60,70,0.3)');
      const stones: [number, number, string][] = [
        [-0.24, -0.22, '#B0BEC5'],
        [0.18, -0.24, '#90A4AE'],
        [-0.2, 0.18, '#90A4AE'],
        [0.22, 0.2, '#CFD8DC'],
        [0, 0, '#B0BEC5'],
      ];
      for (const [u, v, col] of stones) {
        const p = iso(u, v, 0.3);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 7.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'path_sand': {
      fullPathSlab(ctx, '#F2DC9F', '#DFC078', 'rgba(180,145,80,0.28)');
      for (const [u, v] of [[-0.22, -0.1], [0.24, -0.15], [-0.08, 0.24], [0.18, 0.16]]) {
        const p = iso(u, v, 0.3);
        ctx.fillStyle = 'rgba(161, 130, 75, 0.42)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'path_mosaic': {
      fullPathSlab(ctx, '#1A2D46', '#101E30', '#C5A059');
      // Gold geometric compass rosette inside tile
      poly(
        ctx,
        [iso(0, -0.36, 0.3), iso(0.36, 0, 0.3), iso(0, 0.36, 0.3), iso(-0.36, 0, 0.3)],
        '#C5A059',
        '#FFE082',
        1
      );
      poly(
        ctx,
        [iso(0, -0.18, 0.4), iso(0.18, 0, 0.4), iso(0, 0.18, 0.4), iso(-0.18, 0, 0.4)],
        '#29B6F6'
      );
      return true;
    }

    case 'path_gravel_zen': {
      fullPathSlab(ctx, '#F5F7F8', '#E0E5E8', 'rgba(176,190,197,0.45)');
      // Raked parallel zen lines
      ctx.strokeStyle = 'rgba(144, 164, 174, 0.55)';
      ctx.lineWidth = 1;
      for (const t of [-0.36, -0.18, 0, 0.18, 0.36]) {
        const a = iso(-0.46, t, 0.25);
        const b = iso(0.46, t, 0.25);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      return true;
    }

    case 'fence_wood': {
      isoShadow(ctx, 0.48, 0.18, 0.18);
      // 3 rustic oak fence posts
      for (const u of [-0.42, 0, 0.42]) {
        isoBox(ctx, u - 0.06, -0.06, u + 0.06, 0.06, 0, 24, '#C49A71', '#8D6E63', '#5D4037');
      }
      // Twin horizontal timber rails
      isoBox(ctx, -0.48, -0.03, 0.48, 0.03, 15, 19, '#D4A373', '#A67B53', '#6D4C41');
      isoBox(ctx, -0.48, -0.03, 0.48, 0.03, 7, 11, '#D4A373', '#A67B53', '#6D4C41');
      return true;
    }

    case 'fence_iron': {
      isoShadow(ctx, 0.48, 0.18, 0.2);
      // Carved stone base curb
      isoBox(ctx, -0.48, -0.1, 0.48, 0.1, 0, 8, '#ECEFF1', '#B0BEC5', '#78909C');
      // Wrought-iron railings & vertical spears tipped in gold
      isoBox(ctx, -0.48, -0.02, 0.48, 0.02, 23, 25, '#263238', '#151D22', '#0D1318');
      for (let i = -3; i <= 3; i++) {
        const u = i * 0.14;
        const pB = iso(u, 0, 8);
        const pT = iso(u, 0, 29);
        ctx.strokeStyle = '#263238';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pB.x, pB.y);
        ctx.lineTo(pT.x, pT.y);
        ctx.stroke();
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(pT.x, pT.y - 1.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'fence_hedge': {
      isoShadow(ctx, 0.5, 0.26, 0.22);
      // Clean geometric Versailles emerald boxwood hedge
      isoBox(ctx, -0.48, -0.2, 0.48, 0.2, 0, 23, '#66BB6A', '#388E3C', '#1B5E20', 'rgba(20,60,25,0.22)');
      for (const u of [-0.32, 0, 0.32]) {
        const p = iso(u, 0, 24);
        drawFoliageBlob(ctx, p.x, p.y, 8, '#2E7D32', '#81C784');
      }
      return true;
    }

    case 'fence_hedge_flowers': {
      isoShadow(ctx, 0.5, 0.26, 0.22);
      isoBox(ctx, -0.48, -0.2, 0.48, 0.2, 0, 23, '#66BB6A', '#388E3C', '#1B5E20', 'rgba(20,60,25,0.22)');
      const cols = ['#F48FB1', '#FFF176', '#FFFFFF', '#FF8A80'];
      for (let i = 0; i < 4; i++) {
        const u = -0.34 + i * 0.23;
        const p = iso(u, 0.04, 23.5);
        drawFoliageBlob(ctx, p.x, p.y, 7.5, '#2E7D32', '#81C784', cols[i]);
      }
      return true;
    }

    case 'fence_bamboo': {
      isoShadow(ctx, 0.48, 0.16, 0.18);
      // 7 vertical green bamboo stalks
      for (let i = -3; i <= 3; i++) {
        const u = i * 0.14;
        const h = 25 + (Math.abs(i) % 2) * 3;
        isoBox(ctx, u - 0.045, -0.045, u + 0.045, 0.045, 0, h, '#AED581', '#7CB342', '#558B2F');
      }
      // Horizontal bamboo binder & dark hemp lashings
      isoBox(ctx, -0.48, -0.06, 0.48, 0.06, 17, 20, '#9CCC65', '#689F38', '#33691E');
      isoBox(ctx, -0.48, -0.06, 0.48, 0.06, 8, 11, '#9CCC65', '#689F38', '#33691E');
      return true;
    }

    case 'fence_pillar_gold': {
      isoShadow(ctx, 0.34, 0.34, 0.24);
      isoBox(ctx, -0.3, -0.3, 0.3, 0.3, 0, 6, '#ECEFF1', '#B0BEC5', '#78909C');
      isoBox(ctx, -0.22, -0.22, 0.22, 0.22, 6, 36, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.28, -0.28, 0.28, 0.28, 36, 40, '#FFE082', '#C5A059', '#8A6A2E');
      // Gleaming golden finial sphere
      const orb = iso(0, 0, 47);
      const grad = ctx.createRadialGradient(orb.x - 3, orb.y - 3, 1, orb.x, orb.y, 9);
      grad.addColorStop(0, '#FFFDF0');
      grad.addColorStop(0.5, '#FFE082');
      grad.addColorStop(1, '#9A742B');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'gate_iron_arch': {
      isoShadow(ctx, 0.94, 0.38, 0.24);
      // Twin grand limestone gate pillars with lanterns
      for (const pu of [-0.78, 0.78]) {
        isoBox(ctx, pu - 0.18, -0.18, pu + 0.18, 0.18, 0, 48, '#FAF8F3', '#CFD8DC', '#90A4AE');
        isoBox(ctx, pu - 0.22, -0.22, pu + 0.22, 0.22, 48, 52, '#FFE082', '#C5A059', '#8A6A2E');
        const lp = iso(pu, 0, 58);
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Open wrought-iron gate leaves
      isoBox(ctx, -0.6, -0.02, -0.26, 0.18, 4, 34, '#263238', '#151D22', '#0D1318');
      isoBox(ctx, 0.26, -0.02, 0.6, 0.18, 4, 34, '#263238', '#151D22', '#0D1318');
      // Ornate wrought-iron & gold scrolled archway overhead
      const aL = iso(-0.74, 0, 48);
      const aR = iso(0.74, 0, 48);
      const aTop = iso(0, 0, 74);
      ctx.strokeStyle = '#263238';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(aL.x, aL.y);
      ctx.quadraticCurveTo(aTop.x, aTop.y, aR.x, aR.y);
      ctx.stroke();
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(aL.x, aL.y - 3);
      ctx.quadraticCurveTo(aTop.x, aTop.y - 4, aR.x, aR.y - 3);
      ctx.stroke();
      // Central golden medallion crest
      const cr = iso(0, 0, 62);
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc(cr.x, cr.y, 5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'bridge_marble': {
      isoShadow(ctx, 0.96, 0.46, 0.22);
      // Arched white marble deck segments
      isoBox(ctx, -0.96, -0.38, -0.52, 0.38, 0, 8, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.52, -0.38, 0.52, 0.38, 6, 15, '#FFFFFF', '#DCE3E8', '#9BAEB8');
      isoBox(ctx, 0.52, -0.38, 0.96, 0.38, 0, 8, '#FAF8F3', '#CFD8DC', '#90A4AE');
      // Carved marble balustrades on both edges
      isoBox(ctx, -0.92, -0.4, 0.92, -0.31, 14, 24, '#FFFFFF', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.92, 0.31, 0.92, 0.4, 14, 24, '#FFFFFF', '#CFD8DC', '#90A4AE');
      // Four golden bridge corner lanterns
      for (const [u, v] of [[-0.86, -0.35], [0.86, -0.35], [-0.86, 0.35], [0.86, 0.35]]) {
        const lp = iso(u, v, 27);
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    // =========================================================================
    // 6. STATUES, ART & MONUMENTS (6)
    // =========================================================================
    case 'art_lion_statue': {
      isoShadow(ctx, 0.42, 0.42, 0.24);
      // Stepped royal marble pedestal
      isoBox(ctx, -0.38, -0.38, 0.38, 0.38, 0, 6, '#ECEFF1', '#B0BEC5', '#78909C');
      isoBox(ctx, -0.28, -0.28, 0.28, 0.28, 6, 20, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.31, -0.31, 0.31, 0.31, 20, 22.5, '#FFE082', '#C5A059', '#8A6A2E');
      // Sculpted burnished-gold guardian lion crouching proudly
      isoBox(ctx, -0.22, -0.1, 0.16, 0.12, 22.5, 33, '#FFE082', '#D7B670', '#9A742B');
      // Regal flowing mane & head
      const mane = iso(0.14, 0.02, 36);
      ctx.fillStyle = '#C59A3D';
      ctx.beginPath();
      ctx.arc(mane.x, mane.y, 9.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc(mane.x + 2, mane.y - 1, 6, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'art_golden_stag': {
      isoShadow(ctx, 0.92, 0.92, 0.26);
      // Marble sanctuary base & emerald turf inlay
      isoBox(ctx, -0.86, -0.86, 0.86, 0.86, 0, 8, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.62, -0.62, 0.62, 0.62, 8, 22, '#FFFFFF', '#DCE3E8', '#9BAEB8');
      isoBox(ctx, -0.66, -0.66, 0.66, 0.66, 22, 25, '#FFE082', '#C5A059', '#8A6A2E');
      // Four corner floral accents
      for (const [u, v] of [[-0.74, -0.74], [0.74, -0.74], [-0.74, 0.74], [0.74, 0.74]]) {
        const fp = iso(u, v, 9);
        drawFoliageBlob(ctx, fp.x, fp.y, 7, '#2E7D32', '#66BB6A', '#FFE082');
      }
      // Sculpted golden forest stag legs, torso, graceful neck & branched antlers
      const legs: [number, number][] = [[-0.24, -0.1], [-0.24, 0.1], [0.22, -0.1], [0.22, 0.1]];
      ctx.strokeStyle = '#B89143';
      ctx.lineWidth = 3.2;
      for (const [u, v] of legs) {
        const b = iso(u, v, 25);
        const t = iso(u, v, 47);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();
      }
      isoBox(ctx, -0.28, -0.12, 0.28, 0.12, 46, 58, '#FFF2C2', '#D7B670', '#9A742B');
      // Graceful neck & head
      const neckB = iso(0.22, 0, 56);
      const head = iso(0.32, 0, 76);
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(neckB.x, neckB.y);
      ctx.lineTo(head.x, head.y);
      ctx.stroke();
      ctx.fillStyle = '#FFF5CC';
      ctx.beginPath();
      ctx.ellipse(head.x + 3, head.y, 7.5, 4.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      // Sweeping golden branched antlers!
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 2.2;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(head.x, head.y - 3);
        ctx.quadraticCurveTo(head.x + dir * 10, head.y - 14, head.x + dir * 18, head.y - 24);
        ctx.moveTo(head.x + dir * 9, head.y - 13);
        ctx.lineTo(head.x + dir * 12, head.y - 24);
        ctx.moveTo(head.x + dir * 13, head.y - 18);
        ctx.lineTo(head.x + dir * 21, head.y - 17);
        ctx.stroke();
      }
      return true;
    }

    case 'art_temple_bell': {
      isoShadow(ctx, 0.94, 0.94, 0.26);
      // Dressed stone zen platform
      isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 0, 12, '#DCE3E8', '#9BAEB8', '#6B828F');
      // 4 dark-lacquered timber corner pillars
      for (const [u, v] of [[-0.66, -0.66], [0.66, -0.66], [-0.66, 0.66], [0.66, 0.66]]) {
        isoBox(ctx, u - 0.09, v - 0.09, u + 0.09, v + 0.09, 12, 58, '#6D4C41', '#4E342E', '#2D1B16');
      }
      // Heavy verdigris-bronze Japanese temple bell suspended inside
      isoColumn(ctx, 0, 0, 16, 22, 49, '#4DB6AC', '#00695C');
      const bellRim = iso(0, 0, 22);
      ctx.fillStyle = '#004D40';
      ctx.beginPath();
      ctx.ellipse(bellRim.x, bellRim.y, 17, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Suspended wooden striker beam
      isoBox(ctx, -0.68, -0.06, -0.22, 0.06, 28, 34, '#C49A71', '#8D6E63', '#5D4037');
      // Sweeping upturned dark-slate temple roof with gold ridge
      drawSpireRoof(ctx, 0, 0, 0.94, 0.94, 56, 94, '#37474F', '#1B252B', true, '#FFE082');
      return true;
    }

    case 'art_crystal_lantern': {
      isoShadow(ctx, 0.4, 0.4, 0.22);
      // Marble & gold sanctuary pedestal
      isoBox(ctx, -0.34, -0.34, 0.34, 0.34, 0, 6, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.22, -0.22, 0.22, 0.22, 6, 20, '#ECEFF1', '#B0BEC5', '#78909C');
      isoBox(ctx, -0.26, -0.26, 0.26, 0.26, 20, 23, '#FFE082', '#C5A059', '#8A6A2E');
      // Bioluminescent cyan halo + floating diamond crystal
      const c = iso(0, 0, 44);
      const glow = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, 26);
      glow.addColorStop(0, 'rgba(128, 222, 234, 0.9)');
      glow.addColorStop(0.5, 'rgba(77, 208, 225, 0.35)');
      glow.addColorStop(1, 'rgba(77, 208, 225, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 26, 0, Math.PI * 2);
      ctx.fill();
      // Tilted golden halo ring
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 16, 6.5, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      // Faceted levitating cyan crystal
      poly(ctx, [{ x: c.x, y: c.y - 19 }, { x: c.x - 9, y: c.y }, { x: c.x, y: c.y + 16 }], '#80DEEA');
      poly(ctx, [{ x: c.x, y: c.y - 19 }, { x: c.x + 9, y: c.y }, { x: c.x, y: c.y + 16 }], '#26C6DA');
      poly(ctx, [{ x: c.x, y: c.y - 19 }, { x: c.x - 4, y: c.y - 2 }, { x: c.x + 2, y: c.y - 2 }], '#E0F7FA');
      return true;
    }

    case 'art_celestial_globe': {
      isoShadow(ctx, 0.92, 0.92, 0.26);
      // Stepped white marble observatory plaza
      isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 0, 8, '#FAF8F3', '#CFD8DC', '#90A4AE');
      isoBox(ctx, -0.58, -0.58, 0.58, 0.58, 8, 20, '#FFFFFF', '#DCE3E8', '#9BAEB8');
      isoColumn(ctx, 0, 0, 14, 20, 34, '#FFE082', '#9A742B');
      // Grand sapphire star-studded celestial sphere
      const gc = iso(0, 0, 62);
      const grad = ctx.createRadialGradient(gc.x - 10, gc.y - 10, 4, gc.x, gc.y, 30);
      grad.addColorStop(0, '#5C6BC0');
      grad.addColorStop(0.55, '#1A237E');
      grad.addColorStop(1, '#09112B');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gc.x, gc.y, 27, 0, Math.PI * 2);
      ctx.fill();
      // Tiny golden constellation stars on globe
      ctx.fillStyle = '#FFF59D';
      for (const [dx, dy, r] of [[-9, -8, 1.8], [7, -11, 1.6], [12, 2, 1.8], [-5, 7, 1.5], [2, -2, 2], [-14, 3, 1.4]]) {
        ctx.beginPath();
        ctx.arc(gc.x + dx, gc.y + dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Twin intersecting burnished-brass zodiac rings
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(gc.x, gc.y, 33, 12, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#D7B670';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gc.x, gc.y, 31, 31, 0, -Math.PI * 0.65, Math.PI * 0.65);
      ctx.stroke();
      return true;
    }

    case 'art_triumph_arch': {
      isoShadow(ctx, 1.94, 0.94, 0.28);
      // Monumental travertine stone plinth
      isoBox(ctx, -1.9, -0.86, 1.9, 0.86, 0, 7, '#F5EFE2', '#D8CCB5', '#B0A188');
      // Twin massive side piers leaving a grand central vaulted archway open!
      isoBox(ctx, -1.78, -0.74, -0.66, 0.74, 7, 68, '#FAF5E8', '#DFD3BC', '#B5A58B', 'rgba(70,58,42,0.22)');
      isoBox(ctx, 0.66, -0.74, 1.78, 0.74, 7, 68, '#FAF5E8', '#DFD3BC', '#B5A58B', 'rgba(70,58,42,0.22)');
      // Sculpted relief pilasters & golden laurel medallions on both piers
      for (const pu of [-1.22, 1.22]) {
        isoBox(ctx, pu - 0.32, 0.72, pu + 0.32, 0.8, 12, 58, '#FFFDF7', '#E6DBC6', '#C2B399');
        const med = iso(pu, 0.82, 42);
        ctx.fillStyle = '#FFE082';
        ctx.strokeStyle = '#9A742B';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(med.x, med.y, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Monumental entablature, carved cornice frieze & attic crown spanning across both piers
      isoBox(ctx, -1.86, -0.8, 1.86, 0.8, 66, 86, '#FFFDF7', '#E6DBC6', '#BDAE94', 'rgba(70,58,42,0.24)');
      isoBox(ctx, -1.94, -0.86, 1.94, 0.86, 84, 90, '#FFE082', '#C5A059', '#8A6A2E');
      isoBox(ctx, -1.76, -0.72, 1.76, 0.72, 90, 108, '#FAF5E8', '#DFD3BC', '#B5A58B');
      isoBox(ctx, -1.82, -0.78, 1.82, 0.78, 108, 112, '#FFE082', '#C5A059', '#8A6A2E');
      // Golden triumphal wreath & chariot-like crown ornament at center
      const crest = iso(0, 0.76, 98);
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(crest.x, crest.y, 8, 0, Math.PI * 2);
      ctx.stroke();
      // Twin ceremonial banners atop attic
      const f1 = iso(-1.4, 0, 112);
      const f2 = iso(1.4, 0, 112);
      drawBannerFlag(ctx, f1.x, f1.y, '#C5A059', '#1E467A', 16);
      drawBannerFlag(ctx, f2.x, f2.y, '#C5A059', '#1E467A', 16);
      return true;
    }

    default:
      return false;
  }
}
