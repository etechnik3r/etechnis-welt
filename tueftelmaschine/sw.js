/* Service Worker: offline spielbar und Erkennung neuer Fassungen.
   Beim Deploy CACHE und ?v= erhöhen.
   Unter derselben Domain liegen weitere Seiten (z. B. etechnis-welt):
   deshalb nur Caches mit eigenem Vorsatz "tueftel-" anfassen. */
const CACHE = "tueftel-v1";

const CORE = [
    "./",
    "index.html",
    "css/tueftel.css?v=13",
    "js/planck.min.js?v=13",
    "js/tueftel-physik.js?v=13",
    "js/tueftel-bild.js?v=13",
    "js/tueftel-mission.js?v=13",
    "js/tueftel-ton.js?v=13",
    "js/tueftel-stimme.js?v=13",
    "js/tueftel-versuche.js?v=13",
    "js/tueftel-labor.js?v=13",
    "js/tueftel-spiel.js?v=13",
    "data/tueftel-level.json?v=13",
    "manifest.webmanifest",
    "icons/icon-192.png",
    "icons/icon-512.png",
];

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k.startsWith("tueftel-") && k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Seiten network-first, alles andere cache-first. Gesucht wird nur im eigenen Cache.
self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
    const seite = req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
    const merke = (res) => {
        if (res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
    };
    const ausCache = (was) => caches.open(CACHE).then((c) => c.match(was));
    event.respondWith(seite
        ? fetch(req, { cache: "no-cache" }).then(merke).catch(() => ausCache(req).then((hit) => hit || ausCache("index.html")))
        : ausCache(req).then((hit) => hit || fetch(req).then(merke)));
});

self.addEventListener("message", (event) => {
    if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});
