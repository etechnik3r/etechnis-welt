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
    monster: function (c, f, t) {      // Krümelmaul bekommt einen Keks
        himmel(c, "#ffe3b8", "#ffc8a2"); weg(c, "M-110 66 H110 V110 H-110Z", "#b5703c"); weg(c, "M-110 66 H110", null, "#6b3f12", 4); var k = f > 0.5 ? Math.abs(Math.sin(t * 7)) * 8 : 0;
        weg(c, "M-56 72 Q-66-52 0-56 Q66-52 56 72Z", "#8a6be0", "#3c2580", 4); [[-52, -26], [-30, -50], [0, -60], [30, -50], [52, -26]].forEach(function (p) { el(c, p[0], p[1], 10, 10, "#a98cf2"); });
        [-1, 1].forEach(function (s) { el(c, s * 19, -26, 15, 16, "#fff"); el(c, s * 19 + mix(5, 0, f), mix(-18, -26, f), 6, 7, "#2b1a55"); weg(c, "M" + s * 54 + " 30 Q" + s * 78 + " " + mix(50, 10, f) + " " + s * 66 + " " + mix(66, -10, f), null, "#8a6be0", 13); });
        if (f > 0.5) { weg(c, "M-34 8 Q0 -2 34 8 Q30 " + (52 - k) + " 0 " + (54 - k) + " Q-30 " + (52 - k) + "-34 8Z", "#5c1530", "#3c2580", 3); el(c, 0, 18, 20, 15, "#d9964e"); [[-8, 14], [6, 12], [2, 23], [-6, 24], [11, 21]].forEach(function (p) { el(c, p[0], p[1], 3, 3, "#5a2e10"); }); [[-70, 20], [66, 30], [-60, 44], [74, 6]].forEach(function (p, i) { el(c, p[0], p[1] + Math.sin(t * 6 + i) * 6, 4, 4, "#d9964e"); }); }
        else { weg(c, "M-22 30 Q0 14 22 30", null, "#3c2580", 5); el(c, 0, 80, 40, 10, "#fff"); el(c, 0, 78, 30, 6, "#dfe8ef"); }
    },
    maulwurf: function (c, f, t) {      // Der Maulwurf kommt aus dem Hügel
        himmel(c, "#9fdcff", "#eefbe0"); el(c, 58, -58, 18, 18, "#ffd84a"); el(c, -56, -54, 22, 9, "#fff"); el(c, 0, 112, 140, 62, "#63b957"); var y = mix(62, 0, f) + Math.sin(t * 3) * 2 * f;
        el(c, 0, 58, 34, 10, "#3a200c"); c.save(); c.beginPath(); c.rect(-100, -100, 200, 160); c.clip();
        weg(c, "M-32 " + (y + 80) + " Q-40 " + (y - 32) + " 0 " + (y - 34) + " Q40 " + (y - 32) + " 32 " + (y + 80) + "Z", "#54506b", "#26233a", 3.5); el(c, 0, y + 6, 20, 15, "#8d88a8"); el(c, 0, y - 2, 8, 6, "#ff8fa8");
        [-1, 1].forEach(function (s) { c.beginPath(); c.arc(s * 14, y - 13, 10, 0, 7); c.fillStyle = "#e8f7ff"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#e5484d"; c.stroke(); el(c, s * 14, y - 12, 3.4, 4, "#17212e"); weg(c, "M" + s * 30 + " " + (y + 26) + " Q" + s * 52 + " " + (y + 20 - 20 * f) + " " + s * 54 + " " + (y + 8 - 24 * f + Math.sin(t * 6 + s) * 5 * f), null, "#54506b", 11); el(c, s * 54, y + 6 - 24 * f + Math.sin(t * 6 + s) * 5 * f, 9, 8, "#ffb3c0"); });
        weg(c, "M-10 " + (y + 12) + " Q0 " + (y + 21) + " 10 " + (y + 12), null, "#26233a", 3); c.restore();
        weg(c, "M-74 82 Q-52 52-30 60 Q0 74 30 60 Q52 52 74 82Z", "#8a5a30", "#4b2b10", 3.5); [[-46, 72], [-14, 76], [22, 74], [48, 72]].forEach(function (p) { el(c, p[0], p[1], 5, 3.5, "#6b431f"); }); [[-78, 70], [80, 74]].forEach(function (p, i) { weg(c, "M" + p[0] + " 90 V" + p[1], null, "#2f8a4a", 4); el(c, p[0], p[1], 9, 9, i ? "#ff7ac0" : "#ffc93c"); el(c, p[0], p[1], 4, 4, "#fff"); });
    },
    elefant: function (c, f, t) {      // Der Elefant duscht
        himmel(c, "#8fd8f2", "#fff2cf"); el(c, 0, 116, 140, 48, "#e9c37a"); el(c, 6, 78, 66, 12, "#58b8e6"); var i, q;
        if (f > 0.3) for (i = 0; i < 16; i++) { q = (t * 0.8 + i / 16) % 1; el(c, -52 + (i % 8 - 1.5) * 22 * q, -62 - Math.sin(q * 3.1) * 24 + q * q * 90, 5, 7, "#2f9ad6"); }
        el(c, 26, 24, 46, 38, "#8fa2c4"); weg(c, "M-8 44 V80 H12 V54 M40 54 V80 H60 V40", "#8fa2c4", "#3d4c6b", 3); weg(c, "M70 14 Q86 22 82 42", null, "#3d4c6b", 5); el(c, -18, 0, 31, 30, "#9db0d1");
        weg(c, f > 0.3 ? "M-40 8 Q-72 8-62-26 Q-58-44-52-58" : "M-40 8 Q-62 18-58 44 Q-56 58-66 66", null, "#3d4c6b", 21); weg(c, f > 0.3 ? "M-40 8 Q-72 8-62-26 Q-58-44-52-58" : "M-40 8 Q-62 18-58 44 Q-56 58-66 66", null, "#9db0d1", 15);
        c.save(); c.translate(4, -4); c.rotate(Math.sin(t * 3) * 0.12 * f); weg(c, "M-10-22 Q34-34 32 4 Q26 34-4 22Z", "#7b8fb5", "#3d4c6b", 3); weg(c, "M0-12 Q22-18 21 4 Q16 20 2 13Z", "#ffb9c6"); c.restore();
        el(c, -30, -8, 5, 6, "#17212e"); el(c, -31.500, -10, 1.8, 2, "#fff"); weg(c, f > 0.5 ? "M-34 18 Q-24 28-12 20" : "M-30 21 Q-23 18-16 21", null, "#3d4c6b", 3.5); [-6, 42].forEach(function (x) { [3, 9, 15].forEach(function (d) { el(c, x + d, 78, 2.6, 2.2, "#fff"); }); });
    },
    spieldose: function (c, f, t) {      // Die Tänzerin dreht sich
        himmel(c, "#ffd7ea", "#fff3d6"); var w = t * 3 * f, s = Math.cos(w), o = f * 50;
        if (f > 0.3) [[-66, -30], [-46, -66], [52, -64], [68, -24]].forEach(function (p, i) { c.save(); c.globalAlpha = f; c.translate(p[0], p[1] + Math.sin(t * 3 + i) * 7); el(c, -4, 9, 6, 4.500, ["#e5484d", "#3a6fe0", "#8a4fd0", "#1f8a52"][i], -0.3); weg(c, "M1 8 V-13 Q10-10 11-1", null, ["#e5484d", "#3a6fe0", "#8a4fd0", "#1f8a52"][i], 3.2); c.restore(); });
        weg(c, "M-54 18 L-46 " + (18 - o * 0.9) + " H46 L54 18Z", "#b0305a", "#5f1021"); if (f > 0.15) { c.save(); c.translate(0, mix(36, -16, f)); c.scale(1.4, 1.4); weg(c, "M0 22 V34", null, "#7a5200", 5); weg(c, "M-3 8 L-5 24 M4 8 L" + 13 * s + " 16", null, "#f2c39b", 5); weg(c, "M" + (-30 * Math.abs(s) - 6) + " 9 Q0-12 " + (30 * Math.abs(s) + 6) + " 9 Q0 18 " + (-30 * Math.abs(s) - 6) + " 9Z", "#ff9ccc", "#a83270", 2.5); weg(c, "M-7-14 H7 L5 4 H-5Z", "#ff77b7", "#a83270", 2); weg(c, "M-6-12 Q" + -24 * s + "-24-4-46 M6-12 Q" + 24 * s + "-24 4-46", null, "#f2c39b", 4.500); el(c, 0, -23, 9, 9.5, "#f2c39b"); el(c, 0, -29, 9.5, 6, "#6b3a1c"); el(c, 0, -36, 5, 5, "#6b3a1c"); if (s > -0.2) { el(c, -3 + s * 2, -22, 1.4, 1.8, "#2b1708"); el(c, 3 + s * 2, -22, 1.4, 1.8, "#2b1708"); } c.restore(); }
        weg(c, "M-56 18 H56 V74 H-56Z", root.TueftelBild.lin(c, 0, 18, 0, 74, ["#e2557f", "#a92b56"]), "#5f1021"); weg(c, "M-56 30 H56 M-56 62 H56", null, "#ffc93c", 4); stern(c, 0, 46, 12, "#ffe08a"); stern(c, -34, 46, 8, "#ffe08a"); stern(c, 34, 46, 8, "#ffe08a"); c.save(); c.translate(58, 46); c.rotate(w); weg(c, "M0 0 V-16", null, "#7a5200", 5); el(c, 0, -17, 5, 5, "#e5484d"); c.restore();
        if (f <= 0.15) weg(c, "M-58 8 H58 V22 H-58Z", "#c93c68", "#5f1021");
    },
    aquarium: function (c, f, t) {      // Das Becken füllt sich, der Fisch schwimmt
        himmel(c, "#fff0cf", "#ffdcb0"); weg(c, "M-110 72 H110 V110 H-110Z", "#b5793f"); var h = mix(56, -34, f), y = mix(58, 4, f) + Math.sin(t * 2) * 6 * f, x = Math.sin(t * 0.9) * 22 * f, r = Math.cos(t * 0.9) >= 0 ? 1 : -1;
        weg(c, "M-68-48 H68 V72 H-68Z", "#f3fbff"); weg(c, "M-68 " + h + " q17-7 34 0 t34 0 t34 0 t34 0 V72 H-68Z", "#58bfe8"); weg(c, "M-68 60 Q-30 50 0 60 T68 58 V72 H-68Z", "#f2d38b");
        weg(c, "M-46 62 Q-56 " + mix(52, 30, f) + "-46 " + mix(48, 12, f) + " Q-38 " + mix(40, 0, f) + "-46 " + mix(44, -14, f), null, "#2f9a4e", 6); weg(c, "M46 60 q-9-12 0-24 q9-12 0-22", null, f > 0.4 ? "#2f9a4e" : "rgba(47,154,78,.4)", 6);
        c.save(); c.translate(x, y); c.scale(f > 0.5 ? r : 1, 1); c.rotate(f > 0.5 ? 0 : 0.1); weg(c, "M-20 0 L-40-15 Q-34 0-40 15Z", "#ff8b1f", "#8a3c00", 2.5); weg(c, "M-24 0 Q0-30 27 0 Q0 28-24 0Z", "#ffa63d", "#8a3c00", 3); weg(c, "M-4-14 Q3 0-4 13", null, "#fff", 5); el(c, 13, -4, 5, 5.500, "#fff"); el(c, 14, -4, 2.6, 3.2, "#17212e"); weg(c, f > 0.5 ? "M17 5 Q13 10 9 6" : "M17 8 Q13 4 9 8", null, "#8a3c00", 2.4); c.restore();
        if (f > 0.5) [0, 1, 2].forEach(function (i) { var q = (t * 0.4 + i / 3) % 1; c.beginPath(); c.arc(x + r * 26 + Math.sin(q * 9) * 3, y - q * 36, 3 + i, 0, 7); c.lineWidth = 2; c.strokeStyle = "#fff"; c.stroke(); });
        weg(c, "M-68-52 V72 H68 V-52", null, "#3d6d86", 6); weg(c, "M-56-36 V-8", null, "rgba(255,255,255,.9)", 5);
    },
    krokodil: function (c, f, t) {      // Das Krokodil lässt sich die Zähne putzen
        himmel(c, "#c5ecff", "#e4f8dd"); el(c, 0, 116, 140, 48, "#7cc96a"); var a = -0.12 + 0.44 * f, i, s = Math.sin(t * 9) * 9 * f;
        c.save(); c.translate(26, 24); c.rotate(a); weg(c, "M8 4 L-84 2 Q-96-6-86-17 Q-50-24-26-26 Q-22-44-8-42 Q4-44 10-28 Q34-24 34 4Z", "#55b04c", "#1f5a22"); for (i = 0; i < 7; i++) weg(c, "M" + (-80 + i * 11) + " 2 l5 11 l5-11Z", f > 0.5 ? "#fff" : "#e9d98a", "#1f5a22", 1.5); el(c, -9, -33, 8, 8.500, "#fff"); el(c, -11, -33, 3.6, 5, "#17212e"); el(c, -82, -14, 3, 2.4, "#1f5a22"); c.restore();
        weg(c, "M30 26 L-60 32 Q-72 42-58 52 Q-10 62 34 72 Q78 78 90 52 Q92 20 40 14Z", "#55b04c", "#1f5a22"); if (f > 0.3) { weg(c, "M22 26 L-52 31 Q-20 36 22 34Z", "#ff8fa8"); } for (i = 0; i < 6; i++) weg(c, "M" + (-54 + i * 12) + " " + (32 - i * 0.8) + " l5-10 l5 10Z", f > 0.5 ? "#fff" : "#e9d98a", "#1f5a22", 1.5);
        weg(c, "M-40 47 Q10 60 50 62", null, "#cdeeb0", 6); weg(c, "M20 66 V84 H36 V70 M62 70 V84 H78 V66", "#55b04c", "#1f5a22", 3);
        if (f > 0.3) { c.save(); c.globalAlpha = f; c.translate(-34 + s, 14); c.rotate(-0.5); weg(c, "M0 0 L-46-44", null, "#1d4f9a", 9); weg(c, "M0 0 L-46-44", null, "#5b9bff", 5); weg(c, "M-6-13 L14 5 L7 12 L-13-6Z", "#fff", "#1d4f9a", 2); c.restore(); [[-46, 10], [-24, 4], [-8, 14], [-60, 18]].forEach(function (p, k) { el(c, p[0] + s * 0.4, p[1] + Math.sin(t * 4 + k) * 3, 6 + k % 2 * 2, 6 + k % 2 * 2, "rgba(255,255,255,.92)"); }); [[-70, -60], [60, -64], [-20, -80]].forEach(function (p, k) { stern(c, p[0], p[1], 7 + 3 * Math.sin(t * 5 + k), "#ffc93c"); }); }
    },
    schnecke: function (c, f, t) {      // Die Schnecke wacht auf
        himmel(c, "#bfe9ff", "#f3ffdd"); el(c, 62, -60, 17, 17, "#ffd84a"); weg(c, "M-110 60 Q0 34 110 56 V110 H-110Z", "#5fb653"); var x = -26 - 34 * f, y = mix(46, 6, f) + Math.sin(t * 2.4) * 2 * f;
        weg(c, "M62 58 Q20 66 " + (x + 16) + " 60 Q" + (x - 14) + " 58 " + (x - 10) + " " + y + " Q" + (x + 6) + " " + (y - 14) + " " + (x + 18) + " " + (y + 2) + " Q" + (x + 20) + " 40 30 38Z", "#ffd9a0", "#8a5a22", 3.5);
        if (f > 0.35) { [-1, 1].forEach(function (s) { var hx = x + 2 + s * 11, hy = y - 32 + Math.sin(t * 3 + s) * 2; weg(c, "M" + (x + 3 + s * 5) + " " + (y - 4) + " L" + hx + " " + hy, null, "#8a5a22", 6); weg(c, "M" + (x + 3 + s * 5) + " " + (y - 4) + " L" + hx + " " + hy, null, "#ffd9a0", 3); el(c, hx, hy - 3, 7, 7.500, "#fff"); el(c, hx - 1.500, hy - 3, 3.4, 4, "#17212e"); }); weg(c, "M" + (x - 5) + " " + (y + 14) + " Q" + (x + 1) + " " + (y + 22) + " " + (x + 9) + " " + (y + 13), null, "#8a5a22", 3); el(c, x + 11, y + 6, 4.500, 3, "rgba(255,120,90,.5)"); }
        el(c, 24, 14, 42, 41, "#7a2c55"); el(c, 24, 14, 38.500, 37.500, "#e0689a"); c.beginPath(); for (var i = 0; i < 60; i++) { var w = i * 0.27, r = 34 - i * 0.54; c.lineTo(24 + r * Math.cos(w), 14 + r * Math.sin(w)); } c.lineWidth = 7; c.strokeStyle = "#ffc4dc"; c.lineCap = "round"; c.stroke(); el(c, 10, -8, 7, 4, "rgba(255,255,255,.8)", -0.6);
        if (f < 0.35) { c.fillStyle = "#3c6e78"; c.font = "800 24px sans-serif"; [0, 1, 2].forEach(function (k) { var q = (t * 0.4 + k / 3) % 1; c.globalAlpha = 1 - q; c.fillText("z", -46 + q * 14, 14 - q * 50); }); c.globalAlpha = 1; }
        [[-72, 76, "#e5484d"], [-34, 84, "#ffc93c"], [70, 80, "#8a4fd0"]].forEach(function (b) { for (var i = 0; i < 5; i++) el(c, b[0] + Math.cos(i * 1.257) * 6, b[1] + Math.sin(i * 1.257) * 6, 4.500, 4.500, b[2]); el(c, b[0], b[1], 4, 4, "#fff"); });
    },
    disko: function (c, f, t) {      // Die Diskokugel dreht sich
        himmel(c, f > 0.5 ? "#4a2a8a" : "#232845", f > 0.5 ? "#b04a9a" : "#3b4166"); var i, k, w = t * 1.6 * f, B = root.TueftelBild;
        if (f > 0.2) for (i = 0; i < 7; i++) { c.save(); c.globalAlpha = 0.42 * f; c.translate(0, -36); c.rotate(w * 0.5 + i * 0.898); weg(c, "M0 0 L-17 170 H17Z", ["#ff6b8a", "#ffd84a", "#5fdbe0", "#a4f0c2", "#ff9d5c", "#b98bf5", "#7ba8ff"][i]); c.restore(); }
        weg(c, "M0-110 V-66", null, "#cfd8e2", 4); c.beginPath(); c.arc(0, -36, 31, 0, 7); c.fillStyle = B.rad(c, -9, -48, 3, 44, f > 0.5 ? ["#fff", "#c9d7f4", "#6f7fb8"] : ["#aab3cc", "#6d7694", "#3f4764"]); c.fill(); c.lineWidth = 3; c.strokeStyle = "#1c2140"; c.stroke();
        c.save(); c.clip(); c.lineWidth = 1.4; for (i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(-32, -36 + i * 9); c.lineTo(32, -36 + i * 9); c.stroke(); k = ((i * 0.45 + w) % 3.15 + 3.15) % 3.15; c.beginPath(); c.ellipse(0, -36, 31 * Math.abs(Math.cos(k)), 31, 0, 0, 7); c.stroke(); } c.restore();
        weg(c, "M-110 72 H110 V110 H-110Z", f > 0.5 ? "#7a3f9a" : "#30365a");
        [[-46, "#ffc93c", 0], [0, "#5cc4ea", 2], [46, "#7cc653", 4]].forEach(function (s) { var h = Math.abs(Math.sin(t * 5 + s[2])) * 13 * f, n = Math.sin(t * 5 + s[2]) * 0.16 * f; c.save(); c.translate(s[0], 74 - h); c.rotate(n); el(c, -8, 0, 7, 4, "#1c2140"); el(c, 8, 0, 7, 4, "#1c2140"); weg(c, "M-17 0 Q-20-40 0-42 Q20-40 17 0Z", s[1], "#1c2140", 3); if (f > 0.5) { [-1, 1].forEach(function (q) { el(c, q * 7, -26, 4, 5, "#17212e"); weg(c, "M" + q * 17 + "-18 L" + q * 29 + "-" + (32 + 6 * Math.sin(t * 8)), null, "#1c2140", 4); }); weg(c, "M-7-15 Q0-6 7-15", null, "#17212e", 3); } else weg(c, "M-11-25 H-3 M3-25 H11 M-4-14 H4", null, "#17212e", 3); c.restore(); });
    },
    stadt: function (c, f, t) {      // Die Lichter der Stadt gehen an
        himmel(c, "#1f2b5c", f > 0.5 ? "#8a6bb0" : "#3f4a7c"); [[-70, -62], [-30, -80], [20, -72], [74, -50]].forEach(function (s, i) { stern(c, s[0], s[1], 4 + Math.sin(t * 3 + i), "#ffeaa8"); }); el(c, 56, -66, 13, 13, "#fff3c4");
        [[-92, -4, 38, "#4b5788"], [-50, -40, 34, "#5d6a9e"], [-12, -14, 36, "#46527f"], [28, -52, 32, "#65719f"], [62, -10, 36, "#4e5a8a"]].forEach(function (h, n) {
            weg(c, "M" + h[0] + " 78 V" + h[1] + " H" + (h[0] + h[2]) + " V78Z", h[3], "#161d3d", 3);
            for (var y = h[1] + 9, k = 0; y < 62; y += 17) for (var x = h[0] + 6; x < h[0] + h[2] - 8; x += 13, k++) { var an = f > (n * 3 + k) % 11 / 13 + 0.05; c.fillStyle = an ? ["#ffe26b", "#ffd08a", "#fff3a0"][(n + k) % 3] : "#2a335c"; c.fillRect(x, y, 8, 10); }
        });
        weg(c, "M44-52 V-74", null, "#161d3d", 4); el(c, 44, -76, 4.500, 4.500, f > 0.5 && t % 1 < 0.6 ? "#ff5a5a" : "#7d1220"); weg(c, "M-110 76 H110 V110 H-110Z", "#2b3358"); weg(c, "M-90 88 H-66 M-46 88 H-22 M-2 88 H22 M42 88 H66", null, "#fff", 4);
        [-68, 0, 68].forEach(function (x) { if (f > 0.5) el(c, x, 54, 17, 17, "rgba(255,240,150,.35)"); weg(c, "M" + x + " 78 V56", null, "#0f1530", 5); el(c, x, 54, 6.5, 6.5, f > 0.5 ? "#fff6b0" : "#6b7499"); });
    },
    zauberhut: function (c, f, t) {      // Ein Hase springt aus dem Hut
        himmel(c, "#5a3a9a", "#c78be0"); weg(c, "M-110 66 H110 V110 H-110Z", "#e5484d"); weg(c, "M-110 66 q18 14 37 0 t37 0 t37 0 t37 0 t37 0 t37 0", "#ffc93c", "#7a5200", 2.5); var y = mix(58, -14, f) + Math.sin(t * 3) * 2.5 * f;
        if (f > 0.2) [[-64, -40], [-44, -70], [0, -84], [48, -68], [68, -34], [-74, 4], [76, 6]].forEach(function (p, i) { c.save(); c.globalAlpha = f; stern(c, p[0], p[1], 8 + 3 * Math.sin(t * 5 + i), i % 2 ? "#fff" : "#ffd84a"); c.restore(); });
        c.save(); c.beginPath(); c.rect(-100, -100, 200, 118); c.clip(); [-1, 1].forEach(function (s) { c.save(); c.translate(s * 10, y - 18); c.rotate(s * (0.16 + Math.sin(t * 4) * 0.08 * f)); el(c, 0, -20, 8.500, 25, "#40315c"); el(c, 0, -20, 6.5, 23, "#fff"); el(c, 0, -18, 3.4, 16, "#ffb3c0"); c.restore(); });
        el(c, 0, y + 46, 25, 34, "#40315c"); el(c, 0, y + 46, 22.500, 32, "#fff"); el(c, 0, y, 25, 23, "#40315c"); el(c, 0, y, 22.500, 21, "#fff"); [-1, 1].forEach(function (s) { el(c, s * 9, y - 3, 3.6, 5, "#2b1a55"); el(c, s * 15, y + 6, 4.500, 3, "rgba(255,120,140,.5)"); weg(c, "M" + s * 20 + " " + (y + 32) + " L" + s * 38 + " " + (y + 18 + Math.sin(t * 7 + s) * 5), null, "#fff", 9); }); el(c, 0, y + 4, 4, 3, "#ff8fa8"); weg(c, "M-6 " + (y + 9) + " Q0 " + (y + 15) + " 6 " + (y + 9), null, "#40315c", 2.5); c.restore();
        weg(c, "M-32 18 L-27 72 Q0 80 27 72 L32 18 Q0 28-32 18Z", "#2a2740", "#0f0d1f"); weg(c, "M-31 30 Q0 40 31 30 L30 42 Q0 52-30 42Z", "#e5484d"); weg(c, "M-48 18 Q0 34 48 18 Q0 4-48 18Z", f > 0.2 ? null : "#3b3757", "#0f0d1f", 4);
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
    frosch: function (c, f, t) {
        himmel(c, "#bfe9ff", "#eafbe8"); weg(c, "M-110 34 Q-40 20 0 32 T110 28 V110 H-110Z", "#4aa9d8"); [[-88, 0], [86, -4], [74, 6]].forEach(function (p) { weg(c, "M" + p[0] + " 44 V" + (p[1] - 18), null, "#3f8f5a", 4); el(c, p[0], p[1] - 24, 5, 13, "#8a5a2b"); });
        [[-52, 66], [48, 60]].forEach(function (p) { el(c, p[0], p[1] + 4, 36, 11, "#1f7a44"); el(c, p[0], p[1], 36, 11, "#4cc06f"); }); el(c, 74, 52, 7, 6, "#ffb3cf"); el(c, 74, 51, 3, 3, "#ffe08a");
        var q = f > 0.5 ? (t * 0.55) % 1 : 0, hin = Math.min(1, q / 0.42), her = Math.max(0, Math.min(1, (q - 0.5) / 0.42)), w = hin - her, h = Math.sin(Math.PI * (q < 0.5 ? hin : her)) * 78, x = mix(-52, 48, w), y = mix(48, 42, w) - h, lang = h / 78;
        c.save(); c.translate(x, y); weg(c, "M-18 8 Q-34 " + (10 + lang * 16) + " -24 " + (16 + lang * 26) + " M18 8 Q34 " + (10 + lang * 16) + " 24 " + (16 + lang * 26), null, "#2a8a4a", 8);
        el(c, 0, 0, 28, 21, "#1d6b38"); el(c, 0, -1, 26, 19, "#56c271"); el(c, 0, 6, 17, 10, "#d8f5c8"); [-1, 1].forEach(function (k) { el(c, k * 13, -19, 10, 10, "#1d6b38"); el(c, k * 13, -19, 8.5, 8.5, "#fff"); el(c, k * 13, -18, 4, f > 0.5 ? 5 : 1.5, "#17212e"); });
        weg(c, f > 0.5 ? "M-12 0 Q0 14 12 0" : "M-9 4 H9", null, "#1d4a28", 3); c.restore();
    },
    mond: function (c, f, t) {
        himmel(c, "#0f1640", "#2d3a7d"); [[-80, -40], [-52, -78], [-10, -60], [30, -86], [84, -10], [-88, 8]].forEach(function (s, n) { stern(c, s[0], s[1], 4 + (n % 2) * 2, "#ffeaa8"); });
        el(c, 58, -46, 24, 24, "#3a86d8"); el(c, 50, -52, 11, 7, "#58b86a"); el(c, 66, -38, 8, 6, "#58b86a"); el(c, 0, 128, 155, 72, "#cfd4de"); [[-62, 82, 15], [40, 74, 11], [76, 90, 12], [-14, 92, 9]].forEach(function (k) { el(c, k[0], k[1], k[2], k[2] * 0.36, "#a7afbf"); });
        var h = f * Math.abs(Math.sin(t * 1.7)) * 58; el(c, 0, 72, 24 - h * 0.15, 5, "rgba(40,50,80,.35)"); c.save(); c.translate(0, 26 - h);
        weg(c, "M-13 20 V38 h-8 M13 20 V38 h8", null, "#dfe6ee", 11); weg(c, "M-22 4 L-38 " + (18 - f * 30) + " M22 4 L38 " + (18 - f * 30), null, "#dfe6ee", 10); weg(c, "M-24-6 H24 V26 H-24Z", "#fff", "#5b6775"); weg(c, "M-10 6 H10 V17 H-10Z", "#ffc93c", "#5b6775", 2);
        el(c, 0, -26, 33, 31, "#5b6775"); el(c, 0, -26, 30, 28, "#dff2ff"); fips(c, 0, -23, 0.42, f > 0.4 ? 1 : 0, t); c.beginPath(); c.ellipse(-15, -40, 6, 3.5, -0.7, 0, 7); c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); c.restore();
    },
    tor: function (c, f, t) {
        himmel(c, "#9bdcff", "#e8f8ff"); el(c, 0, 118, 160, 74, "#55b865"); weg(c, "M-110 62 H110", null, "#8edb98", 4);
        c.save(); c.globalAlpha = 0.55; for (var i = -60; i <= 60; i += 15) weg(c, "M" + i + "-42 V48", null, "#8fa2b3", 2); for (i = -34; i <= 48; i += 14) weg(c, "M-66 " + i + " H66", null, "#8fa2b3", 2); c.restore(); weg(c, "M-68 52 V-46 H68 V52", null, "#5b6775", 10); weg(c, "M-68 52 V-46 H68 V52", null, "#fff", 6);
        var hoch = f > 0.5 ? Math.abs(Math.sin(t * 5)) * 9 : 0; fips(c, mix(0, -38, f), 26 - hoch, 0.5, f > 0.4 ? 1 : 0.7, t); var x = mix(-6, 40, f), y = mix(82, 8, f), r = mix(17, 13, f);
        c.save(); c.translate(x, y); c.rotate(f * 5); el(c, 0, 0, r, r, "#17212e"); el(c, 0, 0, r - 2, r - 2, "#fff"); el(c, 0, 0, r * 0.32, r * 0.32, "#17212e"); for (i = 0; i < 5; i++) { var a = i * 1.257; el(c, Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.2, r * 0.2, "#17212e"); } c.restore();
        if (f > 0.5) ["#e5484d", "#ffc93c", "#3a6fe0", "#8a4fd0", "#38a169", "#ff9d2e", "#e5484d", "#3a6fe0"].forEach(function (k, n) { var q = (t * 0.5 + n * 0.29) % 1; c.fillStyle = k; c.fillRect(-88 + n * 25, -100 + q * 170, 6, 9); });
    },
    segel: function (c, f, t) {
        himmel(c, "#8fd3f7", "#fff1cf"); el(c, 62, -60, 17, 17, "#ffd84a"); el(c, -62, -62, 22, 8, "#fff"); c.save(); c.translate(0, Math.sin(t * 1.8) * 3); c.rotate(Math.sin(t * 1.4) * 0.04);
        weg(c, "M0 34 V-82", null, "#5a3514", 8); weg(c, "M0 34 V-82", null, "#b07a3c", 4); var o = mix(16, -74, f), b = Math.sin(t * 2.4) * 4 * f;
        weg(c, "M6 " + o + " Q" + (54 * f + 22 + b) + " " + mix(20, -26, f) + " " + (58 * f + 10) + " 20 L6 22Z", "#fff", "#7d1220", 2.5); weg(c, "M6 " + mix(19, -22, f) + " Q" + (48 * f + 16 + b) + " " + mix(20, 0, f) + " " + (58 * f + 10) + " 20 L6 22Z", "#e5484d"); if (f > 0.6) weg(c, "M-4-68 Q" + (-40 - b) + "-20-52 20 L-5 20Z", "#ffd96b", "#7a5200", 2.5);
        weg(c, "M0-82 l" + (24 + b) + " 8 l-24 8Z", "#38a169", "#14653b", 2); weg(c, "M-74 30 H76 Q66 66 40 68 H-40 Q-66 64-74 30Z", "#a8622a", "#4b270b"); weg(c, "M-70 40 H71", null, "#ffd591", 4); fips(c, -34, 16, 0.32, f > 0.4 ? 1 : 0.5, t); c.restore();
        weg(c, "M-110 62 q14-10 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V110 H-110Z", "#2f86c9"); weg(c, "M-104 78 q12-7 24 0 M-20 82 q12-7 24 0 M50 76 q12-7 24 0", null, "#a9dcf7", 3);
    },
    kran: function (c, f, t) {
        himmel(c, "#bfe3fa", "#fff4dc"); [[-92, 6, 34, 70], [-54, -14, 26, 90], [62, 20, 40, 60]].forEach(function (h, n) { c.fillStyle = ["#c9d6e6", "#d9c9e0", "#cfe0cf"][n]; c.fillRect(h[0], h[1], h[2], h[3]); }); el(c, 0, 118, 150, 50, "#c99556");
        weg(c, "M-34 74 V-70 M-14 74 V-70 M-34 74 L-14 50 L-34 26 L-14 2 L-34-22 L-14-46 L-34-70", null, "#7a5200", 6); weg(c, "M-34 74 V-70 M-14 74 V-70 M-34 74 L-14 50 L-34 26 L-14 2 L-34-22 L-14-46 L-34-70", null, "#ffc93c", 3);
        weg(c, "M-66-72 H84 V-60 H-66Z", "#ffc93c", "#7a5200", 2.5); weg(c, "M-66-60 H-42 V-40 H-66Z", "#8fa2b3", "#45586a", 2.5); weg(c, "M-38-58 H-10 V-32 H-38Z", "#ff9d5c", "#7a2c05", 2.5); fips(c, -24, -42, 0.2, f > 0.4 ? 1 : 0, t);
        var y = mix(52, -4 + Math.sin(t * 2) * 6, f), x = 52 + Math.sin(t * 1.6) * 3 * f; weg(c, "M52-60 L" + x + " " + (y - 28), null, "#45586a", 3); weg(c, "M" + (x - 24) + " " + (y - 6) + " L" + x + " " + (y - 28) + " L" + (x + 24) + " " + (y - 6), null, "#45586a", 3);
        c.save(); c.translate(x, y); weg(c, "M-26-6 H26 V24 H-26Z", "#7cc7f2", "#0f3d63", 3); weg(c, "M-32-6 L0-26 L32-6Z", "#e5484d", "#7d1220", 3); weg(c, "M-7 24 V8 H7 V24Z", "#fff3c4", "#0f3d63", 2); c.restore();
    },
    popcorn: function (c, f, t) {
        himmel(c, "#ffe3ec", "#fff6e0"); weg(c, "M-54-52 H54 V44 H-54Z", "rgba(200,235,255,.6)", "#7d1220", 4); weg(c, "M-62-52 L-46-78 H46 L62-52Z", "#e5484d", "#7d1220"); for (var i = 0; i < 4; i++) weg(c, "M" + (-46 + i * 26) + "-52 L" + (-38 + i * 22) + "-78 h11 L" + (-33 + i * 26) + "-52Z", "#fff");
        weg(c, "M-30-20 H30 L24 2 H-24Z", "#8fa2b3", "#45586a"); weg(c, "M0-20 V-46", null, "#45586a", 4);
        function korn(x, y, r) { el(c, x - r * 0.6, y, r * 0.75, r * 0.7, "#f3d27a"); el(c, x + r * 0.6, y, r * 0.75, r * 0.7, "#f3d27a"); el(c, x, y - r * 0.5, r * 0.8, r * 0.75, "#fff"); el(c, x - r * 0.5, y, r * 0.55, r * 0.5, "#fffbe8"); el(c, x + r * 0.5, y, r * 0.55, r * 0.5, "#fffbe8"); }
        if (f > 0.4) { for (i = 0; i < 16; i++) korn(-44 + (i * 29) % 90, 38 - (i % 4) * 7 * f, 7); for (i = 0; i < 9; i++) { var q = (t * 0.9 + i * 0.31) % 1, r = i % 2 ? 1 : -1; korn(r * q * (18 + i * 5), -22 - Math.sin(q * Math.PI) * (20 + i * 5) + q * 50, 6.5); } } else for (i = 0; i < 7; i++) el(c, -18 + i * 6, -10, 3, 3.5, "#f0a030");
        weg(c, "M-60 42 H60 V80 H-60Z", "#e5484d", "#7d1220"); weg(c, "M-48 52 H48 V70 H-48Z", "#ffd96b", "#7a5200", 2.5); c.fillStyle = "#7d1220"; c.font = "800 15px sans-serif"; c.textAlign = "center"; c.fillText("POPCORN", 0, 66); c.textAlign = "start";
    },
    vulkan: function (c, f, t) {
        himmel(c, "#8ed8f5", "#fff0c9"); el(c, -66, -58, 20, 8, "#fff"); weg(c, "M-110 70 Q0 52 110 70 V110 H-110Z", "#4aa9d8"); el(c, 0, 82, 88, 20, "#f0d28a");
        if (f > 0.4) for (var i = 0; i < 18; i++) { var q = (t * 0.6 + i * 0.137) % 1, w = (i * 67 % 100 / 50 - 1) * 74; c.save(); c.translate(w * q, -34 - Math.sin(q * Math.PI * 0.8) * (52 + i % 4 * 7) + q * q * 70); c.rotate(q * 9 + i); c.fillStyle = ["#e5484d", "#ffc93c", "#3a6fe0", "#38a169", "#e0489f", "#8a4fd0"][i % 6]; c.fillRect(-4.500, -3, 9, 6); c.restore(); }
        weg(c, "M-72 80 L-20-30 Q0-20 20-30 L72 80 Q0 94-72 80Z", "#8a5a3a", "#41250f"); weg(c, "M-20-30 Q0-20 20-30 L25-18 Q14 " + (-8 + f * 22) + " 9-10 Q2 " + (2 + f * 30) + "-6-9 Q-14 " + (-4 + f * 14) + "-25-18Z", f > 0.5 ? "#ff8b3d" : "#6b4429");
        weg(c, "M58 80 Q60 48 66 38", null, "#7a4b22", 6); [[-20, -6], [18, -8], [-14, 10], [20, 10]].forEach(function (p) { weg(c, "M66 38 Q" + (66 + p[0] * 0.6) + " " + (28 + p[1] * 0.5) + " " + (66 + p[0]) + " " + (38 + p[1]), null, "#38a169", 6); });
        [-1, 1].forEach(function (k) { el(c, k * 13, 30, 8, f > 0.5 ? 9 : 2, "#fff"); if (f > 0.5) el(c, k * 13, 31, 4, 5, "#17212e"); }); weg(c, f > 0.5 ? "M-14 46 Q0 64 14 46Z" : "M-8 50 H8", f > 0.5 ? "#b5323a" : null, "#41250f", 3);
    },
    paket: function (c, f, t) {
        himmel(c, "#ffe9c7", "#ffd9d2"); weg(c, "M-110 66 H110 V110 H-110Z", "#c98a5a"); weg(c, "M-110 66 H110", null, "#7a4b22", 4); weg(c, "M-86-70 H-34 V-22 H-86Z", "#bfe6ff", "#fff", 6); weg(c, "M-60-70 V-22 M-86-46 H-34", null, "#fff", 4);
        var h = f * 52 + (f > 0.5 ? Math.sin(t * 5) * 4 : 0); if (f > 0.05) { c.save(); c.translate(0, 44 - h); weg(c, "M-10 14 l20 8 l-20 8 l20 8", null, "#8fa2b3", 4); [-1, 1].forEach(function (k) { el(c, k * 22, -26, 11, 11, "#8a5a2b"); el(c, k * 22, -26, 6, 6, "#f0c48a"); el(c, k * (30 + 4 * f), 14 - f * 12, 9, 13, "#a8733a", k * 0.7); }); el(c, 0, 20, 27, 24, "#a8733a"); el(c, 0, 22, 16, 15, "#f0d0a0"); el(c, 0, -10, 29, 26, "#8a5a2b"); el(c, 0, -10, 27, 24, "#b88045"); el(c, 0, -2, 12, 9, "#f5dcb5"); [-1, 1].forEach(function (k) { el(c, k * 10, -14, 3.4, 4.4, "#2b1708"); }); el(c, 0, -6, 4.5, 3.2, "#2b1708"); weg(c, "M-6 0 Q0 7 6 0", null, "#2b1708", 2.5); weg(c, "M0 14 l-14-7 v14Z M0 14 l14-7 v14Z", "#e5484d", "#7d1220", 2); c.restore(); }
        weg(c, "M-46 30 H46 V84 H-46Z", "#dba45f", "#6b3f12"); weg(c, "M-8 30 H8 V84 H-8Z", "#e5484d"); weg(c, "M-46 52 H46 V64 H-46Z", "#e5484d");
        if (f < 0.5) { weg(c, "M-50 18 H50 V34 H-50Z", "#e8bd80", "#6b3f12"); weg(c, "M-8 18 H8 V34 H-8Z", "#e5484d"); weg(c, "M0 18 Q-26-6-28 12 Q-24 20 0 18 Q26-6 28 12 Q24 20 0 18", "#ff7a80", "#7d1220", 2.5); } else { weg(c, "M-46 32 L-78 12 L-70 2 L-44 22Z M46 32 L78 12 L70 2 L44 22Z", "#e8bd80", "#6b3f12"); }
    },
    falter: function (c, f, t) {
        himmel(c, "#c9f0ff", "#f3ffe0"); el(c, 0, 118, 150, 50, "#6cc47c"); [[-62, "#e5484d"], [-20, "#ffc93c"], [30, "#8a4fd0"], [72, "#ff7ac0"]].forEach(function (b, n) { var y = 58 + n % 2 * 8; weg(c, "M" + b[0] + " 90 V" + y, null, "#2f8a4a", 4); for (var i = 0; i < 5; i++) { var a = i * 1.257 + 0.3; el(c, b[0] + Math.cos(a) * 8, y + Math.sin(a) * 8, 6, 6, b[1]); } el(c, b[0], y, 5, 5, "#fff3c4"); });
        weg(c, "M-110-74 Q-20-92 110-66", null, "#4b270b", 10); weg(c, "M-110-74 Q-20-92 110-66", null, "#9a6125", 6); [[-80, -66], [6, -70], [82, -60]].forEach(function (p) { el(c, p[0], p[1], 14, 7, "#4cae62", 0.5); });
        [[-42, "#ff8b3d", "#ffd96b", 0], [40, "#4a7fe8", "#a9dcf7", 1.7]].forEach(function (s) {
            weg(c, "M" + s[0] + "-78 V-62", null, "#8a6a4a", 2.5); if (f < 0.5) { c.save(); c.translate(s[0], -62); c.rotate(Math.sin(t * 2 + s[3]) * 0.08); weg(c, "M0 0 Q18 12 12 34 Q6 50 0 54 Q-6 50-12 34 Q-18 12 0 0Z", "#b9cf7a", "#5a6b2a"); weg(c, "M-12 16 Q0 22 12 16 M-12 28 Q0 34 12 28 M-9 40 Q0 45 9 40", null, "#7f9445", 2.5); c.restore(); return; }
            var z = 0.35 + 0.65 * Math.abs(Math.sin(t * 6 + s[3])); c.save(); c.translate(s[0] + Math.sin(t * 1.3 + s[3]) * 12, -8 + Math.cos(t * 1.9 + s[3]) * 12); c.scale(f, f);
            [-1, 1].forEach(function (k) { c.save(); c.scale(k * z, 1); weg(c, "M2-2 Q18-36 38-26 Q46-6 4 4Z", s[1], "#2b1708", 2.5); weg(c, "M2 4 Q34 2 30 22 Q18 34 2 8Z", s[1], "#2b1708", 2.5); el(c, 26, -16, 6, 6, s[2]); el(c, 19, 15, 5, 5, s[2]); c.restore(); }); weg(c, "M0-14 Q-5-26-10-28 M0-14 Q5-26 10-28", null, "#2b1708", 2.5); el(c, 0, 2, 4.5, 17, "#2b1708"); c.restore();
        });
    },
    pokal: function (c, f, t) {
        himmel(c, f > 0.5 ? "#6a3fb5" : "#5a5f8a", f > 0.5 ? "#ffb35c" : "#a7adc9"); if (f > 0.3) { c.save(); c.globalAlpha = 0.35 * f; for (var i = 0; i < 10; i++) { var a = i * 0.628 + t * 0.25; c.beginPath(); c.moveTo(0, -22); c.lineTo(Math.cos(a) * 160, -22 + Math.sin(a) * 160); c.lineTo(Math.cos(a + 0.3) * 160, -22 + Math.sin(a + 0.3) * 160); c.closePath(); c.fillStyle = "#fff3c4"; c.fill(); } c.restore(); }
        weg(c, "M-44 70 H44 V110 H-44Z", "#e5484d", "#7d1220"); weg(c, "M-54 60 H54 V74 H-54Z", "#ff7a80", "#7d1220"); c.save(); c.translate(24, 0); c.scale(0.92, 0.92);
        weg(c, "M-30-52 Q-62-54-50-22 Q-42-4-20-4 M30-52 Q62-54 50-22 Q42-4 20-4", null, "#7a5200", 11); weg(c, "M-30-52 Q-62-54-50-22 Q-42-4-20-4 M30-52 Q62-54 50-22 Q42-4 20-4", null, "#ffd84a", 6); weg(c, "M-34-64 H34 Q34-6 8 6 V34 H-8 V6 Q-34-6-34-64Z", root.TueftelBild.lin(c, -34, 0, 34, 0, ["#ffe27a", "#fff6c9", "#ffc21f", "#d48e00"]), "#7a5200"); weg(c, "M-26 34 H26 L30 62 H-30Z", "#d48e00", "#7a5200"); stern(c, 0, -32, 17, "#fff"); c.restore();
        fips(c, -52, 42 - (f > 0.5 ? Math.abs(Math.sin(t * 5)) * 10 : 0), 0.44, f > 0.4 ? 1 : 0.6, t); if (f < 0.5) { c.save(); c.globalAlpha = 1 - f * 2; weg(c, "M-24-82 Q24-104 72-82 L82 64 Q24 78-34 64Z", "#8a93b8", "#3b426b"); weg(c, "M0-84 L-4 66 M46-84 L52 66", null, "#6e78a3", 3); c.fillStyle = "#fff"; c.font = "800 44px sans-serif"; c.textAlign = "center"; c.fillText("?", 24, 8); c.textAlign = "start"; c.restore(); }
        else for (i = 0; i < 12; i++) { var q = (t * 0.45 + i * 0.27) % 1; stern(c, -90 + (i * 53) % 180, -100 + q * 190, 5, i % 2 ? "#ffe27a" : "#fff"); }
    },
    regenbogen: function (c, f, t) {
        himmel(c, f > 0.5 ? "#7cc8f7" : "#93a9bd", "#eef8ff");
        c.save(); c.globalAlpha = f; el(c, 58, -58, 20, 20, "#ffd84a"); for (var i = 0; i < 8; i++) { var a = i * 0.7854 + t * 0.4; weg(c, "M" + (58 + Math.cos(a) * 26) + " " + (-58 + Math.sin(a) * 26) + " L" + (58 + Math.cos(a) * 34) + " " + (-58 + Math.sin(a) * 34), null, "#ffb91f", 4); } c.restore();
        ["#e5484d", "#ff9d2e", "#ffd84a", "#3fae62", "#3a6fe0", "#8a4fd0"].forEach(function (k, n) { if (f > 0.02) { c.beginPath(); c.arc(0, 62, 88 - n * 9, Math.PI, Math.PI * (1 + f)); c.lineWidth = 9.5; c.lineCap = "butt"; c.strokeStyle = k; c.stroke(); } });
        el(c, 0, 122, 145, 60, "#6cc47c"); [[-70, 78], [66, 80], [38, 90]].forEach(function (p, n) { el(c, p[0], p[1], 5, 5, n % 2 ? "#ffd84a" : "#fff"); });
        var x = mix(0, -62, f), y = mix(-36, 0, f), g = f > 0.5 ? "#ffffff" : "#6f8296"; [[-26, 4, 22], [0, -10, 28], [28, 4, 21]].forEach(function (p) { el(c, x + p[0] * mix(1, 0.7, f), y + p[1], p[2] * mix(1, 0.7, f), p[2] * mix(0.9, 0.6, f), g); });
        if (f < 0.5) for (i = 0; i < 9; i++) { var q = (t * 0.9 + i * 0.37) % 1; weg(c, "M" + (-34 + i * 8.5) + " " + (-10 + q * 62) + " l-3 10", null, "#3a6fe0", 3.5); }
        fips(c, 4, 62, 0.42, 1, t);
    },
    eule: function (c, f, t) {
        himmel(c, "#1d2a5c", "#4d5a9c"); [[-74, -54], [-30, -84], [-84, -8], [34, -80], [84, -22]].forEach(function (s) { stern(c, s[0], s[1], 4.500, "#ffeaa8"); }); el(c, 58, -52, 20, 20, "#fff3c4"); el(c, 51, -57, 4, 3, "#ecd99a"); el(c, 64, -46, 5, 4, "#ecd99a");
        weg(c, "M-110 62 Q-30 48 110 66 V80 Q-20 64-110 78Z", "#7a4b22", "#3f2410"); [[-78, 48], [-60, 44], [80, 52]].forEach(function (p) { el(c, p[0], p[1], 13, 6, "#3f8f5a", -0.5); });
        var h = f * Math.abs(Math.sin(t * 5)) * 6, fl = f * Math.sin(t * 9) * 0.25; c.save(); c.translate(0, -h);
        weg(c, "M-34-38 L-40-64 L-14-50Z M34-38 L40-64 L14-50Z", "#8a5a3a", "#41250f"); weg(c, "M0-56 C40-56 46-16 42 18 C40 48 22 60 0 60 C-22 60-40 48-42 18 C-46-16-40-56 0-56Z", "#a8734a", "#41250f"); weg(c, "M0-2 C24-2 28 20 26 34 C22 50 12 56 0 56 C-12 56-22 50-26 34 C-28 20-24-2 0-2Z", "#f0d9b5");
        [[-10, 14], [10, 14], [0, 24], [-12, 34], [12, 34], [0, 44]].forEach(function (p) { weg(c, "M" + (p[0] - 5) + " " + p[1] + " q5 6 10 0", null, "#a8734a", 2.500); });
        [-1, 1].forEach(function (s) { c.save(); c.translate(s * 40, -4); c.rotate(-s * (f * 0.5) - s * fl); weg(c, "M0-10 Q" + s * 20 + " 14 " + s * 2 + " 46 Q" + s * -9 + " 20 0-10Z", "#7d5030", "#41250f"); c.restore(); el(c, s * 17, -24, 17, 17, "#fff5e2"); if (f > 0.5 && t % 4 < 3.85) { el(c, s * 17, -24, 11.5, 11.5, "#ffc93c"); el(c, s * 17, -24, 7, 7, "#241509"); el(c, s * 17 - 2.500, -27, 2.500, 2.500, "#fff"); } else weg(c, "M" + (s * 17 - 9) + "-24 Q" + s * 17 + "-15 " + (s * 17 + 9) + "-24", null, "#41250f", 4); weg(c, "M" + (s * 13 - 6) + " 62 v-6 M" + s * 13 + " 64 v-8 M" + (s * 13 + 6) + " 62 v-6", null, "#e08a1f", 5); });
        weg(c, "M-7-16 H7 L0 0Z", "#f0a030", "#8a5200", 2.500); c.restore(); if (f < 0.5) { c.fillStyle = "#fff"; c.font = "800 24px sans-serif"; [0, 0.5].forEach(function (k) { var q = (t * 0.4 + k) % 1; c.globalAlpha = 1 - q; c.fillText("z", -66 + q * 14, -46 - q * 32); }); c.globalAlpha = 1; }
    },
    pinguin: function (c, f, t) {
        himmel(c, "#a9dcf7", "#eefaff"); weg(c, "M-110 20 L-70-22 L-44 6 L-12-34 L30 14 L62-16 L110 24 V60 H-110Z", "#d6eefb", "#8fbfdc", 2.500); weg(c, "M-110 74 Q-60 66 0 74 T110 72 V110 H-110Z", "#3b8fd9");
        weg(c, "M-100-8 H-58 Q-34-6-14 26 Q8 58 78 62 V80 H-100Z", "#ffffff", "#5a9cc4"); weg(c, "M-58-6 Q-34-4-14 28 Q8 60 78 64", null, "#9adcf7", 5); weg(c, "M-92 10 V66 M-74 14 V66", null, "#c9e6f5", 4);
        var q = f < 0.5 ? 0 : (t * 0.45) % 1.35, z = Math.min(1, q), px = f < 0.5 ? -66 : mix(-62, 96, z), py = f < 0.5 ? -34 : z < 0.55 ? mix(-26, 44, Math.pow(z / 0.55, 1.2)) : mix(44, 48, (z - 0.55) / 0.45), r = f < 0.5 ? 0 : z < 0.5 ? 2.2 : 1.6;
        c.save(); c.translate(px, py); c.rotate(r); c.scale(0.9, 0.9); weg(c, "M-10 27 q-9 6 0 6 h8 M10 27 q9 6 0 6 h-8", "#ff9d2e", "#a34d00", 2); el(c, 0, 0, 22, 30, "#17212e"); el(c, 0, 5, 14.5, 22, "#fff"); el(c, -7, -13, 8, 8, "#fff"); el(c, 7, -13, 8, 8, "#fff"); el(c, -6, -13, 3, 4, "#17212e"); el(c, 6, -13, 3, 4, "#17212e"); weg(c, "M-6-6 H6 L0 3Z", "#ff9d2e", "#a34d00", 2); var a = f * Math.sin(t * 12) * 0.3; [-1, 1].forEach(function (s) { c.save(); c.translate(s * 19, -4); c.rotate(-s * (0.3 + f) + a); weg(c, "M0 0 Q" + s * 9 + " 12 0 24 Q" + s * -5 + " 12 0 0Z", "#17212e", "#0b1119", 2); c.restore(); }); weg(c, "M-15-22 Q0-14 15-22 L14-16 Q0-8-14-16Z", "#e5484d"); c.restore();
        for (var i = 0; i < 9; i++) { var k = (t * 0.15 + i * 0.37) % 1; el(c, -90 + (i * 47) % 180, -100 + k * 165, 2.8, 2.8, "#fff"); }
    },
    bagger: function (c, f, t) {
        himmel(c, "#8fd0f5", "#fdf3d6"); el(c, -60, -66, 20, 8, "#fff"); el(c, 0, 118, 150, 58, "#c99556"); el(c, 78, 72, 34, 22 + 8 * f, "#a87237");
        var w = f * (0.35 + Math.sin(t * 2) * 0.22), d = f * Math.sin(t * 14) * 0.8; c.save(); c.translate(0, d);
        weg(c, "M-72 58 H14 Q26 58 26 69 Q26 80 14 80 H-72 Q-84 80-84 69 Q-84 58-72 58Z", "#45586a", "#1f2d3a"); [-68, -48, -28, -8, 11].forEach(function (x) { el(c, x, 69, 7, 7, "#9fb0bf"); el(c, x, 69, 2.5, 2.5, "#1f2d3a"); });
        weg(c, "M-78 26 H18 V56 H-78Z", "#ffc93c", "#7a5200"); weg(c, "M-46 26 V-26 H-2 L10 26Z", "#ffd96b", "#7a5200"); weg(c, "M-38 20 V-17 H-8 L1 20Z", "#bfe6ff", "#7a5200", 2.5); fips(c, -20, 6, 0.3, f > 0.4 ? 1 : 0, t);
        weg(c, "M-68 26 V8", null, "#45586a", 6); if (f > 0.4) [0, 0.5].forEach(function (k) { var q = (t * 0.8 + k) % 1; c.globalAlpha = 0.7 * (1 - q); el(c, -68 - q * 10, 2 - q * 34, 5 + q * 7, 5 + q * 7, "#8fa0b0"); c.globalAlpha = 1; });
        c.save(); c.translate(12, 34); c.rotate(-w); weg(c, "M0 0 L36-52", null, "#7a5200", 16); weg(c, "M0 0 L36-52", null, "#ffc93c", 10); c.translate(36, -52); c.rotate(w * 1.5); weg(c, "M0 0 L22 54", null, "#7a5200", 14); weg(c, "M0 0 L22 54", null, "#ffc93c", 8); el(c, 0, 0, 6, 6, "#7a5200");
        if (f > 0.4) el(c, 24, 56, 17, 11, "#8a5a2b"); weg(c, "M4 54 H44 Q44 80 22 80 Q6 78 4 54Z", "#6b7c8e", "#1f2d3a"); weg(c, "M8 77 l-3 8 M20 80 l-1 8 M33 77 l3 8", null, "#1f2d3a", 4); c.restore(); c.restore();
        if (f < 0.4) { c.fillStyle = "#3a4a5a"; c.font = "800 22px sans-serif"; [0, 0.5].forEach(function (k) { var q = (t * 0.4 + k) % 1; c.globalAlpha = 1 - q; c.fillText("z", 0 + q * 16, -34 - q * 34); c.globalAlpha = 1; }); }
    },
    muehle: function (c, f, t) {
        himmel(c, "#8fd0f5", "#fdf6dc"); el(c, -64, -60, 20, 8, "#fff"); el(c, 72, -66, 18, 7, "#fff"); el(c, 0, 116, 150, 56, "#86c77e"); [[-84, 76], [-66, 84], [70, 80], [86, 88]].forEach(function (p, i) { el(c, p[0], p[1], 5, 5, i % 2 ? "#ff7eb6" : "#ffc93c"); el(c, p[0], p[1], 2, 2, "#fff"); });
        weg(c, "M-24-22 H24 L36 80 H-36Z", "#fff8ea", "#7a5a34"); weg(c, "M-28-20 Q0-62 28-20Z", "#e5484d", "#7d1220"); weg(c, "M-10 80 V60 Q0 48 10 60 V80Z", "#8a5a22", "#4a2a0c", 2.500); weg(c, "M-8 14 H8 V30 H-8Z M0 14 V30 M-8 22 H8", "#bfe7ff", "#7a5a34", 2.500);
        c.save(); c.translate(0, -24); c.rotate(0.45 + f * t * 1.8); for (var i = 0; i < 4; i++) { c.rotate(Math.PI / 2); weg(c, "M0 0 V-60", null, "#5e3614", 5); weg(c, "M3-14 H18 V-60 H3Z", "#fff", "#5e3614", 2.500); weg(c, "M3-30 H18 M3-45 H18", null, "#c7a37a", 2.500); } el(c, 0, 0, 8, 8, "#5e3614"); el(c, 0, 0, 4, 4, "#ffc93c"); c.restore();
        if (f > 0.5) for (i = 0; i < 3; i++) { var q = (t * 0.5 + i / 3) % 1; c.globalAlpha = 1 - q; weg(c, "M" + (-96 + q * 70) + " " + (-30 + i * 26) + " q10-7 20 0 t20 0", null, "#fff", 4); c.globalAlpha = 1; }
        [[-52, 70], [50, 74]].forEach(function (p) { weg(c, "M" + (p[0] - 9) + " " + (p[1] + 14) + " Q" + (p[0] - 12) + " " + (p[1] - 6) + " " + p[0] + " " + (p[1] - 8) + " Q" + (p[0] + 12) + " " + (p[1] - 6) + " " + (p[0] + 9) + " " + (p[1] + 14) + "Z", "#ecd9b4", "#7a5a34", 2.500); });
    },
    baeren: function (c, f, t) {
        himmel(c, f > 0.5 ? "#ffd9a0" : "#4a4378", f > 0.5 ? "#fff4d6" : "#8076b8"); weg(c, "M-110-34 H110", null, "rgba(255,255,255,.35)", 3); weg(c, "M-92 6 Q-92-28-46-28 H46 Q92-28 92 6 V60 H-92Z", "#a8642b", "#5e3614");
        [-1, 1].forEach(function (s, i) { var x = s * 40, y = mix(6, -10, f) + Math.sin(t * 3 + i * 2) * 1.800, fell = i ? "#c98d57" : "#8f5a35"; el(c, x, 16, 34, 20, "#fff"); el(c, x - 22, y - 21, 11, 11, "#4a2a14"); el(c, x + 22, y - 21, 11, 11, "#4a2a14"); el(c, x - 22, y - 21, 8.5, 8.5, fell); el(c, x + 22, y - 21, 8.5, 8.5, fell); el(c, x, y, 31, 28, "#4a2a14"); el(c, x, y, 28.500, 25.500, fell); el(c, x, y + 9, 14, 11, "#f3dcc0"); el(c, x, y + 4, 5.500, 4, "#2b1a0f");
            if (f > 0.5 && (t + i) % 4 < 3.85) { el(c, x - 11, y - 6, 4, 5, "#2b1a0f"); el(c, x + 11, y - 6, 4, 5, "#2b1a0f"); el(c, x - 12, y - 8, 1.500, 1.800, "#fff"); el(c, x + 10, y - 8, 1.500, 1.800, "#fff"); weg(c, "M" + (x - 6) + " " + (y + 12) + " Q" + x + " " + (y + 19) + " " + (x + 6) + " " + (y + 12), null, "#2b1a0f", 2.800); } else { weg(c, "M" + (x - 16) + " " + (y - 6) + " q5 5 10 0 M" + (x + 6) + " " + (y - 6) + " q5 5 10 0", null, "#2b1a0f", 3); weg(c, "M" + (x - 4) + " " + (y + 13) + " h8", null, "#2b1a0f", 2.500); }
            if (f > 0.5) { c.save(); c.translate(x + s * 26, 26); c.rotate(s * (0.4 + Math.sin(t * 7 + i) * 0.35)); weg(c, "M0 4 V-22", null, "#4a2a14", 13); weg(c, "M0 4 V-22", null, fell, 9); c.restore(); } });
        var d = mix(24, 36, f); weg(c, "M-100 " + d + " Q-50 " + (d - 10) + " 0 " + (d + 2) + " T100 " + d + " V110 H-100Z", "#38a169", "#1f5a41"); [-70, -35, 0, 35, 70].forEach(function (x, i) { el(c, x, 66 + i % 2 * 14, 7, 7, i % 2 ? "#ffc93c" : "#fff"); });
        if (f < 0.5) { c.fillStyle = "#fff"; c.font = "800 24px sans-serif"; [0, 0.5].forEach(function (k) { var q = (t * 0.4 + k) % 1; c.globalAlpha = 1 - q; c.fillText("z", (k ? 58 : -26) + q * 14, -36 - q * 40); }); c.globalAlpha = 1; }
    },
    kuckuck: function (c, f, t) {
        himmel(c, "#cfe6d8", "#f4f7e4"); c.fillStyle = "rgba(90,140,110,.18)"; for (var i = -90; i < 100; i += 30) c.fillRect(i, -100, 10, 200);
        weg(c, "M-30 42 V84 M30 42 V72", null, "#8a6200", 3); weg(c, "M-36 84 q6-14 12 0 q0 10-6 12 q-6-2-6-12Z M24 72 q6-14 12 0 q0 10-6 12 q-6-2-6-12Z", "#a8642b", "#4a2a0c", 2.500);
        c.save(); c.translate(0, 34); c.rotate(f * Math.sin(t * 4) * 0.4); weg(c, "M0 0 V44", null, "#8a6200", 4); el(c, 0, 50, 12, 12, "#8a6200"); el(c, 0, 50, 9.5, 9.5, "#ffc93c"); c.restore();
        weg(c, "M-44-22 H44 V46 H-44Z", "#b9733a", "#4a2a0c"); weg(c, "M0-82 L64-20 L54-12 L0-62 L-54-12 L-64-20Z", "#7a4522", "#4a2a0c"); [[-46, -26], [46, -26], [0, -72]].forEach(function (p) { el(c, p[0], p[1], 11, 6, "#38a169", 0.6); el(c, p[0], p[1], 11, 6, "#4cb57c", -0.6); });
        el(c, 0, 18, 25, 25, "#4a2a0c"); el(c, 0, 18, 22, 22, "#fff8ea"); for (i = 0; i < 12; i++) el(c, Math.cos(i * 0.5236) * 17.5, 18 + Math.sin(i * 0.5236) * 17.5, 1.8, 1.8, "#4a2a0c"); c.save(); c.translate(0, 18); c.rotate(f * t * 0.8); weg(c, "M0 0 V-15", null, "#2b3a4d", 3); c.restore(); weg(c, "M0 18 L9 14", null, "#2b3a4d", 4);
        weg(c, "M-13-12 V-34 Q0-46 13-34 V-12Z", "#2b1a0f", "#4a2a0c", 2.500); if (f > 0.4) { var h = Math.abs(Math.sin(t * 3)) * 8 * f; weg(c, "M-13-12 V-34 L-26-30 V-10Z M13-12 V-34 L26-30 V-10Z", "#e5484d", "#7d1220", 2); c.save(); c.translate(0, -20 + h * 0.3); c.scale(1 + h * 0.03, 1 + h * 0.03); el(c, 0, 0, 14, 12, "#1d5f8a"); el(c, 0, 0, 12, 10.5, "#49a8e0"); el(c, 0, 5, 7, 5, "#d6f0ff"); el(c, -5, -3, 2.5, 3, "#17212e"); el(c, 5, -3, 2.5, 3, "#17212e"); weg(c, "M-4 1 H4 L0 " + (6 + h * 0.4) + "Z", "#ffc93c", "#8a5200", 1.500); c.restore(); [[-62, 0], [58, 0.5]].forEach(function (p) { var q = (t * 0.5 + p[1]) % 1; c.globalAlpha = 1 - q; weg(c, "M" + p[0] + " " + (-40 - q * 34) + " v-18 q8 2 8 10", null, "#8a4fd0", 3.500); el(c, p[0] - 4, -39 - q * 34, 6, 4.500, "#8a4fd0"); c.globalAlpha = 1; }); } else weg(c, "M-13-12 V-34 Q0-46 13-34 V-12Z M0-40 V-12", "#e5484d", "#7d1220", 2);
    },
    eisbecher: function (c, f, t) {
        himmel(c, "#ffd6e6", "#fff6ea"); for (var i = 0; i < 9; i++) weg(c, "M" + (-108 + i * 24) + "-100 h24 v26 q-12 14-24 0Z", i % 2 ? "#fff" : "#ff7eb6", "#b5487e", 2); fips(c, -44, 34, 0.66, 1, t); el(c, 0, 116, 150, 44, "#f0b35c");
        var a = Math.max(0, Math.min(1, f * 3)), b = Math.max(0, Math.min(1, f * 3 - 1)), d = Math.max(0, Math.min(1, f * 3 - 2)); [[46, 22, "#ff9ac6", a], [46, -4, "#fff1c9", b], [46, -28, "#9be0b5", d]].forEach(function (k) { if (k[3] <= 0) return; var y = k[1] - (1 - k[3]) * 90; el(c, k[0], y, 24, 20, "#7a4b2a"); el(c, k[0], y, 21.5, 17.5, k[2]); el(c, k[0] - 8, y - 7, 6, 4, "rgba(255,255,255,.7)"); });
        if (d > 0.9) { el(c, 46, -50, 7.5, 7.5, "#7d1220"); el(c, 46, -50, 6, 6, "#e5484d"); weg(c, "M46-56 q3-9 11-10", null, "#1f5a41", 2.500); weg(c, "M58-34 L74-62", null, "#8a4fd0", 5); }
        weg(c, "M20 24 H72 L46 88Z", "#e8a552", "#7a4b2a"); c.save(); c.beginPath(); c.moveTo(20, 24); c.lineTo(72, 24); c.lineTo(46, 88); c.closePath(); c.clip(); weg(c, "M20 44 L46 18 M28 62 L70 20 M38 78 L80 36 M72 44 L46 18 M64 62 L22 20 M54 78 L12 36", null, "#b5762e", 2.500); c.restore(); weg(c, "M17 20 H75 V30 H17Z", "#f4c27a", "#7a4b2a", 2.500);
        if (f > 0.6) [[10, -50, 0], [84, -10, 0.4], [6, 0, 0.7]].forEach(function (p) { var q = (t * 0.7 + p[2]) % 1; c.globalAlpha = Math.sin(q * 3.14); stern(c, p[0], p[1], 8, "#ffc93c"); c.globalAlpha = 1; });
    },
    uboot: function (c, f, t) {
        var o = mix(-150, -18, f); himmel(c, "#2f86c9", "#123a6e"); if (f > 0) { c.fillStyle = "#c9ecff"; c.fillRect(-100, -100, 200, Math.max(0, o + 100)); el(c, 64, o - 48, 15, 15, "#ffe26b"); weg(c, "M-110 " + o + " q14 " + (Math.sin(t * 2) * 5 - 4) + " 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0", null, "#fff", 4); }
        [[-70, 0], [70, 0.4], [-30, 0.7]].forEach(function (p) { var q = (t * 0.3 + p[1]) % 1, y = 80 - q * 110; if (y > o + 8) { el(c, p[0], y, 5, 5, "rgba(255,255,255,.55)"); el(c, p[0], y, 3.5, 3.5, "#2f78bb"); } }); weg(c, "M-110 82 Q-50 68 0 82 T110 78 V110 H-110Z", "#d9b877", "#a88448", 2.500); weg(c, "M-78 82 q-8-14 0-26 q8-10 0-20 M80 80 q8-12 0-24", null, "#38a169", 6);
        c.save(); c.translate(Math.sin(t) * 2, mix(44, -8, f) + Math.sin(t * 2) * 2 * f); c.rotate(mix(0.12, 0, f)); weg(c, "M0-30 V-56 H16 V-48", null, "#a86200", 7); weg(c, "M-60 0 L-80-16 V16Z", "#e08a1f", "#7a4700"); weg(c, "M-22-24 L-16-40 H20 L26-24Z", "#ffb52e", "#7a4700"); weg(c, "M-64 0 C-64-20-34-28 4-28 C44-28 66-14 66 2 C66 18 44 28 4 28 C-34 28-64 20-64 0Z", root.TueftelBild.lin(c, 0, -28, 0, 28, ["#ffdc5e", "#f5a51f"]), "#7a4700"); [-28, 4, 36].forEach(function (x, i) { el(c, x, -1, 12, 12, "#7a4700"); el(c, x, -1, 9, 9, f > 0.5 ? "#fff6c9" : "#7fbde0"); if (i === 2) { c.save(); c.beginPath(); c.arc(x, -1, 9, 0, 7); c.clip(); fips(c, x, 2, 0.2, f > 0.5 ? 1 : 0, t); c.restore(); } }); c.restore();
        if (f > 0.7) [-1, 1].forEach(function (s) { var q = (t * 1.2) % 1; c.globalAlpha = 1 - q; el(c, s * (58 + q * 24), o + 4 - Math.sin(q * 3.14) * 20, 4, 5, "#fff"); c.globalAlpha = 1; });
    },
    zirkus: function (c, f, t) {
        himmel(c, "#3a2468", "#7a3f8a"); c.save(); c.globalAlpha = 0.35 * f; weg(c, "M-70-100 L-44 70 H44Z M70-100 L-44 70 H44Z", "#fff2b0"); c.restore(); el(c, 0, 88, 100, 26, "#7d1220"); el(c, 0, 82, 94, 23, "#f0c98a"); weg(c, "M-52 84 H52 L44 58 H-44Z", "#3b8fd9", "#1b3f74"); [-30, 0, 30].forEach(function (x) { stern(c, x, 71, 8, "#ffe26b"); });
        for (var i = 0; i < 3; i++) { var a = t * 3 + i * 2.094; if (f > 0.5) { el(c, Math.cos(a) * 60, -8 + Math.sin(a) * 52, 8.5, 8.5, "#fff"); el(c, Math.cos(a) * 60, -8 + Math.sin(a) * 52, 7, 7, ["#e5484d", "#ffc93c", "#38a169"][i]); } }
        fips(c, 0, 22 - Math.abs(Math.sin(t * 4)) * 8 * f, 0.72, 1, t); c.save(); c.translate(0, 22 - Math.abs(Math.sin(t * 4)) * 8 * f); weg(c, "M-19-34 V-64 H19 V-34Z", "#2b3a4d", "#141d29"); weg(c, "M-19-44 H19 V-35 H-19Z", "#e5484d"); weg(c, "M-31-35 H31 V-28 H-31Z", "#2b3a4d", "#141d29"); c.restore();
        [-1, 1].forEach(function (s) { var in0 = mix(0, 74, f); weg(c, "M" + s * 110 + "-100 V100 H" + s * (in0 + 4 * f) + " Q" + s * (in0 + 14 * f) + " 0 " + s * in0 + "-100Z", "#d8333c", "#7d1220"); for (var k = 1; k < 5; k++) weg(c, "M" + s * mix(in0, 110, k / 5) + "-96 V98", null, "#a81f2a", 4); }); for (i = 0; i < 8; i++) weg(c, "M" + (-104 + i * 26) + "-100 h26 v22 q-13 17-26 0Z", i % 2 ? "#ffc93c" : "#e5484d", "#7d1220", 2.500);
        if (f > 0.6) for (i = 0; i < 12; i++) { var q = (t * 0.35 + i * 0.29) % 1; c.save(); c.translate(-66 + (i * 37) % 132, -80 + q * 150); c.rotate(t * 3 + i); c.fillStyle = ["#ffc93c", "#5fe0c8", "#ff7eb6"][i % 3]; c.fillRect(-3, -4, 6, 8); c.restore(); }
    },
    clown: function (c, f, t) {
        himmel(c, "#ffd7ea", "#fff3cf"); for (var i = 0; i < 9; i++) weg(c, "M" + (-110 + i * 26) + "-100 h13 l-6 26Z", i % 2 ? "#3b6fd4" : "#e5484d");
        var y = f * Math.sin(t * 6) * 3; c.save(); c.translate(0, y);
        weg(c, "M-60 104 Q-56 58 0 56 Q56 58 60 104Z", "#ffc93c", "#7a5200"); [[-30, "#e5484d"], [30, "#3b6fd4"]].forEach(function (p) { weg(c, "M0 62 L" + p[0] + " 50 L" + p[0] + " 78Z", p[1], "#2b1708", 2.5); });
        [-1, 1].forEach(function (k) { [[50, -22, 20], [58, 2, 18], [46, 20, 15]].forEach(function (q) { el(c, k * q[0], q[1], q[2], q[2], "#f0641e"); }); });
        el(c, 0, 4, 50, 52, "#8f5a3a"); el(c, 0, 4, 47, 49, "#ffe6cf"); [-19, 19].forEach(function (x) { el(c, x, -12, 13, 16, "#fff"); if (f > 0.5) weg(c, "M" + (x - 8) + "-8 Q" + x + "-20 " + (x + 8) + "-8", null, "#2b1708", 4); else { el(c, x, -8, 5, 7, "#2b1708"); weg(c, "M" + (x - 9) + " " + (x < 0 ? -26 : -33) + " L" + (x + 9) + " " + (x < 0 ? -33 : -26), null, "#8f3f0c", 4); } });
        if (f > 0.5) weg(c, "M-28 20 Q0 " + (58 + Math.sin(t * 9) * 4) + " 28 20 Q0 30-28 20Z", "#b5323a", "#7d1220"); else { weg(c, "M-20 38 Q0 22 20 38", null, "#b5323a", 6); el(c, 24, 6 + (t * 14) % 22, 4, 6, "#6cc3f0"); }
        el(c, 0, 8, 14, 14, "#7d1220"); el(c, 0, 8, 11.5, 11.5, "#ea3f47"); el(c, -4, 4, 3.5, 3, "#fff"); weg(c, "M-24-42 L4-88 L26-40Z", "#8747d6", "#38146b"); el(c, 4, -88, 8, 8, "#ffc93c"); c.restore();
        if (f > 0.5) for (i = 0; i < 12; i++) { var q = (t * 0.5 + i * 0.31) % 1; el(c, -90 + (i * 47) % 180, -90 + q * 180, 4, 4, ["#e5484d", "#3b6fd4", "#38a169", "#8a4fd0"][i % 4]); }
    },
    giraffe: function (c, f, t) {
        himmel(c, "#9fdcf7", "#fff6d8"); el(c, 0, 120, 150, 50, "#7cc96a"); weg(c, "M64 100 Q70 20 58-60", null, "#7a4b22", 13); [[50, -74, 30], [78, -58, 28], [26, -62, 20], [60, -48, 24]].forEach(function (b) { el(c, b[0], b[1], b[2], b[2] * 0.75, "#3f9f58"); });
        var y = mix(26, -46, f), k = f > 0.5 ? Math.sin(t * 7) * 2.5 : Math.sin(t * 1.5), x = mix(-6, -2, f);
        weg(c, "M-84 104 V66 Q-84 46-60 46 H-34 V104 H-48 V82 H-70 V104Z", "#f5c04a", "#7a4a00"); weg(c, "M-60 62 Q-50 40 " + (x - 24) + " " + (y + 14) + " L" + (x + 2) + " " + (y + 18) + " Q-22 56-32 76Z", "#f5c04a", "#7a4a00");
        [[-72, 64], [-54, 70], [-42, 54]].forEach(function (p) { el(c, p[0], p[1], 6, 5, "#b36b1e"); }); for (var i = 1; i < 4; i++) el(c, mix(-46, x - 12, i / 4), mix(58, y + 16, i / 4), 5, 5, "#b36b1e");
        [-20, -8].forEach(function (a) { weg(c, "M" + (x + a) + " " + (y - 8) + " v-20", null, "#7a4a00", 4); el(c, x + a, y - 30, 5, 5, "#7a4a00"); }); weg(c, "M" + (x - 26) + " " + (y - 4) + " l-16-6 l12 14Z", "#f5c04a", "#7a4a00", 2.5);
        el(c, x - 8, y + 2, 23, 18, "#7a4a00"); el(c, x - 8, y + 2, 20.5, 15.5, "#f5c04a"); el(c, x + 10, y + 8 + k * 0.4, 16, 11, "#7a4a00"); el(c, x + 10, y + 8 + k * 0.4, 13.5, 8.5, "#ffe3a3"); el(c, x + 18, y + 5, 2, 2, "#7a4a00");
        if (f > 0.5) { el(c, x - 6, y - 3, 5, 6, "#241509"); el(c, x - 7.500, y - 5, 2, 2, "#fff"); el(c, x + 28, y + 2 + k, 10, 5, "#4cae62", -0.6); } else weg(c, "M" + (x - 12) + " " + (y - 2) + " q6 5 12 0", null, "#241509", 3.5);
    },
    ufo: function (c, f, t) {
        himmel(c, "#1a1f56", "#6b5fb8"); [[-80, -60], [-52, -84], [70, -78], [88, -34], [-88, -14], [20, -90]].forEach(function (s) { stern(c, s[0], s[1], 4.5, "#ffeaa8"); });
        el(c, 0, 122, 150, 58, "#b9a7e6"); [[-62, 84, 13], [58, 90, 16], [-20, 92, 8]].forEach(function (p) { el(c, p[0], p[1], p[2], p[2] * 0.35, "#9885cf"); });
        var y = mix(48, -18, f) + (f > 0.5 ? Math.sin(t * 2.5) * 6 : 0), w = f > 0.5 ? Math.sin(t * 1.8) * 0.08 : 0.2 * (1 - f);
        if (f > 0.2) { c.save(); c.globalAlpha = 0.5 * f; weg(c, "M-26 " + (y + 14) + " L-58 92 Q0 104 58 92 L26 " + (y + 14) + "Z", "#fff08a"); c.restore(); }
        c.save(); c.translate(0, y); c.rotate(w); weg(c, "M-32-6 Q-32-52 0-52 Q32-52 32-6Z", "rgba(190,240,255,.55)", "#2b3a75"); weg(c, "M-15-4 Q-18-34 0-34 Q18-34 15-4Z", "#7ddc6c", "#1f5a24", 2.5);
        [-7, 7].forEach(function (x) { weg(c, "M" + x + "-32 L" + x * 1.8 + "-43", null, "#1f5a24", 2.5); el(c, x * 1.8, -44, 3, 3, "#ffd84a"); if (f > 0.5) { el(c, x, -21, 5, 6.5, "#fff"); el(c, x, -20, 2.6, 4, "#17212e"); } else weg(c, "M" + (x - 4) + "-20 q4 4 8 0", null, "#17212e", 2.5); });
        weg(c, f > 0.5 ? "M-7-12 Q0-3 7-12Z" : "M-5-9 Q0-13 5-9", f > 0.5 ? "#b5323a" : null, "#17212e", 2); weg(c, "M-70 6 Q-54-12 0-12 Q54-12 70 6 Q50 24 0 24 Q-50 24-70 6Z", "#c9d3e6", "#2b3a75"); weg(c, "M-60 3 Q0 14 60 3", null, "#f4f8fb", 4);
        [-46, -23, 0, 23, 46].forEach(function (x, i) { el(c, x, 13 - Math.abs(x) * 0.09, 5.500, 5.500, "#2b3a75"); el(c, x, 13 - Math.abs(x) * 0.09, 4, 4, f > 0.4 ? ["#ff5a63", "#ffd84a", "#4fd08a"][(i + Math.floor(t * 5)) % 3] : "#7d86a3"); }); c.restore();
    },
    dino: function (c, f, t) {
        himmel(c, "#ffdfa3", "#fff6dc"); weg(c, "M20 54 L56-24 L68-24 L110 54Z", "#a8704f", "#5e3614"); if (f > 0.5) [0, 0.5].forEach(function (k) { var q = (t * 0.4 + k) % 1; c.save(); c.globalAlpha = 1 - q; el(c, 62 + q * 10, -32 - q * 50, 8 + q * 12, 8 + q * 10, "#cfc4bd"); c.restore(); });
        el(c, 0, 116, 150, 64, "#8fce6b"); [[-86, 40], [-74, 34]].forEach(function (p) { weg(c, "M" + p[0] + " 78 Q" + p[0] + " 50 " + (p[0] - 10) + " " + p[1], null, "#2f8a4a", 6); });
        var y = mix(26, -18, f), h = f > 0.5 ? Math.abs(Math.sin(t * 6)) * 5 : 0; c.save(); c.translate(-4, -h);
        weg(c, "M30 84 Q82 84 88 " + mix(66, 40, f) + " Q66 72 38 50Z", "#3fae62", "#14532d"); weg(c, "M-40 " + (y + 24) + " Q-46 86-20 88 H26 Q48 84 42 56 Q30 22-6 " + (y + 14) + "Z", "#4cc06f", "#14532d"); el(c, -8, 68, 20, 16, "#d6f3b0"); [[-22, 88], [20, 88]].forEach(function (p) { el(c, p[0], p[1] + h, 13, 7, "#14532d"); el(c, p[0], p[1] + h - 1, 10.500, 5, "#3fae62"); });
        [[14, 30], [32, 44], [44, 60]].forEach(function (p) { weg(c, "M" + (p[0] - 7) + " " + (p[1] + 4) + " L" + (p[0] + 8) + " " + (p[1] - 10) + " L" + (p[0] + 9) + " " + (p[1] + 9) + "Z", "#ff9d2e", "#8a4a00", 2); });
        if (f > 0.5) weg(c, "M-54 " + (y + 14) + " L-78 " + (y + 28 + Math.sin(t * 8) * 4) + " L-30 " + (y + 30) + "Z", "#b5323a", "#14532d"); el(c, -40, y, 41, 28, "#14532d"); el(c, -40, y, 38, 25, "#4cc06f"); el(c, -70, y - 6, 2.500, 2.500, "#14532d");
        if (f > 0.5) { el(c, -36, y - 9, 9, 10, "#fff"); el(c, -38, y - 9, 4.500, 6, "#17212e"); [-62, -48, -34].forEach(function (x) { weg(c, "M" + x + " " + (y + 18) + " l5 9 l5-9Z", "#fff", "#14532d", 1.5); }); } else { weg(c, "M-44 " + (y - 8) + " q8 7 16 0", null, "#14532d", 4); c.fillStyle = "#5a3a12"; c.font = "800 24px sans-serif"; [0, 0.5].forEach(function (k) { var q = (t * 0.4 + k) % 1; c.save(); c.globalAlpha = 1 - q; c.fillText("z", -66 + q * 12, -8 - q * 34); c.restore(); }); }
        weg(c, "M-24 62 q-14 4-12 12", null, "#14532d", 6); c.restore();
    },
    party: function (c, f, t) {
        himmel(c, f > 0.4 ? "#4a2f8f" : "#2c2f52", f > 0.4 ? "#ff8fb8" : "#565c86"); var farben = ["#ff5a63", "#ffd84a", "#4fd08a", "#5aa2ff", "#ff8be0"], i;
        [[-84, -34], [-58, -4]].forEach(function (y, r) { weg(c, "M-110 " + y[0] + " Q0 " + (y[0] + 60) + " 110 " + y[0], null, "#1d1838", 3); for (i = 0; i < 7; i++) { var u = (i + 0.5) / 7, x = -110 + 220 * u, h = y[0] + 60 * 2 * u * (1 - u), an = f > 0.4 && (i + r + Math.floor(t * 3)) % 3; if (an) { c.save(); c.globalAlpha = 0.35; el(c, x, h + 9, 15, 15, farben[(i + r) % 5]); c.restore(); } el(c, x, h + 9, 7, 9, an ? farben[(i + r) % 5] : "#7d83a8"); } });
        el(c, 0, 120, 150, 50, f > 0.4 ? "#8a4fd0" : "#3d4068"); weg(c, "M-84 62 H-28 V92 H-84Z", "#e5484d", "#5f1021"); weg(c, "M-84 72 H-28", null, "#fff", 5); weg(c, "M-72 62 V48 H-40 V62Z", "#fff3c4", "#7a5200"); weg(c, "M-56 48 V36", null, "#3b6fd4", 4); if (f > 0.4) el(c, -56, 31, 4, 6 + Math.sin(t * 14), "#ffc93c");
        [[72, "#ff77c0", 0], [90, "#4fd08a", 1.500]].forEach(function (b) { var y = 18 + Math.sin(t * 1.5 + b[2]) * 4; weg(c, "M" + b[0] + " " + (y + 18) + " Q" + (b[0] - 6) + " 66 " + (b[0] - 8) + " 88", null, "#fff", 2); el(c, b[0], y, 15, 19, b[1]); el(c, b[0] - 5, y - 7, 3.500, 5, "rgba(255,255,255,.7)"); });
        var s = f > 0.4 ? Math.abs(Math.sin(t * 5)) * 9 : 0; fips(c, 14, 58 - s, 0.62, f > 0.4 ? 1 : 0.7, t); weg(c, "M-4 " + (30 - s) + " L14 " + (-14 - s) + " L32 " + (30 - s) + " Q14 " + (22 - s) + "-4 " + (30 - s) + "Z", "#2bbfb3", "#07444f"); el(c, 14, -15 - s, 6, 6, "#ffd84a");
        if (f > 0.4) for (i = 0; i < 16; i++) { var q = (t * 0.4 + i * 0.29) % 1; c.save(); c.translate(-95 + (i * 53) % 190, -100 + q * 200); c.rotate(t * 3 + i); c.fillStyle = farben[i % 5]; c.fillRect(-4, -2.500, 8, 5); c.restore(); }
    },
    ente: function (c, f, t) {
        himmel(c, "#bfe9ff", "#eefaff"); for (var i = -4; i < 5; i++) weg(c, "M" + i * 26 + "-100 V60 M-110 " + (i * 26 - 10) + " H110", null, "#fff", 3); el(c, 0, 112, 150, 40, "#e7b98a");
        var w = mix(46, 24, f), y = w - 14 + (f > 0.5 ? Math.sin(t * 3) * 3 : 0); weg(c, "M62-20 V-58 H30 V-46", null, "#6f8296", 9); if (f > 0.05 && f < 1) weg(c, "M30-42 V" + w, null, "#4aa8ee", 9);
        if (f > 0.02) weg(c, "M-70 " + w + " H70 L58 78 H-58Z", "#4aa8ee"); c.save(); c.translate(-6, y); weg(c, "M-34-2 Q-46-20-50-14 Q-46 16-14 17 H16 Q40 12 30-6 Q18-14 4-8Z", "#ffd23c", "#8a5a00"); el(c, 22, -22, 19, 18, "#8a5a00"); el(c, 22, -22, 16.500, 15.500, "#ffd23c"); weg(c, "M36-24 L54-19 L36-13Z", "#ff8a1f", "#8a3f00", 2.500);
        if (f > 0.5) { el(c, 27, -26, 3.500, 4.500, "#241509"); el(c, 26, -28, 1.300, 1.500, "#fff"); } else weg(c, "M22-25 q5 4 9 0", null, "#241509", 3); weg(c, "M-20-2 Q-8 12 8 0", null, "#8a5a00", 3); c.restore();
        weg(c, "M-86 " + mix(40, 40, f) + " H86 Q80 88 50 90 H-50 Q-80 88-86 40Z", "#fff", "#5a7a94"); weg(c, "M-92 34 H92 V46 H-92Z", "#f4f8fb", "#5a7a94"); [-52, 52].forEach(function (x) { el(c, x, 94, 9, 7, "#c98a1f"); });
        if (f > 0.4) [[-60, 22, 11], [-44, 28, 9], [50, 24, 12], [66, 30, 8], [32, 30, 8]].forEach(function (b, k) { el(c, b[0], b[1] + Math.sin(t * 2 + k) * 2, b[2], b[2], "#9ccfe8"); el(c, b[0], b[1] + Math.sin(t * 2 + k) * 2, b[2] - 1.800, b[2] - 1.800, "#f5fcff"); });
    },
    pirat: function (c, f, t) {
        himmel(c, "#8fd6ff", "#e8f8ff"); el(c, 66, -66, 16, 16, "#ffd84a"); el(c, -58, -64, 24, 9, "#fff"); weg(c, "M-110 62 Q-40 48 20 62 T110 58 V110 H-110Z", "#f0cf8a", "#b08a42");
        var y = mix(28, 2, f) + Math.sin(t * 2) * 3 * f; c.save(); c.translate(0, y); c.rotate(mix(0.22, Math.sin(t * 1.500) * 0.05, f)); weg(c, "M0 18 V-78", null, "#6b3f16", 7); weg(c, "M-38-58 Q0-46 38-58 Q46-20 36 0 Q0 10-36 0 Q-46-20-38-58Z", "#fff", "#40486e"); weg(c, "M-40-40 Q0-28 41-40 M-41-20 Q0-8 41-20", null, "#e5484d", 8);
        weg(c, "M2-78 H30 L22-70 L30-62 H2Z", "#26323e", "#141d29", 2); weg(c, "M-66 14 H66 Q60 44 40 46 H-40 Q-60 44-66 14Z", "#a8642b", "#54300f"); weg(c, "M-62 26 H62", null, "#54300f", 2.500); [-32, 0, 32].forEach(function (x) { el(c, x, 34, 6, 6, "#54300f"); el(c, x, 34, 3.500, 3.500, "#ffd84a"); }); fips(c, 44, 2, 0.3, f > 0.5 ? 1 : 0.2, t); c.restore();
        if (f > 0) { var o = mix(110, 40, f); weg(c, "M-110 " + o + " q14 " + (Math.sin(t * 2) * 6 - 5) + " 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V110 H-110Z", "rgba(47,134,214,.88)", "#fff", 3.500); }
    },
    kaktus: function (c, f, t) {
        himmel(c, mix(0, 1, f) > 0.5 ? "#9cc4dd" : "#ffd98a", f > 0.5 ? "#e9f4e0" : "#fff1c9"); if (f < 0.6) { c.save(); c.globalAlpha = 1 - f; el(c, 58, -58, 22, 22, "#ffb52e"); c.restore(); } weg(c, "M-110 70 Q-50 48 0 64 T110 60 V110 H-110Z", "#edbf74", "#b07c34");
        var g = f > 0.5 ? "#3fae62" : "#8fa05a", r = f > 0.5 ? "#14532d" : "#56612c", b = Math.sin(t * 2) * 2 * f; [["M-34 22 V-4", 16], ["M-34 24 H0", 16], ["M36 10 V-20", 16], ["M36 12 H0", 16], ["M0 74 V-34", 34]].forEach(function (k) { weg(c, k[0], null, r, k[1] + 5); }); [["M-34 22 V-4", 16], ["M-34 24 H0", 16], ["M36 10 V-20", 16], ["M36 12 H0", 16], ["M0 74 V-34", 34]].forEach(function (k) { weg(c, k[0], null, g, k[1]); });
        weg(c, "M-8-28 l4 6 M8-34 l-4 6 M-9 32 l5 5 M9 40 l-5 5 M-8 58 l4 5 M8 60 l-4 5", null, "#fff", 2.500); [-7, 7].forEach(function (x) { if (f > 0.5) { el(c, x, -6, 4, 5, "#17212e"); } else weg(c, "M" + (x - 4) + "-6 q4 4 8 0", null, "#17212e", 3); }); weg(c, f > 0.5 ? "M-8 6 Q0 16 8 6Z" : "M-6 12 Q0 6 6 12", f > 0.5 ? "#b5323a" : null, "#17212e", 2.500);
        if (f > 0.4) [[0, -54, 12], [-34, -15, 8], [36, -31, 8]].forEach(function (p) { for (var i = 0; i < 6; i++) { var a = i * 1.047; el(c, p[0] + Math.cos(a) * p[2] * 0.75, p[1] + Math.sin(a) * p[2] * 0.75, p[2] * 0.55, p[2] * 0.55, "#ff6fae"); } el(c, p[0], p[1], p[2] * 0.45, p[2] * 0.45, "#ffd84a"); });
        if (f > 0.05) { c.save(); c.translate(mix(-190, -8, f), b); [[-40, -82, 26], [-8, -92, 32], [28, -82, 26]].forEach(function (p) { el(c, p[0], p[1], p[2], p[2] * 0.65, "#7f93ab"); }); c.restore(); if (f > 0.6) for (var i = 0; i < 12; i++) { var q = (t * 0.9 + i * 0.37) % 1; weg(c, "M" + (-84 + i * 15) + " " + (-66 + q * 128) + " v9", null, "#3b8fe0", 3.500); } }
    },
    feuerwehr: function (c, f, t) {
        himmel(c, "#2c3568", "#8a7fb8"); [[-80, -70], [-30, -84], [40, -80], [82, -58]].forEach(function (s) { stern(c, s[0], s[1], 4.500, "#ffeaa8"); }); el(c, 0, 114, 150, 50, "#4f8f5a"); var z = Math.sin(t * 9) * 4, g = 1 - f;
        weg(c, "M42 78 L90 66 M42 66 L90 78", null, "#6b3f16", 9); if (g > 0.15) { c.save(); c.translate(58, 70); c.scale(g * 1.350, g * 1.350); weg(c, "M-28 0 Q-34-34 " + (-12 + z) + "-52 Q-8-34 0-64 Q" + (14 - z) + "-40 18-50 Q34-26 28 0Z", "#ff7a1f", "#a83200"); weg(c, "M-14 0 Q-16-20 0-34 Q16-18 14 0Z", "#ffe26b"); c.restore(); for (var i = 0; i < 7; i++) { var u = (t * 0.6 + i * 0.29) % 1; c.save(); c.globalAlpha = (1 - u) * g; el(c, 58 - u * 60 + i * 7, 20 - u * 90 + i * 4, 3, 3, "#ffc93c"); c.restore(); } } else [0, 0.5].forEach(function (k) { var q = (t * 0.4 + k) % 1; c.save(); c.globalAlpha = 1 - q; el(c, 66 + q * 8, 56 - q * 60, 8 + q * 10, 8 + q * 8, "#e4e9f2"); c.restore(); });
        c.save(); c.translate(mix(-140, 0, Math.min(1, f * 2)), 0); weg(c, "M-90 28 H-34 V74 H-90Z M-34 38 H-12 L-2 56 V74 H-34Z", "#e5262f", "#5f0a10"); weg(c, "M-28 43 H-15 L-8 56 H-28Z", "#c9ecff", "#5f0a10", 2.500); weg(c, "M-88 48 H-36", null, "#fff", 6); weg(c, "M-86 20 H-22 M-78 14 V26 M-62 14 V26 M-46 14 V26", null, "#dfe8ef", 4); [-72, -18].forEach(function (x) { el(c, x, 76, 12, 12, "#26323e"); el(c, x, 76, 5, 5, "#dfe8ef"); }); el(c, -24, 34, 6, 5, Math.floor(t * 5) % 2 ? "#3b8fe0" : "#bfe0ff"); c.restore();
        if (f > 0.5 && f < 1) weg(c, "M-4 48 Q30 0 64 56", null, "#7cc9ff", 8); if (f >= 1) { stern(c, 24, 0, 9 + Math.sin(t * 5) * 2, "#ffd84a"); stern(c, 58, -14, 7, "#fff"); }
    },
    nilpferd: function (c, f, t) {
        himmel(c, "#a9e4f5", "#e9fbef"); el(c, 0, 116, 150, 48, f > 0.5 ? "#6fc0ea" : "#9a7448"); weg(c, "M84 100 V-74 H40", null, "#6f8296", 9); weg(c, "M22-74 H58 L48-60 H32Z", "#dfe8ef", "#4a5d70"); if (f > 0.2) for (var i = 0; i < 9; i++) { var q = (t * 1.300 + i * 0.27) % 1; weg(c, "M" + (mix(40, -44 + i * 14, 0.25 + q * 0.75)) + " " + (-56 + q * 80) + " v9", null, "#3b8fe0", 3.500); }
        c.save(); c.translate(-4, f > 0.5 ? Math.sin(t * 5) * 2 : 0); el(c, 0, 66, 58, 38, "#4b3a63"); el(c, 0, 66, 55, 35, "#a48cc4"); [-26, 26].forEach(function (x) { el(c, x, -14, 11, 12, "#4b3a63"); el(c, x, -14, 8, 9, "#e8a7c0"); }); el(c, 0, 8, 38, 28, "#4b3a63"); el(c, 0, 8, 35, 25, "#a48cc4"); el(c, 0, 32, 46, 24, "#4b3a63"); el(c, 0, 32, 43, 21, "#bda8d8"); [-16, 16].forEach(function (x) { el(c, x, 24, 5, 6, "#4b3a63"); if (f > 0.5) weg(c, "M" + (x - 7) + " 5 q7-9 14 0", null, "#241a33", 4); else el(c, x, 2, 4, 5, "#241a33"); });
        weg(c, f > 0.5 ? "M-22 38 Q0 56 22 38" : "M-16 44 Q0 36 16 44", null, "#4b3a63", 4); c.save(); c.globalAlpha = 1 - f; [[-34, 62, 15], [14, 80, 18], [30, 56, 12], [-20, 14, 10], [22, 36, 10], [8, -10, 9]].forEach(function (p) { el(c, p[0], p[1], p[2], p[2] * 0.75, "#6b4a24"); }); c.restore(); c.restore();
        if (f > 0.5) [[-46, 44, 10], [40, 50, 12], [-6, -20, 11], [12, -24, 8]].forEach(function (b) { el(c, b[0], b[1], b[2], b[2], "#9ccfe8"); el(c, b[0], b[1], b[2] - 2, b[2] - 2, "#fff"); });
    },
    brunnen: function (c, f, t) {
        himmel(c, "#8fd3ff", "#fff3d0"); weg(c, "M-100 60 V-20 L-76-44 L-52-20 V60Z", "#ffb98a", "#8a4a1f"); weg(c, "M52 60 V-30 L76-54 L100-30 V60Z", "#b9d88a", "#4f6a1f"); [[-76, 4], [76, -6]].forEach(function (p) { weg(c, "M" + (p[0] - 9) + " " + p[1] + " h18 v20 h-18Z", "#fff6d0", "#54412c", 2.500); }); el(c, 0, 116, 150, 54, "#e2cfae");
        if (f > 0.05) for (var i = 0; i < 7; i++) { var x = (i - 3) * 15 * f, h = (62 - Math.abs(i - 3) * 9 + Math.sin(t * 5 + i) * 4) * f; weg(c, "M0-12 Q" + x * 0.5 + " " + (-12 - h) + " " + x * 1.150 + " " + 52, null, i % 2 ? "#4aa8ee" : "#a9dcff", 5); }
        weg(c, "M-7 56 V-6 H7 V56Z", "#c3ccd8", "#4a5570"); weg(c, "M-24-10 H24 Q18 6 0 6 Q-18 6-24-10Z", "#dbe2ea", "#4a5570"); weg(c, "M-64 50 H64 L54 88 H-54Z", "#dbe2ea", "#4a5570"); el(c, 0, 50, 64, 13, "#4a5570"); el(c, 0, 50, 60, 10, f > 0.3 ? "#4aa8ee" : "#b5a184"); if (f < 0.4) weg(c, "M-30 50 l10 4 l6-6 M14 54 l8-6 l10 4", null, "#7d6a4c", 2.500); weg(c, "M-6 56 V8 H6 V56Z", "#c3ccd8"); fips(c, -74, 74, 0.36, f > 0.5 ? 1 : 0.3, t);
    },
    krake: function (c, f, t) {
        himmel(c, "#3fa3dc", "#174a86"); [[-78, 0], [80, 0.4], [66, 0.75]].forEach(function (p) { var q = (t * 0.3 + p[1]) % 1; el(c, p[0], 80 - q * 170, 6, 6, "rgba(255,255,255,.6)"); el(c, p[0], 80 - q * 170, 4, 4, "#3a94cf"); }); weg(c, "M-110 80 Q-50 66 0 80 T110 76 V110 H-110Z", "#f0cf8a", "#b08a42");
        var h = f > 0.5 ? 1 : 0, i; [[-62, 66], [62, 66]].forEach(function (p, k) { weg(c, "M" + (p[0] - 19) + " " + (p[1] - 8) + " V" + (p[1] + 14) + " H" + (p[0] + 19) + " V" + (p[1] - 8) + "Z", k ? "#3b6fd4" : "#e5484d", "#17212e"); el(c, p[0], p[1] - 9, 20, 7, "#17212e"); el(c, p[0], p[1] - 9, 17, 5, "#fff3dc"); });
        for (i = 0; i < 8; i++) { var s = i < 4 ? -1 : 1, k = i % 4, a = Math.sin(t * 8 + i * 1.600) * 12 * h, x = s * (18 + k * 17), y = [92, 82, 48, 10][k] + a - h * [0, 0, 6, 26][k]; [["#7a2348", 17], ["#ff7fa8", 11.500]].forEach(function (q) { weg(c, "M" + s * (8 + k * 6) + " 26 Q" + s * (24 + k * 15) + " " + (58 - k * 6) + " " + x + " " + y, null, q[0], q[1]); }); }
        weg(c, "M-40 30 Q-48-58 0-60 Q48-58 40 30 Q0 48-40 30Z", "#ff7fa8", "#7a2348"); [-15, 15].forEach(function (x) { el(c, x, -8, 11, 13, "#fff"); if (h) el(c, x, -7, 6, 8, "#2b1020"); else { weg(c, "M" + (x - 11) + "-14 H" + (x + 11), null, "#7a2348", 7); el(c, x, -3, 5, 5, "#2b1020"); } }); weg(c, h ? "M-12 14 Q0 32 12 14Z" : "M-9 20 H9", h ? "#b5323a" : null, "#7a2348", 3.500);
        if (h) [[-74, 0], [70, 0.5]].forEach(function (p) { var q = (t * 0.6 + p[1]) % 1; c.save(); c.globalAlpha = 1 - q; weg(c, "M" + p[0] + " " + (-20 - q * 44) + " v-18 q8 2 8 10", null, "#ffe26b", 4); el(c, p[0] - 4, -19 - q * 44, 6, 4.500, "#ffe26b"); c.restore(); });
    },
    gluehwurm: function (c, f, t) {
        himmel(c, "#141b48", "#3f4b8c"); [[-78, -62], [-40, -86], [30, -84], [80, -60], [86, -8]].forEach(function (s) { stern(c, s[0], s[1], 4, "#cfd6ff"); }); weg(c, "M-110 74 Q-40 58 20 76 T110 68 V110 H-110Z", "#1f4a3c"); weg(c, "M-86 84 Q-92 44-76 20 M-70 88 Q-70 60-60 44 M78 86 Q86 50 72 26", null, "#2f7a55", 7);
        var y = f > 0.5 ? Math.sin(t * 2.500) * 7 : 8; if (f > 0.05) { c.save(); c.globalAlpha = f * (0.8 + Math.sin(t * 4) * 0.12); c.fillStyle = root.TueftelBild.rad(c, 38, y + 18, 4, 92, ["#fff8a0", "rgba(255,240,90,0)"]); c.fillRect(-100, -100, 200, 200); c.restore(); }
        c.save(); c.translate(0, y); el(c, 40, 18, 27, 23, "#2b1f14"); el(c, 40, 18, 24, 20, f > 0.4 ? "#fff36b" : "#7c7f5a"); weg(c, "M30 0 Q25 18 30 36 M46-2 Q43 18 46 37", null, f > 0.4 ? "#d8a800" : "#55583c", 3); var w = f > 0.5 ? Math.sin(t * 22) * 0.25 : 0.4; el(c, 10, -20, 15, 30, "rgba(214,232,255,.85)", 0.6 + w); el(c, -6, -20, 14, 27, "rgba(214,232,255,.85)", -0.2 + w); el(c, 4, 14, 25, 20, "#2b1f14"); el(c, 4, 14, 22, 17, "#8a5a34");
        weg(c, "M-40-20 Q-46-44-58-46 M-24-22 Q-22-46-10-50", null, "#2b1f14", 4); el(c, -58, -46, 5, 5, "#ffc93c"); el(c, -10, -50, 5, 5, "#ffc93c"); el(c, -30, 4, 30, 28, "#2b1f14"); el(c, -30, 4, 27, 25, "#a8713f"); [-41, -20].forEach(function (x) { el(c, x, -2, 8, 9, "#fff"); el(c, x, f > 0.5 ? -2 : 1, 4, 5.500, "#17212e"); }); weg(c, f > 0.5 ? "M-42 14 Q-31 28-20 14Z" : "M-38 20 Q-31 14-24 20", f > 0.5 ? "#b5323a" : null, "#2b1f14", 3); c.restore();
    },
    fledermaus: function (c, f, t) {
        himmel(c, "#1b2154", "#5b4f9e"); el(c, 54, -52, 28, 28, "#fff3c4"); el(c, 46, -58, 6, 6, "#ecdca0"); el(c, 62, -44, 4, 4, "#ecdca0"); [[-80, -30], [-20, -88], [86, 6]].forEach(function (s) { stern(c, s[0], s[1], 4.500, "#ffeaa8"); }); weg(c, "M-110-62 Q-60-50-20-66 Q0-70 6-62", null, "#4a2f1a", 12); weg(c, "M-110 80 Q-30 56 40 78 T110 70 V110 H-110Z", "#2a3358");
        var x = f > 0.5 ? Math.sin(t * 1.200) * 14 : mix(-38, 0, f), y = mix(-8, 14, f) + (f > 0.5 ? Math.sin(t * 2.400) * 8 : 0); c.save(); c.translate(x, y); c.rotate(Math.PI * (1 - Math.min(1, f * 1.600)));
        if (f > 0.5) { var h = Math.sin(t * 9) * 16; [-1, 1].forEach(function (s) { weg(c, "M" + s * 14 + "-2 Q" + s * 40 + " " + (-34 - h) + " " + s * 80 + " " + (-20 - h) + " Q" + s * 70 + " " + (2 - h * 0.5) + " " + s * 62 + " 14 Q" + s * 50 + " 2 " + s * 42 + " 20 Q" + s * 30 + " 8 " + s * 14 + " 24Z", "#7a5ab8", "#2b1a4d"); }); }
        else [-1, 1].forEach(function (s) { weg(c, "M0-10 Q" + s * 34 + "-6 " + s * 26 + " 40 Q" + s * 8 + " 34 0 26Z", "#7a5ab8", "#2b1a4d"); });
        if (f > 0.5) el(c, 0, 14, 20, 24, "#9a7ad0"); weg(c, "M-24-20 L-28-52 L-6-34Z M24-20 L28-52 L6-34Z", "#9a7ad0", "#2b1a4d"); el(c, 0, -14, 28, 25, "#2b1a4d"); el(c, 0, -14, 25, 22, "#a98ade"); if (f > 0.5) [-10, 10].forEach(function (a) { el(c, a, -17, 7, 8, "#fff"); el(c, a, -16, 4, 5, "#17212e"); }); else weg(c, "M-16-16 q6 5 12 0 M4-16 q6 5 12 0", null, "#2b1a4d", 3.500);
        weg(c, "M-9-4 Q0 6 9-4", null, "#2b1a4d", 3); weg(c, "M-6-1 l2 6 l3-5Z M6-1 l-2 6 l-3-5Z", "#fff"); c.restore();
    },
    chamaeleon: function (c, f, t) {
        himmel(c, "#c9f2d2", "#f3fbe0"); [[-74, -70, 0.5], [70, -76, -0.6], [88, 6, -0.3], [-92, 10, 0.4]].forEach(function (p) { el(c, p[0], p[1], 34, 15, "#58b86a", p[2]); }); weg(c, "M-110 62 Q0 44 110 58", null, "#5e3614", 17); weg(c, "M-110 62 Q0 44 110 58", null, "#a8703c", 11);
        var hue = function (k) { return f > 0.4 ? "hsl(" + ((t * 50 + k * 45) % 360) + ",75%,60%)" : "#a9adb5"; }, r = f > 0.4 ? "#3a2468" : "#5c6068"; [["#", 14], ["", 9]].forEach(function (q) { weg(c, "M46 26 Q82 26 80 60 Q76 86 56 78 Q46 68 58 62", null, q[0] ? r : hue(4), q[1]); });
        weg(c, "M-52 14 Q-30-44 16-34 Q56-24 52 30 Q20 48-30 40Z", hue(2), r); c.save(); c.clip(new root.Path2D("M-52 14 Q-30-44 16-34 Q56-24 52 30 Q20 48-30 40Z")); [-24, 0, 24].forEach(function (x, i) { weg(c, "M" + x + "-50 Q" + (x + 14) + " 0 " + x + " 50", null, hue(i * 2), 13); }); c.restore(); weg(c, "M-52 14 Q-30-44 16-34 Q56-24 52 30 Q20 48-30 40Z", null, r); [-18, 28].forEach(function (x) { weg(c, "M" + x + " 34 V54 M" + (x - 8) + " 56 H" + (x + 8), null, r, 9); });
        weg(c, "M-32-34 Q-58-52-70-30 Q-92-12-88 6 Q-66 24-34 16Z", hue(0), r); el(c, -62, -14, 14, 14, r); el(c, -62, -14, 11, 11, "#fff"); el(c, -62 + Math.sin(t * 1.500) * 4, -13, 5.500, 5.500, "#17212e"); weg(c, f > 0.4 ? "M-86 4 Q-70 18-52 6" : "M-86 8 Q-70 2-56 8", null, r, 3.500);
        if (f > 0.5) [[-30, -76], [30, -62], [76, -30]].forEach(function (s, k) { stern(c, s[0], s[1], 7 + 3 * Math.sin(t * 5 + k), hue(k + 5)); });
    },
    einhorn: function (c, f, t) {
        himmel(c, f > 0.5 ? "#c8b6ff" : "#c3c9da", f > 0.5 ? "#ffe0f3" : "#e8ebf2"); el(c, 0, 118, 150, 48, f > 0.5 ? "#8fd89a" : "#aab8ac"); var m = f > 0.4 ? ["#ff6fae", "#ffb52e", "#5fc97a", "#5aa2ff", "#a56be8"] : ["#d5d8e0", "#c5c9d3", "#d5d8e0", "#c5c9d3", "#d5d8e0"], y = f > 0.5 ? Math.sin(t * 3) * 3 : 5;
        c.save(); c.translate(6, y); weg(c, "M-8 104 Q-14 50 8 22 L52 34 Q62 70 60 104Z", "#fff", "#6a6f8c"); [0, 1, 2, 3, 4].forEach(function (i) { weg(c, "M" + (14 + i * 5) + " " + (-46 + i * 10) + " Q" + (58 + i * 3) + " " + (-30 + i * 16) + " " + (44 + i * 6) + " " + (28 + i * 14 + Math.sin(t * 3 + i) * 4 * f), null, m[i], 13); }); weg(c, "M4-44 L12-70 L24-44Z", "#fff", "#6a6f8c");
        weg(c, "M22-48 Q44-20 30 20 Q0 36-22 38 Q-56 44-62 22 Q-60 4-34-14 Q-20-52 22-48Z", "#fff", "#6a6f8c"); weg(c, "M-24-32 L-46-90 L-4-46Z", f > 0.4 ? "#ffd84a" : "#c9ccd6", "#7a5200"); weg(c, "M-32-54 L-20-52 M-38-70 L-29-68", null, "#7a5200", 2.500); el(c, -48, 20, 4, 5, "#6a6f8c"); weg(c, "M-52 32 Q-40 " + mix(28, 40, f) + "-28 30", null, "#6a6f8c", 3.500); if (f > 0.5) { el(c, -10, -12, 7, 9, "#241a33"); el(c, -12.500, -16, 2.500, 3, "#fff"); el(c, -8, 8, 8, 5, "rgba(255,120,150,.5)"); } else weg(c, "M-18-10 q8 6 16 0", null, "#241a33", 4); c.restore();
        if (f > 0.4) [[-78, -40], [-60, -76], [-86, 34], [70, -74], [84, -20], [0, -88], [-66, 72]].forEach(function (s, k) { stern(c, s[0], s[1], 6 + 4 * Math.sin(t * 4 + k * 1.300), k % 2 ? "#fff" : "#ffd84a"); });
    },
    sternwarte: function (c, f, t) {
        himmel(c, "#10163f", "#4a4a96"); [[-84, -40], [-60, -78], [-20, -90], [84, -14], [-90, 6], [36, -88], [88, -70]].forEach(function (s, k) { stern(c, s[0], s[1], 4 + Math.sin(t * 3 + k), "#ffeaa8"); }); if (f > 0.2) { c.save(); c.globalAlpha = f; c.translate(50 + Math.sin(t * 0.8) * 5, -56 + Math.cos(t * 0.8) * 3); weg(c, "M0-9 L-86-34 L-4 9Z", "rgba(150,214,255,.75)"); weg(c, "M0-5 L-60-14 L-2 7Z", "rgba(255,255,255,.75)"); el(c, 0, 0, 12, 12, "#fff6c9"); el(c, 0, 0, 8, 8, "#fff"); c.restore(); }
        weg(c, "M-110 78 Q-30 44 40 62 T110 74 V110 H-110Z", "#263a4f"); if (f > 0.3) { c.save(); c.translate(0, 12); c.rotate(0.75); weg(c, "M-11 0 V" + -58 * f + " H11 V0Z", "#eef4f8", "#26323e"); weg(c, "M-15 " + -58 * f + " H15 V" + (-58 * f - 11) + " H-15Z", "#ffc93c", "#7a5200", 2.500); c.restore(); }
        var a = f * 0.62; weg(c, "M-46 18 V74 H46 V18Z", "#f4f1e6", "#40486e"); c.save(); c.translate(0, 18); [[-Math.PI, -1.571 - a * 0.250], [-1.571 + a * 1.500, 0]].forEach(function (k) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 50, k[0], k[1]); c.closePath(); c.fillStyle = "#7f93c8"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#26305f"; c.stroke(); }); c.restore(); weg(c, "M-52 14 H52 V24 H-52Z", "#5a6cab", "#26305f"); weg(c, "M-13 74 V46 Q0 34 13 46 V74Z", "#8a5a22", "#3b2410"); [-31, 31].forEach(function (x) { el(c, x, 46, 7, 8, "#26305f"); el(c, x, 46, 5, 6, f > 0.5 ? "#ffe26b" : "#56608f"); }); fips(c, -72, 72, 0.38, f > 0.5 ? 1 : 0.3, t);
    },
    seifenblasen: function (c, f, t) {
        himmel(c, "#ffe0ec", "#fff8dc"); el(c, 0, 116, 150, 48, "#a6dba0"); weg(c, "M14 78 V30 H84 V78Z", "#4fb8c9", "#0f4a55"); weg(c, "M20 30 L30 8 H68 L78 30Z", "#ffc93c", "#7a5200"); c.save(); c.translate(34, 56); c.rotate(f > 0.4 ? t * 4 : 0.3); for (var i = 0; i < 6; i++) { c.rotate(1.047); c.beginPath(); c.arc(12, 0, 5, 0, 7); c.lineWidth = 3; c.strokeStyle = "#e5262f"; c.stroke(); } el(c, 0, 0, 5, 5, "#fff"); c.restore(); el(c, 67, 46, 6, 6, f > 0.4 ? "#4fe08a" : "#7d1220"); weg(c, "M58 62 H78", null, "#0f4a55", 4); [24, 74].forEach(function (x) { el(c, x, 82, 9, 9, "#26323e"); });
        var h = f > 0.5 ? Math.abs(Math.sin(t * 4)) * 8 : 0; fips(c, -48, 58 - h, 0.68, f > 0.5 ? 1 : 0.5, t); if (f > 0.3) for (i = 0; i < 11; i++) { var q = (t * 0.22 + i * 0.191) % 1, r = 7 + (i * 5) % 11, x = 34 - q * 110 + Math.sin(t + i) * 10 + (i % 3) * 14, y = 44 - q * 140 + (i % 4) * 7; c.save(); c.globalAlpha = Math.min(1, (1 - q) * 3) * f; el(c, x, y, r, r, "rgba(190,228,255,.45)"); c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 2.500; c.strokeStyle = ["#5aa2ff", "#e06fc0", "#4fbf9a"][i % 3]; c.stroke(); el(c, x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.3, "#fff"); c.restore(); }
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
    [].concat(glocke || []).forEach(function (glocke) {
        [[7, "#6b7c8e"], [3.5, f > 0 ? "#ffc93c" : "#c8d3dd"]].forEach(function (k) { c.beginPath(); c.moveTo(glocke.x, glocke.y - 4); c.bezierCurveTo(glocke.x, glocke.y - 46, x, (y + glocke.y) / 2, x, y); c.lineWidth = k[0]; c.strokeStyle = k[1]; c.lineCap = "round"; c.stroke(); });
    });
    c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.save(); c.clip(); c.scale(r / 100, r / 100); szene(c, art, f, zeit); c.restore();
    c.beginPath(); c.arc(0, 0, r + 3, 0, 7); c.lineWidth = 11; c.strokeStyle = "#8a5a22"; c.stroke(); c.lineWidth = 6; c.strokeStyle = f > 0 ? "#ffd84a" : "#f0c07a"; c.stroke(); c.restore();
}

/* ── Aufträge im freien Bauen: w = fertiger Lauf aus tueftel-physik.js ── */
function typen(w, t) { return w.teile.filter(function (o) { return o.typ === t && (!o.teil.geladen || o.beweglich); }); }      // eine Kugel, die noch in der Kanone steckt, zählt nicht
var AUFTRAEGE = [
    { id: "domino5", text: "Lass 5 Dominosteine umfallen.", geschafft: function (w) { return typen(w, "domino").filter(function (o) { return Math.abs(o.koerper.getAngle()) > 0.8; }).length >= 5; } },
    { id: "feder2", text: "Lass eine Kugel über zwei Federn hüpfen.", geschafft: function (w) { return typen(w, "feder").filter(function (o) { return o.benutzt; }).length >= 2 && typen(w, "kugel").length === 1; } },
    { id: "schweben", text: "Lass eine Kugel in der Luft schweben.", geschafft: function (w) { return typen(w, "kugel").some(function (o) { if (!o.imWind || w.ruhig < 0.3 || o.draussen || o.koerper.getPosition().y > 4.4) return false; for (var k = o.koerper.getContactList(); k; k = k.next) if (k.contact.isTouching()) return false; return Math.abs(o.koerper.getLinearVelocity().y) < 0.2; }); } },
    { id: "hinauf", text: "Lass die Glocke klingeln. Alle Kugeln starten tiefer als die Glocke!", geschafft: function (w) { var g = typen(w, "glocke"), k = typen(w, "kugel"); return w.gewonnen && g.length === 1 && k.length > 0 && k.every(function (o) { return o.teil.y > g[0].teil.y + 90; }); } },
    { id: "zwei", text: "Lass zwei Glocken mit nur einer Kugel klingeln.", geschafft: function (w) { return typen(w, "kugel").length === 1 && typen(w, "glocke").filter(function (o) { return o.klang !== undefined; }).length >= 2; } },
    { id: "alle", text: "Bau eine Maschine, in der Rampe, Domino, Feder, Wippe und Ventilator mitmachen.", geschafft: function (w) { return w.gewonnen && ["rampe", "domino", "feder", "wippe", "ventilator"].every(function (t) { return typen(w, t).some(function (o) { return o.benutzt; }); }); } },
    { id: "ballon", text: "Lass die Glocke klingeln. Ein Luftballon muss sie treffen!", geschafft: function (w) { return typen(w, "glocke").some(function (o) { return o.von === "ballon"; }); } },
    { id: "raeder", text: "Lass vier Räder gemeinsam drehen. Ihre Zähne müssen sich berühren.", geschafft: function (w) { return typen(w, "zahnrad").concat(typen(w, "muehlrad")).filter(function (o) { return o.winkel && o.gedreht; }).length >= 4; } },
    { id: "ohne", text: "Lass die Glocke klingeln, ganz ohne Kugel und ohne Ballon.", geschafft: function (w) { return w.gewonnen && !typen(w, "kugel").length && !typen(w, "eisen").length && !typen(w, "ballon").length; } },
    { id: "schwimmen", text: "Füll ein Becken mit Wasser und lass eine Kugel darin schwimmen.", geschafft: function (w) { return typen(w, "becken").some(function (b) { return b.pegel > 80 && typen(w, "kugel").some(function (o) { return o.nass && !o.draussen && Math.abs(o.koerper.getPosition().x * 100 - b.teil.x) < 70 && o.koerper.getPosition().y * 100 < b.teil.y + 20; }); }); } },
    { id: "licht", text: "Lass einen Ballon mit dem Laser platzen. Der Strahl muss über zwei Spiegel gehen!", geschafft: function (w) { return typen(w, "laser").some(function (o) { return o.traf >= 2; }); } }
];
var api = { szene: szene, fenster: fenster, fips: fips, AUFTRAEGE: AUFTRAEGE, BILDER: Object.keys(SZENEN) };
if (typeof module === "object" && module.exports) module.exports = api; else root.TueftelMission = api;
})(typeof self !== "undefined" ? self : this);
