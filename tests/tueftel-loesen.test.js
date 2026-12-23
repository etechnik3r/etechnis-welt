// Löst jedes Level mit der Maus in drei Bildschirmgrößen. Start: node --test tests/tueftel-loesen.test.js
const test = require("node:test"), assert = require("node:assert"), H = require("./hilfe.js");
const { seite, zu, basis } = H.browser(test);
const GROESSEN = { pc: [1440, 900], tablet: [1024, 768], handy: [844, 390] }, JE = 6;
test("Level lösen", { concurrency: 9 }, async (t) => {
    const T = [];
    for (const [name, [b, h]] of Object.entries(GROESSEN)) for (let teil = 0; teil < H.LEVEL.length; teil += JE) T.push(t.test(`${name}: Level ${teil + 1} bis ${teil + JE}`, async () => {
        const p = await seite(b, h);
        for (let i = teil; i < Math.min(teil + JE, H.LEVEL.length); i++) {
            await H.oeffne(p, basis(), i); await H.loese(p, H.LEVEL[i]);
            assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), true, "Seite darf nicht scrollen");
            await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 20000 });
            assert.equal((await H.zustand(p)).sterne[H.LEVEL[i].id], 2);
        }
        await zu(p);
    }));
    // Ein Kind, das nur den Tipps folgt: Teil ungefähr in den Kreis, dann drehen, bis es zum hellen Bild passt
    for (let teil = 0; teil < H.LEVEL.length; teil += JE) T.push(t.test(`Nur mit Tipps: Level ${teil + 1} bis ${teil + JE}`, async () => {
        const p = await seite(1024, 768);
        for (let i = teil; i < Math.min(teil + JE, H.LEVEL.length); i++) {
            const l = H.LEVEL[i]; await H.oeffne(p, basis(), i);
            for (let k = 0; k < l.par; k++) {
                let z; for (let n = 0; n < 3 && (z = (await H.zustand(p)).tipp).stufe < 3; n++) { await p.locator("#tipp").click(); z = (await H.zustand(p)).tipp; if (z.stufe === 3) break; }
                assert.equal(z.stufe, 3, l.id); const s = l.loesung[z.ziel], weit = k % 2 ? -18 : 18;
                await H.setze(p, { ...s, x: s.x + weit, y: Math.min(s.y + 14, 500) }, l.vorrat.find((v) => v.typ === s.typ).dreh);
                assert.equal(await p.locator("#text").textContent(), "Super, das passt genau!", l.id);
            }
            await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 20000 });
        }
        await zu(p);
    }));
    await Promise.all(T);
});
