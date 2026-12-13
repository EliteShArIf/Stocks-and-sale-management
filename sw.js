
const C = 'eyeland-v17';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C)
      .then(c =>
        Promise.all([
          './',
          './index.html',
          './manifest.json',
          './icon-192.png'
        ].map(u => c.add(u).catch(() => {})))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== C)
            .map(key => caches.delete(key))
        )
      )
      .then(() => clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      const network = fetch(e.request)
        .then(response => {
          if (response && (response.ok || response.type === 'opaque')) {
            caches.open(C).then(cache =>
              cache.put(e.request, response.clone())
            );
          }
          return response;
        })
        .catch(() => cached);

      return cached || network;
    })
  );
});
