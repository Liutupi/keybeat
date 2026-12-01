// KEYBEAT offline cache. The page itself is fetched from the network first so updates show up;
// word lists, icons and fonts are served from cache and refreshed in the background.
const CACHE = "keybeat-v15";
const SHELL = [
  "./", "index.html", "manifest.webmanifest", "icons/icon-192.png",
  "assets/nabo/nabo-unified-v1.webp",
  "assets/nabo/run-1.webp", "assets/nabo/run-2.webp", "assets/nabo/run-3.webp",
  "assets/nabo/run-4.webp", "assets/nabo/run-5.webp", "assets/nabo/run-6.webp",
  "assets/nabo/run-7.webp", "assets/nabo/run-8.webp", "assets/nabo/jump.webp", "assets/nabo/hit.webp",
  "assets/nabo/jump-1.webp", "assets/nabo/jump-2.webp", "assets/nabo/jump-3.webp",
  "assets/nabo/jump-4.webp", "assets/nabo/jump-5.webp", "assets/nabo/jump-6.webp",
  "assets/nabo/hit-1.webp", "assets/nabo/hit-2.webp", "assets/nabo/hit-3.webp", "assets/nabo/hit-4.webp",
  "assets/run/video/pose-home.webp", "assets/run/video/pose-win.webp", "assets/run/video/pose-fail.webp",
  "assets/run/video/win_v2.mp4", "assets/run/video/fail_v2.mp4"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (req.headers.has("range")) return; // Browser media range requests must not receive a cached full response.
  const fonts = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !fonts) return;            // e.g. dictionary audio: leave to the network
  const page = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("index.html");
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, {ignoreSearch: page});
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone()); return r; });
    if (page) return net.catch(() => hit || c.match("index.html"));
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  }));
});
