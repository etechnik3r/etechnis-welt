// Start: node --test tests/tueftel-browser.test.js
// Braucht Playwright mit Chromium (npm i -D playwright, falls nicht vorhanden).
const test = require("node:test"), assert = require("node:assert");
const { chromium } = require("playwright"), H = require("./hilfe.js"), server = require("./server.js");
const GROESSEN = { pc: [1440, 900], tablet: [1024, 768], handy: [844, 390] };
let srv, basis, br;
test.before(async () => { srv = await server(0); basis = "http://localhost:" + srv.address().port; br = await chromium.launch(); });
test.after(async () => { await br.close(); srv.close(); });
async function seite(b, h, opt = {}) {
    const c = await br.newContext({ viewport: { width: b, height: h }, serviceWorkers: "block", hasTouch: !!opt.touch }), p = await c.newPage();
    p.fehler = []; p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning" && !/Service Worker registration blocked by Playwright/.test(m.text())) p.fehler.push(m.text()); }); p.on("pageerror", (e) => p.fehler.push(e.stack));
    p.on("request", (r) => { if (!r.url().startsWith(basis) && !r.url().startsWith("data:")) p.fehler.push("fremd: " + r.url()); });
    if (!opt.neu) await H.freischalten(p);
    return p;
}
const zu = async (p) => { assert.deepEqual(p.fehler, []); await p.context().close(); };

