// Kleiner Dateiserver für Browsertests:  node tests/server.js [port]
const http = require("http"), fs = require("fs"), path = require("path"), wurzel = path.join(__dirname, "..");
const ART = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".JPG": "image/jpeg" };
module.exports = (port) => new Promise((ok) => {
    const s = http.createServer((q, a) => {
        let p = decodeURIComponent(new URL(q.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
        const f = path.join(wurzel, path.normalize(p));
        fs.readFile(f, (e, d) => { if (e || !f.startsWith(wurzel)) { a.writeHead(404); a.end(); return; } a.writeHead(200, { "Content-Type": ART[path.extname(f)] || "application/octet-stream" }); a.end(d); });
    });
    s.listen(port || 0, "127.0.0.1", () => ok(s));
});
if (require.main === module) module.exports(+process.argv[2] || 8080).then((s) => console.log("http://localhost:" + s.address().port + "/tueftelmaschine.html"));
