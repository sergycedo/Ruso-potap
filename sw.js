/* Con conexión carga siempre la última versión; sin conexión usa la copia guardada. */
const C = 'potap-1';
const BASE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('potap-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (q.mode === 'navigate') {
    e.respondWith(fetch(q).then(r => {
      if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put('./', k))); }
      return r;
    }).catch(() => caches.match('./')));
    return;
  }
  if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(q).then(m => m || fetch(q).then(r => {
      const k = r.clone();
      if (r.ok || r.type === 'opaque') e.waitUntil(caches.open(C).then(c => c.put(q, k)));
      return r;
    })));
  }
});
