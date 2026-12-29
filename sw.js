const CACHE_NAME = "euro-rally-code-v4";
const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/assetsManifest.json",
  "/js/assetPacks.js",
  "/js/loaderScreen.js",
  "/vendor/three/build/three.module.js",
  "/vendor/three/examples/jsm/loaders/GLTFLoader.js",
  "/vendor/three/examples/jsm/utils/BufferGeometryUtils.js",
  "/vendor/three/examples/jsm/libs/meshopt_decoder.module.js",
  "/css/theme.css",
  "/css/controlsStyle.css",
  "/js/carSpecs.js",
  "/js/garageData.js",
  "/js/controls.js",
  "/js/physics.js",
  "/js/driftNitro.js",
  "/js/collisions.js",
  "/js/modes.js",
  "/js/modesEngine.js",
  "/js/progression.js",
  "/js/careerUI.js",
  "/js/careerData.js",
  "/js/engineAudio.js",
  "/js/garage.js",
  "/js/garageScene.js",
  "/js/icons.js",
  "/js/uiRouter.js",
  "/js/hudRace.js",
  "/js/modals.js",
  "/assets/pwa-192.svg",
  "/assets/pwa-512.svg"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => (key.startsWith("euro-rally-code-") || key.startsWith("euro-rally-static-")) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

// Network-first for navigations keeps Cloudflare Pages updates visible.
// Network-first for app code so deployments are not trapped behind an old PWA cache; cache is the offline fallback.
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response && response.ok) cache.put("/", response.clone());
        return response;
      } catch (_) {
        return (await cache.match(request)) || (await cache.match("/index.html")) || Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith("/assets/") && url.searchParams.has("__asset_version")) {
    event.respondWith((async () => {
      const keys = (await caches.keys()).filter(key => key.startsWith("euro-rally-assets-"));
      for (const key of keys) {
        const cache = await caches.open(key);
        const cached = await cache.match(request);
        if (cached) return cached;
      }
      return fetch(request);
    })());
    return;
  }

  const isCodeAsset = /\.(?:css|js|webmanifest|json)$/i.test(url.pathname);
  const isStaticAsset = /\.(?:svg|png|ico|woff2?)$/i.test(url.pathname);
  if (!isCodeAsset && !isStaticAsset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (isCodeAsset) {
      try {
        const response = await fetch(request, {cache:"no-store"});
        if (response && response.ok) await cache.put(request, response.clone());
        return response;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    }
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
