import { STRUCTURES_MAP } from '../data/structures';
import type {
  ActiveSession,
  AtmosphereMode,
  PlacedStructure,
  PlantedTree,
  WeatherMode,
} from '../types/forest';
import {
  ISLAND_CENTER_Y,
  footprintCenterWorld,
  getEffectiveFootprint,
  gridToWorld,
  type CameraState,
} from './isoMath';
import { getScenicLakes } from './outerSceneryRenderer';

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

const OUTER_LAKES = getScenicLakes();

const BUTTERFLIES = Array.from({ length: 24 }, (_, i) => ({
  baseGx: 6 + hash(i * 19.3 + 4.1) * 88,
  baseGy: 6 + hash(i * 31.7 + 7.2) * 88,
  radius: 3.2 + hash(i * 11.1) * 6.8,
  speed: 0.4 + hash(i * 7.7) * 0.48,
  flapSpeed: 10.5 + hash(i * 13.3) * 6.5,
  phase: hash(i * 23.9) * Math.PI * 2,
  color: ['#FFE082', '#F8BBD0', '#80DEEA', '#FFF9C4', '#CE93D8', '#FFAB91', '#A5D6A7'][i % 7],
}));

const SKY_BIRDS = Array.from({ length: 8 }, (_, i) => ({
  centerGx: 12 + hash(i * 29.1 + 2) * 76,
  centerGy: 12 + hash(i * 41.3 + 5) * 76,
  rx: 16 + hash(i * 13.7) * 24,
  ry: 14 + hash(i * 17.9) * 20,
  speed: 0.13 + hash(i * 5.3) * 0.08,
  phase: hash(i * 37.1) * Math.PI * 2,
  altitude: 115 + hash(i * 21.3) * 65,
  scale: 0.9 + hash(i * 9.7) * 0.45,
}));

const CLOUD_SHADOWS = Array.from({ length: 5 }, (_, i) => ({
  baseY: ISLAND_CENTER_Y - 560 + i * 285,
  speed: 20 + i * 5.5,
  rx: 430 + (i % 2) * 165,
  ry: 128 + (i % 3) * 32,
  offset: i * 1620,
}));

const WEATHER_SEEDS = Array.from({ length: 92 }, (_, i) => ({
  x: hash(i * 17.3 + 1.1),
  y: hash(i * 29.7 + 3.4),
  speed: 0.65 + hash(i * 11.9) * 0.75,
  drift: (hash(i * 41.3) - 0.5) * 0.85,
  size: 0.75 + hash(i * 7.1) * 0.9,
  phase: hash(i * 23.7) * Math.PI * 2,
  tint: i % 5,
}));

const RAIN_RIPPLES = Array.from({ length: 18 }, (_, i) => ({
  gx: 4 + hash(i * 13.1 + 5.7) * 92,
  gy: 4 + hash(i * 27.9 + 2.3) * 92,
  phase: hash(i * 19.3),
  speed: 0.85 + hash(i * 7.3) * 0.55,
}));

/**
 * Draws atmospheric sky phenomena behind/around the floating world (polar aurora ribbons or sunset glow).
 */
