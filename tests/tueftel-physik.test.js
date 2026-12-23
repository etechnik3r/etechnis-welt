// Start: node --test tests/tueftel-physik.test.js   (keine Installation nötig)
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const wurzel = path.join(__dirname, "..");
const P = require("../js/tueftel-physik.js");
const LEVEL = JSON.parse(fs.readFileSync(path.join(wurzel, "data/tueftel-level.json"), "utf8")).level;
const BILDER = require("../js/tueftel-mission.js").BILDER;
const gewinnt = (t) => P.rechne(t, true).gewonnen;
const spurVon = (t) => { const w = P.rechne(t); return JSON.stringify([w.schritte, w.ausgang(), w.spur, w.ereignisse.map((e) => [e.art, e.zeit]), w.teile.map((o) => o.koerper.getPosition())]); };

test("18 Level mit eindeutigen Kennungen und vollständigen Texten", () => {
    assert.equal(LEVEL.length, 18);
    assert.equal(new Set(LEVEL.map((l) => l.id)).size, 18);
    for (const l of LEVEL) {
        for (const t of [l.name, l.aufgabe, l.warum, l.tipps.denk, l.tipps.ort]) assert.ok(t && t.length > 3, l.id);
        assert.equal(l.fest.filter((t) => t.typ === "glocke").length, 1);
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
            const neu = l.loesung.map((o, k) => (k === i ? { ...o, x: o.x + d } : o));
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
    alle: [T("kugel", 150, 60), T("rampe", 200, 160, 30), T("kugel", 400, 60), T("feder", 400, 487), T("kugel", 600, 300), T("wippe", 660, 474, 15), T("ventilator", 70, 478), T("domino", 140, 482), T("domino", 190, 482), T("glocke", 265, 420)]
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
