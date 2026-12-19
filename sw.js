const CACHE = "vaada-v25";
const FILES = ["./", "index.html", "share.js", "confirm.html", "complaint.js", "about.js", "money.js", "paste.js", "push.js", "ui.js", "ui.css", "icons.js", "features.js", "langs.js", "login.js", "whatsnew.js", "icon.png", "icon.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest", "config.js", "expenses.js", "quick.js", "stats.js", "account.js"];
// A new version takes over at once instead of waiting for every Vowtrail screen to close.
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))));
});
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("vaada-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Always ask the server first (skipping the phone's 10-minute file memory); use the saved copy only when offline.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(new Request(e.request, {cache: "no-cache"})).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
// Phone reminders sent by the daily job.
self.addEventListener("push", e => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch {}
  e.waitUntil(self.registration.showNotification(data.title || "Vowtrail", {
    body: data.body || "You have promises to follow up.", icon: "icon-192.png", badge: "icon-192.png", tag: "vaada-daily", data: {url: "./"}
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type: "window", includeUncontrolled: true}).then(list => {
    const open = list.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : clients.openWindow("./");
  }));
});
