// Kein Level darf mit weniger Teilen als vorgesehen lösbar sein (Stichprobe, siehe abkuerzung.js).
// Start: node --test tests/tueftel-abkuerzung.test.js   Jedes Level rechnet in einem eigenen Prozess.
const test = require("node:test"), assert = require("node:assert"), os = require("os"), path = require("path"), { execFile } = require("child_process");
const LEVEL = require("../data/tueftel-level.json").level;
test("Abkürzungen", { concurrency: os.availableParallelism() }, async (t) => {
    await Promise.all(LEVEL.filter((l) => l.par > 1).flatMap((l) => Array.from({ length: l.par > 3 ? 8 : 1 }, (_, k, von = l.par > 3 ? 8 : 1) => t.test(l.id + (von > 1 ? ` ${k + 1}/${von}` : ""), () => new Promise((gut, schlecht) => execFile(process.execPath, [path.join(__dirname, "abkuerzung.js"), l.id, "60", "400", `${k}/${von}`], (e, aus) => {
        try { assert.ifError(e); assert.match(aus, /Abkürzungen: 0\s*$/); gut(); } catch (f) { schlecht(f); }
    }))))));});
// Das falsche Teil (zu leichte Kugel, raues Holz) darf nirgends zum Ziel führen, siehe falsch.js
test("Falsche Teile", { concurrency: os.availableParallelism() }, async (t) => {
    await Promise.all(LEVEL.filter((l) => l.vorrat.some((v) => v.nein)).map((l) => t.test(l.id, () => new Promise((gut, schlecht) => execFile(process.execPath, [path.join(__dirname, "falsch.js"), l.id], (e, aus) => {
        try { assert.ifError(e); assert.match(aus, /Treffer: 0\s*$/); gut(); } catch (f) { schlecht(f); }
    })))));
});
