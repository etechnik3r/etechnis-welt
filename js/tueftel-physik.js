/* ============================================================
   tueftel-physik.js — Physik der Tüftelmaschine
   Kennt weder Bildschirm noch Bedienung und läuft auch unter Node:
       const P = require("./js/tueftel-physik.js");
   Maße im Datenformat: Pixel der Spielfläche (1000 × 560, y nach
   unten), Winkel in Grad im Uhrzeigersinn. Intern: Meter (100 px = 1 m).

   Neues Teil: Eintrag in TYPEN (Form, Regeln, bau) und eine Zeichnung
   in js/tueftel-bild.js ergänzen. Mehr ist nicht nötig.
   ============================================================ */
(function (root, factory) {
    if (typeof module === "object" && module.exports) module.exports = factory(require("./planck.min.js"));
    else root.TueftelPhysik = factory(root.planck);
})(typeof self !== "undefined" ? self : this, function (pl) {
"use strict";

var B = 1000, H = 560, BODEN = 524;      // Spielfläche und Oberkante Boden
var M = 100;                             // Pixel je Meter
var DT = 1 / 240;                        // fester Zeitschritt
var MAX_ZEIT = 18;                       // Sekunden, danach ist Schluss
var RAD = Math.PI / 180;

var MASS = {
    kugel: { r: 18 },
    rampe: { b: 190, h: 14 },
    domino: { b: 16, h: 84 },
    feder: { b: 92, dose: 32, hub: 34, platte: 8 },        // Gesamthöhe 74
    wippe: { b: 240, h: 12, dreh: 50, kipp: 15, rand: 9 }, // dreh = Höhe des Lagers
    ventilator: { b: 60, h: 92, weite: 330, wind: 7.5 },
    glocke: { b: 52, h: 56, arm: 26 },
    ballon: { r: 26 },
    kiste: { b: 46 },
    pendel: { arm: 150, r: 22, winkel: 60 },                // winkel = Auslenkung vor dem Start
    trampolin: { b: 124, h: 30, tuch: 8 },
    aufzug: { weit: 105, b: 92, h: 10, rand: 11, oben: 70, hub: 130 },     // weit = Rolle bis Mitte, oben = Seil bis zur oberen Schale
    band: { b: 190, h: 28, tempo: 2.4 },                    // tempo in m/s
    rohr: { mitte: 75, weit: 56, wand: 6, c: 50 },          // Viertelkreis: Radius der Mittellinie, lichte Weite, Kreismittelpunkt bei (c, −c)
    zahnrad: { r: 45, zahn: 7, zaehne: 14 },                // r = Teilkreis: Zwei Räder greifen bei Abstand 2·r
    muehlrad: { r: 45, reich: 82, dick: 9 },
    kanone: { b: 48, vorn: 62, hinten: 22, fuss: 52, breit: 84, knopf: 16, ladung: 30, tempo: [5.2, 7.2, 9.2] },     // Mitte = Drehpunkt des Rohrs; tempo in m/s je Stärke
    tank: { b: 104, h: 88, knopf: 16, auslauf: 14, dauer: 6.5 },      // dauer = so viele Sekunden läuft Wasser
    schlauch: { b: 64, h: 30, weit: 150, tief: 120, ende: 26 },      // Trichter oben (Mitte), Ende um weit/tief versetzt
    becken: { b: 144, h: 120, wand: 9, steigt: 38 },                 // steigt = px je Sekunde
    eimer: { b: 56, h: 42, wand: 5, voll: 2.2, last: 1 },            // voll nach … Sekunden, last = Masse des Wassers darin
    laser: { b: 40, vorn: 44, hinten: 18, fuss: 52, breit: 84, knopf: 16 },
    spiegel: { b: 100, h: 10 },
    tuer: { b: 20, h: 120, auge: 16 },
    schwebe: { r: 26, oben: 36, unten: 24 },
    batterie: { b: 88, h: 56, knopf: 16, dauer: 8 },                 // so viele Sekunden reicht sie
    kabel: { r: 26 }, motor: { r: 45 }, dynamo: { r: 45, ab: 1 },    // ab = so schnell (rad/s) muss er sich drehen
    solar: { b: 92, h: 54 },
    lift: { b: 96, h: 12, hub: 200, neig: 8, wand: 10, tempo: 1.3 }  // tempo in m/s
};

/* ── Kleine Geometrie: konvexe Vielecke (px) ─────────────── */
function kasten(cx, cy, b, h) {
    return [[cx - b / 2, cy - h / 2], [cx + b / 2, cy - h / 2], [cx + b / 2, cy + h / 2], [cx - b / 2, cy + h / 2]];
}
function kreis(r) {
    var p = [];
    for (var i = 0; i < 16; i++) p.push([r * Math.cos(i * Math.PI / 8), r * Math.sin(i * Math.PI / 8)]);
    return p;
}
function drehe(p, grad) {
    var c = Math.cos(grad * RAD), s = Math.sin(grad * RAD);
    return p.map(function (q) { return [q[0] * c - q[1] * s, q[0] * s + q[1] * c]; });
}
function lege(poly, x, y, grad) {
    return drehe(poly, grad || 0).map(function (q) { return [q[0] + x, q[1] + y]; });
}
// Eindringtiefe zweier konvexer Vielecke, 0 = getrennt
function tiefe(a, b) {
    var min = Infinity;
    for (var k = 0; k < 2; k++) {
        var p = k ? b : a;
        for (var i = 0; i < p.length; i++) {
            var q = p[(i + 1) % p.length], nx = q[1] - p[i][1], ny = p[i][0] - q[0], l = Math.hypot(nx, ny);
            nx /= l; ny /= l;
            var a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
            a.forEach(function (v) { var d = v[0] * nx + v[1] * ny; a0 = Math.min(a0, d); a1 = Math.max(a1, d); });
            b.forEach(function (v) { var d = v[0] * nx + v[1] * ny; b0 = Math.min(b0, d); b1 = Math.max(b1, d); });
            var t = Math.min(a1 - b0, b1 - a0);
            if (t <= 0) return 0;
            min = Math.min(min, t);
        }
    }
    return min;
}

// Stück eines Kreisrings zwischen den Radien a und b, von Winkel w0 bis w1 (Grad), in n Vielecken
function ring(cx, cy, a, b, w0, w1, n) {
    var p = []; function q(r, w) { return [cx + r * Math.cos(w * RAD), cy + r * Math.sin(w * RAD)]; }
    for (var i = 0; i < n; i++) { var u = w0 + (w1 - w0) * i / n, v = w0 + (w1 - w0) * (i + 1) / n; p.push([q(b, u), q(b, v), q(a, v), q(a, u)]); }
    return p;
}
/* ── Hilfen für planck ───────────────────────────────────── */
function V(x, y) { return new pl.Vec2(x / M, y / M); }
function poly(punkte) { return new pl.Polygon(punkte.map(function (q) { return V(q[0], q[1]); })); }

// Drehbares Rad auf fester Achse, für Zahnrad und Mühlrad
function rad(w, t, formen) {
    var achse = w.welt.createBody({ position: V(t.x, t.y) }), k = w.welt.createBody({ type: "dynamic", position: V(t.x, t.y), angularDamping: 0.5, gravityScale: 0, bullet: true });
    formen(k); w.welt.createJoint(new pl.RevoluteJoint({}, achse, k, V(t.x, t.y)));
    return { koerper: achse, rad: k, vorSchritt: function () { if (!this.gedreht && Math.abs(k.getAngle()) > 0.35) { this.gedreht = this.benutzt = true; w.melde("wippe", t); } } };
}
function scheibe(k) { k.createFixture({ shape: new pl.Circle(MASS.zahnrad.r / M), density: 0.12, friction: 0.8, restitution: 0.05 }); }
var SPIEL = 10;      // so ungenau (px) dürfen zwei Zahnräder stehen und greifen trotzdem
function greift(a, b) { return Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - 2 * MASS.zahnrad.r) <= SPIEL; }
// Zwei rote Druckknöpfe links und rechts an einem Kasten der Breite breit
function knoepfe(w, t, breit, dick, mitte) {
    var k = w.welt.createBody({ position: V(t.x, t.y) });
    [-1, 1].forEach(function (s) { k.createFixture({ shape: poly(kasten(s * (breit + dick) / 2, mitte, dick, 36)), friction: 0.6 }); });
    return k;
}
// Kugel, die ein anderes Teil bis zu seinem Auftritt festhält
function vorrat(w, x, y) {
    var o = TYPEN.kugel.bau(w, { x: x, y: y }); o.typ = "kugel"; o.teil = { typ: "kugel", x: x, y: y, geladen: true }; o.beweglich = false; o.koerper.setActive(false); return o;
}
function wanne(m) { return [kasten(-m.b / 2 + m.wand / 2, 0, m.wand, m.h), kasten(m.b / 2 - m.wand / 2, 0, m.wand, m.h), kasten(0, m.h / 2 - m.wand / 2, m.b, m.wand)]; }
/* ── Die Teile ───────────────────────────────────────────────
   form(t)   Vielecke um (0,0), ungedreht: Platzprüfung und Antippen
   dreh      "frei" (15°-Schritte oder schritt), "seite" (nur spiegeln), "" (gar nicht)
   steht     true: braucht eine waagerechte Fläche; fuss = Abstand Mitte → Fuß
   fest      true: bewegt sich nicht, darf andere feste Teile leicht berühren
   spiegel   true: um 180° gedreht sieht es gleich aus
   grenze    so weit (Grad) lässt es sich nach links und rechts drehen
   sockel    true: Nur ein Stück dreht sich, form(t) rechnet die Drehung selbst ein
   bau(w,t)  legt die Körper an und liefert { typ, koerper… } für das Bild  */
var TYPEN = {
    brett: {
        name: "Brett", fest: true, dreh: "",
        form: function (t) { return [kasten(0, 0, t.b, t.h)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ position: V(t.x, t.y), angle: (t.dreh || 0) * RAD });
            k.createFixture({ shape: poly(kasten(0, 0, t.b, t.h)), friction: 0.6 });
            return { koerper: k };
        }
    },
    rampe: {
        name: "Rampe", fest: true, dreh: "frei", spiegel: true,
        form: function () { return [kasten(0, 0, MASS.rampe.b, MASS.rampe.h)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ position: V(t.x, t.y), angle: (t.dreh || 0) * RAD });
            k.createFixture({ shape: poly(kasten(0, 0, MASS.rampe.b, MASS.rampe.h)), friction: 0.6 });
            return { koerper: k };
        }
    },
    eis: {      // wie eine Rampe, nur spiegelglatt
        name: "Eisbahn", fest: true, dreh: "frei", spiegel: true,
        form: function () { return [kasten(0, 0, MASS.rampe.b, MASS.rampe.h)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ position: V(t.x, t.y), angle: (t.dreh || 0) * RAD });
            k.createFixture({ shape: poly(kasten(0, 0, MASS.rampe.b, MASS.rampe.h)), friction: 0.002 });
            return { koerper: k };
        }
    },
    eisen: {    // so groß wie die Kugel, aber zwölfmal so schwer
        name: "Eisenkugel", dreh: "",
        form: function () { return [kreis(MASS.kugel.r)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ type: "dynamic", bullet: true, position: V(t.x, t.y), angularDamping: 0.5, linearDamping: 0.02 });
            k.createFixture({ shape: new pl.Circle(MASS.kugel.r / M), density: 12, friction: 0.6, restitution: 0.1 });
            return { koerper: k, beweglich: true, flaeche: 0.36 };
        }
    },
    ballon: {   // leichter als Luft: Der Auftrieb ist größer als das Gewicht, der Luftwiderstand bremst
        name: "Luftballon", dreh: "",
        form: function () { return [kreis(MASS.ballon.r)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ type: "dynamic", bullet: true, position: V(t.x, t.y), gravityScale: -0.8, angularDamping: 0.3, linearDamping: 2.4 });
            k.createFixture({ shape: new pl.Circle(MASS.ballon.r / M), density: 0.3, friction: 0.1, restitution: 0.3 });
            return { koerper: k, beweglich: true, flaeche: 0.52 };
        }
    },
    kiste: {    // rutscht, rollt nicht: auf Holz erst ab etwa 35° Neigung, auf Eis fast von selbst
        name: "Kiste", dreh: "",
        form: function () { return [kasten(0, 0, MASS.kiste.b, MASS.kiste.b)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ type: "dynamic", bullet: true, position: V(t.x, t.y), angularDamping: 0.2 });
            k.createFixture({ shape: poly(kasten(0, 0, MASS.kiste.b, MASS.kiste.b)), density: 1.5, friction: 0.8, restitution: 0.05 });
            return { koerper: k, beweglich: true, flaeche: 0.46 };
        }
    },
    pendel: {
        // Mitte = Aufhängung. dreh > 0: Gewicht hängt vor dem Start rechts oben
        name: "Pendel", dreh: "seite",
        form: function (t) {
            var m = MASS.pendel, g = (t.dreh < 0 ? 1 : -1) * m.winkel;
            return [kasten(0, 0, 22, 22), drehe(kasten(0, m.arm / 2, 6, m.arm), g), drehe(lege(kreis(m.r), 0, m.arm), g)];
        },
        bau: function (w, t) {
            var m = MASS.pendel, g = (t.dreh < 0 ? 1 : -1) * m.winkel * RAD;
            var halter = w.welt.createBody({ position: V(t.x, t.y) });
            var k = w.welt.createBody({ type: "dynamic", position: V(t.x, t.y), angle: g, angularDamping: 0.12, bullet: true });
            k.createFixture({ shape: new pl.Circle(V(0, m.arm), m.r / M), density: 5, friction: 0.3, restitution: 0.2 });
            w.welt.createJoint(new pl.RevoluteJoint({}, halter, k, V(t.x, t.y)));
            return { koerper: halter, gewicht: k };
        }
    },
    kugel: {
        name: "Kugel", dreh: "",
        form: function () { return [kreis(MASS.kugel.r)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ type: "dynamic", bullet: true, position: V(t.x, t.y), angularDamping: 0.5, linearDamping: 0.02 });
            k.createFixture({ shape: new pl.Circle(MASS.kugel.r / M), density: 1, friction: 0.6, restitution: 0.25 });
            return { koerper: k, beweglich: true, flaeche: 0.36 };
        }
    },
    domino: {
        name: "Dominostein", dreh: "", steht: true, fuss: MASS.domino.h / 2,
        form: function () { return [kasten(0, 0, MASS.domino.b, MASS.domino.h)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ type: "dynamic", bullet: true, position: V(t.x, t.y), angularDamping: 0.1 });
            k.createFixture({ shape: poly(kasten(0, 0, MASS.domino.b, MASS.domino.h)), density: 0.8, friction: 0.35, restitution: 0.05 });
            return { koerper: k, beweglich: true, flaeche: 0.84 };
        }
    },
    feder: {
        // Mitte = Mitte der Gesamthöhe, Druckrichtung nach oben (−y)
        name: "Feder", fest: true, dreh: "frei",
        form: function () { var f = MASS.feder; return [kasten(0, 0, f.b, f.dose + f.hub + f.platte)]; },
        bau: function (w, t) {
            var f = MASS.feder, hoch = f.dose + f.hub + f.platte, g = (t.dreh || 0) * RAD;
            var sockel = w.welt.createBody({ position: V(t.x, t.y), angle: g });
            sockel.createFixture({ shape: poly(kasten(0, hoch / 2 - f.dose / 2, f.b, f.dose)), friction: 0.6 });
            var mitte = sockel.getWorldPoint(V(0, -hoch / 2 + f.platte / 2));
            var platte = w.welt.createBody({ type: "dynamic", position: mitte, angle: g, gravityScale: 0, bullet: true, fixedRotation: true });
            platte.createFixture({ shape: poly(kasten(0, 0, f.b, f.platte)), density: 0.12, friction: 0.6, restitution: 0 });
            var achse = sockel.getWorldVector(new pl.Vec2(0, -1));
            w.welt.createJoint(new pl.PrismaticJoint({ enableLimit: true, lowerTranslation: -f.hub / M, upperTranslation: 0 }, sockel, platte, mitte, achse));
            return {
                koerper: sockel, platte: platte, achse: achse.clone(), ruhe: mitte.clone(), hub: 0,
                // Federkraft F = −k·x, dazu ein wenig Dämpfung
                vorSchritt: function (dt) {
                    var p = platte.getPosition(), v = platte.getLinearVelocity();
                    var x = (p.x - this.ruhe.x) * achse.x + (p.y - this.ruhe.y) * achse.y;
                    var vx = v.x * achse.x + v.y * achse.y;
                    var kraft = -110 * x - 0.12 * vx;
                    platte.applyForceToCenter(new pl.Vec2(achse.x * kraft, achse.y * kraft), true);
                    this.hub = Math.max(0, -x * M);
                    if (this.hub > 6 && !this.gedrueckt) { this.gedrueckt = true; w.melde("feder", t); }
                    if (this.hub < 2) this.gedrueckt = false;
                }
            };
        }
    },
    wippe: {
        // Mitte = Drehlager. dreh > 0: rechte Seite unten
        name: "Wippe", dreh: "seite", steht: true, fuss: MASS.wippe.dreh,
        form: function (t) {
            var m = MASS.wippe, k = t.dreh < 0 ? -m.kipp : m.kipp;
            return [drehe(kasten(0, 0, m.b, m.h), k), [[0, 0], [30, m.dreh], [-30, m.dreh]]];
        },
        bau: function (w, t) {
            var m = MASS.wippe, k = t.dreh < 0 ? -m.kipp : m.kipp;
            var bock = w.welt.createBody({ position: V(t.x, t.y) });
            // Der Bock trägt das Lager, die Kugel stößt nur unterhalb des Bretts an.
            bock.createFixture({ shape: poly([[0, 14], [30, m.dreh], [-30, m.dreh]]), friction: 0.6, filterCategoryBits: 2, filterMaskBits: 1 });
            var brett = w.welt.createBody({ type: "dynamic", position: V(t.x, t.y), angle: k * RAD, angularDamping: 0.4, bullet: true });
            var def = { density: 0.3, friction: 0.6, restitution: 0.05 };
            brett.createFixture(Object.assign({ shape: poly(kasten(0, 0, m.b, m.h)) }, def));
            [-1, 1].forEach(function (s) {
                brett.createFixture(Object.assign({ shape: poly(kasten(s * (m.b / 2 - 4), -m.h / 2 - m.rand / 2, 8, m.rand)) }, def));
            });
            w.welt.createJoint(new pl.RevoluteJoint({
                enableLimit: true, lowerAngle: (-m.kipp - k) * RAD, upperAngle: (m.kipp - k) * RAD,
                enableMotor: true, motorSpeed: 0, maxMotorTorque: 0.02        // Reibung im Lager
            }, bock, brett, V(t.x, t.y)));
            return {
                koerper: bock, brett: brett, start: k,
                vorSchritt: function () {
                    if (!this.gekippt && Math.abs(brett.getAngle() / RAD - k) > 10) { this.gekippt = true; w.melde("wippe", t); }
                }
            };
        }
    },
    ventilator: {
        // bläst nach rechts (+x), gedreht entsprechend
        name: "Ventilator", fest: true, dreh: "frei",
        form: function () { return [kasten(0, 0, MASS.ventilator.b, MASS.ventilator.h)]; },
        bau: function (w, t) {
            var m = MASS.ventilator, k = w.welt.createBody({ position: V(t.x, t.y), angle: (t.dreh || 0) * RAD });
            k.createFixture({ shape: poly(kasten(0, 0, m.b, m.h)), friction: 0.6 });
            var vor = k.getWorldVector(new pl.Vec2(1, 0)).clone();
            return {
                koerper: k,
                // Luftwiderstand im Luftstrom: F ~ A · |v_rel| · v_rel
                vorSchritt: function () {
                    var ich = this;
                    w.teile.forEach(function (o) {
                        if (!o.beweglich) return;
                        var p = o.koerper.getWorldCenter(), l = k.getLocalPoint(p), dx = l.x * M - m.b / 2;
                        if (dx < 0 || dx > m.weite || Math.abs(l.y * M) > m.h / 2 + dx * 0.08) return;
                        if (w.verdeckt(k.getWorldPoint(new pl.Vec2(m.b / 2 / M, l.y * 0.8)), p, k)) return;
                        var wind = m.wind * (1 - 0.65 * dx / m.weite), v = o.koerper.getLinearVelocity();
                        var rx = vor.x * wind - v.x, ry = vor.y * wind - v.y;
                        var laengs = rx * vor.x + ry * vor.y;           // nur in Windrichtung wirksam
                        var f = 0.045 * o.flaeche / 0.36 * Math.abs(laengs) * laengs;
                        if (f <= 0) return;
                        o.koerper.applyForceToCenter(new pl.Vec2(vor.x * f, vor.y * f), true);
                        ich.benutzt = true;
                        if (!o.imWind) { o.imWind = true; w.melde("wind", t); }
                    });
                }
            };
        }
    },
    trampolin: {
        // Mitte = Mitte der Höhe, das Tuch liegt oben. Wirft Teile zurück wie ein Spiegel das Licht
        name: "Trampolin", fest: true, dreh: "frei",
        form: function () { return [kasten(0, 0, MASS.trampolin.b, MASS.trampolin.h)]; },
        bau: function (w, t) {
            var m = MASS.trampolin, k = w.welt.createBody({ position: V(t.x, t.y), angle: (t.dreh || 0) * RAD });
            k.createFixture({ shape: poly(kasten(0, m.tuch / 2, m.b, m.h - m.tuch)), friction: 0.6 });
            k.createFixture({ shape: poly(kasten(0, (m.tuch - m.h) / 2, m.b - 8, m.tuch)), friction: 0.4, restitution: 0.8 });
            return { koerper: k };
        }
    },
    aufzug: {
        // Zwei Schalen an einem Seil über zwei Rollen. Mitte = Balken mit den Rollen, er hängt hinten an der Wand (Kugeln fallen davor vorbei). dreh > 0: rechte Schale unten
        name: "Seilzug", dreh: "seite",
        form: function (t) {
            var m = MASS.aufzug, u = m.oben + m.hub, links = t.dreh < 0;
            return [kasten(0, 0, 2 * m.weit + 40, 26), kasten(-m.weit, links ? u : m.oben, m.b, m.h), kasten(m.weit, links ? m.oben : u, m.b, m.h)];
        },
        bau: function (w, t) {
            var m = MASS.aufzug, u = m.oben + m.hub, links = t.dreh < 0, balken = w.welt.createBody({ position: V(t.x, t.y) });
            var schalen = [-1, 1].map(function (s) {
                var unten = s < 0 === links, y = t.y + (unten ? u : m.oben), k = w.welt.createBody({ type: "dynamic", position: V(t.x + s * m.weit, y), fixedRotation: true, bullet: true, linearDamping: 0.3 });
                k.createFixture({ shape: poly(kasten(0, 0, m.b, m.h)), density: 0.5, friction: 0.7, restitution: 0 });
                [-1, 1].forEach(function (r) { k.createFixture({ shape: poly(kasten(r * (m.b / 2 - 4), -m.h / 2 - m.rand / 2, 8, m.rand)), density: 0.5, friction: 0.6, restitution: 0 }); });
                w.welt.createJoint(new pl.PrismaticJoint({ enableLimit: true, lowerTranslation: unten ? -m.hub / M : 0, upperTranslation: unten ? 0 : m.hub / M, enableMotor: true, motorSpeed: 0, maxMotorForce: 0.06 }, balken, k, V(t.x + s * m.weit, y), new pl.Vec2(0, 1)));      // etwas Reibung in den Rollen
                return k;
            });
            w.welt.createJoint(new pl.PulleyJoint({}, schalen[0], schalen[1], V(t.x - m.weit, t.y), V(t.x + m.weit, t.y), schalen[0].getPosition(), schalen[1].getPosition(), 1));
            var y0 = schalen[0].getPosition().y;
            return {
                koerper: balken, schaleL: schalen[0], schaleR: schalen[1],
                vorSchritt: function () { if (!this.gefahren && Math.abs(schalen[0].getPosition().y - y0) > 0.3) { this.gefahren = true; w.melde("wippe", t); } }
            };
        }
    },
    band: {
        // Waagerechtes Band auf Rollen. dreh > 0: läuft nach rechts
        name: "Laufband", fest: true, dreh: "seite",
        form: function () { return [kasten(0, 0, MASS.band.b, MASS.band.h)]; },
        bau: function (w, t) {
            var m = MASS.band, r = m.h / 2, k = w.welt.createBody({ position: V(t.x, t.y) }), o = { koerper: k, laeuft: (t.dreh < 0 ? -1 : 1) * m.tempo };
            k.createFixture({ shape: poly(kasten(0, 0, m.b - 2 * r, m.h)), friction: 0.9 });
            [-1, 1].forEach(function (s) { k.createFixture({ shape: new pl.Circle(V(s * (m.b / 2 - r), 0), r / M), friction: 0.9 }); });
            return o;
        }
    },
    rohr: {
        // Viertelbogen. Ungedreht: oben offen und rechts offen, die Kugel fällt hinein und kommt seitlich heraus
        name: "Rohr", fest: true, dreh: "frei", schritt: 45,
        form: function () { var m = MASS.rohr, a = m.mitte - m.weit / 2 - m.wand, b = m.mitte + m.weit / 2 + m.wand; return ring(m.c, -m.c, a, b, 90, 180, 4); },
        bau: function (w, t) {
            var m = MASS.rohr, i = m.mitte - m.weit / 2, a = m.mitte + m.weit / 2, k = w.welt.createBody({ position: V(t.x, t.y), angle: (t.dreh || 0) * RAD });
            ring(m.c, -m.c, i - m.wand, i, 90, 180, 8).concat(ring(m.c, -m.c, a, a + m.wand, 90, 180, 8)).forEach(function (p) { k.createFixture({ shape: poly(p), friction: 0.05, restitution: 0 }); });
            return { koerper: k };
        }
    },
    zahnrad: {
        // Dreht sich frei um die Mitte. Greift in jedes Rad daneben, das dreht sich dann andersherum
        name: "Zahnrad", fest: true, dreh: "", zahn: true,
        form: function () { return [kreis(MASS.zahnrad.r)]; },
        bau: function (w, t) { return rad(w, t, scheibe); }
    },
    muehlrad: {
        // Zahnrad mit vier Schaufeln: Was darauf fällt, dreht es, und die Schaufeln schubsen
        name: "Mühlrad", fest: true, dreh: "", zahn: true,
        form: function () { var m = MASS.muehlrad; return [kreis(m.r), kasten(0, 0, 2 * m.reich, m.dick), kasten(0, 0, m.dick, 2 * m.reich)]; },
        feld: function () { return [kreis(MASS.muehlrad.reich)]; },      // so viel Platz brauchen die Schaufeln beim Drehen
        bau: function (w, t) {
            var m = MASS.muehlrad;
            return rad(w, t, function (k) {
                var def = { density: 0.12, friction: 0.3, restitution: 0.05 };
                k.createFixture(Object.assign({ shape: new pl.Circle((m.r - 6) / M) }, def));
                k.createFixture(Object.assign({ shape: poly(kasten(0, 0, 2 * m.reich, m.dick)) }, def)); k.createFixture(Object.assign({ shape: poly(kasten(0, 0, m.dick, 2 * m.reich)) }, def));
            });
        }
    },
    kanone: {
        // Konfetti-Kanone: Drückt etwas auf einen der beiden Knöpfe am Sockel, fliegt die geladene Kugel heraus. dreh 0 = senkrecht nach oben
        name: "Konfetti-Kanone", fest: true, dreh: "frei", grenze: 75, sockel: true, stufen: 3,
        form: function (t) { var m = MASS.kanone; return [drehe(kasten(0, (m.hinten - m.vorn) / 2, m.b, m.vorn + m.hinten), t.dreh || 0), kasten(0, m.fuss - 21, m.breit + 2 * m.knopf, 42)]; },
        bau: function (w, t) {
            var m = MASS.kanone, g = (t.dreh || 0) * RAD, k = w.welt.createBody({ position: V(t.x, t.y) }), knopf = knoepfe(w, t, m.breit, m.knopf, m.fuss - 20);
            k.createFixture({ shape: poly(TYPEN.kanone.form(t)[0]), friction: 0.3 }); k.createFixture({ shape: poly(kasten(0, m.fuss - 21, m.breit, 42)), friction: 0.6 });
            var x = t.x + Math.sin(g) * m.ladung, y = t.y - Math.cos(g) * m.ladung, v = tempoVon(t), kugel = vorrat(w, x, y);
            return {
                koerper: k, knopf: knopf, ladung: kugel,
                drueck: function () {
                    if (this.los !== undefined) return;
                    this.los = w.zeit; this.benutzt = kugel.beweglich = true; w.melde("kanone", t);
                    kugel.koerper.setActive(true); kugel.koerper.setLinearVelocity(new pl.Vec2(Math.sin(g) * v, -Math.cos(g) * v));
                },
                // Die eigene Kugel fliegt frei aus dem Rohr. Fällt sie später zurück, prallt sie wie jede andere ab.
                // Ist die Mündung versperrt, rutscht sie zurück und steckt wieder fest
                vorSchritt: function () {
                    if (kugel.raus || !kugel.beweglich) return;
                    var p = kugel.koerper.getPosition(), dx = p.x * M - t.x, dy = p.y * M - t.y, vor = dx * Math.sin(g) - dy * Math.cos(g), quer = dx * Math.cos(g) + dy * Math.sin(g);
                    if (Math.hypot(dx, dy) > m.vorn + MASS.kugel.r) kugel.raus = true;
                    else if (vor < m.ladung - 1 || Math.abs(quer) > 12 && vor < m.vorn) { kugel.beweglich = false; this.verstopft = true; kugel.koerper.setTransform(V(x, y), 0); kugel.koerper.setActive(false); }
                }
            };
        }
    },
    tank: {
        // Wassertank: Ein Stoß gegen einen der roten Knöpfe öffnet den Hahn unten in der Mitte
        name: "Wassertank", fest: true, dreh: "", wasser: true,
        form: function () { var m = MASS.tank; return [kasten(0, 0, m.b, m.h), kasten(0, m.h / 2 - 22, m.b + 2 * m.knopf, 40), kasten(0, m.h / 2 + m.auslauf / 2, 24, m.auslauf)]; },
        bau: function (w, t) {
            var m = MASS.tank, k = w.welt.createBody({ position: V(t.x, t.y) }); k.createFixture({ shape: poly(kasten(0, 0, m.b, m.h)), friction: 0.6 });
            return { koerper: k, knopf: knoepfe(w, t, m.b, m.knopf, m.h / 2 - 22), rest: m.dauer, front: 0, drueck: function () { if (this.los !== undefined) return; this.los = w.zeit; this.benutzt = true; w.melde("hahn", t); } };
        }
    },
    schlauch: {
        // Trichter oben, Schlauch hängt hinter allem: Was oben hineinläuft, kommt unten zur Seite heraus. dreh > 0: Ende rechts
        name: "Schlauch", fest: true, dreh: "seite", wasser: true,
        form: function (t) { var m = MASS.schlauch, s = t.dreh < 0 ? -1 : 1; return [kasten(0, 0, m.b, m.h), kasten(s * m.weit, m.tief, m.ende, m.ende)]; },
        bau: function (w, t) { return { koerper: w.welt.createBody({ position: V(t.x, t.y) }) }; }
    },
    becken: {
        // Glasbecken: Wasser hebt alles, was leichter ist (Archimedes: Auftrieb = Gewicht des verdrängten Wassers)
        name: "Becken", fest: true, dreh: "", wasser: true,
        form: function () { return wanne(MASS.becken); },
        bau: function (w, t) {
            var m = MASS.becken, k = w.welt.createBody({ position: V(t.x, t.y) }), innen = m.b / 2 - m.wand, grund = t.y + m.h / 2 - m.wand;
            wanne(m).forEach(function (p) { k.createFixture({ shape: poly(p), friction: 0.05, restitution: 0 }); });
            return { koerper: k, pegel: 0, tief: m.h - m.wand,
                vorSchritt: function () {
                    if (!this.pegel) return;
                    var oben = grund - this.pegel, ich = this;
                    w.teile.forEach(function (o) {
                        if (!o.beweglich || !AUFTRIEB[o.typ] || o.draussen) return;
                        var a = AUFTRIEB[o.typ], p = o.koerper.getPosition(), x = p.x * M - t.x, y = p.y * M; if (Math.abs(x) > innen || y > grund + 4) return;
                        var teil = Math.max(0, Math.min(1, (y + a.halb - oben) / (2 * a.halb))); if (!teil) return;
                        if (a.rund) teil = teil * teil * (3 - 2 * teil);      // Kreis taucht erst langsam, dann schnell ein
                        var v = o.koerper.getLinearVelocity(); ich.benutzt = true; o.nass = true;
                        o.koerper.applyForceToCenter(new pl.Vec2(-3 * a.flaeche * teil * v.x, -WASSER * a.flaeche * teil * 9.81 - 9 * a.flaeche * teil * v.y), true);
                    });
                } };
        }
    },
    eimer: {
        // Leer ganz leicht, voll schwerer als eine Kiste
        name: "Eimer", dreh: "", wasser: true,
        form: function () { return [kasten(0, 0, MASS.eimer.b, MASS.eimer.h)]; },
        bau: function (w, t) {
            var m = MASS.eimer, k = w.welt.createBody({ type: "dynamic", bullet: true, position: V(t.x, t.y), angularDamping: 2 });
            wanne(m).forEach(function (p) { k.createFixture({ shape: poly(p), density: 1, friction: 0.8, restitution: 0 }); });
            return { koerper: k, beweglich: true, flaeche: 0.5, voll: 0, vorSchritt: function () { if (this.voll) k.applyForce(new pl.Vec2(0, this.voll * m.last * 9.81), k.getWorldPoint(V(0, 8)), true); } };
        }
    },
    laser: {
        // Ein Stoß gegen einen roten Knopf schaltet den Strahl ein. dreh 0 = Strahl nach oben
        name: "Laser", fest: true, dreh: "frei", schritt: 45, grenze: 105, sockel: true, licht: true,
        form: function (t) { var m = MASS.laser; return [drehe(kasten(0, (m.hinten - m.vorn) / 2, m.b, m.vorn + m.hinten), t.dreh || 0), kasten(0, m.fuss - 18, m.breit + 2 * m.knopf, 36)]; },
        bau: function (w, t) {
            var m = MASS.laser, k = w.welt.createBody({ position: V(t.x, t.y) });
            k.createFixture({ shape: poly(TYPEN.laser.form(t)[0]), friction: 0.3 }); k.createFixture({ shape: poly(kasten(0, m.fuss - 18, m.breit, 36)), friction: 0.6 });
            return { koerper: k, knopf: knoepfe(w, t, m.breit, m.knopf, m.fuss - 18), drueck: function () { if (this.los !== undefined) return; this.los = w.zeit; this.benutzt = true; w.melde("laser", t); } };
        }
    },
    spiegel: {
        name: "Spiegel", fest: true, dreh: "frei", schritt: 45, spiegel: true, licht: true,
        form: function () { return [kasten(0, 0, MASS.spiegel.b, MASS.spiegel.h)]; },
        bau: function (w, t) { var k = w.welt.createBody({ position: V(t.x, t.y), angle: (t.dreh || 0) * RAD }); k.createFixture({ shape: poly(kasten(0, 0, MASS.spiegel.b, MASS.spiegel.h)), friction: 0.3 }); return { koerper: k }; }
    },
    tuer: {
        // Schiebetür mit Lichtauge obendrauf: Trifft der Laser das Auge, geht sie auf und bleibt offen
        name: "Lichttür", fest: true, dreh: "", steht: true, fuss: MASS.tuer.h / 2, licht: true,
        form: function () { var m = MASS.tuer; return [kasten(0, 0, m.b, m.h), kasten(0, -m.h / 2 - m.auge, 2 * m.auge, 2 * m.auge)]; },
        bau: function (w, t) {
            var m = MASS.tuer, k = w.welt.createBody({ position: V(t.x, t.y) }), a = w.welt.createBody({ position: V(t.x, t.y) });
            k.createFixture({ shape: poly(kasten(0, 0, m.b, m.h)), friction: 0.2 }); a.createFixture({ shape: new pl.Circle(V(0, -m.h / 2 - m.auge), m.auge / M), friction: 0.2 });
            return { koerper: a, blatt: k, lichtziel: true, leuchte: function () { this.auf = w.zeit; this.benutzt = true; k.setActive(false); w.melde("tuer", t); } };
        }
    },
    schwebe: {
        // Ballon hält eine Kugel in der Schwebe. Der Laser lässt ihn platzen, dann fällt sie
        name: "Ballonkugel", fest: true, dreh: "", licht: true,
        form: function () { var m = MASS.schwebe; return [lege(kreis(m.r), 0, -m.oben), lege(kreis(MASS.kugel.r), 0, m.unten)]; },
        bau: function (w, t) {
            var m = MASS.schwebe, k = w.welt.createBody({ position: V(t.x, t.y) }), b = w.welt.createBody({ position: V(t.x, t.y) }), kugel = vorrat(w, t.x, t.y + m.unten);
            k.createFixture({ shape: new pl.Circle(V(0, -m.oben), m.r / M), friction: 0.1, restitution: 0.3 }); b.createFixture({ shape: new pl.Circle(V(0, m.unten), MASS.kugel.r / M), friction: 0.3 });
            return { koerper: k, ladung: kugel, lichtziel: true, leuchte: function () { this.geplatzt = w.zeit; this.benutzt = kugel.beweglich = true; k.setActive(false); b.setActive(false); kugel.koerper.setActive(true); w.melde("platz", t); } };
        }
    },
    batterie: {
        // Ein Stoß gegen einen roten Knopf schaltet sie ein. Nach einer Weile ist sie leer
        name: "Batterie", fest: true, dreh: "", strom: true,
        form: function () { var m = MASS.batterie; return [kasten(0, 0, m.b, m.h), kasten(0, m.h / 2 - 20, m.b + 2 * m.knopf, 38)]; },
        bau: function (w, t) {
            var m = MASS.batterie, k = w.welt.createBody({ position: V(t.x, t.y) }); k.createFixture({ shape: poly(kasten(0, 0, m.b, m.h)), friction: 0.6 });
            return { koerper: k, knopf: knoepfe(w, t, m.b, m.knopf, m.h / 2 - 20), liefert: function () { return this.los !== undefined && w.zeit - this.los < m.dauer; }, drueck: function () { if (this.los !== undefined) return; this.los = w.zeit; this.benutzt = true; w.melde("strom", t); } };
        }
    },
    kabel: {
        // Hängt hinter allem und bringt den Strom ein Stück weiter
        name: "Kabelrolle", fest: true, dreh: "", strom: true,
        form: function () { return [kreis(MASS.kabel.r)]; },
        bau: function (w, t) { return { koerper: w.welt.createBody({ position: V(t.x, t.y) }) }; }
    },
    motor: {
        // Zahnrad, das sich mit Strom von selbst dreht. dreh > 0: rechtsherum
        name: "Motor", fest: true, dreh: "seite", zahn: true, strom: true,
        form: function () { return [kreis(MASS.motor.r)]; },
        bau: function (w, t) {
            var o = rad(w, t, scheibe), s = t.dreh < 0 ? -1 : 1, vor = o.vorSchritt;
            o.vorSchritt = function () { vor.call(this); if (this.strom && o.rad.getAngularVelocity() * s < 5) o.rad.applyTorque(s * 0.7, true); };
            return o;
        }
    },
    dynamo: {
        // Umgekehrter Motor: Dreht ihn etwas, macht er Strom. Hängt er am eigenen Motor, liefert er nichts (kein Perpetuum mobile)
        name: "Dynamo", fest: true, dreh: "", zahn: true, strom: true,
        form: function () { return [kreis(MASS.dynamo.r)]; },
        bau: function (w, t) { var o = rad(w, t, scheibe); o.liefert = function () { return Math.abs(o.rad.getAngularVelocity()) > MASS.dynamo.ab; }; return o; }
    },
    solar: {
        // Macht aus dem Licht vom Laser Strom
        name: "Solarzelle", fest: true, dreh: "", strom: true, licht: true,
        form: function () { return [kasten(0, 0, MASS.solar.b, MASS.solar.h)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ position: V(t.x, t.y) }); k.createFixture({ shape: poly(kasten(0, 0, MASS.solar.b, MASS.solar.h)), friction: 0.5 });
            return { koerper: k, lichtziel: true, liefert: function () { return this.hell !== undefined; }, leuchte: function () { this.hell = w.zeit; this.benutzt = true; w.melde("strom", t); } };
        }
    },
    lift: {
        // Mit Strom fährt die schräge Platte hoch. Unten hält die Schiene fest, was darauf liegt, oben rollt es zur Seite. dreh > 0: nach rechts
        name: "Fahrstuhl", fest: true, dreh: "seite", strom: true,
        form: function (t) { var m = MASS.lift, s = t.dreh < 0 ? -1 : 1; return [drehe(kasten(0, 0, m.b, m.h), s * m.neig), kasten(s * (m.b + m.wand + 4) / 2, -m.hub / 2 + 14, m.wand, m.hub)]; },
        feld: function (t) { var m = MASS.lift; return [kasten(0, -m.hub / 2 - 16, m.b, m.hub + 50)].concat(TYPEN.lift.form(t)); },      // der ganze Schacht bleibt frei
        bau: function (w, t) {
            var m = MASS.lift, f = TYPEN.lift.form(t), k = w.welt.createBody({ position: V(t.x, t.y) }), p = w.welt.createBody({ type: "kinematic", position: V(t.x, t.y) });
            k.createFixture({ shape: poly(f[1]), friction: 0, restitution: 0 }); p.createFixture({ shape: poly(f[0]), friction: 0.3, restitution: 0 });
            return { koerper: k, korb: p, hoehe: 0, vorSchritt: function () {
                this.hoehe = (t.y / M - p.getPosition().y) * M; var faehrt = this.strom && this.hoehe < m.hub - 1; if (faehrt && !this.faehrt) w.melde("lift", t); this.faehrt = faehrt;
                p.setLinearVelocity(new pl.Vec2(0, faehrt ? -m.tempo : 0));
            } };
        }
    },
    glocke: {
        // Mitte = Aufhängung, Glocke hängt darunter an einem echten Drehlager
        name: "Glocke", dreh: "",
        form: function () { var m = MASS.glocke; return [kasten(0, 0, 22, 14), kasten(0, m.arm + m.h / 2 - 14, m.b, m.h)]; },
        bau: function (w, t) {
            var m = MASS.glocke, halter = w.welt.createBody({ position: V(t.x, t.y) });
            var k = w.welt.createBody({ type: "dynamic", position: V(t.x, t.y), angularDamping: 1.2, bullet: true });
            var o = m.arm - 14;
            var fx = k.createFixture({
                shape: poly([[-10, o], [10, o], [20, o + 34], [m.b / 2, o + m.h], [-m.b / 2, o + m.h], [-20, o + 34]]),
                density: 1.2, friction: 0.3, restitution: 0.3
            });
            fx.setUserData("glocke");
            w.welt.createJoint(new pl.RevoluteJoint({ enableLimit: true, lowerAngle: -0.7, upperAngle: 0.7 }, halter, k, V(t.x, t.y)));
            return { koerper: halter, glocke: k };
        }
    }
};

