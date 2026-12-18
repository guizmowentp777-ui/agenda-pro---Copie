// ==========================================================================
// MY REALITY · PONT MOBILE PAYSAGE (ARCHITECTURE HORIZONTALE PC ORIGINALE)
// - S'exécute directement dans le logiciel PC réel (00_TABLEAU_DE_BORD.html)
// - Sur PC (> 960px sans ?mobile=1) : 100 % INACTIF, zéro modification
// - En mode mobile (?mobile=1 ou smartphone) :
//     * Conserve 100 % de la barre supérieure et disposition horizontale PC
//     * Relie le lanceur Home OLED aux vraies fonctions PC (switchTab,
//       openCalendarGeneralTodo, openAiServicesPage, openCrmPage, etc.)
//     * Synchronise les compteurs en temps réel avec le Home
// ==========================================================================
(function (global) {
  'use strict';

  const params = new URLSearchParams(global.location ? global.location.search : '');
  const forceMobile = params.get('mobile') === '1';
  const isEmbedded = params.get('embed') === '1' || (global.parent && global.parent !== global);
  const initialTab = params.get('tab') || '';

  function syncViewportHeight() {
    const vv = global.visualViewport;
    const vh = Math.round((vv && vv.height) || global.innerHeight || 770);
    document.documentElement.style.setProperty('--mr-mob-vh', `${vh}px`);
  }

  function isMobileActive() {
    const w = global.innerWidth || 1440;
    const h = global.innerHeight || 900;
    return forceMobile || w <= 960 || h <= 520;
  }

  function syncMobileModeClass() {
    const active = isMobileActive();
    document.documentElement.classList.toggle('mr-mobile-mode', active);
    document.documentElement.classList.toggle('mr-mobile-embedded', active && isEmbedded);
    if (active) syncViewportHeight();
  }

  function readRealStats() {
    try {
      const raw = global.localStorage && global.localStorage.getItem('LifeOS_Chiron_Database');
      if (!raw) return null;
      const d = JSON.parse(raw);
      const todos = Array.isArray(d.generalTodos)
        ? d.generalTodos.filter(t => !t.trashed && !t.done && t.status !== 'done').length
        : 0;
      const vics = Array.isArray(d.ruleOfThree)
        ? d.ruleOfThree.filter(v => v && v.done).length
        : 0;
      const notesCount = Array.isArray(d.notes) ? d.notes.length : 0;
      return { openTodos: todos, victoriesDone: vics, notesCount };
    } catch (e) {
      return null;
    }
  }

  function pushStatsToParent() {
    const stats = readRealStats();
    if (stats && isEmbedded && global.parent && global.parent !== global) {
      try {
        global.parent.postMessage({ type: 'mros:stats', stats }, '*');
      } catch (e) { }
    }
  }

  function navigateToTarget(target) {
    const t = String(target || 'agenda').toLowerCase();

    if (t !== 'todo' && document.body.classList.contains('general-todo-open') && typeof global.closeCalendarGeneralTodo === 'function') {
      global.closeCalendarGeneralTodo();
    }
    const outilsEl = document.getElementById('tab-ai-services');
    if (t !== 'outils' && outilsEl && outilsEl.classList.contains('is-open') && typeof global.closeAiServicesDrawer === 'function') {
      global.closeAiServicesDrawer();
    }

    if (t === 'agenda') {
      if (typeof global.switchTab === 'function') global.switchTab('tab-agenda', true);
    } else if (t === 'cockpit') {
      if (typeof global.switchTab === 'function') global.switchTab('tab-cockpit', true);
    } else if (t === 'projects') {
      if (typeof global.switchTab === 'function') global.switchTab('tab-projects', true);
    } else if (t === 'notes') {
      if (typeof global.switchTab === 'function') global.switchTab('tab-notes', true);
    } else if (t === 'devperso' || t === 'habits') {
      if (typeof global.switchTab === 'function') global.switchTab('tab-devperso', true);
    } else if (t === 'todo') {
      if (typeof global.switchTab === 'function') global.switchTab('tab-agenda', false);
      setTimeout(() => {
        if (typeof global.openCalendarGeneralTodo === 'function') {
          global.openCalendarGeneralTodo(false);
        } else if (typeof global.toggleCalendarGeneralTodo === 'function' && !document.body.classList.contains('general-todo-open')) {
          global.toggleCalendarGeneralTodo();
        }
        pushStatsToParent();
      }, 24);
    } else if (t === 'analytics') {
      if (typeof global.switchTab === 'function') global.switchTab('tab-analytics', true);
    } else if (t === 'outils') {
      if (typeof global.switchTab === 'function') global.switchTab('tab-agenda', false);
      setTimeout(() => {
        if (typeof global.openAiServicesPage === 'function') {
          global.openAiServicesPage('software');
        } else if (typeof global.toggleAiServicesDrawer === 'function') {
          global.toggleAiServicesDrawer('software');
        }
      }, 24);
    } else if (t === 'logiciels') {
      if (typeof global.openCrmPage === 'function') {
        global.openCrmPage();
      } else if (typeof global.switchTab === 'function') {
        global.switchTab('tab-chatbot', true);
      }
    } else if (t === 'settings') {
      if (typeof global.openProjectSettingsPage === 'function') {
        global.openProjectSettingsPage('general');
      } else if (typeof global.switchTab === 'function') {
        global.switchTab('tab-settings', true);
      }
    }

    setTimeout(pushStatsToParent, 80);
  }

  function setupMessagingAndObservers() {
    global.addEventListener('message', ev => {
      const msg = ev && ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'mros:navigate') {
        navigateToTarget(msg.target);
      } else if (msg.type === 'mros:syncStats') {
        pushStatsToParent();
      }
    });

    if (typeof MutationObserver === 'function') {
      const mo = new MutationObserver(() => pushStatsToParent());
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    global.addEventListener('resize', syncMobileModeClass);
    if (global.visualViewport && global.visualViewport.addEventListener) {
      global.visualViewport.addEventListener('resize', syncViewportHeight);
    }
  }

  function boot() {
    syncMobileModeClass();
    setupMessagingAndObservers();

    if (initialTab) {
      setTimeout(() => navigateToTarget(initialTab), 140);
    } else {
      setTimeout(pushStatsToParent, 140);
    }

    if (isEmbedded && global.parent && global.parent !== global) {
      try { global.parent.postMessage({ type: 'mros:ready' }, '*'); } catch (e) { }
    }
  }

  global.MyRealityMobileBridge = {
    navigateToTarget,
    pushStatsToParent,
    isMobileActive
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
