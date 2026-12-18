import { TREE_SPECIES } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import type { GrowthLevel, SpeciesId, StructureId } from '../types/forest';
import { HALF_H, HALF_W, getEffectiveFootprint } from './isoMath';
import { iso, isoBox, poly } from './megaStructuresRenderer';
import { drawStructureVector, drawWindmillBlades, WINDMILL_HUB_OFFSET } from './structureRenderer';
import { drawTree } from './treeRenderer';

export interface CachedSprite {
  canvas: HTMLCanvasElement;
  logicalW: number;
  logicalH: number;
  anchorX: number;
  anchorY: number;
}

const treeSpriteMap = new Map<string, CachedSprite>();
const structureSpriteMap = new Map<string, CachedSprite>();
const structurePreviewUrlMap = new Map<string, string>();
let windmillBladesSprite: CachedSprite | null = null;

/**
 * Returns a cached high-DPI offscreen sprite for any (speciesId, level, isWithered) tree.
 */
export function getTreeSprite(
  speciesId: SpeciesId,
  level: GrowthLevel,
  isWithered = false
): CachedSprite {
  const key = `${speciesId}:${level}:${isWithered ? 'w' : 'n'}`;
  const existing = treeSpriteMap.get(key);
  if (existing) return existing;

  const dpr = 2;
  let logicalW = 136;
  let logicalH = 166;
  let anchorY = 142;

  if (level === 0) {
    logicalW = 56;
    logicalH = 44;
    anchorY = 30;
  } else if (level === 1) {
    logicalW = 64;
    logicalH = 56;
    anchorY = 38;
  } else if (speciesId.startsWith('flower_')) {
    logicalW = 76;
    logicalH = 74;
    anchorY = 56;
  } else if (speciesId.startsWith('carniv_')) {
    logicalW = 148;
    logicalH = 176;
    anchorY = 146;
  } else if (level === 2) {
    logicalW = 84;
    logicalH = 92;
    anchorY = 74;
  } else if (speciesId === 'sequoia' && level >= 4) {
    logicalW = 140;
    logicalH = 224;
    anchorY = 198;
  } else if (speciesId === 'pine' && level === 5) {
    logicalW = 128;
    logicalH = 186;
    anchorY = 162;
  } else if (speciesId === 'crystal' && level >= 4) {
    logicalW = 158;
    logicalH = 184;
    anchorY = 154;
  } else if (speciesId === 'palm' && level >= 4) {
    logicalW = 152;
    logicalH = 168;
    anchorY = 142;
  }

  const anchorX = logicalW / 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(logicalW * dpr);
  canvas.height = Math.ceil(logicalH * dpr);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(dpr, dpr);
    drawTree(ctx, speciesId, level, anchorX, anchorY, {
      scale: 1.12,
      time: 1.1,
      seed: 7,
      isWithered,
      animate: false,
    });
  }

  const sprite: CachedSprite = { canvas, logicalW, logicalH, anchorX, anchorY };
  treeSpriteMap.set(key, sprite);
  return sprite;
}

/**
 * Estimates vertical height clearance needed above footprint center for each structure.
 */