// Welche Kugel gehört zu welcher Kanone und steckt noch im Rohr?
function imRohr(a, b) { return a && b && (a.ladung === b && !b.raus || b.ladung === a && !a.raus); }
function tempoVon(t) { return MASS.kanone.tempo[(t.kraft || 1) - 1]; }
// Flugbahn der geladenen Kugel in px, alle 1/60 s, bis zum ersten Hindernis. Rechnet wie planck: erst Schwerkraft, dann Luftwiderstand
function flugbahn(t, andere) {
    var g = (t.dreh || 0) * RAD, m = MASS.kanone, v = tempoVon(t), x = t.x + Math.sin(g) * m.ladung, y = t.y - Math.cos(g) * m.ladung, vx = Math.sin(g) * v, vy = -Math.cos(g) * v, p = [], i;
    var fest = andere.filter(function (o) { return o !== t; }).map(function (o) { return umriss(o).slice(o.typ === "aufzug" ? 1 : 0); }).reduce(function (a, b) { return a.concat(b); }, []);      // der Balken vom Seilzug hängt hinten
    var decke = andere.some(function (o) { return o.typ === "ballon"; });
    for (i = 1; i < 1200; i++) {
        vy += 9.81 * DT; vx /= 1 + DT * 0.02; vy /= 1 + DT * 0.02; x += vx * DT * M; y += vy * DT * M;
        if (x < 0 || x > B || y > BODEN - MASS.kugel.r) break;
        if (i % 4) continue;
        var k = lege(kreis(MASS.kugel.r), x, y); p.push([x, y]);
        if (decke && y < MASS.kugel.r || fest.some(function (u) { return tiefe(k, u) > 0; })) break;
    }
    return p;
}

