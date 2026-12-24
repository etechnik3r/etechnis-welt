// Bedienung. Start: node --test tests/tueftel-browser.test.js   (alle Level lösen: tueftel-loesen.test.js)
// Braucht Playwright mit Chromium (npm i -D playwright, falls nicht vorhanden).
const test = require("node:test"), assert = require("node:assert");
const H = require("./hilfe.js");
const { seite: roh, zu, basis: wo } = H.browser(test), nr = H.nr;
const seite = (b, h, opt) => roh(b, h, { hilfe: "gleich", ...opt });      // Hinweise ohne Wartezeit; die Dosierung hat eigene Tests
const FREI = H.LEVEL.length;      // Kachel „Freies Bauen“ kommt nach allen Leveln

test("Browser", { concurrency: 4 }, async (t) => {
    const T = [], basis = wo();
    const pruefe = (name, f) => T.push(t.test(name, f));
    pruefe("Touch: antippen, setzen, ziehen, drehen", async () => {
        const p = await seite(844, 390, { touch: true, neu: true }); await H.oeffne(p, basis, nr("luecke"));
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
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("umfaller")); await H.setze(p, { typ: "domino", x: 60, y: 60 });
        await H.ziehe(p, await H.mitteVon(p, ".stueck"), [500, 760]);
        assert.equal((await H.zustand(p)).teile.length, 1); assert.match(await p.locator("#text").textContent(), /wieder im Vorrat/); await zu(p);
    });
    pruefe("Dominostein von weit oben: Hinweis, dass er nach unten rutscht", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("umfaller")); await H.setze(p, { typ: "domino", x: 60, y: 60 });
        assert.match(await p.locator("#text").textContent(), /nach unten gerutscht/); await zu(p);
    });
    pruefe("Handy: Beschriftungen mindestens 16 px und nicht abgeschnitten", async () => {
        for (const [b, h] of [[844, 390], [667, 375], [390, 844]]) { const p = await seite(b, h); await H.oeffne(p, basis, FREI);
            const eng = await p.evaluate(() => [...document.querySelectorAll(".stueck span, .links .knopf, .hoch")].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth || e.getBoundingClientRect().right > (e.id === "undo" ? innerWidth : e.closest(".stueck, .links, .rechts, .leiste").getBoundingClientRect().right + 1)).map((e) => e.textContent.trim()));
            assert.deepEqual(eng, []);
            const q = p.locator(".quer"); if (await q.isVisible()) { const st = await p.locator("#start").boundingBox(), ba = await q.boundingBox(); assert.ok(st.y + st.height <= ba.y, "Banner verdeckt Start"); }
            await zu(p); }
    });
    pruefe("Fehlversuch: Teile bleiben, Hinweis und Spur erscheinen", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("huepfer"));
        await H.setze(p, { typ: "feder", x: 700, y: 470, dreh: 0 }, 0); await p.locator("#start").click();
        await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 15000 });
        assert.equal((await H.zustand(p)).teile.length, 1); assert.match(await p.locator("#text").textContent(), /roten Punkte/);
        await zu(p);
    });
    pruefe("Tipp in drei Stufen", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("huepfer")); const s = [];
        for (let i = 0; i < 3; i++) { await p.locator("#tipp").click(); s.push(await p.locator("#text").textContent()); assert.equal((await H.zustand(p)).tipp.stufe, i + 1); }
        assert.equal(new Set(s).size, 3); await zu(p);
    });
    pruefe("Tipp meint ein Teil, das schon im Bild liegt: Er nennt es beim Namen", async () => {
        const p = await seite(1024, 768), i = H.LEVEL.findIndex((l) => l.id === "kistenwippe"), l = H.LEVEL[i], text = () => p.locator("#text").textContent(); await H.oeffne(p, basis, i);
        const eis = l.loesung.find((t) => t.typ === "eis"); await H.setze(p, { ...eis, x: eis.x + 90, y: eis.y - 60, dreh: 0 }, 0);
        for (let n = 0; n < 3; n++) await p.locator("#tipp").click();
        assert.match(await text(), /^Schieb die Eisbahn in den Kreis\. Dreh sie einmal nach rechts\. [A-Z][^.]+\.$/); await zu(p);
    });
    pruefe("Alle Teile nur ein bisschen daneben: Fips zeigt den genauen Platz, statt ein Teil wegnehmen zu lassen", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("leitung")); await H.setze(p, { typ: "rohr", x: 220, y: 250, dreh: 0 }, 0); await H.setze(p, { typ: "rohr", x: 530, y: 400, dreh: -90 }, 0);
        await p.locator("#tipp").click(); await p.locator("#tipp").click(); assert.match(await p.locator("#text").textContent(), /Es fehlt nicht viel/); assert.equal((await H.zustand(p)).tipp.ziel, 1); await zu(p);
    });
    pruefe("Liegt ein Teil schon am richtigen Platz und ist nur schief, lässt der Tipp es drehen, statt ein zweites zu holen", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("zweihuepf")); await H.setze(p, { typ: "trampolin", x: 110, y: 475, dreh: 60 }, 0);
        await p.locator("#tipp").click(); await p.locator("#tipp").click(); const s = await p.locator("#text").textContent(); assert.match(s, /Dreh .* dreimal nach links/); assert.doesNotMatch(s, /noch ein/); await zu(p);
    });
    pruefe("Mehrere Pfeiltasten nacheinander sind ein einziger Schritt für Rückgängig, nach einer Pause ein neuer", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, FREI); await H.setze(p, { typ: "ballon", x: 400, y: 200 }, 0);
        const wo = () => p.evaluate(() => document.getElementById("undo").disabled); const los = async (n) => { for (let i = 0; i < n; i++) await p.keyboard.press("ArrowRight"); };
        await p.locator("#bild").focus(); await los(6); await p.waitForTimeout(1100); await los(3);
        for (let i = 0; i < 3; i++) { assert.equal(await wo(), false, "Schritt " + i); await p.locator("#undo").click(); }
        assert.equal(await wo(), true); await zu(p);
    });
    pruefe("Hochkant sieht nach dem Drehen wieder genauso aus wie vorher", async () => {
        const p = await seite(390, 844); await H.oeffne(p, basis, nr("finale4"));
        const wie = () => p.evaluate(() => [document.getElementById("spiel").className.trim(), Math.round(document.getElementById("start").getBoundingClientRect().height), Math.round(document.getElementById("vorrat").getBoundingClientRect().height)].join());
        const vorher = await wie();
        for (const [b, h] of [[844, 390], [390, 844], [1024, 768], [390, 844], [390, 700], [390, 844]]) { await p.setViewportSize({ width: b, height: h }); await p.waitForTimeout(500); if (h === 844) assert.equal(await wie(), vorher, "nach Drehen"); }
        await zu(p);
    });
    pruefe("Zwei Tabs: Einstellung im einen löscht keinen Stern aus dem anderen", async () => {
        const a = await seite(1024, 768, { neu: true }); await H.oeffne(a, basis, nr("luecke")); const b = await a.context().newPage(); await b.goto(basis + "/tueftelmaschine.html"); await b.waitForSelector(".feld");
        await H.loese(a, H.LEVEL[nr("luecke")]); await a.locator("#start").click(); await a.waitForSelector("#sieg");
        await b.waitForFunction(() => tueftelTest.zustand().sterne.luecke === 2);
        await b.locator("[data-rad]:visible").click(); await b.locator(".schalter").nth(1).click(); assert.equal((await H.zustand(b)).lupe, true);
        assert.equal(await a.evaluate(() => JSON.parse(localStorage.getItem("ew-tueftel-v1")).sterne.luecke), 2); await zu(a);
    });
    pruefe("Zwei Tabs mit derselben Aufgabe: Kein Teil geht verloren", async () => {
        const i = nr("umfaller"), l = H.LEVEL[i], a = await seite(1024, 768, { hilfe: "spaeter" }); await H.oeffne(a, basis, i); const b = await a.context().newPage(); await H.oeffne(b, basis, i);
        await H.setze(a, l.loesung[0]); await b.waitForFunction(() => tueftelTest.zustand().teile.length === 1);
        await H.setze(b, l.loesung[1]); await a.waitForFunction(() => tueftelTest.zustand().teile.length === 2);
        assert.equal(await a.evaluate((id) => JSON.parse(localStorage.getItem("ew-tueftel-v1")).bau[id].length, l.id), 2); await zu(a);
    });
    pruefe("Lange Maschine: Fips sagt, was so bleiben soll und wie viele Teile noch fehlen", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), l = H.LEVEL[nr("finale")]; await H.oeffne(p, basis, nr("finale")); const satz = [];
        for (const t of l.loesung.slice(0, 3)) { await H.setze(p, t, l.vorrat.find((v) => v.typ === t.typ).dreh || 0); await p.waitForTimeout(460); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); satz.push(await p.locator("#text").textContent()); }
        assert.match(satz[0], /^Super, die Rampe sitzt! Lass sie so\. Es fehlen noch drei Teile\./); assert.match(satz[1], /^Super, der Dominostein sitzt! Lass ihn so\. Es fehlen noch zwei Teile\./); assert.match(satz[2], /Jetzt fehlt nur noch ein Teil\./); await zu(p);
    });
    pruefe("Kugel hängt an einer Kante: Fips nennt die Ursache", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }); await H.oeffne(p, basis, nr("luecke")); await H.setze(p, { typ: "rampe", x: 430, y: 300, dreh: 15 }, 15);
        await p.waitForTimeout(400); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft && /Kante/.test(document.getElementById("text").textContent), null, { timeout: 20000 });
        assert.equal(await p.locator("#text").textContent(), "Die Kugel stößt gegen eine Kante und bleibt hängen."); await zu(p);
    });
    pruefe("Strom: Fips nennt die echte Ursache, wenn Strom oder Drehung nicht ankommt", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" });
        for (const [id, falsch, satz] of [["stromkanone", { typ: "kabel", x: 800, y: 440 }, /(^|^Super, [^!]*! )Die Konfetti-Kanone bekommt keinen Strom\./], ["stromlicht", { typ: "kabel", x: 800, y: 440 }, /(^|^Super, [^!]*! )Der Laser bekommt keinen Strom\./], ["kabel", { typ: "kabel", x: 200, y: 440 }, /(^|^Super, [^!]*! )Der Fahrstuhl bekommt keinen Strom\./], ["getriebe", { typ: "zahnrad", x: 420, y: 130 }, /(^|^Super, [^!]*! )Dein Zahnrad dreht sich nicht mit\./]]) {
            const l = H.LEVEL[nr(id)]; await H.oeffne(p, basis, nr(id)); for (const t of l.loesung) await H.setze(p, t.typ === falsch.typ ? falsch : t, l.vorrat.find((v) => v.typ === t.typ).dreh);
            await p.waitForTimeout(400); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft && !/^Schau genau hin/.test(document.getElementById("text").textContent), null, { timeout: 20000 }); assert.match(await p.locator("#text").textContent(), satz, id);
        }
        await zu(p);
    });
    pruefe("Handy hochkant: Die Griffe bleiben nah am gewählten Fahrstuhl", async () => {
        const p = await seite(390, 844, { touch: true });
        for (const id of ["staffel", "anstoss", "sonnenlift"]) { const l = H.LEVEL[nr(id)]; await H.oeffne(p, basis, nr(id)); await H.loese(p, l); const w = (await H.zustand(p)).wahl; assert.equal(w.typ, l.loesung.at(-1).typ); const o = await H.ort(p, w.x, w.y), g = await p.locator("#griffe").boundingBox(); assert.ok(Math.hypot(g.x + g.width / 2 - o[0], g.y + g.height / 2 - o[1]) < 0.36 * (await p.locator("#bild").boundingBox()).width, id); }
        await zu(p);
    });
    pruefe("Kleine Handys: Das Spielfeld nutzt den Platz, alle Knöpfe bleiben erreichbar", async () => {
        for (const [b, h, mind, frei] of [[568, 320, 395, 360], [640, 360, 500, 430], [667, 375, 528, 460], [844, 390, 570, 570], [390, 844, 390, 390], [360, 640, 360, 360]]) {
            const p = await seite(b, h, { touch: true });
            for (const [i, m] of [[nr("luecke"), mind], [nr("kabel"), mind], [nr("solar"), mind], [FREI, frei]]) {
                await H.oeffne(p, basis, i); await p.waitForTimeout(200); const r = await p.locator("#bild").boundingBox(); assert.ok(r.width >= m, `${b}x${h} Level ${i}: ${r.width}`);
                for (const id of ["#start", "#undo", "#lupe", "#zurKarte"].concat(i === FREI ? [] : ["#frage", "#tipp"])) { const k = await p.locator(id).boundingBox(); assert.ok(k && k.width >= 44 && k.height >= 43.5 && k.x >= 0 && k.x + k.width <= b + 0.5, `${b}x${h} ${id}`); }
            }
            await p.setViewportSize({ width: 1024, height: 768 }); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => document.getElementById("lupe").parentNode.className + document.getElementById("undo").parentNode.className), "rechtslinks"); await zu(p);
        }
    });
    pruefe("Antippen: Neben zwei Teilen zählt das nächstgelegene", async () => {
        const p = await seite(667, 375); await H.oeffne(p, basis, FREI); await H.setze(p, { typ: "kugel", x: 400, y: 200 }); await H.setze(p, { typ: "kiste", x: 490, y: 200 });
        for (const [x, typ] of [[427, "kugel"], [458, "kiste"], [427, "kugel"]]) { await p.mouse.click(...await H.ort(p, x, 200)); assert.equal((await H.zustand(p)).wahl.typ, typ); } await zu(p);
    });
    pruefe("Das Missionsbild liegt nicht auf dem Spielfeld und erscheint erst, wenn die Glocke klingelt", async () => {
        const p = await seite(1024, 768), l = H.LEVEL[nr("kabel")]; await H.oeffne(p, basis, nr("kabel"));
        const farbe = (x, y) => p.evaluate(([x, y]) => { const c = document.getElementById("bild"), k = c.width / 1000; const h = document.createElement("canvas"), g = h.getContext("2d"); h.width = h.height = 1; g.drawImage(c, x * k, y * k, 1, 1, 0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }, [x, y]);
        const leer = await farbe(l.mission.x, l.mission.y), daneben = await farbe(l.mission.x - 200, l.mission.y); assert.deepEqual(leer, daneben);
        await H.loese(p, l); await p.waitForTimeout(400); await p.locator("#start").click(); await p.waitForFunction(() => { const w = tueftelTest.lauf(); return w && w.gewonnen; }); await p.waitForTimeout(1300); assert.notDeepEqual(await farbe(500, 120), leer); await p.waitForSelector("#sieg"); await zu(p);
    });
    pruefe("Untere Glocke klingelt, Ballon klemmt: Fips spricht vom Ballon, nicht von der Kiste", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), l = H.LEVEL[nr("finale2")]; await H.oeffne(p, basis, nr("finale2"));
        for (const t of l.loesung.filter((t) => t.typ !== "rampe").concat({ typ: "rampe", x: 690, y: 115, dreh: 0 })) await H.setze(p, t, l.vorrat.find((v) => v.typ === t.typ).dreh || 0);
        const o = l.loesung.filter((t) => t.typ === "rampe"); assert.equal(o.length, 2); await p.waitForTimeout(400); const satz = [];
        for (let i = 0; i < 2; i++) { await p.waitForTimeout(400); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 25000 }); satz.push(await p.locator("#text").textContent()); }
        assert.match(satz[1], /^Eine Glocke klingelt schon/); assert.doesNotMatch(satz.join(), /Kiste/); await zu(p);
    });
    pruefe("Ein Teil sitzt, eins fehlt: Beide Hilfestufen kommen auch bei ratlosem Wiederholen weiter", async () => {
        for (const [hilfe, n] of [["gleich", 3], ["spaeter", 7]]) {
            const p = await seite(1024, 768, { hilfe }); await H.oeffne(p, basis, nr("umfaller")); await H.setze(p, H.LEVEL[nr("umfaller")].loesung[0]); const satz = [];
            for (let i = 0; i < n; i++) { await p.waitForTimeout(350); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 25000 }); satz.push(await p.locator("#text").textContent()); }
            if (hilfe === "gleich") assert.match(satz[2], /^Ich helfe dir/);
            else { assert.match(satz[1], /welcher Dominostein als letzter umfällt/); assert.match(satz[6], /Es fehlt noch etwas/); }
            await zu(p);
        }
    });
    pruefe("Erst später: Knapp daneben nennt Fips beim ersten Mal keine Richtung, beim zweiten schon", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), s = H.LEVEL[nr("schwung")].loesung[0], satz = []; await H.oeffne(p, basis, nr("schwung"));
        await H.setze(p, { ...s, y: s.y + 45 }, H.LEVEL[nr("schwung")].vorrat[0].dreh);
        for (let i = 0; i < 2; i++) {
            if (i) await H.ziehe(p, await H.ort(p, s.x, s.y + 45), await H.ort(p, s.x + 15, s.y + 50));
            await p.waitForTimeout(400); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 25000 }); satz.push(await p.locator("#text").textContent());
        }
        assert.doesNotMatch(satz[0], /nach (oben|unten|links|rechts)/); assert.match(satz[1], /nach oben\./); await zu(p);
    });
    pruefe("Finale: Fehlt nur noch der Ballon, spricht Fips nicht von der weggerollten Eisenkugel", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), l = H.LEVEL[nr("finale4")]; await H.oeffne(p, basis, nr("finale4")); const satz = [];
        for (const t of l.loesung.filter((t) => t.typ !== "rampe")) await H.setze(p, t, l.vorrat.find((v) => v.typ === t.typ).dreh || 0);
        for (let i = 0; i < 2; i++) { await p.waitForTimeout(400); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 25000 }); satz.push(await p.locator("#text").textContent()); }
        assert.match(satz[1], /^Eine Glocke klingelt schon.*Ballon/); assert.doesNotMatch(satz.join(), /Eisenkugel/); await zu(p);
    });
    pruefe("Folgt das Kind dem Kreis, klappt es auch, wenn das andere Teil etwas daneben steht", async () => {
        for (const id of ["zweiwinde", "sprungwippe", "schwerhebt"]) {
            const p = await seite(1024, 768, { hilfe: "spaeter" }), l = H.LEVEL[nr(id)], [a, b] = l.loesung, v = (t) => l.vorrat.find((v) => v.typ === t.typ).dreh || 0; await H.oeffne(p, basis, nr(id));
            await H.setze(p, { ...a, x: a.x + 30, y: a.y + (a.typ === "ventilator" ? 25 : 0) }, v(a));      // sitzt laut Fips, aber ungenau
            for (let k = 0; k < 3; k++) { await p.locator("#tipp").click(); await p.waitForTimeout(80); }
            await H.setze(p, { ...b, x: b.x + 15 }, v(b)); assert.match(await p.locator("#text").textContent(), /^Super, das sitzt! Drück auf Start und schau, was passiert\./, id);
            await p.waitForTimeout(400); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 25000 }); await zu(p);
        }
    });
    const mitStand = async (b, h, n, mehr = {}) => {      // die ersten n Missionen sind geschafft
        const p = await seite(b, h, { neu: true, touch: mehr.touch }); await p.addInitScript((s) => { if (!localStorage.getItem("ew-tueftel-v1")) localStorage.setItem("ew-tueftel-v1", s); }, JSON.stringify({ v: 1, lesen: false, sterne: Object.fromEntries(H.LEVEL.slice(0, n).map((l) => [l.id, 1])), ...mehr.stand })); return p;
    };
    pruefe("Album: neues Bild wird gemeldet, klebt auf der richtigen Seite und ist danach nicht mehr neu", async () => {
        const p = await mitStand(1024, 768, 0, { stand: { gesehen: {} } }); await H.oeffne(p, basis, 0); await H.loese(p, H.LEVEL[0]); await p.locator("#start").click(); await p.waitForSelector("#sieg"); assert.match(await p.locator("#sieg").textContent(), /Neues Bild in deinem Album!/);
        await p.locator("#sieg .btns button").first().click(); await p.waitForTimeout(400); await p.locator("#start").click(); await p.waitForSelector("#sieg"); assert.doesNotMatch(await p.locator("#sieg").textContent(), /Neues Bild/);      // nur beim ersten Mal
        await p.locator("#sieg .btns button").first().click(); await p.locator("#zurKarte").click(); assert.equal(await p.locator("#albumNeu").textContent(), "1"); await p.reload(); await p.waitForSelector("body[data-bereit]");
        await p.goto(basis + "/tueftelmaschine.html"); await p.waitForSelector("body[data-bereit]"); if (await p.locator("#karte").isHidden()) await p.locator("#zurKarte").click();
        await p.locator("#zumAlbum").click(); assert.equal(await p.locator("#albumZahl").textContent(), "1 von " + (H.LEVEL.length + 3) + " Bildern"); assert.equal(await p.locator(".klebe:not(.leer)").count(), 1); assert.equal(await p.locator("#bilder .neues").count(), 1);
        await p.reload(); await p.waitForSelector("body[data-bereit]"); assert.equal(await p.locator("#album").isVisible(), true); assert.equal(await p.locator("#bilder .neues").count(), 0);
        await p.locator("#albumZu").click(); assert.equal(await p.locator("#albumNeu").isVisible(), false); await zu(p);
    });
    pruefe("Album: volle Seite wird gefeiert und bewegt sich, Bild geht groß auf, von dort geht es zur Mission", async () => {
        const p = await mitStand(844, 390, 10), eins = H.LEVEL[0]; await p.addInitScript((id) => { const s = JSON.parse(localStorage.getItem("ew-tueftel-v1")); if (!sessionStorage.x) { sessionStorage.x = 1; delete s.sterne[id]; localStorage.setItem("ew-tueftel-v1", JSON.stringify(s)); } }, eins.id);
        await H.oeffne(p, basis, 0); await H.loese(p, eins); await p.locator("#start").click(); await p.waitForSelector("#sieg"); assert.match(await p.locator("#sieg").textContent(), /Die Seite „Erste Erfindungen“ im Album ist voll!/);
        await p.locator("#sieg .btns button", { hasText: /^Album$/ }).click(); assert.equal(await p.locator(".klebe:not(.leer)").count(), 10); assert.match(await p.locator("#blattTitel").textContent(), /Seite voll/);
        const bild = () => p.evaluate(() => document.querySelectorAll(".klebe canvas")[1].toDataURL()), vorher = await bild(); await p.waitForFunction((v) => document.querySelectorAll(".klebe canvas")[1].toDataURL() !== v, vorher, { timeout: 5000 });
        await p.locator(".klebe").nth(1).click(); assert.ok((await p.locator("#klebebild").textContent()).includes(H.LEVEL[1].warum)); assert.match(await p.locator("#klebebild").textContent(), /Die Aufgabe/); await p.keyboard.press("Escape");
        await p.locator(".klebe").nth(1).click(); await p.locator("#klebebild button", { hasText: "Nochmal spielen" }).click(); assert.equal((await H.zustand(p)).level, H.LEVEL[1].id); assert.equal(await p.locator("#album").isVisible(), false);
        await zu(p);
    });
    pruefe("Album: zeigt die eigene Maschine und erklärt nur den Weg, den das Kind gebaut hat", async () => {
        const l = H.LEVEL[0], p = await mitStand(1024, 768, 10, { stand: { siege: { luecke: l.loesung } } }); await H.oeffne(p, basis); await p.locator("#zumAlbum").click(); assert.match(await p.locator("#blattTitel").textContent(), /Erste Erfindungen/);      // nicht zuerst die leere zweite Seite
        await p.locator(".klebe").first().click(); const t = await p.locator("#klebebild").textContent(); assert.match(t, /Deine Maschine/); assert.ok(t.includes(l.warum)); await p.keyboard.press("Escape"); await p.waitForSelector("#klebebild", { state: "detached" });
        assert.equal(await p.locator("#album").isVisible(), true); await p.keyboard.press("Escape"); assert.equal(await p.locator("#karte").isVisible(), true); await zu(p);
    });
    pruefe("Vorlesen: Nach „Weiter“ und „Hin da!“ wird die nächste Mission vorgelesen", async () => {
        const p = await seite(1024, 768, { neu: true }); await p.addInitScript(H.stimme); await p.addInitScript(() => localStorage.setItem("ew-tueftel-v1", '{"v":1,"lesen":true,"sterne":{}}'));
        await H.oeffne(p, basis, 0); await H.loese(p, H.LEVEL[0]); await p.locator("#start").click(); await p.waitForSelector("#sieg"); await p.locator("#sieg .gross").click(); await p.waitForSelector("#mission");
        const titel = await p.locator("#mission p.gross").textContent(), hoert = (n) => p.waitForFunction(([x, n]) => gesagt.filter((s) => s.includes(x)).length >= n, [titel.slice(0, 12), n], { timeout: 6000 }); await hoert(1); await p.waitForTimeout(300);
        await H.los(p); await p.locator("#zurKarte").click(); await p.locator("#zumAlbum").click(); await p.locator(".klebe").nth(1).click(); await p.evaluate(() => { gesagt.length = 0; }); await p.locator("#fehlt .gross").click(); await p.waitForSelector("#mission"); await hoert(1); await zu(p);
    });
    pruefe("Album: leere Plätze sagen, was zu tun ist, Blättern endet am Rand, alles passt aufs Handy", async () => {
        for (const [b, h] of [[844, 390], [667, 375], [568, 320], [390, 844], [360, 640], [320, 568], [1024, 768]]) {
            const p = await mitStand(b, h, 12, { touch: true }); await H.oeffne(p, basis); const breit = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth); assert.ok(await breit(), "Übersicht " + b); assert.equal(await p.locator("#albumNeu").isVisible(), false);      // alter Spielstand: nichts blinkt
            await p.locator("#zumAlbum").tap(); assert.match(await p.locator("#blattTitel").textContent(), /Neue Werkzeuge/); let n = 0;
            await p.locator(".klebe").nth(9).tap(); assert.match(await p.locator("#fehlt").textContent(), /noch zu/); await p.locator("#fehlt .btns button").first().tap();
            await p.locator("#blattVor").tap(); assert.equal(await p.locator("#blattVor").isDisabled(), true); n += await p.locator(".klebe").count(); assert.ok(await breit(), "Album " + b);
            for (let i = 0; i < 10; i++) { await p.locator("#blattNach").tap(); n += await p.locator(".klebe").count(); assert.ok(await breit(), "Album " + b); } assert.equal(await p.locator("#blattNach").isDisabled(), true); assert.equal(n, H.LEVEL.length + 3);      // dazu drei Forscher-Sticker
            const klein = await p.evaluate(() => [...document.querySelectorAll("#album button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length); assert.equal(klein, 0);
            for (let i = 0; i < 9; i++) await p.keyboard.press("ArrowLeft"); await p.locator(".klebe").nth(2).tap(); await p.locator("#fehlt .gross").tap(); assert.equal((await H.zustand(p)).level, H.LEVEL[12].id); await zu(p);
        }
    });
    const laborLauf = async (p, stufe, antwort) => { await p.locator("#laborStufen button").nth(stufe).click(); await p.locator("#laborAntworten button").nth(antwort).click(); await p.waitForFunction(() => tueftelTest.labor().ergebnis, null, { timeout: 25000 }); return (await p.evaluate(() => tueftelTest.labor())).ergebnis; };
    pruefe("Konfetti-Kanone: Stärke wechseln, rückgängig, speichern, Drehgrenze", async () => {
        const p = await seite(1024, 768), k = async () => (await H.zustand(p)).teile[0], knopf = (g) => p.locator(`#griffe [data-g=${g}]`); await H.oeffne(p, basis, nr("zielen"));
        await H.setze(p, { typ: "kanone", x: 500, y: 470, dreh: 0 }); assert.equal((await k()).kraft, 1); assert.match(await knopf("kraft").getAttribute("aria-label"), /Stärke 1 von 3/);
        for (const n of [2, 3, 1, 2]) { const vor = await knopf("kraft").boundingBox(); await knopf("kraft").click(); assert.equal((await k()).kraft, n); assert.deepEqual(await knopf("kraft").boundingBox(), vor, "Knopf springt"); assert.match(await p.locator("#text").textContent(), new RegExp(`^Stärke ${n} von 3`)); }
        await p.locator("#undo").click(); assert.equal((await k()).kraft, 1); await p.mouse.click(...await H.ort(p, 500, 490)); await p.keyboard.press("s"); assert.equal((await k()).kraft, 2);
        for (let i = 0; i < 7; i++) await knopf("rechts").click(); assert.equal((await k()).dreh, 75); assert.match(await p.locator("#text").textContent(), /^Tiefer zielt die Kanone nicht/); await p.locator("#undo").click(); assert.equal((await k()).dreh, 60);
        await p.reload(); await p.waitForSelector("body[data-bereit]"); await H.los(p); const t = await k(); assert.deepEqual([t.kraft, t.dreh], [2, 60]);
        await p.locator(".stueck").waitFor(); assert.equal(await p.locator("#griffe").isVisible(), false); await zu(p);
    });
    pruefe("„Zurück“ steht während des Laufs nicht in Spiegelschrift", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, 0); await p.locator("#start").click(); assert.equal(await p.locator("#start span").textContent(), "Zurück"); assert.equal(await p.locator("#start").evaluate((e) => getComputedStyle(e).transform), "none"); await zu(p);
    });
    pruefe("Konfetti-Kanone: andere Teile haben keinen Stärke-Knopf, Fips nennt Stärke und fehlenden Auslöser", async () => {
        const p = await seite(1024, 768, { hilfe: "gleich" }), text = () => p.locator("#text").textContent(); await H.oeffne(p, basis, nr("hohewand")); const l = H.LEVEL[nr("hohewand")];
        await H.setze(p, l.loesung[0]); assert.equal(await p.locator("#griffe [data-g=kraft]").isVisible(), false); assert.equal(await p.locator("#griffe [data-g=weg]").isVisible(), true);
        await H.setze(p, { ...l.loesung[1], kraft: 2 }); const lauf = async () => { await p.waitForTimeout(350); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); };
        await lauf(); assert.match(await text(), /Gute Stelle! Stell die Konfetti-Kanone auf Stärke 3\./);
        await p.locator("#griffe [data-g=kraft]").click(); await p.waitForTimeout(350); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 20000 }); await zu(p);
        const q = await seite(1024, 768, { hilfe: "spaeter" }); await H.oeffne(q, basis, nr("knopf")); await H.setze(q, { typ: "rampe", x: 170, y: 440, dreh: -30 }); await q.locator("#start").click(); await q.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 });
        assert.match(await q.locator("#text").textContent(), /Kanone hat nicht gezündet/); await zu(q);
    });
    pruefe("Forscherlabor: erst ab drei Missionen, wird einmal angeboten und unterbricht nie", async () => {
        const p = await mitStand(1024, 768, 2, { stand: { gesehen: { luecke: 1 } } }); await H.oeffne(p, basis); assert.equal(await p.locator("#labortuer").isVisible(), false);
        await p.locator(".feld").nth(2).click(); await H.los(p); await H.loese(p, H.LEVEL[2]); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 20000 }); assert.match(await p.locator("#sieg").textContent(), /Neuer Versuch im Forscherlabor!/); assert.equal(await p.evaluate(() => document.activeElement.textContent), "Weiter");
        await p.locator("#sieg .insAlbum").click(); assert.equal((await p.evaluate(() => tueftelTest.labor())).versuch, "rampe"); await p.locator("#laborZu").click();
        assert.equal(await p.locator(".versuchkarte.zu").count(), 2); await p.locator(".versuchkarte").nth(1).click(); assert.equal((await p.evaluate(() => tueftelTest.labor())).versuch, null); await p.keyboard.press("Escape"); assert.equal(await p.locator("#karte").isVisible(), true); assert.equal(await p.locator("#laborNeu").isVisible(), true); await zu(p);
    });
    pruefe("Forscherlabor: alle drei Aufbauten ausprobieren gibt den Sticker, auch nach Neuladen", async () => {
        const p = await mitStand(1024, 768, 9); await H.oeffne(p, basis); await p.locator("#labortuer").click(); await p.locator(".versuchkarte").nth(2).click();
        assert.equal(await laborLauf(p, 0, 1), "links"); assert.match(await p.locator("#laborText").textContent(), /^Richtig geraten!/); assert.equal(await laborLauf(p, 1, 1), "rechts"); assert.match(await p.locator("#laborText").textContent(), /^Überraschung!/);
        await p.reload(); await p.waitForSelector("body[data-bereit]"); assert.equal((await p.evaluate(() => tueftelTest.labor())).stufe, "vier");      // macht dort weiter, wo noch etwas fehlt
        assert.equal(await laborLauf(p, 2, 0), "links"); await p.locator("#laborFertig").click(); assert.match(await p.locator("#erforscht").textContent(), /jedes andersherum/); await p.locator("#erforscht button", { hasText: "Album" }).click();
        assert.match(await p.locator("#blattTitel").textContent(), /Forscherlabor/); assert.equal(await p.locator(".klebe:not(.leer)").count(), 1); await p.locator(".klebe").nth(0).click(); assert.equal((await p.evaluate(() => tueftelTest.labor())).versuch, "rampe"); await zu(p);
    });
    pruefe("Forscherlabor: Bild und Ergebnis passen zusammen, Weggehen mitten im Lauf stört nichts", async () => {
        const p = await mitStand(844, 390, 9, { touch: true }); await H.oeffne(p, basis); await p.locator("#labortuer").tap(); await p.locator(".versuchkarte").nth(1).tap(); assert.equal(await laborLauf(p, 0, 2), "gleich"); assert.equal(await laborLauf(p, 2, 1), "b");
        await p.locator("#laborStufen button").nth(1).tap(); await p.locator("#laborAntworten button").nth(0).tap(); await p.waitForTimeout(300); await p.locator("#laborZu").tap(); await p.waitForTimeout(300); assert.equal((await p.evaluate(() => tueftelTest.labor())).laeuft, false);
        assert.match(await p.locator(".versuchkarte").nth(1).textContent(), /2 von 3/); await p.locator("#laborZu").tap(); await p.locator(".feld").nth(9).tap(); await H.los(p); assert.equal((await H.zustand(p)).level, H.LEVEL[9].id); await zu(p);
    });
    pruefe("Forscherlabor: passt auf jeden Bildschirm", async () => {
        for (const [b, h] of [[844, 390], [667, 375], [568, 320], [390, 844], [360, 640], [320, 568], [768, 1024]]) {
            const p = await mitStand(b, h, 9, { touch: true }); await H.oeffne(p, basis); await p.locator("#labortuer").tap(); const gut = (wo) => p.evaluate(() => ({ breit: document.documentElement.scrollWidth <= innerWidth, klein: [...document.querySelectorAll("#labor button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 44 || r.height < 44); }).map((e) => e.id || e.textContent), schrift: [...document.querySelectorAll("#labor p, #labor span, #labor h2")].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length, raus: [...document.querySelectorAll("#labor .wahl .knopf")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent) })).then((x) => assert.deepEqual(x, { breit: true, klein: [], schrift: 0, raus: [] }, wo + " " + b));
            await gut("Auswahl"); for (let i = 0; i < 3; i++) { await p.locator(".versuchkarte").nth(i).tap(); await gut("Versuch " + i); await p.locator("#laborZu").tap(); } await zu(p);
        }
    });
    pruefe("Teil am Rand losgelassen rückt ganz ins Bild", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("aufwaerts")); const P = require("../js/tueftel-physik.js");
        for (const [x, y] of [[10, 5], [990, 5], [990, 300], [10, 515]]) {
            const z = await H.zustand(p); if (z.teile.length) await p.locator("#undo").click();
            await H.ziehe(p, await H.mitteVon(p, ".stueck[data-typ=rampe]"), await H.ort(p, x, y));
            const t = (await H.zustand(p)).teile[0]; assert.equal(P.pruefe(t, [t]), "", x + "," + y); assert.doesNotMatch(await p.locator("#text").textContent(), /ragt/);
        }
        await zu(p);
    });
    pruefe("Vorfrage: Ein Ballon bleibt hängen, nicht liegen", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("aufwaerts")); await p.locator("#frage").click(); assert.match(await p.locator("#vermuten").textContent(), /hängen oder liegen, keine Glocke/);
        await p.keyboard.press("Escape"); await H.oeffne(p, basis, nr("zweiglocken")); await p.locator("#frage").click(); assert.match(await p.locator("#vermuten").textContent(), /hängen oder liegen, eine Glocke bleibt still/);
        await H.oeffne(p, basis, nr("schwer")); await p.locator("#frage").click(); assert.match(await p.locator("#vermuten").textContent(), /Etwas bleibt liegen, keine Glocke/); await zu(p);
    });
    pruefe("Mehrere Teile fehlen: Tipp sagt, welches zuerst kommt", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("kistenwippe")); const text = () => p.locator("#text").textContent(); await p.locator("#tipp").click(); await p.locator("#tipp").click(); assert.match(await text(), /^Nimm zuerst die Eisbahn/);
        await p.locator("#tipp").click(); const s = H.LEVEL[nr("kistenwippe")].loesung[0]; await H.setze(p, s, 0); assert.match(await text(), /was noch fehlt\.$/); await zu(p);
    });
    pruefe("Falsches Teil liegt noch im Bild: Fips lässt es erst wegnehmen, statt nur zu loben", async () => {
        const p = await seite(1024, 768), i = H.LEVEL.findIndex((l) => l.id === "rutsche"), s = H.LEVEL[i].loesung[0], text = () => p.locator("#text").textContent(); await H.oeffne(p, basis, i);
        await H.setze(p, { typ: "rampe", x: s.x, y: s.y, dreh: 15 }, 0); await p.waitForTimeout(460); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 });
        assert.match(await text(), /^Holz ist zu rau/); assert.equal((await H.zustand(p)).wahl.typ, "rampe", "Rampe ist gleich ausgewählt");
        await p.locator("#tipp").click(); await p.locator("#tipp").click(); assert.match(await text(), /^Nimm zuerst die Rampe weg/); await p.locator("#griffe [data-g=weg]").click();
        await p.locator("#tipp").click(); assert.match(await text(), /^Nimm die Eisbahn/); await zu(p);
    });
    pruefe("Eisbahn blockiert die Kiste: Hinweis nennt das, nicht die roten Punkte", async () => {
        const p = await seite(1024, 768), i = H.LEVEL.findIndex((l) => l.id === "schubs"); await H.oeffne(p, basis, i);
        await H.setze(p, { typ: "eis", x: 325, y: 285, dreh: 30 }, 0); await p.waitForTimeout(460); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 });
        assert.match(await p.locator("#text").textContent(), /^Die Kiste bewegt sich nicht\./); await zu(p);
    });
    pruefe("Teil liegt schon im Bild: Tipp zeigt gleich den Platz, und nah dran sagt der dritte Fehlversuch die Drehung", async () => {
        const p = await seite(1024, 768), i = H.LEVEL.findIndex((l) => l.id === "schubs"), [a, b] = H.LEVEL[i].loesung, text = () => p.locator("#text").textContent(); await H.oeffne(p, basis, i);
        const lauf = async () => { await p.waitForTimeout(460); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); };
        await H.setze(p, a, 0); await H.setze(p, { ...b, x: b.x + 130, y: b.y - 60, dreh: 0 }, 0); await p.locator("#tipp").click(); await p.locator("#tipp").click(); assert.match(await text(), /^Schieb die rechte Eisbahn in den Kreis/);
        const t = (await H.zustand(p)).teile[1]; await H.ziehe(p, await H.ort(p, t.x, t.y), await H.ort(p, b.x, b.y)); await p.locator('#griffe [data-g="links"]').click(); await p.locator('#griffe [data-g="links"]').click();
        await p.evaluate(() => 0); await lauf(); assert.match(await text(), /^Gute Stelle! Dreh die rechte Eisbahn dreimal nach rechts\.$/); await zu(p);
    });
    pruefe("Erst später: Fips verrät zuerst nichts, grenzt dann ein, wird dann genau. Fortschritt gibt neue Ruhe", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), [f, w] = H.LEVEL[nr("sprungwippe")].loesung, text = () => p.locator("#text").textContent(); await H.oeffne(p, basis, nr("sprungwippe"));
        const lauf = async () => { await p.waitForTimeout(360); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); return text(); };
        const verraet = /Nimm noch|Dreh |Schieb |Ich helfe|Kipp|kippen|stimmt noch nicht/, ruft = () => p.locator("#tipp.ruf").count(); let k = 0;
        const schiebe = async () => { const t = (await H.zustand(p)).teile.find((t) => t.typ === "wippe"), x = t.x + (k++ % 2 ? -20 : 20); await H.ziehe(p, await H.ort(p, t.x, t.y), await H.ort(p, x, t.y)); };
        await H.setze(p, { ...w, x: 450 }, w.dreh);
        assert.doesNotMatch(await lauf(), verraet); await schiebe(); assert.doesNotMatch(await lauf(), verraet); assert.equal(await ruft(), 0);
        await lauf(); assert.equal(await ruft(), 0, "Gleicher Aufbau noch einmal zählt nur halb");
        await schiebe(); assert.doesNotMatch(await lauf(), /Nimm noch|Ich helfe/); assert.equal(await ruft(), 1);
        await schiebe(); await lauf(); await schiebe(); assert.equal(await lauf(), "Schieb die Wippe viel weiter nach rechts."); await schiebe(); assert.match(await lauf(), /^Schieb die Wippe weiter nach rechts\. Soll ich dir helfen\? Drück auf Tipp!$/);
        await H.setze(p, f, 0); assert.equal(await lauf(), "Super, die Feder sitzt schon gut! Wie geht es weiter?"); await schiebe(); assert.doesNotMatch(await lauf(), verraet); await zu(p);
    });
    pruefe("Erst später: Wer ein richtiges Teil wieder wegschiebt, erfährt es; ein falscher Platz wird erst genannt, dann die Richtung", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), l = H.LEVEL[nr("sprungwippe")], [f, w] = l.loesung; await H.oeffne(p, basis, nr("sprungwippe"));
        const lauf = async () => { await p.waitForTimeout(360); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); return p.locator("#text").textContent(); };
        const nach = async (typ, x) => { const t = (await H.zustand(p)).teile.find((t) => t.typ === typ); await H.ziehe(p, await H.ort(p, t.x, t.y), await H.ort(p, x, t.y)); };
        await H.setze(p, { ...w, x: w.x - 20 }, w.dreh); assert.equal(await lauf(), "Super, die Wippe sitzt schon gut! Wie geht es weiter?");
        await nach("wippe", 500); assert.match(await lauf(), /^Vorher saß die Wippe schon richtig gut/); await p.locator("#undo").click(); assert.equal((await H.zustand(p)).teile[0].x, w.x - 20);
        await nach("wippe", 480); for (const x of [460, 480]) { await lauf(); await nach("wippe", x); } await zu(p);
        const q = await seite(1024, 768, { hilfe: "spaeter" }); await H.oeffne(q, basis, nr("sprungwippe")); const satz = [];
        await H.setze(q, { ...w, x: 460 }, w.dreh); for (let i = 0; i < 6; i++) { await q.waitForTimeout(360); await q.locator("#start").click(); await q.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); satz.push(await q.locator("#text").textContent()); const t = (await H.zustand(q)).teile[0]; await H.ziehe(q, await H.ort(q, t.x, t.y), await H.ort(q, t.x + (i % 2 ? -20 : 20), t.y)); }
        assert.deepEqual(satz.map((s) => /richtige Platz/.test(s) ? 1 : /^Schieb die Wippe (viel )?weiter nach rechts/.test(s) ? 2 : 0), [0, 0, 1, 1, 2, 2], satz.join(" | ")); await zu(q);
    });
    pruefe("Teil sitzt im Kreis, überlappt aber ein anderes: kein Lob, sondern der Grund", async () => {
        const p = await seite(1024, 768), i = nr("finale2"), [e, w] = H.LEVEL[i].loesung; await H.oeffne(p, basis, i);
        await H.setze(p, e, 0); await H.setze(p, { ...w, x: 480 }, 15); await H.setze(p, { typ: "rampe", x: 710, y: 455, dreh: 0 }, 0);
        await p.locator("#tipp").click(); await p.locator("#tipp").click(); assert.match(await p.locator("#text").textContent(), /^Schieb die Wippe/);
        await H.ziehe(p, await H.ort(p, 480, 474), await H.ort(p, w.x, w.y)); assert.match(await p.locator("#text").textContent(), /^Da ist kein Platz/); await zu(p);
    });
    pruefe("Alle Tipps gesehen: Fips legt auf Wunsch das Teil hin, den zweiten Stern gibt es allein", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter", neu: true }), i = nr("luecke"), tipp = async (n) => { for (; n; n--) await p.locator("#tipp").click(); }; await H.oeffne(p, basis, i);
        await H.setze(p, { typ: "rampe", x: 700, y: 120, dreh: 15 }, 15); await tipp(3); await p.getByText("Ich probiere es selbst").click(); assert.equal((await H.zustand(p)).teile[0].x, 700);
        await tipp(1); await p.getByText("Ja, hilf mir").click(); const z = await H.zustand(p); assert.equal(z.teile.length, 1); assert.equal(z.teile[0].x, H.LEVEL[i].loesung[0].x); assert.match(await p.locator("#text").textContent(), /^Schau, hier gehört die Rampe hin\. Drück auf Start!$/);
        await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 20000 }); assert.equal((await H.zustand(p)).sterne.luecke, 1); assert.match(await p.locator("#sieg").textContent(), /ganz allein/);
        assert.equal((await H.zustand(p)).reihe, 1); await p.getByText("Nochmal").click(); await p.waitForFunction(() => !tueftelTest.zustand().teile.length); await H.loese(p, H.LEVEL[i]); await p.waitForTimeout(360); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 20000 }); assert.equal((await H.zustand(p)).sterne.luecke, 2); assert.equal((await H.zustand(p)).reihe, 1, "Pause zählt verschiedene Level"); await zu(p);
    });
    pruefe("Hinlegen löst jedes Level, auch wenn der eigene Aufbau im Weg liegt", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" });
        for (const id of ["gross", "kistenwippe", "finale2"]) {
            await H.oeffne(p, basis, nr(id)); const l = H.LEVEL[nr(id)], v = l.vorrat[0], s = l.loesung[0]; await H.setze(p, { typ: v.typ, x: s.x + 45, y: s.y - 25, dreh: v.dreh || 0 }, v.dreh);
            for (let n = 0; n < 40; n++) { const z = await H.zustand(p); if (l.loesung.every((s) => z.teile.some((t) => t.typ === s.typ && Math.abs(t.x - s.x) < 11 && Math.abs(t.y - s.y) < 11))) break; await p.locator("#tipp").click(); const j = p.getByText("Ja, hilf mir"); if (await j.count()) await j.click(); }
            await p.waitForTimeout(360); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 20000 }).catch(async () => assert.fail(id + ": " + JSON.stringify((await H.zustand(p)).teile)));
        } await zu(p);
    });
    pruefe("Flaches Handy: Alle Teile beim freien Bauen erreichbar, die hinteren über „Mehr“", async () => {
        const p = await seite(667, 375); await H.oeffne(p, basis, FREI); const alle = async () => p.locator(".stueck[data-typ]").evaluateAll((b) => b.map((x) => x.dataset.typ));
        let a = await alle(); for (let n = 0; n < 9; n++) { const m = p.locator(".stueck.mehr"); if ((await m.textContent()) === "Zurück") { await m.click(); break; } await m.click(); a = a.concat(await alle()); } assert.equal(new Set(a).size, 33);
        await H.setze(p, { typ: "aufzug", x: 400, y: 200, dreh: 0 }, 0); assert.equal((await H.zustand(p)).teile[0].typ, "aufzug"); await p.screenshot({ path: process.env.BILD || "/dev/null", type: "png" }); await zu(p);
    });
    pruefe("Alter Spielstand: Hinweis-Stufen werden übernommen", async () => {
        for (const [alt, neu] of [["keine", "nie"], ["wenige", "knopf"], ["viele", "spaeter"], ["quatsch", "spaeter"]]) { const p = await seite(1024, 768, { hilfe: alt }); await H.oeffne(p, basis); assert.equal((await H.zustand(p)).hilfe, neu); await zu(p); }
    });
    pruefe("Drehknopf gedrückt halten dreht weiter, kurz tippen dreht einmal", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("luecke")); await H.setze(p, { typ: "rampe", x: 480, y: 420, dreh: 0 }, 0);
        const b = p.locator('#griffe [data-g="rechts"]'), dreh = async () => (await H.zustand(p)).teile[0].dreh; von = await dreh(); await b.click(); assert.equal(await dreh(), von + 15);
        const o = await b.boundingBox(); await p.mouse.move(o.x + o.width / 2, o.y + o.height / 2); await p.mouse.down(); await p.waitForFunction(() => tueftelTest.zustand().teile[0].dreh >= 75); await p.mouse.up();
        const d = await dreh(); await p.waitForTimeout(500); assert.equal(await dreh(), d); await zu(p);
    });
    pruefe("Zwei Glocken: Auch ohne Hinweise sagt das Spiel, dass eine schon klingelt", async () => {
        const p = await seite(1024, 768), i = H.LEVEL.findIndex((l) => l.id === "zweiglocken"); await H.oeffne(p, basis, i);
        await p.locator("[data-rad]:visible").click(); await p.getByText("Nie", { exact: true }).click(); await p.keyboard.press("Escape");
        await H.setze(p, H.LEVEL[i].loesung[0], 0); await p.waitForTimeout(460); await p.locator("#start").click();
        await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 });
        assert.equal(await p.locator("#text").textContent(), "Eine Glocke klingelt schon, die andere noch nicht. Noch nicht geschafft. Probier es nochmal!"); await zu(p);
    });
    pruefe("Tipp: fast richtig zeigt die genaue Stelle, überzähliges Teil wird genannt", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("umfaller")); const l = H.LEVEL[nr("umfaller")], [a, b] = l.loesung, text = () => p.locator("#text").textContent();
        await H.setze(p, a); await H.setze(p, { ...b, x: b.x + 20 }); await p.locator("#tipp").click(); await p.locator("#tipp").click();
        assert.match(await text(), /genau auf das helle Bild/); assert.equal((await H.zustand(p)).tipp.ziel, 1);
        await H.ziehe(p, await H.ort(p, b.x + 20, b.y), await H.ort(p, b.x + 8, b.y)); assert.match(await text(), /^Super, das sitzt!/);
        await H.setze(p, { typ: "domino", x: 900, y: 482 }); await p.locator("#tipp").click(); assert.match(await text(), /ein Teil ist zu viel/); await zu(p);
    });
    pruefe("Richtige Stelle, falsch gedreht: Hinweis nennt die Drehrichtung, auch nach Verlassen des Levels", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("aufzug")); await H.setze(p, { ...H.LEVEL[nr("aufzug")].loesung[0], dreh: -60 }, 0);
        const lauf = async () => { await p.waitForTimeout(460); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 15000 }); return p.locator("#text").textContent(); };
        await lauf(); await p.locator("#zurKarte").click(); await p.locator(".feld").nth(nr("aufzug")).click(); assert.equal(await lauf(), "Gute Stelle! Dreh den Ventilator zweimal nach links."); assert.equal((await H.zustand(p)).fehl, 2); await zu(p);
    });
    pruefe("Fehlversuch sagt, was als Nächstes dran ist: noch ein Teil, dann schieben", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("sprungwippe")); const [f, w] = H.LEVEL[nr("sprungwippe")].loesung;
        const lauf = async () => { await p.waitForTimeout(460); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 15000 }); return p.locator("#text").textContent(); };
        await H.setze(p, f, 0); assert.equal(await lauf(), "Ein Teil sitzt schon gut! Nimm noch eine Wippe.");
        await H.setze(p, { ...w, x: w.x + 35 }); assert.equal(await lauf(), "Fast geschafft! Schieb die Wippe ein kleines Stück nach links.");
        await p.reload(); await p.waitForSelector("body[data-bereit]"); assert.equal((await H.zustand(p)).fehl, 2);
        await p.locator("[data-rad]:visible").click(); await p.locator("[data-h=knopf]").click(); await p.locator("#einstellungen .gross").click(); assert.equal(await lauf(), "Fast geschafft! Es fehlt nur ein kleines Stück."); await zu(p);
    });
    pruefe("Drehen dicht am Boden: Teil rückt hoch statt aus dem Bild zu ragen", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("huepfer")); await H.setze(p, { typ: "feder", x: 500, y: 498, dreh: 45 }, 0);
        assert.doesNotMatch(await p.locator("#text").textContent(), /ragt|kein Platz/); assert.equal((await H.zustand(p)).teile[0].dreh, 45); await zu(p);
    });
    pruefe("Teil während des Laufs anfassen hält die Maschine an; Tipp-Stufe bleibt nach der Übersicht", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("schubser")); const t = { typ: "rampe", x: 300, y: 450 }; await H.setze(p, t, 0); await p.locator("#start").click(); await p.waitForTimeout(400);
        await H.ziehe(p, await H.ort(p, 300, 450), await H.ort(p, 400, 450)); const z = await H.zustand(p); assert.equal(z.laeuft, false); assert.equal(z.teile[0].x, 400);
        await p.locator("#tipp").click(); await p.locator("#tipp").click(); assert.match(await p.locator("#text").textContent(), /^Nimm noch eine Rampe/);
        await p.locator("#zurKarte").click(); await p.locator(".feld").nth(nr("schubser")).click(); assert.equal((await H.zustand(p)).tipp.stufe, 2); await zu(p);
    });
    pruefe("Lautsprecher verdeckt in keinem Fenster Text", async () => {
        for (const [b, h] of [[667, 375], [844, 390], [390, 844], [1024, 768]]) {
            const p = await seite(b, h, { neu: true }); await p.addInitScript(() => localStorage.setItem("ew-tueftel-v1", '{"v":1,"lesen":false}'));
            const frei = async (wo) => assert.equal(await p.evaluate(() => { const o = document.querySelector("dialog .ohr").getBoundingClientRect(); return [...document.querySelectorAll("dialog h2, dialog p, dialog li, dialog button span")].some((e) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].some((q) => q.right > o.left && q.left < o.right && q.bottom > o.top && q.top < o.bottom); }); }), false, wo + " " + b);
            await H.oeffne(p, basis); await p.locator(".feld").first().click(); await p.waitForSelector("#mission"); await frei("Mission"); await H.los(p); await p.locator("#frage").click(); await frei("Frage"); await p.keyboard.press("Escape");
            await H.loese(p, H.LEVEL[nr("luecke")]); await p.locator("#start").click(); await p.waitForSelector("#sieg"); await frei("Sieg"); await p.locator("#sieg .btns button").first().click();
            await p.locator("#zurKarte").click(); await p.locator("#zumBauen").click(); await p.locator("#auftrag").click(); await frei("Aufträge"); await zu(p);
        }
    });
    pruefe("Auf Start hämmern bricht den Lauf nicht ab", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("luecke")); await H.loese(p, H.LEVEL[nr("luecke")]);
        for (let i = 0; i < 12; i++) { await p.locator("#start").click(); await p.waitForTimeout(60); } assert.equal((await H.zustand(p)).laeuft, true); await zu(p);
    });
    pruefe("Vermutung: falscher Tipp kostet nichts", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("luecke")); await H.loese(p, H.LEVEL[nr("luecke")]);
        await p.locator("#frage").click(); await p.locator("#vermuten .antworten button").nth(1).click(); await p.locator("#start").click();
        await p.waitForSelector("#sieg"); assert.match(await p.locator("#sieg").textContent(), /Anders als vermutet/);
        assert.equal((await H.zustand(p)).sterne.luecke, 2); await zu(p);
    });
    pruefe("Ungültige Stelle: markiert, Start gesperrt", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, FREI);
        for (const t of [["glocke", 300, 200], ["rampe", 300, 230]]) await H.setze(p, { typ: t[0], x: t[1], y: t[2] });
        await p.evaluate(() => { const s = JSON.parse(localStorage["ew-tueftel-v1"]); s.bau.frei = [{ typ: "kugel", x: 300, y: 200, dreh: 0 }, { typ: "rampe", x: 300, y: 200, dreh: 0 }]; localStorage["ew-tueftel-v1"] = JSON.stringify(s); });
        await H.oeffne(p, basis, FREI); await p.locator("#start").click();
        assert.equal((await H.zustand(p)).laeuft, false); assert.match(await p.locator("#text").textContent(), /Kreuz/); await zu(p);
    });
    pruefe("Freies Bauen: merken, neu laden, laden, löschen", async () => {
        const p = await seite(1440, 900, { neu: true }); await H.oeffne(p, basis, FREI);
        await H.setze(p, { typ: "kugel", x: 300, y: 100 }); await H.setze(p, { typ: "ventilator", x: 150, y: 400 }, 0);
        await p.locator("#merken").click(); await p.fill("#maschinen input", "<b>Rakete</b>"); await p.keyboard.press("Enter");
        await H.oeffne(p, basis, FREI);
        assert.equal((await H.zustand(p)).teile.length, 2, "Bau bleibt nach Neuladen");
        await p.locator("#merken").click(); await p.getByText("Leeres Bild").click(); assert.equal((await H.zustand(p)).teile.length, 0);
        await p.locator("#merken").click(); await p.locator(".liste .knopf").first().click(); assert.equal((await H.zustand(p)).teile.length, 2);
        await p.locator("#merken").click(); await p.locator(".liste .knopf").nth(1).click(); await p.locator(".liste .knopf").nth(1).click();
        assert.equal((await H.zustand(p)).eigene.length, 0); await zu(p);
    });
    pruefe("Freies Bauen: Jeder Name steht ganz in seiner Kachel, alle Teile erreichbar", async () => {
        for (const [b, h] of [[1024, 768], [1024, 600], [1280, 720], [1440, 900], [844, 390], [640, 280], [768, 1024], [390, 844]]) {
            const p = await seite(b, h); await H.oeffne(p, basis, FREI); const da = new Set();
            for (let n = 0; n < 9; n++) {
                const r = await p.locator(".stueck").evaluateAll((l) => { const v = document.getElementById("vorrat").getBoundingClientRect(); return l.map((k) => { const a = k.getBoundingClientRect(), s = k.querySelector("span").getBoundingClientRect(); return [k.dataset.typ, s.bottom <= a.bottom + 0.5 && a.bottom <= v.bottom + 0.5, Math.round(s.bottom - a.bottom)]; }); });
                for (const [typ, gut, wie] of r) { assert.ok(gut, `${b}x${h} ${typ} ${wie}`); if (typ) da.add(typ); }
                const m = p.locator(".stueck.mehr"); if (!await m.count() || (await m.textContent()) === "Zurück") break; await m.click();
            }
            assert.equal(da.size, 33, b + "x" + h); await zu(p);
        }
    });
    pruefe("Entwicklermodus: fünf Tipps auf die Version öffnen alle Level, bleibt nach dem Neuladen, lässt sich ausschalten", async () => {
        for (const [b, h] of [[1024, 768], [568, 320], [360, 640]]) {
            const p = await seite(b, h, { neu: true, touch: true }), zuViele = () => p.locator(".feld.zu").count(); await H.oeffne(p, basis); const vorher = await zuViele(); assert.equal(vorher, H.LEVEL.length - 2);
            await p.locator("[data-rad]:visible").tap(); const v = p.locator(".version"); assert.match(await v.textContent(), /^Version \d{4}\.\d+\.\d+/); assert.ok((await v.boundingBox()).height >= 44);
            for (let i = 0; i < 4; i++) await v.tap(); assert.equal(await p.locator(".entwicklerteil").isVisible(), false); await v.tap(); assert.equal(await p.locator(".entwicklerteil").isVisible(), true); assert.equal(await zuViele(), 0);
            assert.ok(await p.evaluate(() => { const d = document.getElementById("einstellungen"); return d.scrollWidth <= d.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; }), b + " zu breit");
            await p.locator(".entwicklerteil select").selectOption({ index: H.LEVEL.length - 1 }); await p.getByRole("button", { name: "Öffnen" }).tap(); assert.equal((await H.zustand(p)).level, H.LEVEL[H.LEVEL.length - 1].id);
            await H.oeffne(p, basis); assert.equal(await zuViele(), 0); assert.equal(await p.locator(".entwickler").isVisible(), true);
            await p.locator("[data-rad]:visible").tap(); await p.getByText("Entwicklermodus aus").tap(); assert.equal(await zuViele(), vorher); assert.equal(await p.locator(".entwicklerteil").isVisible(), false); await zu(p);
        }
    });
    pruefe("Spiegel: grob auf den Strahl gezogen und einmal gedreht trifft er, Fips sagt es", async () => {
        for (const [x, y] of [[300, 120], [365, 250], [310, 320]]) {
            const p = await seite(1000, 640); await H.oeffne(p, basis, nr("spiegel")); await H.ziehe(p, await H.mitteVon(p, ".stueck[data-typ=spiegel]"), await H.ort(p, x, y)); assert.equal((await H.zustand(p)).teile[0].x, 330);
            await p.locator("#griffe [data-g=links]").click(); assert.match(await p.locator("#text").textContent(), /treffen genau/); await p.waitForTimeout(360); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 20000 }); await zu(p);
        }
    });
    pruefe("Einstellungen: Ton, Zeitlupe, Löschen nur mit Rückfrage", async () => {
        const p = await seite(844, 390); await H.oeffne(p, basis); await p.locator("[data-rad]:visible").click();
        await p.locator(".schalter").nth(1).click(); assert.equal((await H.zustand(p)).lupe, true);
        await p.getByText("Fortschritt löschen").click(); assert.equal(Object.keys((await H.zustand(p)).sterne).length, FREI);
        await p.getByText("Ja, löschen").click(); assert.equal(Object.keys((await H.zustand(p)).sterne).length, 0);
        await p.waitForFunction((n) => document.querySelectorAll(".feld.zu").length === n, FREI - 2); await zu(p);
    });
    pruefe("Bedienflächen und Schrift groß genug, auch auf dem kleinen Handy", async () => {
        const p = await seite(667, 375); for (const nr of [0, 7, 17, 21, 27, FREI]) {
            await H.oeffne(p, basis, nr);
            const klein = await p.evaluate(() => [...document.querySelectorAll("#spiel button")].filter((b) => b.offsetParent && b.id !== "ohr").map((b) => { const r = b.getBoundingClientRect(); return [b.id || b.dataset.typ, r.width, r.height, parseFloat(getComputedStyle(b.querySelector("span") || b).fontSize), r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1]; }).filter((r) => r[1] < 43.5 || r[2] < 43.5 || r[3] < 14 || !r[4]));
            assert.deepEqual(klein, []);
        } await zu(p);
    });
    pruefe("Zurück gleich nach dem Klingeln verliert den Sieg nicht", async () => {
        const p = await seite(1024, 768, { neu: true }); await H.oeffne(p, basis, nr("luecke")); await H.loese(p, H.LEVEL[nr("luecke")]); await p.locator("#start").click();
        await p.waitForFunction(() => tueftelTest.lauf()?.gewonnen); assert.equal((await H.zustand(p)).sterne.luecke, 2); await p.locator("#start").click();
        await p.waitForSelector("#sieg", { timeout: 1000 }); await p.reload(); await p.waitForSelector("body[data-bereit]"); assert.equal((await H.zustand(p)).sterne.luecke, 2); await zu(p);
    });
    pruefe("Voller Speicher wird gemeldet", async () => {
        const p = await seite(1024, 768, { neu: true }); await p.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error("voll"); }; });
        await H.oeffne(p, basis, nr("luecke")); await H.loese(p, H.LEVEL[nr("luecke")]); await p.locator("#start").click(); await p.waitForSelector("#sieg"); assert.match(await p.locator("#sieg").textContent(), /Sterne lassen sich gerade nicht speichern/); await zu(p);
    });
    pruefe("Tipp 3 richtet sich nach dem gesetzten Teil", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("rueckenwind")); await H.setze(p, { typ: "ventilator", x: 120, y: 420, dreh: 0 }, -90);
        for (let i = 0; i < 3; i++) await p.locator("#tipp").click(); assert.doesNotMatch(await p.locator("#text").textContent(), /Dreh/); await zu(p);
    });
    pruefe("Pause nach fünf gelösten Leveln", async () => {
        const p = await seite(1440, 900, { neu: true }); await H.oeffne(p, basis, nr("luecke"));
        for (let i = 0; i < 5; i++) { await H.los(p); await H.loese(p, H.LEVEL[i]); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 15000 }); assert.equal(await p.locator("#pause").count(), 0); await p.locator("#sieg .gross").click(); }
        await p.waitForSelector("#pause"); await p.getByText("Weiterspielen").click(); assert.equal((await H.zustand(p)).level, H.LEVEL[5].id); await zu(p);
    });
    pruefe("Start/Zurück im Dauerfeuer, Größe ändern, kaputter Speicher", async () => {
        const p = await seite(1024, 768); await p.addInitScript(() => localStorage.setItem("ew-tueftel-v1", '{"sterne":{"luecke":"x"},"eigene":[{"name":"x","teile":[{"typ":"constructor","x":300,"y":300}]}],"bau":{"luecke":[{"typ":"unsinn"},null,{"typ":"rampe","x":"a"}]}}'));
        await H.oeffne(p, basis, nr("luecke")); for (let i = 0; i < 12; i++) { await p.locator("#start").click(); await p.waitForTimeout(i % 3 * 200); }
        await p.setViewportSize({ width: 700, height: 350 }); await p.setViewportSize({ width: 390, height: 844 }); await p.setViewportSize({ width: 1024, height: 768 });
        await p.waitForFunction(() => document.querySelector("#bild").clientWidth > 700, null, { timeout: 2000 }); const r = await p.locator("#bild").boundingBox(); assert.ok(r.width > 700 && Math.abs(r.width / r.height - 1000 / 560) < 0.02); await zu(p);
    });
    pruefe("Service Worker: spielt offline weiter", async () => {
        const p = await seite(1280, 720, { neu: true, offline: true }), c = p.context(); await H.oeffne(p, basis);
        await p.waitForFunction(async () => { const k = await caches.keys(); return k.length && (await (await caches.open(k[0])).match("data/tueftel-level.json?v=" + document.querySelector("script[src]").src.split("?v=")[1])); });
        await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForFunction(() => navigator.serviceWorker.controller);
        await c.setOffline(true); await p.reload(); await p.waitForSelector("body[data-bereit]"); assert.equal(await p.locator(".feld").count(), FREI + 1); await c.close();
    });
    pruefe("Vorlesen: Frage beim ersten Mal, dann Mission, Aufgabe, Hinweis und Sieg, nicht bei jedem Setzen", async () => {
        const p = await seite(1024, 768, { neu: true }); await p.addInitScript(H.stimme); const gesagt = () => p.evaluate(() => gesagt.splice(0).join(" ")), hoert = (t) => p.waitForFunction((x) => gesagt.join(" ").includes(x), t, { timeout: 15000 });
        await H.oeffne(p, basis); await p.locator(".feld").first().click(); await hoert("Soll ich dir vorlesen?"); await p.getByText("Ja, lies vor").click();
        const l = H.LEVEL[nr("luecke")]; await hoert("dann wacht er auf"); await p.locator("#mission .gross").last().click(); await hoert("zur Glocke rollen"); await gesagt();
        await H.setze(p, { typ: "rampe", x: 700, y: 450, dreh: 15 }, 15); await p.waitForTimeout(300); assert.equal(await gesagt(), "");
        await p.locator("#start").click(); await hoert("Die Kugel trifft deine Rampe nicht"); await p.locator("#undo").click(); await H.loese(p, l); await gesagt();
        await p.locator("#start").click(); await p.waitForSelector("#sieg"); await hoert("bis zur Glocke."); assert.match(await gesagt(), /Fips ist wach! Du hast zwei Sterne!/);
        await p.waitForFunction(() => !speechSynthesis.speaking && !speechSynthesis.pending); await gesagt(); await p.locator("#sieg .ohr").click(); await hoert("Fips ist wach!"); await H.oeffne(p, basis); assert.equal((await H.zustand(p)).lesen, true);
        await p.locator("#vorlesen").click(); await gesagt(); await p.locator(".feld").nth(1).click(); await p.waitForTimeout(300); assert.equal(await gesagt(), ""); assert.equal(await p.locator("#lesefrage").count(), 0); await zu(p);
    });
    pruefe("Vorlesen: Start, Fenster zu und Übersicht machen still; Antworten leuchten auf", async () => {
        const p = await seite(1024, 768); await p.addInitScript(() => localStorage.setItem("ew-tueftel-v1", JSON.stringify({ v: 1, lesen: true, sterne: { luecke: 2 } }))); await p.addInitScript(H.stimme); await H.oeffne(p, basis, nr("luecke"));
        await p.locator("#frage").click(); for (let i = 1; i <= 3; i++) await p.waitForFunction((n) => document.querySelector(`#vermuten .antworten button.dran:nth-child(${n})`), i); await p.keyboard.press("Escape"); await p.waitForFunction(() => !speechSynthesis.speaking, null, { timeout: 200 });
        await p.locator("#tipp").click(); await p.waitForFunction(() => speechSynthesis.speaking); await p.locator("#start").click(); assert.equal(await p.evaluate(() => speechSynthesis.speaking), false);
        await p.locator("#start").click({ delay: 500 }); await p.locator("#tipp").click(); await p.locator("#zurKarte").click(); await p.waitForFunction(() => !speechSynthesis.speaking && !speechSynthesis.pending, null, { timeout: 200 }); await zu(p);
    });
    pruefe("Neu laden: gleiches Level, gleicher Aufbau; gesperrte oder falsche Adresse zeigt die Übersicht", async () => {
        const p = await seite(1024, 768, { neu: true }); await p.addInitScript(H.stimme); await p.addInitScript(() => localStorage.setItem("ew-tueftel-v1", localStorage.getItem("ew-tueftel-v1") || JSON.stringify({ v: 1, lesen: true })));
        await H.oeffne(p, basis, nr("luecke")); await H.loese(p, H.LEVEL[nr("luecke")]); const t = (await H.zustand(p)).teile; await p.reload(); await p.waitForSelector("body[data-bereit]");
        const z = await H.zustand(p); assert.equal(z.level, H.LEVEL[nr("luecke")].id); assert.deepEqual(z.teile, t); assert.deepEqual(await p.evaluate(() => gesagt), []); assert.equal(await p.locator("#stimmeFehlt").count(), 0);
        for (const h of [H.LEVEL[nr("aufzug")].id, "quatsch"]) { await p.goto(basis + "/tueftelmaschine.html?" + h + "#" + h); await p.waitForSelector("body[data-bereit]"); assert.equal((await H.zustand(p)).level, null); }
        await zu(p);
    });
    pruefe("Knopf spult während des Laufs zurück, die Teile bleiben", async () => {
        const p = await seite(844, 390); await H.oeffne(p, basis, nr("luecke")); await p.locator("#start").click(); assert.equal(await p.locator("#start span").textContent(), "Zurück"); await p.waitForTimeout(500); await p.locator("#start").click(); assert.equal(await p.locator("#start span").textContent(), "Start"); await zu(p);
    });
    pruefe("Vorlesen ohne deutsche Stimme: klarer Hinweis statt Stille", async () => {
        const p = await seite(1024, 768); await p.addInitScript(H.stimme, "stumm"); await H.oeffne(p, basis); await p.locator("#vorlesen").click(); await p.waitForSelector("#stimmeFehlt"); assert.equal((await H.zustand(p)).lesen, false); await zu(p);
    });
    pruefe("Fünf Teile passen auf dem flachen Handy samt Namen in den Vorrat, freies Bauen hochkant zeigt Start", async () => {
        for (const [b, h] of [[844, 390], [667, 375]]) {
            const p = await seite(b, h); await H.oeffne(p, basis, nr("finale3"));
            const zu_ = await p.evaluate(() => [...document.querySelectorAll(".stueck")].filter((s) => { const r = s.getBoundingClientRect(), t = s.querySelector("span").getBoundingClientRect(), v = document.getElementById("vorrat").getBoundingClientRect(); return t.bottom > r.bottom + 1 || t.right > r.right + 1 || r.bottom > v.bottom + 1 || r.height < 43.5; }).map((s) => s.dataset.typ));
            assert.deepEqual(zu_, [], b + "x" + h); if (process.env.BILDER) await p.screenshot({ path: process.env.BILDER + "/vorrat-" + b + ".png" }); await zu(p);
        }
        const p = await seite(768, 1024); await H.oeffne(p, basis, FREI);
        const s = await p.locator("#start").boundingBox(); assert.ok(s.y + s.height <= 1024, "Start endet bei " + (s.y + s.height)); if (process.env.BILDER) await p.screenshot({ path: process.env.BILDER + "/frei-hoch.png" }); await zu(p);
    });
    pruefe("Erst später, falsches Teil: erst nur zuschauen, dann der Grund, dann der Rat", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), s = H.LEVEL[nr("schwer")].loesung[0]; await H.oeffne(p, basis, nr("schwer")); await H.setze(p, { ...s, typ: "kugel" }, 0); const satz = [];
        for (let i = 0; i < 6; i++) { await p.waitForTimeout(360); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); satz.push(await p.locator("#text").textContent()); const t = (await H.zustand(p)).teile[0]; await H.ziehe(p, await H.ort(p, t.x, t.y), await H.ort(p, t.x + (i % 2 ? -35 : 35), t.y)); }
        assert.deepEqual(satz.map((s) => /Probier dafür die Eisenkugel!/.test(s) ? 2 : /zu leicht/.test(s) ? 1 : 0), [0, 0, 1, 1, 2, 2], satz.join(" | ")); await zu(p);
    });
    pruefe("Kein Lob für ein Teil, mit dem es so nicht klappen kann", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), r = H.LEVEL[nr("anschubsen")].loesung[0]; await H.oeffne(p, basis, nr("anschubsen"));
        const lauf = async () => { await p.waitForTimeout(360); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); return p.locator("#text").textContent(); };
        await H.setze(p, { ...r, x: r.x - 35 }, 0); assert.doesNotMatch(await lauf(), /sitzt schon gut/);
        const t = (await H.zustand(p)).teile[0]; await H.ziehe(p, await H.ort(p, t.x, t.y), await H.ort(p, r.x, r.y)); assert.equal(await lauf(), "Super, die Rampe sitzt schon gut! Wie geht es weiter?"); await zu(p);
    });
    pruefe("Falsch gekippte Wippe neben ihrem Platz: Fips sagt kippen, nicht schieben", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), w = H.LEVEL[nr("kistenwippe")].loesung[1]; await H.oeffne(p, basis, nr("kistenwippe")); await H.setze(p, { ...w, x: w.x - 60, dreh: -15 }, 15); const satz = [];
        for (let i = 0; i < 6; i++) { await p.waitForTimeout(360); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 20000 }); satz.push(await p.locator("#text").textContent()); const t = (await H.zustand(p)).teile[0]; await H.ziehe(p, await H.ort(p, t.x, t.y), await H.ort(p, t.x + (i % 2 ? 20 : -20), t.y)); }
        assert.match(satz[5], /^Kipp die Wippe auf die andere Seite\./, satz.join(" | ")); await zu(p);
    });
    pruefe("Kugel hüpft auf flachem Trampolin oder flacher Feder auf der Stelle: Fips sagt genau das", async () => {
        for (const [id, wort] of [["sprung", "deinem Trampolin"], ["huepfer", "deiner Feder"]]) {
            const p = await seite(1024, 768, { hilfe: "spaeter" }), s = H.LEVEL[nr(id)].loesung[0]; await H.oeffne(p, basis, nr(id)); await H.setze(p, { ...s, dreh: 0 }, 0);
            await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 30000 }); assert.equal(await p.locator("#text").textContent(), "Die Kugel hüpft auf " + wort + " nur auf der Stelle. Woran liegt das?"); await zu(p);
        }
    });
    pruefe("Überzählige Rampe fängt die Kugel ab: Der Tipp lässt erst sie wegnehmen", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), n = nr("sprungwippe"); await H.oeffne(p, basis, n); await H.setze(p, { typ: "rampe", x: 130, y: 170, dreh: 45 }, 0);
        const tipp = async () => { await p.waitForTimeout(360); await p.locator("#tipp").click(); return p.locator("#text").textContent(); };
        await tipp(); assert.match(await tipp(), /^Nimm zuerst die Rampe weg\. Das Teil ist hier im Weg\./); assert.match(await tipp(), /^Ich habe die Rampe für dich weggenommen/);
        assert.equal((await H.zustand(p)).teile.length, 0); await H.setze(p, { typ: "rampe", x: 880, y: 100, dreh: 0 }, 0); assert.doesNotMatch(await tipp(), /im Weg/); await zu(p);
    });
    pruefe("Zwei gleiche Teile, eins sitzt: Der Tipp nennt die Seite („die rechte“) und wählt sie aus", async () => {
        const p = await seite(1024, 768, { hilfe: "spaeter" }), n = nr("kugelbahn"), [a] = H.LEVEL[n].loesung; await H.oeffne(p, basis, n); await H.setze(p, a, 0); await H.setze(p, { typ: "rampe", x: 745, y: 275, dreh: 30 }, 0);
        for (let i = 0; i < 2; i++) { await p.waitForTimeout(360); await p.locator("#tipp").click(); }
        assert.match(await p.locator("#text").textContent(), /^Schieb die rechte Rampe in den Kreis\. Dreh sie einmal nach links\. [A-Z][^.]+\.$/);
        await p.locator('#griffe [data-g="links"]').click(); const t = (await H.zustand(p)).teile; assert.equal(t.find((o) => o.x > 700).dreh, 15); assert.equal(t.find((o) => o.x < 200).dreh, 15); await zu(p);
    });
    // Jedes Teil im Vorrat ganz im Bild, nicht abgeschnitten, nicht verdeckt; Start erreichbar
    const versteckt = (p) => p.evaluate(() => [...document.querySelectorAll(".vorrat .stueck, #start, #undo, #tipp, #lupe")].filter((e) => !e.hidden).filter((e) => {
        const r = e.getBoundingClientRect(), v = e.closest(".vorrat"), k = v ? v.getBoundingClientRect() : { bottom: 1e9 }, o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !r.width || r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > Math.min(k.bottom, innerHeight) + 1 || !o || !e.contains(o);
    }).map((e) => e.dataset.typ || e.id));
    const LANG = "Eine Glocke klingelt schon, die andere noch nicht. Schau auf die roten Punkte: Der Ballon trifft deinen Dominostein nicht. Soll ich dir helfen? Drück auf Tipp!";
    for (const [von, bis] of [[0, 14], [14, 28], [28, 41], [41, 54], [54, 70], [70, 86]]) pruefe(`Handy drehen: In Level ${von + 1} bis ${bis} bleibt jedes Teil sichtbar`, async () => {
        const p = await seite(412, 700, { touch: true }), schlecht = [];
        for (let i = von; i < bis; i++) {
            await p.setViewportSize({ width: 412, height: 700 }); await H.oeffne(p, basis, i);
            for (const [b, h] of [[412, 700], [800, 300], [640, 280], [568, 230], [360, 640], [640, 360]]) for (const lang of [0, 1]) {
                await p.setViewportSize({ width: b, height: h }); if (lang) await p.evaluate((t) => { document.getElementById("text").textContent = t; }, LANG);
                await p.waitForTimeout(60); const w = (await versteckt(p)).filter((x) => !(lang && h === 640 && /start|lupe/.test(x))); if (w.length) schlecht.push(`${i + 1} ${b}x${h}${lang ? " lang" : ""}: ${w}`);
            }
        }
        assert.deepEqual(schlecht, []); await zu(p);
    });
    pruefe("Handy drehen: Level 8 und 18 sind danach wirklich lösbar, Rückgängig geht auch oben in der Leiste", async () => {
        for (const id of ["gross", "finale"]) {
            const p = await seite(360, 640), l = H.LEVEL[nr(id)]; await H.oeffne(p, basis, nr(id)); await p.setViewportSize({ width: 640, height: 280 }); await p.waitForTimeout(150);
            await H.setze(p, l.loesung[0], l.vorrat.find((v) => v.typ === l.loesung[0].typ).dreh); await p.locator("#undo").click(); while ((await H.zustand(p)).teile.length) await p.locator("#undo").click();
            await H.loese(p, l); await p.locator("#start").click(); await p.waitForSelector("#sieg", { timeout: 30000 }); await zu(p);
        }
    });
    pruefe("Handy drehen: Beim freien Bauen ist jedes Teil über „Mehr“ erreichbar", async () => {
        const p = await seite(412, 700); await H.oeffne(p, basis, FREI);
        for (const [b, h] of [[800, 300], [640, 280], [568, 230], [640, 360], [360, 640]]) {
            await p.setViewportSize({ width: b, height: h }); await p.waitForTimeout(150); const da = new Set();
            for (let k = 0; k < 9; k++) {
                assert.deepEqual((await versteckt(p)).filter((x) => h < 400 || !/start|lupe/.test(x)), [], b + "x" + h); for (const t of await p.locator(".stueck[data-typ]").evaluateAll((l) => l.map((e) => e.dataset.typ))) da.add(t);
                const m = p.locator(".stueck.mehr"); if (await m.count()) await m.click(); else break;
            }
            assert.equal(da.size, 33, b + "x" + h);
        }
        await zu(p);
    });
    pruefe("Rückt ein Teil weit ins Bild, sagt Fips warum", async () => {
        const p = await seite(1024, 768); await H.oeffne(p, basis, nr("seil")); const l = H.LEVEL[nr("seil")].loesung[0];
        await H.setze(p, { ...l, x: 700, y: 500 }, l.dreh).catch(() => {}); assert.match(await p.locator("#text").textContent(), /^Der Seilzug braucht unten Platz/); await zu(p);
    });
    pruefe("Wann hilft Fips: Nie, Knopfdruck, Sofort", async () => {
        const p = await seite(1024, 768), stelle = async (h) => { await p.locator("[data-rad]:visible").click(); await p.locator(`[data-h=${h}]`).click(); await p.locator("#einstellungen .gross").click(); };
        const text = () => p.locator("#text").textContent(), lauf = async () => { await p.waitForTimeout(460); await p.locator("#start").click(); await p.waitForFunction(() => !tueftelTest.zustand().laeuft, null, { timeout: 15000 }); return text(); };
        await H.oeffne(p, basis, nr("huepfer")); assert.equal((await H.zustand(p)).hilfe, "gleich"); await H.setze(p, { typ: "feder", x: 700, y: 470, dreh: 0 }, 0);
        await stelle("nie"); assert.equal(await p.locator("#tipp").isVisible(), false); assert.match(await lauf(), /^Noch nicht geschafft/);
        await stelle("knopf"); assert.equal(await p.locator("#tipp").isVisible(), true); for (let i = 0; i < 3; i++) assert.match(await lauf(), /roten Punkte/); assert.equal((await H.zustand(p)).tipp.stufe, 0);
        await p.evaluate(() => sessionStorage.clear()); await p.reload(); await p.waitForSelector("body[data-bereit]"); await stelle("gleich"); const s = []; for (let i = 0; i < 7; i++) { await lauf(); s.push((await H.zustand(p)).tipp.stufe); } assert.deepEqual(s, [0, 0, 1, 1, 3, 3, 3], "Feder liegt schon im Bild, darum gleich der Platz statt „Nimm die Feder“"); assert.match(await text(), /^Ich helfe dir/);
        await p.reload(); await p.waitForSelector("body[data-bereit]"); assert.equal((await H.zustand(p)).hilfe, "gleich"); await zu(p);
    });
    pruefe("Startseite verlinkt das Spiel, bestehende Seiten ohne Fehler", async () => {
        const p = await seite(1280, 800); await p.goto(basis + "/index.html"); assert.equal(await p.locator('a[href="tueftelmaschine.html"]').count(), 2);
        for (const s of ["programmieren-lernen", "dienstplaner", "dienstplan-apotheke", "elektroauto-kostenvergleich", "elektroauto-nachtfahrt", "escape-rooms", "waermepumpe-heizkurve", "weihnachtsquiz", "zendure-simulation"]) { const a = await p.goto(basis + "/" + s + ".html"); assert.equal(a.status(), 200); }
        await zu(p);
    });
    await Promise.all(T);
});
