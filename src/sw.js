/*
 * Offline support. vite.config.ts fills in the two constants and writes this to /sw.js at build
 * time. Each build gets its own cache holding every file it needs, so an offline page and its
 * scripts always come from the same build. A new version takes over once the app is reopened.
 */
const VERSION = '__VERSION__';
const FILES = ['__FILES__'];
const PREFIX = 'feed-the-jars-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Only this site's own files. Sign-in and sync always go straight to the network.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    // The marketing site and privacy policy are separate pages; never answer for them with the game.
    if (/\/(welcome|privacy)\b/.test(new URL(request.url).pathname)) return;
    // Newest page when online; the saved one when offline or the connection is crawling.
    const saved = () => caches.match('./', { cacheName: CACHE });
    const slow = new Promise((resolve) => setTimeout(resolve, 4000)).then(saved);
    const live = fetch(request);
    event.respondWith(
      Promise.race([live, slow.then((page) => page ?? live)]).catch(async () => {
        return (await saved()) ?? Response.error();
      }),
    );
    return;
  }
  event.respondWith(
    caches.match(request, { cacheName: CACHE }).then((hit) => hit ?? fetch(request)),
  );
});
