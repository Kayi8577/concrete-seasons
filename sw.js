/* Concrete Seasons — complete local game bundle.
   Installed assets start from the device, including on a weak connection.
   Bump CACHE_VERSION on every release so clients pick up new files. */
const CACHE_VERSION = 'cs-v69';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/data/core.js',
  './js/data/world.js',
  './js/data/economy.js',
  './js/data/npcs.js',
  './js/data/schedules.js',
  './js/data/dialogue.js',
  './js/data/festivals.js',
  './js/data/arcs.js',
  './js/data/events.js',
  './js/audio.js',
  './js/art.js',
  './js/engine.js',
  './js/game.js',
  './js/ui.js',
  './js/main.js',
  './js/offline.js',
  './js/radio.js',
  './nyc/index.html',
  './nyc/manifest.webmanifest',
  './nyc/nyc-icon.png',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './assets/roguelike.png',
  './assets/buildings/bakery.png',
  './assets/buildings/cafe.png',
  './assets/buildings/market.png',
  './assets/buildings/pub.png',
  './assets/buildings/thrift.png',
  './assets/buildings/glasshouse.png',
  './assets/buildings/apartment.png',
  './assets/buildings/harborhouse.png',
  './assets/buildings/greenhouse.png',
  './assets/buildings/labs.png',
  './assets/buildings/bellinis.png',
  './assets/buildings/teahouse.png',
  './assets/buildings/mott.png',
  './assets/buildings/foodcourt.png',
  './assets/buildings/boba.png',
  './assets/buildings/wcafe.png',
  './assets/buildings/wflea.png',
  './assets/portraits/maya.png',
  './assets/portraits/daniel.png',
  './assets/portraits/lena.png',
  './assets/portraits/nico.png',
  './assets/portraits/grace.png',
  './assets/portraits/malik.png',
  './assets/portraits/joan.png',
  './assets/portraits/rosa.png',
  './assets/portraits/mrs_woo.png',
  './assets/portraits/sofia.png',
  './assets/portraits/gabriel.png',
  './assets/portraits/theo.png',
  './assets/portraits/avery.png',
  './assets/portraits/naomi.png',
  './assets/portraits/arjun.png',
  './assets/portraits/priya.png',
  './assets/portraits/jordan.png',
  './assets/portraits/mei_lin.png',
  './assets/portraits/mateo.png',
  './assets/portraits/ava.png',
  './assets/portraits/nia.png',
  './assets/portraits/claire.png',
  './assets/portraits/maya_happy.png',
  './assets/portraits/daniel_happy.png',
  './assets/portraits/lena_happy.png',
  './assets/portraits/nico_happy.png',
  './assets/portraits/grace_happy.png',
  './assets/portraits/malik_happy.png',
  './assets/portraits/joan_happy.png',
  './assets/portraits/rosa_happy.png',
  './assets/portraits/mrs_woo_happy.png',
  './assets/portraits/sofia_happy.png',
  './assets/portraits/gabriel_happy.png',
  './assets/portraits/theo_happy.png',
  './assets/portraits/avery_happy.png',
  './assets/portraits/naomi_happy.png',
  './assets/portraits/arjun_happy.png',
  './assets/portraits/priya_happy.png',
  './assets/portraits/jordan_happy.png',
  './assets/portraits/mei_lin_happy.png',
  './assets/portraits/mateo_happy.png',
  './assets/portraits/ava_happy.png',
  './assets/portraits/nia_happy.png',
  './assets/portraits/claire_happy.png',
];
const PRELOADED = new Set(ASSETS.map(path => new URL(path, self.registration.scope).pathname));

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /^cs-v\d+$/.test(k) && k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The title screen asks the active worker to verify the entire install, not
// just the landing page. A half-downloaded update never reports ready.
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'offline-check' || !e.ports[0]) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const found = await Promise.all(ASSETS.map(path => cache.match(path)));
    e.ports[0].postMessage({ type: 'offline-check', ready: found.every(Boolean), version: CACHE_VERSION });
  })());
});

/* Every shipped game file is local first. A new worker installs a whole new
   version in the background; the current game never waits on subway signal. */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    // Safari may keep the trailing-slash URL when adding this chapter to Home Screen.
    if (new URL(e.request.url).pathname === new URL('./nyc/', self.registration.scope).pathname) {
      const chapter = await cache.match('./nyc/index.html');
      if (chapter) return chapter;
    }
    if (PRELOADED.has(new URL(e.request.url).pathname)) {
      const local = await cache.match(e.request, { ignoreSearch: true });
      if (local) return local;
    }
    try {
      const response = await fetch(e.request, { cache: 'no-cache' });
      if (response.ok) await cache.put(e.request, response.clone()).catch(() => {});
      return response;
    } catch {
      return await cache.match(e.request, { ignoreSearch: true }) || Response.error();
    }
  })());
});
