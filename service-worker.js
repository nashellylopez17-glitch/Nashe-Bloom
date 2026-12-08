const CACHE_NAME = 'nashe-bloom-v2';

const APP_FILES = [
  '/Nashe-Bloom/',
  '/Nashe-Bloom/index.html',
  '/Nashe-Bloom/manifest.webmanifest',
  '/Nashe-Bloom/colibri-192.png',
  '/Nashe-Bloom/colibri-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES.map(url =>
        new Request(url, {cache: 'reload'})
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key =>
        key.startsWith('nashe-bloom-') &&
        key !== CACHE_NAME
      ).map(key => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request, {cache: 'no-cache'}).catch(async () => {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      if (event.request.mode === 'navigate') {
        return await caches.match('/Nashe-Bloom/') || Response.error();
      }
      return Response.error();
    })
  );
});
