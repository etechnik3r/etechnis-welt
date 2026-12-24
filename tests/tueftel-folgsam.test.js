// Ein Kind, das die Lösung nicht kennt und nur tut, was Fips sagt und das Bild zeigt. Start: node --test tests/tueftel-folgsam.test.js
const test = require("node:test"), assert = require("node:assert"), H = require("./hilfe.js");
const { seite, zu, basis } = H.browser(test);
const MAL = ["", "einmal", "zweimal", "dreimal", "viermal", "fünfmal", "sechsmal", "siebenmal", "achtmal", "neunmal", "zehnmal", "elfmal", "zwölfmal"];
test("Nur auf Fips hören", { concurrency: 9 }, async (t) => {
    const T = [], ergebnis = [];
    for (let teil = 0; teil < 9; teil++) T.push(t.test("Gruppe " + (teil + 1), async () => {
        const p = await seite(1024, 768), text = () => p.locator("#text").textContent(), z = () => H.zustand(p);
        for (let i = teil; i < H.LEVEL.length; i += 9) {
            const l = H.LEVEL[i]; let starts = 0, tipps = 0; await H.oeffne(p, basis(), i);
            const drehe = async (satz) => { if (/Kipp .* auf die andere Seite|andersherum (laufen|drehen)/.test(satz)) await p.locator("#griffe [data-g=kipp]").click(); const m = /Dreh .*?(\S+mal) nach (rechts|links)/.exec(satz); for (let n = m ? MAL.indexOf(m[1]) : 0; n > 0; n--) await p.locator(`#griffe [data-g=${m[2]}]`).click();
                const k = /auf Stärke (\d)/.exec(satz); for (let n = 0; k && n < 3 && (await z()).wahl.kraft !== +k[1]; n++) await p.locator("#griffe [data-g=kraft]").click(); };
            // Tippt bis zur dritten Stufe und legt das Teil in den Kreis, so wie er zu sehen ist
            const nachTipp = async () => {
                let s, n = 0; do { assert.ok(n++ < 8, `${l.id}: Tipp kommt nicht weiter, ${await text()}`); await p.locator("#tipp").click(); tipps++; s = (await z()).tipp; } while (s.stufe < 3);
                const satz = await text(), ziel = l.loesung[s.ziel], x = ziel.x + (s.genau ? 0 : (s.ziel * 37 + ziel.x) % 24 - 12), da = (await z()).teile.filter((o) => o.typ === ziel.typ), vorrat = l.vorrat.find((v) => v.typ === ziel.typ).anzahl;
                if (da.length < vorrat && !/^Es fehlt nicht viel/.test(satz)) await H.ziehe(p, await H.mitteVon(p, `.stueck[data-typ=${ziel.typ}]`), await H.ort(p, x, ziel.y));
                else { const o = da.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; await H.ziehe(p, await H.ort(p, o.x, o.y), await H.ort(p, x, ziel.y)); }
                await drehe(satz);
            };
            await nachTipp();
            for (;;) {
                await p.waitForTimeout(320); await p.locator("#start").click(); starts++; assert.ok(starts <= 12, `${l.id}: ${await text()}`);
                await p.waitForFunction(() => document.querySelector("#sieg") || !tueftelTest.zustand().laeuft, null, { timeout: 20000 });
                if (await p.locator("#sieg").count()) break;
                const satz = await text(), w = (await z()).wahl, s = /Schieb .* ein kleines Stück nach (\S+)\./.exec(satz);
                if (s && w) { const d = { rechts: [15, 0], links: [-15, 0], oben: [0, -15], unten: [0, 15] }[s[1]]; await H.ziehe(p, await H.ort(p, w.x, w.y), await H.ort(p, w.x + d[0], w.y + d[1])); }
                else if (/^Gute Stelle/.test(satz) && w) await drehe(satz);
                else await nachTipp();
            }
            ergebnis.push([i + 1, starts, tipps]);
        }
        await zu(p);
    }));
    await Promise.all(T); assert.equal(ergebnis.length, H.LEVEL.length);
    t.diagnostic("Level: Starts/Tipps  " + ergebnis.sort((a, b) => a[0] - b[0]).map((e) => `${e[0]}: ${e[1]}/${e[2]}`).join("  "));
});
