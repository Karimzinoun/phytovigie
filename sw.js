// Garde l'application disponible sans réseau. Les données, elles, sont gérées par store.js.
const CACHE = 'phytovigie-c6d2cb244ca0', SHELL = ["./","app.js","app.css","config.json","manifest.webmanifest","icon.svg","icon-192.png","fonts/cairo.woff2","fonts/jakarta-ext.woff2","fonts/jakarta.woff2","chunks/chunk-65NUODU5.js","chunks/chunk-BPLTFFHR.js","chunks/chunk-LVZ6SHV2.js","chunks/chunk-WHNPGUQJ.js","chunks/demo-V26G3VQO.js","chunks/leaflet-src-T2JKIWZX.js","chunks/web-5DVMD524.js","chunks/web-6TOLMC2B.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('phytovigie-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.pathname.endsWith('.apk')) return;
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Page et configuration : réseau d'abord, pour recevoir les mises à jour.
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/config.json')) {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(e.request, c))); } return r; })
      .catch(async () => await caches.match(e.request, { ignoreSearch: true }) || caches.match('./')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
