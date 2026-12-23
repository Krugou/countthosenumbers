// Template: vite.config.ts fills in the version and file list at build time.
const PREFIX = 'countthosenumbers-';
const CACHE = PREFIX + '__VERSION__';
const FILES = '__FILES__';
// Module scripts send an Origin header, which a Vary header would treat as a miss
const MATCH = { ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      // Other sites share this origin on GitHub Pages: only touch our own caches
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    // Newest version when online, cached page when not
    event.respondWith(
      fetch(request).catch(async () => (await caches.open(CACHE)).match('./', MATCH))
    );
    return;
  }
  event.respondWith(
    caches.open(CACHE).then(async (cache) => (await cache.match(request, MATCH)) ?? fetch(request))
  );
});
