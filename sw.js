// Lets Windows install Candlebook as an app, and opens it quickly.
// Only the app's own files are kept; your journal always comes fresh from Google Drive.
const C = 'candlebook-v30';
const FILES = ['./', 'index.html', 'config.js', 'core.js?v=30', 'views.js?v=30', 'backup.js?v=30', 'demo.js?v=30', 'app.js?v=30', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  // Asks the site for the newest file every time, never the browser's older copy. The kept files are only for when you're offline.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