/* ── Wasser ──────────────────────────────────────────────── */
var WASSER = 3;      // Dichte. Kugel 1 und Kiste 1,5 schwimmen, die Eisenkugel mit 12 sinkt
var AUFTRIEB = {
    kugel: { halb: MASS.kugel.r, flaeche: Math.PI * 0.0324, rund: true }, eisen: { halb: MASS.kugel.r, flaeche: Math.PI * 0.0324, rund: true }, ballon: { halb: MASS.ballon.r, flaeche: Math.PI * 0.0676, rund: true },
    kiste: { halb: MASS.kiste.b / 2, flaeche: 0.2116 }, domino: { halb: 20, flaeche: 0.1344 }, eimer: { halb: MASS.eimer.h / 2, flaeche: 0.12 }
};
function drin(p, x, y) { for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) return false; } return true; }
function schlauchbogen(t) {      // vom Trichter nach unten und zur Seite, für Lauf und Bild
    var m = MASS.schlauch, s = t.dreh < 0 ? -1 : 1, p = [], i, u, v;
    for (i = 0; i <= 14; i++) { u = i / 14; v = 1 - u; p.push([t.x + s * (3 * v * u * u * m.weit * 0.45 + u * u * u * m.weit), t.y + 3 * v * v * u * m.tief * 0.75 + 3 * v * u * u * m.tief * 1.1 + u * u * u * m.tief]); }
    return p;
}
// Weg des Wassers ab dem Hahn: fällt, läuft Schrägen hinunter, durch Schläuche, treibt Räder an, landet in Becken oder Eimer
function wasserweg(w, tank) {
    var t = tank.teil, x = t.x, y = t.y + MASS.tank.h / 2 + MASS.tank.auslauf, vx = 0, vy = 90, p = [[x, y]], ziel = null, treib = [], benutzt = [], weg = {}, dt = 1 / 120, n, i, k, o, ende = false;
    function merke() { p.push([x, y]); }
    for (n = 0; n < 900 && !ende; n++) {
        var x0 = x, y0 = y; vy += 981 * dt; x += vx * dt; y += vy * dt;
        if (y >= BODEN || x < 0 || x > B) { y = Math.min(y, BODEN); merke(); break; }
        for (i = 0; i < w.teile.length && !ende; i++) {
            o = w.teile[i]; if (o === tank || weg[i]) continue;
            var a = o.teil, m = MASS[o.typ];
            if (o.rad) { if (Math.hypot(x - a.x, y - a.y) < (m.reich || m.r)) { weg[i] = 1; if (Math.abs(x - a.x) > 8) { var seite = x > a.x ? 1 : -1; treib.push([o, seite]); merke(); vx = seite * 70; vy *= 0.2; } benutzt.push(o); } }      // prallt an den Schaufeln ab
            else if (o.typ === "schlauch") { if (Math.abs(x - a.x) < m.b / 2 && Math.abs(y - a.y) < m.h / 2) { weg[i] = 1; benutzt.push(o); schlauchbogen(a).forEach(function (q) { x = q[0]; y = q[1]; merke(); }); vx = a.dreh < 0 ? -90 : 90; vy = 60; } }
            else if (o.typ === "becken") { if (Math.abs(x - a.x) < m.b / 2 && y > a.y - m.h / 2 && y < a.y + m.h / 2) { x = Math.max(a.x - m.b / 2 + m.wand + 3, Math.min(a.x + m.b / 2 - m.wand - 3, x)); if (y < a.y + m.h / 2 - m.wand - o.pegel) continue; ziel = o; y = Math.max(y, a.y + m.h / 2 - m.wand - o.pegel); merke(); ende = true; } }
            else if (o.typ === "eimer") { var q = o.koerper.getPosition(); if (!o.draussen && Math.abs(x - q.x * M) < m.b / 2 - 2 && Math.abs(y - q.y * M) < m.h / 2 && Math.abs(o.koerper.getAngle()) < 0.6) { ziel = o; y = q.y * M + m.h / 2 - m.wand - o.voll * (m.h - 14); merke(); ende = true; } }
            else if (NASS[o.typ]) {
                var u = o.kanten = o.kanten || umriss(a); if (Math.abs(x - a.x) > 330 && o.typ !== "brett") continue; for (k = 0; k < u.length; k++) if (drin(u[k], x, y)) {
                    // Oberseite suchen: die Kante, durch die das Wasser gerade gekommen ist und die nach oben zeigt
                    var best = null, tief = 1e9; u[k].forEach(function (a1, j) { var b1 = u[k][(j + 1) % u[k].length], dx = b1[0] - a1[0], dy = b1[1] - a1[1], l = Math.hypot(dx, dy), d = (dx * (y - a1[1]) - dy * (x - a1[0])) / l; if (dx / l > 0.2 && d < tief) { tief = d; best = [a1, b1, dx / l, dy / l]; } });
                    benutzt.push(o);
                    if (!best || tief > 24) { x = x0; y = y0; merke(); ende = true; break; }      // von der Seite dagegen: Es spritzt
                    y -= tief * best[2] + 3; x += tief * best[3]; merke();
                    if (Math.abs(best[3]) < 0.03) { ende = true; break; }      // waagerecht: bleibt als Pfütze liegen
                    var s = best[3] > 0 ? 1 : -1, zu = s > 0 ? best[1] : best[0], rest = Math.hypot(zu[0] - x, zu[1] - y) + 6, tempo = 90 + 260 * Math.abs(best[3]);
                    vx = s * best[2] * tempo; vy = s * best[3] * tempo;
                    for (; rest > 0; rest -= 6) {
                        var nx = x + s * best[2] * 6, ny = y + s * best[3] * 6;
                        if (w.teile.some(function (f) { return f !== o && NASS[f.typ] && (f.kanten = f.kanten || umriss(f.teil)).some(function (g) { return drin(g, nx, ny); }); })) { vx = 0; vy = 20; if (rest > 12) ende = true; break; }
                        x = nx; y = ny; merke();
                    }
                    weg[i] = 1; break;
                }
            }
        }
        if (n % 3 === 0) merke();
    }
    return { punkte: p, ziel: ziel, treib: treib, benutzt: benutzt };
}
var NASS = { rampe: 1, brett: 1, eis: 1, band: 1, feder: 1, trampolin: 1, kanone: 1, laser: 1, tank: 1, spiegel: 1, batterie: 1, solar: 1 };      // daran läuft Wasser entlang
function laenge(p) { for (var l = 0, i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; }

/* ── Strom ───────────────────────────────────────────────── */
var REICH = 240;      // so weit (px) spannt sich ein Kabel von Mitte zu Mitte
var KNOPF = { kanone: 1, tank: 1, laser: 1 };      // geht auch ohne Stoß los, wenn Strom ankommt
// Was nah genug beieinander steht, verbindet sich von selbst. Liefert die Netze und je Netz die kürzesten Kabel
function netz(teile) {
    var a = teile.filter(function (t) { return TYPEN[t.typ].strom || KNOPF[t.typ]; }), paare = [], gruppe = a.map(function (_, i) { return i; }), kabel = [], netze = [];
    if (!a.some(function (t) { return TYPEN[t.typ].strom; })) return { kabel: kabel, netze: netze };
    a.forEach(function (s, i) { a.slice(i + 1).forEach(function (t, k) { var d = Math.hypot(s.x - t.x, s.y - t.y); if (d <= REICH && (TYPEN[s.typ].strom || TYPEN[t.typ].strom)) paare.push([d, i, i + 1 + k]); }); });
    paare.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1] || p[2] - q[2]; }).forEach(function (p) {
        var g = gruppe[p[1]], h = gruppe[p[2]]; if (g === h) return;
        kabel.push([a[p[1]], a[p[2]]]); gruppe = gruppe.map(function (x) { return x === h ? g : x; });
    });
    a.forEach(function (t, i) { if (gruppe.indexOf(gruppe[i]) === i) netze.push(a.filter(function (_, k) { return gruppe[k] === gruppe[i]; })); });
    return { kabel: kabel, netze: netze };
}

