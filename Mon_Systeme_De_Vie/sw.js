// Service Worker pour My Reality • Chiron Cockpit (Network-First pour mises à jour instantanées)
const CACHE_NAME = 'my-reality-chiron-v406';
const ASSETS_TO_CACHE = [
  './',
  './00_TABLEAU_DE_BORD.html',
  './index.html',
  './styles.css',
  './notes-paper.css',
  './agenda-studio.css',
  './mobile-responsive.css',
  './mobile-bridge.js',
  './crm.css',
  './expenses.css',
  './expenses.js',
  './sessions.css',
  './sessions.js',
  './vault.css',
  './mission-vie.css',
  './chatbot.css',
  './mathias.css',
  './habit-tracker.css',
  './habit-tracker.js',
  './gratitude-journal.css',
  './gratitude-journal.js',
  './devperso-pro.css',
  './devperso-pro.js',
  './todo-jira.css',
  './todo-kanban.css',
  './todo-kanban.js',
  './todo-agenda-drop.js',
  './notes-stationery.js',
  './notes-export.js',
  './quantum-leap.css',
  './quantum-leap.js',
  './knowledge-graph/knowledge-graph.css',
  './knowledge-graph/kg-core.js',
  './knowledge-graph/kg-renderer.js',
  './knowledge-graph/kg-ui.js',
  './installer-setup.css',
  './installer-setup.js',
  './ntfy-push.css',
  './ntfy-push.js',
  './quotes.js',
  './app.js',
  './theme-studio.js',
  './chatbot.js',
  './devperso-guide.js',
  './devperso-orga.js',
  './devperso-temps.js',
  './devperso-valeur.js',
  './devperso-emotions.js',
  './devperso-focus.js',
  './devperso-disciplines.js',
  './devperso-autonomie.js',
  './devperso-philo.js',
  './devperso-creation.js',
  './devperso-audio-1j.js',
  './devperso-mission.js',
  './devperso-mission-art.js',
  './devperso-mission-ui.js',
  './mission_cards/lecon_01.png',
  './mission_cards/lecon_02.png',
  './mission_cards/lecon_03.png',
  './mission_cards/lecon_04.png',
  './mission_cards/lecon_05.png',
  './assets/mission/astral_consciousness.jpg',
  './assets/mission/magnetism_vortex.jpg',
  './assets/mission/welcome_portal.jpg',
  './assets/mission/laws_cover.jpg',
  './assets/mission/hawkins_scale.jpg',
  './devperso.js',
  './crm-packs.js',
  './crm.js',
  './vault-core.js',
  './vault-media.js',
  './vault-secure.js',
  './vault-data.js',
  './mathias-studio.js',
  './mathias-actions.js',
  './mathias.js',
  './forest_game.html',
  './projets/lp-core.js',
  './projets/lp-kit.js',
  './projets/lp-kit.css',
  './projets/lp-templates.js',
  './projets/lp-engine.js',
  './projets/lp-agenda.js',
  './projets/lp-agenda-view.js',
  './projets/lp-agenda-view.css',
  './projets/lp-crm-bridge.js',
  './projets/lp-studio-hub.js',
  './projets/lp-studio-hub.css',
  './projets/lp-pro-catalog-data.js',
  './projets/lp-miro-studio.js',
  './projets/lp-miro-studio.css',
  './projets/lp-canvas.js',
  './projets/lp-canvas.css',
  './projets/lp-inspector.js',
  './projets/lp-inspector.css',
  './projets/lp-wizard.js',
  './projets/lp-wizard.css',
  './projets/lp-shell.js',
  './projets/lp-shell.css',
  './assets/tab-icons/agenda.png',
  './assets/tab-icons/cockpit.png',
  './assets/tab-icons/projets.png',
  './assets/tab-icons/services-ia.png',
  './assets/tab-icons/notes.png',
  './logo/my_reality_logo_transparent.png',
  './logo/Gemini_Generated_Image_rr4ih6rr4ih6rr4i.jpg',
  './alerts-reminders.css',
  './alerts-reminders.js',
  './notes-draw-studio.css',
  './notes-draw-studio.js',
  './notes-pro-workspace.css',
  './notes-pro-workspace.js',
  './i18n.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(ASSETS_TO_CACHE.map((url) => cache.add(url).catch(() => { })))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Ne jamais intercepter les requêtes cross-origin ni les appels API dynamiques (/api/ntfy/...)
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => { });
        }
        return networkResponse;
      })
      .catch(() =>
        caches.match(event.request).then((res) =>
          res || caches.match('./index.html') || caches.match('./00_TABLEAU_DE_BORD.html')
        )
      )
  );
});
