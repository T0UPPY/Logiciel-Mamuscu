/* Ma Muscu — fonctionne hors ligne : l'appli est gardée en cache, les données en local. */
const VERSION = "muscu-2.2.1-mxwftmj7";
const FILES = ["./", "index.html", "style.css", "data.js", "parse.js", "store.js", "charts.js", "foods.js", "nutrition.js", "app.js", "manifest.webmanifest", "icon.png", "icon-180.png", "icon-192.png", "icon-512.png",
  "fonts/montserrat-latin-wght-normal.woff2", "fonts/montserrat-latin-ext-wght-normal.woff2", "fonts/public-sans-latin-wght-normal.woff2", "fonts/public-sans-latin-ext-wght-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // Dropbox : jamais en cache
  // réseau d'abord (pour avoir la dernière version), cache si hors ligne
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