/* ── Licht ───────────────────────────────────────────────── */
var GLAS = { rohr: 1, becken: 1, schlauch: 1 };      // Licht geht hindurch
// Strahl eines Lasers: Punkte in px und das Teil, auf dem er endet. Einfallswinkel = Ausfallswinkel
function lichtweg(w, laser) {
    var t = laser.teil, g = (t.dreh || 0) * RAD, r = new pl.Vec2(Math.sin(g), -Math.cos(g)), a = new pl.Vec2(t.x / M + r.x * MASS.laser.vorn / M, t.y / M + r.y * MASS.laser.vorn / M), p = [[a.x * M, a.y * M]], spiegel = [], ziel = null, n;
    // Liegt etwas direkt auf der Mündung, kommt kein Licht heraus
    var zu = w.teile.filter(function (o) { if (o === laser || GLAS[o.typ] || o.draussen) return false; for (var k = o.koerper; k; k = k === o.koerper ? o.blatt : null) for (var f = k.isActive() && k.getFixtureList(); f; f = f.getNext()) if (f.testPoint(a)) return true; return false; })[0];
    if (zu) return { punkte: p.concat(p), ziel: zu, spiegel: spiegel, laser: t };
    for (n = 0; n < 14; n++) {
        var b = new pl.Vec2(a.x + r.x * 14, a.y + r.y * 14), treffer = null;
        w.welt.rayCast(a, b, function (fx, punkt, normale, anteil) { var o = w.vonKoerper(fx.getBody()); if (o && (o === laser && !n || GLAS[o.typ])) return -1; treffer = { o: o, p: punkt.clone(), n: normale.clone() }; return anteil; });
        if (!treffer) { p.push([b.x * M, b.y * M]); break; }
        p.push([treffer.p.x * M, treffer.p.y * M]); ziel = treffer.o;
        if (!ziel || ziel.typ !== "spiegel") break;
        spiegel.push(ziel); var d = 2 * (r.x * treffer.n.x + r.y * treffer.n.y); r = new pl.Vec2(r.x - d * treffer.n.x, r.y - d * treffer.n.y); a = new pl.Vec2(treffer.p.x + r.x * 0.004, treffer.p.y + r.y * 0.004); ziel = null;
    }
    return { punkte: p, ziel: ziel, spiegel: spiegel, laser: t };
}
// Vorschau beim Bauen: alle Strahlen, als wären die Laser schon an
function strahlen(teile) { if (!teile.some(function (t) { return t.typ === "laser"; })) return []; var w = starte(teile); return w.teile.filter(function (o) { return o.typ === "laser"; }).map(function (o) { return lichtweg(w, o); }); }

