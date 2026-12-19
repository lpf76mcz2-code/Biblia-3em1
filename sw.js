const APP_CACHE = "biblia-3em1-app-v42";
const API_CACHE = "biblia-3em1-api-v1";
const CORE_FILES = ["./", "./index.html", "./manifest.json", "./icon.svg", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(APP_CACHE).then(c => c.addAll(CORE_FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP_CACHE && k !== API_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = e.request.url;
  if (u.includes("bible-api") || u.includes("dictionaryapi") || u.includes("dicionario-aberto")) {
    e.respondWith(caches.open(API_CACHE).then(c => fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => c.match(e.request))));
    return;
  }
  e.respondWith(fetch(e.request).then(r => { if (r && r.ok) { const cl = r.clone(); caches.open(APP_CACHE).then(c => c.put(e.request, cl)); } return r; }).catch(() => caches.match(e.request).then(x => x || caches.match("./index.html"))));
});
