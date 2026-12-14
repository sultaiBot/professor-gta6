const CACHE = "professor-vice-v5.0";
const SHELL = ["./", "index.html", "app.css?v=5.0", "app.js?v=5.0", "data.js?v=5.0", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(r, c)).catch(() => {}); } return res; })
    .catch(() => caches.match(r).then((m) => m || caches.match(r, { ignoreSearch: true })).then((m) => m || (r.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});