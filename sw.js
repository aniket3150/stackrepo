const CACHE_NAME = 'stackrepo-pwa-v1';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/workspace.html',
  '/dsa-sheet.html',
  '/placements.html',
  '/tools.html',
  '/leaderboard.html',
  '/css/futuristic.css',
  '/javascript/global-search.js',
  '/javascript/cloud-sync.js',
  '/images/fevicon.png',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache serverless API routes or cross-origin analytics/CDNs
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Network-first so fresh auto-published articles & updates appear immediately, with offline cache fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('/index.html')))
  );
});
