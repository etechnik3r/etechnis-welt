/* ============================================================
   tueftel-bild.js — Zeichnungen der Tüftelmaschine (Canvas 2D)
   Alle Grafiken entstehen hier im Code, es gibt keine Bilddateien.
   Maße in Pixeln der Spielfläche, siehe tueftel-physik.js.
   Die Missionsbilder stehen in tueftel-mission.js.
   ============================================================ */
(function (root) {
"use strict";
var P = root.TueftelPhysik, MASS = P.MASS, RAD = Math.PI / 180;
var TINTE = "#2b3a4d";
var schattenMass = 0;       // Gerätepixel je Einheit, 0 = ohne Schatten

/* ── Werkzeug ────────────────────────────────────────────── */
function rund(c, x, y, b, h, r) {
    r = Math.min(r, b / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + b, y, x + b, y + h, r); c.arcTo(x + b, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + b, y, r); c.closePath();
}
function lin(c, x0, y0, x1, y1, farben) { var g = c.createLinearGradient(x0, y0, x1, y1); farben.forEach(function (f, i) { g.addColorStop(i / (farben.length - 1), f); }); return g; }
function rad(c, x, y, r0, r1, farben) { var g = c.createRadialGradient(x, y, r0, x, y, r1); farben.forEach(function (f, i) { g.addColorStop(i / (farben.length - 1), f); }); return g; }
// Füllt den aktuellen Pfad mit Schlagschatten und zieht den Rand nach
function voll(c, fuell, rand, dick) {
    if (schattenMass) { c.shadowColor = "rgba(70,40,10,0.32)"; c.shadowBlur = 7 * schattenMass; c.shadowOffsetX = 3 * schattenMass; c.shadowOffsetY = 6 * schattenMass; }
    c.fillStyle = fuell; c.fill(); c.shadowColor = "transparent";
    c.lineWidth = dick || 2.4; c.strokeStyle = rand || TINTE; c.lineJoin = "round"; c.stroke();
}
// Schrauben: Kennzeichen für fest eingebaute Teile
function schraube(c, x, y) {
    c.beginPath(); c.arc(x, y, 4.4, 0, 7); c.fillStyle = lin(c, x - 4, y - 4, x + 4, y + 4, ["#ffffff", "#9fb0bf"]); c.fill();
    c.lineWidth = 1.4; c.strokeStyle = "#45586a"; c.stroke();
    c.beginPath(); c.moveTo(x - 2.5, y - 2.5); c.lineTo(x + 2.5, y + 2.5); c.lineWidth = 1.7; c.stroke();
}
function strich(c, farbe, dick, punkte) { c.beginPath(); punkte.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.lineWidth = dick; c.strokeStyle = farbe; c.lineCap = c.lineJoin = "round"; c.stroke(); }

/* ── Die Teile ───────────────────────────────────────────── */
var MALE = {
    brett: function (c, o) {
        var b = o.b, h = o.h, quer = b > h;
        rund(c, -b / 2, -h / 2, b, h, 6);
        voll(c, quer ? lin(c, 0, -h / 2, 0, h / 2, ["#f4f8fb", "#c3d0db", "#8fa2b3"]) : lin(c, -b / 2, 0, b / 2, 0, ["#f4f8fb", "#c3d0db", "#8fa2b3"]), "#4a5d70");
        strich(c, "rgba(255,255,255,0.9)", 2, quer ? [[-b / 2 + 20, -h / 2 + 4], [b / 2 - 20, -h / 2 + 4]] : [[-b / 2 + 4, -h / 2 + 20], [-b / 2 + 4, h / 2 - 20]]);
        if (quer) { schraube(c, -b / 2 + 10, 0); schraube(c, b / 2 - 10, 0); } else { schraube(c, 0, -h / 2 + 10); schraube(c, 0, h / 2 - 10); }
    },
    rampe: function (c, o) {
        var b = MASS.rampe.b, h = MASS.rampe.h;
        rund(c, -b / 2, -h / 2, b, h, 5); voll(c, lin(c, 0, -h / 2, 0, h / 2, ["#ffd591", "#eda844", "#c47a24"]), "#84490f");
        c.beginPath(); c.moveTo(-b / 2 + 22, 1.500); c.bezierCurveTo(-50, -2, -40, 4, -8, 1); c.moveTo(6, 3); c.bezierCurveTo(26, -1, 50, 4, b / 2 - 22, 1); c.lineWidth = 1.6; c.strokeStyle = "rgba(132,73,15,0.55)"; c.lineCap = "round"; c.stroke();
        strich(c, "rgba(255,255,255,0.65)", 2, [[-b / 2 + 7, -h / 2 + 3.4], [b / 2 - 7, -h / 2 + 3.4]]);
        if (o.fest) { schraube(c, -b / 2 + 11, 0); schraube(c, b / 2 - 11, 0); }
    },
    eis: function (c, o) {
        var b = MASS.rampe.b, h = MASS.rampe.h, i;
        rund(c, -b / 2, -h / 2, b, h, 5); voll(c, lin(c, 0, -h / 2, 0, h / 2, ["#ffffff", "#aee9ff", "#4fb4e0"]), "#1d6a94");
        strich(c, "#ffffff", 3, [[-b / 2 + 8, -h / 2 + 4], [b / 2 - 8, -h / 2 + 4]]);
        c.beginPath(); for (i = -68; i <= 68; i += 34) { c.moveTo(i - 6, 4); c.lineTo(i + 3, -2); c.moveTo(i + 3, 4); c.lineTo(i + 9, 0); } c.lineWidth = 1.8; c.strokeStyle = "#1d6a94"; c.stroke();
        [-70, -38, 2, 44, 76].forEach(function (x, k) { var l = 7 + k * 5 % 7; c.beginPath(); c.moveTo(x - 5, h / 2 - 1); c.lineTo(x + 5, h / 2 - 1); c.lineTo(x, h / 2 + l); c.closePath(); c.fillStyle = "#c9f1ff"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = "#1d6a94"; c.stroke(); });      // Eiszapfen
        if (o.fest) { schraube(c, -b / 2 + 11, 0); schraube(c, b / 2 - 11, 0); }
    },
    eisen: function (c, o) {
        var r = MASS.kugel.r - 1, w = o.winkel || 0, i;
        c.beginPath(); c.arc(0, 0, r, 0, 7); voll(c, "#5b6775", "#1b2430", 3);
        c.save(); c.beginPath(); c.arc(0, 0, r - 1, 0, 7); c.clip(); c.fillStyle = "#3c4653"; c.fillRect(-r, -5, 2 * r, 10);
        [-10, 0, 10].forEach(function (x) { c.beginPath(); c.arc(x, 0, 2.6, 0, 7); c.fillStyle = "#cfd8e2"; c.fill(); });      // Nietenband
        c.rotate(-w); c.fillStyle = rad(c, -5, -7, 1, r * 1.75, ["rgba(255,255,255,0.5)", "rgba(255,255,255,0)", "rgba(0,0,20,0.5)"]); c.fillRect(-r, -r, 2 * r, 2 * r);
        c.beginPath(); c.ellipse(-6, -9, 4, 2.4, -0.6, 0, 7); c.fillStyle = "rgba(255,255,255,0.85)"; c.fill(); c.restore();
    },
    ballon: function (c, o) {
        var r = MASS.ballon.r; c.save(); c.rotate(-(o.winkel || 0) * 0.85);      // Schnur bleibt unten
        c.beginPath(); c.moveTo(0, r + 3); c.bezierCurveTo(-7, r + 14, 8, r + 20, 0, r + 32); c.lineWidth = 2; c.strokeStyle = "#7d1f5c"; c.stroke();
        c.beginPath(); c.moveTo(-6, r + 6); c.lineTo(0, r - 3); c.lineTo(6, r + 6); c.closePath(); c.fillStyle = "#e0489f"; c.fill(); c.lineWidth = 2; c.strokeStyle = "#7d1f5c"; c.stroke();
        c.beginPath(); c.arc(0, 0, r - 1, 0, 7); voll(c, rad(c, -8, -9, 2, r * 1.5, ["#ffd3ec", "#ff77c0", "#d93a92"]), "#7d1f5c");
        c.beginPath(); c.ellipse(-9, -11, 5, 8, 0.6, 0, 7); c.fillStyle = "rgba(255,255,255,0.85)"; c.fill(); c.restore();
    },
    kiste: function (c, o) {
        var a = MASS.kiste.b / 2;
        rund(c, -a + 1, -a + 1, 2 * a - 2, 2 * a - 2, 4); voll(c, lin(c, 0, -a, 0, a, ["#e8bd80", "#c58b45"]), "#6b3f12");
        c.lineWidth = 6; c.strokeStyle = "#a86d2e"; c.beginPath(); c.moveTo(-a + 7, a - 7); c.lineTo(a - 7, -a + 7); c.stroke();
        c.lineWidth = 5; c.strokeStyle = "#9a6125"; c.strokeRect(-a + 5, -a + 5, 2 * a - 10, 2 * a - 10); c.lineWidth = 1.5; c.strokeStyle = "#6b3f12"; c.strokeRect(-a + 8, -a + 8, 2 * a - 16, 2 * a - 16);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { c.beginPath(); c.arc(p[0] * (a - 5), p[1] * (a - 5), 1.8, 0, 7); c.fillStyle = "#fff2dc"; c.fill(); });
    },
    pendel: function (c, o) {
        var m = MASS.pendel, w = o.pendel !== undefined ? o.pendel : (o.dreh < 0 ? 1 : -1) * m.winkel * RAD;
        c.save(); c.rotate(w); strich(c, "#3b2f14", 7, [[0, 0], [0, m.arm]]); strich(c, "#d9c07a", 3, [[0, 0], [0, m.arm]]);
        c.beginPath(); c.arc(0, m.arm, m.r - 1, 0, 7); voll(c, rad(c, -6, m.arm - 8, 2, m.r * 1.5, ["#ffe1b0", "#f08a24", "#a8480a"]), "#5e2706", 3);
        c.beginPath(); c.arc(0, m.arm, m.r - 9, 0, 7); c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,0.8)"; c.stroke(); c.restore();
        rund(c, -13, -11, 26, 18, 6); voll(c, lin(c, 0, -11, 0, 7, ["#f4f8fb", "#8fa2b3"]), "#4a5d70"); if (o.fest) schraube(c, 0, -2); else { c.beginPath(); c.arc(0, -2, 4, 0, 7); c.fillStyle = "#4a5d70"; c.fill(); }
    },
    trampolin: function (c, o) {
        var m = MASS.trampolin, b = m.b / 2, h = m.h / 2, i;
        [-1, 1].forEach(function (s) { strich(c, "#0f3d63", 7, [[s * (b - 12), -h + 6], [s * (b - 20), h - 2]]); strich(c, "#7cc7f2", 3, [[s * (b - 12), -h + 6], [s * (b - 20), h - 2]]); });
        strich(c, "#0f3d63", 6, [[-b + 18, h - 3], [b - 18, h - 3]]); strich(c, "#7cc7f2", 2.4, [[-b + 18, h - 3], [b - 18, h - 3]]);
        c.beginPath(); for (i = -b + 22; i < b - 16; i += 9) { c.moveTo(i, -h + 8); c.lineTo(i + 4.5, -h + 15); c.lineTo(i + 9, -h + 8); } c.lineWidth = 2; c.strokeStyle = "#5b6775"; c.stroke();
        rund(c, -b + 1, -h, m.b - 2, m.tuch + 2, 5); voll(c, lin(c, 0, -h, 0, -h + m.tuch, ["#ff9d5c", "#f0641e"]), "#7a2c05");
        for (i = -b + 20; i < b - 10; i += 26) { c.beginPath(); c.moveTo(i, -h + 1.5); c.lineTo(i + 9, -h + 1.5); c.lineTo(i + 5, -h + m.tuch); c.lineTo(i - 4, -h + m.tuch); c.closePath(); c.fillStyle = "rgba(255,255,255,0.75)"; c.fill(); }
        if (o.fest) { schraube(c, -b + 24, h - 3); schraube(c, b - 24, h - 3); }
    },
    aufzug: function (c, o) {
        var m = MASS.aufzug, u = m.oben + m.hub, l = o.links !== undefined ? o.links : o.dreh < 0 ? u : m.oben, r = 2 * m.oben + m.hub - l, w = l / 14;
        [[-m.weit, l], [m.weit, r]].forEach(function (s) {
            var x = s[0], y = s[1], a = m.b / 2, h = m.h / 2;
            [[6, "#6b4a18"], [2.6, "#ecd29a"]].forEach(function (k) { strich(c, k[1], k[0], [[x, 0], [x, y - 40]]); strich(c, k[1], k[0], [[x - a + 5, y - h], [x, y - 40], [x + a - 5, y - h]]); });
            c.beginPath(); c.moveTo(x - a, y - h - m.rand); c.lineTo(x - a + 8, y - h - m.rand); c.lineTo(x - a + 8, y - h); c.lineTo(x + a - 8, y - h); c.lineTo(x + a - 8, y - h - m.rand); c.lineTo(x + a, y - h - m.rand); c.lineTo(x + a, y + h); c.lineTo(x - a, y + h); c.closePath();
            voll(c, lin(c, 0, y - h - m.rand, 0, y + h, ["#ffb3c0", "#e2556f", "#a92b46"]), "#5f1021");
        });
        [[6, "#6b4a18"], [2.6, "#ecd29a"]].forEach(function (k) { strich(c, k[1], k[0], [[-m.weit + 10, -15], [m.weit - 10, -15]]); });
        rund(c, -m.weit - 19, -8, 2 * m.weit + 38, 16, 7); voll(c, lin(c, 0, -8, 0, 8, ["#f4f8fb", "#c3d0db", "#8fa2b3"]), "#4a5d70");
        [-m.weit, m.weit].forEach(function (x) {
            c.save(); c.translate(x, 0); c.beginPath(); c.arc(0, 0, 15, 0, 7); voll(c, "#ffc93c", "#7a5200", 3); c.rotate(w);
            [0, 1, 2].forEach(function (i) { var a = i * Math.PI / 3; strich(c, "#7a5200", 2.4, [[-10 * Math.cos(a), -10 * Math.sin(a)], [10 * Math.cos(a), 10 * Math.sin(a)]]); }); c.restore();
            c.beginPath(); c.arc(x, 0, 4, 0, 7); c.fillStyle = "#7a5200"; c.fill();
        });
        if (o.fest) { schraube(c, -30, 0); schraube(c, 30, 0); }
    },
    kugel: function (c, o) {
        var r = MASS.kugel.r - 1, w = o.winkel || 0;
        c.beginPath(); c.arc(0, 0, r, 0, 7); voll(c, "#ea3f47", "#7d1220");
        c.save(); c.beginPath(); c.arc(0, 0, r - 1, 0, 7); c.clip();       // der Streifen macht das Rollen sichtbar
        c.fillStyle = "#fff6e8"; c.fillRect(-r, -4.500, 2 * r, 9); c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(0, 0, 6.5, 0, 7); c.fill();
        c.rotate(-w);           // Licht bleibt oben, auch wenn die Kugel rollt
        c.fillStyle = rad(c, -5, -7, 1, r * 1.75, ["rgba(255,255,255,0.4)", "rgba(255,255,255,0)", "rgba(80,0,20,0.42)"]); c.fillRect(-r, -r, 2 * r, 2 * r);
        c.beginPath(); c.ellipse(-6, -9, 5, 3, -0.6, 0, 7); c.fillStyle = "rgba(255,255,255,0.9)"; c.fill(); c.restore();
    },
    domino: function (c, o) {
        var b = MASS.domino.b, h = MASS.domino.h;
        rund(c, -b / 2 + 1, -h / 2 + 1, b - 2, h - 2, 5); voll(c, lin(c, -b / 2, 0, b / 2, 0, ["#7ba8ff", "#3a6fe0", "#2549a5"]), "#152e70");
        strich(c, "rgba(255,255,255,0.55)", 1.6, [[-b / 2 + 4, -h / 2 + 8], [-b / 2 + 4, h / 2 - 8]]);
        c.fillStyle = "#fff"; c.fillRect(-b / 2 + 3, -1, b - 6, 2);
        (o.fest ? [-29, -17, 15] : [-29, -17, 15, 28]).forEach(function (y) { c.beginPath(); c.arc(0.5, y, 3, 0, 7); c.fill(); });
        if (o.fest) schraube(c, 0, 31);
    },
    feder: function (c, o) {
        var m = MASS.feder, u = (m.dose + m.hub + m.platte) / 2, hub = o.hub || 0, i, yo = -u + m.platte + hub, yu = u - m.dose, n = 4;
        // Spirale: hintere Hälften dunkel, vordere hell
        var g = (yu + 4 - yo) / n;
        for (i = 0; i < n; i++) strich(c, "#6d5b86", 5, [[24, yo + g * (i + 0.5)], [-24, yo + g * (i + 1)]]);
        for (i = 0; i < n; i++) { strich(c, "#40315c", 7, [[-24, yo + g * i], [24, yo + g * (i + 0.5)]]); strich(c, "#efe7ff", 3.4, [[-24, yo + g * i], [24, yo + g * (i + 0.5)]]); }
        rund(c, -m.b / 2 + 4, yu, m.b - 8, m.dose - 1, 8); voll(c, lin(c, 0, yu, 0, u, ["#b98bf5", "#8747d6", "#5f2aa5"]), "#38146b");
        strich(c, "rgba(255,255,255,0.55)", 2.4, [[-m.b / 2 + 14, yu + 5], [m.b / 2 - 14, yu + 5]]);
        c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, yu + 9); c.lineTo(11, yu + 23); c.lineTo(-11, yu + 23); c.fill();
        rund(c, -m.b / 2 + 1, -u + hub, m.b - 2, m.platte, 4); voll(c, lin(c, 0, -u + hub, 0, -u + hub + m.platte, ["#ffffff", "#cdb2f5"]), "#38146b");
        if (o.fest) { schraube(c, -m.b / 2 + 15, yu + 17); schraube(c, m.b / 2 - 15, yu + 17); }
    },
    wippe: function (c, o) {
        var m = MASS.wippe, k = o.kipp !== undefined ? o.kipp : (o.dreh < 0 ? -1 : 1) * m.kipp * RAD, b = m.b / 2, h = m.h / 2, r = h + m.rand;
        c.beginPath(); c.moveTo(-6, -2); c.lineTo(6, -2); c.lineTo(30, m.dreh - 1); c.lineTo(-30, m.dreh - 1); c.closePath(); voll(c, lin(c, -24, 0, 26, 0, ["#54c98a", "#23925a", "#14653b"]), "#0b4527");
        c.save(); c.rotate(k); c.beginPath();
        c.moveTo(-b, -r); c.lineTo(-b + 8, -r); c.lineTo(-b + 8, -h); c.lineTo(b - 8, -h); c.lineTo(b - 8, -r); c.lineTo(b, -r); c.lineTo(b, h); c.lineTo(-b, h); c.closePath();
        voll(c, lin(c, 0, -r, 0, h, ["#a4f0c2", "#45c07e", "#1f8a52"]), "#0b4527");
        strich(c, "rgba(255,255,255,0.7)", 2, [[-b + 14, -h + 3.5], [b - 14, -h + 3.5]]); c.restore();
        c.beginPath(); c.arc(0, 0, 7.5, 0, 7); voll(c, rad(c, -2, -2, 0, 9, ["#fff", "#ffc93c"]), "#0b4527", 2.2);
    },
    ventilator: function (c, o) {
        var m = MASS.ventilator, h = m.h, ph = o.phase || 0;
        rund(c, -m.b / 2 + 1, -18, 32, 36, 9); voll(c, lin(c, 0, -18, 0, 18, ["#5fdbe0", "#1599a8", "#0c6b7a"]), "#07444f");
        c.save(); c.globalAlpha = 0.35; rund(c, 4, -h / 2 + 5, 20, h - 10, 9); c.fillStyle = "#c9f4f5"; c.fill(); c.restore();
        [0, 2.1].forEach(function (v) { var l = 38 * Math.cos(ph + v); c.beginPath(); c.ellipse(13, l / 2, 5, Math.abs(l / 2) + 3, 0, 0, 7); c.fillStyle = v ? "#ffe08a" : "#ffc93c"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = "#8a6200"; c.stroke(); });
        c.beginPath(); c.arc(13, 0, 6, 0, 7); c.fillStyle = "#0c6b7a"; c.fill();
        c.beginPath(); for (var y = -30; y <= 30; y += 12) { c.moveTo(3, y); c.lineTo(m.b / 2 - 3, y); } c.lineWidth = 1.6; c.strokeStyle = "rgba(7,68,79,0.6)"; c.stroke();
        rund(c, 2, -h / 2 + 2, m.b / 2 - 4, h - 4, 11); c.lineWidth = 4.6; c.strokeStyle = "#07444f"; c.stroke(); c.lineWidth = 2; c.strokeStyle = "#8df0ee"; c.stroke();
        c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-23, -9); c.lineTo(-8, 0); c.lineTo(-23, 9); c.fill();
    },
    band: function (c, o) {
        var m = MASS.band, b = m.b / 2, r = m.h / 2, s = (o.laeuft || (o.dreh < 0 ? -1 : 1) * m.tempo) < 0 ? -1 : 1, z = (o.zeit || 0) * m.tempo * 100, i, l = 38, v = (z % l + l) % l;
        rund(c, -b + 1, -r + 1, m.b - 2, m.h - 2, r - 1); voll(c, "#39424f", "#141a22", 3);
        rund(c, -b + 6, -r + 6, m.b - 12, m.h - 12, r - 6); voll(c, lin(c, 0, -r + 6, 0, r - 6, ["#ffd98a", "#f2a93b"]), "#7a4a00", 2);
        // Noppen laufen oben mit, unten zurück
        c.save(); c.beginPath(); c.rect(-b + r, -r - 1, m.b - 2 * r, m.h + 2); c.clip(); for (i = -4; i < 5; i++) [-1, 1].forEach(function (u) { c.fillStyle = "#aebccb"; c.fillRect(i * l - 6 - u * s * v, u * (r - 3.4) - 1.6, 12, 3.2); }); c.restore();
        [-1, 1].forEach(function (u) { c.save(); c.translate(u * (b - r), 0); c.beginPath(); c.arc(0, 0, r - 4, 0, 7); voll(c, "#e8eef4", "#4a5d70", 2); c.rotate(s * z / r); strich(c, "#4a5d70", 2.4, [[-r + 6, 0], [r - 6, 0]]); strich(c, "#4a5d70", 2.4, [[0, -r + 6], [0, r - 6]]); c.restore(); });
        c.lineCap = c.lineJoin = "round"; [-44, 0, 44].forEach(function (x) { c.beginPath(); c.moveTo(x - s * 10, 0); c.lineTo(x + s * 9, 0); c.moveTo(x + s * 3, -5.500); c.lineTo(x + s * 10, 0); c.lineTo(x + s * 3, 5.500); c.lineWidth = 6; c.strokeStyle = "#7a4a00"; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = "#fff"; c.stroke(); });
        c.lineCap = "butt";
    },
    rohr: function (c, o) {
        // Glasrohr: Die Kugel bleibt darin sichtbar
        var m = MASS.rohr, i = m.mitte - m.weit / 2, a = m.mitte + m.weit / 2, w = m.wand, x = m.c, y = -m.c, q = Math.PI / 2, p = Math.PI;
        c.beginPath(); c.arc(x, y, a + w - 1, q, p); c.arc(x, y, i - w + 1, p, q, true); c.closePath(); c.fillStyle = "rgba(120,205,235,0.34)"; c.fill();
        c.lineCap = "round"; [[a + w / 2, 9], [i - w / 2, 9]].forEach(function (k) { c.beginPath(); c.arc(x, y, k[0], q, p); c.lineWidth = k[1]; c.strokeStyle = "#0d4a63"; c.stroke(); c.lineWidth = 4; c.strokeStyle = "#5cc4ea"; c.stroke(); });
        c.beginPath(); c.arc(x, y, a - 9, q + 0.35, p - 0.3); c.lineWidth = 5; c.strokeStyle = "rgba(255,255,255,0.75)"; c.stroke(); c.lineCap = "butt";
        // Ringe an beiden Öffnungen
        [[x - m.mitte, y - 3, 0], [x + 3, y + m.mitte, q]].forEach(function (k) { [-1, 1].forEach(function (s) { c.save(); c.translate(k[0], k[1]); c.rotate(k[2]); rund(c, s * (m.weit / 2 + w / 2 + 1) - 7, -4, 14, 12, 4); voll(c, "#ffc93c", "#7a5200", 2.4); c.restore(); }); });
        if (o.fest) { c.save(); c.rotate(0); schraube(c, x - (a + w / 2) * Math.SQRT1_2, y + (a + w / 2) * Math.SQRT1_2); c.restore(); }
    },
    zahnrad: function (c, o) { zaehne(c, o, ["#ffe08a", "#ffc02e", "#d98a00"], "#6b4600"); speichen(c, o, "#6b4600", 24); achse(c, o); },
    muehlrad: function (c, o) {
        var m = MASS.muehlrad, w = o.rad || 0, i;
        zaehne(c, o, ["#c7f0a4", "#7cc653", "#46902a"], "#21490f");
        c.save(); c.rotate(w); for (i = 0; i < 4; i++) { c.rotate(Math.PI / 2); rund(c, 12, -m.dick / 2 - 1, m.reich - 12, m.dick + 2, 4); voll(c, lin(c, 0, -5, 0, 5, ["#ffd591", "#c47a24"]), "#6b3f12", 2.4); rund(c, m.reich - 14, -m.dick / 2 - 2, 14, m.dick + 4, 3); voll(c, "#e5484d", "#6b1218", 2.4); } c.restore();
        achse(c, o);
    },
    kanone: function (c, o) {
        // Buntes Rohr auf einem Sockel. Balken zeigen die Stärke, die roten Knöpfe an den Seiten lösen aus
        var m = MASS.kanone, b = m.b / 2, knall = o.knall === undefined ? 9 : o.knall, ruck = knall < 0.25 ? 9 * (1 - knall / 0.25) : 0, i, u = m.fuss, a = m.breit / 2;
        druckknoepfe(c, a, u, o.knall !== undefined);
        c.save(); c.rotate((o.dreh || 0) * RAD); c.translate(0, ruck);
        rund(c, -b + 1, -m.vorn + 8, m.b - 2, m.vorn + m.hinten - 9, 12); voll(c, lin(c, -b, 0, b, 0, ["#8ff0e4", "#2bbfb3", "#0f7f86"]), "#07444f");
        c.save(); rund(c, -b + 2.5, -m.vorn + 9, m.b - 5, m.vorn + m.hinten - 12, 11); c.clip(); ["#ffc93c", "#ff7ac0", "#ffc93c"].forEach(function (f, n) { strich(c, f, 9, [[-b - 4, 14 - n * 21], [b + 4, -2 - n * 21]]); });
        c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(-b + 6, -m.vorn, 6, 90); c.restore();
        rund(c, -b - 3, -m.vorn, m.b + 6, 13, 6); voll(c, lin(c, -b, 0, b, 0, ["#ffe690", "#ffc22e", "#d98a00"]), "#7a5200", 2.6); c.restore();
        rund(c, -a + 1, u - 42, m.breit - 2, 41, 8); voll(c, lin(c, 0, u - 42, 0, u, ["#b98bf5", "#8747d6", "#5f2aa5"]), "#38146b");
        for (i = 0; i < 3; i++) { rund(c, -29 + i * 21, u - 18 - i * 7, 16, 11 + i * 7, 3); voll(c, i < (o.kraft || 1) ? "#ffd84a" : "rgba(30,8,66,0.45)", i < (o.kraft || 1) ? "#7a5200" : "#cbb2f0", 2); }      // Stärke, gleiche Balken wie auf dem Knopf
        c.beginPath(); c.arc(0, 0, 9, 0, 7); voll(c, "#dfe8ef", "#4a5d70", 2.4); schraube(c, 0, 0);
        if (o.fest) { schraube(c, -a + 9, u - 34); schraube(c, a - 9, u - 34); }
        if (knall < 1.3) schnipsel(c, knall, (o.dreh || 0) * RAD, m.vorn);
    },
    tank: function (c, o) {
        var m = MASS.tank, a = m.b / 2, h = m.h / 2, y = -h + 14 + (1 - (o.rest === undefined ? 1 : Math.max(0, o.rest / m.dauer))) * 54, i;
        rund(c, -10, h - 3, 20, m.auslauf + 3, 3); voll(c, lin(c, -10, 0, 10, 0, ["#f4f8fb", "#8fa2b3"]), "#4a5d70", 2.6); druckknoepfe(c, a, h, o.offen);
        rund(c, -a + 1, -h + 1, m.b - 2, m.h - 2, 12); voll(c, lin(c, 0, -h, 0, h, ["#ffb35c", "#f0801e", "#b5500a"]), "#5e2706");
        c.save(); rund(c, -a + 14, -h + 12, m.b - 28, 58, 8); c.fillStyle = "#e9f7ff"; c.fill(); c.clip(); wasserflaeche(c, -a + 14, a - 14, y, -h + 72, o.zeit || 0); c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(-a + 20, -h + 12, 7, 60); c.restore();
        rund(c, -a + 14, -h + 12, m.b - 28, 58, 8); c.lineWidth = 3; c.strokeStyle = "#5e2706"; c.stroke();
        c.save(); c.translate(0, -h + 42); c.beginPath(); c.moveTo(0, -15); c.bezierCurveTo(12, 0, 11, 12, 0, 12); c.bezierCurveTo(-11, 12, -12, 0, 0, -15); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 2; c.strokeStyle = "#1769b0"; c.stroke(); c.restore();
        for (i = -1; o.fest && i < 2; i += 2) schraube(c, i * (a - 9), h - 9);
    },
    schlauch: function (c, o) {
        var m = MASS.schlauch, s = o.dreh < 0 ? -1 : 1, p = P.schlauchbogen({ x: 0, y: 0, dreh: s }), b = m.b / 2, h = m.h / 2;
        c.lineJoin = c.lineCap = "round"; [["#14532d", 20, 1], ["#58c47a", 15, 1], ["rgba(233,247,255,0.75)", 7, 1]].forEach(function (k) { c.lineWidth = k[1]; c.strokeStyle = k[0]; c.beginPath(); p.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); });
        if (o.nass) { c.lineWidth = 7; c.strokeStyle = "#4aa8ee"; c.beginPath(); p.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); }
        c.lineCap = "butt"; rund(c, s * m.weit - 13, m.tief - 13, 26, 26, 6); voll(c, "#ffc93c", "#7a5200", 2.6); strich(c, "#7a5200", 3, [[s * m.weit - 5 * s, m.tief - 6], [s * m.weit + 5 * s, m.tief], [s * m.weit - 5 * s, m.tief + 6]]);
        c.beginPath(); c.moveTo(-b, -h); c.lineTo(b, -h); c.lineTo(12, h); c.lineTo(-12, h); c.closePath(); voll(c, lin(c, -b, 0, b, 0, ["#ffe690", "#ffc22e", "#d98a00"]), "#7a5200", 2.8); rund(c, -b - 3, -h - 3, m.b + 6, 9, 4); voll(c, "#ffe690", "#7a5200", 2.4); if (o.fest) schraube(c, 0, 4);
    },
    becken: function (c, o) {
        var m = MASS.becken, a = m.b / 2, h = m.h / 2, w = m.wand, u = h - w;
        c.fillStyle = "rgba(214,240,252,0.35)"; c.fillRect(-a + w, -h, m.b - 2 * w, m.h - w);
        if (o.pegel > 1) { wasserflaeche(c, -a + w, a - w, u - o.pegel, u, o.zeit || 0, 0.62); }
        c.beginPath(); c.moveTo(-a + 1, -h + 3); c.lineTo(-a + 1, h - 1); c.lineTo(a - 1, h - 1); c.lineTo(a - 1, -h + 3); c.lineTo(a - w, -h + 3); c.lineTo(a - w, h - w); c.lineTo(-a + w, h - w); c.lineTo(-a + w, -h + 3); c.closePath(); c.lineJoin = "round"; voll(c, "rgba(150,212,240,0.9)", "#1d5f86", 2.6);
        for (var i = 1; i < 4; i++) strich(c, "#1d5f86", 2, [[a - w - 12, u - i * 28], [a - w, u - i * 28]]);
        strich(c, "rgba(255,255,255,0.8)", 4, [[-a + w + 9, -h + 16], [-a + w + 9, h - 30]]); if (o.fest) { schraube(c, -a + 14, h - 5); schraube(c, a - 14, h - 5); }
    },
    eimer: function (c, o) {
        var m = MASS.eimer, a = m.b / 2, h = m.h / 2, v = o.voll || 0;
        c.beginPath(); c.arc(0, -h + 2, a - 5, Math.PI, 2 * Math.PI); c.lineWidth = 5; c.strokeStyle = "#4a5d70"; c.stroke(); c.lineWidth = 2; c.strokeStyle = "#dfe8ef"; c.stroke();
        if (v > 0.02) { c.fillStyle = "#4aa8ee"; c.beginPath(); c.ellipse(0, -h + 3, a - 3, 5, 0, 0, 7); c.fill(); }
        c.beginPath(); c.moveTo(-a + 1, -h + 2); c.lineTo(a - 1, -h + 2); c.lineTo(a - 7, h - 1); c.lineTo(-a + 7, h - 1); c.closePath(); c.lineJoin = "round"; voll(c, lin(c, -a, 0, a, 0, ["#9fc3f7", "#e3efff", "#6f9fe0"]), "#1d3f78");
        c.save(); c.clip(); if (v) { var y = h - v * (m.h - 8); c.fillStyle = "rgba(38,130,214,0.6)"; c.fillRect(-a, y, m.b, m.h); } c.restore(); strich(c, "#1d3f78", 2.4, [[-a + 4, -h + 13], [a - 4, -h + 13]]);
    },
    laser: function (c, o) {
        var m = MASS.laser, b = m.b / 2, u = m.fuss, a = m.breit / 2, i;
        c.save(); c.translate(0, 0); druckknoepfe(c, a, u + 2, o.an); c.rotate((o.dreh || 0) * RAD);
        rund(c, -b + 1, -m.vorn + 10, m.b - 2, m.vorn + m.hinten - 12, 10); voll(c, lin(c, -b, 0, b, 0, ["#8fa2b3", "#eef4f8", "#6f8296"]), "#26323e"); for (i = 0; i < 3; i++) strich(c, "#26323e", 2, [[-b + 8, -14 + i * 7], [b - 8, -14 + i * 7]]);
        rund(c, -11, -m.vorn, 22, 14, 4); voll(c, o.an ? "#ff3b46" : "#7d1220", "#26323e", 2.6); c.fillStyle = "rgba(255,255,255,0.8)"; c.fillRect(-6, -m.vorn + 3, 4, 7); c.restore();
        rund(c, -a + 1, u - 36, m.breit - 2, 35, 8); voll(c, lin(c, 0, u - 36, 0, u, ["#6f7fd8", "#3e4bb0", "#262f7c"]), "#141a4d");
        c.save(); c.translate(0, u - 18); for (i = 0; i < 8; i++) { c.rotate(Math.PI / 4); strich(c, "#ffd84a", 2.6, [[8, 0], [13, 0]]); } c.beginPath(); c.arc(0, 0, 5.5, 0, 7); c.fillStyle = o.an ? "#ff3b46" : "#ffd84a"; c.fill(); c.restore();
        if (o.fest) { schraube(c, -a + 10, u - 18); schraube(c, a - 10, u - 18); }
    },
    spiegel: function (c, o) {
        var m = MASS.spiegel, a = m.b / 2, h = m.h / 2;
        rund(c, -a, -h - 1, m.b, m.h + 2, 4); voll(c, lin(c, -a, 0, a, 0, ["#c8e6f7", "#ffffff", "#a9d4ec", "#ffffff", "#c8e6f7"]), "#2b4a63", 2.6); c.fillStyle = "#4d7ea0"; c.fillRect(-a + 6, -1, m.b - 12, 2);
        [-1, 1].forEach(function (s) { rund(c, s * (a - 5) - 6, -h - 4, 12, m.h + 8, 4); voll(c, "#ffc93c", "#7a5200", 2.4); }); c.beginPath(); c.arc(0, 0, 6.5, 0, 7); voll(c, "#dfe8ef", "#4a5d70", 2.2); if (o.fest) schraube(c, 0, 0);
    },
    tuer: function (c, o) {
        var m = MASS.tuer, b = m.b / 2, h = m.h / 2, q = o.auf === undefined ? 0 : Math.min(1, o.auf / 0.35), i;
        c.fillStyle = "rgba(43,58,117,0.16)"; c.fillRect(-b, -h, m.b, m.h); [-1, 1].forEach(function (s) { strich(c, "#2b3a75", 3, [[s * (b + 1), -h], [s * (b + 1), h]]); });
        c.save(); c.beginPath(); c.rect(-b - 2, -h, m.b + 4, m.h); c.clip(); c.translate(0, -q * (m.h - 10)); rund(c, -b + 1, -h + 1, m.b - 2, m.h - 2, 3); voll(c, lin(c, -b, 0, b, 0, ["#ffd27a", "#f0a030", "#b86c0c"]), "#5e3600", 2.6); for (i = -1; i < 2; i++) strich(c, "#5e3600", 3, [[-b + 3, i * 34 + 8], [b - 3, i * 34 - 8]]); c.restore();
        c.save(); c.translate(0, -h - m.auge); c.beginPath(); c.arc(0, 0, m.auge - 1, 0, 7); voll(c, "#3e4bb0", "#141a4d", 2.6); if (q) { c.beginPath(); c.ellipse(0, 0, 11.5, 10, 0, 0, 7); c.fillStyle = "#fff"; c.fill(); c.beginPath(); c.arc(0, 0, 5.5, 0, 7); c.fillStyle = "#1f8a4c"; c.fill(); c.beginPath(); c.arc(-1.5, -1.5, 1.8, 0, 7); c.fillStyle = "#fff"; c.fill(); }
        else { c.beginPath(); c.arc(0, -3, 9.5, 0.35, Math.PI - 0.35); c.lineWidth = 3.4; c.strokeStyle = "#fff"; c.stroke(); [-6, 0, 6].forEach(function (x) { strich(c, "#fff", 2.4, [[x, x ? 5 : 7], [x * 1.3, x ? 9.5 : 12]]); }); }      // zu: schläft mit Wimpern
        c.restore();
    },
    schwebe: function (c, o) {
        var m = MASS.schwebe; if (o.geplatzt !== undefined) { fetzen(c, o.geplatzt, 0, -m.oben); return; }
        strich(c, "#1f4f8f", 2.4, [[0, -m.oben + m.r], [0, m.unten - 14]]);
        c.beginPath(); c.moveTo(-6, -m.oben + m.r + 5); c.lineTo(0, -m.oben + m.r - 4); c.lineTo(6, -m.oben + m.r + 5); c.closePath(); voll(c, "#3b8fe0", "#1f4f8f", 2);
        c.beginPath(); c.arc(0, -m.oben, m.r - 1, 0, 7); voll(c, rad(c, -8, -m.oben - 9, 2, m.r * 1.5, ["#d8efff", "#6fb8ff", "#2f7fd6"]), "#1f4f8f"); c.beginPath(); c.ellipse(-9, -m.oben - 11, 5, 8, 0.6, 0, 7); c.fillStyle = "rgba(255,255,255,0.85)"; c.fill();
        c.save(); c.translate(0, m.unten); MALE.kugel(c, {}); c.restore();
    },
    batterie: function (c, o) {
        var m = MASS.batterie, a = m.b / 2, h = m.h / 2, voll4 = Math.ceil((o.rest === undefined ? 1 : Math.max(0, o.rest)) * 4), i;
        druckknoepfe(c, a, h + 2, o.an !== undefined && o.an);
        [-1, 1].forEach(function (s) { rund(c, s * 22 - 9, -h - 7, 18, 12, 3); voll(c, "#dfe8ef", "#4a5d70", 2.4); });
        rund(c, -a + 1, -h + 1, m.b - 2, m.h - 2, 9); voll(c, lin(c, 0, -h, 0, h, ["#4b5a72", "#2b3648", "#18202c"]), "#0c1118"); c.save(); rund(c, -a + 2, -h + 2, m.b - 4, m.h - 4, 8); c.clip(); c.fillStyle = "#f7b51e"; c.fillRect(-a, -h, m.b, 17); c.restore();
        strich(c, "#4a2f00", 3.2, [[-27, -h + 9], [-17, -h + 9]]); strich(c, "#4a2f00", 3.2, [[17, -h + 9], [27, -h + 9]]); strich(c, "#4a2f00", 3.2, [[22, -h + 4], [22, -h + 14]]);
        for (i = 0; i < 4; i++) { rund(c, -33 + i * 17, -2, 13, 20, 3); voll(c, i < voll4 ? "#5fe07f" : "#3a4558", i < voll4 ? "#0d4a1f" : "#8fa2b3", 2); }      // Ladung
        if (o.fest) { schraube(c, -a + 8, h - 6); schraube(c, a - 8, h - 6); }
    },
    kabel: function (c, o) {
        var r = MASS.kabel.r, i; c.beginPath(); c.arc(0, 0, r - 1, 0, 7); voll(c, rad(c, -8, -9, 2, r * 1.4, ["#ff9a5c", "#ee5f1f", "#a83a08"]), "#571c02", 2.6);
        for (i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, r - 6 - i * 3.4, 0, 7); c.lineWidth = 1.8; c.strokeStyle = "rgba(87,28,2,0.6)"; c.stroke(); }
        c.beginPath(); c.arc(0, 0, 13, 0, 7); voll(c, o.strom ? "#fff27a" : "#f4f8fb", "#4a5d70", 2.4); blitz(c, 0, 0, 0.62, o.strom ? "#c47200" : "#4a5d70"); if (o.fest) schraube(c, 0, -r + 6);
    },
    motor: function (c, o) {
        var s = o.dreh < 0 ? -1 : 1, i; zaehne(c, o, ["#a9d2ff", "#4c93ea", "#1f5cb0"], "#0d2f63"); speichen(c, o, "#0d2f63", 31);
        c.beginPath(); c.arc(0, 0, 19, 0, 7); voll(c, o.strom ? "#fff27a" : "#eef4f8", "#26323e", 2.6); blitz(c, 0, 0, 0.8, o.strom ? "#c47200" : "#4a5d70");
        // Pfeile außen herum: So herum dreht er sich
        for (i = 0; i < 2; i++) { c.save(); c.rotate(i * Math.PI - Math.PI / 2); c.scale(1, s); [["#fff", 9], ["#b3261e", 4.6]].forEach(function (k) { c.beginPath(); c.arc(0, 0, 38, -0.62, 0.5); c.lineWidth = k[1]; c.strokeStyle = k[0]; c.lineCap = "round"; c.stroke(); c.beginPath(); c.moveTo(41, 11); c.lineTo(33, 21); c.lineTo(27, 9); c.lineJoin = "round"; c.stroke(); }); c.restore(); }
    },
    dynamo: function (c, o) {
        zaehne(c, o, ["#ffc4e0", "#ee6faa", "#a83270"], "#5c1238"); speichen(c, o, "#5c1238", 31);
        c.beginPath(); c.arc(0, 0, 19, 0, 7); voll(c, o.strom ? "#fff27a" : "#3a4558", "#26323e", 2.6); blitz(c, 0, 0, 0.8, o.strom ? "#c47200" : "#fff");      // Lämpchen leuchtet, wenn er liefert
    },
    solar: function (c, o) {
        var m = MASS.solar, a = m.b / 2, h = m.h / 2, i; rund(c, -a + 1, -h + 1, m.b - 2, m.h - 2, 6); voll(c, "#dfe8ef", "#4a5d70", 2.6);
        rund(c, -a + 7, -h + 7, m.b - 14, m.h - 14, 3); c.fillStyle = o.hell ? lin(c, -a, -h, a, h, ["#6fc3ff", "#fff27a", "#3b7de0"]) : lin(c, -a, -h, a, h, ["#3b7de0", "#1b3f94", "#122a68"]); c.fill();
        for (i = 1; i < 4; i++) strich(c, "#cfe2ff", 1.8, [[-a + 7 + i * 19.5, -h + 8], [-a + 7 + i * 19.5, h - 8]]); strich(c, "#cfe2ff", 1.8, [[-a + 8, 0], [a - 8, 0]]);
        c.beginPath(); c.arc(0, 0, 11, 0, 7); voll(c, "#ffd84a", "#7a5200", 2.2); for (i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); strich(c, "#ffd84a", 3, [[15, 0], [19, 0]]); c.restore(); } if (o.fest) { schraube(c, -a + 7, -h + 7); schraube(c, a - 7, h - 7); }
    },
    lift: function (c, o) {
        var m = MASS.lift, s = o.dreh < 0 ? -1 : 1, x = s * (m.b + m.wand + 4) / 2, y = o.hoehe || 0, i, b = m.b / 2;
        c.save(); c.setLineDash([3, 9]); strich(c, "rgba(74,93,112,0.55)", 3, [[-s * (b - 6), -m.hub], [-s * (b - 6), 0]]); c.setLineDash([]); c.restore();      // so weit fährt er
        rund(c, x - m.wand / 2, -m.hub + 14, m.wand, m.hub, 4); c.save(); c.translate(0, 0); voll(c, lin(c, x - 5, 0, x + 5, 0, ["#f4f8fb", "#c3d0db", "#8fa2b3"]), "#4a5d70"); c.restore();
        for (i = 0; i < 7; i++) strich(c, "#4a5d70", 1.6, [[x - 2.5, 4 - i * 26], [x + 2.5, 4 - i * 26]]);
        c.save(); c.translate(0, -y); c.rotate(s * m.neig * RAD); rund(c, -b + 1, -m.h / 2, m.b - 2, m.h, 4); voll(c, lin(c, 0, -6, 0, 6, ["#d3b6ff", "#8b52da", "#57239c"]), "#2d0c5e"); c.restore();
        c.save(); c.translate(0, -y + 19); c.beginPath(); c.arc(0, 0, 11, 0, 7); voll(c, o.strom ? "#fff27a" : "#eef4f8", "#26323e", 2.2); c.beginPath(); c.moveTo(-5.5, 3); c.lineTo(0, -4); c.lineTo(5.5, 3); c.lineWidth = 3.4; c.lineCap = c.lineJoin = "round"; c.strokeStyle = o.strom ? "#c47200" : "#4a5d70"; c.stroke(); c.restore();
        if (o.fest) schraube(c, x, 8);
    },
    glocke: function (c, o) {
        var m = MASS.glocke, oy = m.arm - 14, b = m.b / 2, u = oy + m.h;
        c.save(); c.rotate(o.pendel || 0);
        strich(c, "#6b4a00", 4.5, [[0, 2], [0, oy + 2]]);
        c.beginPath(); c.arc((o.pendel || 0) * -10, u - 1, 7.5, 0, 7); voll(c, rad(c, -2, u - 4, 0, 9, ["#ffe9a8", "#b87a00"]), "#6b4a00", 2);
        c.beginPath(); c.moveTo(-9, oy + 4); c.quadraticCurveTo(0, oy - 4, 9, oy + 4); c.bezierCurveTo(23, oy + 12, 16, oy + 34, b, u - 7); c.lineTo(b, u); c.quadraticCurveTo(0, u + 4, -b, u); c.lineTo(-b, u - 7); c.bezierCurveTo(-16, oy + 34, -23, oy + 12, -9, oy + 4); c.closePath();
        voll(c, lin(c, -b, 0, b, 0, ["#ffdf70", "#fff3b8", "#ffc21f", "#d48e00"]), "#7a5200");
        strich(c, "rgba(150,95,0,0.55)", 2, [[-20, u - 10], [20, u - 10]]);
        c.beginPath(); c.moveTo(-9, oy + 14); c.quadraticCurveTo(-11, oy + 24, -13, oy + 34); c.lineWidth = 4; c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineCap = "round"; c.stroke();
        c.restore();
        rund(c, -13, -8, 26, 13, 5); voll(c, lin(c, 0, -8, 0, 5, ["#f4f8fb", "#8fa2b3"]), "#4a5d70"); schraube(c, 0, -1.500);
    }
};
function blitz(c, x, y, s, farbe) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); [[4, -17], [-10, 3], [-1, 3], [-4, 17], [10, -4], [1, -4]].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.closePath(); c.fillStyle = farbe; c.fill(); c.restore(); }
// Durchhängendes Kabel zwischen zwei Teilen. Mit Strom gelb, und kleine Blitze wandern darauf
function klemme(t) { var m = MASS.lift; return t.typ === "lift" ? { x: t.x + (t.dreh < 0 ? -1 : 1) * (m.b + m.wand + 4) / 2, y: t.y + 8 } : t; }      // am Fahrstuhl hängt das Kabel an der Schiene
function leitung(c, s, t, an, zeit, neu) {
    s = klemme(s); t = klemme(t);
    var l = Math.hypot(s.x - t.x, s.y - t.y), mx = (s.x + t.x) / 2, my = (s.y + t.y) / 2 + 18 + l * 0.14, i; c.save(); c.lineCap = "round";
    [["#fff", neu ? 13 : 0], [an ? "#7a5200" : "#26323e", 7], [an ? "#ffd21f" : "#6f8296", 3.4]].forEach(function (k) { if (!k[1]) return; c.beginPath(); c.moveTo(s.x, s.y); c.quadraticCurveTo(mx, my, t.x, t.y); c.lineWidth = k[1]; c.strokeStyle = k[0]; c.stroke(); });
    if (an) for (i = 0; i < Math.max(2, Math.round(l / 60)); i++) { var n = Math.max(2, Math.round(l / 60)), u = ((zeit || 0) * 0.8 + i / n) % 1, v = 1 - u, x = v * v * s.x + 2 * u * v * mx + u * u * t.x, y = v * v * s.y + 2 * u * v * my + u * u * t.y; blitz(c, x, y, 0.95, "#7a3d00"); blitz(c, x, y, 0.62, "#fff"); }
    c.restore();
}
// Dicke rote Druckknöpfe in heller Fassung, links und rechts an Kanone, Tank und Laser
function druckknoepfe(c, a, u, gedrueckt) {
    [-1, 1].forEach(function (s) {
        var d = 16 - (gedrueckt ? 7 : 0); rund(c, s < 0 ? -a - 5 : a - 5, u - 41, 10, 40, 3); voll(c, "#f4f8fb", "#4a5d70", 2.4);
        c.beginPath(); c.moveTo(s * (a + 4), u - 38); c.bezierCurveTo(s * (a + d * 1.3), u - 37, s * (a + d * 1.3), u - 3, s * (a + 4), u - 2); c.closePath(); voll(c, lin(c, 0, u - 38, 0, u - 2, ["#ff7a80", "#e5262f", "#b0121c"]), "#5f0a10", 2.6);
        if (!gedrueckt) strich(c, "rgba(255,255,255,0.85)", 2.6, [[s * (a + 8.5), u - 30], [s * (a + 9.5), u - 21]]);
    });
}
function wasserflaeche(c, x0, x1, y, u, t, deck) {      // Wasser mit kleinen Wellen
    c.beginPath(); c.moveTo(x0, u); for (var x = x0; x <= x1; x += 6) c.lineTo(x, y + Math.sin(x * 0.12 + t * 5) * 1.6); c.lineTo(x1, y); c.lineTo(x1, u); c.closePath(); c.save(); c.globalAlpha *= deck || 1; c.fillStyle = lin(c, 0, y, 0, u, ["#7cc9ff", "#2f86d6"]); c.fill(); c.restore();
    c.beginPath(); for (x = x0; x <= x1; x += 6) c.lineTo(x, y + Math.sin(x * 0.12 + t * 5) * 1.6); c.lineWidth = 2.6; c.strokeStyle = "rgba(255,255,255,0.9)"; c.stroke();
}
function fetzen(c, t, x, y) {      // geplatzter Ballon
    if (t > 0.6) return; c.save(); c.translate(x, y); c.globalAlpha = 1 - t / 0.6; for (var i = 0; i < 9; i++) { c.save(); c.rotate(i * 0.7); c.translate(20 + t * 90, 0); c.rotate(t * 9 + i); c.fillStyle = i % 2 ? "#ff77c0" : "#6fb8ff"; c.fillRect(-7, -3, 14, 6); c.restore(); } c.restore();
}
// Wasserstrahl entlang der Punkte, bis zur Länge front (px)
function wasser(c, p, front, t) {
    var l = 0, i, q = [p[0]]; for (i = 1; i < p.length && l < front; i++) { l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); q.push(p[i]); }
    c.save(); c.lineCap = c.lineJoin = "round"; [["#1769b0", 13, 0.55], ["#4aa8ee", 10, 0.9], ["#ffffff", 3, 0.75]].forEach(function (k, n) { c.lineWidth = k[1]; c.strokeStyle = k[0]; c.globalAlpha = k[2]; if (n === 2) { c.setLineDash([12, 20]); c.lineDashOffset = -t * 420; } c.beginPath(); q.forEach(function (r, j) { if (j) c.lineTo(r[0], r[1]); else c.moveTo(r[0], r[1]); }); c.stroke(); }); c.setLineDash([]);
    var e = q[q.length - 1]; c.fillStyle = "#7cc9ff"; for (i = 0; i < 6; i++) { var u = (t * 2.2 + i / 6) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.arc(e[0] + (i - 2.5) * 9 * u, e[1] - 16 * Math.sin(u * 3.1), 3.4, 0, 7); c.fill(); } c.restore();
}
// Laserstrahl. Beim Bauen nur gepunktet
function strahl(c, p, an) {
    c.save(); c.beginPath(); c.rect(0, 0, P.B, P.H); c.clip(); c.lineJoin = "round"; c.lineCap = "round";
    (an ? [["rgba(255,59,70,0.28)", 17], ["#ff3b46", 7], ["#fff", 2.6]] : [["rgba(255,255,255,0.9)", 8], ["#d3202c", 4.6]]).forEach(function (k) { if (!an) c.setLineDash([1, 15]); c.lineWidth = k[1]; c.strokeStyle = k[0]; c.beginPath(); p.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); });
    c.setLineDash([]); if (an) p.slice(1).forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 9, 0, 7); c.fillStyle = "rgba(255,120,90,0.55)"; c.fill(); c.beginPath(); c.arc(q[0], q[1], 4, 0, 7); c.fillStyle = "#fff"; c.fill(); }); c.restore();
}
// Konfetti aus der Kanone. t = Sekunden seit dem Auslösen, immer gleich verteilt
function schnipsel(c, t, w, vorn) {
    var f = ["#e5484d", "#ffc93c", "#38a169", "#3b6fd4", "#ff7ac0"], i;
    c.save(); c.globalAlpha = Math.min(1, (1.3 - t) * 2);
    for (i = 0; i < 26; i++) { var a = w + ((i * 7) % 26 - 12.5) * 0.05, v = 130 + (i * 53) % 170, weg = vorn + v * (1 - Math.exp(-2.6 * t)), x = Math.sin(a) * weg, y = -Math.cos(a) * weg + 130 * t * t; c.save(); c.translate(x, y); c.rotate(i + t * (4 + i % 5)); c.fillStyle = f[i % 5]; c.fillRect(-4.5, -3, 9, 6); c.restore(); }
    c.restore();
}
// Zahnkranz. Der Versatz sorgt dafür, dass die Zähne von Nachbarn sichtbar ineinandergreifen
var versatz = {};
function ort(o) { return Math.round(o.x) + "/" + Math.round(o.y); }
function merkeZaehne(teile) {
    var r = teile.filter(function (t) { return P.TYPEN[t.typ].zahn; }), p = 2 * Math.PI / MASS.zahnrad.zaehne; versatz = {};
    r.forEach(function (s) {
        if (versatz[ort(s)] !== undefined) return;
        var offen = [s]; versatz[ort(s)] = 0;
        while (offen.length) { var a = offen.pop(); r.forEach(function (b) { if (a === b || versatz[ort(b)] !== undefined || !P.greift(a, b)) return; versatz[ort(b)] = (2 * Math.atan2(b.y - a.y, b.x - a.x) - versatz[ort(a)] - p / 2) % p; offen.push(b); }); }
    });
}
function zaehne(c, o, farben, tinte) {
    var m = MASS.zahnrad, n = m.zaehne, w = (versatz[ort(o)] || 0) + (o.rad || 0), a = m.r + m.zahn - 1, b = m.r - m.zahn, p = 2 * Math.PI / n, i, k;
    c.beginPath(); for (i = 0; i < n; i++) { k = w + i * p; [[b, -0.31], [a, -0.15], [a, 0.15], [b, 0.31]].forEach(function (q) { c.lineTo(q[0] * Math.cos(k + q[1] * p), q[0] * Math.sin(k + q[1] * p)); }); }
    c.closePath(); c.lineJoin = "round"; voll(c, rad(c, -14, -16, 4, a * 1.5, farben), tinte, 2.6);
}
function speichen(c, o, tinte, r) {      // Löcher und ein roter Punkt machen das Drehen sichtbar
    c.save(); c.rotate(o.rad || 0); for (var i = 0; i < 4; i++) { c.beginPath(); c.arc(r, 0, 8.500, 0, 7); c.fillStyle = i ? "#fff3cf" : "#e5484d"; c.fill(); c.lineWidth = 2; c.strokeStyle = tinte; c.stroke(); c.rotate(Math.PI / 2); } c.restore();
}
function achse(c, o) { c.beginPath(); c.arc(0, 0, 9, 0, 7); voll(c, "#dfe8ef", "#4a5d70", 2.4); if (o.fest) schraube(c, 0, 0); else { c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fillStyle = "#4a5d70"; c.fill(); } }
// Ein Teil an seinem Platz. o: { typ, x, y, dreh | winkel (rad), fest, … }
function teil(c, o) {
    c.save(); c.translate(o.x, o.y); c.lineCap = "butt";
    if (o.winkel !== undefined) c.rotate(o.winkel);
    else if (P.TYPEN[o.typ].dreh === "frei" && !P.TYPEN[o.typ].sockel || o.typ === "brett") c.rotate((o.dreh || 0) * RAD);
    MALE[o.typ](c, o); c.restore();
}
// Kasten um das Teil (px), für Vorrat, Griffe und Markierung
function rahmen(t) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    P.umriss(t).forEach(function (p) { p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
    return { x: x0, y: y0, b: x1 - x0, h: y1 - y0 };
}
function leinwand(canvas, b, h) {      // scharf auf jedem Bildschirm, 1 Einheit = 1 CSS-Pixel
    var d = Math.min(3, root.devicePixelRatio || 1); canvas.width = Math.round(b * d); canvas.height = Math.round(h * d); canvas.style.width = b + "px"; canvas.style.height = h + "px";
    var c = canvas.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); return c;
}
// Verkleinertes Teil für Vorrat und Ziehen
// Im Vorrat ist der hohe Fahrstuhl kaum zu erkennen: kurze Schiene, dicke Platte, großer Pfeil
function kleinerLift(c, s) {
    c.scale(s, 1); rund(c, 26, -30, 10, 62, 4); voll(c, "#c3d0db", "#2f3e4e", 3);
    c.save(); c.rotate(0.1); rund(c, -34, 15, 60, 13, 5); voll(c, "#8b52da", "#2d0c5e", 3); c.restore();
    c.beginPath(); [[-5, -30], [-27, -8], [-13, -8], [-13, 8], [3, 8], [3, -8], [17, -8]].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.closePath(); c.lineJoin = "round"; voll(c, "#ffd21f", "#2f3e4e", 3);
}
function symbol(canvas, typ, dreh, b, h, kraft, vorrat) {
    if (vorrat && typ === "lift") { var k = leinwand(canvas, b, h), m = Math.min((b - 4) / 76, (h - 2) / 68); k.translate(b / 2, h / 2); k.scale(m, m); kleinerLift(k, dreh < 0 ? -1 : 1); return; }
    var t = { typ: typ, x: 0, y: 0, dreh: dreh || 0, kraft: kraft }, r = rahmen(t), v = P.TYPEN[typ].zahn || typ === "rohr" ? 8 : 0, c = leinwand(canvas, b, h), s = Math.min((b - 6) / (r.b + 2 * v), (h - 6) / (r.h + 2 * v), 1.1);
    c.translate(b / 2, h / 2); c.scale(s, s); c.translate(-(r.x + r.b / 2), -(r.y + r.h / 2)); teil(c, t);
}
// Halter über Kugel oder Kiste: hält sie bis zum Start fest, offen = losgelassen
var KRALLE = { kugel: 1, eisen: 1, kiste: 1 };
function halter(c, t, offen) {
    if (t.typ === "ballon") {      // Ballon hängt an einer Klammer unter sich
        c.save(); c.translate(t.x, t.y + MASS.ballon.r + 32); [-1, 1].forEach(function (s) { c.save(); c.rotate(s * (offen ? 0.6 : 0.12)); strich(c, "#4a5d70", 6, [[0, 12], [s * 4, -6]]); strich(c, "#dfe8ef", 2.4, [[0, 12], [s * 4, -6]]); c.restore(); });
        rund(c, -12, 10, 24, 10, 4); voll(c, lin(c, 0, 10, 0, 20, ["#f4f8fb", "#8fa2b3"]), "#4a5d70", 2); c.restore(); return;
    }
    if (!KRALLE[t.typ] || t.geladen) return;
    var r = t.typ === "kiste" ? MASS.kiste.b / 2 : MASS.kugel.r, a = offen ? 0.55 : 0;
    c.save(); c.translate(t.x, t.y - r - 7); strich(c, "#4a5d70", 5, [[0, -9], [0, 0]]);
    [-1, 1].forEach(function (s) { c.save(); c.rotate(-s * a); [[6, "#4a5d70"], [2.6, "#dfe8ef"]].forEach(function (k) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * (r + 6), 0, s * (r + 3), r); c.lineWidth = k[0]; c.strokeStyle = k[1]; c.lineCap = "round"; c.stroke(); }); c.restore(); });
    rund(c, -11, -17, 22, 11, 4); voll(c, lin(c, 0, -17, 0, -6, ["#f4f8fb", "#8fa2b3"]), "#4a5d70", 2); c.restore();
}

