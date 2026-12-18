import type { GrowthLevel, SpeciesId } from '../types/forest';

export function isCarnivorousSpecies(speciesId: SpeciesId): boolean {
  return speciesId.startsWith('carniv_');
}

function tone(normal: string, withered: string, isWithered: boolean): string {
  return isWithered ? withered : normal;
}

function drawBaseShadowAndLeaves(
  ctx: CanvasRenderingContext2D,
  scale: number,
  leafDark: string,
  leafMid: string,
  leafEdge: string,
  isWithered: boolean
): void {
  // Deep grounded meadow shadow
  ctx.fillStyle = 'rgba(18, 42, 14, 0.34)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 24 * scale, 9.5 * scale, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Sharp sculptural serrated tropical rosette leaves
  const angles = [-2.7, -2.2, -1.7, -1.0, -0.45, 0.15, 2.95];
  for (let i = 0; i < angles.length; i++) {
    const a = angles[i];
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = tone(i % 2 === 0 ? leafDark : leafMid, '#695E4F', isWithered);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10 * scale, -5.5 * scale, 22 * scale, -1 * scale);
    ctx.quadraticCurveTo(11 * scale, 5.5 * scale, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Crisp exotic vein highlight
    ctx.strokeStyle = tone(leafEdge, '#8A7E6D', isWithered);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2 * scale, 0);
    ctx.lineTo(17 * scale, -0.5 * scale);
    ctx.stroke();
    ctx.restore();
  }
}

function drawVineStalk(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  width: number,
  col: string,
  highlight: string,
  isWithered: boolean
): void {
  ctx.lineCap = 'round';
  ctx.strokeStyle = tone(col, '#63584A', isWithered);
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();

  ctx.strokeStyle = tone(highlight, '#857867', isWithered);
  ctx.lineWidth = Math.max(1, width * 0.34);
  ctx.beginPath();
  ctx.moveTo(x0 - 0.6, y0);
  ctx.quadraticCurveTo(cx - 0.8, cy, x1 - 0.5, y1);
  ctx.stroke();
}

/**
 * Draws a sculpted snapping Venus Flytrap jaw head with ruby interior & ivory interlocking cilia teeth!
 */
