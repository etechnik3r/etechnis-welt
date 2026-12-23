// Gemeinsame Helfer: bedient das Spiel wie ein Mensch über echte Zeigerereignisse
const fs = require("fs"), path = require("path");
const LEVEL = JSON.parse(fs.readFileSync(path.join(__dirname, "../data/tueftel-level.json"), "utf8")).level;
const zustand = (p) => p.evaluate(() => tueftelTest.zustand());
async function ort(p, x, y) { const r = await p.locator("#bild").boundingBox(), z = await zustand(p); return [r.x + x * z.mass, r.y + y * z.mass]; }
async function ziehe(p, von, nach) { await p.mouse.move(...von); await p.mouse.down(); await p.mouse.move((von[0] + nach[0]) / 2, (von[1] + nach[1]) / 2, { steps: 4 }); await p.mouse.move(...nach, { steps: 4 }); await p.mouse.up(); }
async function mitteVon(p, sel) { let r; while (!(r = await p.locator(sel).boundingBox())) await p.waitForTimeout(30); return [r.x + r.width / 2, r.y + r.height / 2]; }
async function setze(p, t, vorgabe) {
    await ziehe(p, await mitteVon(p, `.stueck[data-typ=${t.typ}]`), await ort(p, t.x, t.y));
    const frei = !["domino", "wippe", "kugel", "glocke"].includes(t.typ);
    for (let d = (t.dreh || 0) - (vorgabe || 0); frei && d; d -= Math.sign(d) * 15) await p.locator(`#griffe [data-g=${d > 0 ? "rechts" : "links"}]`).click();
}
async function loese(p, l) { for (const t of l.loesung) await setze(p, t, l.vorrat.find((v) => v.typ === t.typ).dreh); }
async function oeffne(p, basis, nr) { await p.goto(basis + "/tueftelmaschine.html"); await p.waitForSelector("body[data-bereit]"); if (nr !== undefined) { await p.locator(".feld").nth(nr).click(); await los(p); } }
// Missionsfenster wegtippen, falls es da ist
async function los(p) { const k = p.locator("#mission .gross").last(); if (await k.count()) { await k.click(); await p.waitForSelector("#mission", { state: "detached" }); } }
const ALLE = Object.fromEntries(LEVEL.map((l) => [l.id, 1]));
const freischalten = (p) => p.addInitScript((s) => { if (!localStorage.getItem("ew-tueftel-v1")) localStorage.setItem("ew-tueftel-v1", JSON.stringify({ v: 1, sterne: s })); }, ALLE);
module.exports = { LEVEL, los, zustand, ort, ziehe, mitteVon, setze, loese, oeffne, freischalten };
