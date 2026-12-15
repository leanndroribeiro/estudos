// Jarvis TJTO: guarda o site no aparelho para abrir sem internet
    const CACHE = 'jarvis-20261215135716';
    const ARQS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png'];
    self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS)).then(() => self.skipWaiting())); });
    self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
    self.addEventListener('fetch', e => {
      const u = new URL(e.request.url);
      if (e.request.method !== 'GET' || u.origin !== location.origin) return;
      e.respondWith(caches.open(CACHE).then(async c => {
        const salvo = await c.match(e.request, { ignoreSearch: true });
        const rede = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => salvo);
        return salvo || rede;
      }));
    });
    