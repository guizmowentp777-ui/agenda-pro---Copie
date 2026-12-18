import { SPECIES_MAP } from '../data/species';
import type { GrowthLevel, SpeciesId } from '../types/forest';
import { drawCarnivorousPlant, isCarnivorousSpecies } from './carnivorousRenderer';
import { drawExtraTreeSpecies } from './extraTreesRenderer';
import { drawSmallFlower, isSmallFlowerSpecies } from './flowerRenderer';

export interface TreeRenderOptions {
  /** Scale multiplier (1 = standard isometric world tile size) */
  scale?: number;
  /** Elapsed animation seconds */
  time?: number;
  /** Deterministic seed per tile for natural variation & phase offset */
  seed?: number;
  /** Whether the tree temporarily withered from an abandoned session */
  isWithered?: boolean;
  /** Ghost preview translucency */
  alpha?: number;
  /** Elastic level-up bounce scale multiplier (1 = neutral) */
  bounceScale?: number;
  /** Enable full animated particles/sway (disable on ultra-zoomed-out LOD if desired) */
  animate?: boolean;
}

// Deterministic pseudo-random helper from seed
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// Color helper for withered state (muted warm taupe/ash)
function tone(normal: string, withered: string, isWithered: boolean): string {
  return isWithered ? withered : normal;
}

/**
 * Draws a soft warm olive-green grounded shadow beneath a tree (matches sunlit lime grass!).
 */
