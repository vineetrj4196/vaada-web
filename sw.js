const CACHE = "vaada-v13";
const FILES = ["./", "index.html", "share.js", "confirm.html", "complaint.js", "about.js","icon.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "config.js", "expenses.js", "quick.js", "stats.js", "account.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
