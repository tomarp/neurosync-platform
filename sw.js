// Offline support: pre-cache the application and small assets; cache large audio on first use.
const CACHE = "neurosync-platform-v2.0.0-19";
const CORE = [
  "./", "index.html", "styles.css", "manifest.webmanifest",
  "app/main.js", "app/info.js", "app/project.js", "app/platform-page.js", "app/viz.js",
  "fonts/geist-latin.woff2", "fonts/geist-latin-ext.woff2", "fonts/geist-mono-latin.woff2", "fonts/geist-mono-latin-ext.woff2", "app/ui/dom.js", "app/ui/runner.js", "app/ui/site.js",
  "app/core/protocol.js", "app/core/survey.js", "app/core/time-cluster.js",
  "app/core/record.js", "app/core/export.js", "app/core/store.js",
  "protocols/neurosync-2025.json", "surveys/pre_experiment.json", "surveys/post_task.json",
  "visuals/logo/neurosync-logo-compact-dark.svg", "visuals/logo/neurosync-logo-dark.svg", "visuals/logo/neurosync-mark.svg", "visuals/logo/neurosync-wordmark.svg", "visuals/logo/icon-192.png",
  "visuals/logo/partners/unipg_dark.png", "visuals/logo/partners/music_dark.png", "visuals/logo/partners/eu_msca_dark.png", "visuals/logo/partners/eu_funded_dark.png",
  ...Array.from({ length: 10 }, (_, i) => `auditoryText/audio_${i + 1}.mp3`),
  "visuospatial/Dog-optical-illusion.jpg", "visuospatial/faceInCoffeeBean.jpg", "visuospatial/HiddenTiger.jpg",
  "visuospatial/countPandas.jpg", "visuospatial/countHumanFaces.webp", "visuospatial/ninePeopleFaces2.jpg",
  "visuospatial/horseFaces.webp", "visuospatial/HowmanyAnimals.webp", "visuospatial/sixteenFaces.jpg",
  "visuospatial/thirteenHiddenFaces.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  // Media requests carry Range headers: use the network, and the cached full file only when offline.
  if (request.headers.has("range")) {
    event.respondWith(fetch(request).catch(() => caches.match(request.url, { ignoreSearch: true })));
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((cached) => {
    if (cached) return cached;
    return fetch(request).then((response) => {
      if (response.ok && response.status === 200) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return response;
    });
  }));
});