// Trifft der Strahl ein Ziel? Bei der Tür zählt nur das Auge
function trifft(g) { var z = g.ziel; return !!z && (z.typ === "schwebe" || z.typ === "ballon" || z.typ === "solar" || z.typ === "tuer" && g.punkte[g.punkte.length - 1][1] <= z.teil.y - MASS.tuer.h / 2); }
// Hilfe beim Bauen: Ein Spiegel nahe am Strahl rückt mit der Mitte darauf
function aufStrahl(t, teile) {
    var best = null, weit = 50;
    strahlen(teile.filter(function (o) { return o !== t; })).forEach(function (g) {
        for (var i = 1; i < g.punkte.length; i++) {
            var a = g.punkte[i - 1], b = g.punkte[i], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; if (!l) continue;
            var u = Math.max(0, Math.min(1, ((t.x - a[0]) * dx + (t.y - a[1]) * dy) / l)), x = a[0] + u * dx, y = a[1] + u * dy, d = Math.hypot(t.x - x, t.y - y);
            if (d < weit && x > 0 && x < B && y > 0 && y < BODEN) { weit = d; best = [x, y]; }
        }
    });
    return best ? Object.assign({}, t, { x: Math.round(best[0]), y: Math.round(best[1]) }) : t;
}
// Hilfe beim Drehen: Spiegel und Laser stehen in 45°-Schritten und richten sich fein aus, wenn so ein Ziel (sonst ein noch dunkler Spiegel) getroffen wird
function richteAus(t, teile) {
    var andere = teile.filter(function (o) { return o !== t; }), grund = Math.round((t.dreh || 0) / 45) * 45, grenze = TYPEN[t.typ].grenze || 1e9, hell = [], gut = {}, n;
    strahlen(andere).forEach(function (g) { g.spiegel.forEach(function (s) { hell.push(s.teil); }); });
    function wert(d) {      // 2 = Ziel getroffen, 1 = ein weiterer Spiegel, 0 = nichts
        if (Math.abs(d) > grenze) return 0;
        var ich = Object.assign({}, t, { dreh: d }), best = 0;
        strahlen(andere.concat(ich)).forEach(function (g) {
            var k = g.spiegel.map(function (s) { return s.teil; }), ab = t.typ === "laser" ? g.laser === ich ? 0 : -1 : k.indexOf(ich) < 0 ? -1 : k.indexOf(ich) + 1; if (ab < 0) return;
            if (trifft(g)) best = 2; else if (k.slice(ab).some(function (s) { return s !== ich && hell.indexOf(s) < 0; })) best = Math.max(best, 1);
        });
        return best;
    }
    for (n = -22; n <= 22; n++) gut[n] = wert(grund + n);
    for (var w = 2; w; w--) {
        if (gut[0] === w && gut[1] === w && gut[-1] === w) break;
        for (n = 0; n <= 22; n++) for (var s = 1; s > -2; s -= 2) if (gut[s * n] === w) {      // Mitte des nächsten passenden Bereichs
            var a = s * n, b = a; while (gut[a - 1] === w) a--; while (gut[b + 1] === w) b++;
            return Object.assign({}, t, { dreh: grund + Math.round((a + b) / 2) });
        }
    }
    return Object.assign({}, t, { dreh: grund });
}

