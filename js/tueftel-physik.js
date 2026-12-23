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
    glocke: { b: 52, h: 56, arm: 26 }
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

/* ── Hilfen für planck ───────────────────────────────────── */
function V(x, y) { return new pl.Vec2(x / M, y / M); }
function poly(punkte) { return new pl.Polygon(punkte.map(function (q) { return V(q[0], q[1]); })); }

/* ── Die Teile ───────────────────────────────────────────────
   form(t)   Vielecke um (0,0), ungedreht: Platzprüfung und Antippen
   dreh      "frei" (15°-Schritte), "seite" (nur spiegeln), "" (gar nicht)
   steht     true: braucht eine waagerechte Fläche; fuss = Abstand Mitte → Fuß
   fest      true: bewegt sich nicht, darf andere feste Teile leicht berühren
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
        name: "Rampe", fest: true, dreh: "frei",
        form: function () { return [kasten(0, 0, MASS.rampe.b, MASS.rampe.h)]; },
        bau: function (w, t) {
            var k = w.welt.createBody({ position: V(t.x, t.y), angle: (t.dreh || 0) * RAD });
            k.createFixture({ shape: poly(kasten(0, 0, MASS.rampe.b, MASS.rampe.h)), friction: 0.6 });
            return { koerper: k };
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

/* ── Platzprüfung ────────────────────────────────────────── */
function umriss(t) {
    var typ = TYPEN[t.typ], g = typ.dreh === "frei" || t.typ === "brett" ? t.dreh || 0 : 0;
    return typ.form(t).map(function (p) { return lege(p, t.x, t.y, g); });
}
function waagerecht(t) {
    return t.typ === "brett" && !((t.dreh || 0) % 180) || t.typ === "rampe" && !((t.dreh || 0) % 180);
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
// Stellt stehende Teile auf die Fläche darunter
function stelleAb(t, teile) {
    var typ = TYPEN[t.typ];
    if (!typ.steht) return t;
    var andere = teile.filter(function (o) { return o !== t; });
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
        // Starre Teile dürfen sich überlappen, bewegliche nur berühren (sonst drückt die Physik sie auseinander)
        var starr = typ.fest && TYPEN[o.typ].fest && t.typ !== "feder" && o.typ !== "feder", tol = starr ? 12 : 0.6, v = umriss(o);
        for (k = 0; k < u.length; k++) for (l = 0; l < v.length; l++) if (tiefe(u[k], v[l]) > tol) return "belegt";
    }
    if (typ.steht) {
        var fuss = t.y + typ.fuss;
        if (Math.abs(flaecheUnter(t.x, fuss - 3, teile.filter(function (a) { return a !== t; })) - fuss) > 2) return "boden";
    }
    return "";
}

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

    teile.forEach(function (t) {
        var o = TYPEN[t.typ].bau(w, t);
        o.typ = t.typ; o.teil = t;
        w.teile.push(o);
    });
    var zuordnung = new Map();
    w.teile.forEach(function (o) { ["koerper", "brett", "platte", "glocke"].forEach(function (n) { if (o[n]) zuordnung.set(o[n], o); }); });

    var tmp = [];
    welt.on("begin-contact", function (c) {
        var a = c.getFixtureA(), b = c.getFixtureB(), ka = a.getBody(), kb = b.getBody();
        var va = ka.getLinearVelocity(), vb = kb.getLinearVelocity();
        var v = Math.hypot(va.x - vb.x, va.y - vb.y);
        var oa = zuordnung.get(ka), ob = zuordnung.get(kb);
        tmp.push([a, b, v, oa, ob]);
    });

    w.schritt = function () {
        if (w.fertig) return;
        var i;
        for (i = 0; i < w.teile.length; i++) if (w.teile[i].vorSchritt) w.teile[i].vorSchritt(DT);
        welt.step(DT, 8, 4);
        w.schritte++; w.zeit = w.schritte * DT;

        tmp.forEach(function (k) {
            var glocke = k[0].getUserData() === "glocke" ? k[3] : k[1].getUserData() === "glocke" ? k[4] : null;
            var andere = glocke === k[3] ? k[4] : k[3];
            if (glocke && andere && andere.typ !== "feder" && k[2] > 0.15) {      // eine angelehnte Feder läutet nicht von selbst
                w.melde("glocke", glocke.teil, k[2]);
                glocke.klang = w.zeit;
                if (!w.gewonnen) { w.gewonnen = true; w.siegZeit = w.zeit; }
            } else if (k[2] > 0.5) w.melde("stoss", (k[3] || k[4] || {}).teil, k[2]);
            // Merken, welche Teile mitgemacht haben (für den Hinweis nach einem Fehlversuch)
            if (k[3] && k[4] && k[2] > 0.3) {
                if (k[4].beweglich) k[3].benutzt = true;
                if (k[3].beweglich) k[4].benutzt = true;
            }
        });
        tmp.length = 0;

        var tempo = 0;
        w.teile.forEach(function (o) {
            [o.beweglich && o.koerper, o.brett].forEach(function (k) {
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
            if (o.typ !== "kugel" || o.draussen) return;
            var p = o.koerper.getPosition();
            (w.spur[n] = w.spur[n] || []).push([Math.round(p.x * M), Math.round(p.y * M)]);
        });
        w.ruhig = tempo < 0.1 ? w.ruhig + DT : 0;
        if (w.ruhig > 0.6 || w.zeit > MAX_ZEIT) w.fertig = true;
    };
    // Rollt nur noch eine Kugel am leeren Boden aus? Dann darf das Bild vorspulen (das Ergebnis bleibt gleich).
    w.rolltAus = function () {
        var rollt = false;
        return w.teile.every(function (o) {
            if (o.draussen || o.typ === "glocke") return true;
            if (o.brett) return Math.abs(o.brett.getAngularVelocity()) < 0.05;
            if (o.platte) return o.hub < 1;
            if (!o.beweglich) return o.typ !== "ventilator";
            var p = o.koerper.getPosition(), v = o.koerper.getLinearVelocity();
            if (Math.hypot(v.x, v.y) < 0.05) return true;
            if (o.typ !== "kugel" || p.y * M < BODEN - 22 || Math.abs(v.y) > 0.1) return false;
            rollt = true;
            return w.teile.every(function (a) {      // liegt noch etwas im Weg?
                if (a === o || a.draussen) return true;
                var x = (a.brett || a.koerper).getPosition().x, weit = a.typ === "brett" ? a.teil.b / 2 / M : 1.2;
                if (a.typ === "brett" && a.teil.y + a.teil.h / 2 < BODEN - 45) return true;
                if (a.typ === "glocke" && a.teil.y < BODEN - 130) return true;
                return v.x > 0 ? x + weit < p.x : x - weit > p.x;
            });
        }) && rollt;
    };
    // Wie ging es aus? glocke | links | rechts | liegt
    w.ausgang = function () {
        if (w.gewonnen) return "glocke";
        var k = w.teile.filter(function (o) { return o.typ === "kugel"; }), r = k.filter(function (o) { return o.draussen; })[0];
        return r ? r.draussen : "liegt";
    };
    return w;
}
// Ganzer Lauf ohne Bild, für Tests und zum Entwerfen von Leveln
function rechne(teile, bisSieg) {
    var w = starte(teile);
    while (!w.fertig && !(bisSieg && w.gewonnen)) w.schritt();
    return w;
}

return { B: B, H: H, BODEN: BODEN, M: M, DT: DT, MASS: MASS, TYPEN: TYPEN, umriss: umriss, tiefe: tiefe, kasten: kasten, pruefe: pruefe, stelleAb: stelleAb, starte: starte, rechne: rechne };
});
