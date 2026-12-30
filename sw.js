const APP_CACHE = "get-right-shell-v1";
const IMAGE_CACHE = "get-right-images-v1";

const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./data.js",
  "./app.js",
  "./manifest.json",
  "./logo.svg",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== APP_CACHE && key !== IMAGE_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Opportunistically cache external MCT exercise illustrations
  if (url.origin !== self.location.origin) {
    if (request.destination === "image" || url.hostname.includes("maxcapacitytraining.com")) {
      event.respondWith(
        caches.open(IMAGE_CACHE).then(async (cache) => {
          const cached = await cache.match(request);
          if (cached) return cached;
          try {
            const response = await fetch(request, { mode: "cors" });
            if (response && response.ok) {
              cache.put(request, response.clone());
            }
            return response;
          } catch (_) {
            // Try no-cors opaque caching as a fallback if CORS fails
            try {
              const opaque = await fetch(request, { mode: "no-cors" });
              if (opaque) cache.put(request, opaque.clone());
              return opaque;
            } catch (__) {
              return Response.error();
            }
          }
        })
      );
    }
    return;
  }

  // App shell: cache-first, network fallback
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(APP_CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => {
        if (request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return Response.error();
      });
    })
  );
});
