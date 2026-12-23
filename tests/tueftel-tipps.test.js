// Löst jedes Level nur mit den Tipps, Teile absichtlich danebengelegt. Start: node --test tests/tueftel-tipps.test.js
const test = require("node:test"), assert = require("node:assert"), H = require("./hilfe.js");
const { seite, zu, basis } = H.browser(test);
test("Nur mit Tipps", { concurrency: 6 }, async (t) => {
    const T = [];
    // Ein Kind, das nur den Tipps folgt: Teil ungefähr in den Kreis, dann drehen, bis es zum hellen Bild passt
    for (let teil = 0; teil < H.LEVEL.length; teil += 3) T.push(t.test(`Nur mit Tipps: Level ${teil + 1} bis ${teil + 3}`, async () => {
        const p = await seite(1024, 768);
        for (let i = teil; i < Math.min(teil + 3, H.LEVEL.length); i++) {
            const l = H.LEVEL[i]; await H.oeffne(p, basis(), i);
            const z = () => H.zustand(p), text = () => p.locator("#text").textContent(), dreh0 = (t) => l.vorrat.find((v) => v.typ === t.typ).dreh;
            for (let k = 0; k < l.par; k++) {
                for (let n = 0; n < 3 && (await z()).tipp.stufe < 3; n++) await p.locator("#tipp").click();
                const t = (await z()).tipp, s = l.loesung[t.ziel]; assert.equal(t.stufe, 3, l.id); assert.ok(!t.genau, l.id);
                await H.setze(p, { ...s, x: s.x + (k % 2 ? -18 : 18), y: Math.min(s.y + 14, 500) }, dreh0(s)); assert.match(await text(), /^Super, das sitzt!/, l.id);
            }
            // Reicht das noch nicht, zeigt der nächste Tipp das helle Bild zum Einrasten
            for (let n = 0; ; n++) {
                assert.ok(n <= l.par, l.id); await p.waitForTimeout(460); await p.locator("#start").click();
                await p.waitForFunction(() => document.querySelector("#sieg") || !tueftelTest.zustand().laeuft, null, { timeout: 20000 });
                if (await p.locator("#sieg").count()) break;
                if (!(await z()).tipp.genau) await p.locator("#tipp").click();
                const { tipp, teile } = await z(); assert.ok(tipp.genau, l.id); const s = l.loesung[tipp.ziel], t = teile.filter((x) => x.typ === s.typ).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
                await H.ziehe(p, await H.ort(p, t.x, t.y), await H.ort(p, s.x + (t.x > s.x ? -10 : 10), s.y)); assert.match(await text(), /^Super, das sitzt!/, l.id);
            }
        }
        await zu(p);
    }));
    await Promise.all(T);
});