/* ── Platzprüfung ────────────────────────────────────────── */
function umriss(t, dreht) {      // dreht: mit dem Platz, den Schaufeln beim Drehen brauchen
    var typ = TYPEN[t.typ], g = typ.dreh === "frei" && !typ.sockel || t.typ === "brett" ? t.dreh || 0 : 0;
    return (dreht && typ.feld || typ.form)(t).map(function (p) { return lege(p, t.x, t.y, g); });
}
function waagerecht(t) {
    return (t.typ === "brett" || t.typ === "rampe" || t.typ === "eis") && !((t.dreh || 0) % 180);
}
// Oberkante der nächsten waagerechten Fläche unter (x, abY)
function flaecheUnter(x, abY, teile) {
    var y = BODEN;
    teile.forEach(function (o) {
        if (!waagerecht(o)) return;
        var b = o.typ === "brett" ? o.b : MASS.rampe.b, h = o.typ === "brett" ? o.h : MASS.rampe.h;
        var top = o.y - h / 2;
        if (Math.abs(x - o.x) <= b / 2 && top >= abY - 0.5 && top < y) y = top;
    });
    return y;
}
// Zahnräder rasten ein: Liegt eins fast richtig neben einem oder zwei anderen, rückt es genau in die Zähne
function raste(t, andere) {
    var d = 2 * MASS.zahnrad.r, nah = andere.filter(function (o) { return TYPEN[o.typ].zahn && Math.abs(Math.hypot(o.x - t.x, o.y - t.y) - d) <= 30; }), best = null, weit = 34;
    function nimm(x, y) { var m = Math.hypot(x - t.x, y - t.y); if (m < weit) { weit = m; best = [Math.round(x), Math.round(y)]; } }
    nah.forEach(function (a, i) { nah.slice(i + 1).forEach(function (b) {
        var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), h = d * d - l * l / 4; if (!l || h < -900) return;
        h = Math.sqrt(Math.max(0, h)) / l; [-1, 1].forEach(function (s) { nimm((a.x + b.x) / 2 - s * dy * h, (a.y + b.y) / 2 + s * dx * h); });
    }); });
    if (!best) nah.forEach(function (a) { var l = Math.hypot(t.x - a.x, t.y - a.y) || 1; nimm(a.x + (t.x - a.x) / l * d, a.y + (t.y - a.y) / l * d); });
    return best ? Object.assign({}, t, { x: best[0], y: best[1] }) : t;
}
// Stellt stehende Teile auf die Fläche darunter
function stelleAb(t, teile) {
    var typ = TYPEN[t.typ];
    var andere = teile.filter(function (o) { return o !== t; });
    if (typ.zahn) return raste(t, andere);
    if (!typ.steht) return t;
    // Suche ab der Mitte, damit ein halb im Boden gehaltenes Teil hochspringt
    return Object.assign({}, t, { y: flaecheUnter(t.x, Math.min(t.y, BODEN - 1), andere) - typ.fuss });
}
// "" = passt, sonst Grund: "rand", "belegt", "boden"
function pruefe(t, teile) {
    var typ = TYPEN[t.typ], u = umriss(t), i, k, l;
    for (i = 0; i < u.length; i++) for (k = 0; k < u[i].length; k++) {
        var q = u[i][k];
        if (q[0] < -1 || q[0] > B + 1 || q[1] < -1 || q[1] > BODEN + (typ.fest ? 8 : 1)) return "rand";
    }
    for (i = 0; i < teile.length; i++) {
        var o = teile[i];
        if (o === t) continue;
        if (typ.zahn && TYPEN[o.typ].zahn) { if (Math.hypot(t.x - o.x, t.y - o.y) < 2 * MASS.zahnrad.r - SPIEL) return "belegt"; continue; }      // Schaufeln laufen hinter dem Nachbarrad
        // Starre Teile dürfen sich überlappen, bewegliche nur berühren (sonst drückt die Physik sie auseinander)
        var starr = typ.fest && TYPEN[o.typ].fest && t.typ !== "feder" && o.typ !== "feder", tol = starr ? 12 : 0.6,
            schacht = !starr && !SPUR[t.typ] && !SPUR[o.typ] && (t.typ === "lift" || o.typ === "lift"),      // nur Kugeln und Kisten dürfen im Fahrstuhl stehen
            v = umriss(o, starr || schacht), a = starr || schacht ? umriss(t, true) : u;
        for (k = 0; k < a.length; k++) for (l = 0; l < v.length; l++) if (tiefe(a[k], v[l]) > tol) return "belegt";
    }
    if (typ.steht) {
        var fuss = t.y + typ.fuss;
        if (Math.abs(flaecheUnter(t.x, fuss - 3, teile.filter(function (a) { return a !== t; })) - fuss) > 2) return "boden";
    }
    return "";
}

