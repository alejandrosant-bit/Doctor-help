/* Service worker: hace que la app abra y funcione sin internet.
   La versión cambia sola en cada compilación, así los equipos reciben la actualización. */
const VERSION = '0c37667994';
const CACHE = 'labcardio-' + VERSION;
const ARCHIVOS = ["./", "index.html", "firebase.js", "html2canvas.min.js", "firebase-config.js", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png", "apple-touch-icon.png", "favicon.png", "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-500-normal.woff2", "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-700-normal.woff2", "fonts/figtree-latin-800-normal.woff2"];
const ESENCIALES = ["./", "index.html", "firebase.js", "firebase-config.js", "manifest.json", "icon-192.png"];

self.addEventListener('install', e => {
  /* Instalación rápida: solo lo esencial para abrir sin internet. El resto se guarda después, en segundo plano. */
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ESENCIALES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('labcardio-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => caches.open(CACHE)).then(c => Promise.all(ARCHIVOS.filter(f => !ESENCIALES.includes(f)).map(f => c.match(f).then(r => r || c.add(f).catch(() => {}))))));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // Firestore y Auth los maneja Firebase con su propia caché

  // Páginas: primero la red (para recibir actualizaciones), si no hay internet o tarda >3 s, la copia guardada.
  // La configuración de Firebase: siempre la más reciente si hay internet (así ningún teléfono se queda con una copia vieja).
  if (url.pathname.endsWith('/firebase-config.js')) {
    e.respondWith(fetch(req, {cache: 'no-store'}).then(r => { if (r.ok) caches.open(CACHE).then(c => c.put('firebase-config.js', r.clone())); return r.clone(); })
      .catch(async () => (await caches.match('firebase-config.js')) || Response.error()));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const red = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('lento')), 3000))]);
        if (red.ok) cache.put('index.html', red.clone());
        return red;
      } catch (err) {
        return (await cache.match('index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // Archivos: la copia guardada al instante y se refresca en segundo plano.
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const guardado = await cache.match(req, {ignoreSearch: true});
    const red = fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => null);
    return guardado || (await red) || Response.error();
  })());
});
