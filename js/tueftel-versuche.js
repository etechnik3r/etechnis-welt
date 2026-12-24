/* ============================================================
   tueftel-versuche.js — Die Versuche im Forscherlabor: Aufbau, Ablauf, Ergebnis
   Reine Physik ohne Oberfläche, läuft auch in Node (tests/tueftel-physik.test.js)
   ============================================================ */
(function (root, fabrik) {
    if (typeof module === "object" && module.exports) module.exports = fabrik(require("./tueftel-physik.js"));
    else root.TueftelVersuche = fabrik(root.TueftelPhysik);
})(typeof self !== "undefined" ? self : this, function (P) {
"use strict";
var DICK = 14, R = P.MASS.kugel.r + 0.5, ZIEL = 880, FELD = 70, KISTE = 580, KANTE = KISTE + P.MASS.kiste.b / 2;
// Brett, dessen Oberkante von a nach b läuft
function brett(a, b) {
    var w = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return { typ: "brett", x: (a[0] + b[0]) / 2 - Math.sin(w) * DICK / 2, y: (a[1] + b[1]) / 2 + Math.cos(w) * DICK / 2, b: Math.hypot(b[0] - a[0], b[1] - a[1]), h: DICK, dreh: w * 180 / Math.PI };
}
function bretter(linie) { return linie.slice(1).map(function (q, i) { return brett(linie[i], q); }); }
// Kugel, die am Anfang der Bahn aufliegt
function oben(typ, linie) { var a = linie[0], w = Math.atan2(linie[1][1] - a[1], linie[1][0] - a[0]); return { typ: typ, x: a[0] + Math.cos(w) * 26 + Math.sin(w) * R, y: a[1] + Math.sin(w) * 26 - Math.cos(w) * R }; }
function bahn(y, fall, tief) { var n = tief ? 30 : 1, l = []; for (var i = 0; i <= n; i++) l.push([60 + 880 * i / n, y + fall * i / n + (tief || 0) * Math.sin(Math.PI * i / n)]); return l; }
function lauf(linien, dinge) {
    var w = P.starte([].concat.apply([], linien.map(bretter)).concat(dinge));
    w.dinge = w.teile.slice(-dinge.length); w.ort = function (i) { var p = w.dinge[i].koerper.getPosition(); return [p.x * P.M, p.y * P.M]; }; return w;
}

var RAMPE = {
    id: "rampe", titel: "Hoch hinaus", ab: 3, sicht: [20, 110, 900, 450],
    merke: "Startet die Kugel höher, ist sie unten schneller. Dann schiebt sie die Kiste weiter.",
    stufen: [
        { id: "flach", text: "Niedrig", grad: 8, satz: "Die Kugel startet niedrig. Darum hat sie unten nur wenig Schwung." },
        { id: "mittel", text: "Mittel", grad: 18, satz: "Die Kugel startet höher und ist unten schneller. Sie schiebt die Kiste weiter." },
        { id: "steil", text: "Hoch", grad: 35, satz: "Die Kugel startet hoch oben. Unten ist sie richtig schnell und schiebt die Kiste am weitesten." }
    ],
    frage: function () { return "Die Eisenkugel rollt gegen die Kiste. Bis in welches Feld rutscht die Kiste?"; },
    antworten: [{ id: "1", text: "Feld 1" }, { id: "2", text: "Feld 2" }, { id: "3", text: "Feld 3" }],
    aufbau: function (s) { var w = s.grad * Math.PI / 180, l = [[520 - 480 * Math.cos(w), 523 - 480 * Math.sin(w)], [520, 523]]; return { linien: [l], dinge: [oben("eisen", l), { typ: "kiste", x: KISTE, y: P.BODEN - P.MASS.kiste.b / 2 }] }; },
    starte: function (s) {
        var a = this.aufbau(s), w = lauf(a.linien, a.dinge);
        return { schritt: function () { w.schritt(); if (w.fertig && !this.fertig) { this.fertig = true; this.weit = w.ort(1)[0] - KISTE; this.ergebnis = String(Math.max(1, Math.min(3, Math.ceil(this.weit / FELD)))); } }, w: w, fertig: false };
    }
};
var RENNEN = {
    id: "rennen", titel: "Kugelrennen", ab: 6, sicht: [0, 45, 1000, 500],
    merke: "Auf gleichen Bahnen sind leichte und schwere Kugeln gleich schnell. Wer früh schnell wird, kann gewinnen, sogar auf dem längeren Weg.",
    stufen: [
        { id: "schwer", oben: "Oben: leicht", unten: "Unten: schwer", text: "Leicht gegen schwer", a: ["kugel", 100, 90, 0], b: ["eisen", 330, 90, 0], frage: "Oben rollt eine leichte Kugel, unten eine schwere. Welche ist zuerst im Ziel?", satz: "Beide sind gleichzeitig da! An der schweren Kugel zieht die Erde stärker. Dafür kommt sie auch schwerer in Schwung." },
        { id: "steil", oben: "Oben: flach", unten: "Unten: steil", text: "Flach gegen steil", a: ["kugel", 130, 60, 0], b: ["kugel", 290, 190, 0], frage: "Oben ist die Bahn flach, unten ist sie steil. Welche Kugel ist zuerst im Ziel?", satz: "Die steile Bahn gewinnt! Unten geht es steiler und tiefer bergab. Darum wird die Kugel dort viel schneller." },
        { id: "kuhle", oben: "Oben: gerade", unten: "Unten: Kuhle", text: "Gerade gegen Kuhle", a: ["kugel", 100, 80, 0], b: ["kugel", 300, 80, 90], frage: "Oben ist die Bahn gerade, unten hat sie eine Kuhle. Welche Kugel ist zuerst im Ziel?", satz: "Die Kuhle gewinnt, obwohl ihr Weg länger ist! Die Kugel saust gleich steil bergab und ist viel früher schnell." }
    ],
    frage: function (s) { return s.frage; },
    antworten: [{ id: "a", text: "Oben" }, { id: "b", text: "Unten" }, { id: "gleich", text: "Gleich schnell" }],
    aufbau: function (s) { var a = bahn(s.a[1], s.a[2], s.a[3]), b = bahn(s.b[1], s.b[2], s.b[3]); return { linien: [a, b], dinge: [oben(s.a[0], a), oben(s.b[0], b)] }; },
    starte: function (s) {
        var a = this.aufbau(s), w = lauf(a.linien, a.dinge), z = [0, 0];
        return { schritt: function () {
            if (this.fertig) return; w.schritt(); [0, 1].forEach(function (i) { var x = w.ort(i)[0], k = w.dinge[i].koerper; if (!z[i] && x >= ZIEL) z[i] = w.zeit; if (x >= ZIEL + 34 && k.isActive()) { k.setLinearVelocity({ x: 0, y: 0 }); k.setAngularVelocity(0); k.setActive(false); } });      // im Ziel stehen bleiben, damit man die Siegerin sieht
            if (z[0] && z[1] || w.fertig) { this.fertig = true; this.ergebnis = Math.abs(z[0] - z[1]) < 0.05 ? "gleich" : z[0] < z[1] ? "a" : "b"; }
        }, w: w, zeiten: z, fertig: false };
    }
};
var RAEDER = {
    id: "raeder", titel: "Zahnrad-Kette", ab: 9, sicht: [215, 130, 570, 285],
    merke: "Greifen zwei Zahnräder ineinander, dreht sich jedes andersherum als das andere.",
    stufen: [
        { id: "zwei", text: "2 Räder", n: 2, letztes: "zweite", satz: "Wo sich die Räder treffen, schieben sich die Zähne in dieselbe Richtung. Darum dreht sich das zweite Rad andersherum." },
        { id: "drei", text: "3 Räder", n: 3, letztes: "dritte", satz: "Andersherum und noch einmal andersherum: Das dritte Rad dreht sich wieder wie das erste." },
        { id: "vier", text: "4 Räder", n: 4, letztes: "vierte", satz: "Jedes Rad dreht sich andersherum als sein Nachbar. Das vierte dreht sich wie das zweite." }
    ],
    frage: function (s) { return "Fips dreht das erste Rad rechts herum. Wie dreht sich das " + s.letztes + " Rad?"; },
    antworten: [{ id: "rechts", text: "Rechts herum", bild: "rechts" }, { id: "links", text: "Links herum", bild: "links" }],
    aufbau: function (s) { var d = 2 * P.MASS.zahnrad.r, l = []; for (var i = 0; i < s.n; i++) l.push({ typ: "zahnrad", x: 500 + (i - (s.n - 1) / 2) * d, y: 280 }); return { linien: [], dinge: l }; },
    starte: function (s) {      // Fips kurbelt gleichmäßig: Nur das erste Rad wird angetrieben, die anderen dreht die Kopplung der Zähne mit (sie teilt den Antrieb auf alle auf, darum mal n)
        var w = P.starte(this.aufbau(s).dinge), zeit = 0;
        return { schritt: function () {
            if (this.fertig) return; zeit += P.DT; w.teile.forEach(function (o, i) { o.rad.setAngularVelocity(i ? 0 : s.n * Math.min(1, zeit * 2) * 1.8); }); w.schritt();
            if (zeit >= 3.5) { this.fertig = true; this.ergebnis = w.teile[s.n - 1].winkel > 0 ? "rechts" : "links"; }
        }, w: w, fertig: false };
    }
};
return { ALLE: [RAMPE, RENNEN, RAEDER], ZIEL: ZIEL, FELD: FELD, KANTE: KANTE, DICK: DICK };
});
