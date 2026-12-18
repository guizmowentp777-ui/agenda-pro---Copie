// ==========================================================================
// MY REALITY MOBILE OS — MOTEUR TACTILE DE VAGUE VERTICALE VERROUILLÉE (120 FPS)
// + SYNTHÉTISEUR AUDIO HORLOGER "TIC · TIC · TIC" HAUTE PRÉCISION
// Fidèle à la capture de référence :
//  1. La vague pointillée glisse UNIQUEMENT de haut en bas (axe X strictement
//     verrouillé : impossible de la déplacer vers la gauche ou la droite)
//  2. Sommet profondément ramené vers la gauche jusqu'à effleurer/toucher les
//     catégories + médaillon circulaire givré blotti contre la catégorie active
//  3. Les 10 catégories à gauche restent 100 % FIXES pendant le mouvement du doigt
//  4. Son mécanique horloger ultra-satisfaisant ("TIC · TIC · TIC") à chaque
//     franchissement de catégorie + déclic de confirmation au relâchement
// ==========================================================================
(function (global) {
  'use strict';

  const DEFAULT_CONFIG = {
    waveRadius: 132,      // Amplitude profonde vers la gauche (effleure les catégories)
    pullStrength: 34,     // Conservé pour compatibilité réglages
    pushStrength: 13,     // Dilatation subtile des repères sur l'arc (px)
    maxScale: 1.28,       // Grossissement des glyphes au sommet de la vague
    arcRadius: 86,        // Ouverture verticale de l'arc autour du pouce (px)
    springStiffness: 0.28,// Réactivité fluide 60/120 Hz
    springDamping: 0.74,  // Amortissement sans rebond parasite
    rowPitch: 50,         // Espacement vertical de base des catégories
    hapticsEnabled: true,
    soundEnabled: true
  };

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  // ========================================================================
  // SYNTHÉTISEUR AUDIO MÉCANIQUE PREMIUM ("TIC · TIC · TIC" HORLOGER)
  // Web Audio API pur · Latence ~0ms · Zéro fichier audio externe
  // ========================================================================
  function createTactileAudioEngine() {
    let ctx = null;
    let noiseBuffer = null;
    let lastTickMs = 0;

    function ensureContext() {
      const AudioCtor = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!ctx) {
        try {
          ctx = new AudioCtor();
        } catch (e) {
          return null;
        }
      }
      if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        try { ctx.resume().catch(() => { }); } catch (e) { }
      }
      if (ctx && !noiseBuffer && typeof ctx.createBuffer === 'function') {
        try {
          const sampleRate = ctx.sampleRate || 44100;
          const length = Math.max(128, Math.floor(sampleRate * 0.012));
          noiseBuffer = ctx.createBuffer(1, length, sampleRate);
          const ch = noiseBuffer.getChannelData(0);
          for (let i = 0; i < length; i++) {
            const env = Math.pow(1 - i / length, 2.2);
            ch[i] = (Math.random() * 2 - 1) * env;
          }
        } catch (e) { }
      }
      return ctx;
    }

    function unlock() {
      ensureContext();
    }

    function playTick(index, totalCount, isTouchStart) {
      const audio = ensureContext();
      if (!audio || typeof audio.createOscillator !== 'function') return false;

      const nowMs = (global.performance && typeof global.performance.now === 'function')
        ? global.performance.now()
        : Date.now();
      if (!isTouchStart && nowMs - lastTickMs < 18) return false;
      lastTickMs = nowMs;

      try {
        const t0 = audio.currentTime + 0.001;
        const count = Math.max(1, totalCount || 10);
        const norm = clamp((index || 0) / Math.max(1, count - 1), 0, 1);
        const volScale = isTouchStart ? 0.62 : 1.0;

        // Bus maître court anti-clipping
        const master = audio.createGain();
        master.gain.setValueAtTime(0.46 * volScale, t0);
        master.connect(audio.destination);

        // 1) TRANSITOIRE CÉRAMIQUE / SAPHIR (le "T" ultra-net et sec du TIC)
        if (noiseBuffer && typeof audio.createBufferSource === 'function' && typeof audio.createBiquadFilter === 'function') {
          const src = audio.createBufferSource();
          src.buffer = noiseBuffer;

          const bp = audio.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(4150 + norm * 920, t0);
          bp.Q.setValueAtTime(3.1, t0);

          const ng = audio.createGain();
          ng.gain.setValueAtTime(0.0001, t0);
          ng.gain.linearRampToValueAtTime(0.88, t0 + 0.0006);
          ng.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.0068);

          src.connect(bp);
          bp.connect(ng);
          ng.connect(master);
          src.start(t0);
          src.stop(t0 + 0.009);
        }

        // 2) CORPS MÉCANIQUE TITANE (couronne horlogère / cran cranté satisfaisant)
        const bodyOsc = audio.createOscillator();
        const bodyGain = audio.createGain();
        bodyOsc.type = 'triangle';
        const startHz = 1680 + norm * 340;
        bodyOsc.frequency.setValueAtTime(startHz, t0);
        bodyOsc.frequency.exponentialRampToValueAtTime(490 + norm * 95, t0 + 0.012);

        bodyGain.gain.setValueAtTime(0.0001, t0);
        bodyGain.gain.linearRampToValueAtTime(0.36, t0 + 0.0009);
        bodyGain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.0155);

        bodyOsc.connect(bodyGain);
        bodyGain.connect(master);
        bodyOsc.start(t0);
        bodyOsc.stop(t0 + 0.018);

        // 3) MICRO-IMPULSION GRAVE (donne la densité matérielle d'un bouton de précision)
        const thumpOsc = audio.createOscillator();
        const thumpGain = audio.createGain();
        thumpOsc.type = 'sine';
        thumpOsc.frequency.setValueAtTime(225 + norm * 24, t0);
        thumpOsc.frequency.exponentialRampToValueAtTime(88, t0 + 0.016);

        thumpGain.gain.setValueAtTime(0.0001, t0);
        thumpGain.gain.linearRampToValueAtTime(0.24, t0 + 0.0012);
        thumpGain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.019);

        thumpOsc.connect(thumpGain);
        thumpGain.connect(master);
        thumpOsc.start(t0);
        thumpOsc.stop(t0 + 0.022);

        return true;
      } catch (e) {
        return false;
      }
    }

    function playConfirm() {
      const audio = ensureContext();
      if (!audio || typeof audio.createOscillator !== 'function') return false;
      try {
        const t0 = audio.currentTime + 0.001;
        const master = audio.createGain();
        master.gain.setValueAtTime(0.42, t0);
        master.connect(audio.destination);

        // Double impulsion mécanique précise (verrouillage + cristal discret)
        const osc1 = audio.createOscillator();
        const g1 = audio.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(1420, t0);
        osc1.frequency.exponentialRampToValueAtTime(620, t0 + 0.014);
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.linearRampToValueAtTime(0.34, t0 + 0.001);
        g1.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.018);
        osc1.connect(g1);
        g1.connect(master);
        osc1.start(t0);
        osc1.stop(t0 + 0.02);

        const osc2 = audio.createOscillator();
        const g2 = audio.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(2180, t0 + 0.022);
        osc2.frequency.exponentialRampToValueAtTime(1320, t0 + 0.056);
        g2.gain.setValueAtTime(0.0001, t0 + 0.022);
        g2.gain.linearRampToValueAtTime(0.2, t0 + 0.024);
        g2.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.062);
        osc2.connect(g2);
        g2.connect(master);
        osc2.start(t0 + 0.022);
        osc2.stop(t0 + 0.066);

        return true;
      } catch (e) {
        return false;
      }
    }

    return { unlock, playTick, playConfirm };
  }

  /**
   * Fonction pure conservée pour compatibilité tests & paramètres.
   */
  function computeWaveFrame(appsCount, focalIndexFloat, rowYPositions, focalY, cfg) {
    const sigma = Math.max(40, (cfg && cfg.waveRadius) || DEFAULT_CONFIG.waveRadius);
    const twoSigmaSq = 2 * sigma * sigma;
    const pullMax = cfg && cfg.pullStrength != null ? cfg.pullStrength : DEFAULT_CONFIG.pullStrength;
    const pushMax = cfg && cfg.pushStrength != null ? cfg.pushStrength : DEFAULT_CONFIG.pushStrength;
    const maxScale = cfg && cfg.maxScale != null ? cfg.maxScale : DEFAULT_CONFIG.maxScale;

    let closestIdx = 0;
    let closestAbsDy = Infinity;
    const items = new Array(appsCount);

    for (let i = 0; i < appsCount; i++) {
      const baseY = rowYPositions[i];
      const dy = baseY - focalY;
      const absDy = Math.abs(dy);
      if (absDy < closestAbsDy) {
        closestAbsDy = absDy;
        closestIdx = i;
      }

      const w = Math.exp(-(dy * dy) / twoSigmaSq);
      const dx = w * pullMax;
      const normDy = dy / sigma;
      const pushY = normDy * Math.exp(-(normDy * normDy) * 0.72) * pushMax;
      const scale = 1 + w * (maxScale - 1);
      const opacity = 0.44 + 0.56 * w;

      items[i] = { index: i, dy, weight: w, dx, pushY, scale, opacity };
    }

    return { closestIdx, closestAbsDy, focalIndexFloat, items };
  }

  /**
   * Calcule la géométrie exacte de la vague pointillée verticale verrouillée sur X :
   * - fixedAnchorX est STRICTEMENT FIXE (aucun déplacement gauche/droite avec le doigt)
   * - Le sommet de la vague plonge profondément vers la gauche jusqu'aux catégories
   */
  function computeFixedVerticalWave(nodes, fixedAnchorX, thumbY, waveIntensity, cfg, overrideBulgeAmp) {
    const wi = clamp(waveIntensity, 0, 1);
    const arcSpan = clamp((cfg && cfg.arcRadius) || DEFAULT_CONFIG.arcRadius, 56, 128);
    const sigma = arcSpan * 0.78;
    const twoSigmaSq = 2 * sigma * sigma;
    const bulgeAmp = overrideBulgeAmp != null
      ? overrideBulgeAmp
      : clamp((cfg && cfg.waveRadius) || DEFAULT_CONFIG.waveRadius, 88, 175);
    const spreadAmp = clamp((cfg && cfg.pushStrength) || DEFAULT_CONFIG.pushStrength, 4, 24) * 0.8;
    const maxGlyphScale = clamp((cfg && cfg.maxScale) || DEFAULT_CONFIG.maxScale, 1.08, 1.45);

    const out = new Array(nodes.length);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const dy = n.baseY - thumbY;
      const bell = Math.exp(-(dy * dy) / twoSigmaSq);
      const normDy = dy / sigma;
      const spreadY = normDy * Math.exp(-(normDy * normDy) * 0.68) * spreadAmp * wi;

      // X dépend UNIQUEMENT de fixedAnchorX et de la distance verticale dy (JAMAIS de clientX)
      const x = fixedAnchorX - bell * bulgeAmp * wi;
      const y = n.baseY + spreadY;
      const scale = 1 + bell * (maxGlyphScale - 1) * wi;
      const opacity = n.isMajor
        ? (0.34 + 0.66 * bell) * (0.4 + 0.6 * wi)
        : (0.24 + 0.64 * bell) * wi;

      out[i] = { x, y, bell, scale, opacity };
    }

    return {
      anchorX: fixedAnchorX,
      crestX: fixedAnchorX - bulgeAmp * wi,
      crestY: thumbY,
      bulgeAmp,
      points: out
    };
  }

  function createThumbWaveEngine(options) {
    const launcherEl = options.launcherEl;
    const viewportEl = options.viewportEl;
    const trackEl = options.trackEl;
    const thumbZoneEl = options.thumbZoneEl;
    const thumbArcEl = options.thumbArcEl;
    const waveAuraEl = options.waveAuraEl;
    const magnifierEl = options.magnifierEl;
    const magGlyphEl = options.magGlyphEl;
    const magLabelEl = options.magLabelEl;
    const confirmBurstEl = options.confirmBurstEl;
    const idleRailEl = options.idleRailEl;
    const onSelectApp = options.onSelectApp;
    const onFocusChange = options.onFocusChange;
    const onParallax = options.onParallax;
    const onFpsUpdate = options.onFpsUpdate;

    const audio = createTactileAudioEngine();

    let config = Object.assign({}, DEFAULT_CONFIG, options.config || {});
    let apps = [];
    let rowEls = [];
    let arcNodes = [];   // { el, baseY, isMajor, appIdx }
    let railDotEls = [];
    let rowFixedY = [];

    const state = {
      scrubbing: false,
      pointerId: null,
      pointerSource: 'none',
      startX: 0,
      startY: 0,
      movedPx: 0,
      thumbY: 0,
      smoothThumbY: 0,
      velThumbY: 0,
      waveIntensity: 0,
      targetWaveIntensity: 0,
      focusedIndex: 0,
      lastHapticIndex: -1,
      confirming: false,
      cancelled: false,
      rowOpacities: [],
      lastAnchorX: 0,
      lastCrestX: 0,
      lastScreenCrestX: 0,
      tickCount: 0,
      rafId: 0,
      lastFrameTs: 0,
      fpsFrames: 0,
      fpsAccum: 0,
      currentFps: 60
    };

    function vibrate(pattern) {
      if (!config.hapticsEnabled) return;
      try {
        if (global.navigator && typeof global.navigator.vibrate === 'function') {
          global.navigator.vibrate(pattern);
        }
      } catch (e) { }
    }

    function triggerCategoryDetent(idx, isTouchStart) {
      vibrate(isTouchStart ? 5 : 7);
      if (config.soundEnabled !== false) {
        audio.playTick(idx, apps.length, isTouchStart);
      }
      state.tickCount += 1;
    }

    function getViewportMetrics() {
      const vpRect = viewportEl ? viewportEl.getBoundingClientRect() : { top: 210, height: 580, left: 0, width: 390 };
      const tzRect = thumbZoneEl ? thumbZoneEl.getBoundingClientRect() : { top: 34, height: 780, left: 187, width: 203 };
      return { vpRect, tzRect };
    }

    // Calcule l'ancrage X fixe et la profondeur de la vague pour qu'elle vienne
    // quasiment toucher / effleurer les catégories de gauche (fidèle à la photo)
    function computeFixedHorizontalMetrics(vpRect, tzRect) {
      const screenW = Math.max(320, vpRect.width || 390);
      // Queue droite de la vague au-dessus des mains (env. 79% de la largeur écran)
      const screenAnchorX = screenW * 0.79;
      // Sommet gauche de la vague pointillée : plonge jusqu'à ~45% de l'écran
      // (soit ~175px sur un écran 390px — effleure & touche le bord droit des catégories !)
      const targetScreenCrestX = clamp(screenW * 0.45, 152, 198);
      const bulgeAmp = Math.max(92, screenAnchorX - targetScreenCrestX);
      const localAnchorX = screenAnchorX - tzRect.left;
      return { localAnchorX, bulgeAmp, screenAnchorX, targetScreenCrestX };
    }

    function computeFixedRowPositions(vpHeight) {
      const n = Math.max(1, apps.length);
      const maxPitch = config.rowPitch || 50;
      const pitch = Math.min(maxPitch, Math.max(38, Math.floor((vpHeight - 10) / n)));
      const totalH = n * pitch;
      const topPad = Math.max(4, Math.floor((vpHeight - totalH) * 0.42));
      const ys = new Array(apps.length);
      for (let i = 0; i < apps.length; i++) {
        ys[i] = topPad + i * pitch;
      }
      return { ys, pitch };
    }

    function getRibbonBounds(vpRect, tzRect) {
      const { ys, pitch } = computeFixedRowPositions(vpRect.height);
      if (!ys.length) {
        return { top: 96, bottom: Math.max(200, tzRect.height - 96), ys, pitch };
      }
      const firstCenter = (vpRect.top - tzRect.top) + ys[0] + pitch * 0.5;
      const lastCenter = (vpRect.top - tzRect.top) + ys[ys.length - 1] + pitch * 0.5;
      const top = clamp(firstCenter, 46, tzRect.height * 0.45);
      const bottom = clamp(lastCenter, top + 140, tzRect.height - 34);
      return { top, bottom, ys, pitch };
    }

    function buildArcAndRail() {
      arcNodes = [];
      if (thumbArcEl && apps.length) {
        // 10 repères numérotés (01..10) reliés par 3 points lumineux très rapprochés
        // pour dessiner exactement la vague pointillée continue de la photo de référence
        const parts = [];
        const SUB_TICKS = 3;
        for (let i = 0; i < apps.length; i++) {
          const app = apps[i];
          const label = app.idx || app.shortChar || String(i + 1).padStart(2, '0');
          parts.push(`<span class="mros-arc-glyph is-major" data-arc-app="${i}">${label}</span>`);
          if (i < apps.length - 1) {
            for (let s = 0; s < SUB_TICKS; s++) {
              parts.push(`<span class="mros-arc-glyph is-tick" aria-hidden="true">•</span>`);
            }
          }
        }
        thumbArcEl.innerHTML = parts.join('');
        const els = Array.from(thumbArcEl.querySelectorAll('.mros-arc-glyph'));
        arcNodes = els.map(el => ({
          el,
          baseY: 0,
          isMajor: el.classList.contains('is-major'),
          appIdx: el.hasAttribute('data-arc-app') ? parseInt(el.getAttribute('data-arc-app'), 10) : -1
        }));
      }

      if (idleRailEl) {
        idleRailEl.innerHTML = apps.map((_, i) => (
          `<span class="mros-rail-dot ${i === state.focusedIndex ? 'is-current' : ''}" data-rail-idx="${i}"></span>`
        )).join('');
        railDotEls = Array.from(idleRailEl.querySelectorAll('.mros-rail-dot'));
      }
    }

    function updateMagnifierVisual(idx) {
      const app = apps[idx];
      if (!app) return;
      if (magGlyphEl) {
        magGlyphEl.textContent = app.idx || app.shortChar || String(idx + 1).padStart(2, '0');
      }
      if (magLabelEl) {
        magLabelEl.textContent = app.label;
      }
      for (let i = 0; i < railDotEls.length; i++) {
        railDotEls[i].classList.toggle('is-current', i === idx);
      }
    }

    function applyFixedLeftLayout() {
      const { vpRect, tzRect } = getViewportMetrics();
      const { top, bottom, ys } = getRibbonBounds(vpRect, tzRect);
      const horiz = computeFixedHorizontalMetrics(vpRect, tzRect);
      rowFixedY = ys;

      // Les catégories de gauche restent STRICTEMENT FIXES (x=0, y fixe, scale=1)
      for (let i = 0; i < apps.length; i++) {
        const y = ys[i] || 0;
        if (state.rowOpacities[i] == null) state.rowOpacities[i] = 1;
        if (rowEls[i]) {
          rowEls[i].style.transform = `translate3d(0px, ${y.toFixed(1)}px, 0)`;
          rowEls[i].style.opacity = state.rowOpacities[i].toFixed(3);
          if (!state.scrubbing) rowEls[i].classList.remove('is-focused');
        }
      }

      const countMinus1 = Math.max(1, arcNodes.length - 1);
      for (let j = 0; j < arcNodes.length; j++) {
        arcNodes[j].baseY = top + (j / countMinus1) * (bottom - top);
      }

      state.lastAnchorX = horiz.localAnchorX;
      state.lastCrestX = horiz.localAnchorX;
      state.lastScreenCrestX = horiz.screenAnchorX;
      if (!state.scrubbing && state.waveIntensity < 0.01) {
        for (let j = 0; j < arcNodes.length; j++) {
          const n = arcNodes[j];
          n.el.style.transform = `translate3d(${horiz.localAnchorX.toFixed(1)}px, ${n.baseY.toFixed(1)}px, 0) scale(1)`;
          n.el.style.opacity = '0';
          n.el.classList.remove('is-active');
        }
      }
    }

    function setApps(appList, elements) {
      apps = Array.isArray(appList) ? appList : [];
      rowEls = Array.isArray(elements) ? elements : [];
      state.rowOpacities = apps.map(() => 1);
      buildArcAndRail();
      applyFixedLeftLayout();
    }

    function ensureLoop() {
      if (state.rafId) return;
      state.lastFrameTs = performance.now();
      state.rafId = global.requestAnimationFrame(tick);
    }

    function tick(now) {
      state.rafId = 0;
      const rawDt = Math.max(1, Math.min(40, now - state.lastFrameTs));
      state.lastFrameTs = now;
      const dtFactor = rawDt / 16.6667;

      state.fpsFrames += 1;
      state.fpsAccum += rawDt;
      if (state.fpsAccum >= 450) {
        state.currentFps = Math.round((state.fpsFrames * 1000) / state.fpsAccum);
        state.fpsFrames = 0;
        state.fpsAccum = 0;
        if (typeof onFpsUpdate === 'function') onFpsUpdate(state.currentFps);
      }

      const { vpRect, tzRect } = getViewportMetrics();
      const { top: ribTop, bottom: ribBottom, ys } = getRibbonBounds(vpRect, tzRect);
      const horiz = computeFixedHorizontalMetrics(vpRect, tzRect);
      rowFixedY = ys;

      const countMinus1 = Math.max(1, arcNodes.length - 1);
      for (let j = 0; j < arcNodes.length; j++) {
        arcNodes[j].baseY = ribTop + (j / countMinus1) * (ribBottom - ribTop);
      }

      // Lissage exponentiel UNIQUEMENT sur l'axe vertical Y (l'axe X est STRICTEMENT VERROUILLÉ)
      const alphaY = 1 - Math.pow(1 - 0.38, dtFactor);
      const alphaWave = 1 - Math.pow(1 - 0.28, dtFactor);
      const alphaOp = 1 - Math.pow(1 - 0.24, dtFactor);

      const prevSmoothY = state.smoothThumbY;
      state.smoothThumbY += (state.thumbY - state.smoothThumbY) * alphaY;
      state.velThumbY = (state.smoothThumbY - prevSmoothY) / Math.max(0.25, dtFactor);
      state.waveIntensity += (state.targetWaveIntensity - state.waveIntensity) * alphaWave;

      const wi = state.waveIntensity;
      const localY = clamp(state.smoothThumbY - tzRect.top, ribTop, ribBottom);

      // Mapping vertical direct sur les 10 catégories fixes de gauche + son TIC TIC TIC
      if (state.scrubbing && apps.length > 0) {
        const norm = clamp((localY - ribTop) / Math.max(1, ribBottom - ribTop), 0, 1);
        const nextIdx = clamp(Math.round(norm * (apps.length - 1)), 0, apps.length - 1);
        if (nextIdx !== state.focusedIndex) {
          state.focusedIndex = nextIdx;
          updateMagnifierVisual(nextIdx);
          if (state.lastHapticIndex !== nextIdx) {
            state.lastHapticIndex = nextIdx;
            triggerCategoryDetent(nextIdx, false);
          }
          if (typeof onFocusChange === 'function') {
            onFocusChange(apps[nextIdx], nextIdx);
          }
        }
      }

      // 1) CATÉGORIES DE GAUCHE : 100 % FIXES EN POSITION (0 px X, 0 px décalage Y)
      let maxMotion = Math.abs(state.targetWaveIntensity - wi) + Math.abs(state.thumbY - state.smoothThumbY) * 0.04;
      for (let i = 0; i < apps.length; i++) {
        const isFocused = state.scrubbing && i === state.focusedIndex;
        const distIdx = Math.abs(i - state.focusedIndex);
        const targetOp = state.scrubbing
          ? (isFocused ? 1 : clamp(0.46 + Math.exp(-(distIdx * distIdx) / 5.5) * 0.34, 0.44, 0.85))
          : 1;

        const curOp = state.rowOpacities[i] != null ? state.rowOpacities[i] : 1;
        const nextOp = curOp + (targetOp - curOp) * alphaOp;
        state.rowOpacities[i] = nextOp;
        maxMotion = Math.max(maxMotion, Math.abs(targetOp - nextOp));

        const rowEl = rowEls[i];
        if (rowEl) {
          const fy = rowFixedY[i] || 0;
          rowEl.style.transform = `translate3d(0px, ${fy.toFixed(1)}px, 0)`;
          rowEl.style.opacity = nextOp.toFixed(3);
          rowEl.classList.toggle('is-focused', isFocused);
        }
      }

      // 2) VAGUE POINTILLÉE VERTICALE : AXE X VERROUILLÉ, PLONGE JUSQU'AUX CATÉGORIES
      state.lastAnchorX = horiz.localAnchorX;

      if (wi > 0.008) {
        const waveGeom = computeFixedVerticalWave(arcNodes, horiz.localAnchorX, localY, wi, config, horiz.bulgeAmp);
        state.lastCrestX = waveGeom.crestX;
        state.lastScreenCrestX = tzRect.left + waveGeom.crestX;

        for (let j = 0; j < arcNodes.length; j++) {
          const n = arcNodes[j];
          const pt = waveGeom.points[j];
          n.el.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) scale(${pt.scale.toFixed(3)})`;
          n.el.style.opacity = pt.opacity.toFixed(3);
          n.el.classList.toggle('is-active', n.isMajor && n.appIdx === state.focusedIndex);
        }

        // Halo spéculaire verrouillé sur l'axe vertical
        if (waveAuraEl) {
          const auraX = horiz.localAnchorX - waveGeom.bulgeAmp * 0.45 * wi;
          const stretchY = clamp(1 + Math.abs(state.velThumbY) * 0.01, 1, 1.14);
          waveAuraEl.style.transform = `translate3d(${auraX.toFixed(1)}px, ${localY.toFixed(1)}px, 0) scale(${(0.84 + 0.16 * wi).toFixed(3)}, ${(stretchY * (0.84 + 0.16 * wi)).toFixed(3)})`;
        }

        // Médaillon circulaire givré collé au creux gauche de la vague (effleure les catégories)
        if (magnifierEl) {
          const magX = waveGeom.crestX - 28;
          const magY = clamp(localY, 34, tzRect.height - 34);
          magnifierEl.style.transform = `translate3d(${magX.toFixed(1)}px, ${magY.toFixed(1)}px, 0) scale(${(0.86 + 0.14 * wi).toFixed(3)})`;
        }

        if (typeof onParallax === 'function') {
          const normCentered = ((localY - ribTop) / Math.max(1, ribBottom - ribTop)) - 0.5;
          onParallax(0, -normCentered * 4.5 * wi);
        }
      } else {
        for (let j = 0; j < arcNodes.length; j++) {
          arcNodes[j].el.style.opacity = '0';
          arcNodes[j].el.classList.remove('is-active');
        }
        if (typeof onParallax === 'function') onParallax(0, 0);
      }

      if (state.scrubbing || maxMotion > 0.004 || wi > 0.008) {
        state.rafId = global.requestAnimationFrame(tick);
      }
    }

    function beginScrub(clientX, clientY, pointerId, source) {
      if (state.confirming || !apps.length) return;
      audio.unlock();

      state.scrubbing = true;
      state.cancelled = false;
      state.pointerId = pointerId;
      state.pointerSource = source;
      state.startX = clientX;
      state.startY = clientY;
      state.movedPx = 0;
      state.thumbY = clientY;
      state.smoothThumbY = clientY;
      state.targetWaveIntensity = 1;

      if (launcherEl) launcherEl.classList.add('is-scrubbing');

      const { vpRect, tzRect } = getViewportMetrics();
      const { top: ribTop, bottom: ribBottom } = getRibbonBounds(vpRect, tzRect);
      const localY = clamp(clientY - tzRect.top, ribTop, ribBottom);
      const norm = clamp((localY - ribTop) / Math.max(1, ribBottom - ribTop), 0, 1);
      state.focusedIndex = clamp(Math.round(norm * (apps.length - 1)), 0, apps.length - 1);
      state.lastHapticIndex = state.focusedIndex;
      updateMagnifierVisual(state.focusedIndex);
      if (typeof onFocusChange === 'function' && apps[state.focusedIndex]) {
        onFocusChange(apps[state.focusedIndex], state.focusedIndex);
      }
      triggerCategoryDetent(state.focusedIndex, true);
      ensureLoop();
    }

    function moveScrub(clientX, clientY) {
      if (!state.scrubbing) return;
      state.movedPx = Math.max(state.movedPx, Math.abs(clientY - state.startY));
      state.thumbY = clientY;
      ensureLoop();
    }

    function fireConfirmationAndOpen(appIndex, releaseY) {
      const app = apps[appIndex];
      if (!app) return;
      state.confirming = true;
      vibrate([8, 18, 10]);
      if (config.soundEnabled !== false) {
        audio.playConfirm();
      }

      if (confirmBurstEl && thumbZoneEl) {
        const tzRect = thumbZoneEl.getBoundingClientRect();
        const bx = state.lastCrestX != null ? state.lastCrestX : 0;
        const by = clamp((releaseY || state.smoothThumbY) - tzRect.top, 24, tzRect.height - 24);
        confirmBurstEl.style.setProperty('--bx', `${bx.toFixed(1)}px`);
        confirmBurstEl.style.setProperty('--by', `${by.toFixed(1)}px`);
        confirmBurstEl.classList.remove('is-firing');
        void confirmBurstEl.offsetWidth;
        confirmBurstEl.classList.add('is-firing');
      }

      const targetRow = rowEls[appIndex];
      if (targetRow) targetRow.classList.add('is-confirming');

      setTimeout(() => {
        if (targetRow) targetRow.classList.remove('is-confirming');
        state.confirming = false;
        if (typeof onSelectApp === 'function') onSelectApp(app, appIndex);
      }, 175);
    }

    function endScrub(clientX, clientY, cancelled) {
      if (!state.scrubbing) return;
      const selectedIdx = state.focusedIndex;
      const wasCancelled = !!cancelled || state.cancelled;

      state.scrubbing = false;
      state.pointerId = null;
      state.targetWaveIntensity = 0;

      if (launcherEl) launcherEl.classList.remove('is-scrubbing');
      ensureLoop();

      if (!wasCancelled && apps[selectedIdx]) {
        fireConfirmationAndOpen(selectedIdx, clientY);
      }
    }

    // ---------- ÉCOUTEURS TACTILES & POINTEUR UNIFIÉS ----------
    function onZonePointerDown(ev) {
      if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
      ev.preventDefault();
      try {
        if (thumbZoneEl.setPointerCapture && ev.pointerId != null) {
          thumbZoneEl.setPointerCapture(ev.pointerId);
        }
      } catch (e) { }
      beginScrub(ev.clientX, ev.clientY, ev.pointerId, 'zone');
    }

    function onZonePointerMove(ev) {
      if (!state.scrubbing) return;
      if (state.pointerId != null && ev.pointerId !== state.pointerId) return;
      ev.preventDefault();
      moveScrub(ev.clientX, ev.clientY);
    }

    function onZonePointerUp(ev) {
      if (!state.scrubbing) return;
      if (state.pointerId != null && ev.pointerId !== state.pointerId) return;
      ev.preventDefault();
      try {
        if (thumbZoneEl.releasePointerCapture && ev.pointerId != null) {
          thumbZoneEl.releasePointerCapture(ev.pointerId);
        }
      } catch (e) { }
      endScrub(ev.clientX, ev.clientY, false);
    }

    function onZonePointerCancel(ev) {
      if (!state.scrubbing) return;
      endScrub(ev.clientX || 0, ev.clientY || 0, true);
    }

    // Tap direct ou glisser vertical sur une catégorie à gauche
    let rowDrag = null;
    function onTrackPointerDown(ev) {
      const row = ev.target && ev.target.closest ? ev.target.closest('.mros-app-row[data-app-idx]') : null;
      if (!row) return;
      if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
      audio.unlock();
      const idx = parseInt(row.getAttribute('data-app-idx'), 10);
      rowDrag = {
        idx,
        pointerId: ev.pointerId,
        startY: ev.clientY,
        promoted: false
      };
    }

    function onWindowPointerMove(ev) {
      if (!rowDrag) return;
      if (rowDrag.pointerId != null && ev.pointerId !== rowDrag.pointerId) return;
      const dy = Math.abs(ev.clientY - rowDrag.startY);
      if (!rowDrag.promoted && dy > 10) {
        rowDrag.promoted = true;
        beginScrub(ev.clientX, ev.clientY, ev.pointerId, 'row');
      } else if (rowDrag.promoted) {
        moveScrub(ev.clientX, ev.clientY);
      }
    }

    function onWindowPointerUp(ev) {
      if (!rowDrag) return;
      if (rowDrag.pointerId != null && ev.pointerId !== rowDrag.pointerId) return;
      const d = rowDrag;
      rowDrag = null;
      if (d.promoted) {
        endScrub(ev.clientX, ev.clientY, false);
      } else if (!state.confirming && apps[d.idx]) {
        state.focusedIndex = d.idx;
        updateMagnifierVisual(d.idx);
        fireConfirmationAndOpen(d.idx, ev.clientY);
      }
    }

    if (thumbZoneEl) {
      thumbZoneEl.addEventListener('pointerdown', onZonePointerDown, { passive: false });
      thumbZoneEl.addEventListener('pointermove', onZonePointerMove, { passive: false });
      thumbZoneEl.addEventListener('pointerup', onZonePointerUp, { passive: false });
      thumbZoneEl.addEventListener('pointercancel', onZonePointerCancel);
    }
    if (trackEl) {
      trackEl.addEventListener('pointerdown', onTrackPointerDown);
    }
    if (global.addEventListener) {
      global.addEventListener('pointermove', onWindowPointerMove);
      global.addEventListener('pointerup', onWindowPointerUp);
      global.addEventListener('pointercancel', () => { rowDrag = null; });
    }

    function setConfig(partial) {
      config = Object.assign({}, config, partial || {});
      applyFixedLeftLayout();
      ensureLoop();
    }

    function resetToRest() {
      state.scrubbing = false;
      state.confirming = false;
      state.targetWaveIntensity = 0;
      if (launcherEl) launcherEl.classList.remove('is-scrubbing');
      applyFixedLeftLayout();
      ensureLoop();
    }

    // Coupe net la boucle rAF du Home pendant la transition paysage 1.0s (0 saccade)
    function freezeForTransition() {
      if (state.rafId && typeof global.cancelAnimationFrame === 'function') {
        global.cancelAnimationFrame(state.rafId);
      }
      state.rafId = 0;
      state.scrubbing = false;
      state.confirming = false;
      state.waveIntensity = 0;
      state.targetWaveIntensity = 0;
      if (launcherEl) launcherEl.classList.remove('is-scrubbing');
    }

    return {
      setApps,
      setConfig,
      getConfig: () => Object.assign({}, config),
      resetToRest,
      freezeForTransition,
      resize: applyFixedLeftLayout,
      beginScrub,
      moveScrub,
      endScrub,
      playTestTick: idx => triggerCategoryDetent(idx || 0, false),
      getState: () => ({
        scrubbing: state.scrubbing,
        focusedIndex: state.focusedIndex,
        fps: state.currentFps,
        waveIntensity: state.waveIntensity,
        anchorX: state.lastAnchorX,
        crestX: state.lastCrestX,
        screenCrestX: state.lastScreenCrestX,
        tickCount: state.tickCount,
        rowFixedY: rowFixedY.slice()
      })
    };
  }

  global.MrosThumbWave = {
    DEFAULT_CONFIG,
    computeWaveFrame,
    computeFixedVerticalWave,
    createTactileAudioEngine,
    create: createThumbWaveEngine
  };
})(window);
