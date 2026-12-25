const CACHE = "pizza-forno-v8";
const ASSETS = ["./", "index.html", "manifest.json"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  const isDoc = e.request.mode === "navigate" || e.request.destination === "document";
  e.respondWith(
    fetch(e.request, isDoc ? {cache: "no-cache"} : undefined).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: isDoc}).then(r => r || caches.match("index.html")))
  );
});