function getStructureTopClearance(structureId: StructureId): number {
  const def = STRUCTURES_MAP[structureId];
  if (def?.isGroundLayer) {
    return 18;
  }
  if (structureId.startsWith('special_') || structureId.startsWith('x8_specials_')) {
    return 460;
  }
  if (structureId.startsWith('x8_wonders_')) {
    return 295;
  }
  if (structureId.startsWith('x8_water_lakes_')) {
    return 108;
  }
  if (structureId.startsWith('x8_gardens_farm_')) {
    return 102;
  }
  if (structureId.startsWith('x8_village_crafts_')) {
    return 134;
  }
  if (structureId.startsWith('x8_furniture_parks_')) {
    return 126;
  }
  if (structureId.startsWith('x8_paths_walls_')) {
    return 100;
  }
  if (structureId.startsWith('x8_monuments_art_')) {
    return 136;
  }
  switch (structureId) {
    case 'my_reality_citadel':
      return 430;
    case 'cathedral':
      return 360;
    case 'imperial_palace':
      return 335;
    case 'royal_castle':
      return 295;
    case 'lighthouse':
      return 285;
    case 'pagoda':
      return 280;
    case 'grand_library':
    case 'hanging_gardens':
    case 'clock_tower':
    case 'wizard_tower':
    case 'crystal_spire':
    case 'grand_university':
    case 'royal_opera':
      return 260;
    case 'botanical_dome':
    case 'sun_temple':
    case 'monastery':
      return 225;
    case 'observatory':
    case 'planetarium':
      return 190;
    case 'manor':
      return 172;
    case 'windmill':
      return 155;
    case 'obelisk':
    case 'tea_pavilion':
    case 'statue':
    case 'gazebo':
    case 'bandstand':
    case 'alpine_chalet':
    case 'watermill':
    case 'grand_market':
      return 132;
    case 'park_balloon':
      return 152;
    case 'park_carousel':
    case 'farm_barn':
    case 'farm_silo':
      return 138;
    case 'art_triumph_arch':
    case 'shop_tavern':
      return 132;
    case 'art_celestial_globe':
    case 'art_golden_stag':
    case 'art_temple_bell':
    case 'water_tile_water_gazebo':
    case 'home_wood_cabin':
    case 'home_timber_house':
    case 'home_stone_house':
      return 116;
    case 'amphitheater':
    case 'lamp_post':
    case 'greenhouse':
    case 'orangery':
    case 'vineyard_estate':
    case 'roman_baths':
    case 'grand_viaduct':
    case 'harbor_pier':
    case 'torii_gate':
    case 'park_stage':
    case 'gate_iron_arch':
    case 'home_dovecote':
    case 'water_tile_island_palm':
    case 'farm_pergola_wisteria':
    case 'farm_flower_arch':
      return 108;
    case 'stone_path':
    case 'wood_path':
    case 'water_tile_clear':
    case 'water_tile_deep':
    case 'water_tile_sand_beach':
    case 'path_marble':
    case 'path_brick':
    case 'path_cobble':
    case 'path_sand':
    case 'path_mosaic':
    case 'path_gravel_zen':
      return 18;
    default:
      if (structureId.startsWith('water_tile_')) return 56;
      if (structureId.startsWith('veg_')) return 44;
      if (structureId.startsWith('fence_')) return 48;
      if (structureId.startsWith('shop_') || structureId.startsWith('home_')) return 96;
      return 86;
  }
}

/**
 * Draws an architectural construction site plot (Level 0: staked ground, foundations & lumber).
 */
function drawConstructionPlotLevel0(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  const uHalf = w / 2 - 0.1;
  const vHalf = h / 2 - 0.1;

  // Excavated warm earth construction pad
  poly(
    ctx,
    [iso(-uHalf, -vHalf, 0), iso(uHalf, -vHalf, 0), iso(uHalf, vHalf, 0), iso(-uHalf, vHalf, 0)],
    'rgba(121, 90, 62, 0.72)',
    'rgba(230, 201, 139, 0.8)',
    1.6
  );

  // Subtle architectural blueprint diagonal guidelines inside plot
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 224, 130, 0.42)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.2;
  const cN = iso(-uHalf + 0.15, -vHalf + 0.15, 0.5);
  const cS = iso(uHalf - 0.15, vHalf - 0.15, 0.5);
  const cE = iso(uHalf - 0.15, -vHalf + 0.15, 0.5);
  const cW = iso(-uHalf + 0.15, vHalf - 0.15, 0.5);
  ctx.beginPath();
  ctx.moveTo(cN.x, cN.y);
  ctx.lineTo(cS.x, cS.y);
  ctx.moveTo(cE.x, cE.y);
  ctx.lineTo(cW.x, cW.y);
  ctx.stroke();
  ctx.restore();

  // Poured stone foundation corner pads + golden survey stakes
  const stakeH = Math.min(28, 14 + Math.max(w, h) * 1.4);
  const corners: [number, number][] = [
    [-uHalf + 0.12, -vHalf + 0.12],
    [uHalf - 0.12, -vHalf + 0.12],
    [uHalf - 0.12, vHalf - 0.12],
    [-uHalf + 0.12, vHalf - 0.12],
  ];
  for (const [cu, cv] of corners) {
    const pad = Math.min(0.45, Math.min(w, h) * 0.22);
    isoBox(
      ctx,
      cu - pad * 0.5,
      cv - pad * 0.5,
      cu + pad * 0.5,
      cv + pad * 0.5,
      0,
      5,
      '#CFD8DC',
      '#90A4AE',
      '#607D8B'
    );
    const pBot = iso(cu, cv, 5);
    const pTop = iso(cu, cv, 5 + stakeH);
    ctx.strokeStyle = '#D7B670';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(pBot.x, pBot.y);
    ctx.lineTo(pTop.x, pTop.y);
    ctx.stroke();
  }

  // Stacked timber beams & stone blocks waiting at site center
  const stackScale = Math.min(1.8, 0.45 + Math.min(w, h) * 0.18);
  isoBox(
    ctx,
    -0.38 * stackScale,
    -0.18 * stackScale,
    0.38 * stackScale,
    0.18 * stackScale,
    0,
    7,
    '#C49A71',
    '#8D6E63',
    '#5D4037'
  );
  isoBox(
    ctx,
    -0.25 * stackScale,
    0.22 * stackScale,
    0.28 * stackScale,
    0.45 * stackScale,
    0,
    8,
    '#ECEFF1',
    '#B0BEC5',
    '#78909C'
  );
}