/* ── Werkstatt als Kulisse: hell und blass, damit die Teile vorn stehen ── */
function kulisse(c) {
    var B = P.B, H = P.H, Y = P.BODEN, x, y;
    c.fillStyle = lin(c, 0, 0, 0, Y, ["#fff8e6", "#fdeccb"]); c.fillRect(0, 0, B, H);
    c.fillStyle = "rgba(190,130,60,0.10)"; for (x = 0; x < B; x += 125) c.fillRect(x, 0, 2, Y);      // Bretterwand
    c.fillStyle = "rgba(170,115,55,0.2)"; for (x = 25; x < B; x += 50) for (y = 25; y < Y - 30; y += 50) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
    // Blasse Werkzeuge an der Lochwand
    c.save(); c.globalAlpha = 0.13; c.fillStyle = c.strokeStyle = "#8a5a22"; c.lineCap = "round";
    c.lineWidth = 9; c.beginPath(); c.moveTo(905, 60); c.lineTo(905, 135); c.stroke(); rund(c, 875, 42, 60, 22, 6); c.fill();       // Hammer
    c.lineWidth = 11; c.beginPath(); c.arc(955, 66, 15, 2.2, 7.2); c.moveTo(955, 82); c.lineTo(955, 140); c.stroke();               // Schlüssel
    c.restore();
    var g = c.createLinearGradient(0, 0, 620, 520); g.addColorStop(0, "rgba(255,255,255,0.75)"); g.addColorStop(1, "rgba(255,255,255,0)");       // Sonnenlicht
    c.fillStyle = g; c.beginPath(); c.moveTo(40, 0); c.lineTo(330, 0); c.lineTo(720, Y); c.lineTo(330, Y); c.fill();
    c.fillStyle = lin(c, 0, Y - 60, 0, Y, ["rgba(150,90,30,0)", "rgba(150,90,30,0.16)"]); c.fillRect(0, Y - 60, B, 60);
    c.fillStyle = lin(c, 0, Y, 0, H, ["#d59a5b", "#a86a30"]); c.fillRect(0, Y, B, H - Y);
    c.fillStyle = "rgba(90,50,15,0.4)"; for (x = 90; x < B; x += 160) c.fillRect(x, Y + 3, 2.5, H);
    c.fillStyle = "#ffdca6"; c.fillRect(0, Y, B, 4); c.fillStyle = "#6e4118"; c.fillRect(0, Y - 1.500, B, 2.4);
}
var fertigBild = null;
function hintergrund(c, breite, hoehe) {       // Kulisse nur einmal je Größe zeichnen
    if (!breite) { kulisse(c); return; }
    if (!fertigBild || fertigBild.width !== breite || fertigBild.height !== hoehe) { fertigBild = document.createElement("canvas"); fertigBild.width = breite; fertigBild.height = hoehe; var k = fertigBild.getContext("2d"); k.scale(breite / P.B, hoehe / P.H); kulisse(k); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fertigBild, 0, 0); c.restore();
}
// Luftstrom vor dem Ventilator
function wind(c, o, zeit, blass) {
    var m = MASS.ventilator; c.save(); c.translate(o.x, o.y); c.rotate((o.dreh || 0) * RAD); c.lineCap = "round";
    for (var i = 0; i < 11; i++) {
        var y = ((i * 37) % 84) - 42, s = ((zeit * 260 + i * 97) % m.weite), l = 40, a = (blass || 0.75) * Math.min(1, s / 40) * (1 - s / m.weite);
        c.beginPath(); c.moveTo(m.b / 2 + s, y); c.bezierCurveTo(m.b / 2 + s + 14, y - 6, m.b / 2 + s + 26, y + 6, m.b / 2 + s + l, y);
        c.globalAlpha = a; c.lineWidth = 3.6; c.strokeStyle = "#1599a8"; c.stroke();
    }
    c.restore();
}
root.TueftelBild = { merkeZaehne: merkeZaehne, teil: teil, rahmen: rahmen, symbol: symbol, leinwand: leinwand, halter: halter, wasser: wasser, strahl: strahl, leitung: leitung, fetzen: fetzen, hintergrund: hintergrund, wind: wind, rund: rund, lin: lin, rad: rad, strich: strich, TINTE: TINTE, schatten: function (m) { schattenMass = m; } };
})(typeof self !== "undefined" ? self : this);
