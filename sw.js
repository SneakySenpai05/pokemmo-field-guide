// Offline support: app files are cached up front, sprites are cached the first time they're seen.
const VERSION = "pmg-v4";
const APP = ["./", "index.html", "styles.css", "app.js", "data/guide.js", "data/pokedex.js", "data/story.js", "data/maps.js", "data/berries.js", "data/breeding.js",
  "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "pmg-sprites").map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Tapping a berry notification opens (or focuses) the app on the Berries tab.
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const open = list.find(c => c.url.includes(self.registration.scope));
    if (open) { open.navigate("./#berries"); return open.focus(); }
    return self.clients.openWindow("./#berries");
  }));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.hostname === "raw.githubusercontent.com" && url.pathname.includes("/PokeAPI/sprites/")) {
    // Sprites: cache first, they never change.
    e.respondWith(caches.open("pmg-sprites").then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok || res.type === "opaque") c.put(e.request, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin === location.origin) {
    // App files: network first so updates show up, cache when offline.
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
  }
});
