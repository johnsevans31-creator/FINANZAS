const CACHE = "quincena-v10";
const CHART = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js";
const FILES = ["./", "./index.html", "./brujula.html", CHART];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Responde desde la copia guardada y la actualiza cuando hay internet
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const red = fetch(e.request).then(async r => {
    if (r.ok || r.type === "opaque") {
      const copia = r.clone();
      await (await caches.open(CACHE)).put(e.request, copia);
    }
    return r;
  });
  e.respondWith(caches.match(e.request).then(guardado => guardado || red));
  e.waitUntil(red.catch(() => {}));
});
