import type { StructureId } from '../types/forest';
import { drawExtra100Part1 } from './extra100Part1Renderer';
import { drawExtra100Part2 } from './extra100Part2Renderer';
import { drawExtra800Structure } from './extra800Renderer';
import { drawExtraStructureVector } from './extraStructuresRenderer';
import {
  drawArchedPortal,
  drawBannerFlag,
  drawFoliageBlob,
  drawGoldenDome,
  drawMegaStructureVector,
  isMegaStructure,
  iso,
  isoBox,
  isoColumn,
  isoShadow,
  poly,
} from './megaStructuresRenderer';
import { drawSpecialWonderVector, isSpecialWonder } from './specialWondersRenderer';

/**
 * Draws a lush moss/flower cluster at screen coords (x, y).
 */
function mossCluster(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, flowerCol?: string): void {
  drawFoliageBlob(ctx, x, y, r, '#2E7D32', '#66BB6A', flowerCol);
}

/* ============================================================================
 * 20 HANDCRAFTED ISOMETRIC ARCHITECTURAL & DECORATIVE STRUCTURES
 * ============================================================================ */

// 1. FONTAINE ROYALE EN PIERRE (2×2)
function drawFountain(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.96, 0.96, 0.22);
  // Subtle stone plaza slab
  isoBox(ctx, -0.92, -0.92, 0.92, 0.92, 0, 4, '#CFD8DC', '#B0BEC5', '#90A4AE', 'rgba(55,71,79,0.2)');

  // Outer octagonal basin (stepped isometric octagon)
  const oct = (rad: number, z: number) => {
    const k = rad * 0.44;
    return [
      iso(-k, -rad, z),
      iso(k, -rad, z),
      iso(rad, -k, z),
      iso(rad, k, z),
      iso(k, rad, z),
      iso(-k, rad, z),
      iso(-rad, k, z),
      iso(-rad, -k, z),
    ];
  };

  const baseOuter = oct(0.84, 4);
  const topOuter = oct(0.84, 18);

  // Front visible octagon wall facets (indices 2..6)
  const facetCols = ['#90A4AE', '#78909C', '#B0BEC5', '#CFD8DC'];
  for (let i = 2; i < 6; i++) {
    poly(ctx, [topOuter[i], topOuter[i + 1], baseOuter[i + 1], baseOuter[i]], facetCols[i - 2], 'rgba(55,71,79,0.25)');
  }
  // Rim top
  poly(ctx, topOuter, '#ECEFF1', 'rgba(84,110,122,0.35)');
  // Inner recessed water surface
  const waterPts = oct(0.68, 15.5);
  poly(ctx, waterPts, '#29B6F6');
  poly(ctx, oct(0.54, 15.8), '#4FC3F7');
  poly(ctx, oct(0.32, 16.0), '#81D4FA');

  // Sculpted stone center pedestal & upper bowls
  isoColumn(ctx, 0, 0, 9, 15, 36, '#ECEFF1', '#90A4AE');

  // Middle basin bowl
  const midC = iso(0, 0, 35);
  ctx.fillStyle = '#90A4AE';
  ctx.beginPath();
  ctx.ellipse(midC.x, midC.y + 3, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ECEFF1';
  ctx.beginPath();
  ctx.ellipse(midC.x, midC.y, 20, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4FC3F7';
  ctx.beginPath();
  ctx.ellipse(midC.x, midC.y, 15.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Upper spire & golden finial
  isoColumn(ctx, 0, 0, 5.5, 35, 52, '#F5F7F8', '#B0BEC5');
  const topC = iso(0, 0, 52);
  ctx.fillStyle = '#D4AF37';
  ctx.beginPath();
  ctx.ellipse(topC.x, topC.y, 8, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Static crystal water arches (subtle animated droplets added live on canvas!)
  ctx.strokeStyle = 'rgba(224, 247, 250, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(topC.x, topC.y - 3);
    ctx.quadraticCurveTo(topC.x + dir * 10, topC.y - 14, midC.x + dir * 12, midC.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(midC.x + dir * 15, midC.y + 1);
    ctx.quadraticCurveTo(midC.x + dir * 24, midC.y + 5, midC.x + dir * 26, midC.y + 20);
    ctx.stroke();
  }
}

// 2. PUITS ANCIEN EN PIERRE (1×1)
function drawWell(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.45, 0.45, 0.24);

  // Stone base pad
  const c0 = iso(0, 0, 0);
  ctx.fillStyle = '#78909C';
  ctx.beginPath();
  ctx.ellipse(c0.x, c0.y + 1, 19, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cylindrical mossy stone well wall
  isoColumn(ctx, 0, 0, 15, 2, 16, '#B0BEC5', '#78909C');

  // Stone masonry lines & dark well water interior
  const rim = iso(0, 0, 16);
  ctx.fillStyle = '#ECEFF1';
  ctx.beginPath();
  ctx.ellipse(rim.x, rim.y, 15.5, 7.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#154360';
  ctx.beginPath();
  ctx.ellipse(rim.x, rim.y, 11.2, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(79, 195, 247, 0.45)';
  ctx.beginPath();
  ctx.ellipse(rim.x - 2, rim.y + 0.5, 5.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Moss patches on ancient stone rim
  mossCluster(ctx, rim.x - 12, rim.y + 6, 4.2);
  mossCluster(ctx, rim.x + 10, rim.y + 9, 3.8);

  // Wooden support posts & windlass bar
  isoBox(ctx, -0.34, -0.05, -0.24, 0.05, 14, 38, '#8D6E63', '#6D4C41', '#4E342E');
  isoBox(ctx, 0.24, -0.05, 0.34, 0.05, 14, 38, '#8D6E63', '#6D4C41', '#4E342E');

  // Hanging rope & tiny wooden bucket
  const ropeTop = iso(0, 0, 32);
  ctx.strokeStyle = '#D7CCC8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(iso(-0.26, 0, 31).x, iso(-0.26, 0, 31).y);
  ctx.lineTo(iso(0.26, 0, 31).x, iso(0.26, 0, 31).y);
  ctx.moveTo(ropeTop.x, ropeTop.y);
  ctx.lineTo(ropeTop.x, ropeTop.y + 11);
  ctx.stroke();

  // Pitched shingle wooden roof
  const peakA = iso(-0.42, 0, 48);
  const peakB = iso(0.42, 0, 48);
  const eaveFL = iso(-0.42, 0.36, 35);
  const eaveFR = iso(0.42, 0.36, 35);
  const eaveBL = iso(-0.42, -0.36, 35);
  const eaveBR = iso(0.42, -0.36, 35);

  poly(ctx, [peakA, peakB, eaveBR, eaveBL], '#5D4037', 'rgba(38,24,18,0.4)');
  poly(ctx, [peakA, peakB, eaveFR, eaveFL], '#8D6E63', 'rgba(38,24,18,0.35)');
  poly(ctx, [peakB, eaveBR, eaveFR], '#4E342E');
}

// 3. ARCHE DE PIERRE MOUSSUE (2×1)
function drawStoneArch(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.94, 0.42, 0.22);

  // Paving stones beneath passage
  isoBox(ctx, -0.92, -0.38, 0.92, 0.38, 0, 2.5, '#CFD8DC', '#90A4AE', '#78909C');

  // Left & Right monumental stone pillars (at u = -0.72 and u = +0.72)
  isoBox(ctx, -0.88, -0.26, -0.48, 0.26, 2, 46, '#ECEFF1', '#B0BEC5', '#78909C', 'rgba(55,71,79,0.25)');
  isoBox(ctx, 0.48, -0.26, 0.88, 0.26, 2, 46, '#ECEFF1', '#B0BEC5', '#78909C', 'rgba(55,71,79,0.25)');

  // Plinth caps & bases
  isoBox(ctx, -0.92, -0.3, -0.44, 0.3, 2, 8, '#ECEFF1', '#B0BEC5', '#90A4AE');
  isoBox(ctx, 0.44, -0.3, 0.92, 0.3, 2, 8, '#ECEFF1', '#B0BEC5', '#90A4AE');

  // Sculpted stone lintel / arch crown bridging the two pillars
  isoBox(ctx, -0.92, -0.28, 0.92, 0.28, 46, 56, '#F5F7F8', '#CFD8DC', '#90A4AE', 'rgba(55,71,79,0.28)');

  // Carved inner arch spandrels
  poly(
    ctx,
    [iso(-0.48, 0.26, 46), iso(-0.18, 0.26, 46), iso(-0.48, 0.26, 33)],
    '#B0BEC5'
  );
  poly(
    ctx,
    [iso(0.48, 0.26, 46), iso(0.18, 0.26, 46), iso(0.48, 0.26, 33)],
    '#90A4AE'
  );

  // Keystone emblem in warm champagne stone/gold
  isoBox(ctx, -0.14, -0.3, 0.14, 0.3, 45, 59, '#E6C98B', '#C5A059', '#9E7B39');

  // Draped moss & ivy vines across the arch
  const p1 = iso(-0.72, 0.24, 54);
  const p2 = iso(-0.36, 0.24, 53);
  const p3 = iso(0.52, 0.24, 54);
  const p4 = iso(-0.68, 0.24, 24);
  const p5 = iso(0.68, 0.24, 30);
  mossCluster(ctx, p1.x, p1.y, 7);
  mossCluster(ctx, p2.x, p2.y, 5.5);
  mossCluster(ctx, p3.x, p3.y, 6.5);
  mossCluster(ctx, p4.x, p4.y, 5);
  mossCluster(ctx, p5.x, p5.y, 4.8);
}

// 4. OBÉLISQUE & CADRAN SOLAIRE (1×1)
function drawObelisk(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.46, 0.46, 0.25);

  // Stepped circular/square sundial plinth
  isoBox(ctx, -0.42, -0.42, 0.42, 0.42, 0, 5, '#CFD8DC', '#90A4AE', '#78909C');
  isoBox(ctx, -0.3, -0.3, 0.3, 0.3, 5, 11, '#ECEFF1', '#B0BEC5', '#90A4AE');

  // Engraved golden sundial ring on upper plinth
  const dialC = iso(0, 0, 11.4);
  ctx.strokeStyle = '#C5A059';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(dialC.x, dialC.y, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Tapered carved stone obelisk shaft (taller executive silhouette!)
  const bN = iso(-0.15, -0.15, 11);
  const bE = iso(0.15, -0.15, 11);
  const bS = iso(0.15, 0.15, 11);
  const bW = iso(-0.15, 0.15, 11);
  const tN = iso(-0.08, -0.08, 84);
  const tE = iso(0.08, -0.08, 84);
  const tS = iso(0.08, 0.08, 84);
  const tW = iso(-0.08, 0.08, 84);
  const apex = iso(0, 0, 102);

  // Left-front face
  poly(ctx, [bW, bS, tS, tW], '#CFD8DC', 'rgba(55,71,79,0.22)');
  // Right-front face
  poly(ctx, [bS, bE, tE, tS], '#90A4AE', 'rgba(55,71,79,0.22)');

  // Subtle gold engraved runes down shaft
  ctx.strokeStyle = 'rgba(197, 160, 89, 0.78)';
  ctx.lineWidth = 1.1;
  for (let z = 22; z <= 50; z += 7) {
    const pL = iso(-0.04, 0.11, z);
    const pR = iso(0.04, 0.11, z);
    ctx.beginPath();
    ctx.moveTo(pL.x, pL.y);
    ctx.lineTo(pR.x, pR.y);
    ctx.stroke();
  }

  // Radiant golden pyramidion tip (#C5A059 / #FFE082)
  poly(ctx, [tW, tS, apex], '#FFE082', 'rgba(154,117,50,0.45)');
  poly(ctx, [tS, tE, apex], '#C5A059', 'rgba(154,117,50,0.45)');
  // Keep bN/tN referenced cleanly
  void bN;
  void tN;
}

// 5. BASSIN ZEN & PONT DE PIERRE (3×2)
function drawZenPond(ctx: CanvasRenderingContext2D): void {
  // Natural sculpted pond bed spanning u ∈ [-1.42..1.42], v ∈ [-0.92..0.92]
  const pondRim = [
    iso(-1.35, -0.45, 0),
    iso(-0.7, -0.9, 0),
    iso(0.65, -0.88, 0),
    iso(1.36, -0.42, 0),
    iso(1.38, 0.42, 0),
    iso(0.68, 0.9, 0),
    iso(-0.68, 0.92, 0),
    iso(-1.38, 0.42, 0),
  ];
  poly(ctx, pondRim, '#78909C', '#546E7A', 1.4);

  // Recessed turquoise-teal tranquil zen water
  const waterOuter = pondRim.map((p) => ({ x: p.x * 0.91, y: p.y * 0.91 + 1.5 }));
  poly(ctx, waterOuter, '#00838F');
  const waterMid = pondRim.map((p) => ({ x: p.x * 0.82, y: p.y * 0.82 + 2 }));
  poly(ctx, waterMid, '#00ACC1');
  const waterLight = pondRim.map((p) => ({ x: p.x * 0.58 - 6, y: p.y * 0.58 + 1 }));
  poly(ctx, waterLight, '#4DD0E1');

  // Lily pads & pink lotus flowers
  const lilies: [number, number, boolean][] = [
    [-0.9, -0.25, true],
    [-0.7, 0.35, false],
    [0.85, -0.22, true],
    [0.72, 0.38, false],
    [0.98, 0.14, false],
  ];
  for (const [lu, lv, hasFlower] of lilies) {
    const lp = iso(lu, lv, 1);
    ctx.fillStyle = '#43A047';
    ctx.beginPath();
    ctx.ellipse(lp.x, lp.y, 7.5, 4, 0, 0.25, Math.PI * 2 - 0.25);
    ctx.lineTo(lp.x, lp.y);
    ctx.closePath();
    ctx.fill();
    if (hasFlower) {
      ctx.fillStyle = '#F8BBD0';
      ctx.beginPath();
      ctx.arc(lp.x, lp.y - 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.arc(lp.x, lp.y - 2.3, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tiny orange koi accents
  const koi = iso(-0.52, -0.1, 1);
  ctx.fillStyle = '#FF7043';
  ctx.beginPath();
  ctx.ellipse(koi.x, koi.y, 4.5, 1.8, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Surrounding zen garden boulders & moss
  const stones: [number, number, number][] = [
    [-1.28, -0.5, 9],
    [-1.12, 0.58, 7.5],
    [1.22, -0.52, 8.5],
    [1.24, 0.5, 8],
    [-0.55, -0.82, 6.5],
    [0.52, 0.82, 6.5],
  ];
  for (const [su, sv, sr] of stones) {
    const sp = iso(su, sv, 2);
    ctx.fillStyle = '#607D8B';
    ctx.beginPath();
    ctx.ellipse(sp.x, sp.y, sr, sr * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#90A4AE';
    ctx.beginPath();
    ctx.ellipse(sp.x - sr * 0.2, sp.y - sr * 0.2, sr * 0.55, sr * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  mossCluster(ctx, iso(-1.2, -0.42, 5).x, iso(-1.2, -0.42, 5).y, 5.5);
  mossCluster(ctx, iso(1.18, 0.44, 5).x, iso(1.18, 0.44, 5).y, 5.2);

  // Graceful arched stone bridge spanning across the narrow waist (v = -0.85..+0.85)
  const segs = 6;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const v0 = -0.88 + t0 * 1.76;
    const v1 = -0.88 + t1 * 1.76;
    const z0 = 2 + Math.sin(t0 * Math.PI) * 14;
    const z1 = 2 + Math.sin(t1 * Math.PI) * 14;
    const zMid = (z0 + z1) * 0.5;
    isoBox(ctx, -0.34, v0, 0.34, v1, zMid - 3.5, zMid + 2, '#ECEFF1', '#CFD8DC', '#90A4AE');
  }
  // Arched stone parapets on left & right edge of bridge
  for (const uSide of [-0.32, 0.32]) {
    ctx.strokeStyle = uSide < 0 ? '#ECEFF1' : '#B0BEC5';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const v = -0.85 + t * 1.7;
      const z = 8 + Math.sin(t * Math.PI) * 14;
      const p = iso(uSide, v, z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
}

// 6. RUINES ANTIQUES & COLONNES (2×2)
function drawRuins(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.92, 0.92, 0.2);

  // Weathered marble platform with stepped base
  isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 0, 5, '#E2E7EA', '#B8C4CC', '#94A3AE');
  isoBox(ctx, -0.74, -0.74, 0.74, 0.74, 5, 9, '#F1F4F6', '#CFD8DC', '#A7B6C0');

  // Subtle marble tile cracks
  ctx.strokeStyle = 'rgba(84, 110, 122, 0.35)';
  ctx.lineWidth = 1;
  const cA = iso(-0.4, -0.2, 9.2);
  const cB = iso(0.3, 0.45, 9.2);
  ctx.beginPath();
  ctx.moveTo(cA.x, cA.y);
  ctx.lineTo((cA.x + cB.x) * 0.5 + 5, (cA.y + cB.y) * 0.5 - 3);
  ctx.lineTo(cB.x, cB.y);
  ctx.stroke();

  // Four fluted marble columns of varied weathered heights
  isoColumn(ctx, -0.52, -0.52, 6.2, 9, 54, '#F8FAFB', '#B0BEC5'); // Tall back-left
  isoColumn(ctx, 0.52, -0.52, 6.2, 9, 48, '#F8FAFB', '#B0BEC5'); // Tall back-right
  isoColumn(ctx, -0.52, 0.52, 6.2, 9, 28, '#F8FAFB', '#B0BEC5'); // Broken mid-height
  isoColumn(ctx, 0.52, 0.52, 6.2, 9, 17, '#F8FAFB', '#B0BEC5'); // Short broken stump

  // Broken architrave beam resting across back two columns
  isoBox(ctx, -0.64, -0.62, 0.64, -0.42, 52, 60, '#FFFFFF', '#DCE3E8', '#A7B6C0', 'rgba(84,110,122,0.25)');

  // Fallen drum column piece on marble floor
  const fall = iso(0.05, 0.25, 11);
  ctx.fillStyle = '#CFD8DC';
  ctx.beginPath();
  ctx.ellipse(fall.x, fall.y, 11, 5.5, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ECEFF1';
  ctx.beginPath();
  ctx.ellipse(fall.x - 4, fall.y - 2, 6, 4.5, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Lush wild creeping ivy & moss across the ruins
  mossCluster(ctx, iso(-0.52, -0.52, 54).x, iso(-0.52, -0.52, 54).y, 6.5);
  mossCluster(ctx, iso(0.18, -0.52, 58).x, iso(0.18, -0.52, 58).y, 5.5);
  mossCluster(ctx, iso(-0.52, 0.52, 28).x, iso(-0.52, 0.52, 28).y, 5.2);
  mossCluster(ctx, iso(-0.15, 0.65, 9).x, iso(-0.15, 0.65, 9).y, 6);
}

// 7. MUR DE PIERRE & LANTERNE (1×1)
function drawStoneWall(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.48, 0.24, 0.22);

  // Carved stone low garden wall spanning along u ∈ [-0.48..0.48]
  isoBox(ctx, -0.48, -0.14, 0.48, 0.14, 0, 18, '#CFD8DC', '#90A4AE', '#78909C', 'rgba(55,71,79,0.28)');
  // Stone coping cap
  isoBox(ctx, -0.5, -0.17, 0.5, 0.17, 18, 22, '#ECEFF1', '#B0BEC5', '#90A4AE');

  // Center square stone pier
  isoBox(ctx, -0.18, -0.18, 0.18, 0.18, 0, 27, '#F5F7F8', '#B0BEC5', '#78909C');

  // Warm stone-and-bronze garden lantern perched atop the pier
  const glowC = iso(0, 0, 32);
  const halo = ctx.createRadialGradient(glowC.x, glowC.y, 1, glowC.x, glowC.y, 18);
  halo.addColorStop(0, 'rgba(255, 224, 130, 0.65)');
  halo.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(glowC.x, glowC.y, 18, 0, Math.PI * 2);
  ctx.fill();

  isoBox(ctx, -0.1, -0.1, 0.1, 0.1, 27, 35, '#FFF8E1', '#FFE082', '#FFB300');
  // Small pagoda cap
  const peak = iso(0, 0, 41);
  poly(ctx, [iso(-0.15, 0.15, 35), iso(0.15, 0.15, 35), peak], '#455A64');
  poly(ctx, [iso(0.15, 0.15, 35), iso(0.15, -0.15, 35), peak], '#263238');
}

// 8. CASCADE ROCHEUSE (2×2)
function drawWaterfall(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.94, 0.94, 0.22);

  // Small turquoise plunge pool in front half
  const poolC = iso(0.22, 0.35, 1);
  ctx.fillStyle = '#546E7A';
  ctx.beginPath();
  ctx.ellipse(poolC.x, poolC.y, 44, 22, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0288D1';
  ctx.beginPath();
  ctx.ellipse(poolC.x, poolC.y, 38, 18.5, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4FC3F7';
  ctx.beginPath();
  ctx.ellipse(poolC.x - 2, poolC.y + 1, 28, 13, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Layered rocky cliff formation in the back
  isoBox(ctx, -0.9, -0.9, 0.35, 0.1, 0, 26, '#78909C', '#546E7A', '#37474F');
  isoBox(ctx, -0.78, -0.82, 0.12, -0.12, 24, 52, '#90A4AE', '#607D8B', '#455A64');
  isoBox(ctx, -0.15, -0.85, 0.72, -0.25, 0, 34, '#8D9BA3', '#607D8B', '#37474F');

  // Sculpted upper boulder accents
  const drawBoulder = (u: number, v: number, z: number, rx: number, ry: number) => {
    const p = iso(u, v, z);
    ctx.fillStyle = '#546E7A';
    ctx.beginPath();
    ctx.ellipse(p.x + 2, p.y + 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#90A4AE';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx * 0.92, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#B0BEC5';
    ctx.beginPath();
    ctx.ellipse(p.x - rx * 0.25, p.y - ry * 0.25, rx * 0.45, ry * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBoulder(-0.45, -0.45, 52, 18, 12);
  drawBoulder(0.32, -0.52, 34, 15, 10);
  drawBoulder(-0.68, 0.15, 16, 13, 9);

  // Crystal waterfall ribbon cascading into pool
  const wTopL = iso(-0.22, -0.12, 46);
  const wTopR = iso(0.08, -0.12, 46);
  const wBotR = iso(0.24, 0.26, 4);
  const wBotL = iso(-0.08, 0.26, 4);

  const fallGrad = ctx.createLinearGradient(wTopL.x, wTopL.y, wBotL.x, wBotL.y);
  fallGrad.addColorStop(0, '#E1F5FE');
  fallGrad.addColorStop(0.45, '#4FC3F7');
  fallGrad.addColorStop(1, '#B3E5FC');
  poly(ctx, [wTopL, wTopR, wBotR, wBotL], '#4FC3F7');
  ctx.fillStyle = fallGrad;
  ctx.beginPath();
  ctx.moveTo(wTopL.x, wTopL.y);
  ctx.lineTo(wTopR.x, wTopR.y);
  ctx.lineTo(wBotR.x, wBotR.y);
  ctx.lineTo(wBotL.x, wBotL.y);
  ctx.closePath();
  ctx.fill();

  // White splash foam cloud at base of falls
  const splash = iso(0.08, 0.26, 4);
  ctx.fillStyle = 'rgba(225, 245, 254, 0.92)';
  ctx.beginPath();
  ctx.ellipse(splash.x, splash.y, 15, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lush moss tufts on rocks
  mossCluster(ctx, iso(-0.62, -0.55, 54).x, iso(-0.62, -0.55, 54).y, 8);
  mossCluster(ctx, iso(0.35, -0.5, 38).x, iso(0.35, -0.5, 38).y, 7);
  mossCluster(ctx, iso(-0.65, 0.22, 18).x, iso(-0.65, 0.22, 18).y, 6);
}

// 9. BELVÉDÈRE / KIOSQUE DORÉ (2×2)
function drawGazebo(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.94, 0.94, 0.25);

  // Two-step light marble dais
  isoBox(ctx, -0.88, -0.88, 0.88, 0.88, 0, 5, '#ECEFF1', '#CFD8DC', '#B0BEC5');
  isoBox(ctx, -0.72, -0.72, 0.72, 0.72, 5, 10, '#F7F5F0', '#DCD7CC', '#BDB6A8');

  // Center subtle golden inlay compass on floor
  const floorC = iso(0, 0, 10.4);
  ctx.strokeStyle = 'rgba(197, 160, 89, 0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(floorC.x, floorC.y, 18, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 6 slender ivory columns around perimeter
  const cols: [number, number][] = [
    [-0.58, -0.58],
    [0.58, -0.58],
    [-0.66, 0],
    [0.66, 0],
    [-0.58, 0.58],
    [0.58, 0.58],
  ];
  for (const [cu, cv] of cols) {
    isoColumn(ctx, cu, cv, 3.2, 10, 50, '#FAF8F3', '#C4BEB2');
  }

  // Upgraded sculpted golden cupola dome with meridian ribs & oculus lantern!
  drawGoldenDome(ctx, 0, 0, 50, 45, 44, false);

  // Corner miniature blooming rose planters on steps
  for (const [fu, fv] of [[-0.78, 0.78], [0.78, 0.78]]) {
    const fp = iso(fu, fv, 9);
    mossCluster(ctx, fp.x, fp.y, 5.5, '#F48FB1');
  }
}

// 10. SERRE BOTANIQUE EN VERRE (3×2)
function drawGreenhouse(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 1.44, 0.94, 0.24);

  // Stone foundation base
  isoBox(ctx, -1.38, -0.88, 1.38, 0.88, 0, 8, '#CFD8DC', '#90A4AE', '#607D8B');

  // Interior rare lush botanical plants visible through the glass!
  const plants: [number, number, string][] = [
    [-0.85, -0.2, '#43A047'],
    [-0.3, -0.32, '#26A69A'],
    [0.35, -0.25, '#66BB6A'],
    [0.88, -0.15, '#F48FB1'],
    [-0.55, 0.3, '#8BC34A'],
    [0.12, 0.28, '#FDD835'],
    [0.72, 0.32, '#4CAF50'],
  ];
  for (const [pu, pv, col] of plants) {
    const pp = iso(pu, pv, 16);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Translucent glass walls (left-front v = +0.86 & right-front u = +1.36)
  const frameStroke = '#263238';
  poly(
    ctx,
    [iso(-1.36, 0.86, 8), iso(1.36, 0.86, 8), iso(1.36, 0.86, 36), iso(-1.36, 0.86, 36)],
    'rgba(178, 235, 242, 0.38)',
    frameStroke,
    1.5
  );
  poly(
    ctx,
    [iso(1.36, -0.86, 8), iso(1.36, 0.86, 8), iso(1.36, 0.86, 36), iso(1.36, -0.86, 36)],
    'rgba(128, 222, 234, 0.32)',
    frameStroke,
    1.5
  );

  // Vertical dark iron mullions along glass walls
  ctx.strokeStyle = frameStroke;
  ctx.lineWidth = 1.2;
  for (let u = -0.9; u <= 0.95; u += 0.45) {
    const b = iso(u, 0.86, 8);
    const t = iso(u, 0.86, 36);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(t.x, t.y);
    ctx.stroke();
  }
  for (const v of [-0.42, 0, 0.42]) {
    const b = iso(1.36, v, 8);
    const t = iso(1.36, v, 36);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(t.x, t.y);
    ctx.stroke();
  }

  // Pitched glass conservatory roof with metallic ribs
  const ridgeA = iso(-1.36, 0, 56);
  const ridgeB = iso(1.36, 0, 56);
  const eaveBL = iso(-1.36, -0.86, 36);
  const eaveBR = iso(1.36, -0.86, 36);
  const eaveFL = iso(-1.36, 0.86, 36);
  const eaveFR = iso(1.36, 0.86, 36);

  // Back roof slope
  poly(ctx, [ridgeA, ridgeB, eaveBR, eaveBL], 'rgba(224, 247, 250, 0.42)', frameStroke, 1.4);
  // Front roof slope
  poly(ctx, [ridgeA, ridgeB, eaveFR, eaveFL], 'rgba(224, 247, 250, 0.56)', frameStroke, 1.5);
  // Front gable triangle
  poly(ctx, [ridgeB, eaveBR, eaveFR], 'rgba(178, 235, 242, 0.46)', frameStroke, 1.5);

  // Roof glass rafters & sunlight reflection streaks
  for (let u = -0.9; u <= 0.95; u += 0.45) {
    const r = iso(u, 0, 56);
    const f = iso(u, 0.86, 36);
    ctx.strokeStyle = frameStroke;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(r.x, r.y);
    ctx.lineTo(f.x, f.y);
    ctx.stroke();
  }

  // Crisp sunlit specular glare across roof glass
  poly(
    ctx,
    [iso(-0.8, 0.08, 54), iso(-0.4, 0.08, 54), iso(-0.6, 0.78, 38), iso(-1.0, 0.78, 38)],
    'rgba(255, 255, 255, 0.34)'
  );
  poly(
    ctx,
    [iso(0.25, 0.08, 54), iso(0.55, 0.08, 54), iso(0.35, 0.78, 38), iso(0.05, 0.78, 38)],
    'rgba(255, 255, 255, 0.28)'
  );
}

// 11. BIBLIOTHÈQUE / TOUR D'OBSERVATION (2×2)
function drawObservatory(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.92, 0.92, 0.28);

  // Square stone base terrace
  isoBox(ctx, -0.84, -0.84, 0.84, 0.84, 0, 10, '#CFD8DC', '#90A4AE', '#607D8B');

  // Tall octagonal/cylindrical stone & timber library tower (elevated skyline!)
  isoColumn(ctx, 0, 0, 29, 10, 86, '#CFD8DC', '#78909C');

  // Timber structural belt band & wooden observation balcony
  const balcC = iso(0, 0, 84);
  ctx.fillStyle = '#5D4037';
  ctx.beginPath();
  ctx.ellipse(balcC.x, balcC.y + 4, 34, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8D6E63';
  ctx.beginPath();
  ctx.ellipse(balcC.x, balcC.y, 34, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm glowing arched library windows with ambient light halo & carved oak portal!
  const win1 = iso(-0.22, 0.36, 48);
  const win2 = iso(0.25, 0.32, 48);
  for (const w of [win1, win2]) {
    ctx.fillStyle = 'rgba(255, 224, 130, 0.34)';
    ctx.beginPath();
    ctx.arc(w.x, w.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE082';
    ctx.beginPath();
    ctx.roundRect(w.x - 4.8, w.y - 7.5, 9.6, 14, [4.8, 4.8, 1, 1]);
    ctx.fill();
    ctx.strokeStyle = '#4E342E';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  drawArchedPortal(ctx, 0, 0.42, 19, 13, 18, '#5D4037', '#D7B670');

  // Upper wooden lantern room under tall spire
  isoColumn(ctx, 0, 0, 21, 86, 106, '#8D6E63', '#5D4037');

  // Brass telescope projecting cleanly toward the stars!
  const telBase = iso(0.28, -0.1, 98);
  ctx.strokeStyle = '#C5A059';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(telBase.x, telBase.y);
  ctx.lineTo(telBase.x + 24, telBase.y - 18);
  ctx.stroke();
  ctx.strokeStyle = '#FFE082';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(telBase.x + 2, telBase.y - 1);
  ctx.lineTo(telBase.x + 23, telBase.y - 17);
  ctx.stroke();

  // Pointed deep slate-indigo conical spire roof + golden finial (z -> 162px!)
  const roofBase = iso(0, 0, 106);
  const roofTip = iso(0, 0, 162);
  ctx.fillStyle = '#26384B';
  ctx.beginPath();
  ctx.moveTo(roofTip.x, roofTip.y);
  ctx.lineTo(roofBase.x + 27, roofBase.y + 3);
  ctx.ellipse(roofBase.x, roofBase.y + 3, 27, 13, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  // Sunlit left slope of pointed spire
  ctx.fillStyle = '#3B546E';
  ctx.beginPath();
  ctx.moveTo(roofTip.x, roofTip.y);
  ctx.lineTo(roofBase.x, roofBase.y + 16);
  ctx.lineTo(roofBase.x - 27, roofBase.y + 3);
  ctx.closePath();
  ctx.fill();

  drawBannerFlag(ctx, roofTip.x, roofTip.y, '#C5A059', '#FFF5CC', 13);
}

// 12. PAVILLON DE THÉ JAPONAIS (3×3)
function drawTeaPavilion(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 1.42, 1.42, 0.25);

  // Raised dark timber Engawa veranda platform (3×3 footprint)
  isoBox(ctx, -1.32, -1.32, 1.32, 1.32, 0, 6, '#78909C', '#546E7A', '#37474F');
  isoBox(ctx, -1.16, -1.16, 1.16, 1.16, 6, 14, '#B08968', '#8D6E63', '#5D4037', 'rgba(42,26,18,0.28)');

  // Warm wooden entrance step on front-left
  isoBox(ctx, -0.42, 1.16, 0.42, 1.36, 4, 9, '#C69F7B', '#8D6E63', '#5D4037');

  // Main traditional dark wood pavilion walls with glowing warm shoji paper screens
  isoBox(ctx, -0.82, -0.82, 0.82, 0.82, 14, 52, '#4E342E', '#3E2723', '#2B1B17');

  // Illuminated Shoji sliding panels (left-front & right-front)
  poly(
    ctx,
    [iso(-0.68, 0.83, 18), iso(0.68, 0.83, 18), iso(0.68, 0.83, 46), iso(-0.68, 0.83, 46)],
    '#FFF3D1',
    '#4E342E',
    1.6
  );
  poly(
    ctx,
    [iso(0.83, -0.68, 18), iso(0.83, 0.68, 18), iso(0.83, 0.68, 46), iso(0.83, -0.68, 46)],
    '#FFE0A3',
    '#3E2723',
    1.6
  );

  // Shoji lattice grid bars
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1;
  for (const u of [-0.22, 0.22]) {
    const a = iso(u, 0.84, 18);
    const b = iso(u, 0.84, 46);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (const z of [27, 36]) {
    const a = iso(-0.68, 0.84, z);
    const b = iso(0.68, 0.84, z);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Veranda wooden corner posts
  for (const [pu, pv] of [
    [-1.08, 1.08],
    [1.08, 1.08],
    [1.08, -1.08],
  ]) {
    isoBox(ctx, pu - 0.05, pv - 0.05, pu + 0.05, pv + 0.05, 14, 52, '#6D4C41', '#4E342E', '#3E2723');
  }

  // Sweeping upturned dark-slate Japanese tiled roof (two-tier hip-and-gable silhouette!)
  const eaveN = iso(-1.32, -1.32, 50);
  const eaveE = iso(1.32, -1.32, 50);
  const eaveS = iso(1.32, 1.32, 50);
  const eaveW = iso(-1.32, 1.32, 50);

  const midN = iso(-0.78, -0.78, 72);
  const midE = iso(0.78, -0.78, 72);
  const midS = iso(0.78, 0.78, 72);
  const midW = iso(-0.78, 0.78, 72);

  const ridgeL = iso(-0.46, 0, 88);
  const ridgeR = iso(0.46, 0, 88);

  // Lower wide upturned eaves
  poly(ctx, [eaveW, eaveS, midS, midW], '#37474F', '#263238', 1.2);
  poly(ctx, [eaveS, eaveE, midE, midS], '#263238', '#1C262B', 1.2);
  poly(ctx, [eaveN, eaveE, midE, midN], '#455A64', '#263238', 1.1);
  poly(ctx, [eaveN, eaveW, midW, midN], '#546E7A', '#263238', 1.1);

  // Upper traditional hipped roof crest
  poly(ctx, [midW, midS, ridgeR, ridgeL], '#455A64', '#263238', 1.2);
  poly(ctx, [midS, midE, ridgeR], '#263238', '#1C262B', 1.2);
  poly(ctx, [midN, midW, ridgeL], '#607D8B', '#263238', 1.1);
  poly(ctx, [midN, midE, ridgeR, ridgeL], '#546E7A', '#263238', 1.1);

  // Golden ornamental ridge beam accent
  ctx.strokeStyle = '#C5A059';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ridgeL.x, ridgeL.y);
  ctx.lineTo(ridgeR.x, ridgeR.y);
  ctx.stroke();

  // Miniature warm stone Tōrō lantern on terrace corner
  isoBox(ctx, -1.04, 0.62, -0.84, 0.82, 14, 24, '#ECEFF1', '#B0BEC5', '#78909C');
  isoBox(ctx, -1.0, 0.66, -0.88, 0.78, 24, 30, '#FFF8E1', '#FFE082', '#FFB300');
}

// 13. MOULIN À VENT CHAMPÊTRE (2×2) — Static tower body; blades cached & rotated live!
function drawWindmillBase(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.94, 0.94, 0.25);

  // Stone courtyard foundation
  isoBox(ctx, -0.86, -0.86, 0.86, 0.86, 0, 6, '#CFD8DC', '#90A4AE', '#78909C');

  // Tapered whitewashed stone mill tower with smooth 3D gradient & warm timber door!
  const baseC = iso(0, 0, 6);
  const topC = iso(0, 0, 96);
  const rBot = 31;
  const rTop = 19;

  const millGrad = ctx.createLinearGradient(baseC.x - rBot, baseC.y, baseC.x + rBot, baseC.y);
  millGrad.addColorStop(0, '#B8C6CE');
  millGrad.addColorStop(0.28, '#FFFFFF');
  millGrad.addColorStop(0.58, '#F5F2EB');
  millGrad.addColorStop(0.88, '#9BAEB8');
  millGrad.addColorStop(1, '#7D929E');

  ctx.fillStyle = millGrad;
  ctx.beginPath();
  ctx.moveTo(baseC.x - rBot, baseC.y);
  ctx.lineTo(topC.x - rTop, topC.y);
  ctx.lineTo(topC.x + rTop, topC.y);
  ctx.lineTo(baseC.x + rBot, baseC.y);
  ctx.ellipse(baseC.x, baseC.y, rBot, rBot * 0.36, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  // Carved timber door & backlit mill window
  drawArchedPortal(ctx, -0.16, 0.42, 17, 13, 18, '#5D4037', '#D7B670');
  const win = iso(0.18, 0.34, 52);
  ctx.fillStyle = 'rgba(255, 224, 130, 0.34)';
  ctx.beginPath();
  ctx.arc(win.x, win.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFE082';
  ctx.fillRect(win.x - 4.5, win.y - 5.5, 9, 10);
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(win.x - 4.5, win.y - 5.5, 9, 10);

  // Conical warm wooden shingle roof cap
  const tip = iso(0, 0, 130);
  ctx.fillStyle = '#5D4037';
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(topC.x + 23, topC.y + 2);
  ctx.ellipse(topC.x, topC.y + 2, 23, 10, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8D6E63';
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(topC.x, topC.y + 12);
  ctx.lineTo(topC.x - 23, topC.y + 2);
  ctx.closePath();
  ctx.fill();

  // Hub socket protruding slightly forward-right for rotating blades
  const hub = iso(0.24, 0.24, 92);
  ctx.fillStyle = '#4E342E';
  ctx.beginPath();
  ctx.arc(hub.x, hub.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws the 4 wooden canvas windmill sails centered at (0, 0) for fast sprite rotation.
 */
export function drawWindmillBlades(ctx: CanvasRenderingContext2D): void {
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);

    // Main timber spar
    ctx.strokeStyle = '#5D4037';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -48);
    ctx.stroke();

    // Warm cream linen sail lattice
    ctx.fillStyle = 'rgba(248, 241, 224, 0.92)';
    ctx.strokeStyle = '#8D6E63';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(1.5, -46, 12, 34);
    ctx.fill();
    ctx.stroke();

    // Cross wooden battens
    ctx.beginPath();
    for (let y = -40; y <= -16; y += 6.5) {
      ctx.moveTo(1.5, y);
      ctx.lineTo(13.5, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Center wooden & brass axle cap
  ctx.fillStyle = '#4E342E';
  ctx.beginPath();
  ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#D7B670';
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

// Exact offset of the windmill hub in local sprite space relative to footprint center (0, 0)
export const WINDMILL_HUB_OFFSET = iso(0.24, 0.24, 92);

// 14. PETIT PONT DE BOIS (2×1)
function drawWoodBridge(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.95, 0.44, 0.2);

  // Gently arched oak timber deck across u ∈ [-0.96..0.96]
  const planks = 10;
  for (let i = 0; i < planks; i++) {
    const t0 = i / planks;
    const t1 = (i + 1) / planks;
    const u0 = -0.96 + t0 * 1.92;
    const u1 = -0.96 + t1 * 1.92;
    const zMid = 2 + Math.sin(((t0 + t1) * 0.5) * Math.PI) * 10;
    const topCol = i % 2 === 0 ? '#B68A62' : '#A67B53';
    isoBox(ctx, u0 + 0.015, -0.38, u1 - 0.015, 0.38, zMid - 2.5, zMid + 1.5, topCol, '#7D5A3C', '#5D4037');
  }

  // Wooden bridge posts & curved railings on back (v = -0.38) and front (v = +0.38)
  for (const vSide of [-0.38, 0.38]) {
    const posts = [-0.88, -0.3, 0.3, 0.88];
    for (const pu of posts) {
      const t = (pu + 0.96) / 1.92;
      const zBase = 2 + Math.sin(t * Math.PI) * 10;
      isoBox(ctx, pu - 0.04, vSide - 0.04, pu + 0.04, vSide + 0.04, zBase, zBase + 14, '#A67B53', '#6D4C41', '#4E342E');
    }

    // Top arched handrail
    ctx.strokeStyle = vSide > 0 ? '#C49A71' : '#8D6E63';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const u = -0.88 + t * 1.76;
      const z = 15 + Math.sin(t * Math.PI) * 10;
      const p = iso(u, vSide, z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
}

// 15. DALLE DE CHEMIN EN PIERRE (1×1 — flat ground layer)
function drawStonePath(ctx: CanvasRenderingContext2D): void {
  // Subtle recessed earth bed
  poly(
    ctx,
    [iso(-0.46, -0.46, 0), iso(0.46, -0.46, 0), iso(0.46, 0.46, 0), iso(-0.46, 0.46, 0)],
    'rgba(93, 64, 55, 0.28)'
  );

  // Irregular handcrafted light limestone pavers aligned to the 2:1 isometric plane
  const stones: [number, number, number, number, string][] = [
    [-0.4, -0.38, 0.02, -0.02, '#D8DFE3'],
    [0.08, -0.4, 0.42, 0.04, '#CFD8DC'],
    [-0.42, 0.05, -0.04, 0.42, '#C7D1D6'],
    [0.03, 0.1, 0.41, 0.42, '#E0E6EA'],
  ];
  for (const [u0, v0, u1, v1, topCol] of stones) {
    isoBox(ctx, u0, v0, u1, v1, 0, 2.2, topCol, '#90A4AE', '#78909C', 'rgba(69,90,100,0.28)');
  }
}

// 16. ALLÉE EN BOIS / CAILLEBOTIS (1×1 — flat ground layer)
function drawWoodPath(ctx: CanvasRenderingContext2D): void {
  // Ground shadow strips
  poly(
    ctx,
    [iso(-0.46, -0.44, 0), iso(0.46, -0.44, 0), iso(0.46, 0.44, 0), iso(-0.46, 0.44, 0)],
    'rgba(46, 30, 20, 0.25)'
  );

  // 5 warm parallel timber decking planks
  const count = 5;
  for (let i = 0; i < count; i++) {
    const u0 = -0.44 + (i * 0.88) / count + 0.02;
    const u1 = -0.44 + ((i + 1) * 0.88) / count - 0.02;
    const topCol = i % 2 === 0 ? '#C19366' : '#B28457';
    isoBox(ctx, u0, -0.42, u1, 0.42, 0, 2.4, topCol, '#8A623F', '#6B492D', 'rgba(58,36,22,0.28)');
  }
}

// 17. BANC EN FER FORGÉ & BOIS (1×1 — orientable)
function drawBench(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.42, 0.24, 0.24);

  // Wrought-iron legs & ornate armrests on both ends
  for (const uEnd of [-0.32, 0.32]) {
    isoBox(ctx, uEnd - 0.03, -0.14, uEnd + 0.03, 0.14, 0, 8, '#37474F', '#263238', '#1A2429');
    // Curved armrest arch
    const armF = iso(uEnd, 0.14, 13);
    const armB = iso(uEnd, -0.14, 15);
    ctx.strokeStyle = '#263238';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(iso(uEnd, 0.14, 8).x, iso(uEnd, 0.14, 8).y);
    ctx.lineTo(armF.x, armF.y);
    ctx.lineTo(armB.x, armB.y);
    ctx.stroke();
  }

  // Warm varnished wooden seat slats
  isoBox(ctx, -0.36, -0.02, 0.36, 0.14, 7.5, 10, '#C5905B', '#9E6E40', '#79512C');
  isoBox(ctx, -0.36, -0.14, 0.36, -0.03, 7.5, 10, '#B8824F', '#926438', '#704926');

  // Tilted wooden backrest slats
  isoBox(ctx, -0.36, -0.18, 0.36, -0.13, 12.5, 16.5, '#C5905B', '#A67546', '#79512C');
  isoBox(ctx, -0.36, -0.2, 0.36, -0.15, 17.5, 21.5, '#D19D68', '#B28050', '#825731');
}

// 18. LANTERNE SUR PIED (1×1)
function drawLampPost(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.26, 0.26, 0.24);

  // Cast-iron decorative base pedestal
  isoColumn(ctx, 0, 0, 7.5, 0, 5, '#455A64', '#263238');
  isoColumn(ctx, 0, 0, 4.5, 5, 12, '#37474F', '#1C262B');

  // Slender vintage iron lamppost shaft
  const b = iso(0, 0, 12);
  const t = iso(0, 0, 50);
  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(b.x, b.y);
  ctx.lineTo(t.x, t.y);
  ctx.stroke();

  // Warm golden ambient glow halo (pre-baked into sprite — zero runtime gradient cost!)
  const bulb = iso(0, 0, 55);
  const glow = ctx.createRadialGradient(bulb.x, bulb.y, 2, bulb.x, bulb.y, 34);
  glow.addColorStop(0, 'rgba(255, 232, 150, 0.78)');
  glow.addColorStop(0.45, 'rgba(197, 160, 89, 0.28)');
  glow.addColorStop(1, 'rgba(197, 160, 89, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(bulb.x, bulb.y, 34, 0, Math.PI * 2);
  ctx.fill();

  // Subtle warm light pool on grass below
  const pool = ctx.createRadialGradient(b.x, b.y + 8, 2, b.x, b.y + 8, 24);
  pool.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
  pool.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(b.x, b.y + 8, 24, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vintage glass lantern cage & iron crown
  isoBox(ctx, -0.09, -0.09, 0.09, 0.09, 50, 60, '#FFFDE7', '#FFE082', '#FFC107', '#263238');
  const capApex = iso(0, 0, 67);
  poly(ctx, [iso(-0.14, 0.14, 60), iso(0.14, 0.14, 60), capApex], '#37474F');
  poly(ctx, [iso(0.14, 0.14, 60), iso(0.14, -0.14, 60), capApex], '#1C262B');
}

// 19. JARDINIÈRE FLEURIE EN PIERRE (1×1)
function drawPlanter(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.44, 0.44, 0.22);

  // Carved light stone planter box
  isoBox(ctx, -0.38, -0.38, 0.38, 0.38, 0, 13, '#ECEFF1', '#B0BEC5', '#90A4AE', 'rgba(55,71,79,0.25)');
  isoBox(ctx, -0.42, -0.42, 0.42, 0.42, 12, 16, '#F5F7F8', '#CFD8DC', '#90A4AE');
  // Rich dark soil bed
  poly(
    ctx,
    [iso(-0.32, -0.32, 16.2), iso(0.32, -0.32, 16.2), iso(0.32, 0.32, 16.2), iso(-0.32, 0.32, 16.2)],
    '#4E342E'
  );

  // Lush leafy cushion
  const center = iso(0, 0, 20);
  mossCluster(ctx, center.x - 7, center.y + 1, 7.5);
  mossCluster(ctx, center.x + 7, center.y + 1, 7.5);
  mossCluster(ctx, center.x, center.y - 3, 9);

  // Colorful blooming flowers (rose, lavender, gold, ivory)
  const blooms: [number, number, string][] = [
    [-8, -1, '#F48FB1'],
    [-2, -6, '#FFE082'],
    [6, -3, '#B39DDB'],
    [1, 2, '#FF7043'],
    [-5, 3, '#FFF9C4'],
    [8, 2, '#F48FB1'],
    [0, -1, '#FFFFFF'],
  ];
  for (const [dx, dy, col] of blooms) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(center.x + dx, center.y + dy, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 20. STATUE / SCULPTURE MONUMENTALE — Sphère Armillaire Dorée (2×2)
function drawStatue(ctx: CanvasRenderingContext2D): void {
  isoShadow(ctx, 0.92, 0.92, 0.26);

  // Stepped classical monument base
  isoBox(ctx, -0.84, -0.84, 0.84, 0.84, 0, 6, '#CFD8DC', '#90A4AE', '#78909C');
  isoBox(ctx, -0.62, -0.62, 0.62, 0.62, 6, 14, '#ECEFF1', '#B0BEC5', '#90A4AE');

  // Sculpted stone pedestal with golden plaque accent
  isoBox(ctx, -0.38, -0.38, 0.38, 0.38, 14, 42, '#F5F7F8', '#CFD8DC', '#90A4AE', 'rgba(55,71,79,0.22)');
  isoBox(ctx, -0.44, -0.44, 0.44, 0.44, 40, 46, '#FFFFFF', '#DCE3E8', '#90A4AE');

  // Small brass inscription plaque on front face
  poly(
    ctx,
    [iso(-0.22, 0.39, 22), iso(0.22, 0.39, 22), iso(0.22, 0.39, 34), iso(-0.22, 0.39, 34)],
    '#C5A059',
    '#8A6A2E',
    0.9
  );

  // Golden armillary sphere crown (signature My Reality sculpture!)
  const sc = iso(0, 0, 72);

  // Soft radiant golden aura behind sphere
  const aura = ctx.createRadialGradient(sc.x, sc.y, 4, sc.x, sc.y, 34);
  aura.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
  aura.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, 34, 0, Math.PI * 2);
  ctx.fill();

  // Cradle support stem
  ctx.strokeStyle = '#B89143';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(iso(0, 0, 46).x, iso(0, 0, 46).y);
  ctx.lineTo(sc.x, sc.y + 18);
  ctx.stroke();

  // Interlocking golden celestial rings
  const ringColors = ['#A67F35', '#D7B670', '#FFE082'];
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = ringColors[0];
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, 20, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ringColors[1];
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(sc.x, sc.y, 20, 9, -0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ringColors[2];
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(sc.x, sc.y, 20, 9, 0.55, 0, Math.PI * 2);
  ctx.stroke();

  // Celestial axis arrow piercing the armillary sphere
  ctx.strokeStyle = '#FFF3C4';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sc.x - 19, sc.y + 18);
  ctx.lineTo(sc.x + 21, sc.y - 20);
  ctx.stroke();

  // Glowing golden central orb
  const orbGrad = ctx.createRadialGradient(sc.x - 2, sc.y - 2, 1, sc.x, sc.y, 7);
  orbGrad.addColorStop(0, '#FFFDE7');
  orbGrad.addColorStop(0.55, '#FFD54F');
  orbGrad.addColorStop(1, '#9E7B39');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, 6.5, 0, Math.PI * 2);
  ctx.fill();
}

/* ============================================================================
 * MASTER STRUCTURE DISPATCHER (USED ONCE PER SPRITE TO BAKE OFFSCREEN CACHE!)
 * ============================================================================ */

export function drawStructureVector(
  ctx: CanvasRenderingContext2D,
  structureId: StructureId,
  rotation: 0 | 1 = 0
): void {
  ctx.save();
  if (rotation === 1) {
    // Horizontal reflection across wx=0 cleanly swaps isometric u <-> v axes!
    ctx.scale(-1, 1);
  }

  if (isSpecialWonder(structureId)) {
    drawSpecialWonderVector(ctx, structureId);
    ctx.restore();
    return;
  }

  if (isMegaStructure(structureId)) {
    drawMegaStructureVector(ctx, structureId);
    ctx.restore();
    return;
  }

  if (drawExtraStructureVector(ctx, structureId)) {
    ctx.restore();
    return;
  }

  if (drawExtra100Part1(ctx, structureId) || drawExtra100Part2(ctx, structureId)) {
    ctx.restore();
    return;
  }

  if (drawExtra800Structure(ctx, structureId)) {
    ctx.restore();
    return;
  }

  switch (structureId) {
    case 'fountain':
      drawFountain(ctx);
      break;
    case 'well':
      drawWell(ctx);
      break;
    case 'stone_arch':
      drawStoneArch(ctx);
      break;
    case 'obelisk':
      drawObelisk(ctx);
      break;
    case 'zen_pond':
      drawZenPond(ctx);
      break;
    case 'ruins':
      drawRuins(ctx);
      break;
    case 'stone_wall':
      drawStoneWall(ctx);
      break;
    case 'waterfall':
      drawWaterfall(ctx);
      break;
    case 'gazebo':
      drawGazebo(ctx);
      break;
    case 'greenhouse':
      drawGreenhouse(ctx);
      break;
    case 'observatory':
      drawObservatory(ctx);
      break;
    case 'tea_pavilion':
      drawTeaPavilion(ctx);
      break;
    case 'windmill':
      drawWindmillBase(ctx);
      break;
    case 'wood_bridge':
      drawWoodBridge(ctx);
      break;
    case 'stone_path':
      drawStonePath(ctx);
      break;
    case 'wood_path':
      drawWoodPath(ctx);
      break;
    case 'bench':
      drawBench(ctx);
      break;
    case 'lamp_post':
      drawLampPost(ctx);
      break;
    case 'planter':
      drawPlanter(ctx);
      break;
    case 'statue':
      drawStatue(ctx);
      break;
  }

  ctx.restore();
}
