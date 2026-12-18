import type { GrowthLevel, SpeciesId } from '../types/forest';

function tone(normal: string, withered: string, isWithered: boolean): string {
  return isWithered ? withered : normal;
}

function drawShadow(ctx: CanvasRenderingContext2D, rx: number, ry: number, opacity: number, ox = 4, oy = 2): void {
  ctx.fillStyle = `rgba(54, 98, 12, ${(opacity * 1.05).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(ox, oy, rx, ry, -0.06, 0, Math.PI * 2);
  ctx.fill();
}

function puff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  dark: string,
  mid: string,
  light: string
): void {
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.08, y + ry * 0.14, rx * 0.99, ry * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.2, y - ry * 0.22, rx * 0.62, ry * 0.54, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 238, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.34, y - ry * 0.34, rx * 0.32, ry * 0.24, -0.25, 0, Math.PI * 2);
  ctx.fill();
}

function trunk(
  ctx: CanvasRenderingContext2D,
  baseW: number,
  topW: number,
  topX: number,
  topY: number,
  ctrlX: number,
  ctrlY: number,
  darkCol: string,
  lightCol: string
): void {
  const hb = baseW / 2;
  const ht = topW / 2;
  ctx.fillStyle = darkCol;
  ctx.beginPath();
  ctx.moveTo(-hb * 1.15, 1.5);
  ctx.quadraticCurveTo(ctrlX - (hb + ht) * 0.48, ctrlY, topX - ht, topY);
  ctx.lineTo(topX + ht, topY);
  ctx.quadraticCurveTo(ctrlX + (hb + ht) * 0.48, ctrlY, hb * 1.15, 1.5);
  ctx.quadraticCurveTo(0, 4.2, -hb * 1.15, 1.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = lightCol;
  ctx.beginPath();
  ctx.moveTo(-hb, 1.2);
  ctx.quadraticCurveTo(ctrlX - (hb + ht) * 0.45, ctrlY, topX - ht, topY);
  ctx.lineTo(topX + ht * 0.06, topY);
  ctx.quadraticCurveTo(ctrlX - (hb + ht) * 0.04, ctrlY, hb * 0.06, 2.2);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws the 20 new distinct tree species (Levels 2–5; Level 1 uses shared species-accented sprout).
 */
export function drawExtraTreeSpecies(
  ctx: CanvasRenderingContext2D,
  speciesId: SpeciesId,
  level: GrowthLevel,
  isWithered: boolean
): boolean {
  const s = [0, 0, 0.4, 0.64, 0.85, 1.06][level];

  switch (speciesId) {
    // 15. CYPRÈS DE TOSCANE — Tall slender Mediterranean pillar
    case 'cypress': {
      drawShadow(ctx, 14 * s, 7 * s, 0.24 + level * 0.03, 4 * s, 2 * s);
      trunk(ctx, 6.5 * s, 3 * s, 0, -24 * s, 0, -12 * s, tone('#4E342E', '#574D46', isWithered), tone('#6D4C41', '#736860', isWithered));
      const d = tone('#153C22', '#575547', isWithered);
      const m = tone('#245E37', '#73715D', isWithered);
      const l = tone('#438757', '#94927B', isWithered);
      const h = (level === 2 ? 44 : level === 3 ? 68 : level === 4 ? 92 : 114) * s;
      const w = (level === 2 ? 10 : 14) * s;
      // Sleek vertical flame/column silhouette
      ctx.fillStyle = d;
      ctx.beginPath();
      ctx.moveTo(0, -16 * s - h);
      ctx.bezierCurveTo(w * 1.15, -16 * s - h * 0.6, w * 1.15, -16 * s - h * 0.15, 0, -12 * s);
      ctx.bezierCurveTo(-w * 1.15, -16 * s - h * 0.15, -w * 1.15, -16 * s - h * 0.6, 0, -16 * s - h);
      ctx.fill();
      ctx.fillStyle = m;
      ctx.beginPath();
      ctx.moveTo(0, -16 * s - h);
      ctx.bezierCurveTo(w * 0.72, -16 * s - h * 0.58, w * 0.72, -16 * s - h * 0.18, 0, -13 * s);
      ctx.bezierCurveTo(-w * 1.05, -16 * s - h * 0.18, -w * 1.05, -16 * s - h * 0.58, 0, -16 * s - h);
      ctx.fill();
      ctx.fillStyle = l;
      ctx.beginPath();
      ctx.ellipse(-w * 0.35, -16 * s - h * 0.52, w * 0.36, h * 0.34, -0.06, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    // 16. OLIVIER MILLÉNAIRE — Gnarled silver-gray twisted trunk & silvery olive foliage
    case 'olive': {
      drawShadow(ctx, 25 * s, 11 * s, 0.24, 5 * s, 2 * s);
      trunk(ctx, 14 * s, 7 * s, 4 * s, -38 * s, -8 * s, -18 * s, tone('#605B54', '#5A554E', isWithered), tone('#8D867C', '#78726A', isWithered));
      const d = tone('#4F664C', '#696658', isWithered);
      const m = tone('#7B9676', '#878372', isWithered);
      const l = tone('#B6CCB1', '#ABA794', isWithered);
      const by = -42 * s;
      puff(ctx, -18 * s, by + 4 * s, 16 * s, 11 * s, d, m, l);
      puff(ctx, 18 * s, by + 2 * s, 16 * s, 11 * s, d, m, l);
      puff(ctx, 0, by - 5 * s, 21 * s, 13 * s, d, m, l);
      if (level >= 4) {
        puff(ctx, -9 * s, by - 14 * s, 16 * s, 10 * s, d, m, l);
        puff(ctx, 11 * s, by - 13 * s, 15 * s, 10 * s, d, m, l);
      }
      if (level === 5 && !isWithered) {
        ctx.fillStyle = '#334224';
        for (const [ox, oy] of [[-14, 3], [-3, -8], [10, 1], [17, -4], [2, -16]]) {
          ctx.beginPath();
          ctx.ellipse(ox * s, by + oy * s, 2.2 * s, 1.5 * s, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    // 17 & 18. ORANGER D'OR & CITRONNIER D'AMALFI
    case 'orange_tree':
    case 'lemon_tree': {
      const isLemon = speciesId === 'lemon_tree';
      drawShadow(ctx, 22 * s, 10 * s, 0.24, 4 * s, 2 * s);
      trunk(ctx, 10 * s, 5 * s, 0, -38 * s, -2 * s, -19 * s, tone('#4E342E', '#574C45', isWithered), tone('#795548', '#75685F', isWithered));
      const d = tone('#185420', '#66614A', isWithered);
      const m = tone('#2E7D32', '#857F63', isWithered);
      const l = tone('#5CB860', '#A6A081', isWithered);
      const by = -44 * s;
      puff(ctx, -14 * s, by + 3 * s, 15 * s, 13 * s, d, m, l);
      puff(ctx, 14 * s, by + 3 * s, 15 * s, 13 * s, d, m, l);
      puff(ctx, 0, by - 8 * s, 19 * s, 15 * s, d, m, l);
      if (level >= 3 && !isWithered) {
        const fruitCol = isLemon ? '#FFEE58' : '#FF8F00';
        const hiCol = isLemon ? '#FFFDE7' : '#FFCC80';
        const fruits = level === 5
          ? [[-15, 2], [-7, -9], [4, 4], [14, -4], [16, 6], [0, -17], [9, -13], [-10, -2]]
          : [[-9, -2], [8, -5], [0, 3]];
        for (const [fx, fy] of fruits) {
          ctx.fillStyle = fruitCol;
          ctx.beginPath();
          ctx.ellipse(fx * s, by + fy * s, (isLemon ? 3.2 : 2.8) * s, 2.5 * s, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = hiCol;
          ctx.beginPath();
          ctx.arc((fx - 0.8) * s, by + (fy - 0.8) * s, 0.9 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    // 19. MAGNOLIA IMPÉRIAL — Ivory-white & soft blush grand blooms
    case 'magnolia': {
      drawShadow(ctx, 25 * s, 11 * s, 0.23, 5 * s, 2 * s);
      trunk(ctx, 11 * s, 5 * s, 2 * s, -44 * s, -5 * s, -22 * s, tone('#442D34', '#52484B', isWithered), tone('#6A4952', '#6E6366', isWithered));
      const d = tone('#C48FA3', '#877B7F', isWithered);
      const m = tone('#F5E1E8', '#ADA3A6', isWithered);
      const l = tone('#FFFDF9', '#CFC8CA', isWithered);
      const by = -48 * s;
      puff(ctx, -19 * s, by + 3 * s, 17 * s, 12 * s, d, m, l);
      puff(ctx, 19 * s, by + 2 * s, 17 * s, 12 * s, d, m, l);
      puff(ctx, 0, by + 4 * s, 20 * s, 14 * s, d, m, l);
      puff(ctx, -10 * s, by - 11 * s, 18 * s, 13 * s, d, m, l);
      puff(ctx, 11 * s, by - 10 * s, 17 * s, 12.5 * s, d, m, l);
      puff(ctx, 0, by - 19 * s, 16 * s, 12 * s, d, m, l);
      return true;
    }

    // 20. FLAMBOYANT TROPICAL — Wide scarlet & coral umbrella crown
    case 'flamboyant': {
      drawShadow(ctx, 30 * s, 13 * s, 0.25, 5 * s, 2 * s);
      trunk(ctx, 11 * s, 5.5 * s, 0, -46 * s, -4 * s, -22 * s, tone('#4E3830', '#544B47', isWithered), tone('#755549', '#706661', isWithered));
      ctx.strokeStyle = tone('#4E3830', '#544B47', isWithered);
      ctx.lineWidth = 3.6 * s;
      ctx.beginPath();
      ctx.moveTo(0, -34 * s);
      ctx.lineTo(-22 * s, -50 * s);
      ctx.moveTo(0, -36 * s);
      ctx.lineTo(22 * s, -50 * s);
      ctx.stroke();
      const d = tone('#A81919', '#755F5B', isWithered);
      const m = tone('#E53935', '#967F7A', isWithered);
      const l = tone('#FF8A65', '#B59E99', isWithered);
      const by = -54 * s;
      puff(ctx, -26 * s, by + 3 * s, 18 * s, 9.5 * s, d, m, l);
      puff(ctx, 26 * s, by + 3 * s, 18 * s, 9.5 * s, d, m, l);
      puff(ctx, 0, by - 2 * s, 28 * s, 11 * s, d, m, l);
      puff(ctx, -12 * s, by - 9 * s, 19 * s, 9 * s, d, '#FF5722', '#FFAB91');
      puff(ctx, 13 * s, by - 8 * s, 18 * s, 9 * s, d, '#FF5722', '#FFAB91');
      return true;
    }

    // 21. GLYCINE CASCADE — Cascading lavender & lilac floral curtains
    case 'wisteria': {
      drawShadow(ctx, 26 * s, 12 * s, 0.24, 4 * s, 2 * s);
      trunk(ctx, 11 * s, 5.5 * s, 3 * s, -48 * s, -7 * s, -24 * s, tone('#463442', '#524950', isWithered), tone('#6B5166', '#70656E', isWithered));
      const d = tone('#6A1B9A', '#6D6175', isWithered);
      const m = tone('#AB47BC', '#8F8299', isWithered);
      const l = tone('#F3E5F5', '#C2B7C9', isWithered);
      const cy = -52 * s;
      const strands = level === 2 ? 5 : level === 5 ? 13 : 9;
      for (let i = 0; i < strands; i++) {
        const t = i / (strands - 1) - 0.5;
        const sx = t * 48 * s;
        const len = (level === 5 ? 42 : 26) * s * (1 - Math.abs(t) * 0.35);
        ctx.strokeStyle = i % 3 === 0 ? l : i % 2 === 0 ? m : d;
        ctx.lineWidth = 3.8 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, cy + Math.abs(t) * 10 * s);
        ctx.lineTo(sx, cy + Math.abs(t) * 10 * s + len);
        ctx.stroke();
      }
      puff(ctx, -15 * s, cy, 16 * s, 10 * s, d, m, l);
      puff(ctx, 15 * s, cy, 16 * s, 10 * s, d, m, l);
      puff(ctx, 0, cy - 8 * s, 22 * s, 12 * s, d, m, l);
      return true;
    }

    // 22. BAMBOU GÉANT ZEN — Segmented jade bamboo stalks cluster
    case 'bamboo': {
      drawShadow(ctx, 20 * s, 9 * s, 0.22, 4 * s, 2 * s);
      const stalks = level === 2 ? [[-3, 44], [4, 38]] : level === 3 ? [[-8, 62], [0, 74], [8, 56]] : [[-11, 82], [-4, 102], [4, 94], [11, 76]];
      const stalkCol = tone('#7CB342', '#8C8566', isWithered);
      const nodeCol = tone('#DCE775', '#B5AE8C', isWithered);
      const leafD = tone('#2E7D32', '#66634E', isWithered);
      const leafM = tone('#66BB6A', '#878368', isWithered);
      const leafL = tone('#AED581', '#ADA98A', isWithered);
      for (const [bx, bh] of stalks) {
        const x = bx * s;
        const h = bh * s;
        ctx.strokeStyle = stalkCol;
        ctx.lineWidth = 4.2 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, 1);
        ctx.quadraticCurveTo(x - 2 * s, -h * 0.5, x + bx * 0.25 * s, -h);
        ctx.stroke();
        // Horizontal bamboo segment joints
        ctx.strokeStyle = nodeCol;
        ctx.lineWidth = 1.4 * s;
        for (let seg = 1; seg <= 4; seg++) {
          const sy = -(h * seg) / 5;
          ctx.beginPath();
          ctx.moveTo(x - 2.6 * s, sy);
          ctx.lineTo(x + 2.6 * s, sy);
          ctx.stroke();
        }
        puff(ctx, x + bx * 0.25 * s, -h, 11 * s, 6.5 * s, leafD, leafM, leafL);
        puff(ctx, x + bx * 0.1 * s, -h * 0.72, 9 * s, 5.5 * s, leafD, leafM, leafL);
      }
      return true;
    }

    // 23. DRAGONNIER DE SOCOTRA — Iconic inverted-umbrella Dragon's Blood Tree
    case 'dragon_blood': {
      drawShadow(ctx, 28 * s, 12 * s, 0.25, 4 * s, 2 * s);
      trunk(ctx, 13 * s, 8 * s, 0, -34 * s, 0, -17 * s, tone('#6D4C41', '#59504B', isWithered), tone('#9C7565', '#786D67', isWithered));
      // Dense radiating forked candelabra branches
      ctx.strokeStyle = tone('#7D5A4C', '#635A54', isWithered);
      ctx.lineWidth = 3.2 * s;
      ctx.lineCap = 'round';
      for (const tx of [-24, -14, -5, 5, 14, 24]) {
        ctx.beginPath();
        ctx.moveTo(0, -32 * s);
        ctx.quadraticCurveTo(tx * 0.45 * s, -44 * s, tx * s, -54 * s);
        ctx.stroke();
      }
      const d = tone('#1A534E', '#575E5B', isWithered);
      const m = tone('#2E8277', '#747D79', isWithered);
      const l = tone('#70C2B5', '#9BA6A1', isWithered);
      // Tight dense dome-umbrella mushroom cap
      puff(ctx, -18 * s, -56 * s, 16 * s, 7.5 * s, d, m, l);
      puff(ctx, 18 * s, -56 * s, 16 * s, 7.5 * s, d, m, l);
      puff(ctx, 0, -61 * s, 26 * s, 9.5 * s, d, m, l);
      return true;
    }

    // 24. CÈDRE DU LIBAN — Broad flat horizontal tabular evergreen layers
    case 'cedar': {
      drawShadow(ctx, 30 * s, 13 * s, 0.26, 5 * s, 2 * s);
      trunk(ctx, 14 * s, 6 * s, 0, -68 * s, -2 * s, -34 * s, tone('#4E362C', '#524944', isWithered), tone('#705042', '#6E635D', isWithered));
      const d = tone('#153E3B', '#525754', isWithered);
      const m = tone('#256660', '#6D736F', isWithered);
      const l = tone('#4FA197', '#909692', isWithered);
      const plates = level === 2 ? [[-38, 18]] : level === 3 ? [[-44, 26], [-62, 18]] : [[-38, 32], [-56, 28], [-72, 22], [-84, 15]];
      for (const [py, rx] of plates) {
        puff(ctx, -rx * 0.42 * s, py * s, rx * 0.65 * s, 6.5 * s, d, m, l);
        puff(ctx, rx * 0.42 * s, py * s, rx * 0.65 * s, 6.5 * s, d, m, l);
        puff(ctx, 0, (py - 3) * s, rx * 0.72 * s, 7 * s, d, m, l);
      }
      return true;
    }

    // 25. PÊCHER DE PRINTEMPS — Coral-peach blossoms & warm golden peaches
    case 'peach_blossom': {
      drawShadow(ctx, 24 * s, 11 * s, 0.23, 5 * s, 2 * s);
      trunk(ctx, 10 * s, 5 * s, -2 * s, -42 * s, 4 * s, -21 * s, tone('#4A2E2E', '#524747', isWithered), tone('#6E4747', '#6E6262', isWithered));
      const d = tone('#D45668', '#857577', isWithered);
      const m = tone('#FF8A80', '#A89799', isWithered);
      const l = tone('#FFD8CE', '#CCC0C1', isWithered);
      const by = -46 * s;
      puff(ctx, -18 * s, by + 3 * s, 16 * s, 12 * s, d, m, l);
      puff(ctx, 18 * s, by + 3 * s, 16 * s, 12 * s, d, m, l);
      puff(ctx, 0, by - 8 * s, 21 * s, 14 * s, d, m, l);
      puff(ctx, 0, by - 18 * s, 15 * s, 11 * s, d, m, l);
      if (level === 5 && !isWithered) {
        for (const [px, py] of [[-12, 1], [3, -6], [14, 2], [-4, -14]]) {
          ctx.fillStyle = '#FFAB40';
          ctx.beginPath();
          ctx.arc(px * s, by + py * s, 3 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    // 26. EUCALYPTUS AZUR — Pale cream bark & airy silvery-blue foliage
    case 'eucalyptus': {
      drawShadow(ctx, 22 * s, 10 * s, 0.22, 5 * s, 2 * s);
      trunk(ctx, 9 * s, 4 * s, 3 * s, -58 * s, -4 * s, -29 * s, tone('#A89B88', '#877F76', isWithered), tone('#DCD1C0', '#ABA398', isWithered));
      const d = tone('#326378', '#5E686E', isWithered);
      const m = tone('#5994AC', '#7C878E', isWithered);
      const l = tone('#A2CFE0', '#A4AFB5', isWithered);
      const by = -60 * s;
      puff(ctx, -13 * s, by + 8 * s, 13 * s, 13 * s, d, m, l);
      puff(ctx, 14 * s, by + 6 * s, 13 * s, 13 * s, d, m, l);
      puff(ctx, 1 * s, by - 6 * s, 17 * s, 15 * s, d, m, l);
      puff(ctx, 0, by - 19 * s, 13 * s, 12 * s, d, m, l);
      return true;
    }

    // 27. ARBRE DE CORAIL ROUGE — Sculptural crimson-magenta canopy
    case 'coral_tree': {
      drawShadow(ctx, 25 * s, 11 * s, 0.24, 5 * s, 2 * s);
      trunk(ctx, 11 * s, 5 * s, -1 * s, -44 * s, 4 * s, -22 * s, tone('#4C2830', '#54484B', isWithered), tone('#78424D', '#706366', isWithered));
      const d = tone('#9C124B', '#735D65', isWithered);
      const m = tone('#EC407A', '#967C85', isWithered);
      const l = tone('#FF80AB', '#BA9FA9', isWithered);
      const by = -48 * s;
      puff(ctx, -18 * s, by + 3 * s, 16 * s, 12 * s, d, m, l);
      puff(ctx, 18 * s, by + 2 * s, 16 * s, 12 * s, d, m, l);
      puff(ctx, 0, by - 9 * s, 21 * s, 14 * s, d, m, l);
      puff(ctx, 0, by - 19 * s, 16 * s, 11 * s, d, m, l);
      return true;
    }

    // 28. ÉRABLE POURPRE JAPONAIS — Deep ruby & velvet burgundy silhouette
    case 'crimson_maple': {
      drawShadow(ctx, 24 * s, 11 * s, 0.24, 4 * s, 2 * s);
      trunk(ctx, 10 * s, 4.5 * s, 4 * s, -42 * s, -6 * s, -20 * s, tone('#3B2222', '#4D4444', isWithered), tone('#5E3939', '#6B6060', isWithered));
      const d = tone('#690D1F', '#6B575A', isWithered);
      const m = tone('#B71C2E', '#8C7478', isWithered);
      const l = tone('#EF5350', '#B0969A', isWithered);
      const by = -46 * s;
      puff(ctx, -19 * s, by + 4 * s, 17 * s, 11 * s, d, m, l);
      puff(ctx, 17 * s, by + 2 * s, 16 * s, 11 * s, d, m, l);
      puff(ctx, 0, by - 8 * s, 20 * s, 13 * s, d, m, l);
      puff(ctx, -6 * s, by - 17 * s, 15 * s, 10 * s, d, m, l);
      return true;
    }

    // 29. PIN ENNEIGÉ BORÉAL — Crisp snow-dusted alpine evergreen!
    case 'snow_pine': {
      drawShadow(ctx, 21 * s, 10 * s, 0.24, 4 * s, 2 * s);
      trunk(ctx, 9 * s, 4 * s, 0, -28 * s, 0, -14 * s, '#3E2723', '#5D4037');
      const tiers = level === 2 ? 2 : level === 3 ? 3 : level === 4 ? 4 : 5;
      const startY = -16 * s;
      const totalH = (level === 2 ? 38 : level === 3 ? 62 : level === 4 ? 84 : 108) * s;
      const stepH = totalH / (tiers + 0.6);
      for (let i = 0; i < tiers; i++) {
        const t = i / tiers;
        const by = startY - i * stepH * 0.88;
        const tipY = by - stepH * 1.55;
        const hw = (27 - t * 14.5) * s;
        ctx.fillStyle = tone('#164245', '#545959', isWithered);
        ctx.beginPath();
        ctx.moveTo(0, tipY);
        ctx.lineTo(hw, by + 2 * s);
        ctx.quadraticCurveTo(0, by + 7 * s, -hw, by + 2 * s);
        ctx.closePath();
        ctx.fill();
        // Thick fresh snow mantle draping over upper cone!
        ctx.fillStyle = tone('#F0F9FF', '#B8BFC4', isWithered);
        ctx.beginPath();
        ctx.moveTo(0, tipY);
        ctx.lineTo(hw * 0.72, by - stepH * 0.32);
        ctx.quadraticCurveTo(0, by - stepH * 0.1, -hw * 0.78, by - stepH * 0.26);
        ctx.closePath();
        ctx.fill();
      }
      return true;
    }

    // 30. ARBRE LANTERNE D'OR — Midnight-emerald canopy with hanging golden lanterns!
    case 'lantern_tree': {
      drawShadow(ctx, 26 * s, 12 * s, 0.25, 5 * s, 2 * s);
      trunk(ctx, 11 * s, 5.5 * s, 0, -48 * s, -3 * s, -24 * s, '#3B2D26', '#5C473C');
      const d = tone('#0F362B', '#545955', isWithered);
      const m = tone('#1D5E4C', '#6E7570', isWithered);
      const l = tone('#3B8C74', '#8F9691', isWithered);
      const by = -52 * s;
      puff(ctx, -20 * s, by + 3 * s, 18 * s, 13 * s, d, m, l);
      puff(ctx, 20 * s, by + 3 * s, 18 * s, 13 * s, d, m, l);
      puff(ctx, 0, by - 9 * s, 23 * s, 16 * s, d, m, l);
      puff(ctx, 0, by - 20 * s, 17 * s, 13 * s, d, m, l);
      if (level >= 3 && !isWithered) {
        const lanterns = level === 5
          ? [[-21, 14], [-10, 12], [0, 14], [11, 12], [21, 14]]
          : [[-12, 12], [12, 12]];
        for (const [lx, ly] of lanterns) {
          const px = lx * s;
          const py = by + ly * s;
          ctx.strokeStyle = '#C5A059';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py - 8 * s);
          ctx.lineTo(px, py);
          ctx.stroke();
          const halo = ctx.createRadialGradient(px, py + 2 * s, 1, px, py + 2 * s, 12 * s);
          halo.addColorStop(0, 'rgba(255, 224, 130, 0.85)');
          halo.addColorStop(1, 'rgba(255, 224, 130, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(px, py + 2 * s, 12 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFE082';
          ctx.beginPath();
          ctx.ellipse(px, py + 2 * s, 3 * s, 4 * s, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    // 31, 32, 33, 34. LEGENDARY BIOLOGIC/CRYSTALLINE SPECIES (Amethyst, Emerald, Nebula, Phoenix!)
    case 'amethyst_tree':
    case 'emerald_tree':
    case 'nebula_tree':
    case 'phoenix_tree': {
      const palettes: Record<
        string,
        { barkD: string; barkL: string; d: string; m: string; l: string; glow: string; aura: string }
      > = {
        amethyst_tree: {
          barkD: '#2D243A',
          barkL: '#4E3F63',
          d: '#6A1B9A',
          m: '#AB47BC',
          l: '#F3E5F5',
          glow: '#FFFFFF',
          aura: 'rgba(206, 147, 216, 0.42)',
        },
        emerald_tree: {
          barkD: '#1F3630',
          barkL: '#375E54',
          d: '#00695C',
          m: '#00C853',
          l: '#B9F6CA',
          glow: '#FFF59D',
          aura: 'rgba(0, 230, 118, 0.36)',
        },
        nebula_tree: {
          barkD: '#1B2038',
          barkL: '#363E66',
          d: '#283593',
          m: '#7C4DFF',
          l: '#FF80AB',
          glow: '#FFF9C4',
          aura: 'rgba(124, 77, 255, 0.42)',
        },
        phoenix_tree: {
          barkD: '#3B1B14',
          barkL: '#6E3224',
          d: '#B71C1C',
          m: '#FF6D00',
          l: '#FFE57F',
          glow: '#FFFFFF',
          aura: 'rgba(255, 171, 0, 0.42)',
        },
      };
      const p = palettes[speciesId];
      const by = -54 * s;

      if (level >= 4 && !isWithered) {
        const halo = ctx.createRadialGradient(0, by - 8 * s, 4, 0, by - 8 * s, 50 * s);
        halo.addColorStop(0, p.aura);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, by - 8 * s, 50 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      drawShadow(ctx, 25 * s, 11 * s, 0.22, 4 * s, 2 * s);
      trunk(ctx, 11.5 * s, 5 * s, 1 * s, -48 * s, -4 * s, -24 * s, p.barkD, p.barkL);

      const d = tone(p.d, '#5B5966', isWithered);
      const m = tone(p.m, '#7D7B8A', isWithered);
      const l = tone(p.l, '#A6A4B3', isWithered);

      puff(ctx, -20 * s, by + 4 * s, 17 * s, 13 * s, d, m, l);
      puff(ctx, 20 * s, by + 3 * s, 17 * s, 13 * s, d, m, l);
      puff(ctx, 0, by + 4 * s, 21 * s, 15 * s, d, m, l);
      puff(ctx, -11 * s, by - 11 * s, 17 * s, 14 * s, d, m, l);
      puff(ctx, 11 * s, by - 11 * s, 17 * s, 14 * s, d, m, l);
      puff(ctx, 0, by - 22 * s, 18 * s, 15 * s, d, m, l);

      // Crystalline / starlight glint accents on Level 4–5
      if (level >= 4 && !isWithered) {
        ctx.fillStyle = p.glow;
        for (const [sx, sy] of [[-16, -2], [-5, -16], [10, -10], [18, 2], [0, -26], [-2, 4]]) {
          ctx.beginPath();
          ctx.arc(sx * s, by + sy * s, 2.2 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    default:
      return false;
  }
}
