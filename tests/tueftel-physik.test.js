// Start: node --test tests/tueftel-physik.test.js   (keine Installation nötig)
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const wurzel = path.join(__dirname, "..");
const P = require("../js/tueftel-physik.js");
const LEVEL = JSON.parse(fs.readFileSync(path.join(wurzel, "data/tueftel-level.json"), "utf8")).level;
const BILDER = require("../js/tueftel-mission.js").BILDER;
test("Jede Mission hat einen eigenen Titel und ein eigenes Bild, keine Szene überschreibt eine andere", () => {
    for (const k of ["titel", "bild", "erfolg"]) assert.equal(new Set(LEVEL.map((l) => l.mission[k])).size, LEVEL.length, k);
    const namen = [...require("fs").readFileSync(require("path").join(__dirname, "../js/tueftel-mission.js"), "utf8").matchAll(/^    (\w+): function \(c, f, t\)/gm)].map((m) => m[1]);
    assert.equal(namen.length, BILDER.length); assert.deepEqual(BILDER.filter((b) => !LEVEL.some((l) => l.mission.bild === b)), []);
});
const gewinnt = (t) => P.rechne(t, true).gewonnen;
const spurVon = (t) => { const w = P.rechne(t); return JSON.stringify([w.schritte, w.ausgang(), w.spur, w.ereignisse.map((e) => [e.art, e.zeit]), w.teile.map((o) => o.koerper.getPosition())]); };

