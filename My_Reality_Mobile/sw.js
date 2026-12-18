// Service Worker — My Reality Mobile OS v8 (Network-First, strictement limité au dossier Mobile)
const CACHE_NAME = 'my-reality-mobile-os-v10';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './css/tokens-and-base.css',
  './css/launcher-and-wave.css',
  './js/icons.js',
  './js/artwork-hands.js',
  './js/store-and-sync.js',
  './js/thumb-wave-engine.js',
  './js/launcher-ui.js',
  './js/app-main.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  // Ne jamais intercepter les requêtes hors du scope My_Reality_Mobile (ex: ../Mon_Systeme_De_Vie/)
  if (!event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => { });
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
