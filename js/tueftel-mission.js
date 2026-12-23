/* ============================================================
   tueftel-mission.js — Bilder der Missionen und Aufträge im freien Bauen
   szene(c, art, f, zeit): Kreis mit Radius 100 um (0,0).
   f = 0 vor dem Klingeln, 1 danach; zeit in Sekunden für kleine Bewegungen.
   ============================================================ */
(function (root) {
"use strict";
function el(c, x, y, a, b, farbe, w) { c.beginPath(); c.ellipse(x, y, a, b, w || 0, 0, 7); c.fillStyle = farbe; c.fill(); }
function weg(c, d, farbe, rand, dick) { var p = new root.Path2D(d); if (farbe) { c.fillStyle = farbe; c.fill(p); } if (rand) { c.strokeStyle = rand; c.lineWidth = dick || 3; c.lineCap = c.lineJoin = "round"; c.stroke(p); } }
function himmel(c, a, b) { c.fillStyle = root.TueftelBild.lin(c, 0, -100, 0, 100, [a, b]); c.fillRect(-100, -100, 200, 200); }
function mix(a, b, f) { return a + (b - a) * f; }
function stern(c, x, y, r, farbe) { c.beginPath(); for (var i = 0; i < 10; i++) { var w = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + q * Math.cos(w), y + q * Math.sin(w)); } c.closePath(); c.fillStyle = farbe; c.fill(); }

// Fuchs Fips, das Maskottchen. wach 0…1, froh = lachender Mund
function fips(c, x, y, s, wach, zeit) {
    c.save(); c.translate(x, y); c.scale(s, s);
    weg(c, "M-46-18 L-50-66 L-14-42Z", "#ef7d2d", "#8f3f0c"); weg(c, "M46-18 L50-66 L14-42Z", "#ef7d2d", "#8f3f0c");
    weg(c, "M-41-26 L-43-53 L-22-39Z", "#5a2b12"); weg(c, "M41-26 L43-53 L22-39Z", "#5a2b12");
    weg(c, "M0-48 C40-48 56-20 52 4 C46 30 16 46 0 48 C-16 46-46 30-52 4 C-56-20-40-48 0-48Z", root.TueftelBild.lin(c, 0, -48, 0, 48, ["#ffa24f", "#ee7424"]), "#8f3f0c");
    weg(c, "M-51 2 C-34-4-16 6 0 16 C16 6 34-4 51 2 C45 30 16 45 0 47 C-16 45-45 30-51 2Z", "#fff5e6");
    var zwinker = wach > 0.6 && (zeit % 4) > 3.85;
    if (wach > 0.6 && !zwinker) { [-21, 21].forEach(function (a) { el(c, a, -7, 7.5, 9.5, "#3a1f10"); el(c, a - 2.5, -10.5, 2.8, 3.4, "#fff"); }); }
    else weg(c, "M-30-6 Q-21 3-12-6 M12-6 Q21 3 30-6", null, "#3a1f10", 4);
    el(c, 0, 15, 7.5, 5.5, "#3a1f10"); el(c, -2, 13, 2.4, 1.5, "rgba(255,255,255,.7)");
    if (wach > 0.6) { weg(c, "M-13 25 Q0 41 13 25Z", "#b5323a", "#3a1f10", 3); el(c, -35, 10, 7, 4.5, "rgba(255,120,90,.5)"); el(c, 35, 10, 7, 4.5, "rgba(255,120,90,.5)"); }
    else weg(c, "M-8 27 Q0 32 8 27", null, "#3a1f10", 3);
    c.restore();
}
var SZENEN = {
    fuchs: function (c, f, t) {
        himmel(c, f > 0.5 ? "#9fdcff" : "#38447c", f > 0.5 ? "#fff0c2" : "#6f6fae");
        if (f > 0.5) { el(c, 58, -58, 19 + Math.sin(t * 3), 19 + Math.sin(t * 3), "#ffd84a"); } else { el(c, 56, -58, 17, 17, "#fff3c4"); el(c, 48, -62, 15, 15, "#424c84"); }
        weg(c, "M-90 40 Q-90-10-60-10 L60-10 Q90-10 90 40Z", "#fff", "#8793b8");
        fips(c, 0, mix(8, -8, f) + Math.sin(t * 2) * 1.500, 0.95, f, t);
        weg(c, "M-110 " + mix(38, 48, f) + " Q-50 " + mix(20, 36, f) + " 0 " + mix(36, 46, f) + " T110 " + mix(34, 46, f) + " L110 110 L-110 110Z", "#4f86ea", "#2450a5"); for (var i = -70; i < 90; i += 35) stern(c, i, 74, 8, "#ffe08a");
        if (f < 0.5) { c.fillStyle = "#fff"; c.font = "800 26px sans-serif"; [0, 1, 2].forEach(function (k) { var q = (t * 0.4 + k / 3) % 1; c.globalAlpha = 1 - q; c.fillText("z", 40 + q * 24, -30 - q * 46); }); c.globalAlpha = 1; }
    },
    turm: function (c, f, t) {
        himmel(c, "#26336b", "#6d78b8"); [[-70, -50], [-40, -78], [30, -82], [75, -40], [-80, -10]].forEach(function (s) { stern(c, s[0], s[1], 5, "#ffeaa8"); });
        if (f > 0.05) { c.save(); c.globalAlpha = 0.75 * f; c.translate(0, -42); c.rotate(Math.sin(t * 1.4) * 0.35); c.fillStyle = root.TueftelBild.rad(c, 0, 0, 5, 150, ["#fff6b8", "rgba(255,230,120,0)"]); [1, -1].forEach(function (s) { c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 160, -48); c.lineTo(s * 160, 34); c.fill(); }); c.restore(); }
        weg(c, "M-24 62 L-15-28 L15-28 L24 62Z", "#fff", "#40486e"); weg(c, "M-21 34 L-18 8 L18 8 L21 34Z", "#e5484d"); weg(c, "M-15.500-16 L-15-28 L15-28 L15.500-16Z", "#e5484d");
        weg(c, "M-13-30 h26 v-24 h-26Z", f > 0.5 ? "#fff3a0" : "#56608f", "#40486e"); weg(c, "M-19-54 L0-74 L19-54Z", "#e5484d", "#40486e"); weg(c, "M-21-29 h42", null, "#40486e", 5);
        weg(c, "M-110 70 Q-60 40 0 60 T110 62 L110 110 L-110 110Z", "#5a6377"); weg(c, "M-110 " + (84 + Math.sin(t * 2) * 3) + " Q-70 70-30 84 T50 84 T110 80 L110 110 L-110 110Z", "#2f6fc4", "#9cc8ff");
    },
    rakete: function (c, f, t) {
        himmel(c, "#5bb7f0", "#d8f3ff"); el(c, -60, -40, 24, 10, "#fff"); el(c, -45, -48, 16, 11, "#fff"); el(c, 62, 0, 22, 9, "#fff");
        el(c, 0, 118, 130, 50, "#57b36a"); var y = 14 - f * f * 62;
        if (f > 0.02) { var z = Math.sin(t * 40) * 5; weg(c, "M-13 " + (y + 42) + " Q0 " + (y + 88 + z) + " 13 " + (y + 42) + "Z", "#ff8a1f"); weg(c, "M-7 " + (y + 42) + " Q0 " + (y + 68 + z) + " 7 " + (y + 42) + "Z", "#ffe26b"); [-34, -12, 14, 36].forEach(function (x, i) { el(c, x * (0.6 + f * 0.7), 74 + i % 2 * 7, 17 * f + 6, 12 * f + 4, "rgba(255,255,255,.92)"); }); }
        c.save(); c.translate(0, y); weg(c, "M-18 16 L-38 44 L-16 38Z M18 16 L38 44 L16 38Z", "#e5484d", "#7d1220"); weg(c, "M0-62 C24-36 24 6 16 40 L-16 40 C-24 6-24-36 0-62Z", root.TueftelBild.lin(c, -20, 0, 20, 0, ["#fff", "#c9d7e4"]), "#45586a"); weg(c, "M0-62 C10-51 16-40 18.500-28 L-18.500-28 C-16-40-10-51 0-62Z", "#e5484d", "#7d1220"); el(c, 0, -8, 11, 11, "#45586a"); el(c, 0, -8, 8, 8, "#7fd4ff"); el(c, -3, -11, 2.5, 2.5, "#fff"); c.restore();
    },
    truhe: function (c, f, t) {
        himmel(c, "#3c6e78", "#8fc9b7"); el(c, 0, 105, 130, 48, "#f0cf8a"); var o = f * 34;
        if (f > 0.1) { c.save(); c.globalAlpha = f * 0.9; c.fillStyle = root.TueftelBild.rad(c, 0, -5, 5, 95, ["#fff6b0", "rgba(255,225,110,0)"]); c.fillRect(-100, -100, 200, 200); c.restore(); }
        weg(c, "M-52 " + (-6 - o) + " Q-52 " + (-46 - o) + " 0 " + (-46 - o) + " T52 " + (-6 - o) + "Z", "#a8642b", "#54300f"); weg(c, "M-8 " + (-6 - o) + " V" + (-45 - o) + " H8 V" + (-6 - o) + "Z", "#ffc93c", "#7a5200", 2);
        if (f > 0.1) { for (var i = 0; i < 9; i++) el(c, -40 + i * 10, -4 - (i % 3) * 7 * f, 9, 8, i % 2 ? "#ffd84a" : "#ffb91f"); el(c, 12, -20 * f, 8, 8, "#e5484d"); el(c, -18, -18 * f, 7, 7, "#3fc88a"); [[-60, -52], [62, -44], [0, -78]].forEach(function (s, k) { stern(c, s[0], s[1], (8 + 4 * Math.sin(t * 5 + k)) * f, "#fff"); }); }
        weg(c, "M-54-6 H54 V48 H-54Z", root.TueftelBild.lin(c, 0, -6, 0, 48, ["#c47a38", "#8f5222"]), "#54300f"); weg(c, "M-54 20 H54", null, "#54300f", 2); weg(c, "M-10-6 H10 V48 H-10Z", "#ffc93c", "#7a5200", 2); el(c, 0, 16, 6, 6, "#54300f");
    },
    blume: function (c, f, t) {
        himmel(c, "#a8e1ff", "#eefbe0"); el(c, 60, -60, 17, 17, "#ffd84a"); var w = Math.sin(t * 1.6) * 3 * f, y = mix(34, -26, f), x = mix(20, 0, f) + w;
        weg(c, "M0 62 Q" + mix(-4, -10, f) + " 20 " + x + " " + y, null, "#2f9a4e", 7); weg(c, "M-2 44 Q-40 40-44 " + mix(56, 16, f) + " Q-14 14-2 44Z M-2 38 Q34 34 40 " + mix(54, 8, f) + " Q12 8-2 38Z", "#4cc26c", "#1f7038", 2.500);
        var r = mix(9, 24, f); for (var i = 0; i < 7; i++) { var a = i * 6.283 / 7 + t * 0.15 * f; el(c, x + Math.cos(a) * r, y + Math.sin(a) * r, mix(5, 15, f), mix(5, 11, f), i % 2 ? "#ff7eb6" : "#ff9cca", a); } el(c, x, y, mix(7, 15, f), mix(7, 15, f), "#ffc93c");
        if (f > 0.6) weg(c, "M" + (x - 6) + " " + (y - 2) + " v2 M" + (x + 6) + " " + (y - 2) + " v2 M" + (x - 6) + " " + (y + 5) + " q6 6 12 0", null, "#6b4a00", 3);
        weg(c, "M-36 58 H36 L27 98 H-27Z", "#d9713d", "#7d3614"); weg(c, "M-41 52 H41 V66 H-41Z", "#ee8a54", "#7d3614");
    },
    drachen: function (c, f, t) {
        himmel(c, "#6cc0f5", "#e4f6ff"); el(c, 55, -65, 22, 9, "#fff"); el(c, -62, -20, 20, 8, "#fff"); el(c, -30, 122, 130, 56, "#6cc47c");
        var x = mix(38, 26, f) + Math.sin(t * 2) * 6 * f, y = mix(60, -34, f) + Math.cos(t * 3) * 4 * f; c.save(); c.translate(x, y); c.rotate(mix(1.3, 0.3, f) + Math.sin(t * 2.4) * 0.12 * f);
        weg(c, "M0 40 Q" + (12 * Math.sin(t * 5)) + " 54 0 66 T0 88", null, "#8a4fd0", 3); [54, 72].forEach(function (k) { weg(c, "M0 " + k + " l-9-5 v10Z M0 " + k + " l9-5 v10Z", "#ffc93c"); });
        weg(c, "M0-40 L26-4 L0 40 L-26-4Z", "#e5484d", "#7d1220"); weg(c, "M0-40 L26-4 L0-4Z M0 40 L-26-4 L0-4Z", "#ffc93c"); weg(c, "M0-40 V40 M-26-4 H26", null, "#7d1220", 2.500); c.restore();
        weg(c, "M-58 52 Q-20 " + mix(80, 20, f) + " " + x + " " + y, null, "#45586a", 1.800); fips(c, -60, 50, 0.52, 1, t);
    },
    katze: function (c, f, t) {
        himmel(c, "#ffe3b8", "#ffcf9a"); el(c, 0, 104, 130, 42, "#c98a5a");
        c.save(); c.translate(-12, 0); weg(c, "M34 58 Q74 52 64 " + (18 + Math.sin(t * 4) * 10 * f), null, "#7f8ba3", 12); el(c, 0, 48, 38, 32, "#93a0b8"); var y = mix(4, -8, f);
        weg(c, "M-36 " + (y - 8) + " L-36 " + (y - 50) + " L-10 " + (y - 32) + "Z M36 " + (y - 8) + " L36 " + (y - 50) + " L10 " + (y - 32) + "Z", "#93a0b8", "#4a5570"); el(c, 0, y, 40, 33, "#4a5570"); el(c, 0, y, 38, 31, "#a9b5ca");
        if (f > 0.5) weg(c, "M-24 " + (y - 3) + " q8-9 16 0 M8 " + (y - 3) + " q8-9 16 0", null, "#2b3a4d", 4); else { el(c, -16, y - 3, 6, 8, "#2b3a4d"); el(c, 16, y - 3, 6, 8, "#2b3a4d"); el(c, -18, y - 6, 2, 3, "#fff"); el(c, 14, y - 6, 2, 3, "#fff"); }
        el(c, 0, y + 9, 5, 3.5, "#e07a90"); weg(c, f > 0.5 ? "M-10 " + (y + 14) + " q5 7 10 0 q5 7 10 0" : "M-7 " + (y + 20) + " q7-6 14 0", null, "#2b3a4d", 3); weg(c, "M-28 " + (y + 8) + " h-20 M-27 " + (y + 14) + " l-18 6 M28 " + (y + 8) + " h20 M27 " + (y + 14) + " l18 6", null, "#4a5570", 2); c.restore();
        if (f > 0.05) { for (var i = 0; i < 6; i++) el(c, 40 + (i % 3) * 12, 72 - Math.floor(i / 3) * 7 * f, 8, 5, "#b5642f"); } weg(c, "M26 74 H80 L72 94 H34Z", "#3a6fe0", "#152e70");
        if (f > 0.6) [0, 1].forEach(function (k) { var q = (t * 0.5 + k / 2) % 1, hx = 44 + k * 22, hy = -20 - q * 50; c.globalAlpha = 1 - q; weg(c, "M" + hx + " " + hy + " c-14-14-22 4 0 18 c22-14 14-32 0-18Z", "#ff5a7e"); c.globalAlpha = 1; });
    },
    feuerwerk: function (c, f, t) {
        himmel(c, "#141b45", "#46407f"); [[-80, -30], [-20, -85], [80, -70], [50, -20]].forEach(function (s) { stern(c, s[0], s[1], 3.5, "#ffeaa8"); });
        if (f > 0.05) [[-42, -42, "#ff6b81", 0], [38, -52, "#ffd84a", 0.35], [0, -12, "#5fe0c8", 0.7]].forEach(function (p) { var q = (t * 0.7 + p[3]) % 1, r = 8 + q * 40; for (var i = 0; i < 14; i++) { var a = i * 6.283 / 14; c.globalAlpha = f * (1 - q); root.TueftelBild.strich(c, p[2], 4, [[p[0] + Math.cos(a) * r * 0.6, p[1] + Math.sin(a) * r * 0.6], [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r + q * 8]]); } c.globalAlpha = 1; });
        weg(c, "M-110 110 V50 h28 v-22 h24 v30 h16 v-14 l16-16 l16 16 v14 h22 v-24 h26 v34 h30 V110Z", "#1b1f3f"); [[-74, 38], [-74, 56], [-22, 62], [6, 62], [46, 46], [46, 64], [80, 72], [-94, 70]].forEach(function (p) { c.fillStyle = f > 0.3 ? "#ffd84a" : "#40467a"; c.fillRect(p[0], p[1], 8, 9); });
        fips(c, 0, 82, 0.5, 1, t);
    }
};
function szene(c, art, f, zeit) { if (SZENEN[art]) SZENEN[art](c, Math.max(0, Math.min(1, f)), zeit || 0); }
// Rundes Bullauge an der Werkstattwand, mit Kabel zur Glocke
function fenster(c, x, y, r, art, f, zeit, glocke) {
    if (glocke) {
        [[7, "#6b7c8e"], [3.5, f > 0 ? "#ffc93c" : "#c8d3dd"]].forEach(function (k) { c.beginPath(); c.moveTo(glocke.x, glocke.y - 4); c.bezierCurveTo(glocke.x, glocke.y - 46, x, (y + glocke.y) / 2, x, y); c.lineWidth = k[0]; c.strokeStyle = k[1]; c.lineCap = "round"; c.stroke(); });
    }
    c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.save(); c.clip(); c.scale(r / 100, r / 100); szene(c, art, f, zeit); c.restore();
    c.beginPath(); c.arc(0, 0, r + 3, 0, 7); c.lineWidth = 11; c.strokeStyle = "#8a5a22"; c.stroke(); c.lineWidth = 6; c.strokeStyle = f > 0 ? "#ffd84a" : "#f0c07a"; c.stroke(); c.restore();
}