var SPUR = { kugel: 1, eisen: 1, ballon: 1, kiste: 1 };      // hinterlassen eine gepunktete Spur

/* ── Ein Lauf: Welt immer frisch, immer gleiche Reihenfolge ── */
function starte(teile) {
    var welt = new pl.World({ gravity: new pl.Vec2(0, 9.81), allowSleep: true });
    var w = {
        welt: welt, teile: [], zeit: 0, schritte: 0, ereignisse: [], gewonnen: false, fertig: false,
        ruhig: 0, spur: [], start: teile
    };
    w.melde = function (art, teil, staerke) {
        w.ereignisse.push({ art: art, zeit: w.zeit, teil: teil, staerke: staerke || 0 });
    };
    // Steht etwas Festes zwischen Ventilator und Teil?
    w.verdeckt = function (a, b, ich) {
        var zu = false;
        welt.rayCast(a, b, function (fx) {
            var k = fx.getBody();
            if (k === ich || !k.isStatic()) return -1;
            zu = true;
            return 0;
        });
        return zu;
    };
    var boden = welt.createBody({ position: V(B / 2, BODEN + 50) });
    boden.createFixture({ shape: poly(kasten(0, 0, B * 3, 100)), friction: 0.6 });
    // Zimmerdecke: Ballons bleiben im Bild
    if (teile.some(function (t) { return t.typ === "ballon"; })) welt.createBody({ position: V(B / 2, -50) }).createFixture({ shape: poly(kasten(0, 0, B * 3, 100)), friction: 0.3 });
    var glocken = teile.filter(function (t) { return t.typ === "glocke"; }), noetig = glocken.some(function (t) { return t.alle; }) ? glocken.length : 1;      // „alle“: jede Glocke muss klingeln

    teile.forEach(function (t) {
        var o = TYPEN[t.typ].bau(w, t);
        o.typ = t.typ; o.teil = t;
        w.teile.push(o);
    });
    w.teile.slice().forEach(function (o) { if (o.ladung) w.teile.push(o.ladung); });      // geladene Kugeln laufen mit wie jede andere
    var zuordnung = new Map();
    w.teile.forEach(function (o) { ["koerper", "brett", "platte", "glocke", "gewicht", "schaleL", "schaleR", "rad", "knopf", "blatt", "korb"].forEach(function (n) { if (o[n]) zuordnung.set(o[n], o); }); });

    w.vonKoerper = function (k) { return zuordnung.get(k); };
    var tanks = w.teile.filter(function (o) { return o.typ === "tank"; }), laser = w.teile.filter(function (o) { return o.typ === "laser"; });
    w.fliesst = false;
    function wasserUndLicht() {      // 60-mal je Sekunde
        var dt = 4 * DT; w.fliesst = false;
        tanks.forEach(function (o) {
            if (o.los === undefined || o.rest <= 0) { o.weg = null; return; }
            var g = o.weg = wasserweg(w, o), l = laenge(g.punkte); o.front = Math.min(o.front + 460 * dt, l + 1); o.rest -= dt; w.fliesst = true;
            if (o.front < l) return;
            o.spur = g.punkte; g.benutzt.forEach(function (b) { b.benutzt = true; }); if (!o.da) { o.da = true; w.melde("platsch", o.teil); }
            g.treib.forEach(function (r) { if (r[0].rad.getAngularVelocity() * r[1] < 5) r[0].rad.applyTorque(r[1] * 0.55, true); });
            if (!g.ziel) return; g.ziel.benutzt = true;
            if (g.ziel.typ === "becken") g.ziel.pegel = Math.min(g.ziel.tief, g.ziel.pegel + MASS.becken.steigt * dt);
            else g.ziel.voll = Math.min(1, g.ziel.voll + dt / MASS.eimer.voll);
        });
        laser.forEach(function (o) {
            if (o.los === undefined) return;
            var g = o.weg = lichtweg(w, o), z = g.ziel; g.spiegel.forEach(function (s) { s.benutzt = true; });
            if (z && z.typ === "tuer" && g.punkte[g.punkte.length - 1][1] > z.teil.y - MASS.tuer.h / 2) z = null;      // nur das Auge zählt, nicht das Türblatt
            if (z !== o.auf) { o.auf = z; o.warm = 0; }
            if (!z || !z.lichtziel && z.typ !== "ballon" || z.fertig) return;
            o.warm += dt; w.fliesst = true; if (o.warm < 0.3) return;      // kurz aufwärmen, damit man den Strahl vorher sieht
            if (z.typ !== "tuer" && z.typ !== "solar") o.traf = Math.max(o.traf || 0, g.spiegel.length);      // Ballon getroffen, über so viele Spiegel
            z.fertig = true; if (z.leuchte) z.leuchte(); else { z.geplatzt = w.zeit; z.beweglich = false; z.benutzt = true; z.koerper.setActive(false); w.melde("platz", z.teil); }
        });
    }
    // Zahnräder, die ineinandergreifen, drehen sich gemeinsam, Nachbarn gegenläufig. Drei im Dreieck klemmen.
    var werke = [], raeder = w.teile.filter(function (o) { return o.rad; });
    raeder.forEach(function (o) {
        if (o.sinn) return;
        var werk = { raeder: [], klemmt: false }, offen = [o]; o.sinn = 1;
        while (offen.length) { var a = offen.pop(); werk.raeder.push(a); raeder.forEach(function (b) { if (b === a || !greift(a.teil, b.teil)) return; if (!b.sinn) { b.sinn = -a.sinn; offen.push(b); } else if (b.sinn === a.sinn) werk.klemmt = true; }); }
        if (werk.raeder.length > 1) { werke.push(werk); werk.raeder.forEach(function (r) { r.werk = werk; }); }
    });
    w.leitung = netz(teile);
    var netze = w.leitung.netze.map(function (n) { return n.map(function (t) { return w.teile.filter(function (o) { return o.teil === t; })[0]; }); });
    netze.forEach(function (n, i) { n.forEach(function (o) { o.netz = i; }); });
    function verteile() {      // 60-mal je Sekunde: Liefert eins im Netz Strom, haben ihn alle
        // Erst Batterie und Solarzelle, dann Dynamos. Dreht ein Motor den Dynamo mit, muss dessen Strom selbst aus einer echten Quelle kommen
        var gut = [], neu = true;
        function quelle(o) {
            if (!o.liefert || !o.liefert()) return false; if (o.typ !== "dynamo") return true;
            var m = o.werk ? o.werk.raeder.filter(function (r) { return r.typ === "motor"; }) : [];
            return !m.length || m.some(function (r) { return r.netz !== o.netz && gut.indexOf(netze[r.netz]) >= 0; });
        }
        while (neu) { neu = false; netze.forEach(function (n) { if (gut.indexOf(n) < 0 && n.some(quelle)) { gut.push(n); neu = true; } }); }
        netze.forEach(function (n) {
            var an = gut.indexOf(n) >= 0;
            n.forEach(function (o) { o.strom = an; if (!an) return; o.versorgt = o.benutzt = true; if (KNOPF[o.typ]) o.drueck(); });
        });
    }
    function kopple() {
        werke.forEach(function (g) {
            var i = 0, l = 0; g.raeder.forEach(function (o) { var j = o.rad.getInertia(); i += j; l += j * o.sinn * o.rad.getAngularVelocity(); });
            var v = g.klemmt ? 0 : l / i; g.winkel = (g.winkel || 0) + v * DT;      // selbst mitzählen: planck rechnet den Winkel nach setAngle auf eine Umdrehung zurück
            g.raeder.forEach(function (o) { o.rad.setAngularVelocity(o.sinn * v); o.rad.setAngle(o.sinn * g.winkel); o.winkel = o.sinn * g.winkel; });
        });
    }
    function egal(ka, kb) { var a = zuordnung.get(ka), b = zuordnung.get(kb), ra = a && a.rad === ka, rb = b && b.rad === kb; return ra && (rb || kb.isStatic()) || rb && ka.isStatic(); }      // Räder berühren nur, was sich bewegt
    welt.on("pre-solve", function (c) {
        var ka = c.getFixtureA().getBody(), kb = c.getFixtureB().getBody(), a = zuordnung.get(ka), b = zuordnung.get(kb);
        if (egal(ka, kb) || imRohr(a, b)) c.setEnabled(false);
        var l = a && a.laeuft || b && b.laeuft; if (l) c.setTangentSpeed(-l);
    });

    var tmp = [], druck = [];      // druck: Kanonen, deren Knopf gerade getroffen wurde
    welt.on("begin-contact", function (c) {
        var a = c.getFixtureA(), b = c.getFixtureB(), ka = a.getBody(), kb = b.getBody();
        if (egal(ka, kb)) return;
        var va = ka.getLinearVelocity(), vb = kb.getLinearVelocity();
        var v = Math.hypot(va.x - vb.x, va.y - vb.y);
        var oa = zuordnung.get(ka), ob = zuordnung.get(kb);
        if (imRohr(oa, ob)) return;
        if (v > 0.2) { if (oa && oa.knopf === ka && kb.isDynamic()) druck.push(oa); if (ob && ob.knopf === kb && ka.isDynamic()) druck.push(ob); }
        tmp.push([a, b, v, oa, ob]);
    });

    w.schritt = function () {
        if (w.fertig) return;
        var i;
        for (i = 0; i < w.teile.length; i++) if (w.teile[i].vorSchritt) w.teile[i].vorSchritt(DT);
        if (w.schritte % 4 === 0 && (tanks.length || laser.length)) wasserUndLicht();
        if (netze.length && w.schritte % 4 === 0) verteile();
        welt.step(DT, 8, 4); kopple();
        w.schritte++; w.zeit = w.schritte * DT;

        tmp.forEach(function (k) {
            var glocke = k[0].getUserData() === "glocke" ? k[3] : k[1].getUserData() === "glocke" ? k[4] : null;
            var andere = glocke === k[3] ? k[4] : k[3];
            if (glocke && andere && andere.typ !== "feder" && k[2] > 0.15) {      // eine angelehnte Feder läutet nicht von selbst
                w.melde("glocke", glocke.teil, k[2]);
                glocke.klang = w.zeit; glocke.von = andere.typ;
                if (!w.gewonnen && w.teile.filter(function (o) { return o.klang !== undefined; }).length >= noetig) { w.gewonnen = true; w.siegZeit = w.zeit; }
            } else if (k[2] > 0.5) w.melde("stoss", (k[3] || k[4] || {}).teil, k[2]);
            // Merken, welche Teile mitgemacht haben (für den Hinweis nach einem Fehlversuch)
            if (k[3] && k[4] && k[2] > 0.3) {
                if (k[4].beweglich || k[4].gewicht) k[3].benutzt = true;
                if (k[3].beweglich || k[3].gewicht) k[4].benutzt = true;
                if (SPUR[k[3].typ]) k[3].benutzt = true;
                if (SPUR[k[4].typ]) k[4].benutzt = true;
            }
        });
        tmp.length = 0; druck.splice(0).forEach(function (o) { o.drueck(); });

        var tempo = 0, dreht = false;
        w.teile.forEach(function (o) {
            if (o.faehrt) tempo = 1;
            if (o.rad && (o.typ === "motor" ? [o] : o.werk ? o.werk.raeder : []).some(function (r) { return r.typ === "motor" && r.strom; })) { dreht = true; if (o.typ === "motor" || o.werk) return; }      // dreht sich mit Strom ewig weiter
            [o.beweglich && o.koerper, o.brett, o.schaleL, o.rad, w.zeit < 6 && o.gewicht].forEach(function (k) {
                if (!k) return;
                var p = k.getPosition(), v = k.getLinearVelocity();
                if (o.beweglich && (p.x < -0.6 || p.x > B / M + 0.6)) {
                    if (!o.draussen) { o.draussen = p.x < 0 ? "links" : "rechts"; k.setActive(false); }
                    return;
                }
                tempo = Math.max(tempo, Math.hypot(v.x, v.y), Math.abs(k.getAngularVelocity()) * 0.2);
            });
        });
        if (w.schritte % 8 === 0) w.teile.forEach(function (o, n) {
            if (!SPUR[o.typ] || o.draussen || !o.beweglich) return;
            var p = o.koerper.getPosition();
            if (!w.spur[n]) { w.spur[n] = []; w.spur[n].typ = o.typ; }
            w.spur[n].push([Math.round(p.x * M), Math.round(p.y * M)]);
        });
        w.ruhig = tempo < 0.1 && !w.fliesst ? w.ruhig + DT : 0;
        if (w.ruhig > (dreht ? 2.5 : 0.6) || w.zeit > MAX_ZEIT) w.fertig = true;
    };
    // Rollt nur noch eine Kugel am leeren Boden aus? Dann darf das Bild vorspulen (das Ergebnis bleibt gleich).
    w.rolltAus = function () {
        if (w.fliesst) return false;
        var rollt = false;
        return w.teile.every(function (o) {
            if (o.draussen || o.typ === "glocke") return true;
            if (o.brett) return Math.abs(o.brett.getAngularVelocity()) < 0.05;
            if (o.platte) return o.hub < 1;
            if (o.rad) return Math.abs(o.rad.getAngularVelocity()) < 0.05;
            if (o.schaleL) return Math.abs(o.schaleL.getLinearVelocity().y) < 0.05;
            if (o.gewicht) return w.zeit > 6;      // das Pendel schwingt allein aus
            if (o.faehrt || o.strom) return false;
            if (!o.beweglich) return o.typ !== "ventilator";
            var p = o.koerper.getPosition(), v = o.koerper.getLinearVelocity();
            if (Math.hypot(v.x, v.y) < 0.05) return true;
            if (o.typ !== "kugel" && o.typ !== "eisen" || p.y * M < BODEN - 22 || Math.abs(v.y) > 0.1) return false;
            rollt = true;
            return w.teile.every(function (a) {      // liegt noch etwas im Weg?
                if (a === o || a.draussen) return true;
                var x = (a.brett || a.koerper).getPosition().x, weit = a.typ === "brett" ? a.teil.b / 2 / M : a.gewicht ? 1.8 : 1.2;
                if (a.typ === "brett" && a.teil.y + a.teil.h / 2 < BODEN - 45) return true;
                if (a.typ === "glocke" && a.teil.y < BODEN - 130) return true;
                return v.x > 0 ? x + weit < p.x : x - weit > p.x;
            });
        }) && rollt;
    };
    // Wie ging es aus? glocke | links | rechts | liegt
    w.ausgang = function () {
        if (w.gewonnen) return "glocke";
        var k = w.teile.filter(function (o) { return SPUR[o.typ]; }), r = k.filter(function (o) { return o.draussen; })[0];
        return r ? r.draussen : "liegt";
    };
    // Liegt eine Kugel oder Kiste auf einem Teil und stößt an die Kante eines anderen, das höher liegt? Liefert [Läufer, worauf, wogegen]
    w.kante = function () {
        var gefunden = null, FLACH = /^(rampe|brett|band|eis)$/;
        w.teile.forEach(function (o) {
            if (gefunden || !/^(kugel|eisen|kiste)$/.test(o.typ) || o.draussen) return;
            var auf = null, an = null;
            for (var ce = o.koerper.getContactList(); ce; ce = ce.next) {
                if (!ce.contact.isTouching()) continue;
                var x = w.teile.filter(function (y) { return y.koerper === ce.other; })[0]; if (!x || !FLACH.test(x.typ)) continue;
                var n = ce.contact.getWorldManifold(null).normal, s = ce.contact.getFixtureA().getBody() === o.koerper ? 1 : -1, hin = n.x * s, runter = n.y * s;      // vom Läufer zum anderen Teil
                if (runter > 0.8) auf = x; else if (Math.abs(hin) > 0.6 && (x.typ !== "brett" || x.teil.b > x.teil.h)) an = x;
            }
            if (auf && an) gefunden = [o, auf, an];
        });
        return gefunden;
    };
    return w;
}
// Ganzer Lauf ohne Bild, für Tests und zum Entwerfen von Leveln
function rechne(teile, bisSieg, laengstens) {
    var w = starte(teile);
    while (!w.fertig && !(bisSieg && w.gewonnen) && !(w.zeit > laengstens)) w.schritt();
    return w;
}

return { B: B, H: H, BODEN: BODEN, M: M, DT: DT, MASS: MASS, TYPEN: TYPEN, umriss: umriss, tiefe: tiefe, kasten: kasten, pruefe: pruefe, stelleAb: stelleAb, SPUR: SPUR, starte: starte, rechne: rechne, greift: greift, raste: raste, flugbahn: flugbahn, strahlen: strahlen, trifft: trifft, aufStrahl: aufStrahl, richteAus: richteAus, netz: netz, REICH: REICH, schlauchbogen: schlauchbogen };
});