export function drawSkyAtmosphereBackdrop(
  ctx: CanvasRenderingContext2D,
  _camera: CameraState,
  viewW: number,
  viewH: number,
  time: number,
  mode: AtmosphereMode
): void {
  if (mode === 'aurora') {
    ctx.save();
    for (let band = 0; band < 3; band++) {
      const yBase = viewH * (0.12 + band * 0.09);
      const grad = ctx.createLinearGradient(0, yBase - 90, 0, yBase + 100);
      if (band === 0) {
        grad.addColorStop(0, 'rgba(0, 230, 118, 0)');
        grad.addColorStop(0.45, 'rgba(38, 224, 176, 0.22)');
        grad.addColorStop(0.75, 'rgba(124, 77, 255, 0.12)');
        grad.addColorStop(1, 'rgba(124, 77, 255, 0)');
      } else if (band === 1) {
        grad.addColorStop(0, 'rgba(171, 71, 188, 0)');
        grad.addColorStop(0.5, 'rgba(186, 104, 200, 0.15)');
        grad.addColorStop(0.8, 'rgba(77, 208, 225, 0.12)');
        grad.addColorStop(1, 'rgba(77, 208, 225, 0)');
      } else {
        grad.addColorStop(0, 'rgba(77, 208, 225, 0)');
        grad.addColorStop(0.5, 'rgba(105, 240, 174, 0.12)');
        grad.addColorStop(1, 'rgba(77, 208, 225, 0)');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, yBase + 95);
      for (let x = 0; x <= viewW + 40; x += 48) {
        const wave =
          Math.sin(x * 0.0042 + time * (0.42 + band * 0.16) + band * 2.1) * 38 +
          Math.cos(x * 0.0088 - time * 0.3) * 16;
        ctx.lineTo(x, yBase + wave - 58);
      }
      ctx.lineTo(viewW, yBase + 98);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (mode === 'sunset') {
    ctx.save();
    const grad = ctx.createRadialGradient(
      viewW * 0.16,
      viewH * 0.14,
      30,
      viewW * 0.22,
      viewH * 0.22,
      Math.max(viewW, viewH) * 0.68
    );
    grad.addColorStop(0, 'rgba(255, 186, 102, 0.26)');
    grad.addColorStop(0.45, 'rgba(229, 107, 111, 0.12)');
    grad.addColorStop(1, 'rgba(20, 12, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }
}

/**
 * Draws gentle drifting cloud shadows across the meadow in daytime mode (in world coordinates!).
 */
export function drawDriftingCloudShadows(
  ctx: CanvasRenderingContext2D,
  time: number,
  mode: AtmosphereMode,
  weather: WeatherMode
): void {
  if (mode !== 'day' && mode !== 'sunset') return;
  ctx.save();
  const alpha = weather === 'rain' ? 0.09 : 0.062;
  ctx.fillStyle = `rgba(18, 42, 22, ${alpha})`;
  const span = 7800;
  for (let i = 0; i < CLOUD_SHADOWS.length; i++) {
    const cl = CLOUD_SHADOWS[i];
    const wx = ((time * cl.speed + cl.offset) % span) - span * 0.5;
    ctx.beginPath();
    ctx.ellipse(wx, cl.baseY, cl.rx, cl.ry, -0.06, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws live shimmering water glints & concentric water ripples directly on the 7 outer glacial lakes
 * (in world space, frustum-culled in O(7) -> virtually 0ms/frame!).
 */
export function drawOuterLakeLiveSparkles(
  ctx: CanvasRenderingContext2D,
  cam: CameraState,
  viewW: number,
  viewH: number,
  time: number,
  mode: AtmosphereMode
): void {
  const halfW = (viewW * 0.5) / cam.zoom + 360;
  const halfH = (viewH * 0.5) / cam.zoom + 160;
  const minX = cam.x - halfW;
  const maxX = cam.x + halfW;
  const minY = cam.y - halfH;
  const maxY = cam.y + halfH;

  ctx.save();
  ctx.lineCap = 'round';
  const glintCol =
    mode === 'sunset'
      ? '255, 224, 162'
      : mode === 'night' || mode === 'aurora'
        ? '188, 236, 255'
        : '255, 253, 240';

  for (let i = 0; i < OUTER_LAKES.length; i++) {
    const lk = OUTER_LAKES[i];
    if (lk.cx + lk.rx < minX || lk.cx - lk.rx > maxX || lk.cy + lk.ry < minY || lk.cy - lk.ry > maxY) {
      continue;
    }

    // 4 dancing specular sunlight/moonlight sparkles per visible alpine lake
    for (let k = 0; k < 4; k++) {
      const tw = 0.5 + 0.5 * Math.sin(time * (2.1 + k * 0.45) + i * 2.7 + k * 1.9);
      if (tw < 0.25) continue;
      const sx = lk.cx + (hash(i * 19 + k * 7) - 0.5) * lk.rx * 1.15;
      const sy = lk.cy + (hash(i * 31 + k * 11) - 0.5) * lk.ry * 0.95;
      const a = ((tw - 0.25) / 0.75) * 0.72;
      ctx.strokeStyle = `rgba(${glintCol}, ${a.toFixed(2)})`;
      ctx.lineWidth = 1.6;
      const arm = 5 + tw * 5;
      ctx.beginPath();
      ctx.moveTo(sx - arm, sy);
      ctx.lineTo(sx + arm, sy);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${(a * 0.95).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + tw * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle expanding swan / breeze ripple ring
    const cyc = (time * 0.34 + i * 0.23) % 1;
    ctx.strokeStyle = `rgba(220, 248, 255, ${((1 - cyc) * 0.44).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(
      lk.cx + lk.rx * 0.14,
      lk.cy + lk.ry * 0.1,
      8 + cyc * 32,
      (8 + cyc * 32) * 0.35,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws REAL dynamic additive point lights (lamps, cottages, castles, wonders, Specials,
 * legendary glowing trees/carnivores, active focus beam & NPC night lanterns) in world space!
 */
export function drawDynamicWorldLights(
  ctx: CanvasRenderingContext2D,
  structures: Record<string, PlacedStructure>,
  trees: Record<string, PlantedTree>,
  npcCoords: { wx: number; wy: number }[],
  activeSess: ActiveSession | null,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  time: number,
  mode: AtmosphereMode,
  zoom: number
): void {
  const isDark = mode === 'night' || mode === 'aurora';
  const isWarmDusk = mode === 'sunset';

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 1. Heavenly vertical spotlight column over any ACTIVE focus session (even in Day mode!)
  if (activeSess) {
    const { wx, wy } = footprintCenterWorld(
      activeSess.x,
      activeSess.y,
      activeSess.footprintW,
      activeSess.footprintH
    );
    const spanR = Math.max(44, (activeSess.footprintW + activeSess.footprintH) * 18);
    const pulse = 0.85 + 0.15 * Math.sin(time * 2.4);
    const beamTopY = wy - 360 - Math.max(activeSess.footprintW, activeSess.footprintH) * 16;

    const beamGrad = ctx.createLinearGradient(wx, beamTopY, wx, wy + 20);
    const baseAlpha = isDark ? 0.24 : isWarmDusk ? 0.18 : 0.12;
    beamGrad.addColorStop(0, 'rgba(255, 232, 165, 0)');
    beamGrad.addColorStop(0.55, `rgba(255, 224, 130, ${(baseAlpha * pulse).toFixed(3)})`);
    beamGrad.addColorStop(1, `rgba(255, 240, 180, ${(baseAlpha * 1.45 * pulse).toFixed(3)})`);

    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(wx - spanR * 0.42, beamTopY);
    ctx.lineTo(wx + spanR * 0.42, beamTopY);
    ctx.lineTo(wx + spanR * 1.05, wy + spanR * 0.25);
    ctx.lineTo(wx - spanR * 1.05, wy + spanR * 0.25);
    ctx.closePath();
    ctx.fill();
  }

  // Only render building/tree/NPC night lamps during sunset, night, and aurora!
  if (!isDark && !isWarmDusk) {
    ctx.restore();
    return;
  }

  const strength = isDark ? 1.0 : 0.52;
  let lightsDrawn = 0;
  const maxLights = 140;

  // 2. Warm/magical light halos emitted by placed structures
  for (const st of Object.values(structures)) {
    if (lightsDrawn >= maxLights) break;
    const def = STRUCTURES_MAP[st.structureId];
    if (!def || def.isGroundLayer) continue;
    const { w, h } = getEffectiveFootprint(def.width, def.height, st.rotation);
    if (st.x + w - 1 < bounds.minX || st.x > bounds.maxX || st.y + h - 1 < bounds.minY || st.y > bounds.maxY) {
      continue;
    }

    const isFinished = def.maxLevel === 0 || st.level >= def.maxLevel;
    const isLightEmitter =
      def.category === 'specials' ||
      def.category === 'wonders' ||
      def.category === 'village_crafts' ||
      st.structureId === 'lamp_post' ||
      st.structureId === 'brazier' ||
      st.structureId === 'crystal_spire' ||
      st.structureId === 'rune_circle' ||
      st.structureId.startsWith('x8_furniture_parks_') ||
      st.structureId.startsWith('x8_monuments_art_') ||
      st.structureId.startsWith('park_') ||
      st.structureId.startsWith('art_');

    if (!isLightEmitter || (!isFinished && st.level < 2)) continue;

    const { wx, wy } = footprintCenterWorld(st.x, st.y, w, h);
    const span = Math.max(w, h);
    const flicker = 0.92 + 0.08 * Math.sin(time * 3.1 + st.x * 5 + st.y * 7);
    const radius = Math.min(260, (34 + span * 16) * flicker);
    const liftY = Math.min(130, 14 + span * 8);

    const isCyan =
      st.structureId.includes('crystal') ||
      st.structureId.includes('atlantis') ||
      st.structureId.includes('rune') ||
      st.structureId.includes('wizard');

    const grad = ctx.createRadialGradient(wx, wy - liftY, 2, wx, wy - liftY, radius);
    if (isCyan) {
      grad.addColorStop(0, `rgba(128, 222, 234, ${(0.34 * strength).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(77, 208, 225, ${(0.14 * strength).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(77, 208, 225, 0)');
    } else {
      grad.addColorStop(0, `rgba(255, 228, 145, ${(0.34 * strength).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(255, 178, 76, ${(0.15 * strength).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 160, 64, 0)');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(wx, wy - liftY, radius, 0, Math.PI * 2);
    ctx.fill();
    lightsDrawn++;
  }

  // 3. Bioluminescent halos on magical trees & legendary carnivorous plants
  for (const t of Object.values(trees)) {
    if (lightsDrawn >= maxLights) break;
    if (t.growthLevel < 3 || t.isWithered) continue;
    if (t.x < bounds.minX || t.x > bounds.maxX || t.y < bounds.minY || t.y > bounds.maxY) continue;
    const isBio =
      t.speciesId === 'crystal' ||
      t.speciesId === 'lantern_tree' ||
      t.speciesId === 'amethyst_tree' ||
      t.speciesId === 'emerald_tree' ||
      t.speciesId === 'nebula_tree' ||
      t.speciesId === 'phoenix_tree' ||
      t.speciesId.startsWith('carniv_');
    if (!isBio) continue;

    const { wx, wy } = gridToWorld(t.x, t.y);
    const pulse = 0.88 + 0.12 * Math.sin(time * 2.5 + t.x * 3 + t.y * 11);
    const rad = (t.growthLevel >= 5 ? 58 : 38) * pulse;
    const col =
      t.speciesId === 'lantern_tree' || t.speciesId === 'phoenix_tree'
        ? '255, 210, 105'
        : t.speciesId === 'amethyst_tree' || t.speciesId === 'nebula_tree' || t.speciesId.startsWith('carniv_')
          ? '224, 104, 248'
          : '105, 240, 198';

    const grad = ctx.createRadialGradient(wx, wy - 36, 2, wx, wy - 36, rad);
    grad.addColorStop(0, `rgba(${col}, ${(0.34 * strength).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(${col}, ${(0.12 * strength).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(wx, wy - 36, rad, 0, Math.PI * 2);
    ctx.fill();
    lightsDrawn++;
  }

  // 4. Warm miniature paper-lantern glow halos carried by strolling NPCs at night/aurora!
  if (isDark && zoom >= 0.34) {
    const npcLimit = Math.min(36, npcCoords.length);
    for (let i = 0; i < npcLimit; i++) {
      const { wx, wy } = npcCoords[i];
      const rad = 22;
      const grad = ctx.createRadialGradient(wx, wy - 7, 1, wx, wy - 7, rad);
      grad.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
      grad.addColorStop(0.55, 'rgba(255, 176, 72, 0.12)');
      grad.addColorStop(1, 'rgba(255, 160, 64, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(wx, wy - 7, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draws animated butterflies fluttering over gardens, rain splash ripples & soaring sky birds!
 * Executed in world space (< 0.1ms/frame).
 */
export function drawLivingWorldCreatures(
  ctx: CanvasRenderingContext2D,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  time: number,
  mode: AtmosphereMode,
  weather: WeatherMode,
  zoom: number
): void {
  // 1. Live raindrop splash rings on the meadow when Weather === 'rain'!
  if (weather === 'rain' && zoom >= 0.3) {
    ctx.save();
    for (let i = 0; i < RAIN_RIPPLES.length; i++) {
      const rp = RAIN_RIPPLES[i];
      if (rp.gx < bounds.minX || rp.gx > bounds.maxX || rp.gy < bounds.minY || rp.gy > bounds.maxY) {
        continue;
      }
      const cyc = (time * rp.speed + rp.phase) % 1;
      const { wx, wy } = gridToWorld(rp.gx, rp.gy);
      const r = 3 + cyc * 14;
      ctx.strokeStyle = `rgba(186, 234, 255, ${((1 - cyc) * 0.55).toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(wx, wy, r, r * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Meadow Butterflies (active during Day & Golden Hour when not raining/snowing!)
  if ((mode === 'day' || mode === 'sunset') && weather !== 'rain' && weather !== 'snow' && zoom >= 0.32) {
    ctx.save();
    for (let i = 0; i < BUTTERFLIES.length; i++) {
      const bf = BUTTERFLIES[i];
      const gx = bf.baseGx + Math.sin(time * bf.speed + bf.phase) * bf.radius;
      const gy = bf.baseGy + Math.cos(time * bf.speed * 0.78 + bf.phase * 1.3) * bf.radius;
      if (gx < bounds.minX || gx > bounds.maxX || gy < bounds.minY || gy > bounds.maxY) continue;

      const { wx, wy } = gridToWorld(gx, gy);
      const bobY = wy - 16 - Math.sin(time * 2.6 + bf.phase) * 7;
      const flap = 0.25 + 0.75 * Math.abs(Math.sin(time * bf.flapSpeed + bf.phase));

      // Tiny soft shadow on grass
      ctx.fillStyle = 'rgba(18, 42, 16, 0.16)';
      ctx.beginPath();
      ctx.ellipse(wx + 3, wy + 2, 2.4, 1.0, 0, 0, Math.PI * 2);
      ctx.fill();

      // Butterfly double wings
      ctx.fillStyle = bf.color;
      ctx.beginPath();
      ctx.ellipse(wx - 2.8 * flap, bobY - 1.0, 3.2 * flap, 2.1, -0.35, 0, Math.PI * 2);
      ctx.ellipse(wx + 2.8 * flap, bobY - 1.0, 3.2 * flap, 2.1, 0.35, 0, Math.PI * 2);
      ctx.ellipse(wx - 2.0 * flap, bobY + 1.2, 2.2 * flap, 1.5, 0.3, 0, Math.PI * 2);
      ctx.ellipse(wx + 2.0 * flap, bobY + 1.2, 2.2 * flap, 1.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Graceful White Sky Doves & Alpine Eagles soaring lazily high over the estate!
  if (zoom >= 0.16) {
    ctx.save();
    for (let i = 0; i < SKY_BIRDS.length; i++) {
      const b = SKY_BIRDS[i];
      const ang = time * b.speed + b.phase;
      const gx = b.centerGx + Math.cos(ang) * b.rx;
      const gy = b.centerGy + Math.sin(ang) * b.ry;
      if (gx < bounds.minX - 8 || gx > bounds.maxX + 8 || gy < bounds.minY - 8 || gy > bounds.maxY + 8) {
        continue;
      }

      const { wx, wy } = gridToWorld(gx, gy);
      const wing = Math.sin(time * 5.0 + b.phase) * 4.8 * b.scale;

      // Tiny soft shadow gliding on the grass far below
      ctx.fillStyle = 'rgba(14, 34, 14, 0.15)';
      ctx.beginPath();
      ctx.ellipse(wx + 20, wy + 13, 6.5 * b.scale, 2.3 * b.scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp silhouette of gliding bird
      const by = wy - b.altitude;
      ctx.strokeStyle =
        mode === 'night' || mode === 'aurora'
          ? 'rgba(218, 240, 255, 0.72)'
          : mode === 'sunset'
            ? 'rgba(255, 240, 214, 0.94)'
            : 'rgba(255, 254, 248, 0.95)';
      ctx.lineWidth = 1.9 * b.scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(wx - 8.5 * b.scale, by + wing);
      ctx.quadraticCurveTo(wx - 3.6 * b.scale, by - 3.4 * b.scale, wx, by);
      ctx.quadraticCurveTo(wx + 3.6 * b.scale, by - 3.4 * b.scale, wx + 8.5 * b.scale, by + wing);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Draws lightweight screen-space weather particles (pollen / petals / rain / snow)
 * and cinematic atmospheric grading (diagonal volumetric sunbeams, golden hour, moonlit twilight, aurora)!
 */
export function drawPostAtmosphereLighting(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  time: number,
  mode: AtmosphereMode,
  weather: WeatherMode
): void {
  ctx.save();

  // === 1. CINEMATIC ATMOSPHERIC LIGHTING & VOLUMETRIC SUNBEAMS ===
  if (mode === 'day') {
    const sun = ctx.createRadialGradient(
      viewW * 0.12,
      viewH * 0.06,
      20,
      viewW * 0.16,
      viewH * 0.12,
      Math.max(viewW, viewH) * 0.65
    );
    sun.addColorStop(0, 'rgba(255, 248, 206, 0.13)');
    sun.addColorStop(0.5, 'rgba(255, 236, 175, 0.04)');
    sun.addColorStop(1, 'rgba(255, 232, 165, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle volumetric sunlit diagonal shafts streaming gently from upper-left when sky is clear/petals!
    if (weather === 'clear' || weather === 'petals') {
      const shimmer = 0.78 + 0.22 * Math.sin(time * 0.55);
      for (let r = 0; r < 3; r++) {
        const bx = viewW * (0.04 + r * 0.17);
        const beamW = viewW * (0.085 + r * 0.02);
        const shaft = ctx.createLinearGradient(bx, 0, bx + viewH * 0.55, viewH * 0.78);
        shaft.addColorStop(0, `rgba(255, 248, 210, ${(0.052 * shimmer).toFixed(3)})`);
        shaft.addColorStop(0.6, `rgba(255, 242, 196, ${(0.018 * shimmer).toFixed(3)})`);
        shaft.addColorStop(1, 'rgba(255, 242, 196, 0)');
        ctx.fillStyle = shaft;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + beamW, 0);
        ctx.lineTo(bx + beamW + viewH * 0.52, viewH * 0.85);
        ctx.lineTo(bx + viewH * 0.36, viewH * 0.85);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (mode === 'sunset') {
    const wash = ctx.createLinearGradient(0, 0, viewW, viewH);
    wash.addColorStop(0, 'rgba(255, 168, 78, 0.24)');
    wash.addColorStop(0.5, 'rgba(244, 120, 92, 0.14)');
    wash.addColorStop(1, 'rgba(84, 30, 96, 0.24)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, viewW, viewH);
  } else if (mode === 'night') {
    const nightWash = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.45,
      Math.min(viewW, viewH) * 0.15,
      viewW * 0.5,
      viewH * 0.5,
      Math.max(viewW, viewH) * 0.8
    );
    nightWash.addColorStop(0, 'rgba(10, 22, 54, 0.28)');
    nightWash.addColorStop(0.68, 'rgba(7, 15, 38, 0.46)');
    nightWash.addColorStop(1, 'rgba(3, 8, 22, 0.58)');
    ctx.fillStyle = nightWash;
    ctx.fillRect(0, 0, viewW, viewH);
  } else if (mode === 'aurora') {
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.7);
    const aur = ctx.createLinearGradient(0, 0, viewW, viewH);
    aur.addColorStop(0, `rgba(18, 175, 145, ${(0.17 + pulse * 0.06).toFixed(3)})`);
    aur.addColorStop(0.45, 'rgba(12, 24, 52, 0.36)');
    aur.addColorStop(1, `rgba(116, 46, 178, ${(0.23 + (1 - pulse) * 0.05).toFixed(3)})`);
    ctx.fillStyle = aur;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  // === 2. LIVE SCREEN-SPACE WEATHER OVERLAY (CLEAR POLLEN / PETALS / RAIN / SNOW) ===
  if (weather === 'rain') {
    // Cool misty rainy atmosphere tint
    ctx.fillStyle = 'rgba(20, 48, 78, 0.11)';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.strokeStyle = mode === 'night' || mode === 'aurora' ? 'rgba(165, 222, 255, 0.32)' : 'rgba(218, 242, 255, 0.42)';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < WEATHER_SEEDS.length; i++) {
      const p = WEATHER_SEEDS[i];
      const py = ((p.y * viewH + time * (430 + p.speed * 260)) % (viewH + 60)) - 30;
      const px = ((p.x * viewW - time * (95 + p.speed * 55)) % (viewW + 60) + (viewW + 60)) % (viewW + 60) - 30;
      const len = 12 + p.size * 10;
      ctx.moveTo(px, py);
      ctx.lineTo(px - len * 0.24, py + len);
    }
    ctx.lineWidth = 1.1;
    ctx.stroke();
  } else if (weather === 'snow') {
    ctx.fillStyle = 'rgba(214, 238, 255, 0.055)';
    ctx.fillRect(0, 0, viewW, viewH);

    for (let i = 0; i < 74; i++) {
      const p = WEATHER_SEEDS[i];
      const py = ((p.y * viewH + time * (32 + p.speed * 36)) % (viewH + 24)) - 12;
      const sway = Math.sin(time * 1.15 + p.phase) * 28;
      const px = (((p.x * viewW + time * p.drift * 22 + sway) % (viewW + 24)) + (viewW + 24)) % (viewW + 24) - 12;
      const alpha = 0.42 + 0.45 * (0.5 + 0.5 * Math.sin(time * 2.2 + p.phase));
      ctx.fillStyle = `rgba(246, 252, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.4 + p.size * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'petals') {
    const petalColors = ['#F8BBD0', '#FCE4EC', '#FFF9C4', '#A5D6A7', '#FFE0B2'];
    for (let i = 0; i < 44; i++) {
      const p = WEATHER_SEEDS[i];
      const py = ((p.y * viewH + time * (26 + p.speed * 30)) % (viewH + 24)) - 12;
      const sway = Math.sin(time * 1.45 + p.phase) * 42;
      const px = (((p.x * viewW + time * (26 + p.speed * 18) + sway) % (viewW + 30)) + (viewW + 30)) % (viewW + 30) - 15;
      const spin = time * (1.8 + p.speed) + p.phase;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(spin);
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = petalColors[p.tint];
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.6 * p.size, 1.8 * p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (mode === 'day' || mode === 'sunset') {
    // Clear sky: whisper-soft golden sun pollen motes catching the breeze
    for (let i = 0; i < 24; i++) {
      const p = WEATHER_SEEDS[i];
      const py = ((p.y * viewH + Math.sin(time * 0.4 + p.phase) * 32) % viewH + viewH) % viewH;
      const px = ((p.x * viewW + time * (10 + p.speed * 8)) % viewW + viewW) % viewW;
      const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.7 + p.phase));
      ctx.fillStyle = mode === 'sunset' ? `rgba(255, 224, 150, ${(tw * 0.52).toFixed(2)})` : `rgba(255, 250, 210, ${(tw * 0.42).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.1 + p.size * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // === 3. SUBTLE LUXURY CINEMATIC EDGE VIGNETTE ===
  const vig = ctx.createRadialGradient(
    viewW * 0.5,
    viewH * 0.5,
    Math.min(viewW, viewH) * 0.42,
    viewW * 0.5,
    viewH * 0.5,
    Math.max(viewW, viewH) * 0.78
  );
  vig.addColorStop(0, 'rgba(4, 10, 18, 0)');
  vig.addColorStop(1, 'rgba(4, 9, 18, 0.26)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.restore();
}
