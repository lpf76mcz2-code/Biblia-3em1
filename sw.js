const APP_CACHE = "biblia-3em1-app-v33";
const API_CACHE = "biblia-3em1-api-v1";
const CORE_FILES = ["./", "./index.html", "./manifest.json", "./icon.svg", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(APP_CACHE).then(cache => cache.addAll(CORE_FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== APP_CACHE && k !== API_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = event.request.url;
  const isApi = url.includes("bible-api") || url.includes("dictionaryapi") || url.includes("dicionario-aberto");
  if (isApi) {
    event.respondWith(
      caches.open(API_CACHE).then(cache =>
        fetch(event.request)
          .then(res => {
            if (res && res.ok) cache.put(event.request, res.clone());
            return res;
          })
          .catch(() => cache.match(event.request))
      )
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached =>
      cached || fetch(event.request).then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(APP_CACHE).then(cache => cache.put(event.request, clone));
        }
        return res;
      }).catch(() => caches.match("./index.html"))
    )
  );
});
