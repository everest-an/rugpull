const CACHE = 'rugpull-shell-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(['./']))
      .catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate') return;
  event.respondWith(
    (async () => {
      try {
        const response = await fetch(event.request);
        const cache = await caches.open(CACHE);
        cache.put(event.request, response.clone()).catch(() => undefined);
        return response;
      } catch {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        const shell = await caches.match('./');
        return (
          shell ||
          new Response('<h1>RugPull</h1><p>离线中，请联网后重试。</p>', {
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          })
        );
      }
    })(),
  );
});