function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  opacity: number,
  offsetX = 4,
  offsetY = 2
): void {
  ctx.save();
  ctx.fillStyle = `rgba(54, 98, 12, ${(opacity * 1.05).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(offsetX, offsetY, rx, ry, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a luminous painterly storybook foliage puff with soft sunlit rim glow,
 * upper-left light bloom & crisp bright accent flecks!
 */
function drawLeafPuff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  dark: string,
  mid: string,
  light: string
): void {
  // Rich lower-right shade underside
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.08, y + ry * 0.14, rx * 0.99, ry * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main velvety midtone body
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sunlit upper-left cap highlight
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.2, y - ry * 0.22, rx * 0.62, ry * 0.54, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // Soft storybook luminous specular rim & petal sparkle
  ctx.fillStyle = 'rgba(255, 255, 238, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.34, y - ry * 0.34, rx * 0.32, ry * 0.24, -0.25, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws a tapered, organically shaded curved trunk between (0, 0) and (topX, topY).
 */
function drawCurvedTrunk(
  ctx: CanvasRenderingContext2D,
  baseW: number,
  topW: number,
  topX: number,
  topY: number,
  ctrlX: number,
  ctrlY: number,
  darkColor: string,
  lightColor: string
): void {
  const halfBase = baseW / 2;
  const halfTop = topW / 2;

  // Full trunk body
  ctx.fillStyle = darkColor;
  ctx.beginPath();
  ctx.moveTo(-halfBase * 1.15, 1.5);
  ctx.quadraticCurveTo(ctrlX - (halfBase + halfTop) * 0.48, ctrlY, topX - halfTop, topY);
  ctx.lineTo(topX + halfTop, topY);
  ctx.quadraticCurveTo(ctrlX + (halfBase + halfTop) * 0.48, ctrlY, halfBase * 1.15, 1.5);
  ctx.quadraticCurveTo(0, 4.5, -halfBase * 1.15, 1.5);
  ctx.closePath();
  ctx.fill();

  // Sunlit left side of trunk
  ctx.fillStyle = lightColor;
  ctx.beginPath();
  ctx.moveTo(-halfBase * 1.0, 1.2);
  ctx.quadraticCurveTo(ctrlX - (halfBase + halfTop) * 0.46, ctrlY, topX - halfTop, topY);
  ctx.lineTo(topX + halfTop * 0.05, topY);
  ctx.quadraticCurveTo(ctrlX - (halfBase + halfTop) * 0.04, ctrlY, halfBase * 0.05, 2.2);
  ctx.closePath();
  ctx.fill();
}

/**
 * Level 0 (Graine plantée) — Freshly turned fertile soil mound with the gleaming species seed
 * nestled inside, awaiting the very first focus session!
 */
function drawLevel0Seed(
  ctx: CanvasRenderingContext2D,
  speciesId: SpeciesId,
  isWithered: boolean
): void {
  const spec = SPECIES_MAP[speciesId];
  drawGroundShadow(ctx, 12, 5.8, 0.22, 1, 2);

  // Subtle warm beckoning aura around the newly planted seed
  if (!isWithered) {
    const aura = ctx.createRadialGradient(0, -3, 1, 0, -3, 14);
    aura.addColorStop(0, 'rgba(255, 236, 160, 0.55)');
    aura.addColorStop(1, 'rgba(255, 236, 160, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -3, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fresh dark soil mound
  ctx.fillStyle = '#4E342E';
  ctx.beginPath();
  ctx.ellipse(0, 1.5, 11.2, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6D4C41';
  ctx.beginPath();
  ctx.ellipse(-1.0, 0.4, 8.4, 3.9, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Prominent glossy species seed resting on top of the mound
  ctx.fillStyle = tone(spec.seedColor, '#6D655E', isWithered);
  ctx.beginPath();
  ctx.ellipse(0, -2.5, 4.8, 3.4, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tone(spec.accentColor, '#8A8178', isWithered);
  ctx.beginPath();
  ctx.ellipse(-0.5, -3.5, 2.8, 1.6, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tone(spec.seedHighlight, '#A8A096', isWithered);
  ctx.beginPath();
  ctx.ellipse(-1.4, -3.3, 1.4, 0.85, -0.25, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Level 1 (Jeune Pousse) — Shared fertile soil mound + young green sprout
 * with subtle species-signature seed coat & budding glint so every species feels unique at L1!
 */
function drawLevel1Sprout(
  ctx: CanvasRenderingContext2D,
  speciesId: SpeciesId,
  time: number,
  seed: number,
  isWithered: boolean
): void {
  const spec = SPECIES_MAP[speciesId];
  const gentleBreath = Math.sin(time * 2.1 + seed) * 0.04;

  // Soft shadow under soil mound
  drawGroundShadow(ctx, 13, 6.5, 0.22, 1, 2);

  // Freshly turned dark soil mound
  ctx.fillStyle = '#4E342E';
  ctx.beginPath();
  ctx.ellipse(0, 1.5, 11.5, 5.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6D4C41';
  ctx.beginPath();
  ctx.ellipse(-1.2, 0.4, 8.8, 4.2, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Small turned soil clods
  ctx.fillStyle = '#5D4037';
  ctx.beginPath();
  ctx.arc(-8.5, 2.5, 2.1, 0, Math.PI * 2);
  ctx.arc(8.2, 1.8, 1.8, 0, Math.PI * 2);
  ctx.arc(3.5, 4.2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Subtle species-colored seed shell peeking out of the mound
  ctx.fillStyle = tone(spec.seedColor, '#6D655E', isWithered);
  ctx.beginPath();
  ctx.ellipse(2.6, -0.6, 3.2, 2.2, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tone(spec.seedHighlight, '#9C948A', isWithered);
  ctx.beginPath();
  ctx.ellipse(1.9, -1.2, 1.2, 0.7, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Soft magical storybook glow aura behind healthy young sprout!
  if (!isWithered) {
    const sproutGlow = ctx.createRadialGradient(0, -11, 2, 0, -11, 17);
    sproutGlow.addColorStop(0, 'rgba(224, 255, 190, 0.52)');
    sproutGlow.addColorStop(0.55, 'rgba(128, 222, 234, 0.18)');
    sproutGlow.addColorStop(1, 'rgba(128, 222, 234, 0)');
    ctx.fillStyle = sproutGlow;
    ctx.beginPath();
    ctx.arc(0, -11, 17, 0, Math.PI * 2);
    ctx.fill();
  }

  // Young green sprouting stem & two nascent leaves
  ctx.save();
  ctx.rotate(isWithered ? 0.25 : gentleBreath);

  const stemColor = tone('#689F38', '#8D7B5C', isWithered);
  const leafDark = tone('#7CB342', '#9A8866', isWithered);
  const leafLight = tone('#AED581', '#B8A886', isWithered);

  ctx.strokeStyle = stemColor;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-1.2, -7, 0.5, -13.5);
  ctx.stroke();

  // Left nascent leaf
  ctx.save();
  ctx.translate(-0.2, -11);
  ctx.rotate(isWithered ? -0.95 : -0.58);
  ctx.fillStyle = leafDark;
  ctx.beginPath();
  ctx.ellipse(-4.2, 0, 4.8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = leafLight;
  ctx.beginPath();
  ctx.ellipse(-4.4, -0.6, 3.3, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Right nascent leaf
  ctx.save();
  ctx.translate(0.5, -12.5);
  ctx.rotate(isWithered ? 0.92 : 0.45);
  ctx.fillStyle = leafDark;
  ctx.beginPath();
  ctx.ellipse(4.4, 0, 5.0, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = leafLight;
  ctx.beginPath();
  ctx.ellipse(4.2, -0.6, 3.4, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tiny species-tinted bud tip gleam (e.g. pink sakura bud, golden ginkgo tip, glowing cyan crystal bud)
  if (!isWithered) {
    ctx.fillStyle = spec.accentColor;
    ctx.beginPath();
    ctx.arc(0.4, -14.8, speciesId === 'crystal' ? 2.2 : 1.7, 0, Math.PI * 2);
    ctx.fill();

    if (speciesId === 'crystal') {
      ctx.fillStyle = 'rgba(77, 208, 225, 0.35)';
      ctx.beginPath();
      ctx.arc(0.4, -14.8, 5.2 + Math.sin(time * 3 + seed) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/* ============================================================================
 * INDIVIDUAL SPECIES RENDERERS (LEVELS 2, 3, 4, 5)
 * Each species has tailored trunk silhouette, canopy architecture & ornaments.
 * ============================================================================ */

// 1. CHÊNE ROYAL — Dense emerald oak crown with golden apples at mature/final levels
function drawOak(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  isWithered: boolean
): void {
  const s = [0, 0, 0.38, 0.62, 0.84, 1.04][level];
  drawGroundShadow(ctx, 25 * s, 12.5 * s, 0.24 + level * 0.03, 5 * s, 2.5 * s);

  const barkDark = tone('#4E342E', '#574C45', isWithered);
  const barkLight = tone('#795548', '#75685F', isWithered);
  const cDark = tone('#1E5E24', '#6E644C', isWithered);
  const cMid = tone('#388E3C', '#8C8163', isWithered);
  const cLight = tone('#66BB6A', '#ABA080', isWithered);

  const trunkH = 44 * s;
  drawCurvedTrunk(ctx, 13 * s, 6.5 * s, 0, -trunkH, -2 * s, -trunkH * 0.5, barkDark, barkLight);

  if (level >= 3) {
    // Sturdy royal oak branches
    ctx.strokeStyle = barkDark;
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.2 * s;
    ctx.beginPath();
    ctx.moveTo(-2 * s, -trunkH * 0.72);
    ctx.quadraticCurveTo(-11 * s, -trunkH * 0.92, -16 * s, -trunkH * 1.1);
    ctx.moveTo(2 * s, -trunkH * 0.78);
    ctx.quadraticCurveTo(11 * s, -trunkH * 0.96, 15 * s, -trunkH * 1.12);
    ctx.stroke();
  }

  // Lush multi-lobed emerald canopy
  const baseY = -trunkH - 8 * s;
  if (level === 2) {
    drawLeafPuff(ctx, -6 * s, baseY + 2 * s, 14 * s, 12 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 7 * s, baseY + 3 * s, 13 * s, 11 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 0, baseY - 6 * s, 16 * s, 14 * s, cDark, cMid, cLight);
  } else {
    drawLeafPuff(ctx, -18 * s, baseY + 4 * s, 17 * s, 15 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 18 * s, baseY + 5 * s, 16 * s, 14 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 0, baseY + 6 * s, 21 * s, 17 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, -12 * s, baseY - 11 * s, 18 * s, 15 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 11 * s, baseY - 10 * s, 17 * s, 15 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 0, baseY - 19 * s, 19 * s, 15.5 * s, cDark, cMid, cLight);
  }

  // Golden Apples (Level 4: emerging; Level 5: full radiant golden harvest!)
  if (level >= 4 && !isWithered) {
    const apples =
      level === 5
        ? [
            [-17, 4],
            [-8, -11],
            [2, 5],
            [14, -7],
            [19, 6],
            [-2, -21],
            [9, -18],
            [-14, -5],
          ]
        : [
            [-11, -3],
            [10, -7],
            [1, 4],
          ];
    for (const [ax, ay] of apples) {
      const px = ax * s;
      const py = baseY + ay * s;
      ctx.fillStyle = '#E09F1F';
      ctx.beginPath();
      ctx.arc(px + 0.5, py + 0.7, 3.1 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFD54F';
      ctx.beginPath();
      ctx.arc(px, py, 2.9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9C4';
      ctx.beginPath();
      ctx.arc(px - 0.9 * s, py - 0.9 * s, 1.05 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// 2. SAPIN ALPIN — Layered triangular conifer in rich deep forest green
function drawPine(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  isWithered: boolean
): void {
  const s = [0, 0, 0.4, 0.64, 0.85, 1.05][level];
  drawGroundShadow(ctx, 21 * s, 10.5 * s, 0.25 + level * 0.03, 4.5 * s, 2 * s);

  const barkDark = tone('#3E2723', '#524943', isWithered);
  const barkLight = tone('#5D4037', '#6E635B', isWithered);
  const gShadow = tone('#0F3820', '#545345', isWithered);
  const gMid = tone('#1E5E34', '#6E6B58', isWithered);
  const gLight = tone('#348750', '#8A8770', isWithered);

  drawCurvedTrunk(ctx, 9 * s, 4 * s, 0, -28 * s, 0, -14 * s, barkDark, barkLight);

  const tiers = level === 2 ? 2 : level === 3 ? 3 : level === 4 ? 4 : 5;
  const startY = -16 * s;
  const totalH = (level === 2 ? 36 : level === 3 ? 60 : level === 4 ? 82 : 104) * s;
  const stepH = totalH / (tiers + 0.6);

  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const baseY = startY - i * stepH * 0.88;
    const tipY = baseY - stepH * 1.55;
    const halfW = (27 - t * 14.5) * s;

    // Deep shadow underside skirt
    ctx.fillStyle = gShadow;
    ctx.beginPath();
    ctx.moveTo(0, tipY);
    ctx.lineTo(halfW, baseY + 2 * s);
    ctx.quadraticCurveTo(0, baseY + 7.5 * s, -halfW, baseY + 2 * s);
    ctx.closePath();
    ctx.fill();

    // Right shaded face
    ctx.fillStyle = gMid;
    ctx.beginPath();
    ctx.moveTo(0, tipY);
    ctx.lineTo(halfW * 0.96, baseY);
    ctx.quadraticCurveTo(halfW * 0.3, baseY + 4.8 * s, 0, baseY + 4.5 * s);
    ctx.closePath();
    ctx.fill();

    // Sunlit left face
    ctx.fillStyle = gLight;
    ctx.beginPath();
    ctx.moveTo(0, tipY);
    ctx.lineTo(0, baseY + 4.5 * s);
    ctx.quadraticCurveTo(-halfW * 0.35, baseY + 4.5 * s, -halfW * 0.96, baseY);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit needle ridge highlight at Level 5
    if (level === 5 && !isWithered) {
      ctx.strokeStyle = 'rgba(165, 214, 167, 0.45)';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(0, tipY + 2 * s);
      ctx.lineTo(-halfW * 0.72, baseY - 1 * s);
      ctx.stroke();

      // Tiny alpine pinecones on lower tiers
      if (i < 3) {
        ctx.fillStyle = '#795548';
        ctx.beginPath();
        ctx.ellipse((i % 2 === 0 ? 1 : -1) * halfW * 0.45, baseY + 1.5 * s, 2.0 * s, 2.8 * s, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// 3. CERISIER SAKURA — Dark sinuous trunk, cloud-pink blossoms & falling petals
function drawSakura(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  time: number,
  seed: number,
  isWithered: boolean,
  animate: boolean
): void {
  const s = [0, 0, 0.4, 0.64, 0.85, 1.05][level];
  drawGroundShadow(ctx, 25 * s, 12.5 * s, 0.22 + level * 0.03, 5 * s, 2 * s);

  const barkDark = tone('#3B2229', '#4D4244', isWithered);
  const barkLight = tone('#5C3A45', '#6B5F61', isWithered);
  const pDark = tone('#E06D96', '#8D7A7E', isWithered);
  const pMid = tone('#F8BBD0', '#ADA0A3', isWithered);
  const pLight = tone('#FFF0F5', '#CCC2C4', isWithered);

  // Fallen petals on the grass at Level 4–5
  if (level >= 4 && !isWithered) {
    ctx.fillStyle = 'rgba(248, 187, 208, 0.78)';
    for (let i = 0; i < (level === 5 ? 9 : 4); i++) {
      const a = hash(seed + i * 7.1) * Math.PI * 2;
      const r = (9 + hash(seed + i * 3.3) * 14) * s;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.5, 2.0 * s, 1.1 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const trunkH = 44 * s;
  drawCurvedTrunk(ctx, 10.5 * s, 5 * s, 4 * s, -trunkH, -7 * s, -trunkH * 0.48, barkDark, barkLight);

  if (level >= 3) {
    ctx.strokeStyle = barkDark;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.6 * s;
    ctx.beginPath();
    ctx.moveTo(0, -trunkH * 0.62);
    ctx.quadraticCurveTo(-13 * s, -trunkH * 0.82, -21 * s, -trunkH * 1.05);
    ctx.moveTo(3 * s, -trunkH * 0.78);
    ctx.quadraticCurveTo(14 * s, -trunkH * 0.94, 20 * s, -trunkH * 1.12);
    ctx.stroke();
  }

  const baseY = -trunkH - 8 * s;
  if (level === 2) {
    drawLeafPuff(ctx, -4 * s, baseY + 2 * s, 13 * s, 10 * s, pDark, pMid, pLight);
    drawLeafPuff(ctx, 7 * s, baseY - 2 * s, 14 * s, 11 * s, pDark, pMid, pLight);
  } else {
    drawLeafPuff(ctx, -20 * s, baseY + 3 * s, 18 * s, 13 * s, pDark, pMid, pLight);
    drawLeafPuff(ctx, 19 * s, baseY + 1 * s, 17 * s, 13 * s, pDark, pMid, pLight);
    drawLeafPuff(ctx, 2 * s, baseY + 4 * s, 21 * s, 14 * s, pDark, pMid, pLight);
    drawLeafPuff(ctx, -10 * s, baseY - 10 * s, 19 * s, 13.5 * s, pDark, pMid, pLight);
    drawLeafPuff(ctx, 12 * s, baseY - 12 * s, 18 * s, 13 * s, pDark, pMid, pLight);
    drawLeafPuff(ctx, 0, baseY - 19 * s, 17 * s, 12 * s, pDark, pMid, pLight);
  }

  // Sparkling blossom accents + drifting falling petals at Level 5
  if (level === 5 && !isWithered) {
    ctx.fillStyle = '#FFFFFF';
    const sparkles = [
      [-18, -2],
      [-5, -16],
      [9, -11],
      [21, -2],
      [2, -23],
    ];
    for (const [bx, by] of sparkles) {
      ctx.beginPath();
      ctx.arc(bx * s, baseY + by * s, 1.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    if (animate) {
      for (let i = 0; i < 6; i++) {
        const cycle = (time * 0.28 + hash(seed + i * 19.3)) % 1;
        const px = (-22 + hash(seed + i * 5.7) * 44 + Math.sin(time * 2 + i * 1.9) * 6) * s;
        const py = (baseY + 4 * s) + cycle * (trunkH + 16 * s);
        const fade = Math.sin(cycle * Math.PI);
        ctx.fillStyle = `rgba(252, 228, 236, ${(fade * 0.92).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(px, py, 2.2 * s, 1.2 * s, time * 2 + i, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// 4. ÉRABLE D'AUTOMNE — Blazing amber, orange & gold foliage
function drawMaple(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  time: number,
  seed: number,
  isWithered: boolean,
  animate: boolean
): void {
  const s = [0, 0, 0.39, 0.63, 0.84, 1.04][level];
  drawGroundShadow(ctx, 24 * s, 12 * s, 0.24 + level * 0.03, 5 * s, 2.2 * s);

  const barkDark = tone('#4A2C22', '#524743', isWithered);
  const barkLight = tone('#6D4336', '#6E625D', isWithered);
  const mDeep = tone('#C63B0A', '#736153', isWithered);
  const mOrange = tone('#E65100', '#7D6A5B', isWithered);
  const mMid = tone('#FF8F00', '#968372', isWithered);
  const mMidAlt = tone('#FB8C00', '#8F7C6B', isWithered);
  const mAmber = tone('#FFA726', '#A18E7D', isWithered);
  const mGold = tone('#FFD54F', '#B5A391', isWithered);
  const mLightGold = tone('#FFE082', '#C2B1A0', isWithered);
  const mCrownGold = tone('#FFF176', '#CCC0B0', isWithered);

  if (level >= 4 && !isWithered) {
    for (let i = 0; i < (level === 5 ? 8 : 4); i++) {
      const a = hash(seed + i * 9.2) * Math.PI * 2;
      const r = (8 + hash(seed + i * 4.1) * 14) * s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 152, 0, 0.78)' : 'rgba(255, 193, 7, 0.78)';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.5, 2.1 * s, 1.2 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const trunkH = 44 * s;
  drawCurvedTrunk(ctx, 10.5 * s, 5 * s, -1 * s, -trunkH, 3 * s, -trunkH * 0.5, barkDark, barkLight);

  if (level >= 3) {
    ctx.strokeStyle = barkDark;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(-1 * s, -trunkH * 0.72);
    ctx.lineTo(-14 * s, -trunkH * 1.05);
    ctx.moveTo(1 * s, -trunkH * 0.76);
    ctx.lineTo(14 * s, -trunkH * 1.08);
    ctx.stroke();
  }

  const baseY = -trunkH - 7 * s;
  if (level === 2) {
    drawLeafPuff(ctx, -5 * s, baseY + 2 * s, 12 * s, 11 * s, mDeep, mMid, mGold);
    drawLeafPuff(ctx, 6 * s, baseY, 13 * s, 11 * s, mDeep, mMid, mGold);
  } else {
    drawLeafPuff(ctx, -18 * s, baseY + 5 * s, 17 * s, 13.5 * s, mDeep, mMid, mGold);
    drawLeafPuff(ctx, 18 * s, baseY + 4 * s, 16.5 * s, 13.5 * s, mDeep, mMidAlt, mGold);
    drawLeafPuff(ctx, 0, baseY + 5 * s, 20 * s, 15 * s, mDeep, mMid, mLightGold);
    drawLeafPuff(ctx, -11 * s, baseY - 10 * s, 17.5 * s, 14 * s, mOrange, mAmber, mGold);
    drawLeafPuff(ctx, 12 * s, baseY - 10 * s, 16.5 * s, 13.5 * s, mDeep, mMid, mLightGold);
    drawLeafPuff(ctx, 0, baseY - 20 * s, 16 * s, 13.5 * s, mOrange, mAmber, mCrownGold);
  }

  if (level === 5 && !isWithered && animate) {
    for (let i = 0; i < 4; i++) {
      const cycle = (time * 0.24 + hash(seed + i * 13.7)) % 1;
      const px = (-18 + hash(seed + i * 8.1) * 36 + Math.sin(time * 1.8 + i * 2.2) * 5) * s;
      const py = baseY + 6 * s + cycle * (trunkH + 12 * s);
      const fade = Math.sin(cycle * Math.PI);
      ctx.fillStyle = i % 2 === 0
        ? `rgba(255, 167, 38, ${(fade * 0.9).toFixed(2)})`
        : `rgba(255, 213, 79, ${(fade * 0.9).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(px, py, 2.3 * s, 1.3 * s, time * 2.3 + i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// 5. SAULE PLEUREUR — Graceful cascading sage-green & turquoise weeping curtains
function drawWillow(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  time: number,
  seed: number,
  isWithered: boolean,
  animate: boolean
): void {
  const s = [0, 0, 0.4, 0.65, 0.85, 1.05][level];
  drawGroundShadow(ctx, 27 * s, 13.5 * s, 0.24 + level * 0.03, 4 * s, 2 * s);

  const barkDark = tone('#4C3D32', '#524B45', isWithered);
  const barkLight = tone('#705C4D', '#6E655E', isWithered);
  const wDark = tone('#366E63', '#666358', isWithered);
  const wMid = tone('#5DA695', '#827F71', isWithered);
  const wLight = tone('#9AD6C7', '#A6A293', isWithered);
  const wTurq = tone('#80CBC4', '#949183', isWithered);

  const trunkH = 48 * s;
  drawCurvedTrunk(ctx, 12 * s, 6 * s, 3 * s, -trunkH, -6 * s, -trunkH * 0.5, barkDark, barkLight);

  const crownY = -trunkH - 4 * s;
  const sway = animate && level >= 4 ? Math.sin(time * 1.5 + seed) * 2.8 * s : 0;

  // Back weeping curtains (behind trunk/crown edge)
  const strandCount = level === 2 ? 5 : level === 3 ? 8 : level === 4 ? 11 : 14;
  for (let i = 0; i < strandCount; i++) {
    const t = i / (strandCount - 1) - 0.5; // -0.5..0.5
    const sx = t * 48 * s;
    const sy = crownY + Math.abs(t) * 14 * s;
    const len = (level === 2 ? 18 : level === 3 ? 30 : level === 4 ? 42 : 52) * s * (1 - Math.abs(t) * 0.35);
    const localSway = sway * (0.7 + Math.sin(i * 1.3) * 0.3);

    ctx.strokeStyle = i % 3 === 0 ? wTurq : i % 2 === 0 ? wMid : wDark;
    ctx.lineWidth = (level >= 4 ? 3.2 : 2.5) * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + t * 8 * s + localSway * 0.5, sy + len * 0.55, sx + t * 5 * s + localSway, sy + len);
    ctx.stroke();
  }

  // Lush weeping dome cap
  drawLeafPuff(ctx, -14 * s, crownY + 2 * s, 16 * s, 11 * s, wDark, wMid, wLight);
  drawLeafPuff(ctx, 14 * s, crownY + 2 * s, 16 * s, 11 * s, wDark, wMid, wLight);
  drawLeafPuff(ctx, 0, crownY - 6 * s, 21 * s, 13 * s, wDark, wMid, wLight);

  // Front highlighted turquoise-sage tendrils
  if (level >= 3) {
    const frontCount = level === 5 ? 9 : 6;
    for (let i = 0; i < frontCount; i++) {
      const t = i / (frontCount - 1) - 0.5;
      const sx = t * 38 * s;
      const sy = crownY + 2 * s + Math.abs(t) * 8 * s;
      const len = (level === 5 ? 45 : 32) * s * (1 - Math.abs(t) * 0.28);
      const localSway = sway * (0.85 + Math.cos(i * 1.7) * 0.25);

      ctx.strokeStyle = i % 2 === 0 ? wLight : wTurq;
      ctx.lineWidth = 2.0 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + localSway * 0.5, sy + len * 0.55, sx + localSway, sy + len);
      ctx.stroke();
    }
  }
}

// 6. GINKGO DORÉ — Radiant pure yellow fan-shaped foliage clusters
function drawGinkgo(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  seed: number,
  isWithered: boolean
): void {
  const s = [0, 0, 0.39, 0.63, 0.85, 1.05][level];
  drawGroundShadow(ctx, 23 * s, 11.5 * s, 0.22 + level * 0.03, 5 * s, 2 * s);

  const barkDark = tone('#574436', '#544C45', isWithered);
  const barkLight = tone('#7D6553', '#736A61', isWithered);
  const yDark = tone('#D49200', '#7B7053', isWithered);
  const yMid = tone('#FDD835', '#9C906F', isWithered);
  const yLight = tone('#FFF59D', '#BEB393', isWithered);

  if (level >= 4 && !isWithered) {
    ctx.fillStyle = 'rgba(253, 216, 53, 0.78)';
    for (let i = 0; i < (level === 5 ? 8 : 4); i++) {
      const a = hash(seed + i * 11.1) * Math.PI * 2;
      const r = (9 + hash(seed + i * 5.2) * 13) * s;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.5, 2.2 * s, 1.3 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const trunkH = 48 * s;
  drawCurvedTrunk(ctx, 9.5 * s, 4.5 * s, 0, -trunkH, 2 * s, -trunkH * 0.5, barkDark, barkLight);

  // Subtle sunlit golden aura at Level 5
  if (level === 5 && !isWithered) {
    const grad = ctx.createRadialGradient(0, -trunkH - 14 * s, 4, 0, -trunkH - 14 * s, 42 * s);
    grad.addColorStop(0, 'rgba(255, 238, 88, 0.26)');
    grad.addColorStop(1, 'rgba(255, 238, 88, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -trunkH - 14 * s, 42 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distinct fan-shaped Ginkgo layered tiers
  const drawFanTier = (cx: number, cy: number, rx: number, ry: number) => {
    ctx.fillStyle = yDark;
    ctx.beginPath();
    ctx.moveTo(cx, cy + ry * 0.65);
    ctx.quadraticCurveTo(cx - rx * 1.15, cy + ry * 0.1, cx - rx * 0.8, cy - ry * 0.65);
    ctx.quadraticCurveTo(cx, cy - ry * 1.25, cx + rx * 0.8, cy - ry * 0.65);
    ctx.quadraticCurveTo(cx + rx * 1.15, cy + ry * 0.1, cx, cy + ry * 0.65);
    ctx.fill();

    ctx.fillStyle = yMid;
    ctx.beginPath();
    ctx.moveTo(cx, cy + ry * 0.42);
    ctx.quadraticCurveTo(cx - rx * 1.08, cy - ry * 0.05, cx - rx * 0.72, cy - ry * 0.75);
    ctx.quadraticCurveTo(cx, cy - ry * 1.28, cx + rx * 0.72, cy - ry * 0.75);
    ctx.quadraticCurveTo(cx + rx * 1.08, cy - ry * 0.05, cx, cy + ry * 0.42);
    ctx.fill();

    ctx.fillStyle = yLight;
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.2, cy - ry * 0.42, rx * 0.48, ry * 0.34, -0.2, 0, Math.PI * 2);
    ctx.fill();
  };

  const baseY = -trunkH - 2 * s;
  if (level === 2) {
    drawFanTier(0, baseY - 2 * s, 16 * s, 12 * s);
  } else if (level === 3) {
    drawFanTier(-11 * s, baseY + 2 * s, 14 * s, 10 * s);
    drawFanTier(11 * s, baseY + 1 * s, 14 * s, 10 * s);
    drawFanTier(0, baseY - 11 * s, 17 * s, 13 * s);
  } else {
    drawFanTier(-16 * s, baseY + 3 * s, 16 * s, 11.5 * s);
    drawFanTier(16 * s, baseY + 2 * s, 16 * s, 11.5 * s);
    drawFanTier(0, baseY - 4 * s, 20 * s, 14 * s);
    drawFanTier(-10 * s, baseY - 17 * s, 16 * s, 12 * s);
    drawFanTier(10 * s, baseY - 17 * s, 16 * s, 12 * s);
    drawFanTier(0, baseY - 27 * s, 17 * s, 12.5 * s);
  }
}

// 7. JACARANDA — Vibrant violet & lavender blossom sprays
function drawJacaranda(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  seed: number,
  isWithered: boolean
): void {
  const s = [0, 0, 0.39, 0.64, 0.85, 1.05][level];
  drawGroundShadow(ctx, 26 * s, 13 * s, 0.24 + level * 0.03, 5 * s, 2.2 * s);

  const barkDark = tone('#433442', '#524950', isWithered);
  const barkLight = tone('#635061', '#6E636C', isWithered);
  const vDark = tone('#512DA8', '#6B6275', isWithered);
  const vDeep = tone('#5E35B1', '#746B7E', isWithered);
  const vMid = tone('#8561C5', '#8C8396', isWithered);
  const vMidSoft = tone('#9575CD', '#978FA1', isWithered);
  const vLight = tone('#D1C4E9', '#B3ACBC', isWithered);
  const vPale = tone('#EDE7F6', '#C2BCC9', isWithered);

  // Lavender petal carpet under Jacaranda at Level 4–5
  if (level >= 4 && !isWithered) {
    for (let i = 0; i < (level === 5 ? 11 : 5); i++) {
      const a = hash(seed + i * 8.3) * Math.PI * 2;
      const r = (7 + hash(seed + i * 3.7) * 16) * s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(149, 117, 205, 0.72)' : 'rgba(209, 196, 233, 0.78)';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.48, 2.4 * s, 1.3 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const trunkH = 45 * s;
  drawCurvedTrunk(ctx, 10 * s, 5 * s, -2 * s, -trunkH, 4 * s, -trunkH * 0.45, barkDark, barkLight);

  if (level >= 3) {
    ctx.strokeStyle = barkDark;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(-1 * s, -trunkH * 0.68);
    ctx.quadraticCurveTo(-15 * s, -trunkH * 0.85, -23 * s, -trunkH * 1.02);
    ctx.moveTo(0, -trunkH * 0.75);
    ctx.quadraticCurveTo(15 * s, -trunkH * 0.9, 22 * s, -trunkH * 1.05);
    ctx.stroke();
  }

  const baseY = -trunkH - 6 * s;
  if (level === 2) {
    drawLeafPuff(ctx, -5 * s, baseY + 2 * s, 13 * s, 10 * s, vDark, vMid, vLight);
    drawLeafPuff(ctx, 6 * s, baseY - 1 * s, 14 * s, 10 * s, vDark, vMid, vLight);
  } else {
    drawLeafPuff(ctx, -22 * s, baseY + 3 * s, 18 * s, 12 * s, vDark, vMid, vLight);
    drawLeafPuff(ctx, 21 * s, baseY + 2 * s, 18 * s, 12 * s, vDark, vMid, vLight);
    drawLeafPuff(ctx, 0, baseY + 4 * s, 21 * s, 13 * s, vDark, vMid, vLight);
    drawLeafPuff(ctx, -12 * s, baseY - 10 * s, 18 * s, 12 * s, vDeep, vMidSoft, vPale);
    drawLeafPuff(ctx, 12 * s, baseY - 11 * s, 18 * s, 12 * s, vDeep, vMidSoft, vPale);
    drawLeafPuff(ctx, 0, baseY - 18 * s, 18 * s, 11.5 * s, vDeep, vMidSoft, vPale);
  }
}

// 8. PIN BONSAÏ ZEN — Asymmetrical sculpted S-trunk with manicured cloud foliage pads
function drawBonsai(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  isWithered: boolean
): void {
  const s = [0, 0, 0.44, 0.68, 0.87, 1.06][level];
  drawGroundShadow(ctx, 25 * s, 12 * s, 0.24 + level * 0.03, 4 * s, 2 * s);

  const barkDark = tone('#4E342E', '#544B45', isWithered);
  const barkLight = tone('#7D5A4B', '#736860', isWithered);
  const bDark = tone('#1B5425', '#5F5D4A', isWithered);
  const bMid = tone('#388E3C', '#7F7C64', isWithered);
  const bLight = tone('#7CC47F', '#A19E84', isWithered);

  // Subtle Zen garden stones around base at Level 3+
  if (level >= 3) {
    ctx.fillStyle = '#546E7A';
    ctx.beginPath();
    ctx.ellipse(11 * s, 2.5 * s, 6.2 * s, 3.6 * s, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78909C';
    ctx.beginPath();
    ctx.ellipse(10 * s, 1.5 * s, 4.5 * s, 2.2 * s, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted asymmetrical S-curve bonsai trunk
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Shadow stroke of S-trunk
  ctx.strokeStyle = barkDark;
  ctx.lineWidth = (level === 2 ? 5.5 : 8.5) * s;
  ctx.beginPath();
  ctx.moveTo(-4 * s, 2 * s);
  ctx.bezierCurveTo(-18 * s, -12 * s, 16 * s, -22 * s, 4 * s, -44 * s);
  ctx.stroke();

  // Sunlit highlight ridge along S-trunk
  ctx.strokeStyle = barkLight;
  ctx.lineWidth = (level === 2 ? 2.4 : 3.6) * s;
  ctx.beginPath();
  ctx.moveTo(-5.5 * s, 1 * s);
  ctx.bezierCurveTo(-19.5 * s, -13 * s, 14 * s, -23 * s, 2.5 * s, -44 * s);
  ctx.stroke();

  // Sculpted outstretched boughs
  if (level >= 3) {
    ctx.strokeStyle = barkDark;
    ctx.lineWidth = 4.2 * s;
    ctx.beginPath();
    ctx.moveTo(-6 * s, -18 * s);
    ctx.quadraticCurveTo(-18 * s, -21 * s, -24 * s, -26 * s);
    ctx.moveTo(6 * s, -30 * s);
    ctx.quadraticCurveTo(18 * s, -32 * s, 24 * s, -35 * s);
    ctx.stroke();
  }
  ctx.restore();

  // Manicured flat-bottomed Zen foliage cloud pads
  const drawZenPad = (px: number, py: number, rx: number, ry: number) => {
    ctx.fillStyle = bDark;
    ctx.beginPath();
    ctx.ellipse(px, py + ry * 0.22, rx, ry * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = bMid;
    ctx.beginPath();
    ctx.ellipse(px, py, rx * 0.96, ry * 0.72, 0, Math.PI, 0);
    ctx.ellipse(px, py, rx * 0.96, ry * 0.35, 0, 0, Math.PI);
    ctx.fill();

    ctx.fillStyle = bLight;
    ctx.beginPath();
    ctx.ellipse(px - rx * 0.22, py - ry * 0.25, rx * 0.52, ry * 0.34, -0.1, 0, Math.PI * 2);
    ctx.fill();
  };

  if (level === 2) {
    drawZenPad(2 * s, -40 * s, 15 * s, 9 * s);
  } else if (level === 3) {
    drawZenPad(-21 * s, -28 * s, 14 * s, 8 * s);
    drawZenPad(20 * s, -36 * s, 13 * s, 7.5 * s);
    drawZenPad(3 * s, -48 * s, 18 * s, 10 * s);
  } else {
    drawZenPad(-24 * s, -29 * s, 17 * s, 9.5 * s);
    drawZenPad(23 * s, -37 * s, 16 * s, 9 * s);
    drawZenPad(-9 * s, -44 * s, 15 * s, 8.5 * s);
    drawZenPad(5 * s, -54 * s, 21 * s, 11 * s);
    if (level === 5) {
      drawZenPad(18 * s, -21 * s, 11 * s, 6.5 * s);
    }
  }
}

// 9. BAOBAB MAJESTUEUX — Massive bottle-shaped trunk with high flat savanna crown
function drawBaobab(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  isWithered: boolean
): void {
  const s = [0, 0, 0.42, 0.65, 0.85, 1.05][level];
  drawGroundShadow(ctx, 28 * s, 14 * s, 0.26 + level * 0.03, 5 * s, 2.5 * s);

  const barkDark = tone('#6D4C41', '#5E534D', isWithered);
  const barkMid = tone('#8D695B', '#786D66', isWithered);
  const barkLight = tone('#AE8B7B', '#968B84', isWithered);
  const cDark = tone('#4A7524', '#696650', isWithered);
  const cMid = tone('#7CB342', '#8B876A', isWithered);
  const cLight = tone('#AED581', '#ADA88B', isWithered);

  const trunkH = 54 * s;
  const baseW = (level === 2 ? 14 : 26) * s;
  const midW = (level === 2 ? 12 : 22) * s;
  const topW = (level === 2 ? 8 : 15) * s;

  // Massive iconic bottle-shaped Baobab trunk
  ctx.fillStyle = barkDark;
  ctx.beginPath();
  ctx.moveTo(-baseW * 0.56, 2.5 * s);
  ctx.bezierCurveTo(-midW * 0.65, -trunkH * 0.35, -topW * 0.68, -trunkH * 0.82, -topW * 0.5, -trunkH);
  ctx.lineTo(topW * 0.5, -trunkH);
  ctx.bezierCurveTo(topW * 0.68, -trunkH * 0.82, midW * 0.65, -trunkH * 0.35, baseW * 0.56, 2.5 * s);
  ctx.quadraticCurveTo(0, 6.5 * s, -baseW * 0.56, 2.5 * s);
  ctx.closePath();
  ctx.fill();

  // Midtone front curve
  ctx.fillStyle = barkMid;
  ctx.beginPath();
  ctx.moveTo(-baseW * 0.48, 2 * s);
  ctx.bezierCurveTo(-midW * 0.56, -trunkH * 0.35, -topW * 0.58, -trunkH * 0.82, -topW * 0.42, -trunkH);
  ctx.lineTo(topW * 0.18, -trunkH);
  ctx.bezierCurveTo(topW * 0.25, -trunkH * 0.8, midW * 0.22, -trunkH * 0.35, baseW * 0.2, 3 * s);
  ctx.closePath();
  ctx.fill();

  // Sunlit highlight band
  ctx.fillStyle = barkLight;
  ctx.beginPath();
  ctx.moveTo(-baseW * 0.36, 1 * s);
  ctx.bezierCurveTo(-midW * 0.42, -trunkH * 0.35, -topW * 0.42, -trunkH * 0.8, -topW * 0.3, -trunkH + 2 * s);
  ctx.lineTo(-topW * 0.12, -trunkH + 2 * s);
  ctx.bezierCurveTo(-topW * 0.2, -trunkH * 0.8, -midW * 0.22, -trunkH * 0.35, -baseW * 0.15, 1.5 * s);
  ctx.closePath();
  ctx.fill();

  // Thick stubby skyward branches
  ctx.strokeStyle = barkDark;
  ctx.lineCap = 'round';
  ctx.lineWidth = (level === 2 ? 3.2 : 5.2) * s;
  ctx.beginPath();
  ctx.moveTo(-topW * 0.3, -trunkH + 2 * s);
  ctx.quadraticCurveTo(-18 * s, -trunkH - 8 * s, -24 * s, -trunkH - 16 * s);
  ctx.moveTo(topW * 0.3, -trunkH + 2 * s);
  ctx.quadraticCurveTo(18 * s, -trunkH - 7 * s, 24 * s, -trunkH - 15 * s);
  ctx.moveTo(0, -trunkH + 1 * s);
  ctx.lineTo(-4 * s, -trunkH - 17 * s);
  ctx.moveTo(2 * s, -trunkH + 1 * s);
  ctx.lineTo(10 * s, -trunkH - 16 * s);
  ctx.stroke();

  // Wide flat-topped African savanna canopy
  const crownY = -trunkH - 18 * s;
  if (level === 2) {
    drawLeafPuff(ctx, 0, crownY + 2 * s, 18 * s, 8 * s, cDark, cMid, cLight);
  } else {
    drawLeafPuff(ctx, -22 * s, crownY + 2 * s, 17 * s, 8.5 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 22 * s, crownY + 2 * s, 17 * s, 8.5 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 0, crownY - 2 * s, 26 * s, 10 * s, cDark, cMid, cLight);
    if (level >= 4) {
      drawLeafPuff(ctx, -12 * s, crownY - 6 * s, 18 * s, 7.5 * s, cDark, cMid, cLight);
      drawLeafPuff(ctx, 13 * s, crownY - 5 * s, 17 * s, 7.5 * s, cDark, cMid, cLight);
    }
  }
}

// 10. PALMIER OASIS — Slender curved ringed trunk & wide tropical feathered fronds
function drawPalm(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  isWithered: boolean
): void {
  const s = [0, 0, 0.42, 0.66, 0.86, 1.06][level];
  drawGroundShadow(ctx, 24 * s, 11.5 * s, 0.22 + level * 0.03, 7 * s, 2.5 * s);

  const barkDark = tone('#6D4C3D', '#5C524A', isWithered);
  const barkLight = tone('#A1806B', '#7E746B', isWithered);
  const fDark = tone('#236429', '#615E49', isWithered);
  const fMid = tone('#43A047', '#827E63', isWithered);
  const fLight = tone('#8BC34A', '#A6A285', isWithered);

  const topX = 11 * s;
  const topY = -66 * s;
  const ctrlX = -7 * s;
  const ctrlY = -36 * s;

  drawCurvedTrunk(ctx, 10 * s, 4.5 * s, topX, topY, ctrlX, ctrlY, barkDark, barkLight);

  // Classic tropical palm trunk notch rings
  ctx.strokeStyle = 'rgba(56, 36, 26, 0.42)';
  ctx.lineWidth = 1.2 * s;
  const rings = level === 2 ? 4 : 8;
  for (let i = 1; i < rings; i++) {
    const t = i / rings;
    const inv = 1 - t;
    const rx = inv * inv * 0 + 2 * inv * t * ctrlX + t * t * topX;
    const ry = inv * inv * 0 + 2 * inv * t * ctrlY + t * t * topY;
    const w = (4.8 - t * 2.2) * s;
    ctx.beginPath();
    ctx.moveTo(rx - w, ry);
    ctx.lineTo(rx + w, ry + 1.2 * s);
    ctx.stroke();
  }

  // Glossy coconuts tucked beneath the crown at Level 4–5
  if (level >= 4 && !isWithered) {
    const nuts = [
      [topX - 3.5 * s, topY + 3 * s],
      [topX + 3.2 * s, topY + 3.8 * s],
      [topX, topY + 5.5 * s],
    ];
    for (const [nx, ny] of nuts) {
      ctx.fillStyle = '#5D4037';
      ctx.beginPath();
      ctx.arc(nx, ny, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8D6E63';
      ctx.beginPath();
      ctx.arc(nx - 0.9 * s, ny - 0.9 * s, 1.1 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sweeping arched tropical palm fronds
  const frondSpecs =
    level === 2
      ? [
          { dx: -18, dy: 4, lift: -11 },
          { dx: 18, dy: 4, lift: -12 },
          { dx: -4, dy: -12, lift: -16 },
          { dx: 9, dy: -10, lift: -15 },
        ]
      : [
          { dx: -32, dy: 14, lift: -16 },
          { dx: -27, dy: -3, lift: -22 },
          { dx: -12, dy: -16, lift: -24 },
          { dx: 10, dy: -17, lift: -24 },
          { dx: 27, dy: -4, lift: -21 },
          { dx: 33, dy: 14, lift: -14 },
          { dx: -15, dy: 18, lift: -6 },
          { dx: 16, dy: 19, lift: -5 },
        ];

  for (let i = 0; i < frondSpecs.length; i++) {
    const f = frondSpecs[i];
    const ex = topX + f.dx * s;
    const ey = topY + f.dy * s;
    const cx = topX + f.dx * 0.48 * s;
    const cy = topY + f.lift * s;

    // Frond body
    ctx.fillStyle = i % 2 === 0 ? fMid : fDark;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(cx, cy - 6.5 * s, ex, ey);
    ctx.quadraticCurveTo(cx, cy + 4.5 * s, topX, topY);
    ctx.closePath();
    ctx.fill();

    // Sunlit upper blade highlight
    ctx.fillStyle = fLight;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(cx, cy - 5.2 * s, ex, ey);
    ctx.quadraticCurveTo(cx, cy - 0.5 * s, topX, topY);
    ctx.closePath();
    ctx.fill();
  }
}

// 11. BOULEAU ARGENTÉ — White bark with black markings & airy lime-green foliage
function drawBirch(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  isWithered: boolean
): void {
  const s = [0, 0, 0.4, 0.64, 0.85, 1.05][level];
  drawGroundShadow(ctx, 22 * s, 11 * s, 0.22 + level * 0.03, 5 * s, 2 * s);

  const barkShadow = tone('#CFD8DC', '#9E9B95', isWithered);
  const barkWhite = tone('#F5F7F8', '#BDB9B2', isWithered);
  const cDark = tone('#6E9322', '#6F6D51', isWithered);
  const cMid = tone('#A4C938', '#918E6D', isWithered);
  const cLight = tone('#E2EE8C', '#B5B28E', isWithered);

  const trunkH = 54 * s;
  drawCurvedTrunk(ctx, 8.5 * s, 3.8 * s, -2 * s, -trunkH, 2.5 * s, -trunkH * 0.5, barkShadow, barkWhite);

  // Twin slender companion stem at Level 4–5 for classic silver birch elegance
  if (level >= 4) {
    drawCurvedTrunk(ctx, 5.5 * s, 2.5 * s, 9 * s, -trunkH * 0.82, 5 * s, -trunkH * 0.4, barkShadow, barkWhite);
  }

  // Crisp dark charcoal birch lenticel marks on white bark
  ctx.fillStyle = '#37474F';
  const marks = level === 2 ? 4 : 8;
  for (let i = 1; i <= marks; i++) {
    const t = i / (marks + 1);
    const my = -t * trunkH;
    const mx = Math.sin(t * Math.PI) * 1.6 * s - t * 1.5 * s;
    const mw = (3.4 - t * 1.4) * s;
    ctx.fillRect(mx - mw * 0.4, my, mw, 1.2 * s);
  }

  // Airy, light, sunlit lime foliage clusters
  const baseY = -trunkH - 4 * s;
  if (level === 2) {
    drawLeafPuff(ctx, -2 * s, baseY, 12 * s, 13 * s, cDark, cMid, cLight);
  } else {
    drawLeafPuff(ctx, -14 * s, baseY + 6 * s, 13 * s, 14 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 13 * s, baseY + 8 * s, 13.5 * s, 14 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, -3 * s, baseY + 2 * s, 16 * s, 16 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, -9 * s, baseY - 12 * s, 13 * s, 14 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 7 * s, baseY - 11 * s, 13 * s, 14 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, -1 * s, baseY - 22 * s, 12 * s, 13 * s, cDark, cMid, cLight);
  }
}

// 12. SÉQUOIA GÉANT — Monumental towering cinnamon-red redwood column & imposing spire
function drawSequoia(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  isWithered: boolean
): void {
  const s = [0, 0, 0.42, 0.65, 0.86, 1.08][level];
  drawGroundShadow(ctx, 27 * s, 13.5 * s, 0.28 + level * 0.03, 6 * s, 2.5 * s);

  const barkDeep = tone('#5C2216', '#52443E', isWithered);
  const barkMid = tone('#8D3B2A', '#6E5E57', isWithered);
  const barkLight = tone('#B3533E', '#8C7A72', isWithered);
  const gDark = tone('#123D22', '#525444', isWithered);
  const gMid = tone('#1E5E35', '#6E705B', isWithered);
  const gLight = tone('#388A55', '#8C8F75', isWithered);

  const trunkH = (level === 2 ? 40 : level === 3 ? 66 : level === 4 ? 92 : 118) * s;
  const baseW = (level === 2 ? 12 : 21) * s;
  const topW = (level === 2 ? 5 : 8) * s;

  // Massive buttressed redwood column
  ctx.fillStyle = barkDeep;
  ctx.beginPath();
  ctx.moveTo(-baseW * 0.72, 3.5 * s);
  ctx.quadraticCurveTo(-baseW * 0.48, -trunkH * 0.25, -topW * 0.5, -trunkH);
  ctx.lineTo(topW * 0.5, -trunkH);
  ctx.quadraticCurveTo(baseW * 0.48, -trunkH * 0.25, baseW * 0.72, 3.5 * s);
  ctx.quadraticCurveTo(0, 7 * s, -baseW * 0.72, 3.5 * s);
  ctx.closePath();
  ctx.fill();

  // Warm cinnamon redwood mid & sunlit highlight flutes
  ctx.fillStyle = barkMid;
  ctx.beginPath();
  ctx.moveTo(-baseW * 0.55, 2.5 * s);
  ctx.quadraticCurveTo(-baseW * 0.36, -trunkH * 0.25, -topW * 0.42, -trunkH);
  ctx.lineTo(topW * 0.12, -trunkH);
  ctx.quadraticCurveTo(baseW * 0.14, -trunkH * 0.25, baseW * 0.22, 3.5 * s);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = barkLight;
  ctx.beginPath();
  ctx.moveTo(-baseW * 0.38, 2 * s);
  ctx.quadraticCurveTo(-baseW * 0.24, -trunkH * 0.25, -topW * 0.28, -trunkH);
  ctx.lineTo(-topW * 0.08, -trunkH);
  ctx.quadraticCurveTo(-baseW * 0.08, -trunkH * 0.25, -baseW * 0.1, 2.5 * s);
  ctx.closePath();
  ctx.fill();

  // Imposing high redwood conifer tiers starting high up the monumental trunk
  const tiers = level === 2 ? 2 : level === 3 ? 3 : level === 4 ? 4 : 5;
  const crownStart = -trunkH * 0.52;
  const crownSpan = trunkH * 0.88;
  const step = crownSpan / tiers;

  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const by = crownStart - i * step * 0.82;
    const rx = (25 - t * 11) * s;
    const ry = (11.5 - t * 2) * s;
    drawLeafPuff(ctx, -rx * 0.45, by, rx * 0.68, ry * 0.82, gDark, gMid, gLight);
    drawLeafPuff(ctx, rx * 0.45, by, rx * 0.68, ry * 0.82, gDark, gMid, gLight);
    drawLeafPuff(ctx, 0, by - ry * 0.55, rx * 0.78, ry * 0.95, gDark, gMid, gLight);
  }
  // Soaring pointed pinnacle spire at Level 4–5
  if (level >= 4) {
    const peakY = crownStart - tiers * step * 0.82 - 14 * s;
    ctx.fillStyle = gMid;
    ctx.beginPath();
    ctx.moveTo(0, peakY);
    ctx.lineTo(10 * s, peakY + 18 * s);
    ctx.lineTo(-10 * s, peakY + 18 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = gLight;
    ctx.beginPath();
    ctx.moveTo(0, peakY);
    ctx.lineTo(0, peakY + 18 * s);
    ctx.lineTo(-10 * s, peakY + 18 * s);
    ctx.closePath();
    ctx.fill();
  }
}

// 13. ARBRE CABANE (TREEHOUSE) — Lush broadleaf tree cradling a cozy illuminated wooden cabin + ladder
function drawTreehouse(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  time: number,
  isWithered: boolean
): void {
  const s = [0, 0, 0.4, 0.66, 0.86, 1.05][level];
  drawGroundShadow(ctx, 27 * s, 13.5 * s, 0.25 + level * 0.03, 5 * s, 2.5 * s);

  const barkDark = tone('#4E342E', '#544B45', isWithered);
  const barkLight = tone('#795548', '#736860', isWithered);
  const cDark = tone('#1E5C29', '#64624C', isWithered);
  const cMid = tone('#3B8C42', '#827F64', isWithered);
  const cLight = tone('#70BA68', '#A39F82', isWithered);

  const trunkH = 44 * s;
  drawCurvedTrunk(ctx, 14 * s, 7.5 * s, 0, -trunkH, -1.5 * s, -trunkH * 0.5, barkDark, barkLight);

  // Back canopy behind the cabin
  const baseY = -trunkH - 12 * s;
  drawLeafPuff(ctx, -21 * s, baseY + 5 * s, 17 * s, 14 * s, cDark, cMid, cLight);
  drawLeafPuff(ctx, 20 * s, baseY + 5 * s, 17 * s, 14 * s, cDark, cMid, cLight);
  drawLeafPuff(ctx, 0, baseY - 2 * s, 22 * s, 16 * s, cDark, cMid, cLight);

  // Progressive Treehouse construction!
  // Level 3: sturdy wooden deck + rope/wood ladder started
  // Level 4: wooden cabin frame & pitched roof
  // Level 5: full cozy wooden treehouse with glowing warm amber lantern window, balcony rail & ladder!
  if (level >= 3) {
    const deckY = -trunkH + 4 * s;

    // Wooden ladder descending to the grass
    const ladX = 7.5 * s;
    const ladW = 5.8 * s;
    ctx.strokeStyle = '#8D6E63';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(ladX, deckY + 2 * s);
    ctx.lineTo(ladX + 3.5 * s, 2 * s);
    ctx.moveTo(ladX + ladW, deckY + 2 * s);
    ctx.lineTo(ladX + ladW + 3.5 * s, 2 * s);
    ctx.stroke();

    // Ladder rungs
    ctx.strokeStyle = '#BCAAA4';
    ctx.lineWidth = 1.2 * s;
    const rungs = level === 3 ? 4 : 6;
    for (let r = 1; r <= rungs; r++) {
      const t = r / (rungs + 1);
      const rx = ladX + t * 3.5 * s;
      const ry = deckY + 2 * s + t * (2 * s - (deckY + 2 * s));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + ladW, ry);
      ctx.stroke();
    }

    // Wooden platform deck
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(-16 * s, deckY, 32 * s, 4.5 * s);
    ctx.fillStyle = '#8D6E63';
    ctx.fillRect(-16 * s, deckY - 1.5 * s, 32 * s, 2.2 * s);

    if (level >= 4) {
      // Cozy wooden cabin walls
      const cabW = 22 * s;
      const cabH = 16 * s;
      const cabX = -12 * s;
      const cabY = deckY - cabH - 1 * s;

      // Side shaded wall
      ctx.fillStyle = '#795548';
      ctx.fillRect(cabX + cabW * 0.62, cabY, cabW * 0.38, cabH);
      // Front sunlit timber wall
      ctx.fillStyle = '#A1887F';
      ctx.fillRect(cabX, cabY, cabW * 0.65, cabH);

      // Horizontal timber plank grooves
      ctx.strokeStyle = 'rgba(62, 39, 35, 0.35)';
      ctx.lineWidth = 0.8 * s;
      for (let p = 1; p <= 3; p++) {
        const py = cabY + (cabH * p) / 4;
        ctx.beginPath();
        ctx.moveTo(cabX, py);
        ctx.lineTo(cabX + cabW, py);
        ctx.stroke();
      }

      // Warm glowing amber window!
      const winX = cabX + 3.8 * s;
      const winY = cabY + 4.5 * s;
      const winW = 6.5 * s;
      const winH = 6.5 * s;
      const glowPulse = 0.88 + Math.sin(time * 2.2) * 0.12;

      if (level === 5 && !isWithered) {
        const wGrad = ctx.createRadialGradient(
          winX + winW / 2,
          winY + winH / 2,
          1,
          winX + winW / 2,
          winY + winH / 2,
          15 * s
        );
        wGrad.addColorStop(0, `rgba(255, 224, 130, ${(0.55 * glowPulse).toFixed(2)})`);
        wGrad.addColorStop(1, 'rgba(255, 224, 130, 0)');
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.arc(winX + winW / 2, winY + winH / 2, 15 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isWithered ? '#546E7A' : level === 5 ? '#FFE082' : '#FFCC80';
      ctx.fillRect(winX, winY, winW, winH);
      // Window frame & cross muntins
      ctx.strokeStyle = '#4E342E';
      ctx.lineWidth = 1.1 * s;
      ctx.strokeRect(winX, winY, winW, winH);
      ctx.beginPath();
      ctx.moveTo(winX + winW / 2, winY);
      ctx.lineTo(winX + winW / 2, winY + winH);
      ctx.moveTo(winX, winY + winH / 2);
      ctx.lineTo(winX + winW, winY + winH / 2);
      ctx.stroke();

      // Pitched shingle roof
      ctx.fillStyle = '#5D4037';
      ctx.beginPath();
      ctx.moveTo(cabX - 4 * s, cabY + 1 * s);
      ctx.lineTo(cabX + cabW * 0.42, cabY - 10 * s);
      ctx.lineTo(cabX + cabW + 4 * s, cabY + 1 * s);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#795548';
      ctx.beginPath();
      ctx.moveTo(cabX - 4 * s, cabY + 1 * s);
      ctx.lineTo(cabX + cabW * 0.42, cabY - 10 * s);
      ctx.lineTo(cabX + cabW * 0.48, cabY + 1 * s);
      ctx.closePath();
      ctx.fill();

      // Balcony wooden railing at Level 5
      if (level === 5) {
        ctx.strokeStyle = '#6D4C41';
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.moveTo(-15.5 * s, deckY - 5 * s);
        ctx.lineTo(-11.5 * s, deckY - 5 * s);
        ctx.moveTo(-15 * s, deckY - 5 * s);
        ctx.lineTo(-15 * s, deckY);
        ctx.moveTo(10.5 * s, deckY - 5 * s);
        ctx.lineTo(15.5 * s, deckY - 5 * s);
        ctx.moveTo(15 * s, deckY - 5 * s);
        ctx.lineTo(15 * s, deckY);
        ctx.stroke();
      }
    }
  }

  // Lush crowning canopy overarching the cozy cabin
  if (level === 2) {
    drawLeafPuff(ctx, 0, baseY + 6 * s, 15 * s, 13 * s, cDark, cMid, cLight);
  } else {
    drawLeafPuff(ctx, -14 * s, baseY - 13 * s, 17 * s, 13 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 14 * s, baseY - 12 * s, 17 * s, 13 * s, cDark, cMid, cLight);
    drawLeafPuff(ctx, 0, baseY - 21 * s, 19 * s, 14 * s, cDark, cMid, cLight);
  }
}

// 14. ARBRE CRISTAL / CÉLESTE (LÉGENDAIRE) — Bioluminescent cyan-aqua canopy & floating light motes
function drawCrystal(
  ctx: CanvasRenderingContext2D,
  level: GrowthLevel,
  time: number,
  seed: number,
  isWithered: boolean,
  animate: boolean
): void {
  const s = [0, 0, 0.4, 0.65, 0.86, 1.08][level];

  // Ethereal cyan bioluminescent ground aura instead of plain shadow
  if (!isWithered) {
    const aura = ctx.createRadialGradient(0, 1, 2, 0, 1, 30 * s);
    aura.addColorStop(0, `rgba(77, 208, 225, ${(0.12 + level * 0.055).toFixed(2)})`);
    aura.addColorStop(1, 'rgba(77, 208, 225, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 1, 30 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawGroundShadow(ctx, 22 * s, 11 * s, 0.24, 4 * s, 2 * s);
  }

  const barkDark = tone('#263238', '#474F54', isWithered);
  const barkLight = tone('#455A64', '#636B70', isWithered);
  const crDeep = tone('#006978', '#526066', isWithered);
  const crMid = tone('#00ACC1', '#6E7E85', isWithered);
  const crBright = tone('#4DD0E1', '#8FA0A8', isWithered);
  const crGlow = tone('#E0F7FA', '#BAC7CC', isWithered);

  const trunkH = 48 * s;

  // Radiant bioluminescent canopy halo behind crown at Level 4–5
  if (level >= 4 && !isWithered) {
    const pulse = 1 + (animate ? Math.sin(time * 2.4 + seed) * 0.08 : 0);
    const halo = ctx.createRadialGradient(0, -trunkH - 14 * s, 4, 0, -trunkH - 14 * s, 48 * s * pulse);
    halo.addColorStop(0, 'rgba(77, 208, 225, 0.42)');
    halo.addColorStop(0.55, 'rgba(38, 198, 218, 0.16)');
    halo.addColorStop(1, 'rgba(77, 208, 225, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -trunkH - 14 * s, 48 * s * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCurvedTrunk(ctx, 11 * s, 5 * s, 1 * s, -trunkH, -3 * s, -trunkH * 0.5, barkDark, barkLight);

  // Glowing luminous cyan sap vein spiraling up the trunk
  if (!isWithered) {
    ctx.strokeStyle = 'rgba(128, 222, 234, 0.85)';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-2 * s, 0);
    ctx.quadraticCurveTo(2.5 * s, -trunkH * 0.35, -1.5 * s, -trunkH * 0.72);
    ctx.quadraticCurveTo(1 * s, -trunkH * 0.9, 1 * s, -trunkH);
    ctx.stroke();
  }

  // Crystalline faceted prism cluster helper
  const drawCrystalCluster = (cx: number, cy: number, rx: number, ry: number) => {
    // Soft glowing crystal body
    drawLeafPuff(ctx, cx, cy, rx, ry, crDeep, crMid, crBright);

    // Sharp diamond crystal facet highlight
    ctx.fillStyle = crGlow;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry * 1.15);
    ctx.lineTo(cx + rx * 0.36, cy - ry * 0.18);
    ctx.lineTo(cx, cy + ry * 0.3);
    ctx.lineTo(cx - rx * 0.36, cy - ry * 0.18);
    ctx.closePath();
    ctx.fill();
  };

  const baseY = -trunkH - 6 * s;
  if (level === 2) {
    drawCrystalCluster(0, baseY - 2 * s, 13 * s, 12 * s);
  } else if (level === 3) {
    drawCrystalCluster(-11 * s, baseY + 3 * s, 13 * s, 11 * s);
    drawCrystalCluster(11 * s, baseY + 2 * s, 13 * s, 11 * s);
    drawCrystalCluster(0, baseY - 10 * s, 15 * s, 14 * s);
  } else {
    drawCrystalCluster(-19 * s, baseY + 4 * s, 16 * s, 13 * s);
    drawCrystalCluster(19 * s, baseY + 3 * s, 16 * s, 13 * s);
    drawCrystalCluster(0, baseY + 4 * s, 19 * s, 15 * s);
    drawCrystalCluster(-11 * s, baseY - 11 * s, 16 * s, 14 * s);
    drawCrystalCluster(11 * s, baseY - 11 * s, 16 * s, 14 * s);
    drawCrystalCluster(0, baseY - 22 * s, 17 * s, 16 * s);

    // Floating crystalline shards & bioluminescent starlight motes at Level 5!
    if (level === 5 && !isWithered) {
      const moteCount = 9;
      for (let i = 0; i < moteCount; i++) {
        const angle = (i / moteCount) * Math.PI * 2 + (animate ? time * 0.55 : 0);
        const orbitR = (22 + (i % 3) * 7) * s;
        const mx = Math.cos(angle) * orbitR;
        const my = baseY - 6 * s + Math.sin(angle * 1.5 + seed) * 20 * s - (animate ? Math.sin(time * 2 + i) * 4 * s : 0);
        const twinkle = animate ? 0.55 + 0.45 * Math.sin(time * 4 + i * 1.7) : 0.9;
        const isGoldSpark = i % 3 === 0;

        ctx.fillStyle = isGoldSpark
          ? `rgba(255, 241, 168, ${twinkle.toFixed(2)})`
          : `rgba(178, 235, 242, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mx, my, (isGoldSpark ? 2.1 : 2.5) * s, 0, Math.PI * 2);
        ctx.fill();

        // Tiny cross star glint
        ctx.strokeStyle = `rgba(224, 247, 250, ${(twinkle * 0.7).toFixed(2)})`;
        ctx.lineWidth = 0.8 * s;
        ctx.beginPath();
        ctx.moveTo(mx - 3.6 * s, my);
        ctx.lineTo(mx + 3.6 * s, my);
        ctx.moveTo(mx, my - 3.6 * s);
        ctx.lineTo(mx, my + 3.6 * s);
        ctx.stroke();
      }
    }
  }
}

/* ============================================================================
 * MASTER TREE DRAW DISPATCHER (70 DISTINCT VISUAL STATES: 14 SPECIES × 5 LEVELS)
 * ============================================================================ */

export function drawTree(
  ctx: CanvasRenderingContext2D,
  speciesId: SpeciesId,
  level: GrowthLevel,
  cx: number,
  cy: number,
  options: TreeRenderOptions = {}
): void {
  const {
    scale = 1,
    time = 0,
    seed = 1,
    isWithered = false,
    alpha = 1,
    bounceScale = 1,
    animate = true,
  } = options;

  ctx.save();
  ctx.translate(cx, cy + 2 * scale);

  if (alpha < 1) {
    ctx.globalAlpha = alpha;
  }

  // Deterministic subtle horizontal mirror on ~50% of tiles for natural forest variety
  // (Keep treehouse & bonsai oriented consistently for readable architecture)
  const allowFlip = speciesId !== 'treehouse' && speciesId !== 'bonsai';
  const flipX = allowFlip && hash(seed * 3.17) > 0.5 ? -1 : 1;

  // Elastic level-up bounce (squash & stretch anchored cleanly at roots)
  const stretchY = bounceScale;
  const squashX = 1 / Math.sqrt(Math.max(0.5, bounceScale));
  ctx.scale(scale * flipX * squashX, scale * stretchY);

  // Level 5 gentle wind sway (anchored cleanly at ground root via horizontal skew!)
  if (animate && level === 5 && !isWithered) {
    const sway = Math.sin(time * 1.45 + seed * 2.3) * 0.028;
    ctx.transform(1, 0, sway, 1, 0, 0);
  } else if (isWithered && level >= 2) {
    // Subtle wilted droop tilt
    ctx.transform(1, 0, 0.055, 0.94, 0, 0);
  }

  if (level === 0) {
    drawLevel0Seed(ctx, speciesId, isWithered);
  } else if (level === 1) {
    drawLevel1Sprout(ctx, speciesId, time, seed, isWithered);
  } else if (isSmallFlowerSpecies(speciesId)) {
    drawSmallFlower(ctx, speciesId, level, isWithered);
  } else if (isCarnivorousSpecies(speciesId)) {
    drawCarnivorousPlant(ctx, speciesId, level, isWithered);
  } else {
    switch (speciesId) {
      case 'oak':
        drawOak(ctx, level, isWithered);
        break;
      case 'pine':
        drawPine(ctx, level, isWithered);
        break;
      case 'sakura':
        drawSakura(ctx, level, time, seed, isWithered, animate);
        break;
      case 'maple':
        drawMaple(ctx, level, time, seed, isWithered, animate);
        break;
      case 'willow':
        drawWillow(ctx, level, time, seed, isWithered, animate);
        break;
      case 'ginkgo':
        drawGinkgo(ctx, level, seed, isWithered);
        break;
      case 'jacaranda':
        drawJacaranda(ctx, level, seed, isWithered);
        break;
      case 'bonsai':
        drawBonsai(ctx, level, isWithered);
        break;
      case 'baobab':
        drawBaobab(ctx, level, isWithered);
        break;
      case 'palm':
        drawPalm(ctx, level, isWithered);
        break;
      case 'birch':
        drawBirch(ctx, level, isWithered);
        break;
      case 'sequoia':
        drawSequoia(ctx, level, isWithered);
        break;
      case 'treehouse':
        drawTreehouse(ctx, level, time, isWithered);
        break;
      case 'crystal':
        drawCrystal(ctx, level, time, seed, isWithered, animate);
        break;
      default:
        drawExtraTreeSpecies(ctx, speciesId, level, isWithered);
        break;
    }
  }

  ctx.restore();
}

/**
 * Draws a charming bespoke botanical seed icon for each of the 14 species.
 */
export function drawSeedIcon(
  ctx: CanvasRenderingContext2D,
  speciesId: SpeciesId,
  cx: number,
  cy: number,
  radius: number
): void {
  const spec = SPECIES_MAP[speciesId];
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle metallic gold halo behind seed
  const bg = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 1.2);
  bg.addColorStop(0, `${spec.accentColor}44`);
  bg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.2, 0, Math.PI * 2);
  ctx.fill();

  if (speciesId === 'crystal' || isCarnivorousSpecies(speciesId)) {
    // Faceted glowing mythical spore/crystal seed
    ctx.fillStyle = isCarnivorousSpecies(speciesId) ? spec.accentColor : '#00ACC1';
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.88);
    ctx.lineTo(radius * 0.62, 0);
    ctx.lineTo(0, radius * 0.88);
    ctx.lineTo(-radius * 0.62, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = spec.seedHighlight;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.88);
    ctx.lineTo(radius * 0.14, 0);
    ctx.lineTo(-radius * 0.62, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    // Organic teardrop/acorn seed body
    ctx.rotate(-0.35);
    ctx.fillStyle = spec.seedColor;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.82);
    ctx.bezierCurveTo(radius * 0.72, -radius * 0.25, radius * 0.65, radius * 0.72, 0, radius * 0.8);
    ctx.bezierCurveTo(-radius * 0.65, radius * 0.72, -radius * 0.72, -radius * 0.25, 0, -radius * 0.82);
    ctx.closePath();
    ctx.fill();

    // Acorn/seed cap stripe
    ctx.fillStyle = spec.accentColor;
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.42, radius * 0.44, radius * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glossy specular sheen
    ctx.fillStyle = spec.seedHighlight;
    ctx.beginPath();
    ctx.ellipse(-radius * 0.2, 0, radius * 0.14, radius * 0.34, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/* ============================================================================
 * CACHED DATA-URL PREVIEW GENERATOR FOR UI CARDS, INSPECTOR & TIMER HUD
 * ============================================================================ */

const previewCache = new Map<string, string>();

/**
 * Generates and caches a crisp Retina PNG data URL of any species at any growth level.
 */
export function getTreePreviewDataUrl(
  speciesId: SpeciesId,
  level: GrowthLevel,
  isWithered = false
): string {
  const key = `${speciesId}:${level}:${isWithered ? 'w' : 'n'}`;
  const cached = previewCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';

  const width = 128;
  const height = 148;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Tailored scale so tall sequoias & tiny level-1 sprouts both look nicely framed in cards
  let previewScale = 1.08;
  let baselineY = height - 22;

  if (level === 0) {
    previewScale = 3.0;
    baselineY = height - 48;
  } else if (level === 1) {
    previewScale = 2.65;
    baselineY = height - 38;
  } else if (isSmallFlowerSpecies(speciesId)) {
    previewScale = level === 2 ? 2.55 : level === 3 ? 2.3 : 2.15;
    baselineY = height - 28;
  } else if (isCarnivorousSpecies(speciesId)) {
    previewScale = level === 2 ? 1.8 : level === 3 ? 1.38 : level === 4 ? 1.15 : 0.96;
    baselineY = height - 20;
  } else if (level === 2) {
    previewScale = 1.85;
    baselineY = height - 26;
  } else if (level === 3) {
    previewScale = 1.38;
    baselineY = height - 22;
  } else if (speciesId === 'sequoia' && level === 5) {
    previewScale = 0.72;
    baselineY = height - 16;
  } else if (speciesId === 'sequoia' && level === 4) {
    previewScale = 0.85;
    baselineY = height - 18;
  } else if (speciesId === 'pine' && level === 5) {
    previewScale = 0.88;
    baselineY = height - 18;
  } else if (speciesId === 'crystal' && level === 5) {
    previewScale = 0.92;
    baselineY = height - 18;
  } else if (level === 5) {
    previewScale = 1.02;
    baselineY = height - 18;
  }

  drawTree(ctx, speciesId, level, width / 2, baselineY, {
    scale: previewScale,
    time: 1.2,
    seed: 7,
    isWithered,
    animate: false,
  });

  const url = canvas.toDataURL('image/png');
  previewCache.set(key, url);
  return url;
}

const seedIconCache = new Map<SpeciesId, string>();

export function getSeedIconDataUrl(speciesId: SpeciesId): string {
  const cached = seedIconCache.get(speciesId);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const size = 44;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  drawSeedIcon(ctx, speciesId, size / 2, size / 2, 14);
  const url = canvas.toDataURL('image/png');
  seedIconCache.set(speciesId, url);
  return url;
}