/**
 * Draws lightweight wooden construction scaffolding around a partially built structure.
 */
function drawScaffoldingOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scaffoldHeight: number
): void {
  const uHalf = Math.max(0.42, w / 2 - 0.08);
  const vHalf = Math.max(0.42, h / 2 - 0.08);

  const poles: [number, number][] = [
    [-uHalf, vHalf],
    [0, vHalf],
    [uHalf, vHalf],
    [uHalf, 0],
    [uHalf, -vHalf],
  ];

  // Vertical wooden scaffold poles along both visible front edges
  ctx.strokeStyle = '#8D6E63';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (const [pu, pv] of poles) {
    const b = iso(pu, pv, 0);
    const t = iso(pu, pv, scaffoldHeight + 12);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(t.x, t.y);
    ctx.stroke();
  }

  // Horizontal wooden planking walkways & cross-braces
  const levels = Math.max(1, Math.min(4, Math.floor(scaffoldHeight / 28)));
  for (let lv = 1; lv <= levels; lv++) {
    const z = (scaffoldHeight * lv) / levels;
    const fL = iso(-uHalf, vHalf, z);
    const fC = iso(uHalf, vHalf, z);
    const fR = iso(uHalf, -vHalf, z);

    ctx.strokeStyle = '#D7B670';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(fL.x, fL.y);
    ctx.lineTo(fC.x, fC.y);
    ctx.lineTo(fR.x, fR.y);
    ctx.stroke();
  }

  // Small fluttering gold banner at top of front corner scaffold pole
  const bannerTop = iso(uHalf, vHalf, scaffoldHeight + 12);
  ctx.fillStyle = '#FFE082';
  ctx.beginPath();
  ctx.moveTo(bannerTop.x, bannerTop.y);
  ctx.lineTo(bannerTop.x + 12, bannerTop.y + 3);
  ctx.lineTo(bannerTop.x, bannerTop.y + 7);
  ctx.closePath();
  ctx.fill();
}

/**
 * Returns a cached high-DPI offscreen sprite for any of the 32 structures at any construction level
 * (0 = Chantier/Fondations, 1..maxLevel-1 = progressive construction with scaffolding, maxLevel = Finished!).
 */
