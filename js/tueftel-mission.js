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
    },
    kueken: function (c, f, t) {
        himmel(c, "#fff0b8", "#ffe08a"); el(c, 0, 110, 135, 52, "#7cc66b");
        for (var i = 0; i < 9; i++) weg(c, "M" + (-62 + i * 14) + " 74 q" + (i % 2 ? 14 : -10) + "-16 " + (i % 2 ? 26 : 8) + "-14", null, i % 2 ? "#b9853f" : "#d9a957", 6);
        var y = mix(26, -10, f), w = f < 0.05 ? Math.sin(t * 9) * (t % 2 < 0.7 ? 3 : 0) : 0;
        if (f > 0.05) { el(c, 0, y + 20, 30, 30, "#a87400"); el(c, 0, y + 20, 27.5, 27.5, "#ffd23f"); el(c, 0, y - 12, 25, 24, "#a87400"); el(c, 0, y - 12, 22.5, 21.5, "#ffdc5c"); el(c, -9, y - 15, 3.6, 5, "#3a2a10"); el(c, 9, y - 15, 3.6, 5, "#3a2a10"); el(c, -10, y - 17, 1.3, 1.8, "#fff"); el(c, 8, y - 17, 1.3, 1.8, "#fff"); weg(c, "M-7 " + (y - 7) + " L0 " + (y - 11) + " L7 " + (y - 7) + " L0 " + (y + 1) + "Z", "#ff8a1f", "#a34d00", 2); var fl = Math.sin(t * 10) * 7; weg(c, "M-26 " + (y + 14) + " q-20 " + (-8 + fl) + "-22 8 q12 8 22 6Z M26 " + (y + 14) + " q20 " + (-8 + fl) + " 22 8 q-12 8-22 6Z", "#ffc21f", "#a87400", 2); }
        c.save(); c.translate(0, 46); c.rotate(w * 0.03); weg(c, "M-36 0 L-24-9 L-12 2 L0-9 L12 2 L24-9 L36 0 C36 26 20 38 0 38 C-20 38-36 26-36 0Z", "#fffaf0", "#8c7a5c"); el(c, -16, 16, 4, 4, "#e9d9b8"); el(c, 10, 22, 5, 5, "#e9d9b8"); c.restore();
        c.save(); c.translate(f * 6, mix(46, -2, f) - f * 34); c.rotate(w * 0.03 + f * 0.25 + Math.sin(t * 3) * 0.05 * f); if (f > 0.05) c.scale(0.72, 0.72); weg(c, "M-36 0 L-24-9 L-12 2 L0-9 L12 2 L24-9 L36 0 C34-34 18-56 0-56 C-18-56-34-34-36 0Z", "#fffaf0", "#8c7a5c"); el(c, 8, -30, 5, 5, "#e9d9b8"); el(c, -14, -20, 4, 4, "#e9d9b8"); c.restore();
    },
    ballon: function (c, f, t) {
        himmel(c, "#6cc0f5", "#fdf0d0"); el(c, -62, -48, 22, 9, "#fff"); el(c, -48, -55, 15, 10, "#fff"); el(c, 66, -8, 20, 8, "#fff"); el(c, 0, 128, 140, 56, "#6cc47c"); el(c, 60, 118, 70, 40, "#54ad68");
        var y = mix(10, -22, f) + Math.sin(t * 1.5) * 4 * f, x = Math.sin(t * 0.8) * 6 * f, b = mix(0.8, 1, f);
        if (f < 0.5) weg(c, "M-14 62 L-40 80 M14 62 L40 80", null, "#7a5a34", 2.500);
        c.save(); c.translate(x, y); weg(c, "M-15 38 L-11 52 M15 38 L11 52", null, "#7a5a34", 2.500);
        c.save(); c.translate(0, 38); c.scale(b, b); c.translate(0, -38); weg(c, "M0-62 C36-62 50-36 46-10 C42 14 20 28 15 38 L-15 38 C-20 28-42 14-46-10 C-50-36-36-62 0-62Z", "#e5484d", "#7d1220"); weg(c, "M0-62 C20-50 26-10 7 38 L-7 38 C-26-10-20-50 0-62Z", "#ffc93c"); weg(c, "M-32-50 C-52-20-26 18-12 38 L-15 38 C-20 28-42 14-46-10 C-48-28-42-42-32-50Z M32-50 C52-20 26 18 12 38 L15 38 C20 28 42 14 46-10 C48-28 42-42 32-50Z", "#3b8fd9"); weg(c, "M0-62 C36-62 50-36 46-10 C42 14 20 28 15 38 L-15 38 C-20 28-42 14-46-10 C-50-36-36-62 0-62Z", null, "#7d1220"); c.restore();
        if (f > 0.1) weg(c, "M-6 48 Q0 " + (22 + Math.sin(t * 20) * 4) + " 6 48Z", "#ff9d2e"); fips(c, 0, 50, 0.26, 1, t); weg(c, "M-15 52 H15 L12 74 H-12Z", "#b9793a", "#5e3614"); weg(c, "M-14 59 H14 M-13 66 H13", null, "#8a5424", 2); c.restore();
    },
    zug: function (c, f, t) {
        himmel(c, "#8fd3f7", "#eefbe0"); el(c, -50, 60, 90, 44, "#8ed08a"); el(c, 60, 66, 80, 44, "#74c07a"); c.fillStyle = "#8b7a68"; c.fillRect(-100, 66, 200, 40); for (var i = -7; i < 8; i++) { c.fillStyle = "#5f452d"; c.fillRect(i * 17 - (f * t * 40) % 17, 66, 9, 8); } weg(c, "M-100 64 H100", null, "#4a5560", 4);
        var ph = f * t * 5, z = Math.sin(t * 12) * 1.2 * f; c.save(); c.translate(-6, z);
        weg(c, "M-92 14 H-52 V52 H-92Z", "#3b8fd9", "#173a6e"); weg(c, "M-84 20 h11 v14 h-11Z M-69 20 h11 v14 h-11Z", "#fff6c8", "#173a6e", 2); weg(c, "M-52 46 H-40", null, "#2b3a4d", 5);
        weg(c, "M-40-24 H-2 V52 H-40Z", "#e5484d", "#7d1220"); weg(c, "M-46-32 H4 V-23 H-46Z", "#7d1220"); weg(c, "M-32-14 H-10 V12 H-32Z", "#bfe8ff", "#7d1220", 2); c.save(); c.beginPath(); c.rect(-31, -13, 20, 24); c.clip(); fips(c, -21, 6, 0.24, 1, t); c.restore();
        weg(c, "M-2 8 H52 Q62 8 62 22 V52 H-2Z", "#2fa36b", "#12553a"); weg(c, "M12 8 V52 M34 8 V52", null, "#ffc93c", 3); weg(c, "M36 8 V-10 H30 L34-22 H52 L56-10 H50 V8Z", "#2b3a4d"); el(c, 62, 24, 5, 6, "#ffe26b"); weg(c, "M58 52 L82 62 H58Z", "#2b3a4d");
        [[-80, 9], [-62, 9], [-26, 12], [6, 12], [36, 12]].forEach(function (r) { el(c, r[0], 64 - r[1] + 2, r[1], r[1], "#2b3a4d"); el(c, r[0], 64 - r[1] + 2, r[1] - 4, r[1] - 4, "#ffc93c"); c.save(); c.translate(r[0], 64 - r[1] + 2); c.rotate(ph); weg(c, "M" + (4 - r[1]) + " 0 H" + (r[1] - 4) + " M0 " + (4 - r[1]) + " V" + (r[1] - 4), null, "#7a5200", 2); c.restore(); }); c.restore();
        if (f > 0.1) [0, 1, 2].forEach(function (k) { var q = (t * 0.6 + k / 3) % 1; c.globalAlpha = (1 - q) * 0.95; el(c, 36 - q * 60, -26 - q * 44, 8 + q * 14, 7 + q * 11, "#fff"); c.globalAlpha = 1; });
        weg(c, "M84 64 V-10", null, "#4a5560", 5); weg(c, "M74-46 H94 V-8 H74Z", "#2b3a4d"); el(c, 84, -36, 6.5, 6.5, f > 0.5 ? "#5a3036" : "#ff5a5f"); el(c, 84, -18, 6.5, 6.5, f > 0.5 ? "#4be08a" : "#2c5a42");
    },
    wal: function (c, f, t) {
        himmel(c, "#7fd0f5", "#e3f7ff"); el(c, 58, -62, 16, 16, "#ffd84a"); el(c, -58, -58, 20, 8, "#fff"); c.fillStyle = "#3a86cf"; c.fillRect(-100, 26, 200, 80);
        var y = mix(20, 2, f) + Math.sin(t * 1.6) * 3;
        if (f > 0.05) [-1, 1].forEach(function (s) { for (var k = 0; k < 3; k++) { var q = (t * 0.9 + k / 3) % 1; el(c, -14 + s * q * 32, y - 34 - Math.sin(q * 3.14) * 44 * f, 6 - q * 2, 7 - q * 2, "#e9f8ff"); } }); if (f > 0.05) weg(c, "M-14 " + (y - 30) + " V" + (y - 30 - 34 * f), null, "#e9f8ff", 8);
        weg(c, "M46 " + (y + 14) + " C66 " + (y + 10) + " 68 " + (y - 8) + " 66 " + (y - 20) + " C54 " + (y - 30) + " 46 " + (y - 26) + " 46 " + (y - 30) + " C60 " + (y - 42) + " 70 " + (y - 34) + " 72 " + (y - 26) + " C78 " + (y - 38) + " 90 " + (y - 38) + " 96 " + (y - 28) + " C90 " + (y - 22) + " 82 " + (y - 22) + " 78 " + (y - 16) + " C82 " + (y + 14) + " 70 " + (y + 36) + " 40 " + (y + 42) + "Z", "#4b63b8", "#23306b");
        weg(c, "M-70 " + (y + 14) + " C-70 " + (y - 22) + "-40 " + (y - 32) + "-14 " + (y - 32) + " C26 " + (y - 32) + " 44 " + (y + 2) + " 60 " + (y + 14) + " C54 " + (y + 46) + " 10 " + (y + 52) + "-20 " + (y + 50) + " C-54 " + (y + 48) + "-70 " + (y + 36) + "-70 " + (y + 14) + "Z", "#5d78d3", "#23306b"); weg(c, "M-69 " + (y + 20) + " C-40 " + (y + 34) + " 0 " + (y + 32) + " 34 " + (y + 36) + " C10 " + (y + 50) + "-62 " + (y + 56) + "-69 " + (y + 20) + "Z", "#dfe8ff");
        if (f > 0.5) { el(c, -40, y + 4, 6, 7.5, "#1b2450"); el(c, -42, y + 1, 2.2, 2.8, "#fff"); weg(c, "M-64 " + (y + 21) + " Q-48 " + (y + 36) + "-30 " + (y + 25), null, "#23306b", 3); } else { weg(c, "M-48 " + (y + 4) + " q8 7 16 0", null, "#1b2450", 3.500); c.fillStyle = "#fff"; c.font = "800 24px sans-serif"; [0, 1, 2].forEach(function (k) { var q = (t * 0.4 + k / 3) % 1; c.globalAlpha = 1 - q; c.fillText("z", -46 + q * 20, y - 30 - q * 40); }); c.globalAlpha = 1; }
        weg(c, "M-110 " + (50 + Math.sin(t * 2) * 3) + " Q-80 38-50 50 T10 50 T70 50 T130 50 V110 H-110Z", "#2f74bd", "#a9d8ff");
    },
    schneemann: function (c, f, t) {
        himmel(c, "#7fa9dc", "#dbeaf8"); weg(c, "M-86 60 L-62 0 L-38 60Z M-80 34 L-62-20 L-44 34Z", "#3f8f6b", "#1f5a41", 2.500); weg(c, "M-70-2 L-62-20 L-54-2 Q-62 4-70-2Z", "#fff"); el(c, 0, 116, 140, 62, "#fff"); el(c, 0, 48, 37, 33, "#8aa0b8"); el(c, 0, 48, 35, 31, "#fff"); el(c, 0, 4, 28, 25, "#8aa0b8"); el(c, 0, 4, 26, 23, "#fff");
        weg(c, "M30 38 L62 " + (24 - f * 22 + Math.sin(t * 6) * 6 * f) + " M-32 38 L-60 30", null, "#7a4b22", 5); weg(c, "M-24 22 Q0 34 24 22 L22 31 Q0 42-22 31Z M10 28 L18 56 L8 58 L4 32Z", "#e5484d", "#7d1220", 2); el(c, -9, -3, 3.5, 4.5, "#2b3a4d"); el(c, 9, -3, 3.5, 4.5, "#2b3a4d"); weg(c, "M0 3 L22 8 L0 11Z", "#ff8a1f", "#a34d00", 2); weg(c, f > 0.5 ? "M-10 12 q9 8 17 2" : "M-9 17 q8-5 15 0", null, "#2b3a4d", 3); el(c, 0, 48, 3, 3, "#2b3a4d"); el(c, 0, 62, 3, 3, "#2b3a4d");
        c.save(); c.translate(mix(66, 0, f), mix(-66, -17, f) - Math.sin(f * 3.14) * 14); c.rotate(mix(0.7, -0.08, f)); weg(c, "M-17 0 V-28 H17 V0Z", "#2b3a4d", "#141d29"); weg(c, "M-17-9 H17 V0 H-17Z", "#ffc93c"); weg(c, "M-27-2 H27 V5 H-27Z", "#2b3a4d", "#141d29"); c.restore();
        for (var i = 0; i < 12; i++) { var q = (t * 0.12 + i * 0.37) % 1; el(c, -90 + (i * 53) % 180 + Math.sin(t + i) * 5, -100 + q * 190, 3, 3, "#fff"); }
    },
    burg: function (c, f, t) {
        himmel(c, "#9ad8f7", "#f3fbe6"); el(c, -64, -62, 20, 8, "#fff"); el(c, 0, 112, 140, 56, "#76c274"); var s = "#b9c0cc", r = "#59637a";
        weg(c, "M-72 70 V-20 h10 v8 h9 v-8 h10 v8 h9 v-8 h10 V70Z M24 70 V-20 h10 v8 h9 v-8 h10 v8 h9 v-8 h10 V70Z", s, r); weg(c, "M-30 70 V-2 h11 v8 h11 v-8 h16 v8 h11 v-8 h11 V70Z", "#ccd2dc", r); weg(c, "M-52 8 v14 M48 8 v14", null, r, 7);
        [-48, 48].forEach(function (x, k) { weg(c, "M" + x + "-20 V-62", null, r, 3); var w = Math.sin(t * 5 + k) * 4; weg(c, "M" + x + "-62 Q" + (x + 12) + " " + (-68 + w) + " " + (x + 26) + " " + (-54 + w) + " L" + x + "-46Z", k ? "#ffc93c" : "#e5484d", "#5a2b12", 2); });
        weg(c, "M-20 70 V36 Q0 14 20 36 V70Z", f > 0.4 ? "#ffe7a0" : "#3b2a1a", r); if (f > 0.4) { fips(c, 0, 54, 0.33, 1, t); }
        var h = f * 40; c.save(); c.beginPath(); c.moveTo(-20, 70); c.lineTo(-20, 36); c.quadraticCurveTo(0, 14, 20, 36); c.lineTo(20, 70); c.clip(); weg(c, "M-20 " + (72 - h) + " V" + (20 - h) + " H20 V" + (72 - h) + "Z", "#a8642b"); weg(c, "M-10 " + (72 - h) + " V" + (20 - h) + " M0 " + (72 - h) + " V" + (20 - h) + " M10 " + (72 - h) + " V" + (20 - h) + " M-20 " + (48 - h) + " H20 M-20 " + (62 - h) + " H20", null, "#5e3614", 3); c.restore(); weg(c, "M-24 70 H24 L40 104 H-40Z", "#d9b27a", "#7a5a34", 2.500);
    },
    kuchen: function (c, f, t) {
        himmel(c, f > 0.5 ? "#ffcf8f" : "#4a4378", f > 0.5 ? "#fff0d2" : "#7d72b5"); weg(c, "M-100-70 Q-50-40 0-66 T100-70", null, "#fff", 2); [-78, -48, -18, 14, 46, 76].forEach(function (x, i) { var y = [-62, -54, -58, -64, -58, -62][i]; weg(c, "M" + (x - 8) + " " + y + " h16 l-8 17Z", ["#e5484d", "#ffc93c", "#38a169", "#3b8fd9", "#8a4fd0", "#ff7eb6"][i]); });
        fips(c, 0, -6, 0.62, 1, t); el(c, 0, 92, 74, 12, "#d7dfe8"); weg(c, "M-54 56 H54 V88 Q0 100-54 88Z", "#f7b7cf", "#9a3f66"); weg(c, "M-54 56 H54 V64 q-9 14-18 0 q-9 12-18 0 q-9 15-18 0 q-9 12-18 0 q-9 14-18 0 q-9 12-18 0Z", "#fff", "#9a3f66", 2); weg(c, "M-54 80 Q0 92 54 80", null, "#e5484d", 4);
        [-36, -12, 12, 36].forEach(function (x, i) { weg(c, "M" + (x - 4) + " 56 V34 h8 V56Z", ["#3b8fd9", "#ffc93c", "#38a169", "#8a4fd0"][i], "#2b3a4d", 2); if (f > 0.1) { var w = Math.sin(t * 9 + i) * 1.5; c.globalAlpha = 0.35 * f; el(c, x, 24, 15, 17, "#ffe26b"); c.globalAlpha = 1; weg(c, "M" + x + " 34 Q" + (x - 8 + w) + " 26 " + (x + w) + " " + (34 - 19 * f) + " Q" + (x + 8 + w) + " 26 " + x + " 34Z", "#ff9d2e", "#c95500", 1.500); } else weg(c, "M" + x + " 34 v-5", null, "#2b3a4d", 2); });
    },
    roboter: function (c, f, t) {
        himmel(c, "#bfe3e0", "#eef7ea"); c.fillStyle = "#d9c39a"; c.fillRect(-100, 72, 200, 40); var h = Math.sin(t * 6) * 5 * f, a = Math.sin(t * 6) * 0.5 * f; c.save(); c.translate(h, -Math.abs(h)); 
        weg(c, "M-14 50 V76 M14 50 V76", null, "#59637a", 11); weg(c, "M-28 80 q0-10 12-10 h6 v10Z M28 80 q0-10-12-10 h-6 v10Z", "#e5484d", "#7d1220", 2.500);
        [-1, 1].forEach(function (s) { c.save(); c.translate(s * 32, 14); c.rotate(-s * (f * 1.9) + a); weg(c, "M0 0 V30", null, "#59637a", 9); el(c, 0, 34, 8.5, 8.5, "#7d1220"); el(c, 0, 34, 6.5, 6.5, "#e5484d"); c.restore(); });
        weg(c, "M-32 4 Q-32-2-26-2 H26 Q32-2 32 4 V52 H-32Z", root.TueftelBild.lin(c, -32, 0, 32, 0, ["#7fd0c4", "#4fa89b"]), "#1f5a52"); weg(c, "M-20 10 H20 V32 H-20Z", "#1f3f4d", "#1f5a52", 2); if (f > 0.5) weg(c, "M-16 21 h7 l4-8 l6 15 l4-7 h11", null, "#5dfc9b", 2.500); else weg(c, "M-16 21 H16", null, "#4d6b78", 2.500); [-14, 0, 14].forEach(function (x, i) { el(c, x, 42, 4, 4, f > 0.5 ? ["#ffc93c", "#e5484d", "#3b8fd9"][(i + Math.floor(t * 4)) % 3] : "#3a7a70"); });
        c.save(); c.translate(0, -4); c.rotate(f > 0.5 ? a * 0.25 : 0.14); weg(c, "M-28-44 Q-28-50-22-50 H22 Q28-50 28-44 V-6 Q28 0 22 0 H-22 Q-28 0-28-6Z", root.TueftelBild.lin(c, -28, 0, 28, 0, ["#9be0d5", "#62b9ac"]), "#1f5a52"); weg(c, "M0-50 V-64", null, "#1f5a52", 4); el(c, 0, -68, 6.5, 6.5, f > 0.5 ? "#ffd84a" : "#8d99a6"); if (f > 0.5) { el(c, -12, -29, 8, 8, "#fff"); el(c, 12, -29, 8, 8, "#fff"); el(c, -11, -28, 4, 4.500, "#1f3f4d"); el(c, 13, -28, 4, 4.500, "#1f3f4d"); weg(c, "M-12-14 Q0-3 12-14Z", "#fff", "#1f5a52", 2.500); } else weg(c, "M-19-28 h14 M5-28 h14 M-9-12 h18", null, "#1f5a52", 4); c.restore(); c.restore();
        if (f > 0.5) [[-70, 0], [64, 0.5], [-52, 0.7]].forEach(function (p) { var q = (t * 0.5 + p[1]) % 1; c.globalAlpha = 1 - q; weg(c, "M" + p[0] + " " + (-10 - q * 50) + " v-20 l14-5 v20", null, "#8a4fd0", 3.500); el(c, p[0] - 4, -9 - q * 50, 6, 4.500, "#8a4fd0"); el(c, p[0] + 10, -14 - q * 50, 6, 4.500, "#8a4fd0"); c.globalAlpha = 1; });
    },
    karussell: function (c, f, t) {
        himmel(c, f > 0.5 ? "#ffd9a0" : "#a9bdd6", f > 0.5 ? "#fff4d6" : "#dfe6ee"); el(c, 0, 114, 140, 52, "#86c77e"); var w = f * t * 1.3 + 0.4, l = [0, 1, 2, 3, 4].map(function (i) { var a = w + i * 6.283 / 5; return { x: Math.sin(a) * 56, z: Math.cos(a), h: Math.sin(t * 3 + i * 2) * 6 * f, i: i }; }).sort(function (a, b) { return a.z - b.z; });
        el(c, 0, 72, 78, 15, "#7a4b22"); el(c, 0, 68, 78, 15, "#f0b35c"); 
        function tier(o) { var s = 0.74 + o.z * 0.2, y = 40 + o.z * 8 + o.h, farbe = ["#fff", "#c98a5a", "#9aa7bd", "#ffb3cf", "#ffe08a"][o.i]; weg(c, "M" + o.x + "-22 V" + (66 + o.z * 8), null, "#ffc93c", 3.500); c.save(); c.translate(o.x, y); c.scale(s, s); weg(c, "M-9 8 l-5 14 M-3 9 l-1 14 M8 8 l7 12 M12 6 l10 8", null, "#5a4632", 4.500); weg(c, "M-18-2 Q-26 2-24 14", null, "#7a4b22", 5); weg(c, "M-18 4 Q-20-10-6-9 H8 L14-26 Q18-32 26-24 L33-15 L28-10 L20-12 L18 6 Q12 12-4 11 Q-16 12-18 4Z", farbe, "#5a4632", 2.500); el(c, 22, -20, 2, 2.500, "#2b3a4d"); weg(c, "M-7-9 H8 V0 H-7Z", ["#e5484d", "#3b8fd9", "#ffc93c", "#8a4fd0", "#38a169"][o.i]); c.restore(); }
        l.filter(function (o) { return o.z < 0; }).forEach(tier); weg(c, "M-9-22 H9 V70 H-9Z", root.TueftelBild.lin(c, -9, 0, 9, 0, ["#fff", "#d6c6e8"]), "#6b4a8a", 2.500); l.filter(function (o) { return o.z >= 0; }).forEach(tier);
        for (var i = 0; i < 8; i++) weg(c, "M0-72 L" + (-80 + i * 20) + "-26 H" + (-60 + i * 20) + "Z", i % 2 ? "#fff" : "#e5484d"); weg(c, "M0-72 L-80-26 H80Z", null, "#7d1220"); for (i = 0; i < 9; i++) { el(c, -76 + i * 19, -21, 6, 6, "#7d1220"); el(c, -76 + i * 19, -21, 4.500, 4.500, f > 0.5 ? ((i + Math.floor(t * 5)) % 2 ? "#fff6b0" : "#ffc93c") : "#8d99a6"); } weg(c, "M0-72 V-88 L16-82 L0-77", "#ffc93c", "#7d1220", 2.500);
    },
    riesenrad: function (c, f, t) {
        himmel(c, "#1a2150", "#5a4a92"); [[-80, -60], [-86, 10], [84, -66], [88, -4], [-62, -86], [66, -88]].forEach(function (s) { stern(c, s[0], s[1], 4, "#ffeaa8"); }); el(c, 0, 116, 140, 44, "#2c3560");
        weg(c, "M0-8 L-34 82 M0-8 L34 82", null, "#8f9bc0", 8); c.save(); c.translate(0, -8); var w = f * t * 0.5; for (var i = 0; i < 8; i++) { var a = w + i * 0.7854; weg(c, "M0 0 L" + Math.cos(a) * 62 + " " + Math.sin(a) * 62, null, f > 0.5 ? "#ffd84a" : "#6f7bab", 3); } [62, 34].forEach(function (r) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.lineWidth = r > 40 ? 6 : 3; c.strokeStyle = f > 0.5 ? "#ff7eb6" : "#6f7bab"; c.stroke(); });
        if (f > 0.5) for (i = 0; i < 24; i++) { var b = w + i * 0.2618; el(c, Math.cos(b) * 62, Math.sin(b) * 62, 3.6, 3.6, (i + Math.floor(t * 4)) % 2 ? "#fff" : "#ffe26b"); } el(c, 0, 0, 10, 10, f > 0.5 ? "#ffc93c" : "#8f9bc0");
        for (i = 0; i < 8; i++) { var g = w + i * 0.7854, x = Math.cos(g) * 62, y = Math.sin(g) * 62; weg(c, "M" + (x - 11) + " " + (y + 5) + " H" + (x + 11) + " L" + (x + 8) + " " + (y + 18) + " H" + (x - 8) + "Z M" + (x - 12) + " " + (y + 5) + " Q" + x + " " + (y - 12) + " " + (x + 12) + " " + (y + 5) + "Z", ["#e5484d", "#ffc93c", "#38a169", "#3b8fd9"][i % 4], "#1a2150", 2); } c.restore();
        weg(c, "M-44 84 H44 V96 H-44Z", "#8a5a22", "#3b2410", 2.500); fips(c, -66, 74, 0.36, 1, t);
        if (f > 0.6) [[-60, -50, "#5fe0c8", 0], [64, -40, "#ff9d2e", 0.5]].forEach(function (p) { var q = (t * 0.7 + p[3]) % 1; for (var k = 0; k < 10; k++) { var a = k * 0.6283; c.globalAlpha = 1 - q; el(c, p[0] + Math.cos(a) * q * 26, p[1] + Math.sin(a) * q * 26, 2.5, 2.5, p[2]); } c.globalAlpha = 1; });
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
var api = { szene: szene, fenster: fenster, fips: fips, AUFTRAEGE: AUFTRAEGE, BILDER: Object.keys(SZENEN) };
if (typeof module === "object" && module.exports) module.exports = api; else root.TueftelMission = api;
})(typeof self !== "undefined" ? self : this);