function drawVenusJaw(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
  outerGreen: string,
  innerRuby: string,
  lureGold: string,
  isWithered: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Outer emerald trap lobes
  ctx.fillStyle = tone(outerGreen, '#6E6454', isWithered);
  ctx.beginPath();
  ctx.ellipse(0, 2, r * 1.12, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep ruby-crimson open mouth interior
  ctx.fillStyle = tone(innerRuby, '#785B5A', isWithered);
  ctx.beginPath();
  ctx.ellipse(0, -1, r * 0.92, r * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing golden nectar throat
  if (!isWithered) {
    const g = ctx.createRadialGradient(0, -1, 1, 0, -1, r * 0.65);
    g.addColorStop(0, lureGold);
    g.addColorStop(1, 'rgba(255, 213, 79, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -1, r * 0.65, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp ivory interlocking teeth around upper & lower jaws
  ctx.fillStyle = tone('#FFFDF5', '#B0A89A', isWithered);
  for (let i = -3; i <= 3; i++) {
    const tx = i * (r * 0.25);
    // Upper teeth pointing slightly inward
    ctx.beginPath();
    ctx.moveTo(tx - r * 0.08, -r * 0.45);
    ctx.lineTo(tx, -r * 0.85);
    ctx.lineTo(tx + r * 0.08, -r * 0.45);
    ctx.closePath();
    ctx.fill();
    // Lower teeth
    ctx.beginPath();
    ctx.moveTo(tx - r * 0.08, r * 0.32);
    ctx.lineTo(tx, r * 0.68);
    ctx.lineTo(tx + r * 0.08, r * 0.32);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws a sculpted hanging Nepenthes pitcher urn with flared striped peristome & lid!
 */
function drawPitcherUrn(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sc: number,
  bodyCol: string,
  spotCol: string,
  rimCol: string,
  isWithered: boolean
): void {
  ctx.save();
  ctx.translate(x, y);

  // Bulbous tapered tropical pitcher belly
  const grad = ctx.createLinearGradient(-8 * sc, 0, 10 * sc, 24 * sc);
  grad.addColorStop(0, tone(bodyCol, '#706055', isWithered));
  grad.addColorStop(0.6, tone(spotCol, '#5C4E44', isWithered));
  grad.addColorStop(1, tone('#4A1228', '#4A423C', isWithered));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-7 * sc, 0);
  ctx.bezierCurveTo(-12 * sc, 12 * sc, -9 * sc, 24 * sc, 0, 26 * sc);
  ctx.bezierCurveTo(9 * sc, 24 * sc, 12 * sc, 12 * sc, 7 * sc, 0);
  ctx.closePath();
  ctx.fill();

  // Golden tropical mottling speckles
  ctx.fillStyle = tone('rgba(255, 224, 130, 0.5)', 'rgba(170,160,145,0.25)', isWithered);
  ctx.beginPath();
  ctx.ellipse(-3 * sc, 10 * sc, 2.2 * sc, 3.2 * sc, -0.2, 0, Math.PI * 2);
  ctx.ellipse(3.5 * sc, 15 * sc, 2.4 * sc, 2.8 * sc, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Ribbed golden-crimson mouth peristome
  ctx.fillStyle = tone(rimCol, '#8C7E6E', isWithered);
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.8 * sc, 3.8 * sc, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tone('#2E0818', '#38302C', isWithered);
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 6.2 * sc, 2.3 * sc, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted overarching umbrella lid
  ctx.fillStyle = tone(bodyCol, '#706055', isWithered);
  ctx.beginPath();
  ctx.ellipse(1 * sc, -6.5 * sc, 8.2 * sc, 3.4 * sc, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Renders all 6 Special Multi-Hour Legendary Carnivorous Plants across Levels 2, 3, 4 & 5!
 */
export function drawCarnivorousPlant(
  ctx: CanvasRenderingContext2D,
  speciesId: SpeciesId,
  level: GrowthLevel,
  isWithered: boolean
): void {
  const lvlScale = level === 2 ? 0.52 : level === 3 ? 0.72 : level === 4 ? 0.88 : 1.04;

  // === 1. DIONÉE SOUVERAINE (4h 00) ===
  if (speciesId === 'carniv_venus') {
    drawBaseShadowAndLeaves(ctx, lvlScale * 1.05, '#1B5E20', '#2E7D32', '#81C784', isWithered);

    if (level >= 5 && !isWithered) {
      const aura = ctx.createRadialGradient(0, -44, 6, 0, -44, 48);
      aura.addColorStop(0, 'rgba(255, 110, 120, 0.3)');
      aura.addColorStop(1, 'rgba(255, 110, 120, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -44, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    const heads: [number, number, number, number, number, number, number][] =
      level === 2
        ? [[0, -16, 0, -30, 9.5, -0.1, 4]]
        : level === 3
          ? [
              [-10, -22, -18, -36, 10.5, -0.45, 4.5],
              [10, -20, 18, -33, 10, 0.45, 4.5],
              [0, -28, 0, -48, 12, 0.05, 5],
            ]
          : level === 4
            ? [
                [-16, -24, -28, -40, 11, -0.55, 5],
                [16, -24, 28, -38, 11, 0.55, 5],
                [-6, -34, -12, -56, 12.5, -0.25, 5.2],
                [8, -36, 14, -60, 13.5, 0.25, 5.5],
              ]
            : [
                [-20, -24, -34, -42, 12.5, -0.6, 5.5],
                [20, -24, 34, -40, 12.5, 0.6, 5.5],
                [-10, -38, -20, -64, 13.5, -0.3, 5.8],
                [12, -38, 22, -62, 13.5, 0.3, 5.8],
                [0, -44, 0, -78, 16.5, 0, 6.5],
              ];

    for (const [cx, cy, hx, hy, , , w] of heads) {
      drawVineStalk(ctx, cx * 0.2, 0, cx, cy, hx, hy, w, '#236B28', '#66BB6A', isWithered);
    }
    for (const [, , hx, hy, r, ang] of heads) {
      drawVenusJaw(ctx, hx, hy, r, ang, '#388E3C', '#C62828', '#FFE082', isWithered);
    }
    return;
  }

  // === 2. NÉPENTHÈS ROYAL AUX URNES (4h 30) ===
  if (speciesId === 'carniv_nepenthes') {
    drawBaseShadowAndLeaves(ctx, lvlScale * 1.1, '#1B5E20', '#33691E', '#AED581', isWithered);

    // Sculptural arched tropical vine stem
    const topY = level === 2 ? -34 : level === 3 ? -54 : level === 4 ? -72 : -88;
    drawVineStalk(ctx, 0, 2, -10, topY * 0.5, 2, topY, 7.5 * lvlScale, '#3E5B2A', '#7CB342', isWithered);

    // Lush arching tropical canopy fronds carrying hanging pitcher urns!
    const branches: [number, number, number, number, number][] =
      level === 2
        ? [[-12, -26, -22, -22, 0.72]]
        : level === 3
          ? [
              [-14, -40, -28, -32, 0.85],
              [14, -44, 26, -34, 0.88],
            ]
          : level === 4
            ? [
                [-18, -42, -34, -34, 0.92],
                [18, -46, 34, -36, 0.92],
                [-6, -66, -16, -56, 1.02],
                [12, -68, 22, -56, 0.98],
              ]
            : [
                [-20, -42, -38, -34, 0.96],
                [20, -44, 38, -36, 0.96],
                [-12, -68, -28, -58, 1.06],
                [14, -72, 28, -60, 1.06],
                [0, -86, 2, -74, 1.24],
              ];

    for (const [bx, by, ux, uy, usc] of branches) {
      // Sweeping leaf frond arching outward to drop tendril
      drawVineStalk(ctx, 0, by + 8, bx, by - 10, ux, uy - 6, 4.5, '#2E7D32', '#8BC34A', isWithered);
      drawVineStalk(ctx, ux, uy - 6, ux, uy - 2, ux, uy + 4, 1.8, '#8D6E63', '#FFE082', isWithered);
      drawPitcherUrn(ctx, ux, uy + 4, usc, '#D84315', '#880E4F', '#FFE082', isWithered);
    }
    return;
  }

  // === 3. ROSSOLIS DE CRISTAL / DROSÉRA ASTRALE (3h 30) ===
  if (speciesId === 'carniv_sundew') {
    drawBaseShadowAndLeaves(ctx, lvlScale * 0.95, '#3E1C36', '#6A1B4D', '#F48FB1', isWithered);

    if (level >= 4 && !isWithered) {
      const aura = ctx.createRadialGradient(0, -34, 4, 0, -34, 46);
      aura.addColorStop(0, 'rgba(255, 64, 129, 0.34)');
      aura.addColorStop(0.5, 'rgba(255, 241, 118, 0.16)');
      aura.addColorStop(1, 'rgba(255, 64, 129, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -34, 46, 0, Math.PI * 2);
      ctx.fill();
    }

    // Radiating curling crimson tentacles dripping with sparkling luminous crystal dew!
    const armCount = level === 2 ? 4 : level === 3 ? 6 : level === 4 ? 8 : 11;
    const maxReach = level === 2 ? 26 : level === 3 ? 40 : level === 4 ? 54 : 68;
    for (let i = 0; i < armCount; i++) {
      const t = i / (armCount - 1);
      const ang = -Math.PI * 0.9 + t * Math.PI * 0.8;
      const reach = maxReach * (0.76 + 0.24 * Math.sin(t * Math.PI));
      const ex = Math.cos(ang) * reach * 0.72;
      const ey = Math.sin(ang) * reach;
      const cx = ex * 0.55;
      const cy = ey * 0.42 - 12;

      drawVineStalk(ctx, 0, -2, cx, cy, ex, ey, 3.6 * lvlScale, '#AD1457', '#FF80AB', isWithered);

      // Tiny sparkling radial cilia & crystal dewdrop pearls along the tip!
      const pearlCount = level >= 4 ? 5 : 3;
      for (let p = 0; p < pearlCount; p++) {
        const pa = ang + ((p - (pearlCount - 1) / 2) * 0.42);
        const pr = 5 + lvlScale * 4.5;
        const px = ex + Math.cos(pa) * pr;
        const py = ey + Math.sin(pa) * pr;
        ctx.strokeStyle = tone('#EC407A', '#876A73', isWithered);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Luminous crystal dew bead
        ctx.fillStyle = tone(p % 2 === 0 ? '#FFF59D' : '#80DEEA', '#A8A296', isWithered);
        ctx.beginPath();
        ctx.arc(px, py, 2.3 * lvlScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px - 0.6, py - 0.6, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  // === 4. PLANTE COBRA ÉMERAUDE (5h 00) ===
  if (speciesId === 'carniv_cobra') {
    drawBaseShadowAndLeaves(ctx, lvlScale * 1.05, '#134A22', '#267836', '#B9F6CA', isWithered);

    const cobras: [number, number, number, number][] =
      level === 2
        ? [[0, -34, 0.75, 1]]
        : level === 3
          ? [
              [-16, -42, 0.82, -1],
              [14, -52, 0.92, 1],
            ]
          : level === 4
            ? [
                [-24, -46, 0.85, -1],
                [24, -48, 0.85, 1],
                [-2, -68, 1.05, 1],
              ]
            : [
                [-30, -50, 0.9, -1],
                [30, -52, 0.9, 1],
                [-14, -72, 1.02, -1],
                [14, -74, 1.02, 1],
                [0, -90, 1.2, 1],
              ];

    for (const [hx, hy, sc, dir] of cobras) {
      // Rearing emerald serpent-pitcher stalk
      drawVineStalk(ctx, hx * 0.2, 0, hx * 0.75, hy * 0.45, hx, hy + 10, 8.5 * sc, '#1B5E20', '#69F0AE', isWithered);

      // Sculpted translucent cobra hood dome
      ctx.save();
      ctx.translate(hx, hy);
      const hoodGrad = ctx.createRadialGradient(-3 * sc, -4 * sc, 2, 0, 0, 16 * sc);
      hoodGrad.addColorStop(0, tone('#FFF59D', '#A39C84', isWithered));
      hoodGrad.addColorStop(0.45, tone('#00E676', '#7A856F', isWithered));
      hoodGrad.addColorStop(1, tone('#1B5E20', '#4F574A', isWithered));
      ctx.fillStyle = hoodGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 13.5 * sc, 10.5 * sc, dir * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Stained-glass sunlit fenestrations on cobra hood
      ctx.fillStyle = tone('rgba(255, 253, 210, 0.75)', 'rgba(180,175,160,0.35)', isWithered);
      ctx.beginPath();
      ctx.ellipse(-4 * sc, -3 * sc, 3.2 * sc, 2.2 * sc, -0.2, 0, Math.PI * 2);
      ctx.ellipse(3.5 * sc, -2 * sc, 2.8 * sc, 1.8 * sc, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Iconic forked ruby-crimson cobra nectar mustache/tongue hanging down!
      ctx.strokeStyle = tone('#E53935', '#7D5C58', isWithered);
      ctx.lineWidth = 2.6 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 8 * sc);
      ctx.quadraticCurveTo(-5 * sc, 16 * sc, -9 * sc, 20 * sc);
      ctx.moveTo(0, 8 * sc);
      ctx.quadraticCurveTo(5 * sc, 16 * sc, 9 * sc, 20 * sc);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  // === 5. ORCHIDÉE DÉVOREUSE ABYSSALE (6h 00) ===
  if (speciesId === 'carniv_abyssal') {
    drawBaseShadowAndLeaves(ctx, lvlScale * 1.12, '#1A1336', '#311B6B', '#4DD0E1', isWithered);

    // Mystical cyan bioluminescent lure halo
    if (level >= 3 && !isWithered) {
      const aura = ctx.createRadialGradient(0, -56 * lvlScale, 6, 0, -56 * lvlScale, 58 * lvlScale);
      aura.addColorStop(0, 'rgba(77, 208, 225, 0.42)');
      aura.addColorStop(0.55, 'rgba(142, 36, 170, 0.2)');
      aura.addColorStop(1, 'rgba(49, 27, 146, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -56 * lvlScale, 58 * lvlScale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Coiled dark-violet sinuous tendrils around base
    const tendrilCount = level >= 4 ? 4 : 2;
    for (let i = 0; i < tendrilCount; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      const h = (32 + i * 12) * lvlScale;
      drawVineStalk(
        ctx,
        dir * 5,
        0,
        dir * (26 + i * 8) * lvlScale,
        -h * 0.55,
        dir * (18 + i * 7) * lvlScale,
        -h,
        3.2,
        '#4A148C',
        '#80DEEA',
        isWithered
      );
      // Glowing cyan lure pearl at tip of tendril
      ctx.fillStyle = tone('#80DEEA', '#9CA3A8', isWithered);
      ctx.beginPath();
      ctx.arc(dir * (18 + i * 7) * lvlScale, -h, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main towering gothic orchid stalk + giant jawed abyssal orchid blossoms
    const crownY = -74 * lvlScale;
    drawVineStalk(ctx, 0, 2, -6, crownY * 0.5, 0, crownY, 7 * lvlScale, '#281A52', '#AB47BC', isWithered);

    const drawAbyssalBlossom = (bx: number, by: number, r: number) => {
      ctx.save();
      ctx.translate(bx, by);
      // 5 dramatic pointed midnight-violet & magenta petals
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = tone(i % 2 === 0 ? '#4A148C' : '#8E24AA', '#635A6B', isWithered);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.65, -r * 0.42, r * 1.25, 0);
        ctx.quadraticCurveTo(r * 0.65, r * 0.42, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      // Glowing cyan-turquoise predatory throat + sharp crystal teeth
      ctx.fillStyle = tone('#00E5FF', '#8FA3A6', isWithered);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#120826', '#3A3542', isWithered);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E0F7FA';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    if (level >= 4) {
      drawAbyssalBlossom(-22 * lvlScale, crownY + 22 * lvlScale, 13 * lvlScale);
      drawAbyssalBlossom(22 * lvlScale, crownY + 20 * lvlScale, 13 * lvlScale);
    }
    drawAbyssalBlossom(0, crownY, 20 * lvlScale);
    return;
  }

  // === 6. HYDRE CARNIVORE SOLAIRE — PLANTE TITAN (7h 30) ===
  drawBaseShadowAndLeaves(ctx, lvlScale * 1.22, '#3E121B', '#1B5E20', '#FFE082', isWithered);

  if (level >= 3 && !isWithered) {
    const aura = ctx.createRadialGradient(0, -54 * lvlScale, 8, 0, -54 * lvlScale, 68 * lvlScale);
    aura.addColorStop(0, 'rgba(255, 213, 79, 0.45)');
    aura.addColorStop(0.5, 'rgba(229, 57, 53, 0.22)');
    aura.addColorStop(1, 'rgba(229, 57, 53, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -54 * lvlScale, 68 * lvlScale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Enormous sculpted crimson-and-gold Rafflesia crown crater at the heart!
  const craterY = -16 * lvlScale;
  const crR = 24 * lvlScale;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = tone(i % 2 === 0 ? '#B71C1C' : '#D32F2F', '#785A56', isWithered);
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * crR * 0.62,
      craterY + Math.sin(a) * crR * 0.34,
      crR * 0.56,
      crR * 0.34,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
    // Iconic golden speckles on crimson petals
    ctx.fillStyle = tone('#FFE082', '#ACA48E', isWithered);
    ctx.beginPath();
    ctx.arc(Math.cos(a) * crR * 0.72, craterY + Math.sin(a) * crR * 0.36, 2.2 * lvlScale, 0, Math.PI * 2);
    ctx.fill();
  }
  // Glowing molten-gold central nectar caldera
  ctx.fillStyle = tone('#FF8F00', '#7D6D52', isWithered);
  ctx.beginPath();
  ctx.ellipse(0, craterY, crR * 0.46, crR * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tone('#FFF59D', '#A39980', isWithered);
  ctx.beginPath();
  ctx.ellipse(0, craterY, crR * 0.26, crR * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Towering armored hydra carnivorous dragon-jaws rising from the crown!
  const hydraHeads: [number, number, number, number, number, number][] =
    level === 2
      ? [[0, -24, 0, -42, 11, 0]]
      : level === 3
        ? [
            [-14, -30, -24, -52, 12.5, -0.35],
            [14, -30, 24, -52, 12.5, 0.35],
          ]
        : level === 4
          ? [
              [-18, -32, -32, -58, 13.5, -0.45],
              [18, -32, 32, -58, 13.5, 0.45],
              [0, -44, 0, -82, 16, 0],
            ]
          : [
              [-22, -34, -38, -64, 15, -0.5],
              [22, -34, 38, -64, 15, 0.5],
              [0, -52, 0, -98, 19.5, 0],
            ];

  for (const [cx, cy, hx, hy] of hydraHeads) {
    drawVineStalk(ctx, cx * 0.15, craterY, cx, cy, hx, hy, 7.2 * lvlScale, '#4A1822', '#FFE082', isWithered);
  }
  for (const [, , hx, hy, r, ang] of hydraHeads) {
    drawVenusJaw(ctx, hx, hy, r, ang, '#8E0022', '#FF6F00', '#FFFDE7', isWithered);
  }
}
