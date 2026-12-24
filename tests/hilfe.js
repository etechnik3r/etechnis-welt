// Gemeinsame Helfer: bedient das Spiel wie ein Mensch über echte Zeigerereignisse
const fs = require("fs"), path = require("path");
const { TYPEN } = require("../js/tueftel-physik.js");
const LEVEL = JSON.parse(fs.readFileSync(path.join(__dirname, "../data/tueftel-level.json"), "utf8")).level;
const zustand = (p) => p.evaluate(() => tueftelTest.zustand());
async function ort(p, x, y) { const r = await p.locator("#bild").boundingBox(), z = await zustand(p); return [r.x + x * z.mass, r.y + y * z.mass]; }
async function ziehe(p, von, nach) { await p.mouse.move(...von); await p.mouse.down(); await p.mouse.move((von[0] + nach[0]) / 2, (von[1] + nach[1]) / 2, { steps: 4 }); await p.mouse.move(...nach, { steps: 4 }); await p.mouse.up(); }
async function mitteVon(p, sel) { let r; while (!(r = await p.locator(sel).boundingBox())) await p.waitForTimeout(30); return [r.x + r.width / 2, r.y + r.height / 2]; }
// Freies Bauen: zur Gruppe blättern, in der das Teil liegt
async function hole(p, typ) { for (let n = 0; n < 9 && !await p.locator(`.stueck[data-typ=${typ}]`).count() && await p.locator(".stueck.mehr").count(); n++) await p.locator(".stueck.mehr").click(); }
async function setze(p, t, vorgabe) {
    await hole(p, t.typ);
    await ziehe(p, await mitteVon(p, `.stueck[data-typ=${t.typ}]`), await ort(p, t.x, t.y));
    const art = TYPEN[t.typ].dreh, frei = art === "frei";
    if (art === "seite" && t.dreh < 0 !== (vorgabe || 0) < 0) await p.locator("#griffe [data-g=kipp]").click();
    for (let d = (t.dreh || 0) - (vorgabe || 0); frei && d; d -= Math.sign(d) * (TYPEN[t.typ].schritt || 15)) await p.locator(`#griffe [data-g=${d > 0 ? "rechts" : "links"}]`).click();
    for (let k = t.kraft ? (t.kraft - (t.ab || 1) + 3) % 3 : 0; k; k--) await p.locator("#griffe [data-g=kraft]").click();
}
async function loese(p, l) { for (const t of l.loesung) await setze(p, t, l.vorrat.find((v) => v.typ === t.typ).dreh); }
async function oeffne(p, basis, nr) { await p.goto(basis + "/tueftelmaschine.html"); await p.waitForSelector("body[data-bereit]"); if (nr !== undefined) { await p.locator(".feld").nth(nr).click(); await los(p); } }
// Missionsfenster wegtippen, falls es da ist
async function los(p) { const k = p.locator("#mission .gross").last(); if (await k.count()) { await k.click(); await p.waitForSelector("#mission", { state: "detached" }); } }
const ALLE = Object.fromEntries(LEVEL.map((l) => [l.id, 1]));
const freischalten = (p, hilfe = "spaeter") => p.addInitScript(([s, hilfe]) => { if (!localStorage.getItem("ew-tueftel-v1")) localStorage.setItem("ew-tueftel-v1", JSON.stringify({ v: 1, sterne: s, hilfe })); }, [ALLE, hilfe]);
// Server und Browser für eine Testdatei; seite() öffnet ein sauberes Fenster und sammelt jeden Konsolenfehler
function browser(test) {
    const assert = require("node:assert"), { chromium } = require("playwright"), server = require("./server.js"); let srv, br, basis;
    test.before(async () => { srv = await server(0); basis = "http://localhost:" + srv.address().port; br = await chromium.launch(); });
    test.after(async () => { await br.close(); srv.close(); });
    return {
        basis: () => basis,
        async seite(b, h, opt = {}) {
            const c = await br.newContext({ viewport: { width: b, height: h }, serviceWorkers: opt.offline ? "allow" : "block", hasTouch: !!opt.touch }), p = await c.newPage();
            p.fehler = []; p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning" && !/Service Worker registration blocked by Playwright/.test(m.text())) p.fehler.push(m.text()); }); p.on("pageerror", (e) => p.fehler.push(e.stack));
            p.on("request", (r) => { if (!r.url().startsWith(basis) && !r.url().startsWith("data:")) p.fehler.push("fremd: " + r.url()); });
            if (!opt.neu) await freischalten(p, opt.hilfe);
            return p;
        },
        async zu(p) { assert.deepEqual(p.fehler, []); await p.context().close(); }
    };
}
// Ersatz für die Sprachausgabe (im Testbrowser gibt es keine Stimmen): merkt sich alles Gesagte in window.gesagt
function stimme(art) {
    window.gesagt = []; let reihe = [], jetzt = null; const stimmen = art === "stumm" ? [{ lang: "en-US", name: "Englisch", localService: true }] : [{ lang: "de-DE", name: "Test", localService: true }];
    const weiter = () => { if (jetzt || !reihe.length) return; const u = jetzt = reihe.shift(); if (art === "stumm") { jetzt = null; reihe = []; u.onerror({ error: "language-unavailable" }); return; } gesagt.push(u.text); u.onstart(); setTimeout(() => { if (jetzt !== u) return; jetzt = null; u.onend(); weiter(); }, 400); };
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => stimmen, speak: (u) => { reihe.push(u); setTimeout(weiter, 0); }, cancel: () => { const u = jetzt; reihe = []; jetzt = null; if (u) setTimeout(() => u.onerror({ error: "interrupted" }), 0); }, resume() {}, paused: false, get speaking() { return !!jetzt; }, get pending() { return reihe.length > 0; }, addEventListener() {} } });
}
const nr = (id) => { const i = LEVEL.findIndex((l) => l.id === id); if (i < 0) throw Error("Level " + id); return i; };      // Platz in der Reihenfolge
module.exports = { hole, nr, LEVEL, los, zustand, ort, ziehe, mitteVon, setze, loese, oeffne, freischalten, browser, stimme };
