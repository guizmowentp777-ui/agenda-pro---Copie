// ==========================================================================
// MY REALITY MOBILE OS v3 — LANCEUR PRINCIPAL (EMBLÈMES CORPORATE PC 01–10)
// - Reprend EXACTEMENT les logos, numéros 01–10 avec barre verticale dorée
//   champagne, titres et sous-titres de la barre supérieure de l'Agenda PC :
//   01 Agenda · 02 Cockpit · 03 Projets & Workflows · 04 Notes ·
//   05 Développement Pro · 06 To-Do Liste · 07 Analytics · 08 Outils ·
//   09 Logiciels · 10 Paramètres
// - Intégré directement sur le fond noir profond #080808 + mains squelettiques
//   blanches + moteur tactile de vague magnétique 120 FPS (sélection au relâchement)
// ==========================================================================
(function (global) {
  'use strict';

  const DAYS_FR = ['DIMANCHE', 'LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI'];
  const MONTHS_FR = ['JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DÉCEMBRE'];

  const APPS_CATALOG = [
    { id: 'agenda',    idx: '01', shortChar: '01', label: 'Agenda',              icon: 'agenda',    subtitle: 'Calendrier & Créneaux' },
    { id: 'cockpit',   idx: '02', shortChar: '02', label: 'Cockpit',             icon: 'cockpit',   subtitle: 'Direction du Jour' },
    { id: 'projects',  idx: '03', shortChar: '03', label: 'Projets & Workflows', icon: 'projects',  subtitle: 'Portefeuille & Plans' },
    { id: 'notes',     idx: '04', shortChar: '04', label: 'Notes',               icon: 'notes',     subtitle: 'Archives & Dossiers' },
    { id: 'devperso',  idx: '05', shortChar: '05', label: 'Développement Pro',   icon: 'devperso',  subtitle: 'Maîtrise & Discipline' },
    { id: 'todo',      idx: '06', shortChar: '06', label: 'To-Do Liste',         icon: 'todo',      subtitle: 'Tâches & Priorités' },
    { id: 'analytics', idx: '07', shortChar: '07', label: 'Analytics',           icon: 'analytics', subtitle: 'Indicateurs & Bilans' },
    { id: 'outils',    idx: '08', shortChar: '08', label: 'Outils',              icon: 'outils',    subtitle: 'Focus, Dépenses & Sport' },
    { id: 'logiciels', idx: '09', shortChar: '09', label: 'Logiciels',           icon: 'logiciels', subtitle: 'Mon Bot IA & Applications' },
    { id: 'settings',  idx: '10', shortChar: '10', label: 'Paramètres',          icon: 'settings',  subtitle: 'Local, USB & Tactile' }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createLauncherUI(options) {
    const store = options.store;
    const onOpenModule = options.onOpenModule;
    const onFpsUpdate = options.onFpsUpdate;

    const launcherEl = document.getElementById('mrosLauncherView');
    const handsCanvas = document.getElementById('mrosHandsCanvas');
    const viewportEl = document.getElementById('mrosAppListViewport');
    const trackEl = document.getElementById('mrosAppListTrack');
    const thumbZoneEl = document.getElementById('mrosThumbZone');
    const thumbArcEl = document.getElementById('mrosThumbArc');
    const waveAuraEl = document.getElementById('mrosThumbWaveAura');
    const magnifierEl = document.getElementById('mrosThumbMagnifier');
    const magGlyphEl = document.getElementById('mrosMagGlyph');
    const magLabelEl = document.getElementById('mrosMagLabel');
    const confirmBurstEl = document.getElementById('mrosConfirmBurst');
    const idleRailEl = document.getElementById('mrosIdleIndexRail');
    const hintEl = document.getElementById('mrosLauncherHint');

    const vhLeftEl = document.getElementById('mrosVhMetaLeft');
    const vhDayEl = document.getElementById('mrosVhDay');
    const vhRightEl = document.getElementById('mrosVhMetaRight');
    const sbClockEl = document.getElementById('mrosSbClock');
    const sbTasksPillEl = document.getElementById('mrosSbTasksPill');

    let artwork = null;
    let waveEngine = null;
    let rowEls = [];

    function getLiveBadgeForApp(appId) {
      const stats = store.getQuickStats();
      switch (appId) {
        case 'agenda':    return stats.todayEvents > 0 ? String(stats.todayEvents) : '';
        case 'cockpit':   return `${stats.victoriesDone}/3`;
        case 'projects':  return `${stats.projectProgress}%`;
        case 'notes':     return String(stats.notesCount);
        case 'devperso':  return `${stats.habitTodayPct}%`;
        case 'todo':      return stats.openTodos > 0 ? String(stats.openTodos) : '';
        case 'analytics': return `${stats.globalScore}%`;
        case 'outils':    return `${stats.focusMinutesToday}m`;
        case 'logiciels': return 'IA';
        case 'settings':  return 'USB';
        default:          return '';
      }
    }

    function updateClockAndHeader() {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      if (sbClockEl) sbClockEl.textContent = `${hh}:${mm}`;

      const hour = now.getHours();
      const period = hour < 12 ? 'MATIN' : (hour < 18 ? 'APRÈS-MIDI' : 'SOIRÉE');
      const dayName = DAYS_FR[now.getDay()];
      const monthName = MONTHS_FR[now.getMonth()];
      const stats = store.getQuickStats();

      if (vhLeftEl) vhLeftEl.textContent = `${period} · ${hh}:${mm} · MY REALITY`;
      if (vhDayEl) vhDayEl.textContent = `C'EST ${dayName}`;
      if (vhRightEl) {
        vhRightEl.textContent = `${now.getDate()} ${monthName} ${now.getFullYear()} · ${stats.victoriesDone}/3 VICTOIRES · ${stats.habitTodayPct}% RITUELS`;
      }
      if (sbTasksPillEl) sbTasksPillEl.textContent = String(stats.openTodos);
    }

    function renderAppRows() {
      if (!trackEl) return;
      trackEl.innerHTML = APPS_CATALOG.map((app, idx) => {
        const badge = getLiveBadgeForApp(app.id);
        const iconSvg = global.MrosIcons.get(app.icon);
        return `
          <button type="button" class="mros-app-row mros-corp-row" data-app-id="${app.id}" data-app-idx="${idx}" role="option" aria-label="${esc(app.label)}">
            <span class="mros-corp-emblem" aria-hidden="true">
              ${iconSvg}
            </span>
            <span class="mros-corp-meta">
              <span class="mros-corp-head">
                <span class="mros-corp-index">${esc(app.idx)}</span>
                <span class="mros-corp-title">${esc(app.label)}</span>
                ${badge ? `<span class="mros-app-badge">${esc(badge)}</span>` : ''}
              </span>
              <span class="mros-corp-sub">${esc(app.subtitle)}</span>
            </span>
          </button>
        `;
      }).join('');

      rowEls = Array.from(trackEl.querySelectorAll('.mros-app-row'));
      if (waveEngine) waveEngine.setApps(APPS_CATALOG, rowEls);
    }

    function refreshLiveBadges() {
      updateClockAndHeader();
      for (let i = 0; i < APPS_CATALOG.length; i++) {
        const app = APPS_CATALOG[i];
        const row = rowEls[i];
        if (!row) continue;
        const badge = getLiveBadgeForApp(app.id);
        const badgeEl = row.querySelector('.mros-app-badge');
        if (badgeEl) {
          badgeEl.textContent = badge || '';
          badgeEl.style.display = badge ? '' : 'none';
        }
      }
    }

    function init() {
      artwork = global.MrosHandsArtwork.create(handsCanvas);
      const savedWaveCfg = Object.assign({}, store.getWaveConfig(), { rowPitch: 50 });

      waveEngine = global.MrosThumbWave.create({
        launcherEl,
        viewportEl,
        trackEl,
        thumbZoneEl,
        thumbArcEl,
        waveAuraEl,
        magnifierEl,
        magGlyphEl,
        magLabelEl,
        confirmBurstEl,
        idleRailEl,
        config: savedWaveCfg,
        onSelectApp: app => {
          if (typeof onOpenModule === 'function') onOpenModule(app);
        },
        onFocusChange: app => {
          if (hintEl && app) {
            hintEl.textContent = `Relâchez · ${app.idx} | ${app.label.toUpperCase()}`;
          }
        },
        onParallax: (px, py) => {
          if (artwork) artwork.setParallax(px, py);
        },
        onFpsUpdate
      });

      renderAppRows();
      updateClockAndHeader();
      artwork.resize();

      let resizeTimer = 0;
      global.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (artwork) artwork.resize();
          if (waveEngine) waveEngine.resize();
        }, 60);
      });
    }

    function onShow() {
      if (launcherEl) launcherEl.classList.add('is-active');
      if (hintEl) hintEl.textContent = 'Glissez le pouce à droite · Relâchez pour ouvrir';
      refreshLiveBadges();
      if (waveEngine) waveEngine.resetToRest();
      if (artwork) artwork.resize();
    }

    function onHide() {
      if (launcherEl) launcherEl.classList.remove('is-active');
    }

    return {
      APPS_CATALOG,
      init,
      onShow,
      onHide,
      refreshLiveBadges,
      updateClockAndHeader,
      getWaveEngine: () => waveEngine,
      getArtwork: () => artwork,
      applyWaveConfig: cfg => {
        if (waveEngine) waveEngine.setConfig(Object.assign({}, cfg, { rowPitch: 50 }));
      }
    };
  }

  global.MrosLauncherUI = {
    APPS_CATALOG,
    create: createLauncherUI
  };
})(window);
