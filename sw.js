// Jarvis TJTO: guarda o site no aparelho para abrir sem internet
    const CACHE = 'jarvis-20261222120759';
    const ARQS = ["./", "./index.html", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png", "./firebase-13.5.1.js"];
    self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())); });
    // versão nova ativa: as janelas do site que estão em segundo plano já recarregam na versão nova
    self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()).then(() => self.clients.matchAll({ type: 'window' }))
      .then(cs => cs.forEach(c => { if (c.visibilityState === 'hidden' && c.navigate) c.navigate(c.url).catch(() => { }); }))); });
    self.addEventListener('fetch', e => {
      const u = new URL(e.request.url);
      if (e.request.method !== 'GET' || u.origin !== location.origin) return;
      if (u.pathname.endsWith('/versao.json')) return;   // sempre direto da internet
      const pagina = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html');
      e.respondWith(caches.open(CACHE).then(async c => {
        const salvo = await c.match(e.request, { ignoreSearch: true });
        const rede = fetch(u.href, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
        if (!pagina) { rede.catch(() => { }); return salvo || rede; }
        // a página: primeiro a da internet (sempre a mais nova); sem internet, ou se demorar mais de 4 s, a guardada
        if (!salvo) return rede;
        const espera = new Promise(res => setTimeout(() => res(null), 4000));
        try { const r = await Promise.race([rede, espera]); if (r && r.ok) return r; } catch (x) { }
        return salvo;
      }));
    });
    