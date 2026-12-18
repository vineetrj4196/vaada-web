const CACHE = "vaada-v20";
const FILES = ["./", "index.html", "share.js", "confirm.html", "complaint.js", "about.js", "money.js", "paste.js", "push.js", "ui.js", "ui.css", "icons.js", "icon.png", "icon.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest", "config.js", "expenses.js", "quick.js", "stats.js", "account.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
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
