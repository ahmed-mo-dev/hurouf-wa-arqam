// App-shell cache. Lesson content still comes from Supabase over the network.
const CACHE = 'kids-shell-v5';

async function cacheShell(html) {
  const c = await caches.open(CACHE);
  await c.put('/index.html', html.clone());
  const text = await html.text();
  const urls = [...text.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
  await Promise.all(urls.map((u) => c.add(u).catch(() => {})));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      await Promise.all(
        ['/index.html', '/manifest.webmanifest', '/icon-192.png'].map((u) => c.add(u).catch(() => {})),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Fonts: keep the Arabic faces for offline use.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            return res;
          }),
      ),
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Navigations: network first, fall back to the cached shell so a deep link works offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) cacheShell(res.clone()).catch(() => {});
          return res;
        })
        .catch(async () => (await caches.match('/index.html')) || Response.error()),
    );
    return;
  }

  // Voice clips: serve the cached clip at once and refresh it in the background,
  // so a re-recorded clip reaches a phone that already has the old one.
  if (url.pathname.startsWith('/audio/')) {
    event.respondWith(
      (async () => {
        const c = await caches.open(CACHE);
        const hit = await c.match(req);
        const net = fetch(req)
          .then((res) => {
            if (res && res.ok) c.put(req, res.clone()).catch(() => {});
            return res;
          })
          .catch(() => null);
        if (hit) return hit;
        return (await net) || Response.error();
      })(),
    );
    return;
  }

  // Hashed build assets: cache first, then network.
  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res && res.ok && url.pathname.startsWith('/assets/')) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }),
    ),
  );
});
