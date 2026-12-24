/* ============================================================
   tueftel-labor.js — Forscherlabor: einstellen, vermuten, zuschauen
   Versuche: tueftel-versuche.js · Helfer (Fenster, Knöpfe, Vorlesen) kommen aus tueftel-spiel.js
   ============================================================ */
(function (root) {
"use strict";
var P = root.TueftelPhysik, V = root.TueftelVersuche, Bild = root.TueftelBild, Mission = root.TueftelMission, Ton = root.TueftelTon;
root.TueftelLabor = function (h) {      // h: Helfer und Spielstand
var $ = h.$, el = h.el, knopf = h.knopf, v = null, stufe = null, tippAntwort = "", lauf = null, ende = null, merken = {}, dauer = 0, vorher = 0, massK = 1, grund = null, runde = 0, offenerSticker = false;

function getan(x) { return h.stand().labor[x.id] || {}; }
function fertig(x) { return x.stufen.every(function (s) { return getan(x)[s.id]; }); }
function auf(x) { return h.geloest() >= x.ab || Object.keys(getan(x)).length > 0; }

/* ── Bild ────────────────────────────────────────────────── */
function linie(c, l, farbe, dick, tiefer) { c.beginPath(); l.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1] + tiefer); else c.moveTo(q[0], q[1] + tiefer); }); c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = dick; c.strokeStyle = farbe; c.stroke(); }
function schrift(c, text, x, y, g, farbe, lage) { c.font = "800 " + g + "px system-ui, sans-serif"; c.textAlign = lage || "center"; c.textBaseline = "middle"; c.lineWidth = 6; c.lineJoin = "round"; c.strokeStyle = "#fffdf6"; c.strokeText(text, x, y); c.fillStyle = farbe || "#22384d"; c.fillText(text, x, y); }
function bahnen(c, linien) {
    linien.forEach(function (l) {
        [0.12, 0.5, 0.88].forEach(function (t) {      // Stützen
            var q = l[Math.round(t * (l.length - 1))], a = l[0], z = l[l.length - 1]; if (l.length === 2) q = [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t];
            var unten = Math.min(P.BODEN, linien.length > 1 && l === linien[0] ? q[1] + 46 : P.BODEN); if (unten - q[1] > 24) { linie(c, [[q[0], q[1] + 12], [q[0], unten]], "#84490f", 9, 0); linie(c, [[q[0], q[1] + 12], [q[0], unten]], "#dba05a", 5, 0); }
        });
        linie(c, l, "#84490f", V.DICK + 2, V.DICK / 2 + 1); linie(c, l, "#eda844", V.DICK - 3, V.DICK / 2 + 1); linie(c, l, "rgba(255,255,255,0.6)", 2, 4);
    });
}
// Schrift im Bild wird auf kleinen Bildschirmen nicht mitverkleinert: mindestens 14 Pixel
function gross(g) { return Math.max(g, 14 / massK); }
function fahne(c, x, y, text, blass, hoch) {
    var g = gross(19), b = g * 4.3, h = g * 1.35, o = y - 62 - hoch * (h + 5), l = Math.min(x, 912 - b);      // nicht über den Bildrand c.globalAlpha = blass ? 0.75 : 1; linie(c, [[x, y], [x, o]], "#4a5d70", 4, 0); c.beginPath(); c.rect(l, o, b, h); c.fillStyle = "#2468c9"; c.fill(); c.font = "800 " + g + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(text, l + b / 2, o + h / 2 + 1); c.globalAlpha = 1; }
function felder(c) {
    ["#cfe6f8", "#ffe9a8", "#ffcfae"].forEach(function (f, i) {
        var x = V.KANTE + i * V.FELD; c.fillStyle = f; c.fillRect(x, P.BODEN, V.FELD, 36); c.lineWidth = 3; c.strokeStyle = "#6b5226"; c.strokeRect(x, P.BODEN, V.FELD, 36);
        c.font = "800 " + Math.min(34, gross(25)) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#22384d"; c.fillText(i + 1, x + V.FELD / 2, P.BODEN + 18);
    });
}
function zielband(c, y1, y2) { for (var i = 0; i * 10 < y2 - y1; i++) for (var k = 0; k < 2; k++) { c.fillStyle = (i + k) % 2 ? "#fff" : "#22384d"; c.fillRect(V.ZIEL + k * 10, y1 + i * 10, 10, 10); } }
function drehpfeil(c, x, y, r, rechts, farbe) {
    var a = -2.12, z = -1.02, s = rechts ? z : a, d = rechts ? 1 : -1; [["#fff", 13], [farbe, 7]].forEach(function (f) {
        c.beginPath(); c.arc(x, y, r, a, z); c.lineWidth = f[1]; c.strokeStyle = f[0]; c.lineCap = "round"; c.stroke();
        var px = x + Math.cos(s) * r, py = y + Math.sin(s) * r, w = s + d * Math.PI / 2; c.beginPath(); c.moveTo(px + Math.cos(w + 2.5) * 20, py + Math.sin(w + 2.5) * 20); c.lineTo(px + Math.cos(w) * 5, py + Math.sin(w) * 5); c.lineTo(px + Math.cos(w - 2.5) * 20, py + Math.sin(w - 2.5) * 20); c.lineJoin = "round"; c.stroke();
    });
}
// Ein Versuch: x = Versuch, s = Stufe, l = laufender oder fertiger Lauf (oder nichts: Startstellung)
function male(c, x, s, l, frueher) {
    var a = x.aufbau(s), i;
    if (x.id === "rampe") felder(c);
    if (x.id === "rennen") { zielband(c, a.linien[0][0][1] - 40, a.linien[0][0][1] + 130); zielband(c, a.linien[1][0][1] + 20, a.linien[1][0][1] + 215); }
    bahnen(c, a.linien);
    Object.keys(frueher || {}).forEach(function (k) { var st = x.stufen.filter(function (q) { return q.id === k; })[0]; if (st && k !== s.id) fahne(c, V.KANTE + frueher[k], P.BODEN, st.text, true, 2 - x.stufen.indexOf(st)); });
    if (x.id === "raeder") {
        Bild.merkeZaehne(a.dinge);
        a.dinge.forEach(function (t, n) { Bild.teil(c, Object.assign({ fest: true }, t, { rad: l ? l.w.teile[n].winkel || 0 : 0 })); });
        var e = a.dinge[0], z = a.dinge[a.dinge.length - 1], w = l ? l.w.teile[0].winkel || 0 : 0; linie(c, [[e.x, e.y], [e.x + Math.cos(w + 2.4) * 40, e.y + Math.sin(w + 2.4) * 40]], "#7a1f1f", 11, 0); linie(c, [[e.x, e.y], [e.x + Math.cos(w + 2.4) * 40, e.y + Math.sin(w + 2.4) * 40]], "#e5484d", 7, 0);
        Mission.fips(c, e.x - 96, e.y + 34, 0.72, 1, 0); drehpfeil(c, e.x, e.y, 70, true, "#c2454a");
        if (l && l.fertig) for (i = 1; i < s.n; i++) drehpfeil(c, a.dinge[i].x, a.dinge[i].y, 70, i % 2 === 0, i % 2 ? "#2468c9" : "#c2454a");
        else schrift(c, "?", z.x, z.y - 80, 48, "#2468c9");
        return;
    }
    a.dinge.forEach(function (t, n) { var k = l && l.w.dinge[n].koerper, p = k && l.w.ort(n); Bild.teil(c, k ? { typ: t.typ, x: p[0], y: p[1], winkel: k.getAngle() } : t); });
    if (x.id === "rampe" && l && l.fertig) fahne(c, V.KANTE + l.weit, P.BODEN, s.text, false, 2 - x.stufen.indexOf(s));
    if (x.id === "rennen") {
        a.linien.forEach(function (b, n) { schrift(c, n ? s.unten : s.oben, 130, b[0][1] - 24, gross(25), "#22384d", "left"); });
        if (l && l.fertig) a.linien.forEach(function (b, n) { if (l.ergebnis === "gleich" || l.ergebnis === (n ? "b" : "a")) schrift(c, l.ergebnis === "gleich" ? "Gleichzeitig!" : "Gewonnen!", 640, b[0][1] + (n ? 20 : -8), gross(34), "#17803a"); });
    }
}
function zeichne() {
    if (!v) return;
    var b = $("laborBild"), c = b.getContext("2d"), s = v.sicht, f = b.width / s[2];
    if (!grund || grund.width !== b.width || grund.versuch !== v) {      // Kulisse nur einmal malen
        grund = document.createElement("canvas"); grund.width = b.width; grund.height = b.height; grund.versuch = v; var k = grund.getContext("2d"); k.setTransform(f, 0, 0, f, -s[0] * f, -s[1] * f); Bild.hintergrund(k);
    }
    massK = b.clientWidth / s[2] || 1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(grund, 0, 0); c.setTransform(f, 0, 0, f, -s[0] * f, -s[1] * f); male(c, v, stufe, lauf || ende, v.id === "rampe" ? merken : null);
}
function passe() {
    if (!v || $("laborVersuch").hidden) return;
    var b = $("laborBild"), breit = $("laborTafel").clientWidth, hoch = matchMedia("(orientation: portrait)").matches ? 9999 : innerHeight - $("laborTafel").getBoundingClientRect().top - scrollY - 14, w = Math.max(200, Math.floor(Math.min(breit, hoch * 2))), d = Math.min(2, root.devicePixelRatio || 1);
    b.style.width = w + "px"; b.style.height = w / 2 + "px"; if (b.width !== Math.round(w * d)) { b.width = Math.round(w * d); b.height = Math.round(w * d / 2); } zeichne();
}
addEventListener("resize", passe);

/* ── Sticker fürs Album und Vorschau auf den Karten ──────── */
function sticker(c, x, y, r, id, t) {
    c.save(); c.translate(x, y); c.scale(r / 100, r / 100); c.save(); c.beginPath(); c.arc(0, 0, 100, 0, 7); c.clip(); c.fillStyle = { rampe: "#cfeafa", rennen: "#d9f2dc", raeder: "#fdeec4" }[id]; c.fillRect(-100, -100, 200, 200);
    var k = t % 2 / 2;
    if (id === "rampe") { linie(c, [[-90, -20], [50, 60]], "#84490f", 16, 0); linie(c, [[-90, -20], [50, 60]], "#eda844", 11, 0); Bild.teil(c, { typ: "eisen", x: -62 + k * 80, y: -30 + k * 46, winkel: k * 5 }); Bild.teil(c, { typ: "kiste", x: 72, y: 45 }); }
    if (id === "rennen") { linie(c, [[-95, -28], [95, 0]], "#84490f", 12, 0); linie(c, [[-95, 48], [95, 76]], "#84490f", 12, 0); Bild.teil(c, { typ: "kugel", x: -60 + k * 100, y: -47 + k * 15, winkel: k * 5 }); Bild.teil(c, { typ: "eisen", x: -60 + k * 100, y: 29 + k * 15, winkel: k * 5 }); c.save(); c.translate(-V.ZIEL + 62, 0); zielband(c, -90, 90); c.restore(); }
    if (id === "raeder") { var a = [{ typ: "zahnrad", x: -45, y: 18 }, { typ: "zahnrad", x: 45, y: 18 }]; Bild.merkeZaehne(a); a.forEach(function (o, i) { Bild.teil(c, Object.assign({ fest: true, rad: (i ? -1 : 1) * t }, o)); }); drehpfeil(c, -45, 18, 64, true, "#c2454a"); drehpfeil(c, 45, 18, 64, false, "#2468c9"); }
    c.restore(); c.beginPath(); c.arc(0, 0, 104, 0, 7); c.lineWidth = 16; c.strokeStyle = "#1f5c8a"; c.stroke(); c.lineWidth = 9; c.strokeStyle = "#7cc4ef"; c.stroke(); c.restore();
}

/* ── Übersicht im Labor ──────────────────────────────────── */
function halt() { lauf = null; runde++; }
function zeige() {
    halt(); v = null; ende = null; h.zeigeSeite("labor"); h.adresse("labor"); $("laborTitel").textContent = "Forscherlabor"; $("laborWahl").hidden = false; $("laborVersuch").hidden = true; $("laborOhr").hidden = true; scrollTo(0, 0);
    var b = $("laborWahl"); b.textContent = "";
    V.ALLE.forEach(function (x) {
        var offen = auf(x), n = Object.keys(getan(x)).length, k = el("button", "versuchkarte" + (offen ? "" : " zu")), c = el("canvas"), m = Bild.leinwand(c, 150, 150), fehlt = x.ab - h.geloest();
        sticker(m, 75, 75, 62, x.id, 0.8); c.style.width = c.style.height = ""; k.appendChild(c); k.appendChild(el("b", "", x.titel));
        k.appendChild(el("span", "", !offen ? "Noch " + fehlt + (fehlt === 1 ? " Mission" : " Missionen") : fertig(x) ? "Erforscht!" : n + " von " + x.stufen.length + " ausprobiert")); if (!offen) k.appendChild(h.icon("schloss")); else if (fertig(x)) k.classList.add("da");
        k.onclick = function () { if (offen) { Ton.spiele("klick"); oeffne(x); } else { Ton.spiele("nein"); h.wackel(k); h.lies("Dieser Versuch ist noch zu. Löse noch " + (fehlt === 1 ? "eine Mission." : fehlt + " Missionen.")); } };
        b.appendChild(k);
    });
    $("laborZu").focus({ preventScroll: true });
}

/* ── Ein Versuch ─────────────────────────────────────────── */
function oeffne(x) {
    halt(); v = x; ende = null; merken = {}; offenerSticker = false; h.zeigeSeite("labor"); h.adresse("labor-" + x.id); $("laborTitel").textContent = x.titel; $("laborWahl").hidden = true; $("laborVersuch").hidden = false; scrollTo(0, 0);
    // Der Reihe nach: mit dem ersten noch nicht ausprobierten Aufbau anfangen
    stelle(x.stufen.filter(function (s) { return !getan(x)[s.id]; })[0] || x.stufen[0]); passe();
}
function sage(text, klasse) { $("laborText").textContent = text; $("laborSagt").className = klasse || ""; h.lies(text); $("laborOhr").hidden = !h.ohrGeht(); }
function stelle(s) { halt(); $("laborFertig").hidden = !offenerSticker; ende = null; stufe = s; tippAntwort = ""; knoepfe(); sage(v.frage(s)); passe(); }
function knoepfe() {
    var fokus = [].concat([].slice.call($("laborStufen").children), [].slice.call($("laborAntworten").children)).indexOf(document.activeElement);
    var a = $("laborStufen"), b = $("laborAntworten"), naechste = ende && v.stufen.filter(function (s) { return !getan(v)[s.id]; })[0]; a.textContent = b.textContent = "";
    v.stufen.forEach(function (s) {
        var k = knopf(s.text, "", s === naechste ? "ruf" : "", function () { Ton.spiele("klick"); stelle(s); }); k.setAttribute("aria-pressed", s === stufe); if (getan(v)[s.id]) { k.appendChild(el("i", "haken", "✓")); k.setAttribute("aria-label", s.text + ", schon ausprobiert"); } k.disabled = !!lauf; a.appendChild(k);
    });
    v.antworten.forEach(function (x) {
        var k = knopf(x.text, x.bild || "", "", function () { tippAntwort = x.id; los(); }); if (tippAntwort === x.id) k.classList.add("getippt"); k.disabled = !!lauf; b.appendChild(k);
    });
    $("laborNochmal").hidden = !ende; b.hidden = !!ende; $("laborTippfrage").textContent = ende ? "Dein Tipp: " + v.antworten.filter(function (x) { return x.id === tippAntwort; })[0].text : lauf ? "Schau genau hin!" : "2. Was glaubst du? Tipp an!";
    if (fokus >= 0) { var ziel = a.querySelector("[aria-pressed=true]"); if (ziel && !ziel.disabled) ziel.focus({ preventScroll: true }); }
}
function los() {
    if (lauf) return; $("laborFertig").hidden = true; Ton.spiele("start"); h.stopp(); lauf = v.starte(stufe); ende = null; dauer = 0; vorher = performance.now(); knoepfe(); var ich = ++runde;
    if (innerHeight > innerWidth) $("laborTafel").scrollIntoView({ block: "nearest" });
    (function weiter(t) {
        if (ich !== runde || !lauf) return;
        dauer += Math.min(0.1, Math.max(0, (t || vorher) - vorher) / 1000); vorher = t || vorher;
        while (dauer >= P.DT && !lauf.fertig) { dauer -= P.DT; lauf.schritt(); }
        zeichne(); if (lauf.fertig) auswerten(); else requestAnimationFrame(weiter);
    })();
}
function auswerten() {
    ende = lauf; lauf = null; if (v.id === "rampe") merken[stufe.id] = ende.weit;
    var neu = !fertig(v) || offenerSticker, g = h.stand().labor[v.id] = getan(v), richtig = ende.ergebnis === tippAntwort; g[stufe.id] = 1; h.sichere(); Ton.spiele(richtig ? "sieg" : "setzen");
    knoepfe(); zeichne(); sage((richtig ? "Richtig geraten! " : "Überraschung! ") + (v.id === "rampe" ? "Feld " + ende.ergebnis + "! " : "") + stufe.satz, "erklaert");
    offenerSticker = neu && fertig(v); if (offenerSticker) { $("laborFertig").hidden = false; } else $("laborFertig").hidden = true;
    if (document.activeElement === document.body) $(offenerSticker ? "laborFertig" : "laborNochmal").focus({ preventScroll: true });
}
function geschafft() {
    offenerSticker = false; var x = v, d = h.fenster("Versuch erforscht!"), c = el("canvas", "szene"), k = Bild.leinwand(c, 150, 150); d.id = "erforscht"; h.konfetti(); Ton.spiele("sieg"); sticker(k, 75, 75, 62, x.id, 0.8); d.insertBefore(c, d.firstChild);
    d.appendChild(el("p", "warum", x.merke)); d.appendChild(el("p", "", "Der Forscher-Sticker klebt jetzt in deinem Album.")); h.vorlesbar(d, ["Versuch erforscht!", x.merke, "Der Forscher-Sticker klebt jetzt in deinem Album."]);
    h.reihe(d, [knopf("Album", "album", "", function () { d.close(); h.album(); }), knopf("Weiter tüfteln", "play", "gross", function () { d.close(); h.weiter(); })]).lastChild.focus(); $("laborFertig").hidden = true;
}
$("laborFertig").onclick = geschafft;
$("laborNochmal").onclick = function () { Ton.spiele("klick"); stelle(stufe); };
$("laborOhr").onclick = function () { h.sprich($("laborText").textContent); };
$("laborZu").onclick = function () { Ton.spiele("klick"); h.stopp(); if (v) zeige(); else { halt(); h.karte(); } };
addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("labor").hidden && !document.querySelector("dialog[open]")) $("laborZu").onclick(); });

return {
    ALLE: V.ALLE, zeige: zeige, oeffne: oeffne, auf: auf, fertig: fertig, sticker: sticker, halt: halt,
    beiHash: function (wo) { var x = V.ALLE.filter(function (x) { return wo === "labor-" + x.id && auf(x); })[0]; if (x) oeffne(x); else zeige(); },
    neue: function () { return V.ALLE.filter(function (x) { return auf(x) && !Object.keys(getan(x)).length; }).length; },
    zustand: function () { return { versuch: v && v.id, stufe: stufe && stufe.id, laeuft: !!lauf, ergebnis: ende && ende.ergebnis }; }
};
};
})(self);