export function getStructureSprite(
  structureId: StructureId,
  rotation: 0 | 1 = 0,
  level?: number
): CachedSprite {
  const def = STRUCTURES_MAP[structureId];
  const effectiveRot: 0 | 1 = def.rotatable ? rotation : 0;
  const maxLvl = def.maxLevel;
  const targetLvl =
    level === undefined ? maxLvl : Math.max(0, Math.min(maxLvl, Math.round(level)));

  const key = `${structureId}:${effectiveRot}:L${targetLvl}`;
  const existing = structureSpriteMap.get(key);
  if (existing) return existing;

  const { w, h } = getEffectiveFootprint(def.width, def.height, effectiveRot);
  const spanTiles = w + h;
  const footprintW = spanTiles * HALF_W;
  const footprintH = spanTiles * HALF_H;
  const extraTop = getStructureTopClearance(structureId);

  const logicalW = Math.ceil(footprintW + 96);
  const logicalH = Math.ceil(footprintH + extraTop + 36);
  const anchorX = logicalW / 2;
  const anchorY = extraTop + footprintH * 0.5;

  // Sharp DPR showcasing fine windows, masonry & gold filigree while staying gentle on GPU VRAM
  const maxDim = Math.max(w, h);
  const dpr = maxDim >= 16 ? 1.25 : maxDim >= 10 ? 1.5 : maxDim >= 6 ? 1.75 : 2;

  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(logicalW * dpr);
  canvas.height = Math.ceil(logicalH * dpr);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(dpr, dpr);

    if (maxLvl === 0 || targetLvl >= maxLvl) {
      // Completed 100% finished building!
      ctx.save();
      ctx.translate(anchorX, anchorY);
      drawStructureVector(ctx, structureId, effectiveRot);
      ctx.restore();
    } else if (targetLvl === 0) {
      // Level 0: Staked architectural construction plot & foundations
      ctx.save();
      ctx.translate(anchorX, anchorY);
      drawConstructionPlotLevel0(ctx, w, h);
      ctx.restore();
    } else {
      // Intermediate construction stage (1 .. maxLevel - 1):
      // Base plot + vertically clipped emerging finished structure + wooden scaffolding!
      const finishedSprite = getStructureSprite(structureId, effectiveRot, maxLvl);
      const progress = targetLvl / maxLvl; // e.g. 0.25, 0.5, 0.75
      const revealRatio = 0.26 + progress * 0.56;
      const estimatedStructureH = Math.max(36, extraTop * 0.85);
      const revealedH = estimatedStructureH * revealRatio;
      const clipTopY = anchorY + footprintH * 0.5 - (footprintH * 0.5 + revealedH);

      ctx.save();
      ctx.translate(anchorX, anchorY);
      drawConstructionPlotLevel0(ctx, w, h);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, Math.max(0, clipTopY), logicalW, logicalH - Math.max(0, clipTopY));
      ctx.clip();
      ctx.drawImage(
        finishedSprite.canvas,
        0,
        0,
        finishedSprite.logicalW,
        finishedSprite.logicalH
      );
      ctx.restore();

      ctx.save();
      ctx.translate(anchorX, anchorY);
      drawScaffoldingOverlay(ctx, w, h, Math.max(18, revealedH * 0.82));
      ctx.restore();
    }
  }

  const sprite: CachedSprite = { canvas, logicalW, logicalH, anchorX, anchorY };
  structureSpriteMap.set(key, sprite);
  return sprite;
}

/**
 * Cached sprite of the wooden windmill sails, centered at axle (0, 0) for GPU rotation.
 */
export function getWindmillBladesSprite(): CachedSprite {
  if (windmillBladesSprite) return windmillBladesSprite;
  const dpr = 2;
  const size = 112;
  const canvas = document.createElement('canvas');
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(dpr, dpr);
    ctx.translate(size / 2, size / 2);
    drawWindmillBlades(ctx);
  }
  windmillBladesSprite = {
    canvas,
    logicalW: size,
    logicalH: size,
    anchorX: size / 2,
    anchorY: size / 2,
  };
  return windmillBladesSprite;
}

export { WINDMILL_HUB_OFFSET };

/**
 * Generates and caches a crisp tightly framed UI preview PNG data URL for any structure & level.
 * Pure GPU drawImage framing (zero synchronous getImageData GPU-readback stalls on low-end PCs!).
 */
