import type { GrowthLevel, SpeciesId } from '../types/forest';

export function isSmallFlowerSpecies(speciesId: SpeciesId): boolean {
  return speciesId.startsWith('flower_');
}

function tone(normal: string, withered: string, isWithered: boolean): string {
  return isWithered ? withered : normal;
}

/**
 * Draws a charming small leaf rosette at the base of a flower cluster.
 */
function drawLeafRosette(
  ctx: CanvasRenderingContext2D,
  scale: number,
  isWithered: boolean
): void {
  const leafDark = tone('#236319', '#6B604C', isWithered);
  const leafLight = tone('#4CAF50', '#8A7E66', isWithered);

  // Soft meadow shadow
  ctx.fillStyle = 'rgba(24, 54, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(1, 2, 13 * scale, 5.2 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const angles = [-2.55, -2.1, -1.0, -0.55, 0.25, 2.85];
  for (let i = 0; i < angles.length; i++) {
    const a = angles[i];
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? leafDark : leafLight;
    ctx.beginPath();
    ctx.ellipse(7.5 * scale, 0, 7.2 * scale, 2.6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawStem(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  w: number,
  isWithered: boolean
): void {
  ctx.strokeStyle = tone('#2E7D32', '#70634F', isWithered);
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
}

/**
 * Draws a single iconic flower head at (x, y) tailored to each of the 10 famous flowers!
 */
function drawBloomHead(
  ctx: CanvasRenderingContext2D,
  speciesId: SpeciesId,
  x: number,
  y: number,
  r: number,
  isWithered: boolean
): void {
  ctx.save();
  ctx.translate(x, y);

  switch (speciesId) {
    case 'flower_tulip': {
      // Classic cupped ruby-coral tulip chalice
      ctx.fillStyle = tone('#C62828', '#7D685E', isWithered);
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.45);
      ctx.quadraticCurveTo(-r * 0.95, r * 0.75, 0, r * 0.78);
      ctx.quadraticCurveTo(r * 0.95, r * 0.75, r * 0.85, -r * 0.45);
      ctx.lineTo(r * 0.35, -r * 0.12);
      ctx.lineTo(0, -r * 0.85);
      ctx.lineTo(-r * 0.35, -r * 0.12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = tone('#FF7066', '#9A867A', isWithered);
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, 0, r * 0.42, r * 0.62, -0.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flower_rose': {
      // Layered spiral velvety garden rose
      ctx.fillStyle = tone('#AD1457', '#735B60', isWithered);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#EC407A', '#8F757A', isWithered);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.34, r * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = tone('#F8BBD0', '#A89496', isWithered);
      ctx.beginPath();
      ctx.arc(-r * 0.1, -r * 0.1, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#C2185B', '#6A5458', isWithered);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flower_sunflower': {
      // Radiant golden petals around rich dark chocolate disc
      const petals = 10;
      ctx.fillStyle = tone('#FBC02D', '#8C8058', isWithered);
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(r * 0.82, 0, r * 0.48, r * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = tone('#FFF176', '#A89E78', isWithered);
      for (let i = 0; i < petals; i++) {
        const a = ((i + 0.5) / petals) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(r * 0.72, 0, r * 0.36, r * 0.17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = tone('#4E342E', '#574E46', isWithered);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#795548', '#6B6056', isWithered);
      ctx.beginPath();
      ctx.arc(-r * 0.1, -r * 0.1, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flower_lavender': {
      // Vertical fragrant lavender spike of violet florets
      for (let k = 0; k < 5; k++) {
        const fy = r * 0.7 - k * r * 0.45;
        const fr = r * (0.42 - k * 0.045);
        ctx.fillStyle = tone(k % 2 === 0 ? '#7E57C2' : '#B39DDB', '#7A7185', isWithered);
        ctx.beginPath();
        ctx.ellipse(-fr * 0.55, fy, fr * 0.78, fr * 0.52, -0.3, 0, Math.PI * 2);
        ctx.ellipse(fr * 0.55, fy, fr * 0.78, fr * 0.52, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = tone('#E1BEE7', '#9B92A3', isWithered);
      ctx.beginPath();
      ctx.arc(0, -r * 1.25, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flower_daisy': {
      // Crisp white meadow daisy with sunny gold center
      const petals = 9;
      ctx.fillStyle = tone('#FFFFFF', '#B5ADA0', isWithered);
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(r * 0.72, 0, r * 0.46, r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = tone('#FDD835', '#968755', isWithered);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#FFF59D', '#B0A47A', isWithered);
      ctx.beginPath();
      ctx.arc(-r * 0.1, -r * 0.1, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flower_poppy': {
      // Wild scarlet poppy with 4 broad overlapping petals & jet-black eye
      ctx.fillStyle = tone('#E53935', '#87635D', isWithered);
      for (const [dx, dy] of [
        [-0.42, -0.25],
        [0.42, -0.25],
        [-0.36, 0.32],
        [0.36, 0.32],
      ]) {
        ctx.beginPath();
        ctx.arc(dx * r, dy * r, r * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = tone('#FF7043', '#9E7B74', isWithered);
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.22, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1C1B1B';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flower_lily': {
      // 6-pointed luminous white trumpet lily with golden stamens
      ctx.fillStyle = tone('#F5F2EB', '#ABA396', isWithered);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.55, -r * 0.36, r * 1.12, 0);
        ctx.quadraticCurveTo(r * 0.55, r * 0.36, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = tone('#FFE082', '#9C8D64', isWithered);
      for (const [dx, dy] of [
        [-0.22, -0.18],
        [0.24, -0.12],
        [0, 0.22],
      ]) {
        ctx.beginPath();
        ctx.arc(dx * r, dy * r, r * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'flower_orchid': {
      // Butterfly orchid with wide magenta-pink wings & pale throat
      ctx.fillStyle = tone('#F48FB1', '#947B82', isWithered);
      ctx.beginPath();
      ctx.ellipse(-r * 0.62, -r * 0.08, r * 0.56, r * 0.38, -0.22, 0, Math.PI * 2);
      ctx.ellipse(r * 0.62, -r * 0.08, r * 0.56, r * 0.38, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#FCE4EC', '#ACA0A3', isWithered);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.55, r * 0.34, r * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#C2185B', '#6E555E', isWithered);
      ctx.beginPath();
      ctx.ellipse(0, r * 0.26, r * 0.32, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#FFE082', '#9C8E68', isWithered);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flower_hydrangea': {
      // Rounded cloud pompom of sky-blue & periwinkle florets
      const dots: [number, number, string][] = [
        [-0.45, -0.25, '#1E88E5'],
        [0.45, -0.22, '#42A5F5'],
        [-0.35, 0.36, '#1E88E5'],
        [0.38, 0.34, '#64B5F6'],
        [0, -0.45, '#90CAF9'],
        [-0.1, 0.02, '#64B5F6'],
        [0.2, -0.05, '#BBDEFB'],
      ];
      for (const [dx, dy, col] of dots) {
        ctx.fillStyle = tone(col, '#7A858F', isWithered);
        ctx.beginPath();
        ctx.arc(dx * r, dy * r, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'flower_daffodil': {
      // Sunny lemon star petals + warm golden central trumpet cup
      ctx.fillStyle = tone('#FFEE58', '#A69D6C', isWithered);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(r * 0.68, 0, r * 0.48, r * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = tone('#FFA000', '#8A7648', isWithered);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone('#FFD54F', '#A39464', isWithered);
      ctx.beginPath();
      ctx.arc(-r * 0.08, -r * 0.08, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

/**
 * Renders any of the 10 famous small flowers across Levels 2, 3, 4, and 5!
 * Deliberately dainty & low-profile (~22–38px tall) so they look like adorable small garden flowers!
 */
export function drawSmallFlower(
  ctx: CanvasRenderingContext2D,
  speciesId: SpeciesId,
  level: GrowthLevel,
  isWithered: boolean
): void {
  if (level === 2) {
    // Level 2: Fresh leaf rosette + emerging stem with a closed colorful bud!
    drawLeafRosette(ctx, 0.72, isWithered);
    drawStem(ctx, 0, 0, -2, -8, 0, -16, 2.0, isWithered);
    drawBloomHead(ctx, speciesId, 0, -17.5, 4.4, isWithered);
    return;
  }

  if (level === 3) {
    // Level 3: First full bloom proudly opened with a tiny side bud
    drawLeafRosette(ctx, 0.88, isWithered);
    drawStem(ctx, 0, 0, -2, -11, -1, -22, 2.2, isWithered);
    drawStem(ctx, 3, 0, 7, -7, 8, -14, 1.6, isWithered);
    drawBloomHead(ctx, speciesId, 8, -15, 4.2, isWithered);
    drawBloomHead(ctx, speciesId, -1, -23.5, 6.6, isWithered);
    return;
  }

  if (level === 4) {
    // Level 4: Lush 3-blossom small garden bouquet
    drawLeafRosette(ctx, 1.02, isWithered);
    drawStem(ctx, -4, 0, -9, -10, -10, -21, 2.0, isWithered);
    drawStem(ctx, 4, 0, 9, -9, 10, -20, 2.0, isWithered);
    drawStem(ctx, 0, 0, -1, -14, 0, -28, 2.3, isWithered);
    drawBloomHead(ctx, speciesId, -10, -22, 6.0, isWithered);
    drawBloomHead(ctx, speciesId, 10, -21, 5.8, isWithered);
    drawBloomHead(ctx, speciesId, 0, -29.5, 7.2, isWithered);
    return;
  }

  // Level 5 (Full 25-min bloom): Rich, vibrant small 5-blossom cluster with delicate sparkle!
  drawLeafRosette(ctx, 1.18, isWithered);
  const stems: [number, number, number, number, number][] = [
    [-6, -13, -14, -22, 6.2],
    [6, -12, 14, -21, 6.0],
    [-2, -16, -5, -31, 6.8],
    [3, -15, 7, -29, 6.6],
    [0, -12, 0, -20, 6.4],
  ];
  for (const [x0, cy, x1, y1] of stems) {
    drawStem(ctx, x0 * 0.45, 0, x0, cy, x1, y1, 2.0, isWithered);
  }
  for (const [, , x1, y1, r] of stems) {
    drawBloomHead(ctx, speciesId, x1, y1 - 1, r, isWithered);
  }

  // Delicate sunlit dewdrop gleam on full bloom
  if (!isWithered) {
    ctx.fillStyle = 'rgba(255, 252, 224, 0.85)';
    ctx.beginPath();
    ctx.arc(-8, -32, 1.4, 0, Math.PI * 2);
    ctx.arc(10, -30, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
