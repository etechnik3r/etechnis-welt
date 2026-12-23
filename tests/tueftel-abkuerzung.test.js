// Kein Level darf mit weniger Teilen als vorgesehen lösbar sein (Stichprobe, siehe abkuerzung.js).
// Start: node --test tests/tueftel-abkuerzung.test.js   Jedes Level rechnet in einem eigenen Prozess.
const test = require("node:test"), assert = require("node:assert"), os = require("os"), path = require("path"), { execFile } = require("child_process");
const LEVEL = require("../data/tueftel-level.json").level;
test("Abkürzungen", { concurrency: os.availableParallelism() }, async (t) => {
    await Promise.all(LEVEL.filter((l) => l.par > 1).map((l) => t.test(l.id, () => new Promise((gut, schlecht) => execFile(process.execPath, [path.join(__dirname, "abkuerzung.js"), l.id, "60", "400"], (e, aus) => {
        try { assert.ifError(e); assert.match(aus, /Abkürzungen: 0\s*$/); gut(); } catch (f) { schlecht(f); }
    })))));
});