export function getStructurePreviewDataUrl(
  structureId: StructureId,
  level?: number
): string {
  const def = STRUCTURES_MAP[structureId];
  const targetLvl = level === undefined ? def.maxLevel : Math.max(0, Math.min(def.maxLevel, level));
  const key = `${structureId}:L${targetLvl}`;
  const cached = structurePreviewUrlMap.get(key);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const outW = 140;
  const outH = 118;
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const spanTiles = def.width + def.height;
  const footprintW = spanTiles * HALF_W;
  const footprintH = spanTiles * HALF_H;
  const extraTop = getStructureTopClearance(structureId);
  const topSpan = def.isGroundLayer
    ? footprintH * 0.62 + 12
    : Math.max(26, extraTop * 0.9 + footprintH * 0.16);

  const spriteCacheKey = `${structureId}:0:L${targetLvl}`;
  const existingSprite = structureSpriteMap.get(spriteCacheKey);

  // Fast zero-bloat direct vector preview for completed structures not yet placed on the map
  // (avoids allocating giant 20×20 offscreen canvases while browsing 1,012 items in the Coffre!)
  if (!existingSprite && (def.maxLevel === 0 || targetLvl >= def.maxLevel)) {
    const vecMinX = -(footprintW * 0.54 + 22);
    const vecMaxX = footprintW * 0.54 + 22;
    const vecMinY = -topSpan;
    const vecMaxY = footprintH * 0.56 + 12;
    const cropW = Math.max(16, vecMaxX - vecMinX);
    const cropH = Math.max(16, vecMaxY - vecMinY);
    const pad = 8;
    const scale = Math.min((outW - pad * 2) / cropW, (outH - pad * 2) / cropH);
    const dx = (outW - cropW * scale) / 2;
    const dy = (outH - cropH * scale) / 2 + 2;

    ctx.save();
    ctx.translate(dx - vecMinX * scale, dy - vecMinY * scale);
    ctx.scale(scale, scale);
    drawStructureVector(ctx, structureId, 0);
    ctx.restore();

    if (structureId === 'windmill') {
      const blades = getWindmillBladesSprite();
      const targetHubX = dx + (WINDMILL_HUB_OFFSET.x - vecMinX) * scale;
      const targetHubY = dy + (WINDMILL_HUB_OFFSET.y - vecMinY) * scale;
      ctx.save();
      ctx.translate(targetHubX, targetHubY);
      ctx.rotate(0.35);
      ctx.drawImage(
        blades.canvas,
        -blades.anchorX * scale,
        -blades.anchorY * scale,
        blades.logicalW * scale,
        blades.logicalH * scale
      );
      ctx.restore();
    }

    const url = canvas.toDataURL('image/png');
    structurePreviewUrlMap.set(key, url);
    return url;
  }

  const sprite = existingSprite ?? getStructureSprite(structureId, 0, targetLvl);
  const srcW = sprite.canvas.width;
  const srcH = sprite.canvas.height;
  const dprRatio = srcW / sprite.logicalW;

  // Analytical bounding box directly from isometric geometry (0ms, zero GPU readback!)
  const minX = Math.max(0, Math.floor((sprite.anchorX - footprintW * 0.54 - 22) * dprRatio));
  const maxX = Math.min(srcW, Math.ceil((sprite.anchorX + footprintW * 0.54 + 22) * dprRatio));
  const minY = Math.max(0, Math.floor((sprite.anchorY - topSpan) * dprRatio));
  const maxY = Math.min(srcH, Math.ceil((sprite.anchorY + footprintH * 0.56 + 12) * dprRatio));

  const cropW = Math.max(16, maxX - minX);
  const cropH = Math.max(16, maxY - minY);
  const pad = 8;
  const scale = Math.min((outW - pad * 2) / cropW, (outH - pad * 2) / cropH);
  const drawW = cropW * scale;
  const drawH = cropH * scale;
  const dx = (outW - drawW) / 2;
  const dy = (outH - drawH) / 2 + 2;

  ctx.drawImage(sprite.canvas, minX, minY, cropW, cropH, dx, dy, drawW, drawH);

  // Add windmill blades onto finished windmill thumbnail
  if (structureId === 'windmill' && targetLvl >= def.maxLevel) {
    const blades = getWindmillBladesSprite();
    const hubPxX = (sprite.anchorX + WINDMILL_HUB_OFFSET.x) * dprRatio;
    const hubPxY = (sprite.anchorY + WINDMILL_HUB_OFFSET.y) * dprRatio;
    const targetHubX = dx + (hubPxX - minX) * scale;
    const targetHubY = dy + (hubPxY - minY) * scale;
    const bScale = scale * dprRatio;
    ctx.save();
    ctx.translate(targetHubX, targetHubY);
    ctx.rotate(0.35);
    ctx.drawImage(
      blades.canvas,
      -blades.anchorX * bScale,
      -blades.anchorY * bScale,
      blades.logicalW * bScale,
      blades.logicalH * bScale
    );
    ctx.restore();
  }

  const url = canvas.toDataURL('image/png');
  structurePreviewUrlMap.set(key, url);
  return url;
}

let prewarmed = false;

/**
 * Lightweight startup warm-up for tree sprouts & windmill blades (structures render lazily on demand).
 */
export function prewarmSpriteCache(): void {
  if (prewarmed || typeof document === 'undefined') return;
  prewarmed = true;
  for (const spec of TREE_SPECIES) {
    getTreeSprite(spec.id, 0, false);
    getTreeSprite(spec.id, 1, false);
    getTreeSprite(spec.id, 5, false);
  }
  getWindmillBladesSprite();
}
