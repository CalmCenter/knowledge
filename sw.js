/* Lightweight network-first Service Worker for offline reading (skips MP3 audio so storage stays lean) */
const CACHE_NAME = "qifan-kb-v20261229l";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/images/app-icon.svg",
  "./assets/css/styles.css?v=20261229l",
  "./assets/css/tokens.css?v=20261229l",
  "./assets/css/base.css?v=20261229l",
  "./assets/css/layout.css?v=20261229l",
  "./assets/css/components.css?v=20261229l",
  "./assets/css/responsive.css?v=20261229l",
  "./assets/css/celestial.css?v=20261229l",
  "./assets/js/data.js?v=20261229l",
  "./assets/js/audio-map.js?v=20261229l",
  "./assets/js/app.js?v=20261229l",
  "./assets/js/celestial.js?v=20261229l"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache MP3 audio or Range requests so seeking works natively and phone storage stays clean
  if (url.pathname.endsWith(".mp3") || req.headers.has("range")) return;

  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