test("Browser", { concurrency: 4 }, async (t) => {
    const T = [];
    const pruefe = (name, f) => T.push(t.test(name, f));
    for (const [name, [b, h]] of Object.entries(GROESSEN)) for (const teil of [0, 4]) pruefe(`${name}: Level ${teil + 1} bis ${teil + 4} mit der Maus lösen`, async () => {
        const p = await seite(b, h);
        for (let i = teil; i < teil + 4; i++) {
            await H.oeffne(p, basis, i); await H.loese(p, H.LEVEL[i]);
            assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), true, "Seite darf nicht scrollen");
            await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 15000 });
            assert.equal((await H.zustand(p)).sterne[H.LEVEL[i].id], 2);
        }
        await zu(p);
    });
    pruefe("Touch: antippen, setzen, ziehen, drehen", async () => {
        const p = await seite(844, 390, { touch: true, neu: true }); await H.oeffne(p, basis, 0);
        await p.touchscreen.tap(...await H.mitteVon(p, ".stueck")); await p.touchscreen.tap(...await H.ort(p, 357, 235));
        assert.equal((await H.zustand(p)).teile.length, 1);
        await p.touchscreen.tap(...await H.mitteVon(p, "#griffe [data-g=rechts]"));
        assert.equal((await H.zustand(p)).teile[0].dreh, 30);
        await p.touchscreen.tap(...await H.mitteVon(p, "#undo"));
        assert.equal((await H.zustand(p)).teile[0].dreh, 15);
        // echtes Ziehen mit dem Finger über das Protokoll
        const c = await p.context().newCDPSession(p), a = await H.ort(p, 357, 235), z = await H.ort(p, 357, 435);
        const f = (type, q) => c.send("Input.dispatchTouchEvent", { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
        await f("touchStart", a); await f("touchMove", [a[0], a[1] + 30]); await f("touchMove", z); await f("touchEnd");
        assert.equal((await H.zustand(p)).teile[0].y, 435);
        assert.notEqual((await H.zustand(p)).ton, "aus");
        // neues Teil landet genau unter dem Finger, wie mit der Maus
        while (!await p.locator("#undo").isDisabled()) await p.locator("#undo").click();
        const v = await H.mitteVon(p, ".stueck");
        await f("touchStart", v); await f("touchMove", [v[0] + 40, v[1]]); await f("touchMove", a); await f("touchEnd");
        const neu = (await H.zustand(p)).teile[0]; assert.ok(Math.abs(neu.x - 357) <= 5 && Math.abs(neu.y - 235) <= 5, JSON.stringify(neu));
        await zu(p);
    });
    pruefe("Neben dem Bild losgelassen: Rückmeldung statt alter Meldung", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, 1); await H.setze(p, { typ: "domino", x: 60, y: 60 });
        await H.ziehe(p, await H.mitteVon(p, ".stueck"), [500, 760]);
        assert.equal((await H.zustand(p)).teile.length, 1); assert.match(await p.locator("#text").textContent(), /wieder im Vorrat/); await zu(p);
    });
    pruefe("Dominostein von weit oben: Hinweis, dass er nach unten rutscht", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, 1); await H.setze(p, { typ: "domino", x: 60, y: 60 });
        assert.match(await p.locator("#text").textContent(), /nach unten gerutscht/); await zu(p);
    });
    pruefe("Handy: Beschriftungen mindestens 16 px und nicht abgeschnitten", async () => {
        for (const [b, h] of [[844, 390], [667, 375], [390, 844]]) { const p = await seite(b, h); await H.oeffne(p, basis, 8);
            const eng = await p.evaluate(() => [...document.querySelectorAll(".stueck span, .links .knopf, .hoch")].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth || e.getBoundingClientRect().right > e.closest(".stueck, .links, .rechts").getBoundingClientRect().right + 1).map((e) => e.textContent.trim()));
            assert.deepEqual(eng, []);
            const q = p.locator(".quer"); if (await q.isVisible()) { const st = await p.locator("#start").boundingBox(), ba = await q.boundingBox(); assert.ok(st.y + st.height <= ba.y, "Banner verdeckt Start"); }
            await zu(p); }
    });
    pruefe("Fehlversuch: Teile bleiben, Hinweis und Spur erscheinen", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, 2);
        await H.setze(p, { typ: "feder", x: 700, y: 470, dreh: 0 }, 0); await p.locator("#start").click();
        await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 15000 });
        assert.equal((await H.zustand(p)).teile.length, 1); assert.match(await p.locator("#text").textContent(), /Folge den Punkten/);
        await zu(p);
    });
    pruefe("Tipp in drei Stufen", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, 2); const s = [];
        for (let i = 0; i < 3; i++) { await p.locator("#tipp").click(); s.push(await p.locator("#text").textContent()); assert.equal((await H.zustand(p)).tipp.stufe, i + 1); }
        assert.equal(new Set(s).size, 3); await zu(p);
    });
    pruefe("Vermutung: falscher Tipp kostet nichts", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, 0); await H.loese(p, H.LEVEL[0]);
        await p.locator("#frage").click(); await p.locator("#vermuten .antworten button").nth(1).click(); await p.locator("#start").click();
        await p.waitForSelector("#sieg"); assert.match(await p.locator("#sieg").textContent(), /Anders als vermutet/);
        assert.equal((await H.zustand(p)).sterne.luecke, 2); await zu(p);
    });
    pruefe("Ungültige Stelle: markiert, Start gesperrt", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, 8);
        for (const t of [["glocke", 300, 200], ["rampe", 300, 230]]) await H.setze(p, { typ: t[0], x: t[1], y: t[2] });
        await p.evaluate(() => { const s = JSON.parse(localStorage["ew-tueftel-v1"]); s.bau.frei = [{ typ: "kugel", x: 300, y: 200, dreh: 0 }, { typ: "rampe", x: 300, y: 200, dreh: 0 }]; localStorage["ew-tueftel-v1"] = JSON.stringify(s); });
        await H.oeffne(p, basis, 8); await p.locator("#start").click();
        assert.equal((await H.zustand(p)).laeuft, false); assert.match(await p.locator("#text").textContent(), /Kreuz/); await zu(p);
    });
    pruefe("Freies Bauen: merken, neu laden, laden, löschen", async () => {
        const p = await seite(1440, 900, { neu: true }); await H.oeffne(p, basis, 8);
        await H.setze(p, { typ: "kugel", x: 300, y: 100 }); await H.setze(p, { typ: "ventilator", x: 150, y: 400 }, 0);
        await p.locator("#merken").click(); await p.fill("#maschinen input", "<b>Rakete</b>"); await p.keyboard.press("Enter");
        await p.reload(); await p.waitForSelector("body[data-bereit]"); await p.locator(".feld").nth(8).click();
        assert.equal((await H.zustand(p)).teile.length, 2, "Bau bleibt nach Neuladen");
        await p.locator("#merken").click(); await p.getByText("Leeres Bild").click(); assert.equal((await H.zustand(p)).teile.length, 0);
        await p.locator("#merken").click(); await p.locator(".liste .knopf").first().click(); assert.equal((await H.zustand(p)).teile.length, 2);
        await p.locator("#merken").click(); await p.locator(".liste .knopf").nth(1).click(); await p.locator(".liste .knopf").nth(1).click();
        assert.equal((await H.zustand(p)).eigene.length, 0); await zu(p);
    });
    pruefe("Einstellungen: Ton, Zeitlupe, Löschen nur mit Rückfrage", async () => {
        const p = await seite(844, 390); await H.oeffne(p, basis); await p.locator("[data-rad]:visible").click();
        await p.locator(".schalter").nth(1).click(); assert.equal((await H.zustand(p)).lupe, true);
        await p.getByText("Fortschritt löschen").click(); assert.equal(Object.keys((await H.zustand(p)).sterne).length, 8);
        await p.getByText("Ja, löschen").click(); assert.equal(Object.keys((await H.zustand(p)).sterne).length, 0);
        await p.waitForFunction(() => document.querySelectorAll(".feld.zu").length === 6); await zu(p);
    });
    pruefe("Bedienflächen und Schrift groß genug, auch auf dem kleinen Handy", async () => {
        const p = await seite(667, 375); for (const nr of [0, 7, 8]) {
            await H.oeffne(p, basis, nr);
            const klein = await p.evaluate(() => [...document.querySelectorAll("#spiel button")].filter((b) => b.offsetParent && b.id !== "ohr").map((b) => { const r = b.getBoundingClientRect(); return [b.id || b.dataset.typ, r.width, r.height, parseFloat(getComputedStyle(b.querySelector("span") || b).fontSize), r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1]; }).filter((r) => r[1] < 43.5 || r[2] < 43.5 || r[3] < 14 || !r[4]));
            assert.deepEqual(klein, []);
        } await zu(p);
    });
    pruefe("Zurück gleich nach dem Klingeln verliert den Sieg nicht", async () => {
        const p = await seite(1024, 768, { neu: true }); await H.oeffne(p, basis, 0); await H.loese(p, H.LEVEL[0]); await p.locator("#start").click();
        await p.waitForFunction(() => tueftelTest.lauf()?.gewonnen); assert.equal((await H.zustand(p)).sterne.luecke, 2); await p.locator("#start").click();
        await p.waitForSelector("#sieg", { timeout: 1000 }); await p.reload(); await p.waitForSelector("body[data-bereit]"); assert.equal((await H.zustand(p)).sterne.luecke, 2); await zu(p);
    });
    pruefe("Voller Speicher wird gemeldet", async () => {
        const p = await seite(1024, 768, { neu: true }); await p.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error("voll"); }; });
        await H.oeffne(p, basis, 0); await H.loese(p, H.LEVEL[0]); await p.locator("#start").click(); await p.waitForSelector("#sieg"); assert.match(await p.locator("#sieg").textContent(), /speichert deine Sterne gerade nicht/); await zu(p);
    });
    pruefe("Tipp 3 richtet sich nach dem gesetzten Teil", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, 5); await H.setze(p, { typ: "ventilator", x: 120, y: 420, dreh: 0 }, -90);
        for (let i = 0; i < 3; i++) await p.locator("#tipp").click(); assert.doesNotMatch(await p.locator("#text").textContent(), /Dreh/); await zu(p);
    });
    pruefe("Pause nach fünf gelösten Leveln", async () => {
        const p = await seite(1440, 900, { neu: true }); await H.oeffne(p, basis, 0);
        for (let i = 0; i < 5; i++) { await H.los(p); await H.loese(p, H.LEVEL[i]); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 15000 }); assert.equal(await p.locator("#pause").count(), 0); await p.locator("#sieg .gross").click(); }
        await p.waitForSelector("#pause"); await p.getByText("Weiterspielen").click(); assert.equal((await H.zustand(p)).level, H.LEVEL[5].id); await zu(p);
    });
    pruefe("Start/Zurück im Dauerfeuer, Größe ändern, kaputter Speicher", async () => {
        const p = await seite(1024, 768); await p.addInitScript(() => localStorage.setItem("ew-tueftel-v1", '{"sterne":{"luecke":"x"},"eigene":[{"name":"x","teile":[{"typ":"constructor","x":300,"y":300}]}],"bau":{"luecke":[{"typ":"unsinn"},null,{"typ":"rampe","x":"a"}]}}'));
        await H.oeffne(p, basis, 0); for (let i = 0; i < 12; i++) { await p.locator("#start").click(); await p.waitForTimeout(i % 3 * 200); }
        await p.setViewportSize({ width: 700, height: 350 }); await p.setViewportSize({ width: 390, height: 844 }); await p.setViewportSize({ width: 1024, height: 768 });
        await p.waitForFunction(() => document.querySelector("#bild").clientWidth > 700, null, { timeout: 2000 }); const r = await p.locator("#bild").boundingBox(); assert.ok(r.width > 700 && Math.abs(r.width / r.height - 1000 / 560) < 0.02); await zu(p);
    });
    pruefe("Service Worker: spielt offline weiter", async () => {
        const c = await br.newContext(), p = await c.newPage(); await H.oeffne(p, basis);
        await p.waitForFunction(async () => { const k = await caches.keys(); return k.length && (await (await caches.open(k[0])).match("data/tueftel-level.json?v=" + document.querySelector("script[src]").src.split("?v=")[1])); });
        await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForFunction(() => navigator.serviceWorker.controller);
        await c.setOffline(true); await p.reload(); await p.waitForSelector("body[data-bereit]"); assert.equal(await p.locator(".feld").count(), 9); await c.close();
    });
    pruefe("Startseite verlinkt das Spiel, bestehende Seiten ohne Fehler", async () => {
        const p = await seite(1280, 800); await p.goto(basis + "/index.html"); assert.equal(await p.locator('a[href="tueftelmaschine.html"]').count(), 2);
        for (const s of ["programmieren-lernen", "dienstplaner", "dienstplan-apotheke", "elektroauto-kostenvergleich", "elektroauto-nachtfahrt", "escape-rooms", "waermepumpe-heizkurve", "weihnachtsquiz", "zendure-simulation"]) { const a = await p.goto(basis + "/" + s + ".html"); assert.equal(a.status(), 200); }
        await zu(p);
    });
    await Promise.all(T);
});