test("86 Level mit eindeutigen Kennungen und vollständigen Texten", () => {
    assert.equal(LEVEL.length, 86);
    assert.equal(new Set(LEVEL.map((l) => l.id)).size, 86);
    for (const l of LEVEL) {
        for (const t of [l.name, l.aufgabe, l.warum, l.tipps.denk]) assert.ok(t && t.length > 3, l.id);      // tipps.ort ist freiwillig, sonst schreibt das Spiel den Satz
        const g = l.fest.filter((t) => t.typ === "glocke"); assert.equal(g.length, g.some((t) => t.alle) ? 2 : 1); assert.ok(g.length === 1 || g.every((t) => t.alle), l.id);
        assert.ok(BILDER.includes(l.mission.bild), l.mission.bild);
        assert.ok(l.loesung.every((t) => t.wozu), l.id);
    }
});
for (const l of LEVEL) {
    test(`${l.id}: Musterlösung gültig, erreicht das Ziel, ohne Teile nicht`, () => {
        const alle = l.fest.concat(l.loesung);
        for (const t of alle) assert.equal(P.pruefe(t, alle), "", t.typ + " steht ungültig");
        for (const v of l.vorrat) assert.ok(l.loesung.filter((t) => t.typ === v.typ).length <= v.anzahl);
        for (const t of l.loesung) assert.ok(l.vorrat.some((v) => v.typ === t.typ));
        assert.equal(l.loesung.length, l.par);
        assert.equal(gewinnt(alle), true);
        assert.equal(gewinnt(l.fest), false);
    });
    test(`${l.id}: jedes Teil der Musterlösung ist nötig`, () => {
        l.loesung.forEach((_, i) => assert.equal(gewinnt(l.fest.concat(l.loesung.filter((__, k) => k !== i))), false));
    });
    test(`${l.id}: Lösung verzeiht 10 px Ungenauigkeit nach links und rechts`, () => {
        l.loesung.forEach((t, i) => [-10, 10].forEach((d) => {
            const neu = l.loesung.map((o, k) => (k === i ? P.stelleAb({ ...o, x: o.x + d }, l.fest.concat(l.loesung.filter((_, n) => n !== i))) : o));      // Zahnräder rasten dabei ein wie im Spiel
            assert.equal(gewinnt(l.fest.concat(neu)), true, t.typ + " " + d);
        }));
    });
    test(`${l.id}: zehn Durchläufe sind gleich`, () => {
        const erst = spurVon(l.fest.concat(l.loesung));
        for (let i = 0; i < 9; i++) assert.equal(spurVon(l.fest.concat(l.loesung)), erst);
    });
}
const A = require("../js/tueftel-mission.js").AUFTRAEGE, T = (typ, x, y, dreh = 0) => ({ typ, x, y, dreh });
const BEISPIEL = {
    domino5: [T("ventilator", 100, 478), ...[0, 1, 2, 3, 4].map((i) => T("domino", 200 + i * 55, 482))],
    feder2: [T("kugel", 150, 60), T("feder", 150, 470, 15), T("feder", 540, 470, 0)],
    schweben: [T("kugel", 500, 200), T("ventilator", 500, 480, -90)],
    hinauf: [T("glocke", 500, 180), T("kugel", 500, 330), T("ventilator", 500, 475, -90)],
    zwei: [T("kugel", 150, 100), T("rampe", 210, 200, 30), T("glocke", 400, 230), T("glocke", 480, 440)],
    alle: [T("kugel", 150, 60), T("rampe", 200, 160, 30), T("kugel", 400, 60), T("feder", 400, 487), T("kugel", 600, 300), T("wippe", 660, 474, 15), T("ventilator", 70, 478), T("domino", 140, 482), T("domino", 190, 482), T("glocke", 265, 420)],
    ballon: [T("ballon", 500, 400), T("glocke", 500, 100)],
    raeder: [T("muehlrad", 300, 250), T("zahnrad", 390, 250), T("zahnrad", 480, 250), T("zahnrad", 570, 250), T("kugel", 245, 100)],
    schwimmen: [T("kugel", 40, 80), T("rampe", 105, 135, 15), T("tank", 290, 130), T("becken", 290, 464), T("kugel", 290, 497)],
    licht: [T("kugel", 70, 370), T("rampe", 130, 440, 30), T("laser", 330, 472, 0), T("spiegel", 330, 60, -45), T("spiegel", 830, 60, 45), T("schwebe", 830, 330)],
    strom: [T("kugel", 40, 80), T("rampe", 105, 135, 15), T("batterie", 282, 145), T("motor", 420, 250, 15), T("lift", 600, 350, 15)],
    kraftwerk: [T("kugel", 40, 80), T("rampe", 105, 135, 15), T("tank", 290, 130), T("muehlrad", 350, 320), T("dynamo", 440, 320), T("lift", 620, 400, 15)],
    ohne: [T("domino", 330, 482), T("pendel", 260, 330, -15), T("glocke", 420, 420)]
};
for (const a of A) test("Auftrag " + a.id + " ist lösbar und nicht geschenkt", () => {
    const t = BEISPIEL[a.id]; for (const x of t) assert.equal(P.pruefe(x, t), "", x.typ);
    assert.equal(!!a.geschafft(P.rechne(t)), true); assert.equal(!!a.geschafft(P.rechne([])), false);
});
test("Vorspulen nur, wenn nichts mehr passieren kann", () => {
    for (const l of LEVEL) for (const t of [l.fest, l.fest.concat(l.loesung), l.fest.concat(l.loesung.slice(0, 1))]) {
        const w = P.starte(t); let ab = 0;
        while (!w.fertig) { w.schritt(); const n = w.ereignisse.filter((e) => e.art !== "stoss").length; if (w.rolltAus() && !ab) ab = n + 1; if (ab) assert.equal(n + 1, ab, l.id); }
    }
});
test("schnelle Kugel fällt nicht durch eine Rampe", () => {
    for (const dreh of [0, 15, 45]) for (const v of [10, 25, 60, 110]) {
        const w = P.starte([{ typ: "kugel", x: 500, y: 60 }, { typ: "rampe", x: 500, y: 300, dreh }]);
        w.teile[0].koerper.setLinearVelocity({ x: 0, y: v });
        for (let i = 0; i < 60; i++) {
            w.schritt();
            const p = w.teile[0].koerper.getPosition(), r = w.teile[1].koerper.getLocalPoint(p);
            assert.ok(r.y < 0 || Math.abs(r.x) > 0.95, `durchgefallen bei ${v} m/s, ${dreh}°`);
        }
    }
});
test("Feder gibt nie mehr Energie zurück, als hineinging", () => {
    const w = P.starte([{ typ: "kugel", x: 500, y: 100 }, { typ: "feder", x: 500, y: 487, dreh: 0 }]);
    let unten = false, hoch = 999;
    while (!w.fertig && w.zeit < 2.5) { w.schritt(); const y = w.teile[0].koerper.getPosition().y * 100; if (y > 400) unten = true; if (unten) hoch = Math.min(hoch, y); }
    assert.ok(hoch > 100, "höher als der Start: " + hoch);
    assert.ok(hoch < 260, "Feder zu schlapp: " + hoch);
});
test("Zwei Winde: ein schräger Ventilator allein reicht nicht", () => {
    const l = LEVEL.find((x) => x.id === "zweiwinde");
    for (const [x, y, d] of [[280, 400, -60], [300, 400, -75], [300, 390, -75]]) assert.equal(gewinnt(l.fest.concat(T("ventilator", x, y, d))), false);
});
test("Aufgabentext und Vorrat nennen dieselbe Zahl", () => {
    const zahl = { Drei: 3, Vier: 4 };
    for (const l of LEVEL) { const m = /(Drei|Vier) Teile brauchst du(.*, eins bleibt übrig)?/.exec(l.aufgabe); if (m) { assert.equal(l.par, zahl[m[1]]); assert.equal(l.vorrat.reduce((s, v) => s + v.anzahl, 0), l.par + (m[2] ? 1 : 0), l.id); } }
});
test("angelehnte Feder läutet die Glocke nicht", () => {
    for (const f of [T("feder", 800, 440, 60), T("feder", 860, 440)]) assert.equal(gewinnt([T("glocke", 850, 340), f]), false);
});
const lauf = (t, sek) => { const w = P.starte(t); while (!w.fertig && w.zeit < sek) w.schritt(); return w; }, wo = (w, i = 0) => { const p = w.teile[i].koerper.getPosition(); return [p.x * 100, p.y * 100]; };
test("Reibung: Kiste rutscht auf Eis schon bei 15°, auf Holz erst bei steiler Neigung", () => {
    const x = (typ, dreh) => wo(lauf([T("kiste", 300, 185), T(typ, 350, 250, dreh)], 1.5))[0];
    assert.ok(x("eis", 15) > 480); assert.ok(x("rampe", 15) < 315); assert.ok(x("rampe", 30) < 320);
});
test("Ballon steigt, bleibt unter der Zimmerdecke und wird vom Wind weggeschoben", () => {
    const frei = wo(lauf([T("ballon", 300, 440)], 6)), wind = wo(lauf([T("ballon", 300, 440), T("ventilator", 150, 330)], 6));
    assert.ok(Math.abs(frei[0] - 300) < 2 && frei[1] > 20 && frei[1] < 40, String(frei)); assert.ok(wind[0] > 420);
});
test("Eisenkugel: fällt wie die Kugel, der Wind lenkt sie kaum ab", () => {
    const f = (typ) => wo(lauf([T(typ, 300, 60)], 0.7))[1], x = (typ) => wo(lauf([T(typ, 300, 60), T("ventilator", 180, 250)], 0.75))[0] - 300;
    assert.ok(Math.abs(f("kugel") - f("eisen")) < 2); assert.ok(x("kugel") > 5 * x("eisen"));
});
test("Trampolin wirft zurück, aber nie höher als zuvor; schräg lenkt es zur Seite", () => {
    const w = P.rechne([T("kugel", 300, 60), T("trampolin", 300, 500)]), y = w.spur[0].map((q) => q[1]), unten = y.findIndex((v) => v > 455), hoch = Math.min(...y.slice(unten));
    assert.ok(hoch > 150 && hoch < 300, String(hoch)); assert.ok(wo(lauf([T("kugel", 300, 60), T("trampolin", 300, 480, 15)], 2))[0] > 500);
});
test("Laufband trägt Kugel und Kiste in Pfeilrichtung, egal in welcher Reihenfolge die Teile entstehen", () => {
    for (const typ of ["kugel", "kiste"]) for (const dreh of [15, -15]) for (const um of [0, 1]) { const t = [T("band", 400, 300, dreh), T(typ, 400, typ === "kugel" ? 267 : 262)], x = wo(lauf(um ? t.reverse() : t, 0.4), um ? 0 : 1)[0] - 400; assert.ok(x * dreh > 0 && Math.abs(x) > 25, [typ, dreh, um, x].join()); }
});
test("Rohr lenkt die Kugel um die Ecke, ohne sie schneller zu machen; seitlich kommt sie nicht durch die Wand", () => {
    const w = P.starte([T("rohr", 400, 300), T("kugel", 375, 120)]), k = w.teile[1].koerper; while (w.zeit < 1 && k.getPosition().x < 4.6) w.schritt();
    const v = k.getLinearVelocity(), p = k.getPosition(); assert.ok(p.x >= 4.6 && Math.abs(v.x) > 2.5, String(v.x)); assert.ok((v.x * v.x + v.y * v.y) / 2 <= 10 * (p.y - 1.2) + 0.01);
    assert.ok(wo(lauf([T("rohr", 400, 300, 180), T("kugel", 440, 120)], 1.5), 1)[0] > 440);
});
test("Zahnräder: Nachbarn drehen gegenläufig und gleich schnell, drei im Dreieck klemmen, mit Abstand dreht nichts mit", () => {
    const winkel = (t) => lauf(t.concat(T("kugel", 245, 100)), 2).teile.filter((o) => o.rad).map((o) => o.winkel === undefined ? o.rad.getAngle() : o.winkel);
    const [a, b, c] = winkel([T("muehlrad", 300, 250), T("zahnrad", 390, 250), T("zahnrad", 480, 250)]); assert.ok(a < -1); assert.ok(Math.abs(a + b) < 0.02 && Math.abs(a - c) < 0.02);
    assert.ok(winkel([T("muehlrad", 300, 250), T("zahnrad", 390, 250), T("zahnrad", 345, 328)]).every((x) => Math.abs(x) < 0.05));
    assert.equal(winkel([T("muehlrad", 300, 250), T("zahnrad", 420, 250)])[1], 0);
});
test("Zahnrad rastet neben einem und zwischen zwei Rädern ein", () => {
    const a = T("zahnrad", 300, 250), b = T("zahnrad", 480, 250), eins = P.stelleAb(T("zahnrad", 405, 235), [a]); assert.ok(Math.abs(Math.hypot(eins.x - 300, eins.y - 250) - 90) < 1);
    const zwei = P.stelleAb(T("zahnrad", 405, 235), [a, b]); assert.deepEqual([zwei.x, zwei.y], [390, 250]); assert.deepEqual(P.stelleAb(T("zahnrad", 600, 100), [a]), T("zahnrad", 600, 100));
});
test("Neue Teile kommen erst einzeln, dann zu zweit; ab Level 34 braucht jedes Level mindestens zwei Teile", () => {
    // Drei Kapitel führen Kanone, Wasser und Licht ein: erst je ein Teil, am Ende zwei zusammen
    assert.deepEqual(LEVEL.slice(20, 25).map((l) => [l.id, l.par]), [["knopf", 1], ["luftknopf", 1], ["zielen", 1], ["kette", 2], ["hohewand", 2]]);
    assert.deepEqual(LEVEL.slice(25, 32).map((l) => [l.id, l.par]), [["hahn", 1], ["schlauch", 1], ["rinne", 1], ["schwimmt", 1], ["eimer", 1], ["wasserrad", 1], ["uferlos", 2]]);
    assert.deepEqual(LEVEL.slice(32, 37).map((l) => [l.id, l.par]), [["spiegel", 1], ["lichttuer", 1], ["zweispiegel", 2], ["lichtkanone", 2], ["wasserlicht", 2]]);
    // Strom beginnt wieder leicht (jedes neue Teil bekommt ein eigenes Level), das letzte Kapitel ist das schwerste
    assert.deepEqual(LEVEL.slice(49, 59).map((l) => [l.id, l.par]), [["strom", 1], ["kabel", 1], ["fahrstuhl", 1], ["motor", 1], ["getriebe", 1], ["solar", 1], ["dynamo", 1], ["oben", 2], ["stromkanone", 2], ["stromlicht", 2]]);
    assert.deepEqual(LEVEL.slice(76).map((l) => [l.id, l.par]), [["wasserkraft", 3], ["sonnenlift", 3], ["kettenkraft", 3], ["stromschuss", 3], ["beide", 3], ["staffel", 3], ["lichtwerk", 4], ["anstoss", 4], ["umweg", 4], ["kraftwerk", 5]]);
    LEVEL.forEach((l, i) => assert.ok(i < 34 ? l.par <= 2 : i >= 49 && i < 59 || l.par >= 2, l.id)); assert.ok(LEVEL.slice(67).every((l) => l.par >= 3)); LEVEL.slice(-4).forEach((l) => assert.equal(l.par >= 4, true, l.id));
    const da = new Set(LEVEL.slice(0, 34).concat(LEVEL.slice(49, 59)).flatMap((l) => l.loesung.map((t) => t.typ))); for (const l of LEVEL) for (const t of l.loesung) assert.ok(da.has(t.typ), t.typ);
});
/* ── Wasser und Licht ── */
const HAHN = [T("kugel", 40, 80), T("rampe", 105, 135, 15), T("tank", 290, 130)], LASER = [T("kugel", 70, 370), T("rampe", 130, 440, 30), T("laser", 330, 472, 0)];
test("Wasser: Kugel und Kiste schwimmen, die Eisenkugel sinkt, ohne Stoß bleibt der Tank zu", () => {
    const y = (typ, ohne) => { const w = P.rechne((ohne ? HAHN.slice(2) : HAHN).concat(T("becken", 290, 464), T(typ, 290, typ === "kiste" ? 490 : 497)), false, 14); return w.teile[w.teile.length - 1].koerper.getPosition().y * 100; };
    assert.ok(y("kugel") < 430); assert.ok(y("kiste") < 430); assert.ok(y("eisen") > 485); assert.ok(y("kugel", true) > 485);
});
test("Wasser läuft Schrägen hinab, durch den Schlauch und macht den Eimer schwer", () => {
    const pegel = (...t) => { const w = P.rechne(HAHN.concat(t), false, 14); return w.teile[w.teile.length - 1].pegel; };
    assert.ok(pegel(T("rampe", 350, 260, 30), T("becken", 560, 464)) > 100); assert.equal(pegel(T("rampe", 350, 260, -30), T("becken", 560, 464)), 0); assert.equal(pegel(T("becken", 560, 464)), 0);
    assert.ok(pegel(T("schlauch", 290, 300, 15), T("becken", 470, 464)) > 100); assert.equal(pegel(T("schlauch", 290, 300, -15), T("becken", 470, 464)), 0);
    const w = P.rechne(HAHN.concat(T("eimer", 290, 400)), false, 14); assert.equal(w.teile[3].voll, 1);
});
test("Licht: Einfallswinkel gleich Ausfallswinkel, auch über zwei Spiegel", () => {
    for (const dreh of [-60, -45, -30, 15, 30, 60]) {
        const p = P.strahlen([T("laser", 500, 472, 0), T("spiegel", 500, 250, dreh)])[0].punkte, a = Math.atan2(p[2][1] - p[1][1], p[2][0] - p[1][0]) * 180 / Math.PI;
        assert.ok(Math.abs(((a - (2 * dreh + 90)) % 360 + 540) % 360 - 180) < 0.5, dreh + "° → " + a);
    }
    const zwei = P.strahlen([T("laser", 330, 472, 0), T("spiegel", 330, 60, -45), T("spiegel", 830, 60, 45), T("schwebe", 830, 330)])[0]; assert.equal(zwei.spiegel.length, 2); assert.equal(zwei.ziel.typ, "schwebe");
});
test("Spiegelhilfe: rückt auf den Strahl und richtet sich aufs Ziel aus, die Reflexion bleibt echt", () => {
    const fest = LEVEL.find((l) => l.id === "spiegel").fest; let n = 0, gut = 0;
    for (let y = 90; y <= 330; y += 20) for (const dx of [-40, 0, 40]) {      // irgendwo grob auf den Strahl gelegt und einmal gedreht
        const t = P.aufStrahl(T("spiegel", 330 + dx, y), fest); assert.equal(t.x, 330); const a = { ...t, dreh: -45 }, r = P.richteAus(a, fest.concat(a)); assert.ok(Math.abs(r.dreh + 45) <= 22);
        n++; if (P.trifft(P.strahlen(fest.concat(r))[0])) { gut++; assert.equal(gewinnt(fest.concat(r)), true, r.y + " " + r.dreh); }
    }
    assert.equal(gut, n); const weit = T("spiegel", 600, 100); assert.equal(P.aufStrahl(weit, fest), weit);
});
test("Versionsnummer im Tüftelspiel ist dieselbe wie in der App", () => {
    const v = (f, r) => r.exec(fs.readFileSync(path.join(wurzel, f), "utf8"))[1]; assert.equal(v("js/tueftel-spiel.js", /var VERSION = "([^"]+)"/), v("js/app.js", /var APP_VERSION = "([^"]+)"/));
});
const BATT = [T("kugel", 40, 80), T("rampe", 105, 135, 15), T("batterie", 282, 145)], mitStrom = (t, s) => P.rechne(t, false, s || 14);
test("Strom: Kabel reichen genau bis zur Grenze, eine Rolle schließt die Lücke, ohne Stoß fließt nichts", () => {
    const nah = T("lift", 282 + P.REICH, 145, 15), fern = T("lift", 700, 300, 15);
    assert.equal(P.netz([BATT[2], nah]).kabel.length, 1); assert.equal(P.netz([BATT[2], { ...nah, x: nah.x + 1 }]).kabel.length, 0);
    assert.equal(mitStrom([...BATT, fern]).teile[3].hoehe, 0); assert.ok(mitStrom([...BATT, fern, T("kabel", 490, 220)]).teile[3].hoehe > 195);
    assert.equal(mitStrom([BATT[2], T("lift", 460, 300, 15)]).teile[1].hoehe, 0);      // niemand drückt den Knopf
    assert.equal(P.netz([T("laser", 100, 472), T("tank", 200, 300)]).kabel.length, 0);      // alte Level ohne Strom-Teile bleiben, wie sie waren
});
test("Strom: Netz hängt nicht von der Reihenfolge der Teile ab und braucht je Netz ein Kabel weniger als Teile", () => {
    for (const l of LEVEL.filter((l) => l.fest.some((t) => P.TYPEN[t.typ].strom))) { const a = l.fest.concat(l.loesung), g = (t) => P.netz(t).netze.map((n) => n.map((x) => x.typ + x.x + "," + x.y).sort().join()).sort(); assert.deepEqual(g(a), g(a.slice().reverse())); const n = P.netz(a); assert.equal(n.kabel.length, n.netze.reduce((s, x) => s + x.length - 1, 0)); }
});
test("Strom: Batterie ist nach acht Sekunden leer, der Motor dreht in Pfeilrichtung, Nachbarräder gegenläufig", () => {
    for (const s of [15, -15]) { const w = mitStrom([...BATT, T("motor", 420, 250, s), T("zahnrad", 510, 250)], 3); assert.ok(w.teile[3].rad.getAngle() * s > 3); assert.ok(w.teile[4].rad.getAngle() * s < -3); }
    const w = P.starte([...BATT, T("motor", 420, 250, 15), T("muehlrad", 800, 300), T("ventilator", 600, 100)]); let an = 0; for (let i = 0; i < 240 * 14; i++) { w.schritt(); if (w.fertig) break; if (w.teile[3].strom) an++; } assert.ok(an / 240 <= 8.1);
});
test("Dynamo: liefert nur, solange er sich dreht, und treibt nie den eigenen Motor (kein Perpetuum mobile)", () => {
    const wasser = [T("kugel", 40, 80), T("rampe", 105, 135, 15), T("tank", 290, 130), T("muehlrad", 350, 320), T("dynamo", 440, 320)];
    assert.ok(mitStrom([...wasser, T("lift", 620, 400, 15)]).teile[5].hoehe > 195); assert.equal(mitStrom([wasser[3], wasser[4], T("lift", 620, 400, 15)]).teile[2].hoehe, 0);
    const stoss = P.starte([T("kugel", 200, 60), T("muehlrad", 230, 250), T("dynamo", 320, 250), T("motor", 410, 250, 15)]); let an = 0; while (!stoss.fertig) { stoss.schritt(); if (stoss.teile[3].strom) an++; } assert.equal(an, 0); assert.ok(stoss.teile[1].gedreht);
});
test("Dynamo: auch zwei Netze, die sich gegenseitig antreiben, laufen nur so lange wie die Batterie", () => {
    const x = 200, y = 100, w = P.starte([T("batterie", 80, 230), T("motor", x, y, 15), T("zahnrad", x + 90, y), T("zahnrad", x + 180, y), T("dynamo", x + 270, y), T("motor", x + 270, y + 270, 15), T("zahnrad", x + 180, y + 270), T("zahnrad", x + 90, y + 270), T("dynamo", x, y + 270), T("kabel", x, y + 135), T("kabel", x + 270, y + 135)]);
    const an = () => w.teile.filter((o) => o.typ === "motor").map((o) => !!o.strom); w.teile[0].drueck();
    const laufe = (s) => { for (let i = 0; i < 240 * s; i++) { w.fertig = false; w.schritt(); } };      // auch dann weiter, wenn der Lauf längst zu Ende wäre
    laufe(4); assert.deepEqual(an(), [true, true]); laufe(8); assert.deepEqual(an(), [false, false]);
});
test("Fahrstuhl: Glocke und Feder dürfen nicht im Schacht hängen, eine Kugel schon", () => {
    const l = T("lift", 500, 400, 15); for (const t of [T("glocke", 500, 260), T("feder", 500, 300)]) { assert.equal(P.pruefe(t, [l]), "belegt", t.typ); assert.equal(P.pruefe(l, [t]), "belegt", t.typ); } assert.equal(P.pruefe(T("kugel", 500, 370), [l]), "");
});
test("Prüfrunde Strom: Diese Abkürzungen mit einem Teil weniger gehen nicht mehr", () => {
    for (const [id, t] of Object.entries({ umweg: [T("rampe", 115, 130, -135), T("spiegel", 490, 110, -45), T("solar", 685, 110)], anstoss: [T("rampe", 115, 130, -135), T("rampe", 660, 450, -165), T("lift", 900, 330, -15)], kettenkraft: [T("kabel", 400, 335), T("zahnrad", 610, 305)], kraftwerk: [T("rampe", 95, 115, 30), T("dynamo", 432, 358), T("spiegel", 665, 154, -45), T("rampe", 830, 330, 30)] })) assert.equal(P.rechne(LEVEL.find((l) => l.id === id).fest.concat(t), true).gewonnen, false, id);
});
test("Solarzelle: Licht wird zu Strom. Strom zündet auch Kanone, Tank und Laser ohne Stoß", () => {
    assert.ok(mitStrom([T("kugel", 70, 370), T("rampe", 130, 440, 30), T("laser", 330, 472, 0), T("spiegel", 330, 150, -45), T("solar", 640, 150), T("lift", 760, 350, 15)]).teile[5].hoehe > 195);
    for (const typ of ["kanone", "tank", "laser"]) assert.ok(mitStrom([...BATT, { ...T(typ, 460, 260), kraft: 1 }]).teile[3].los > 0, typ);
});
test("Fahrstuhl: wirft die Kugel oben zur Pfeilseite ab, bleibt ohne Strom unten", () => {
    for (const s of [15, -15]) { const w = mitStrom([...BATT, T("lift", 470, 280, s), T("kugel", 470, 252)], 5); assert.ok(w.spur[4].some((p) => p[1] < 100)); assert.ok(w.spur[4].some((p) => p[1] < 160 && (p[0] - 470) * s > 80)); assert.ok(!w.spur[4].some((p) => p[1] < 160 && (p[0] - 470) * s < -40)); }
    assert.equal(mitStrom([T("lift", 470, 300, 15), T("kugel", 470, 272)], 5).teile[0].hoehe, 0);
});
test("Laser: verdeckte Mündung bleibt dunkel, nur das Auge öffnet die Tür", () => {
    for (const y of [421, 425, 429, 433]) { const s = P.strahlen([T("laser", 300, 472, 0), T("rampe", 300, y, 0)])[0]; assert.equal(s.ziel.typ, "rampe"); assert.ok(s.punkte.every((q) => q[1] > 400)); }
    assert.equal(P.rechne([T("kugel", 70, 370), T("rampe", 130, 440, 30), T("laser", 330, 472, 90), T("tuer", 700, 464)], false, 14).teile[3].auf, undefined);
});
test("Wasser und Licht werden wirklich gebraucht, ein Eimer füllt sich auch unten im Becken", () => {
    const L1 = (id) => LEVEL.find((l) => l.id === id).fest; assert.equal(gewinnt(L1("hahn").concat(T("rampe", 80, 160, -135))), false); assert.equal(gewinnt(L1("eimer").concat(T("eimer", 580, 60))), false);
    assert.equal(gewinnt(L1("hohewand").concat({ ...T("kanone", 180, 420, 30), kraft: 3 })), false);
    assert.equal(P.rechne(HAHN.concat(T("becken", 290, 464), T("eimer", 290, 494)), false, 14).teile[4].voll, 1);
});
test("Laser: leuchtet erst nach dem Stoß, lässt Ballons platzen und öffnet die Lichttür", () => {
    const l = (t) => P.rechne(LASER.concat(t), false, 14); assert.notEqual(l(T("ballon", 330, 200)).teile[3].geplatzt, undefined); assert.equal(P.rechne([LASER[2], T("ballon", 330, 200)], false, 14).teile[1].geplatzt, undefined);
    const tuer = l([T("spiegel", 330, 240, -45), T("tuer", 600, 316)]); assert.notEqual(tuer.teile[4].auf, undefined);
    const wand = l([T("spiegel", 330, 240, -45), { typ: "brett", x: 480, y: 240, b: 16, h: 80 }, T("tuer", 600, 316)]); assert.equal(wand.teile[5].auf, undefined);
});
test("Seilzug: Schwer zieht leicht hoch, gleich schwer kaum, beide Schalen gehen gleich weit", () => {
    const hoch = (typ) => Math.min(...P.rechne([T("aufzug", 500, 260, 15), T(typ, 395, 200), T("kugel", 605, 436)]).spur[2].map((q) => q[1]));
    assert.ok(hoch("eisen") < 260, String(hoch("eisen"))); assert.ok(hoch("kugel") > 295, String(hoch("kugel")));
    const w = P.starte([T("aufzug", 500, 260, 15), T("eisen", 395, 60), T("kugel", 605, 436)]), o = w.teile[0]; while (w.zeit < 3) { w.schritt(); assert.ok(Math.abs(o.schaleL.getPosition().y + o.schaleR.getPosition().y - 7.9) < 0.08); }
});
test("Pendel schwingt nie höher, als es losgelassen wurde", () => {
    const w = P.starte([T("pendel", 500, 150, -15)]); let rechts = 0; while (w.zeit < 5) { w.schritt(); const q = w.teile[0].gewicht.getAngle() * 180 / Math.PI; assert.ok(q < 60.5 && q > -60.5); rechts = Math.min(rechts, q); }
    assert.ok(rechts < -48);
});
test("Zwei Glocken: eine allein reicht nicht", () => {
    const l = LEVEL.find((x) => x.id === "zweiglocken"), w = P.rechne(l.fest.concat(l.loesung[0]));
    assert.equal(w.ereignisse.some((e) => e.art === "glocke"), true); assert.equal(w.gewonnen, false);
});
test("Rampe schirmt den Wind ab", () => {
    const x = (mit) => { const w = P.starte([{ typ: "kugel", x: 400, y: 506 }, { typ: "ventilator", x: 200, y: 478, dreh: 0 }].concat(mit ? [{ typ: "rampe", x: 300, y: 430, dreh: 90 }] : [])); while (!w.fertig && w.zeit < 1) w.schritt(); return w.teile[0].koerper.getPosition().x * 100; };
    assert.ok(x(false) > 440); assert.ok(Math.abs(x(true) - 400) < 3);
});
test("Platzprüfung: Rand, Überlappung, fehlender Boden", () => {
    assert.equal(P.pruefe({ typ: "kugel", x: 5, y: 100 }, []), "rand");
    assert.equal(P.pruefe({ typ: "kugel", x: 100, y: 100 }, [{ typ: "kugel", x: 120, y: 100 }]), "belegt");
    assert.equal(P.pruefe({ typ: "domino", x: 300, y: 200 }, []), "boden");
    assert.equal(P.pruefe(P.stelleAb({ typ: "domino", x: 300, y: 200 }, []), []), "");
});
test("Fassung ?v= ist in Seite und Service Worker gleich, alle Dateien sind da", () => {
    const html = fs.readFileSync(path.join(wurzel, "tueftelmaschine.html"), "utf8"), sw = fs.readFileSync(path.join(wurzel, "sw.js"), "utf8");
    const inHtml = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(inHtml.length >= 6);
    const v = new Set(inHtml.map((d) => d.split("?v=")[1])); assert.equal(v.size, 1);
    for (const d of inHtml.concat("data/tueftel-level.json?v=" + [...v][0])) { assert.ok(sw.includes(`"${d}"`), d + " fehlt in sw.js"); assert.ok(fs.existsSync(path.join(wurzel, d.split("?")[0]))); }
});
test("keine fremden Server im Spiel", () => {
    for (const d of ["tueftelmaschine.html", "css/tueftel.css", "js/tueftel-spiel.js", "js/tueftel-bild.js", "js/tueftel-ton.js", "js/tueftel-stimme.js", "js/tueftel-physik.js"]) {
        const s = fs.readFileSync(path.join(wurzel, d), "utf8").replace(/http:\/\/www\.w3\.org\/\S+/g, "");
        assert.ok(!/https?:\/\//.test(s), d);
    }
});
test("Gefundene Abkürzungen bleiben zu: weniger Teile als versprochen reichen nicht", () => {
    for (const [id, teile] of [["gegenlauf", [{ typ: "zahnrad", x: 320, y: 290, dreh: 0 }]], ["zickzack", [{ typ: "band", x: 215, y: 155, dreh: -15 }]], ["zickzack", [{ typ: "band", x: 215, y: 275, dreh: 15 }]], ["steinfeder", [{ typ: "feder", x: 500, y: 95, dreh: 60 }]], ["finale3", [{ typ: "pendel", x: 780, y: 150, dreh: 15 }]], ["finale3", [{ typ: "pendel", x: 690, y: 95, dreh: -15 }]], ["zweikugeln", [{ typ: "ventilator", x: 650, y: 490, dreh: -105 }]], ["kraft", [{ typ: "band", x: 355, y: 350, dreh: 15 }, { typ: "rampe", x: 170, y: 260, dreh: -150 }]]]) {
        const f = LEVEL.find((l) => l.id === id).fest, a = f.concat(teile); assert.ok(a.some((t) => P.pruefe(t, a)) || !P.rechne(a, true, 18).gewonnen, id);
    }
    // Mühlband und Pendeldomino: Eine Rampe schösse die Kugel direkt ans Ziel, deshalb liegt keine im Vorrat
    for (const id of ["muehlband", "pendeldomino"]) assert.ok(!LEVEL.find((l) => l.id === id).vorrat.some((v) => v.typ === "rampe"), id);
});
test("Stößt die Kugel gegen eine höhere Kante, erkennt das Spiel die Ursache, sonst nicht", () => {
    const f = (id) => LEVEL.find((l) => l.id === id).fest, lauf = (id, t) => P.rechne(f(id).concat(t), true, 18).kante();
    const k = lauf("luecke", [{ typ: "rampe", x: 430, y: 300, dreh: 15 }]); assert.ok(k); assert.deepEqual(k.map((o) => o.typ), ["kugel", "rampe", "rampe"]); assert.equal(k[1].teil.x, 430);
    assert.equal(lauf("muehlband", [{ typ: "band", x: 200, y: 260, dreh: 15 }, { typ: "rampe", x: 390, y: 285, dreh: 30 }])[2].typ, "rampe");
    assert.equal(lauf("luecke", []), null);      // fällt auf den Boden
});
test("Zwei Kugeln: Die Wippe darf mindestens 40 Pixel daneben stehen", () => {
    const l = LEVEL.find((l) => l.id === "zweikugeln"), gut = [];
    for (let x = 495; x <= 625; x += 5) { const t = l.loesung.map((t) => t.typ === "wippe" ? { ...t, x } : t), a = l.fest.concat(t); if (!t.some((q) => P.pruefe(q, a)) && P.rechne(a, true, 18).gewonnen) gut.push(x); }
    assert.ok(gut.length >= 9, gut.join(" "));
});
test("Lange Level: Ein Teil der Lösung plus ein anderes an naheliegender Stelle reicht nicht", () => {
    const faelle = [["gross", [1], [["feder", 530, 500, 0]], [["rampe", 160, 170, 30]]], ["kugelbahn", [0], [["feder", 440, 470, 15], ["feder", 425, 435, 15], ["feder", 470, 440, 15]]],
        ["finale3", [3], [["pendel", 560, 140, -15], ["pendel", 545, 140, -15], ["pendel", 560, 125, -15]]], ["finale4", [0, 3], [["band", 715, 440, 15], ["rohr", 740, 440, -45], ["rohr", 740, 470, 0], ["trampolin", 740, 440, 15], ["trampolin", 740, 470, 0]]]];
    const teil = ([typ, x, y, dreh]) => ({ typ, x, y, dreh });
    for (const [id, da, dazu, statt] of faelle) for (const t of dazu) {
        const l = LEVEL.find((l) => l.id === id), a = l.fest.concat(statt ? statt.map(teil) : da.map((i) => l.loesung[i]), teil(t));
        assert.ok(a.some((q) => P.pruefe(q, a)) || !P.rechne(a, true, 18).gewonnen, id + " " + t);
    }
});
test("Zwei Ventilatoren: Genau unter der Kugel klappt es, auch mit etwas Spielraum", () => {
    const l = LEVEL.find((l) => l.id === "zweiwinde"); let gut = 0, n = 0;
    for (const x of [260, 270, 280]) for (const y of [400, 415, 430]) for (const [ox, oy] of [[215, 170], [195, 190], [235, 150]]) { n++; if (P.rechne(l.fest.concat({ typ: "ventilator", x, y, dreh: -90 }, { typ: "ventilator", x: ox, y: oy, dreh: 0 }), true, 9).gewonnen) gut++; }
    assert.ok(gut >= n * 0.85, gut + "/" + n);
});
/* ── Forscherlabor ── */
const V = require("../js/tueftel-versuche.js"), versuch = (id, s) => { const v = V.ALLE.find((v) => v.id === id), l = v.starte(v.stufen.find((x) => x.id === s)); for (let i = 0; i < 6000 && !l.fertig; i++) l.schritt(); assert.ok(l.fertig, id + " " + s); return l; };
test("Labor: Höherer Start schiebt die Kiste weiter, jede Stufe klar in ihrem Feld", () => {
    ["flach", "mittel", "steil"].forEach((s, i) => { const l = versuch("rampe", s), im = l.weit - i * V.FELD; assert.equal(l.ergebnis, String(i + 1)); assert.ok(im > 12 && im < V.FELD - 12, s + " " + l.weit); });
});
test("Labor: Schwer und leicht gleich schnell, steil und Kuhle gewinnen deutlich", () => {
    const g = versuch("rennen", "schwer"); assert.equal(g.ergebnis, "gleich"); assert.ok(Math.abs(g.zeiten[0] - g.zeiten[1]) < 0.02);
    for (const s of ["steil", "kuhle"]) { const l = versuch("rennen", s); assert.equal(l.ergebnis, "b"); assert.ok(l.zeiten[0] - l.zeiten[1] > 1, s); l.w.dinge.forEach((_, i) => assert.ok(l.w.ort(i)[0] >= V.ZIEL && l.w.ort(i)[0] < 945, "bleibt im Ziel sichtbar")); }
});
test("Labor: Zahnräder drehen sich abwechselnd, obwohl nur das erste angetrieben wird", () => {
    for (const [s, r] of [["zwei", "links"], ["drei", "rechts"], ["vier", "links"]]) { const l = versuch("raeder", s); assert.equal(l.ergebnis, r); l.w.teile.forEach((o, i) => assert.ok(i % 2 ? o.winkel < -3 : o.winkel > 3)); }
});
test("Labor: Jeder Aufbau hat eine Frage, einen Erklärsatz und eine Antwort, die zum Ergebnis passt", () => {
    for (const v of V.ALLE) for (const s of v.stufen) { assert.ok(v.frage(s).endsWith("?") && s.satz && v.merke); assert.ok(v.antworten.some((a) => a.id === versuch(v.id, s.id).ergebnis)); }
});

const KAN = (x, y, dreh, kraft) => ({ typ: "kanone", x, y, dreh, kraft });
test("Konfetti-Kanone: Alles, was sich bewegt, löst sie aus, Anlehnen und falsche Stellen nicht", () => {
    const los = (t) => P.rechne(t.concat(KAN(500, 472, 0, 1)), false, 9).teile.find((o) => o.ladung).los !== undefined;
    const ja = { kugel: [T("kugel", 260, 400), T("rampe", 320, 470, 30)], eisen: [T("eisen", 260, 400), T("rampe", 320, 470, 30)], kiste: [T("kiste", 330, 420), T("eis", 360, 470, 15)], domino: [T("domino", 385, 482), T("domino", 330, 482), T("kugel", 190, 370), T("rampe", 245, 440, 30)], pendel: [T("pendel", 425, 350, -15)], vonRechts: [T("kugel", 740, 400), T("rampe", 680, 470, -30)] };
    for (const [n, t] of Object.entries(ja)) assert.ok(los(t), n);
    assert.ok(P.rechne([KAN(500, 250, 0, 1), T("ballon", 545, 480)], false, 9).teile[0].los, "Ballon von unten");
    assert.equal(los([]), false); assert.equal(los([T("kugel", 430, 506)]), false, "liegt nur daneben"); assert.equal(los([T("kugel", 500, 200)]), false, "fällt oben aufs Rohr");
});
test("Konfetti-Kanone: mehr Stärke heißt höher, die Vorschau zeigt genau die Flugbahn", () => {
    const hoch = []; for (const kraft of [1, 2, 3]) for (const dreh of [0, 30, -45]) {
        const k = KAN(500, 472, dreh, kraft), r = dreh < 0 ? 1 : -1, a = [k, T("kugel", 500 + r * 240, 400), T("rampe", 500 + r * 180, 470, r * -30)]      // Auslöser immer hinter der Kanone
            , w = P.rechne(a, false, 4), s = w.spur[3], b = P.flugbahn(k, a); if (!dreh) hoch.push(472 - Math.min(...s.map((q) => q[1])));
        assert.ok(Math.abs(Math.min(...s.map((q) => q[1])) - Math.min(...b.map((q) => q[1]))) <= 3, kraft + " " + dreh);
        for (const q of s.slice(0, 25).filter((q) => q[0] > 0 && q[0] < 1000)) assert.ok(b.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 12) || Math.hypot(q[0] - 500, q[1] - 472) < 50 || q[1] > 480, kraft + " " + dreh + " " + q);
    }
    assert.ok(hoch[0] > 140 && hoch[1] > hoch[0] + 80 && hoch[2] > hoch[1] + 120, String(hoch));
});
test("Konfetti-Kanone: eine nicht ausgelöste Kugel zählt nirgends als Läufer im Bild", () => { const w = P.rechne([KAN(500, 472, 0, 2)]); assert.equal(w.ausgang(), "liegt"); assert.equal(w.spur.filter(Boolean).length, 0); });
test("Konfetti-Kanone: Versperrte Mündung hält die Kugel im Rohr, sie fällt nie durch die Kanone", () => {
    for (const y of [360, 370, 380]) for (const kraft of [1, 2, 3]) {
        const w = P.rechne([KAN(500, 472, 0, kraft), { typ: "brett", x: 500, y, b: 120, h: 14 }, T("kugel", 442, 420)], false, 9), o = w.teile[0], p = o.ladung.koerper.getPosition();
        assert.ok(o.los !== undefined); assert.ok(o.ladung.raus || o.verstopft && p.y * 100 < 450, y + " " + kraft); assert.ok(Math.hypot(p.x * 100 - 500, p.y * 100 - 472) > 60 || o.verstopft);
    }
});
test("Konfetti-Kanone: Vorschau kennt die Decke bei Ballons, der Seilzug-Balken stört sie nicht", () => {
    const k = KAN(300, 300, 30, 3), b = P.flugbahn(k, [k, T("ballon", 900, 480)]); assert.ok(b.at(-1)[1] < 20); assert.ok(P.flugbahn(k, [k]).at(-1)[0] > 950);
    const q = KAN(460, 472, 0, 3); assert.ok(Math.min(...P.flugbahn(q, [q, T("aufzug", 460, 200, 15)]).map((p) => p[1])) < 25);
});
test("Aufträge: Eine nie ausgelöste Kanone zählt nicht als Kugel", () => {
    const ohne = P.rechne([KAN(850, 472, 0, 1), T("domino", 200, 482), T("ventilator", 100, 478)]); assert.equal(A.find((a) => a.id === "hinauf").geschafft(ohne), false);
    const w = { gewonnen: true, teile: ohne.teile }; assert.equal(A.find((a) => a.id === "ohne").geschafft(w), true); assert.equal(!!A.find((a) => a.id === "hinauf").geschafft({ gewonnen: true, teile: ohne.teile.concat({ typ: "glocke", teil: T("glocke", 500, 180) }) }), false);
});