/* ── Aufträge im freien Bauen: w = fertiger Lauf aus tueftel-physik.js ── */
function typen(w, t) { return w.teile.filter(function (o) { return o.typ === t; }); }
var AUFTRAEGE = [
    { id: "domino5", text: "Lass 5 Dominosteine umfallen.", geschafft: function (w) { return typen(w, "domino").filter(function (o) { return Math.abs(o.koerper.getAngle()) > 0.8; }).length >= 5; } },
    { id: "feder2", text: "Lass eine Kugel über zwei Federn hüpfen.", geschafft: function (w) { return typen(w, "feder").filter(function (o) { return o.benutzt; }).length >= 2 && typen(w, "kugel").length === 1; } },
    { id: "schweben", text: "Lass eine Kugel in der Luft schweben.", geschafft: function (w) { return typen(w, "kugel").some(function (o) { if (!o.imWind || w.ruhig < 0.3 || o.draussen || o.koerper.getPosition().y > 4.4) return false; for (var k = o.koerper.getContactList(); k; k = k.next) if (k.contact.isTouching()) return false; return Math.abs(o.koerper.getLinearVelocity().y) < 0.2; }); } },
    { id: "hinauf", text: "Lass die Glocke klingeln. Alle Kugeln starten tiefer als die Glocke!", geschafft: function (w) { var g = typen(w, "glocke"), k = typen(w, "kugel"); return w.gewonnen && g.length === 1 && k.length > 0 && k.every(function (o) { return o.teil.y > g[0].teil.y + 90; }); } },
    { id: "zwei", text: "Lass zwei Glocken mit nur einer Kugel klingeln.", geschafft: function (w) { return typen(w, "kugel").length === 1 && typen(w, "glocke").filter(function (o) { return o.klang !== undefined; }).length >= 2; } },
    { id: "alle", text: "Bau eine Maschine, in der Rampe, Domino, Feder, Wippe und Ventilator mitmachen.", geschafft: function (w) { return w.gewonnen && ["rampe", "domino", "feder", "wippe", "ventilator"].every(function (t) { return typen(w, t).some(function (o) { return o.benutzt; }); }); } }
];
var api = { szene: szene, fenster: fenster, fips: fips, AUFTRAEGE: AUFTRAEGE };
if (typeof module === "object" && module.exports) module.exports = api; else root.TueftelMission = api;
})(typeof self !== "undefined" ? self : this);
