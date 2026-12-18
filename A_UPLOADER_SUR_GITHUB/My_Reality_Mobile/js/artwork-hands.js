// ==========================================================================
// MY REALITY MOBILE OS — MOTEUR DE GRAVURE ANATOMIQUE HAUTE DÉFINITION OLED
// Rendu estampe scientifique / taille-douce ultra-détaillé sur noir OLED pur :
//  - Noir OLED profond (#040406) + micro-grain minéral organique imperceptible
//  - Modélisation volumétrique cylindrique de chaque os (crête spéculaire ivoire,
//    corps satiné, ombre anatomique gravée, hachures courbes de taille-douce)
//  - 3 plans de profondeur superposés (24 mains squelettiques, dont 2 mains
//    héroïques pointant vers le centre-gauche comme sur les références)
//  - Super-échantillonnage Retina jusqu'à 3x DPR (zéro pixelisation AMOLED)
// ==========================================================================
(function (global) {
  'use strict';

  const OLED_BLACK = '#040406';
  const INK_BLACK = '#050507';

  // Palettes volumétriques par plan de profondeur (0 = profond, 1 = intermédiaire, 2 = premier plan)
  const PLANE_TONES = [
    { hi: '#CFCBC4', mid: '#ABA8A2', lo: '#767470', ink: 'rgba(5, 5, 7, 0.78)', shadowAlpha: 0.72 },
    { hi: '#EFECE6', mid: '#D4D1CB', lo: '#9E9B95', ink: 'rgba(5, 5, 7, 0.84)', shadowAlpha: 0.88 },
    { hi: '#FFFFFF', mid: '#F1EFEA', lo: '#BFBCB6', ink: 'rgba(4, 4, 6, 0.92)', shadowAlpha: 0.96 }
  ];

  function createBoneGradient(ctx, halfW, tone) {
    const g = ctx.createLinearGradient(0, -halfW * 1.15, 0, halfW * 1.15);
    g.addColorStop(0.0, tone.hi);
    g.addColorStop(0.32, tone.hi);
    g.addColorStop(0.68, tone.mid);
    g.addColorStop(1.0, tone.lo);
    return g;
  }

  /**
   * Trace un os long anatomique sculpté (épiphyses bicondyliennes + diaphyse +
   * dégradé cylindrique + hachures fines de gravure taille-douce).
   */
  function drawLongBone(ctx, x1, y1, x2, y2, wStart, wMid, wEnd, tone) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1.5) return;

    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);

    const hw1 = wStart * 0.5;
    const hwm = wMid * 0.5;
    const hw2 = wEnd * 0.5;
    const maxHw = Math.max(hw1, hwm, hw2);

    ctx.beginPath();
    ctx.moveTo(0, -hw1 * 0.74);
    ctx.quadraticCurveTo(len * 0.08, -hw1 * 1.18, len * 0.21, -hwm);
    ctx.lineTo(len * 0.77, -hwm * 0.92);
    ctx.quadraticCurveTo(len * 0.91, -hw2 * 1.16, len, -hw2 * 0.66);
    ctx.quadraticCurveTo(len + hw2 * 0.56, 0, len, hw2 * 0.66);
    ctx.quadraticCurveTo(len * 0.91, hw2 * 1.16, len * 0.77, hwm * 0.92);
    ctx.lineTo(len * 0.21, hwm);
    ctx.quadraticCurveTo(len * 0.08, hw1 * 1.18, 0, hw1 * 0.74);
    ctx.quadraticCurveTo(-hw1 * 0.46, 0, 0, -hw1 * 0.74);
    ctx.closePath();

    ctx.fillStyle = createBoneGradient(ctx, maxHw, tone);
    ctx.fill();

    ctx.strokeStyle = INK_BLACK;
    ctx.lineWidth = Math.max(0.8, wMid * 0.2);
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Fine arête spéculaire supérieure (relief 3D réaliste)
    if (len > 8 && wMid >= 2.2) {
      ctx.beginPath();
      ctx.moveTo(len * 0.14, -hwm * 0.46);
      ctx.lineTo(len * 0.84, -hwm * 0.42);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = Math.max(0.45, wMid * 0.1);
      ctx.stroke();

      // Sillon médullaire gravé en taille-douce côté ombre
      ctx.beginPath();
      ctx.moveTo(len * 0.16, hwm * 0.34);
      ctx.lineTo(len * 0.84, hwm * 0.32);
      ctx.strokeStyle = tone.ink;
      ctx.lineWidth = Math.max(0.5, wMid * 0.11);
      ctx.stroke();

      // Micro-hachures courbes d'estampe anatomique (profondeur sculpturale)
      const hatchCount = Math.min(8, Math.max(3, Math.floor(len / 6.2)));
      ctx.beginPath();
      for (let i = 0; i < hatchCount; i++) {
        const hx = len * (0.18 + (i / Math.max(1, hatchCount)) * 0.64);
        ctx.moveTo(hx, hwm * 0.05);
        ctx.quadraticCurveTo(hx + 0.9, hwm * 0.45, hx + 1.5, hwm * 0.82);
      }
      ctx.strokeStyle = 'rgba(5, 5, 7, 0.36)';
      ctx.lineWidth = 0.48;
      ctx.stroke();
    }

    // Fossettes articulaires sur les deux têtes condyliennes
    ctx.beginPath();
    ctx.arc(len * 0.92, hw2 * 0.12, Math.max(0.65, hw2 * 0.25), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(5, 5, 7, 0.28)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(len * 0.08, hw1 * 0.12, Math.max(0.6, hw1 * 0.22), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(5, 5, 7, 0.22)';
    ctx.fill();

    ctx.restore();
  }

  /**
   * Phalange distale effilée avec houppette unguéale gravée.
   */
  function drawDistalPhalanx(ctx, x1, y1, x2, y2, wBase, tone) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1.5) return;
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);

    const hw = wBase * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -hw * 0.86);
    ctx.quadraticCurveTo(len * 0.24, -hw * 0.9, len * 0.66, -hw * 0.46);
    ctx.quadraticCurveTo(len * 1.05, -hw * 0.44, len, 0);
    ctx.quadraticCurveTo(len * 1.05, hw * 0.44, len * 0.66, hw * 0.46);
    ctx.quadraticCurveTo(len * 0.24, hw * 0.9, 0, hw * 0.86);
    ctx.quadraticCurveTo(-hw * 0.38, 0, 0, -hw * 0.86);
    ctx.closePath();

    ctx.fillStyle = createBoneGradient(ctx, hw, tone);
    ctx.fill();
    ctx.strokeStyle = INK_BLACK;
    ctx.lineWidth = Math.max(0.75, wBase * 0.19);
    ctx.stroke();

    // Gravure unguéale fine
    ctx.beginPath();
    ctx.moveTo(len * 0.2, hw * 0.24);
    ctx.lineTo(len * 0.74, hw * 0.14);
    ctx.strokeStyle = 'rgba(5, 5, 7, 0.48)';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Massif carpien (8 os du poignet facettés avec relief volumétrique individuel).
   */
  function drawCarpals(ctx, cx, cy, scale, tone) {
    const bones = [
      { x: 10.2, y: -11.2, rx: 5.5, ry: 4.2, r: -0.24 },
      { x: 11.1, y: -2.2,  rx: 5.3, ry: 4.2, r: 0.10 },
      { x: 10.1, y: 6.5,   rx: 5.1, ry: 3.9, r: 0.20 },
      { x: 12.2, y: 12.7,  rx: 3.5, ry: 3.0, r: 0.28 },
      { x: 1.2,  y: -12.5, rx: 5.2, ry: 4.1, r: -0.18 },
      { x: 0.5,  y: -4.2,  rx: 4.9, ry: 4.1, r: 0.05 },
      { x: -0.4, y: 3.6,   rx: 5.9, ry: 4.6, r: 0.12 },
      { x: 1.5,  y: 11.3,  rx: 5.0, ry: 4.1, r: -0.12 }
    ];

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    for (let i = 0; i < bones.length; i++) {
      const b = bones[i];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);

      ctx.beginPath();
      ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = createBoneGradient(ctx, b.ry, tone);
      ctx.fill();
      ctx.strokeStyle = INK_BLACK;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Facette gravée interne
      ctx.beginPath();
      ctx.arc(0.8, 0.9, Math.min(b.rx, b.ry) * 0.46, 0.08, Math.PI * 1.15);
      ctx.strokeStyle = 'rgba(5, 5, 7, 0.45)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Radius & Ulna avec espace interosseux sculpté et hachures longitudinales.
   */
  function drawForearm(ctx, wx, wy, scale, armLen, tone) {
    const s = scale;
    drawLongBone(
      ctx,
      wx + 15 * s,
      wy - 6.8 * s,
      wx + (15 + armLen) * s,
      wy - 5.2 * s,
      11.8 * s,
      7.3 * s,
      8.6 * s,
      tone
    );
    drawLongBone(
      ctx,
      wx + 15.5 * s,
      wy + 7.2 * s,
      wx + (15 + armLen) * s,
      wy + 7.4 * s,
      9.0 * s,
      5.9 * s,
      9.5 * s,
      tone
    );
  }

  function drawFingerChain(ctx, startX, startY, segs, scale, tone) {
    let cx = startX;
    let cy = startY;
    const s = scale;

    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      const nx = cx + Math.cos(seg.a) * seg.l * s;
      const ny = cy + Math.sin(seg.a) * seg.l * s;
      const gap = 1.45 * s;
      const sx = cx + Math.cos(seg.a) * gap;
      const sy = cy + Math.sin(seg.a) * gap;

      if (i === segs.length - 1) {
        drawDistalPhalanx(ctx, sx, sy, nx, ny, seg.w * s, tone);
      } else {
        drawLongBone(
          ctx,
          sx,
          sy,
          nx,
          ny,
          seg.w * 1.14 * s,
          seg.w * 0.76 * s,
          seg.w * 1.04 * s,
          tone
        );
      }
      cx = nx;
      cy = ny;
    }
  }

  function drawSkeletalHand(ctx, opts) {
    const pose = opts.pose || 'splayed';
    const scale = opts.scale || 1;
    const flipY = opts.flipY ? -1 : 1;
    const plane = opts.plane != null ? opts.plane : 2;
    const tone = PLANE_TONES[plane] || PLANE_TONES[2];
    const armLen = opts.armLen || 118;

    ctx.save();
    ctx.translate(opts.x, opts.y);
    ctx.rotate(opts.angle || 0);
    ctx.scale(1, flipY);

    // Occlusion ambiante douce et profonde entre les plans de mains
    ctx.shadowColor = `rgba(0, 0, 0, ${tone.shadowAlpha})`;
    ctx.shadowBlur = (plane === 2 ? 11 : 7) * scale;
    ctx.shadowOffsetX = -3 * scale;
    ctx.shadowOffsetY = 3 * scale;

    drawForearm(ctx, 0, 0, scale, armLen, tone);
    drawCarpals(ctx, 0, 0, scale, tone);

    const s = scale;

    if (pose === 'pointing') {
      const tMcpX = -19 * s;
      const tMcpY = -17 * s;
      drawLongBone(ctx, -1 * s, -12 * s, tMcpX, tMcpY, 7.7 * s, 5.4 * s, 7.2 * s, tone);
      drawFingerChain(ctx, tMcpX, tMcpY, [
        { a: Math.PI * 0.88, l: 17, w: 5.8 },
        { a: Math.PI * 0.62, l: 13, w: 4.8 }
      ], scale, tone);

      const iMcpX = -38 * s;
      const iMcpY = -10.5 * s;
      drawLongBone(ctx, -3 * s, -7.5 * s, iMcpX, iMcpY, 7.3 * s, 4.9 * s, 7.5 * s, tone);
      drawFingerChain(ctx, iMcpX, iMcpY, [
        { a: Math.PI * 1.02, l: 26.5, w: 6.0 },
        { a: Math.PI * 1.00, l: 18.5, w: 5.0 },
        { a: Math.PI * 0.98, l: 14.0, w: 4.2 }
      ], scale, tone);

      const curled = [
        { by: -2.2, my: -1.8, ml: 36, f1: 2.38, f2: 0.42, w: 5.7 },
        { by: 4.2,  my: 5.4,  ml: 33, f1: 2.30, f2: 0.36, w: 5.2 },
        { by: 9.8,  my: 11.8, ml: 29, f1: 2.22, f2: 0.30, w: 4.6 }
      ];
      for (let i = 0; i < curled.length; i++) {
        const f = curled[i];
        const mx = -f.ml * s;
        const my = f.my * s;
        drawLongBone(ctx, -2 * s, f.by * s, mx, my, 6.4 * s, 4.4 * s, 6.6 * s, tone);
        drawFingerChain(ctx, mx, my, [
          { a: f.f1, l: 16, w: f.w },
          { a: f.f2, l: 13, w: f.w * 0.82 }
        ], scale, tone);
      }
    } else if (pose === 'splayed') {
      const tMcpX = -18 * s;
      const tMcpY = -20 * s;
      drawLongBone(ctx, -1 * s, -11.5 * s, tMcpX, tMcpY, 7.2 * s, 5.0 * s, 6.8 * s, tone);
      drawFingerChain(ctx, tMcpX, tMcpY, [
        { a: -Math.PI * 0.72, l: 19, w: 5.5 },
        { a: -Math.PI * 0.68, l: 14, w: 4.5 }
      ], scale, tone);

      const fingers = [
        { by: -7.2, mx: -36, my: -13.5, segs: [{ a: -Math.PI * 0.90, l: 24, w: 5.4 }, { a: -Math.PI * 0.92, l: 17, w: 4.5 }, { a: -Math.PI * 0.94, l: 12.5, w: 3.7 }] },
        { by: -1.8, mx: -38, my: -3.2,  segs: [{ a: -Math.PI * 0.98, l: 27, w: 5.7 }, { a: -Math.PI * 0.99, l: 19, w: 4.7 }, { a: Math.PI * 0.99,  l: 13.5, w: 3.9 }] },
        { by: 4.2,  mx: -35, my: 6.4,   segs: [{ a: Math.PI * 0.94,  l: 24, w: 5.3 }, { a: Math.PI * 0.92,  l: 17, w: 4.4 }, { a: Math.PI * 0.90,  l: 12.2, w: 3.6 }] },
        { by: 9.8,  mx: -30, my: 14.8,  segs: [{ a: Math.PI * 0.85,  l: 19, w: 4.6 }, { a: Math.PI * 0.82,  l: 13.5, w: 3.8 }, { a: Math.PI * 0.80, l: 10.5, w: 3.2 }] }
      ];
      for (let i = 0; i < fingers.length; i++) {
        const f = fingers[i];
        drawLongBone(ctx, -2.5 * s, f.by * s, f.mx * s, f.my * s, 6.4 * s, 4.3 * s, 6.6 * s, tone);
        drawFingerChain(ctx, f.mx * s, f.my * s, f.segs, scale, tone);
      }
    } else if (pose === 'reaching') {
      const tMcpX = -20 * s;
      const tMcpY = -17.5 * s;
      drawLongBone(ctx, -1 * s, -11 * s, tMcpX, tMcpY, 7.0 * s, 4.9 * s, 6.6 * s, tone);
      drawFingerChain(ctx, tMcpX, tMcpY, [
        { a: -Math.PI * 0.84, l: 18, w: 5.4 },
        { a: -Math.PI * 0.90, l: 13.5, w: 4.4 }
      ], scale, tone);

      const fingers = [
        { by: -6.8, mx: -37, my: -10.2, segs: [{ a: -Math.PI * 0.97, l: 25, w: 5.5 }, { a: Math.PI * 0.98, l: 17.5, w: 4.5 }, { a: Math.PI * 0.94, l: 12.5, w: 3.8 }] },
        { by: -1.4, mx: -39, my: -1.4,  segs: [{ a: Math.PI * 0.99,  l: 28, w: 5.7 }, { a: Math.PI * 0.95, l: 19, w: 4.7 },   { a: Math.PI * 0.91, l: 13.5, w: 3.9 }] },
        { by: 4.4,  mx: -36, my: 7.0,   segs: [{ a: Math.PI * 0.95,  l: 24, w: 5.2 }, { a: Math.PI * 0.90, l: 16.5, w: 4.3 }, { a: Math.PI * 0.86, l: 12, w: 3.6 }] },
        { by: 9.8,  mx: -31, my: 14.0,  segs: [{ a: Math.PI * 0.89,  l: 19, w: 4.5 }, { a: Math.PI * 0.84, l: 13, w: 3.7 },   { a: Math.PI * 0.80, l: 10, w: 3.1 }] }
      ];
      for (let i = 0; i < fingers.length; i++) {
        const f = fingers[i];
        drawLongBone(ctx, -2 * s, f.by * s, f.mx * s, f.my * s, 6.3 * s, 4.3 * s, 6.5 * s, tone);
        drawFingerChain(ctx, f.mx * s, f.my * s, f.segs, scale, tone);
      }
    } else {
      const tMcpX = -17 * s;
      const tMcpY = -16 * s;
      drawLongBone(ctx, -1 * s, -10.5 * s, tMcpX, tMcpY, 6.8 * s, 4.8 * s, 6.4 * s, tone);
      drawFingerChain(ctx, tMcpX, tMcpY, [
        { a: -Math.PI * 0.78, l: 17, w: 5.2 },
        { a: -Math.PI * 0.94, l: 12.5, w: 4.2 }
      ], scale, tone);

      const fingers = [
        { by: -6.2, mx: -35, my: -9.5, segs: [{ a: -Math.PI * 0.94, l: 23, w: 5.2 }, { a: Math.PI * 0.92, l: 16, w: 4.3 }, { a: Math.PI * 0.78, l: 11.5, w: 3.6 }] },
        { by: -1.0, mx: -37, my: -0.6, segs: [{ a: Math.PI * 0.96,  l: 25, w: 5.5 }, { a: Math.PI * 0.86, l: 17.5, w: 4.5 }, { a: Math.PI * 0.72, l: 12.5, w: 3.7 }] },
        { by: 4.5,  mx: -34, my: 7.4,  segs: [{ a: Math.PI * 0.91,  l: 22, w: 5.0 }, { a: Math.PI * 0.81, l: 15, w: 4.1 }, { a: Math.PI * 0.68, l: 11, w: 3.4 }] },
        { by: 9.6,  mx: -29, my: 13.8, segs: [{ a: Math.PI * 0.85,  l: 17.5, w: 4.4 }, { a: Math.PI * 0.75, l: 12, w: 3.6 }, { a: Math.PI * 0.64, l: 9.5, w: 3.0 }] }
      ];
      for (let i = 0; i < fingers.length; i++) {
        const f = fingers[i];
        drawLongBone(ctx, -2 * s, f.by * s, f.mx * s, f.my * s, 6.2 * s, 4.2 * s, 6.4 * s, tone);
        drawFingerChain(ctx, f.mx * s, f.my * s, f.segs, scale, tone);
      }
    }

    ctx.restore();
  }

  /**
   * Micro-grain minéral OLED subtil (supprime tout rendu plat numérique).
   */
  function paintSubtleMineralGrain(ctx, width, height) {
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    ctx.save();
    const count = Math.min(2400, Math.round((width * height) / 140));
    for (let i = 0; i < count; i++) {
      const gx = rand() * width;
      const gy = rand() * height;
      const lum = rand() > 0.5 ? 255 : 185;
      const a = 0.008 + rand() * 0.018;
      ctx.fillStyle = `rgba(${lum}, ${lum}, ${lum}, ${a.toFixed(3)})`;
      ctx.fillRect(gx, gy, 1, 1);
    }
    ctx.restore();
  }

  // Composition chorégraphiée sur 3 plans de profondeur (24 mains fidèles aux références)
  const HAND_LAYOUT = [
    // Plan 0 — Arrière-plan profond (relief subtil en retrait)
    { rx: 1.07, ry: 0.03, angle: 0.16,  scale: 0.64, pose: 'splayed',  flipY: false, plane: 0 },
    { rx: 1.05, ry: 0.15, angle: -0.10, scale: 0.62, pose: 'reaching', flipY: true,  plane: 0 },
    { rx: 1.08, ry: 0.28, angle: 0.20,  scale: 0.66, pose: 'arched',   flipY: false, plane: 0 },
    { rx: 1.06, ry: 0.41, angle: -0.15, scale: 0.65, pose: 'splayed',  flipY: true,  plane: 0 },
    { rx: 1.07, ry: 0.55, angle: 0.14,  scale: 0.64, pose: 'reaching', flipY: false, plane: 0 },
    { rx: 1.06, ry: 0.68, angle: -0.18, scale: 0.63, pose: 'arched',   flipY: true,  plane: 0 },
    { rx: 1.07, ry: 0.82, angle: 0.22,  scale: 0.66, pose: 'splayed',  flipY: false, plane: 0 },
    { rx: 1.05, ry: 0.94, angle: -0.12, scale: 0.64, pose: 'arched',   flipY: true,  plane: 0 },

    // Plan 1 — Plan intermédiaire (albâtre sculpté)
    { rx: 1.01, ry: 0.09, angle: 0.08,  scale: 0.72, pose: 'reaching', flipY: false, plane: 1 },
    { rx: 1.00, ry: 0.22, angle: -0.06, scale: 0.74, pose: 'splayed',  flipY: true,  plane: 1 },
    { rx: 1.02, ry: 0.34, angle: 0.16,  scale: 0.72, pose: 'arched',   flipY: false, plane: 1 },
    { rx: 1.01, ry: 0.47, angle: -0.12, scale: 0.74, pose: 'reaching', flipY: true,  plane: 1 },
    { rx: 1.00, ry: 0.61, angle: 0.12,  scale: 0.72, pose: 'splayed',  flipY: false, plane: 1 },
    { rx: 1.01, ry: 0.74, angle: -0.08, scale: 0.74, pose: 'arched',   flipY: true,  plane: 1 },
    { rx: 1.02, ry: 0.87, angle: 0.18,  scale: 0.72, pose: 'reaching', flipY: false, plane: 1 },
    { rx: 0.99, ry: 0.97, angle: -0.08, scale: 0.70, pose: 'splayed',  flipY: true,  plane: 1 },

    // Plan 2 — Premier plan héroïque (ivoire pur + ombres portées 3D + 2 mains qui pointent)
    { rx: 0.95, ry: 0.06, angle: 0.22,  scale: 0.84, pose: 'splayed',  flipY: false, plane: 2 },
    { rx: 0.92, ry: 0.16, angle: 0.14,  scale: 0.88, pose: 'reaching', flipY: false, plane: 2 },
    { rx: 0.95, ry: 0.26, angle: -0.05, scale: 0.82, pose: 'arched',   flipY: true,  plane: 2 },
    { rx: 0.87, ry: 0.37, angle: 0.05,  scale: 0.96, pose: 'pointing', flipY: false, plane: 2 },
    { rx: 0.93, ry: 0.50, angle: 0.18,  scale: 0.86, pose: 'arched',   flipY: false, plane: 2 },
    { rx: 0.91, ry: 0.62, angle: 0.24,  scale: 0.88, pose: 'splayed',  flipY: false, plane: 2 },
    { rx: 0.84, ry: 0.77, angle: 0.14,  scale: 1.00, pose: 'pointing', flipY: false, plane: 2 },
    { rx: 0.92, ry: 0.91, angle: 0.22,  scale: 0.84, pose: 'splayed',  flipY: false, plane: 2 }
  ];

  function createHandsArtwork(canvasEl) {
    let width = 0;
    let height = 0;
    let dpr = 2;
    let offscreen = null;
    let currentShiftX = 0;
    let currentShiftY = 0;

    function buildOffscreen() {
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width || 390));
      height = Math.max(560, Math.round(rect.height || 844));
      dpr = Math.min(3, Math.max(2, global.devicePixelRatio || 2));

      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);

      if (typeof document !== 'undefined') {
        offscreen = document.createElement('canvas');
        offscreen.width = canvasEl.width;
        offscreen.height = canvasEl.height;
      }

      const targetCtx = offscreen ? offscreen.getContext('2d') : canvasEl.getContext('2d');
      if (!targetCtx) return;

      targetCtx.save();
      targetCtx.scale(dpr, dpr);

      // 1. Base OLED profonde avec éclairage studio zénithal ultra-maîtrisé
      const baseGrad = targetCtx.createRadialGradient(
        width * 0.62, height * 0.34, 18,
        width * 0.48, height * 0.50, Math.max(width, height) * 0.86
      );
      baseGrad.addColorStop(0, '#0c0c10');
      baseGrad.addColorStop(0.42, '#060608');
      baseGrad.addColorStop(1, '#020203');
      targetCtx.fillStyle = baseGrad;
      targetCtx.fillRect(0, 0, width, height);

      // 2. Micro-grain minéral très fin pour une texture organique tactile
      paintSubtleMineralGrain(targetCtx, width, height);

      // 3. Gravure des 24 mains anatomiques sur 3 plans de profondeur
      const baseScale = Math.min(1.22, Math.max(0.76, width / 390));
      for (let i = 0; i < HAND_LAYOUT.length; i++) {
        const h = HAND_LAYOUT[i];
        drawSkeletalHand(targetCtx, {
          x: width * h.rx,
          y: height * h.ry,
          angle: h.angle,
          scale: h.scale * baseScale,
          pose: h.pose,
          flipY: h.flipY,
          plane: h.plane,
          armLen: 122
        });
      }

      // 4. Voile d'ombre OLED progressif à gauche pour détacher les emblèmes avec une netteté chirurgicale
      const leftGuard = targetCtx.createLinearGradient(0, 0, width * 0.62, 0);
      leftGuard.addColorStop(0, 'rgba(3, 3, 5, 0.96)');
      leftGuard.addColorStop(0.44, 'rgba(4, 4, 6, 0.72)');
      leftGuard.addColorStop(0.74, 'rgba(4, 4, 6, 0.16)');
      leftGuard.addColorStop(1, 'rgba(4, 4, 6, 0)');
      targetCtx.fillStyle = leftGuard;
      targetCtx.fillRect(0, 0, width * 0.64, height);

      // 5. Vignettage doux haut & bas (finition cinéma OLED flagship)
      const topVign = targetCtx.createLinearGradient(0, 0, 0, height * 0.12);
      topVign.addColorStop(0, 'rgba(2, 2, 3, 0.82)');
      topVign.addColorStop(1, 'rgba(2, 2, 3, 0)');
      targetCtx.fillStyle = topVign;
      targetCtx.fillRect(0, 0, width, height * 0.13);

      const botVign = targetCtx.createLinearGradient(0, height * 0.88, 0, height);
      botVign.addColorStop(0, 'rgba(2, 2, 3, 0)');
      botVign.addColorStop(1, 'rgba(2, 2, 3, 0.86)');
      targetCtx.fillStyle = botVign;
      targetCtx.fillRect(0, height * 0.87, width, height * 0.13);

      targetCtx.restore();
      paintFrame(0, 0);
    }

    function paintFrame(parallaxX, parallaxY) {
      if (!canvasEl || !offscreen) return;
      const ctx = canvasEl.getContext('2d');
      if (!ctx) return;

      currentShiftX = parallaxX || 0;
      currentShiftY = parallaxY || 0;

      ctx.save();
      ctx.fillStyle = OLED_BLACK;
      ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);
      ctx.drawImage(offscreen, Math.round(currentShiftX * dpr), Math.round(currentShiftY * dpr));
      ctx.restore();
    }

    return {
      resize: buildOffscreen,
      setParallax: paintFrame,
      getMetrics: () => ({ width, height, dpr, handCount: HAND_LAYOUT.length })
    };
  }

  global.MrosHandsArtwork = {
    create: createHandsArtwork,
    HAND_LAYOUT
  };
})(window);
