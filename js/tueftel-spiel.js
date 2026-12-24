/* ============================================================
   tueftel-spiel.js — Bedienung und Ablauf der Tüftelmaschine
   Physik: tueftel-physik.js · Bilder: tueftel-bild.js · Töne: tueftel-ton.js · Vorlesen: tueftel-stimme.js
   Level: data/tueftel-level.json
   ============================================================ */
(function () {
"use strict";
var VERSION = "2026.12.24.8";      // gleich wie APP_VERSION in app.js, ein Test passt auf
var P = TueftelPhysik, Bild = TueftelBild, Mission = TueftelMission, Ton = TueftelTon, Stimme = TueftelStimme;
var $ = function (id) { return document.getElementById(id); };
var FASSUNG = (/\?v=\w+/.exec(document.currentScript.src) || [""])[0];
var KEY = "ew-tueftel-v1", LUPE = 0.25, MAX_FREI = 60, RASTER = 5;
var WER = { rampe: "die Rampe", domino: "den Dominostein", feder: "die Feder", wippe: "die Wippe", ventilator: "den Ventilator", kugel: "die Kugel", glocke: "die Glocke", ballon: "den Luftballon", eisen: "die Eisenkugel", kiste: "die Kiste", eis: "die Eisbahn", pendel: "das Pendel", trampolin: "das Trampolin", aufzug: "den Seilzug", band: "das Laufband", rohr: "das Rohr", zahnrad: "das Zahnrad", muehlrad: "das Mühlrad", kanone: "die Konfetti-Kanone", tank: "den Wassertank", schlauch: "den Schlauch", becken: "das Becken", eimer: "den Eimer", laser: "den Laser", spiegel: "den Spiegel", tuer: "die Lichttür", schwebe: "die Ballonkugel", batterie: "die Batterie", kabel: "die Kabelrolle", motor: "den Motor", lift: "den Fahrstuhl", solar: "die Solarzelle", dynamo: "den Dynamo" };
var NOCH = { rampe: "eine Rampe", domino: "einen Dominostein", feder: "eine Feder", wippe: "eine Wippe", ventilator: "einen Ventilator", kugel: "eine Kugel", ballon: "einen Luftballon", eisen: "eine Eisenkugel", kiste: "eine Kiste", eis: "eine Eisbahn", pendel: "ein Pendel", trampolin: "ein Trampolin", aufzug: "einen Seilzug", band: "ein Laufband", rohr: "ein Rohr", zahnrad: "ein Zahnrad", muehlrad: "ein Mühlrad", kanone: "eine Konfetti-Kanone", tank: "einen Wassertank", schlauch: "einen Schlauch", becken: "ein Becken", eimer: "einen Eimer", laser: "einen Laser", spiegel: "einen Spiegel", tuer: "eine Lichttür", schwebe: "eine Ballonkugel", batterie: "eine Batterie", kabel: "eine Kabelrolle", motor: "einen Motor", lift: "einen Fahrstuhl", solar: "eine Solarzelle", dynamo: "einen Dynamo" };
var MAL = ["", "einmal", "zweimal", "dreimal", "viermal", "fünfmal", "sechsmal", "siebenmal", "achtmal", "neunmal", "zehnmal", "elfmal", "zwölfmal"];
var KURZ = { rampe: "Rampe", domino: "Domino", feder: "Feder", wippe: "Wippe", ventilator: "Ventilator", kugel: "Kugel", glocke: "Glocke", ballon: "Ballon", eisen: "Eisenkugel", kiste: "Kiste", eis: "Eisbahn", pendel: "Pendel", trampolin: "Trampolin", aufzug: "Seilzug", band: "Laufband", rohr: "Rohr", zahnrad: "Zahnrad", muehlrad: "Mühlrad", kanone: "Kanone", tank: "Tank", schlauch: "Schlauch", becken: "Becken", eimer: "Eimer", laser: "Laser", spiegel: "Spiegel", tuer: "Lichttür", schwebe: "Ballonkugel", batterie: "Batterie", kabel: "Kabelrolle", motor: "Motor", lift: "Fahrstuhl", solar: "Solarzelle", dynamo: "Dynamo" };
// Wie viel Fips hilft (Einstellungen)
var HILFE = {
    nie: ["Nie", "Fips sagt nur, ob es geklappt hat. Der Tipp-Knopf ist weg."],
    knopf: ["Nur auf Knopfdruck", "Fips sagt, woran es lag. Hilfe gibt es nur mit dem Tipp-Knopf."],
    spaeter: ["Erst später", "Du darfst erst selbst tüfteln. Klappt es mehrmals nicht, hilft Fips Schritt für Schritt."],
    gleich: ["Sofort", "Fips sagt gleich, was noch fehlt, und gibt bald von selbst einen Tipp."]
};
var FRUEHER = { keine: "nie", wenige: "knopf", viele: "spaeter" };      // Namen aus alten Spielständen
var KAPITEL = [[0, "Erste Erfindungen"], [10, "Neue Werkzeuge"], [20, "Die Konfetti-Kanone"], [25, "Wasser marsch!"], [32, "Licht und Spiegel"], [37, "Große Abenteuer"], [49, "Strom an!"], [59, "Knifflige Maschinen"], [67, "Meisterwerkstatt"], [76, "Das große Kraftwerk"]];
var FREI = { id: "frei", frei: true, name: "Freies Bauen", aufgabe: "", fest: [], vorrat: Object.keys(WER).map(function (t) { return { typ: t, dreh: 0, anzahl: MAX_FREI }; }) };

// Freies Bauen: Vorrat in Gruppen, je Gruppe mindestens ein Blatt
var GRUPPEN = [["Rollen", ["kugel", "eisen", "kiste", "rampe", "eis", "band", "rohr", "glocke"]], ["Schubsen", ["domino", "feder", "wippe", "trampolin", "pendel", "ventilator", "ballon", "kanone"]], ["Wasser", ["tank", "schlauch", "becken", "eimer", "aufzug", "muehlrad", "zahnrad"]], ["Licht", ["laser", "spiegel", "tuer", "schwebe"]], ["Strom", ["batterie", "kabel", "motor", "lift", "solar", "dynamo"]]];
var jeVorher = 0, zuletzt = "", level = [], L = null;           // alle Aufgaben, aktuelle Aufgabe
var teile = [], wahl = null;        // eingesetzte Teile, gewähltes Teil
var zug = null, scharf = null;      // laufendes Ziehen, angetipptes Vorratsteil
var verlauf = [];                   // für „Rückgängig“
var lauf = null;                    // laufende Physik
var neuesBild = false;  // Diese Mission gerade zum ersten Mal geschafft
var amStueck = {};      // seit der letzten Pause gelöste Level
var nass = [];      // Weg des Wassers beim letzten Lauf
var spur = null, tipp = null, vermutung = "", fehl = 0, fehlJe = {}, tippJe = {}, festJe = {}, geholfen = {};      // Fehlversuche je Aufgabe, auch nach Verlassen und Wiederkommen
var bild = $("bild"), ctx = bild.getContext("2d"), mass = 1, neuMalen = true;

/* ── Spielstand (nur in diesem Browser) ──────────────────── */
var stand = { sterne: {}, gesehen: {}, siege: {}, labor: {}, bau: {}, eigene: [], auftraege: {}, ton: true, lupe: false, lesen: null, hilfe: "spaeter", entwickler: false, voll: false, reihe: 0, zuletzt: 0 };
function sauber(liste) {
    if (!Array.isArray(liste)) return [];
    return liste.filter(function (t) { return t && typeof t.typ === "string" && WER.hasOwnProperty(t.typ) && isFinite(t.x) && isFinite(t.y); }).slice(0, MAX_FREI)
        .map(function (t) { return neuesTeil(t, +t.x, +t.y, Math.round((+t.dreh || 0) / 15) * 15); });
}
// v: Vorlage aus Vorrat, Lösung oder Spielstand. Nur die Kanone hat eine Stärke (1 bis 3)
function neuesTeil(v, x, y, dreh) {
    var typ = P.TYPEN[v.typ], t = { typ: v.typ, x: x, y: y, dreh: typ.grenze ? Math.max(-typ.grenze, Math.min(typ.grenze, dreh || 0)) : dreh || 0 };
    if (typ.stufen) t.kraft = Math.max(1, Math.min(typ.stufen, Math.round(+v.kraft) || 1));
    return t;
}
function lade() {
    var s;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { return; }
    if (!s || typeof s !== "object") return;
    if (s.sterne && typeof s.sterne === "object") Object.keys(s.sterne).forEach(function (k) { var n = +s.sterne[k]; if (n > 0) stand.sterne[k] = Math.min(2, n); });
    if (s.bau && typeof s.bau === "object") Object.keys(s.bau).forEach(function (k) { stand.bau[k] = sauber(s.bau[k]); });
    if (s.siege && typeof s.siege === "object") Object.keys(s.siege).forEach(function (k) { stand.siege[k] = sauber(s.siege[k]); });
    if (Array.isArray(s.eigene)) stand.eigene = s.eigene.filter(function (e) { return e && typeof e.name === "string"; })
        .map(function (e) { return { name: e.name.slice(0, 24), teile: sauber(e.teile) }; });
    // Albumbilder, die das Kind schon angeschaut hat. Wer vor dem Album schon gespielt hat, bekommt nicht alles als „neu“ gezeigt
    Object.keys(s.gesehen && typeof s.gesehen === "object" ? s.gesehen : stand.sterne).forEach(function (k) { if (stand.sterne[k] || /^labor-/.test(k)) stand.gesehen[k] = 1; });
    if (s.labor && typeof s.labor === "object") TueftelVersuche.ALLE.forEach(function (x) { var g = s.labor[x.id]; if (g) x.stufen.forEach(function (q) { if (g[q.id]) (stand.labor[x.id] = stand.labor[x.id] || {})[q.id] = 1; }); });
    if (s.auftraege && typeof s.auftraege === "object") Mission.AUFTRAEGE.forEach(function (a) { if (s.auftraege[a.id]) stand.auftraege[a.id] = 1; });
    stand.ton = s.ton !== false; stand.lupe = !!s.lupe; stand.voll = s.voll === true; stand.entwickler = s.entwickler === true;
    stand.lesen = typeof s.lesen === "boolean" ? s.lesen : null; if (FRUEHER.hasOwnProperty(s.hilfe)) stand.hilfe = FRUEHER[s.hilfe]; else if (HILFE.hasOwnProperty(s.hilfe)) stand.hilfe = s.hilfe;
}
function sichere() {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, sterne: stand.sterne, gesehen: stand.gesehen, siege: stand.siege, labor: stand.labor, bau: stand.bau, eigene: stand.eigene, auftraege: stand.auftraege, ton: stand.ton, lupe: stand.lupe, lesen: stand.lesen, hilfe: stand.hilfe, entwickler: stand.entwickler, voll: stand.voll })); return true; }
    catch (e) { return false; }
}

// Ist das Spiel in zwei Tabs offen, übernimmt jeder den Stand des anderen, sonst gingen beim nächsten Speichern Sterne verloren
addEventListener("storage", function (e) {
    if (e.key !== KEY || !e.newValue) return;
    stand.sterne = {}; stand.gesehen = {}; stand.siege = {}; stand.labor = {}; stand.bau = {}; stand.auftraege = {}; stand.eigene = []; lade();
    if (L && $("karte").hidden) {      // dieselbe Aufgabe in beiden Tabs offen: auch die Teile übernehmen, aber nicht mitten im Lauf oder beim Ziehen
        if (lauf || zug) stand.bau[L.id] = teile;
        else if (JSON.stringify(sauber(stand.bau[L.id])) !== JSON.stringify(sauber(teile))) { merke(); teile = sauber(stand.bau[L.id]); wahl = null; geaendert(); }
    }
    var auf = document.querySelector("dialog[open]"), neu = function () { if (!$("karte").hidden) karte(); else if (!$("album").hidden) zeigBlatt(); else if (!$("labor").hidden && !Labor.zustand().versuch) Labor.zeige(); };
    if (auf) auf.addEventListener("close", neu, { once: true }); else neu();
});

// Fehlversuche überstehen ein Neuladen, aber nicht das Schließen der Seite
function merkeFehl() { try { sessionStorage.setItem(KEY, JSON.stringify(fehlJe)); } catch (e) {} }
try { Object.assign(fehlJe, JSON.parse(sessionStorage.getItem(KEY))); } catch (e) {}

/* ── Kleine Helfer ───────────────────────────────────────── */
function el(tag, klasse, text) { var e = document.createElement(tag); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; }
function icon(name) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); s.setAttribute("class", "i"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#i-" + name); s.appendChild(u); return s; }
function knopf(text, bildname, klasse, tu) { var b = el("button", "knopf " + (klasse || "")); if (bildname) b.appendChild(icon(bildname)); if (text) b.appendChild(el("span", "", text)); b.onclick = tu; return b; }
function sterne(n) {
    var d = el("div", "sterne"); d.setAttribute("role", "img"); d.setAttribute("aria-label", n + " von 2 Sternen");
    for (var i = 0; i < 2; i++) { var s = icon("stern"); s.setAttribute("class", "stern" + (i < n ? " da" : "")); d.appendChild(s); }
    return d;
}
// Text in der Sprechblase. Hinweise und alles mit laut werden vorgelesen, wenn Vorlesen an ist.
function sag(text, hinweis, laut) { zeigText(text, hinweis, laut); }
function zeigText(text, hinweis, laut) { $("text").textContent = text; $("sagen").classList.toggle("hinweis", !!hinweis); if (hinweis || laut) lies(typeof laut === "string" ? laut : text); }
function lies(text, warte, beiTeil) { if (Stimme.an()) Stimme.sprich(text, warte, beiTeil); }
// Lautsprecher in einem Fenster: liest immer auf Knopfdruck, bei eingeschaltetem Vorlesen auch von selbst
function vorlesbar(d, text, warte, beiTeil) {
    var b = el("button", "ohr"); b.appendChild(icon("ohr")); b.setAttribute("aria-label", "Vorlesen"); b.hidden = !Stimme.geht();
    b.onclick = function () { if (Stimme.spricht()) Stimme.stopp(); else Stimme.sprich(text, 0, beiTeil); }; d.appendChild(b);
    // „close“ meldet der Browser erst nachträglich. Da spricht vielleicht schon die nächste Aufgabe: also gleich beim Schließen verstummen
    var zu = d.close, selbst = false; d.close = function () { selbst = true; Stimme.stopp(); zu.call(d); };
    d.addEventListener("close", function () { if (!selbst) Stimme.stopp(); }); lies(text, warte, beiTeil);
}
function wackel(e) { e.classList.remove("wackel"); void e.offsetWidth; e.classList.add("wackel"); }
function fenster(titel) {
    var d = el("dialog"); d.appendChild(el("h2", "", titel));
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d); d.showModal(); return d;
}
function reihe(d, knoepfe) { var b = el("div", "btns"); knoepfe.forEach(function (k) { b.appendChild(k); }); d.appendChild(b); return b; }

/* ── Übersicht ───────────────────────────────────────────── */
function offen(i) {      // die zwei nächsten ungelösten Aufgaben sind immer spielbar
    if (stand.sterne[level[i].id] || stand.entwickler) return true;
    for (var k = 0, n = 0; k < i; k++) if (!stand.sterne[level[k].id]) n++;
    return n < 2;
}
var RANG = ["Neuling", "Bastel-Talent", "Tüftel-Profi", "Tüftel-Ass", "Tüftel-Genie"];
function kartenbild(art, f) {
    var c = el("canvas"), k; c.width = 400; c.height = 236; k = c.getContext("2d"); k.save(); k.scale(0.44, 0.44); Bild.hintergrund(k); k.restore();
    if (art) Mission.fenster(k, 200, 118, 98, art, f, 0.6); return c;
}
function zeigeSeite(id) { ["karte", "album", "labor", "spiel"].forEach(function (s) { $(s).hidden = s !== id; }); $("hand").hidden = true; if (id !== "labor") Labor.halt(); [].forEach.call(document.querySelectorAll(".konfetti"), function (k) { k.remove(); }); }
function geloest() { return level.filter(function (l) { return stand.sterne[l.id]; }).length; }
function zeigLabortuer() {      // Eingang ins Forscherlabor, sobald der erste Versuch offen ist
    var da = Labor.ALLE.filter(Labor.fertig).length, neu = Labor.neue(), t = $("labortuer"); t.hidden = !Labor.ALLE.some(Labor.auf); if (t.hidden) return;
    $("labortuerText").textContent = da === Labor.ALLE.length ? "Alle Versuche erforscht!" : da ? da + " von " + Labor.ALLE.length + " Versuchen erforscht" : "Rate, was passiert!"; $("laborNeu").hidden = !neu;
    Labor.sticker(Bild.leinwand($("labortuerBild"), 64, 64), 32, 32, 26, "raeder", 0.8);
}
function karte() {
    if (L) tippJe[L.id] = tipp;
    beende(); L = null; schliesseZug(); Stimme.stopp(); adresse("");
    zeigeSeite("karte"); $("hand").hidden = true;
    var f = $("felder"), dran = false, summe = 0; f.textContent = "";
    if (stand.entwickler) f.appendChild(el("p", "entwickler", "Entwicklermodus: Alle Level sind offen. Ausschalten kannst du ihn im Zahnrad."));
    level.forEach(function (l, i) {
        KAPITEL.forEach(function (k) { if (k[0] === i) f.appendChild(el("h2", "kapitel", k[1])); });
        var b = el("button", "feld"), z = el("div", "zeile"), auf = offen(i), n = stand.sterne[l.id] || 0; summe += n;
        b.appendChild(kartenbild(l.mission.bild, n ? 1 : 0)); z.appendChild(el("span", "", (i + 1) + ". " + l.mission.titel));
        b.appendChild(z);
        if (auf) b.appendChild(sterne(n)); else { b.appendChild(el("div", "schloss")).appendChild(icon("schloss")); b.classList.add("zu"); b.setAttribute("aria-disabled", "true"); }
        if (auf && !n && !dran) { dran = true; b.classList.add("dran"); }
        b.onclick = function () { if (auf) { Ton.spiele("klick"); oeffne(l); } else { Ton.spiele("nein"); wackel(b); lies("Diese Mission ist noch zu. Schaffe erst die Mission mit dem blauen Rand."); } };
        f.appendChild(b);
    });
    var b = el("button", "feld frei"), c = kartenbild(), z = el("div", "zeile"), k = c.getContext("2d"), n = Object.keys(stand.auftraege).length; k.scale(0.44, 0.44);
    [["ventilator", 80, 150, 0], ["kugel", 220, 150, 0], ["rampe", 370, 240, 15], ["feder", 600, 487, -15], ["domino", 740, 482, 0], ["domino", 800, 482, 0], ["glocke", 700, 130, 0], ["wippe", 260, 474, 15]]
        .forEach(function (t) { Bild.teil(k, { typ: t[0], x: t[1], y: t[2], dreh: t[3] }); });
    z.appendChild(el("span", "", "Freies Bauen")); b.appendChild(c); b.appendChild(z); b.appendChild(el("div", "neben", n + " von " + Mission.AUFTRAEGE.length + " Aufträgen"));
    b.onclick = $("zumBauen").onclick = function () { Ton.spiele("klick"); oeffne(FREI); };
    f.appendChild(b);
    var ziel = f.querySelector(".dran"); if (ziel && summe && ziel.getBoundingClientRect().bottom > innerHeight) ziel.scrollIntoView({ block: "center" });
    var max = level.length * 2; $("rang").textContent = "Dein Rang: " + RANG[Math.floor(summe / max * (RANG.length - 1))]; zeigNeue(); zeigLabortuer(); $("rangZahl").textContent = summe + " von " + max; $("balken").style.width = summe / max * 100 + "%";
}

/* ── Forscherlabor (tueftel-labor.js) ────────────────────── */
var Labor = TueftelLabor({ $: $, el: el, knopf: knopf, icon: icon, fenster: fenster, reihe: reihe, vorlesbar: vorlesbar, lies: function (t) { lies(t); }, sprich: function (t) { if (Stimme.spricht()) Stimme.stopp(); else Stimme.sprich(t); }, stopp: function () { Stimme.stopp(); }, ohrGeht: function () { return Stimme.geht(); }, wackel: wackel, konfetti: konfetti, adresse: adresse, sichere: sichere, karte: karte, geloest: geloest,
    stand: function () { return stand; }, album: function () { album(KAPITEL.length); }, weiter: function () { var l = level.filter(function (l) { return !stand.sterne[l.id]; })[0]; if (l) oeffne(l); else karte(); },
    zeigeSeite: function (id) { if (L) { tippJe[L.id] = tipp; beende(); L = null; schliesseZug(); } Stimme.stopp(); zeigeSeite(id); } });
$("labortuer").onclick = function () { Ton.spiele("klick"); Labor.zeige(); lies("Forscherlabor. Such dir einen Versuch aus!"); };

/* ── Album: Jede geschaffte Mission klebt hier als Bild ──── */
var blattNr = -1, ruhig = matchMedia("(prefers-reduced-motion: reduce)");
// Letzte Seite: Sticker aus dem Forscherlabor. Sie verhalten sich im Album wie Missionen
function stickerListe() { return Labor.ALLE.map(function (x) { return { id: "labor-" + x.id, versuch: x, mission: { titel: x.titel } }; }); }
function seitenTitel(k) { return k < KAPITEL.length ? KAPITEL[k][1] : "Forscherlabor"; }
function hatBild(l) { return l.versuch ? Labor.fertig(l.versuch) : !!stand.sterne[l.id]; }
function kapitelLevel(k) { if (k === KAPITEL.length) return stickerListe(); return level.slice(KAPITEL[k][0], KAPITEL[k + 1] ? KAPITEL[k + 1][0] : level.length); }
function istVoll(k) { return kapitelLevel(k).every(hatBild); }
function istNeu(l) { return hatBild(l) && !stand.gesehen[l.id]; }
function zeigNeue() {
    var n = level.concat(stickerListe()).filter(istNeu).length; $("albumNeu").hidden = !n; $("albumNeu").textContent = n;
    $("zumAlbum").setAttribute("aria-label", "Album" + (n ? ", " + n + (n === 1 ? " neues Bild" : " neue Bilder") : ""));
}
function album(k) {
    beende(); L = null; schliesseZug(); Stimme.stopp(); adresse("album");
    zeigeSeite("album"); scrollTo(0, 0);
    if (k === undefined) { KAPITEL.concat(0).some(function (x, i) { if (kapitelLevel(i).some(istNeu)) { k = i; return true; } }); }      // zuerst dorthin, wo ein neues Bild klebt
    if (k !== undefined) blattNr = k;
    if (blattNr < 0) {      // sonst dorthin, wo es weitergeht. Aber nie zuerst eine leere Seite, wenn es schon Bilder gibt
        blattNr = Math.max(0, KAPITEL.concat(0).findIndex(function (x, i) { return !istVoll(i); }));
        if (blattNr && !kapitelLevel(blattNr).some(function (l) { return stand.sterne[l.id]; })) blattNr--;
    }
    zeigBlatt(); $("albumZu").focus({ preventScroll: true });
    var n = document.querySelector("#bilder .neues"); if (n) n.parentNode.scrollIntoView({ block: "nearest" });
}
function zeigBlatt() {
    var alle = level.concat(stickerListe()), da = alle.filter(hatBild).length, voll = istVoll(blattNr), b = $("bilder"), laeufer = [];
    $("albumZahl").textContent = da + " von " + alle.length + " Bildern"; b.textContent = "";
    $("blattTitel").textContent = seitenTitel(blattNr); $("blattTitel").appendChild(el("small", "", voll ? ruhig.matches ? "Seite voll!" : "Seite voll! Alle Bilder bewegen sich." : "Seite " + (blattNr + 1) + " von " + (KAPITEL.length + 1)));
    $("blattVor").disabled = !blattNr; $("blattNach").disabled = blattNr === KAPITEL.length; $("album").classList.toggle("voll", voll);
    kapitelLevel(blattNr).forEach(function (l) {
        var n = hatBild(l), z = el("button", "klebe" + (n ? "" : " leer")), c, k;
        if (n) {
            c = el("canvas"); k = Bild.leinwand(c, 130, 130); c.style.width = c.style.height = ""; var maleBild = function (t) { if (l.versuch) Labor.sticker(k, 65, 65, 54, l.versuch.id, t); else Mission.fenster(k, 65, 65, 56, l.mission.bild, 1, t); }; maleBild(0.6); z.appendChild(c); laeufer.push([k, maleBild]);
            z.appendChild(el("span", "", l.mission.titel)); if (!l.versuch) z.appendChild(sterne(stand.sterne[l.id])); if (istNeu(l)) z.appendChild(el("i", "neues", "Neu!"));
        } else if (l.versuch) { z.appendChild(el("b", "", "?")).setAttribute("aria-hidden", "true"); z.appendChild(el("span", "", l.mission.titel)); z.setAttribute("aria-label", "Noch kein Sticker: " + l.mission.titel);
        } else { z.appendChild(el("b", "", "?")).setAttribute("aria-hidden", "true"); z.appendChild(el("span", "", (level.indexOf(l) + 1) + ". " + l.mission.titel)); z.setAttribute("aria-label", "Noch kein Bild: Mission " + (level.indexOf(l) + 1) + ", " + l.mission.titel); }
        z.onclick = function () { Ton.spiele("klick"); if (l.versuch) { if (Labor.auf(l.versuch)) Labor.oeffne(l.versuch); else Labor.zeige(); } else if (n) zeigKlebebild(l); else zeigLuecke(l); };
        b.appendChild(z);
    });
    var frisch = kapitelLevel(blattNr).filter(istNeu); if (frisch.length) { frisch.forEach(function (l) { stand.gesehen[l.id] = 1; }); sichere(); }
    if (voll && !ruhig.matches) bewege(laeufer);
}
// Volle Seite: Alle Bilder leben. 25 Bilder je Sekunde reichen und schonen den Akku
function bewege(laeufer) {
    var zuletzt = 0;
    (function weiter(t) {
        if (t && (!laeufer[0][0].canvas.isConnected || $("album").hidden)) return;
        if (t && t - zuletzt >= 40 && !document.querySelector("dialog[open]")) { zuletzt = t; laeufer.forEach(function (x) { x[0].clearRect(0, 0, 130, 130); x[1](0.6 + t / 1000); }); }
        requestAnimationFrame(weiter);
    })();
}
function blaettere(um) { Ton.spiele("klick"); Stimme.stopp(); blattNr = Math.max(0, Math.min(KAPITEL.length, blattNr + um)); zeigBlatt(); lies(seitenTitel(blattNr)); }
$("zumAlbum").onclick = function () { Ton.spiele("klick"); album(); lies("Dein Album. Tipp auf ein Bild!"); };
$("albumZu").onclick = function () { Ton.spiele("klick"); karte(); $("zumAlbum").focus({ preventScroll: true }); };
$("blattVor").onclick = function () { blaettere(-1); };
$("blattNach").onclick = function () { blaettere(1); };
addEventListener("keydown", function (e) {
    if ($("album").hidden || document.querySelector("dialog[open]") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") $("albumZu").onclick();
    else if ((e.key === "ArrowLeft" || e.key === "ArrowRight")) blaettere(e.key === "ArrowLeft" ? -1 : 1);
});
function maschinenbild(l, eigene) {
    var c = el("canvas"), k = c.getContext("2d"), a; c.width = 640; c.height = 358; k.scale(0.64, 0.64); Bild.hintergrund(k); Bild.merkeZaehne(l.fest.concat(eigene));
    Mission.fenster(k, l.mission.x, l.mission.y, 84, l.mission.bild, 1, 0.6, l.fest.filter(function (t) { return t.typ === "glocke"; }));
    a = l.fest.map(function (t) { return Object.assign({ fest: true }, t); }).concat(eigene);
    a.forEach(function (t) { if (t.typ === "ventilator") Bild.wind(k, t, 0.35, 0.35); });
    hinten(a).forEach(function (t) { Bild.teil(k, t); Bild.halter(k, t); });
    return c;
}
// Der Erklärsatz gilt für den vorgesehenen Weg. Wer anders baut, bekommt einen passenden Satz.
function erklaere(l, w, eigene) {
    var ueblich = l.loesung.every(function (s) { return w.teile.some(function (o) { return o.typ === s.typ && o.benutzt && eigene.indexOf(o.teil) >= 0; }); });
    return ueblich ? l.warum : "Du hast einen eigenen Weg gefunden! Auch hier gibt jedes Teil seine Bewegung an das nächste weiter.";
}
function zeigKlebebild(l) {      // groß und in Bewegung, dazu der Satz, warum es klappt
    var d = fenster(l.mission.titel), paar = el("div", "paar"), eigene = stand.siege[l.id], w = null; d.id = "klebebild";
    if (!eigene && stand.bau[l.id]) eigene = stand.bau[l.id];      // Spielstand von vor dem Album: Der letzte Bau zählt, wenn er klappt
    if (eigene) { w = P.rechne(l.fest.concat(eigene), true, 25); if (!w.gewonnen) eigene = w = null; }
    var satz = w ? erklaere(l, w, eigene) : l.warum, f = el("figure"); f.appendChild(maschinenbild(l, eigene || [])); f.appendChild(el("figcaption", "", eigene ? "Deine Maschine" : "Die Aufgabe"));
    paar.appendChild(lebendig(l.mission.bild, 1, true)); paar.appendChild(f); d.insertBefore(paar, d.firstChild);
    d.appendChild(el("p", "", l.mission.erfolg)); d.appendChild(el("p", "warum", satz));
    vorlesbar(d, [l.mission.titel, l.mission.erfolg, satz]);
    reihe(d, [knopf("Nochmal spielen", "play", "", function () { d.close(); oeffne(l); }), knopf("Zurück", "album", "gross", function () { d.close(); })]).lastChild.focus();
}
function zeigLuecke(l) {
    var i = level.indexOf(l), auf = offen(i), d = fenster("Hier fehlt noch ein Bild"), text = auf ? "Schaffe Mission " + (i + 1) + ", dann klebt es hier." : "Mission " + (i + 1) + " ist noch zu. Schaffe erst die Missionen davor."; d.id = "fehlt";
    d.appendChild(el("p", "", text)); vorlesbar(d, ["Hier fehlt noch ein Bild.", text]);
    reihe(d, [knopf("Zurück", "album", "", function () { d.close(); })].concat(knopf(auf ? "Hin da!" : "Nächste Mission", "play", "gross", function () { d.close(); oeffne(auf ? l : level.filter(function (x) { return !stand.sterne[x.id]; })[0]); }))).lastChild.focus();
}

/* ── Aufgabe öffnen ──────────────────────────────────────── */
// Offene Aufgabe steht in der Adresse: Nach dem Neuladen geht es dort weiter, wo das Kind war
function adresse(id) { history.replaceState(null, "", location.pathname + location.search + (id && "#" + id)); }
// Vollbild: blendet auf Android die Leisten des Browsers aus. Das iPhone kann das nicht, dort fehlt der Schalter
function kannVoll() { return !!document.fullscreenEnabled && matchMedia("(pointer: coarse)").matches && !matchMedia("(display-mode: standalone)").matches; }
function vollbild(an) {
    if (an && !document.fullscreenElement) { var v = document.documentElement.requestFullscreen({ navigationUI: "hide" }); if (v) v.catch(function () {}); }
    if (!an && document.fullscreenElement) document.exitFullscreen().catch(function () {});
}
function oeffne(l) {
    if (stand.voll && kannVoll()) vollbild(true);      // nach dem Wechsel in eine andere App wieder groß
    if (stand.lesen === null && Stimme.da()) { frageLesen(function () { oeffne(l); }); return; }
    if (L) tippJe[L.id] = tipp;
    adresse(l.id); beende(); L = l; teile = sauber(stand.bau[l.id]); wahl = scharf = spur = null; verlauf = []; fehl = +fehlJe[l.id] || 0; vermutung = "";
    tipp = tippJe[l.id] || { stufe: 0, ziel: -1 };
    // Gespeicherter Bau muss noch zum Vorrat passen (falls sich das Level geändert hat)
    if (!l.frei) l.vorrat.forEach(function (v) { var n = 0; teile = teile.filter(function (t) { return t.typ !== v.typ || ++n <= v.anzahl; }); });
    teile = teile.filter(function (t) { return l.vorrat.some(function (v) { return v.typ === t.typ; }); });
    zeigeSeite("spiel");
    $("auftrag").hidden = !l.frei;
    $("tipp").hidden = !!l.frei || stand.hilfe === "nie"; $("merken").hidden = !l.frei; $("frage").style.display = l.frei ? "none" : "";
    $("tipp").classList.remove("ruf");
    if (l.frei) naechsterAuftrag(); zeigFrage(); zeigVorrat(); passeAn(); sag(l.aufgabe);
    scrollTo(0, 0);
    if (!l.frei && !stand.sterne[l.id] && !teile.length) briefing(l); else { zeigHand(); lies(l.aufgabe); }
}
// Einmal beim ersten Spiel: Wer nicht lesen kann, hört die Frage
function frageLesen(weiter) {
    var d = fenster("Soll ich dir vorlesen?"), fertig = false; d.id = "lesefrage"; d.insertBefore(lebendig("fuchs", 1), d.firstChild);
    function wahl(ja) { return function () { fertig = true; setzeLesen(ja); d.close(); weiter(); }; }
    d.addEventListener("close", function () { if (!fertig) { setzeLesen(false); weiter(); } });
    reihe(d, [knopf("Ja, lies vor", "ohr", "gross", wahl(true)), knopf("Nein, ich lese selbst", "stumm", "", wahl(false))]);
    Stimme.sprich("Hallo! Ich bin Fips. Soll ich dir vorlesen? Dann drück auf den grünen Knopf.");
}
// Auftrag vorstellen: Bild, ein Satz, los
function briefing(l) {
    var d = fenster("Mission " + (level.indexOf(l) + 1)); d.id = "mission";
    d.insertBefore(lebendig(l.mission.bild, 0), d.firstChild);
    d.appendChild(el("p", "gross", l.mission.titel)); d.appendChild(el("p", "", l.mission.text));
    vorlesbar(d, [l.mission.titel, l.mission.text]);
    d.addEventListener("close", function () { if (L === l) { zeigHand(); lies(l.aufgabe); } });
    reihe(d, [knopf("Los!", "play", "gross", function () { d.close(); })]).lastChild.focus();
}
// Missionsbild, das sich bewegt, solange es zu sehen ist
function lebendig(art, f, vonVorn) {      // vonVorn: Die Szene passiert noch einmal, wie beim Klingeln
    var c = el("canvas", "szene"), g = innerHeight <= 520 ? 116 : 190, k = Bild.leinwand(c, g, g), seit = performance.now();
    (function weiter(t) { if (t && !c.isConnected) return; k.clearRect(0, 0, g, g); Mission.fenster(k, g / 2, g / 2, g / 2 - 11, art, vonVorn && !ruhig.matches ? f * Math.min(1, Math.max(0, ((t || seit) - seit - 500) / 1200)) : f, ((t || seit) - seit) / 1000); if (!ruhig.matches) requestAnimationFrame(weiter); })();
    return c;
}
function naechsterAuftrag() {
    var a = Mission.AUFTRAEGE.filter(function (x) { return !stand.auftraege[x.id]; })[0];
    L.aufgabe = a ? "Auftrag: " + a.text : "Alle Aufträge geschafft! Bau, was du willst.";
}
function pruefeAuftraege(w) {
    Mission.AUFTRAEGE.forEach(function (a) {
        if (stand.auftraege[a.id] || !a.geschafft(w)) return;
        stand.auftraege[a.id] = 1; sichere(); naechsterAuftrag(); lauf.auftrag = true; Ton.spiele("sieg"); konfetti(); sag("Auftrag geschafft: " + a.text, true);
    });
}
$("auftrag").onclick = function () {
    if (lauf) return; Ton.spiele("klick");
    var d = fenster("Aufträge"), u = el("div", "auftraege"); d.id = "auftraege";
    Mission.AUFTRAEGE.forEach(function (a) { var z = el("button", stand.auftraege[a.id] ? "da" : ""), s = icon("stern"); s.setAttribute("class", "stern" + (stand.auftraege[a.id] ? " da" : "")); z.appendChild(s); z.appendChild(el("span", "", a.text)); z.onclick = function () { if (Stimme.geht()) Stimme.sprich(a.text); }; u.appendChild(z); });
    d.appendChild(u); vorlesbar(d, "Das sind deine Aufträge. Tipp auf einen, dann lese ich ihn vor."); reihe(d, [knopf("Los!", "play", "gross", function () { d.close(); })]).lastChild.focus();
};
function geaendert() {
    stand.bau[L.id] = teile; sichere();
    zeigVorrat(); zeigGriffe(); neuMalen = true;
    var fertig = tipp.ziel >= 0 && erfuellt(tipp.ziel, tipp.genau), lob = fertig && tipp.stufe === 3 && !teile.some(function (t) { return P.pruefe(t, alle()); });      // kein Lob, solange sich Teile überlappen
    if (lob && !falsches() && rueckeZurecht()) { stand.bau[L.id] = teile; sichere(); }
    if (fertig) { tipp = { stufe: 1, ziel: -1 }; zeigVorrat(); }
    $("start").classList.toggle("ruf", !L.frei && L === level[0] && !stand.sterne[L.id] && teile.length > 0 && !fehl);
    if (lob && falsches()) sag("Super, das sitzt! Nimm jetzt noch " + WER[falsches().typ] + " weg.", true);
    else if (lob) { sag("Super, das sitzt! Drück auf Start und schau, was " + (L.loesung.some(function (s, i) { return !erfuellt(i); }) ? "noch fehlt." : "passiert."), true); }
    return lob;
}
// Mit Fips' Hilfe sitzt jetzt alles, aber jedes Teil vielleicht ein paar Pixel daneben: Dann rückt er sie genau hin.
// Sonst sagt er „Super, das sitzt!“, und es klappt trotzdem nicht.
function rueckeZurecht() {
    var z = zuordnung(); if (!z.every(Boolean) || P.rechne(alle(), true, 18).gewonnen) return false;
    z.forEach(function (t, i) { var s = L.loesung[i]; t.x = s.x; t.y = s.y; if (s.dreh !== undefined) t.dreh = s.dreh; if (s.kraft) t.kraft = s.kraft; });
    return true;
}
function merke() { verlauf.push(JSON.stringify(teile)); if (verlauf.length > 100) verlauf.shift(); }
function alle() { return L.fest.concat(teile); }

/* ── Vorrat ──────────────────────────────────────────────── */
function rest(typ) {
    var v = L.vorrat.filter(function (x) { return x.typ === typ; })[0];
    if (L.frei) return MAX_FREI - teile.length;
    return v.anzahl - teile.filter(function (t) { return t.typ === typ; }).length - (zug && zug.t && zug.t.typ === typ ? 1 : 0);
}
var blatt = 0;      // flaches Handy: Der Vorrat beim freien Bauen hat zwei Seiten
function zeigVorrat() {
    $("spiel").classList.toggle("frei", !!L.frei); if (L.frei) ordne();      // erst anordnen, dann messen
    var box = $("vorrat"), eng = innerHeight <= 520, je = 0, liste = L.vorrat, reihen = 5;      // größte Gruppe mit acht Teilen und der Knopf „Mehr“
    // Freies Bauen quer: Bilder so groß, dass alle Reihen samt Namen Platz haben. Wird es dafür zu klein, gibt es Blätter
    var bh = Math.floor((box.clientHeight - 10) / reihen) - 31, reihe1 = eng ? 47 : 59, flach = L.frei && innerWidth > innerHeight && (eng ? box.clientHeight < 47 * reihen : bh < 28);
    bh = innerWidth > innerHeight ? Math.max(28, Math.min(44, flach ? 28 : bh)) : 44;
    if (flach) {      // so viele Teile je Blatt, wie wirklich Platz haben; ein Feld bleibt für „Mehr“
        je = Math.max(1, Math.floor((box.clientHeight - 5) / reihe1)) * 2 - 1;
    }
    var blaetter = []; if (L.frei) {
        GRUPPEN.forEach(function (g) { for (var i = 0, n = je || 99; i < g[1].length; i += n) blaetter.push([g[0], g[1].slice(i, i + n)]); });
        if (je !== jeVorher && zuletzt) blatt = Math.max(0, blaetter.findIndex(function (b) { return b[1].indexOf(zuletzt) >= 0; }));      // nach dem Drehen des Geräts bleibt dieselbe Gruppe offen
        if (blatt >= blaetter.length) blatt = 0; jeVorher = je; zuletzt = blaetter[blatt][1][0]; liste = blaetter[blatt][1].map(function (t) { return L.vorrat.filter(function (v) { return v.typ === t; })[0]; });
    }
    box.textContent = ""; box.classList.toggle("viele", !!L.frei); box.classList.toggle("voll", !L.frei && liste.length > 4);
    liste.forEach(function (v) {
        var n = rest(v.typ), b = el("button", "stueck"), c = el("canvas");
        b.dataset.typ = v.typ; b.setAttribute("aria-label", P.TYPEN[v.typ].name + (L.frei ? "" : ", noch " + n));
        Bild.symbol(c, v.typ, v.dreh, L.frei ? (eng ? 46 : 62) : eng ? 58 : 76, L.frei ? (eng ? 28 : bh) : eng ? 32 : 58, v.kraft, true);
        b.appendChild(c); b.appendChild(el("span", "", KURZ[v.typ])); if (!L.frei) b.appendChild(el("i", "", "" + n));
        if (n <= 0) b.classList.add("leer");
        if (scharf === v) b.classList.add("gewaehlt");
        if (tipp.stufe >= 2 && tipp.ziel >= 0 && L.loesung[tipp.ziel].typ === v.typ && n > 0) b.classList.add("ruf");
        b.addEventListener("pointerdown", function (e) { nimmNeu(e, v); });
        b.addEventListener("click", function (e) {        // nur Tastatur, Zeiger laufen über pointerdown
            if (e.detail || lauf) return;
            var t = P.stelleAb(neuesTeil(v, 500, 200, v.dreh), alle()), frei = rest(v.typ) > 0 && naechsterPlatz(t, alle(), 500);
            if (frei) { merke(); teile.push(frei); wahl = frei; Ton.spiele("setzen"); geaendert(); bild.focus(); } else { Ton.spiele("nein"); sag("Dafür ist kein Platz mehr.", true); }
        });
        box.appendChild(b);
    });
    if (L.frei) { var m = el("button", "stueck mehr"), ende = blatt === blaetter.length - 1, naechste = ende ? "" : blaetter[blatt + 1][0]; m.appendChild(icon(ende ? "links" : "weiter")); m.appendChild(el("span", "", ende ? "Zurück" : naechste === blaetter[blatt][0] ? "Mehr" : naechste)); m.setAttribute("aria-label", ende ? "Zurück zu den ersten Teilen" : "Mehr Teile: " + naechste); m.onclick = function () { blatt = ende ? 0 : blatt + 1; Ton.spiele("klick"); zeigVorrat(); lies(ende ? blaetter[0][0] : naechste === blaetter[blatt - 1][0] ? "Noch mehr Teile." : naechste); }; box.appendChild(m); }
    $("undo").disabled = !verlauf.length || !!lauf;
    ordne();
}
// Kein Teil darf abgeschnitten sein, sonst ist das Level unlösbar. Darum nachmessen statt schätzen:
// Passt der Vorrat nicht, wird er zweispaltig; reicht auch das nicht, rutscht „Rückgängig“ in die obere Leiste.
var enge = { fuer: "", stufe: 0 };      // je Level und Fenstergröße nur enger werden, sonst springt alles bei jedem Satz von Fips
// Schmales Handy quer: Die rechte Spalte kostet Bildbreite. Dann rückt Start unter den Vorrat, das Bild wird ein Viertel größer.
function schmal() {
    var c = getComputedStyle($("spiel")), b = innerWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
    return innerWidth > innerHeight && innerHeight <= 520 && innerHeight >= (L.frei ? 300 : 260) && (b - (L.frei ? 310 : 236)) * P.H / P.B < innerHeight - 62;
}
function ordne() {
    if (!L || $("spiel").hidden) return;
    var fuer = [L.id, innerWidth, innerHeight].join(); if (enge.fuer !== fuer) enge = { fuer: fuer, stufe: schmal() ? -3 : 0 };      // unter null: schmale Anordnung
    var s = $("spiel"), box = $("vorrat"), re = $("start").parentNode, undo = $("undo"), quer = innerWidth >= innerHeight;
    var leiste = $("tipp").parentNode, lupe = $("lupe"), frage = $("frage");
    function hin(b, ort, vor) { if (b.parentNode !== ort || vor && b.nextElementSibling !== vor) ort.insertBefore(b, vor || null); }
    function stufe(zwei, knapp, schlank) {
        s.classList.toggle("zwei", zwei); s.classList.toggle("knapp", knapp); s.classList.toggle("schlank", !!schlank); s.classList.toggle("dicht", schlank > 1);
        if (schlank) { hin(frage, leiste, leiste.lastElementChild); hin(lupe, re, $("start")); hin(undo, re, lupe); return; }
        if (frage.parentNode !== re) { re.appendChild(lupe); re.appendChild(frage); }
        hin(undo, knapp ? leiste : box.parentNode, knapp ? $("tipp") : null);
    }
    function passt() { return quer ? box.scrollHeight <= box.clientHeight + 1 && re.scrollHeight <= re.clientHeight + 1 : re.getBoundingClientRect().bottom + scrollY <= innerHeight - 40; }
    for (; enge.stufe < 0; enge.stufe++) {      // erst normal, dann mit kleineren Bildern im Vorrat, dann zwei Spalten
        stufe(enge.stufe === -1, false, enge.stufe === -3 ? 1 : 2); if (L.frei || passt()) return;
    }
    for (; ; enge.stufe++) {
        if (enge.stufe === 1 && !quer) continue;
        stufe(quer && enge.stufe > 0, enge.stufe > 1); if (enge.stufe > 1 || L.frei && quer || passt()) return;
    }
}

/* ── Ziehen und Setzen ───────────────────────────────────── */
function ort(e) { var r = bild.getBoundingClientRect(); return { x: (e.clientX - r.left) / mass, y: (e.clientY - r.top) / mass, drin: e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6 }; }
function raste(w) { return Math.round(w / RASTER) * RASTER; }
// Wer während des Laufs ein eigenes Teil anfasst, hält die Maschine an. Ein Sieg läuft zu Ende.
function halteAn() { if (lauf.gebucht) return false; beende(); zeigVorrat(); sag(L.aufgabe); return true; }
function nimmNeu(e, v) {
    if (lauf && !halteAn() || zug || e.button) return;
    e.preventDefault(); $("hand").hidden = true;
    if (rest(v.typ) <= 0) { Ton.spiele("nein"); wackel(e.currentTarget); sag(L.frei ? "Mehr Teile passen nicht ins Bild." : "Dieses Teil ist schon im Bild. Du kannst es dort verschieben.", true); return; }
    zug = { id: e.pointerId, neu: v, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 };
}
function schwebe(e, ort1) {      // Teil folgt dem Zeiger außerhalb der Spielfläche
    if (!zug.geist) { zug.geist = el("canvas", "zug"); document.body.appendChild(zug.geist); var r = Bild.rahmen({ typ: zug.t.typ, x: 0, y: 0, dreh: zug.t.dreh }); Bild.symbol(zug.geist, zug.t.typ, zug.t.dreh, r.b * mass + 8, r.h * mass + 8, zug.t.kraft); }
    zug.geist.hidden = ort1.drin;
    zug.geist.style.transform = "translate(" + (e.clientX - zug.geist.offsetWidth / 2) + "px," + (e.clientY - zug.geist.offsetHeight / 2) + "px)";
}
bild.addEventListener("pointerdown", function (e) {
    if (lauf && !(finde(ort(e), teile) && halteAn()) || zug || e.button || !L) return;
    var o = ort(e);
    if (scharf) {
        var v = scharf; scharf = null;
        setze(neuesTeil(v, raste(o.x), raste(o.y), v.dreh), null); return;
    }
    var t = finde(o, teile);
    if (!t) {
        wahl = null; zeigGriffe(); neuMalen = true;
        if (finde(o, L.fest, true)) sag("Das ist festgeschraubt. Nimm Teile aus dem Vorrat.", true);
        return;
    }
    wahl = t; $("griffe").hidden = true; neuMalen = true;
    zug = { id: e.pointerId, alt: t, x0: e.clientX, y0: e.clientY, dx: o.x - t.x, dy: o.y - t.y };
});
function finde(o, liste, genau) {
    // Genau getroffen zählt zuerst. Sonst nimmt der Finger im Umkreis von 24 px das Teil, das am nächsten liegt
    function nahe(t, r) { var q = P.kasten(o.x, o.y, r * 2, r * 2); return Math.max.apply(null, P.umriss(t).map(function (u) { return P.tiefe(q, u); })); }
    for (var i = liste.length - 1; i >= 0; i--) if (nahe(liste[i], 1) > 0) return liste[i];
    var best = null, tief = 0; if (!genau) liste.forEach(function (t) { var d = nahe(t, 24 / mass); if (d > tief) { tief = d; best = t; } });
    return best;
}
addEventListener("pointermove", function (e) {
    if (!zug || e.pointerId !== zug.id) return;
    if (!zug.t) {
        if (Math.hypot(e.clientX - zug.x0, e.clientY - zug.y0) < 8) return;
        zug.vorher = JSON.stringify(teile); scharf = null;
        zug.t = zug.neu ? neuesTeil(zug.neu, 0, 0, zug.neu.dreh) : Object.assign({}, zug.alt);
        teile = teile.filter(function (t) { return t !== zug.alt; }); wahl = null; zeigVorrat(); zeigGriffe();
    }
    var o = ort(e); zug.drin = o.drin;
    zug.t.x = raste(o.x - zug.dx); zug.t.y = raste(o.y - zug.dy);
    var f = drinnen(fang(zug.t)), a = P.stelleAb(f, alle()); zug.zeig = Object.assign({}, f, { y: a.y });
    schwebe(e, o); neuMalen = true;
});
function loslassen(e) {
    if (!zug || e.pointerId !== zug.id) return;
    var z = zug; schliesseZug();
    if (!z.t) {                         // nur angetippt
        if (z.neu) { scharf = scharf === z.neu ? null : z.neu; Ton.spiele("klick"); if (scharf) sag("Tipp jetzt ins Bild: Wo soll das Teil hin?", true, P.TYPEN[scharf.typ].name + ". Tipp jetzt ins Bild: Wo soll das Teil hin?"); zeigVorrat(); }
        else { zeigGriffe(); Ton.spiele("klick"); }
        return;
    }
    if (e.type === "pointercancel") { teile = JSON.parse(z.vorher); geaendert(); return; }
    if (!z.drin) {
        if (z.alt) { verlauf.push(z.vorher); Ton.spiele("weg"); }
        geaendert(); sag("Das Teil ist wieder im Vorrat.", true); return;
    }
    setze(z.t, z.vorher);
}
addEventListener("pointerup", loslassen);
addEventListener("pointercancel", loslassen);
function schliesseZug() { if (zug && zug.geist) zug.geist.remove(); zug = null; }
// Nächster freier Platz im Umkreis; stehende Teile suchen nur seitlich
function naechsterPlatz(t, andere, weit) {
    for (var r = 0; r <= weit; r += RASTER) for (var n = r ? 16 : 1, i = 0; i < n; i++) {
        var v = P.stelleAb(Object.assign({}, t, { x: raste(t.x + r * Math.cos(i * Math.PI / 8)), y: raste(t.y + r * Math.sin(i * Math.PI / 8)) }), andere);
        if (!P.pruefe(v, andere)) return v;
    }
    return null;
}
// Was über den Rand ragt, rückt von selbst ganz ins Bild
function drinnen(t) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    P.umriss(t).forEach(function (u) { u.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); });
    var hoch = function (w) { return Math.ceil(w / RASTER) * RASTER; }, dx = x0 < 0 ? hoch(-x0) : x1 > P.B ? -hoch(x1 - P.B) : 0, dy = y0 < 0 ? hoch(-y0) : y1 > P.BODEN && !P.TYPEN[t.typ].steht ? -hoch(y1 - P.BODEN) : 0;
    return dx || dy ? Object.assign({}, t, { x: t.x + dx, y: t.y + dy }) : t;
}
function setze(t, vorher) {
    var wunsch = fang(t); t = drinnen(wunsch); var gerueckt = Math.hypot(t.x - wunsch.x, t.y - wunsch.y) > 60, platz = naechsterPlatz(t, alle(), 45);
    if (vorher) verlauf.push(vorher); else merke();
    if (!platz) { platz = P.stelleAb(t, alle()); Ton.spiele("nein"); }
    else Ton.spiele("setzen");
    var weit = Math.hypot(platz.x - t.x, P.TYPEN[t.typ].steht ? 0 : platz.y - t.y);
    if (LICHT.test(t.typ)) platz = gerichtet(platz);
    teile.push(platz); wahl = platz;
    if (weit > 12) sag("Da war kein Platz. Das Teil sitzt jetzt daneben.", true);
    else if (gerueckt) { var name = werfall(t.typ); sag((t.typ === "aufzug" && t.y < wunsch.y ? name + " braucht unten Platz für seine Schalen" : name + " passt dort nicht ganz ins Bild").replace(/^./, function (c) { return c.toUpperCase(); }) + " und ist ein Stück gerutscht.", true); }
    else if (platz.y - t.y > 120) sag((t.typ === "wippe" ? "Die Wippe" : "Der Dominostein") + " braucht Boden und ist nach unten gerutscht.", true);
    else sag(L.aufgabe);
    if (P.pruefe(platz, alle())) sagUngueltig(platz);
    if (!geaendert() && tipp.genau && nah(L.loesung[tipp.ziel], platz, 10)) sag("Der Platz stimmt! Dreh das Teil jetzt, bis es zum hellen Bild passt.", true);
}
// Spiegel und Laser richten sich fein aus, aber nur, wenn sie so auch Platz haben
var LICHT = /^(spiegel|laser)$/;
function gerichtet(t) { var a = P.richteAus(t, alle()), andere = alle().filter(function (o) { return o !== t; }); return P.pruefe(a, andere) ? t : a; }
function imZiel(t) { return P.strahlen(alle()).some(function (g) { return P.trifft(g) && (g.laser === t || g.spiegel.some(function (s) { return s.teil === t; })); }); }
function sagUngueltig(t) {
    var grund = P.pruefe(t, alle());
    sag(grund === "boden" ? "Das Teil mit dem roten Kreuz braucht einen Boden." : grund === "rand" ? "Das Teil ragt aus dem Bild. Schieb es weiter hinein." : "Da ist kein Platz. Schieb das Teil mit dem roten Kreuz weg.", true);
}

/* ── Griffe am gewählten Teil ────────────────────────────── */
var griffOrt = {};
function zeigGriffe() {
    var g = $("griffe"); g.hidden = !wahl || !!lauf || !!(zug && zug.t);
    if (g.hidden) return;
    var art = P.TYPEN[wahl.typ].dreh;
    g.querySelectorAll("button").forEach(function (b) { var w = b.dataset.g; b.hidden = w === "kipp" ? art !== "seite" : w === "kraft" ? !wahl.kraft : w === "weg" ? false : art !== "frei"; if (w === "kraft" && wahl.kraft) zeigKraft(b, wahl.kraft); });
    // Rund um den Spiegel bleibt Platz zum Drehen
    var r = wahl.typ === "spiegel" ? { x: wahl.x - 52, y: wahl.y - 52, b: 104, h: 104 } : Bild.rahmen(wahl), b = g.offsetWidth, h = g.offsetHeight, W = P.B * mass, H = P.H * mass;
    // Platz suchen, der möglichst wenig andere Teile verdeckt: unten, oben, daneben
    var mx = (r.x + r.b / 2) * mass, my = (r.y + r.h / 2) * mass, x0 = r.x * mass, x1 = (r.x + r.b) * mass, y0 = r.y * mass, y1 = (r.y + r.h) * mass, best = null;
    var bahn = wahl.typ === "kanone" ? P.flugbahn(wahl, alle()) : [];
    if (/^(spiegel|laser)$/.test(wahl.typ)) P.strahlen(alle()).forEach(function (l) { l.punkte.forEach(function (q, i, p) { for (var u = 0; i && u < 1; u += 0.05) bahn.push([p[i - 1][0] + (q[0] - p[i - 1][0]) * u, p[i - 1][1] + (q[1] - p[i - 1][1]) * u]); }); });
    [[mx - b / 2, y1 + 10], [mx - b / 2, y0 - h - 10], [x0 - b - 10, my - h / 2], [x1 + 10, my - h / 2], [x0 - b, y0 - h], [x1, y0 - h], [mx - b / 2, y0 - h - 60], [2, 2], [W - b, 2], [2, H - h], [W - b, H - h], [x0 - b, y1], [x1, y1], [mx - b / 2, y1 + 60]].forEach(function (p, i) {
        var x = Math.max(2, Math.min(W - b - 2, p[0])), y = Math.max(2, Math.min(H - h - 2, p[1])), k = P.kasten((x + b / 2) / mass, (y + h / 2) / mass, b / mass, h / mass), last = i + Math.max(0, Math.hypot(x + b / 2 - mx, y + h / 2 - my) - (b + h) / 2 - (r.b + r.h) * mass / 4) / 2;      // nah am Teil, sonst gehört es für Kinder nicht zusammen
        alle().forEach(function (t) { P.umriss(t).forEach(function (u) { if (P.tiefe(k, u) > 0) last += t === wahl || t.typ === "schwebe" && wahl.typ === "spiegel" ? 60 : 25; }); });
        var s = schubpfeil(wahl); if (s && P.tiefe(k, P.kasten(wahl.x + s[0] * 82, wahl.y + s[1] * 82, 40, 40)) > 0) last += 40;      // Pfeil frei lassen
        bahn.forEach(function (q) { if (P.tiefe(k, P.kasten(q[0], q[1], 8, 8)) > 0) last += 4; });      // Flugbahn frei lassen
        if (!best || last < best[2]) best = [x, y, last];
    });
    // Beim Zielen bleiben die Knöpfe an ihrem Platz, sonst tippt man beim zweiten Mal daneben
    var ort = [wahl.typ, wahl.x, wahl.y, W, H].join(); if (/^(kanone|laser|spiegel)$/.test(wahl.typ) && griffOrt.fuer === ort) best = griffOrt.best; griffOrt = { fuer: ort, best: best };
    g.style.left = best[0] + "px"; g.style.top = best[1] + "px";
}
function zeigKraft(b, n) { b.dataset.n = n; b.setAttribute("aria-label", "Stärke " + n + " von 3. Ändern"); }
function kraftwechsel() {
    var i = teile.indexOf(wahl); if (i < 0 || !wahl.kraft) return;
    merke(); teile[i] = wahl = Object.assign({}, wahl, { kraft: wahl.kraft % P.TYPEN[wahl.typ].stufen + 1 }); Ton.spiele("dreh");
    if (!geaendert()) sag("Stärke " + wahl.kraft + " von 3. " + ["Die Kugel startet langsam.", "Die Kugel startet schneller.", "Jetzt startet sie am schnellsten!"][wahl.kraft - 1], true);
}
var anschlag = -1e9;
function drehe(grad) {
    if (!wahl) return;
    var i = teile.indexOf(wahl); if (i < 0) return;
    var g = P.TYPEN[wahl.typ].grenze;
    if (g) {      // so weit drehen, wie es geht. Am Anschlag nur einmal Bescheid sagen, nicht bei jeder Bewegung
        if (wahl.typ === "laser") { g = 90; grad += Math.round(wahl.dreh / 45) * 45 - wahl.dreh; }
        var ziel = Math.max(-g, Math.min(g, wahl.dreh + grad)); if (Math.abs(grad) > 120) return;
        if (ziel === wahl.dreh || wahl.typ === "laser" && ziel === Math.round(wahl.dreh / 45) * 45) { if (performance.now() - anschlag > 1500) { Ton.spiele("nein"); sag(wahl.typ === "laser" ? "Weiter dreht sich der Laser nicht." : "Tiefer zielt die Kanone nicht."); } anschlag = performance.now(); return; }
        grad = ziel - wahl.dreh;
    }
    if (wahl.typ === "spiegel") grad += Math.round(wahl.dreh / 45) * 45 - wahl.dreh;      // von der vollen Stellung aus weiterdrehen
    merke();
    var t = Object.assign({}, wahl);
    if (P.TYPEN[t.typ].dreh === "seite") t.dreh = t.dreh < 0 ? 15 : -15;
    else if (P.TYPEN[t.typ].dreh === "frei") { t.dreh = ((t.dreh + grad) % 360 + 540) % 360 - 180; if (t.dreh === -180) t.dreh = 180;
    }
    else return;
    var andere = L.fest.concat(teile.filter(function (x) { return x !== wahl; }));
    if (P.pruefe(t, andere)) t = naechsterPlatz(t, andere, 35) || t;      // gedreht zu groß für den Platz: ein Stück rücken
    if (LICHT.test(t.typ)) { teile[i] = t; t = gerichtet(t); }
    teile[i] = wahl = t; Ton.spiele("dreh"); var lob = geaendert();
    if (P.pruefe(t, alle())) sagUngueltig(t); else if (!lob && LICHT.test(t.typ) && imZiel(t)) sag("Die Punkte treffen genau!", true); else if (!lob) sag(L.aufgabe);
}
function nimmWeg() { if (!wahl) return; merke(); teile = teile.filter(function (t) { return t !== wahl; }); wahl = null; Ton.spiele("weg"); geaendert(); sag(L.aufgabe); }
(function () {
    var d = null;      // Drehen durch Ziehen am runden Knopf
    $("griffe").addEventListener("pointerdown", function (e) {
        var b = e.target.closest("button"); if (!b || !wahl || lauf || d) return;
        var r = bild.getBoundingClientRect(), mx = r.left + wahl.x * mass, my = r.top + wahl.y * mass;
        d = { id: e.pointerId, g: b.dataset.g, x0: e.clientX, y0: e.clientY, mx: mx, my: my, w0: Math.atan2(e.clientY - my, e.clientX - mx), fertig: 0 };
        if (d.g === "links" || d.g === "rechts") (function halten(z, warte) { z.uhr = setTimeout(function () { if (d !== z || z.zog || lauf || !wahl) return; z.lang = true; tu(z.g); halten(z, 190); }, warte); })(d, 450);
    });
    addEventListener("pointermove", function (e) {
        if (!d || e.pointerId !== d.id || d.g !== "links" && d.g !== "rechts") return;
        if (d.lang || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 14 && !d.zog) return;
        d.zog = true;
        var w = (Math.atan2(e.clientY - d.my, e.clientX - d.mx) - d.w0) * 180 / Math.PI;
        w = ((w % 360) + 540) % 360 - 180;
        var n = Math.round(w / schritt(wahl.typ)) * schritt(wahl.typ), plus = ((n - d.fertig) % 360 + 540) % 360 - 180;
        if (plus) { var vor = wahl.dreh; drehe(plus); d.fertig += LICHT.test(wahl.typ) ? wahl.dreh === vor ? 0 : plus : ((wahl.dreh - vor) % 360 + 540) % 360 - 180; }
    });
    function ende(e) {
        if (!d || e.pointerId !== d.id) return;
        var z = d; d = null; clearTimeout(z.uhr);
        if (z.zog || z.lang || e.type === "pointercancel") { zeigGriffe(); return; }
        tu(z.g);
    }
    addEventListener("pointerup", ende); addEventListener("pointercancel", ende);
    function tu(g) { if (g === "links") drehe(-schritt(wahl.typ)); else if (g === "rechts") drehe(schritt(wahl.typ)); else if (g === "kipp") drehe(15); else if (g === "kraft") kraftwechsel(); else nimmWeg(); }
    $("griffe").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b && !e.detail) tu(b.dataset.g); });
})();
var pfeil = {};      // Pfeiltasten kurz nacheinander sind ein Schritt für „Rückgängig“
bild.addEventListener("keydown", function (e) {
    if (!wahl || lauf) return;
    var s = e.shiftKey ? 5 : 20, w = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (w) {
        e.preventDefault(); if (pfeil.teil !== wahl || pfeil.tief !== verlauf.length || Date.now() - pfeil.zeit > 1000) merke();
        var i = teile.indexOf(wahl), t = Object.assign({}, wahl, { x: Math.max(0, Math.min(P.B, wahl.x + w[0])), y: Math.max(0, Math.min(P.BODEN, wahl.y + w[1])) });
        teile[i] = wahl = P.TYPEN[t.typ].zahn ? t : P.stelleAb(t, alle()); geaendert();      // Zahnräder rasten nur beim Ziehen ein, sonst kämen die Pfeiltasten nicht davon los
        pfeil = { teil: wahl, tief: verlauf.length, zeit: Date.now() };
        if (P.pruefe(wahl, alle())) sagUngueltig(wahl); else sag(L.aufgabe);
    } else if (e.key === "d" || e.key === "D") drehe(e.shiftKey ? -schritt(wahl.typ) : schritt(wahl.typ));
    else if (e.key === "s" || e.key === "S") kraftwechsel();
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); nimmWeg(); }
});
$("undo").onclick = function () { if (!verlauf.length || lauf || zug) return; teile = JSON.parse(verlauf.pop()); wahl = scharf = null; Ton.spiele("klick"); sag(L.aufgabe); geaendert(); };

/* ── Start und Lauf ──────────────────────────────────────── */
// Feste Reihenfolge: gleicher Aufbau rechnet gleich, egal in welcher Folge gebaut wurde
function geordnet() { return L.fest.concat(teile.slice().sort(function (a, b) { return a.typ < b.typ ? -1 : a.typ > b.typ ? 1 : a.x - b.x || a.y - b.y || a.dreh - b.dreh; })); }
function starte() {
    var schlecht = teile.filter(function (t) { return P.pruefe(t, alle()); })[0];
    if (schlecht) { sagUngueltig(schlecht); Ton.spiele("nein"); wackel($("buehne")); return; }
    schliesseZug(); scharf = wahl = null; spur = null; nass = []; Stimme.stopp();
    lauf = { w: P.starte(geordnet()), rest: 0, gehoert: 0, seit: performance.now() };
    Ton.spiele("start"); if (teile.concat(L.fest).some(function (t) { return t.typ === "ventilator"; })) Ton.spiele("wind");
    $("start").classList.add("zurueck"); $("start").classList.remove("ruf"); $("start").querySelector("use").setAttribute("href", "#i-spulen"); $("start").querySelector("span").textContent = "Zurück";
    $("buehne").classList.add("laeuft"); $("tipp").disabled = $("frage").disabled = $("merken").disabled = $("auftrag").disabled = true; $("hand").hidden = true;
    sag(L.frei ? "Schau genau hin!" : "Schau genau hin: Was passiert der Reihe nach?"); zeigVorrat(); zeigGriffe();
}
function beende() {
    if (!lauf) return null;
    var w = lauf.w; spur = w.spur.filter(Boolean); nass = w.teile.filter(function (o) { return o.typ === "tank" && o.spur; }).map(function (o) { return o.spur; }); lauf = null; neuMalen = true;
    $("start").classList.remove("zurueck"); $("start").querySelector("use").setAttribute("href", "#i-play"); $("start").querySelector("span").textContent = "Start";
    $("buehne").classList.remove("laeuft"); $("tipp").disabled = $("frage").disabled = $("merken").disabled = $("auftrag").disabled = false;
    return w;
}
var letzterStart = -1e9;
$("start").onclick = function () {
    var t = performance.now(), zuSchnell = t - letzterStart < 300; letzterStart = t; if (zuSchnell || zug) return;      // Doppeltipp und Hämmern zählen einmal
    if (!lauf) starte();
    else if (lauf.gebucht) geschafft(beende());      // Sieg geht nie verloren, auch wenn jemand sofort „Zurück“ drückt
    else { beende(); zeigVorrat(); sag(L.aufgabe); }
};
function tippAntwort(w) {
    if (!vermutung) return "";
    var a = w.ausgang(), r = a === "links" || a === "rechts" ? "raus" : a, ok = r === vermutung; vermutung = ""; zeigFrage();
    return ok ? "Deine Vermutung stimmt!" : "Anders als vermutet. So lernen Forscher!";
}
function nochAus(o) { return { kanone: "Die Konfetti-Kanone hat nicht gezündet.", tank: "Der Wassertank ist noch zu.", laser: "Der Laser ist noch aus.", batterie: "Die Batterie ist noch aus." }[o.typ] + " Etwas muss gegen einen roten Knopf stoßen!"; }
// Soll dieses Teil hier mit Strom gezündet werden? In Leveln sagt das die Musterlösung, beim freien Bauen das Kabelnetz
function amStrom(o) {
    var t = o.teil, eigen = teile.indexOf(t) >= 0;
    return P.netz(L.frei ? alle() : L.fest.concat(L.loesung)).netze.some(function (n) { return n.some(function (x) { return /^(batterie|dynamo|solar)$/.test(x.typ); }) && n.some(function (x) { return x.typ === o.typ && (eigen || x.x === t.x && x.y === t.y); }); });
}
// Kommt der Strom überall an, wo er gebraucht wird?
function stromlos(w) {
    if (!w.leitung.netze.length) return "";
    var o = w.teile.filter(function (o) { return /^(motor|lift)$/.test(o.typ) && !o.versorgt || /^(kanone|laser)$/.test(o.typ) && o.los === undefined && amStrom(o); })[0], frei = o && !w.leitung.netze.some(function (n) { return n.length > 1 && n.indexOf(o.teil) >= 0; });
    return !o ? "" : { motor: "Der Motor", lift: "Der Fahrstuhl", kanone: "Die Konfetti-Kanone", laser: "Der Laser" }[o.typ] + " bekommt keinen Strom. " + (frei ? "Bis zu " + (o.typ === "kanone" ? "ihr" : "ihm") + " reicht kein Kabel!" : "Schau nach, wo in der Leitung eine Lücke ist!");
}
// Welches Glied der Kette aus Wasser, Licht und Konfetti fehlt als erstes?
function kette(w) {
    function da(typ) { return w.teile.filter(function (o) { return o.typ === typ; }); }
    function aus(typ) { return da(typ).filter(function (o) { return o.los === undefined; })[0]; }
    var tank = da("tank").length > 0, flach = tank && !aus("tank") && gerade(w, "rampe"), rad = da("muehlrad")[0], kanone = aus("kanone"), dunkel = da("schwebe").concat(da("tuer"), da("solar")).some(function (o) { return !o.fertig; });
    if (tank && aus("tank")) return nochAus(aus("tank"));
    if (aus("batterie")) return nochAus(aus("batterie"));
    if (da("batterie").length && stromlos(w)) return stromlos(w);
    if (tank && (da("becken").some(function (o) { return !o.pegel; }) || da("eimer").some(function (o) { return !o.voll; }))) return flach ? "Auf deiner flachen Rampe bleibt das Wasser liegen. Wohin soll es fließen?" : "Das Wasser läuft daneben. Die blauen Punkte zeigen dir seinen Weg!";
    if (tank && rad && !rad.gedreht) return rad.benutzt ? "Das Wasser trifft das Mühlrad genau in der Mitte. So dreht es sich nicht!" : "Das Wasser trifft das Mühlrad nicht. Schau auf die blauen Punkte!";
    if (aus("laser") && !amStrom(aus("laser"))) return nochAus(aus("laser"));
    if (da("laser").length && !aus("laser") && dunkel) return "Der Laserstrahl trifft noch nicht. Achte auf die roten Punkte!";
    if (da("dynamo").length && !da("dynamo").some(function (o) { return o.gedreht; })) return "Der Dynamo dreht sich nicht. Strom macht er nur, wenn ihn etwas dreht!";
    if (stromlos(w)) return stromlos(w);
    if (kanone && (tank || da("laser").length)) return w.teile.some(function (o) { var p = o.koerper.getPosition(); return o.beweglich && (o.typ === "kugel" || o.typ === "eisen") && Math.abs(p.x * 100 - kanone.teil.x) < 45 && p.y * 100 < kanone.teil.y && p.y * 100 > kanone.teil.y - 110; }) ? "Die Kugel liegt oben auf der Kanone. Sie muss aber einen roten Knopf treffen!" : nochAus(kanone);
    return "";
}
function fehlversuch(w) {
    var antwort = tippAntwort(w), n = teile.length, text, nein, ungenutzt = w.teile.filter(function (o) { return teile.indexOf(o.teil) >= 0 && !o.benutzt; })[0], a = w.ausgang(), still = w.teile.filter(function (o) { return o.drueck && o.los === undefined; })[0], stoss = a === "liegt" && w.kante();
    // Eine Glocke klingelt schon, aber nicht durch den Ballon: Dann geht es jetzt um ihn, nicht um die Kiste, die richtig angekommen ist
    var laut = w.teile.filter(function (o) { return o.klang !== undefined; }), klemmt = laut.length && w.teile.some(function (o) { return o.typ === "ballon" && !o.draussen; }) && !laut.some(function (o) { return o.von === "ballon"; });
    if (n) { fehlJe[L.id] = ++fehl; merkeFehl(); }
    var bruch = kette(w), weiter = dosiere(bruch);
    if (stand.hilfe === "nie") text = "Noch nicht geschafft. Probier es nochmal!";
    else if (n && w.teile.some(function (o) { return o.benutzt && teile.indexOf(o.teil) >= 0 && (nein = L.vorrat.filter(function (v) { return v.typ === o.typ; })[0].nein); })) text = nein;
    else if (!n) text = "So geht es ohne deine Teile aus. Was fehlt?";
    if (nein && stand.hilfe !== "nie") {      // falsches Teil: erst nur zuschauen, dann der Grund, dann der Rat
        var statt = { rampe: "eis", kugel: "eisen" }[falsches() && falsches().typ];
        if (!dosis) text = nein = "";
        else {
            text = nein.replace(/ (Probier|Nimm) [^.!]*[.!]$/, "");
            if (dosis > 1) text = statt && rest(statt) > 0 ? text + " Probier dafür " + WER[statt] + "!" : nein;
            nein = text;
        }
    }
    if (text) { /* steht schon fest */ }
    else if (weiter) text = weiter;
    else if (dosis && (fehl > 1 || !gerade(w, "feder") && !gerade(w, "rampe")) && rat()) text = rat();
    else if (dosis < 2 && a === "liegt" && huepfer(w)) text = "Die Kugel hüpft auf " + (huepfer(w) === "feder" ? "deiner Feder" : "deinem Trampolin") + " nur auf der Stelle. Woran liegt das?";
    else if (dosis && gerade(w, "feder")) text = "Die Feder schubst dahin, wohin ihr Pfeil zeigt." + (dosis > 1 ? " Dreh sie!" : "");
    else if (bruch && !(gerade(w, "rampe") && w.teile.some(function (o) { return o.typ === "tank" && o.los === undefined; })) && w.teile.some(function (o) { return o.typ === "tank" || o.typ === "laser" || P.TYPEN[o.typ].strom; })) text = bruch;
    else if (gerade(w, "rampe") && a === "liegt" && laeufer(w) === "kugel") text = !dosis ? "Schau dir deine Rampe an. Was macht die Kugel dort?" : "Auf einer flachen Rampe rollt nichts von selbst los." + (dosis > 1 ? " Dreh sie schräg!" : "");
    else if (steht(w) && !(ungenutzt && /ventilator|pendel/.test(ungenutzt.typ))) text = der(w) + " bewegt sich nicht. Was fehlt? Oder ist etwas im Weg?";
    else if (still) text = nochAus(still);
    else if (w.teile.some(function (o) { return o.verstopft; })) text = "Vor der Kanone ist kein Platz. Die Kugel kommt nicht heraus!";
    else if (w.teile.some(function (o) { return o.typ === "kanone" && o.los !== undefined && teile.indexOf(o.teil) >= 0; })) text = "Die Kanone hat geschossen, aber nicht getroffen. Ziel anders oder ändere die Stärke!";
    else if (ungenutzt) text = ungenutzt.typ === "ventilator" ? "Der Wind trifft nichts. Wohin zeigt sein Pfeil?" : ungenutzt.typ === "pendel" ? "Das Pendel trifft nichts. Häng es an eine andere Stelle!" : P.TYPEN[ungenutzt.typ].zahn && ungenutzt.typ !== "muehlrad" ? "Dein" + { zahnrad: " Zahnrad", motor: " Motor", dynamo: " Dynamo" }[ungenutzt.typ] + " dreht sich nicht mit. Berühren seine Zähne ein anderes Rad?" : "Schau auf die roten Punkte: " + (P.SPUR[ungenutzt.typ] ? "Wohin fällt d" + NOCH[ungenutzt.typ] + "?" : vieleLaeufer(w) ? "Nichts trifft d" + NOCH[ungenutzt.typ] + "." : der(w) + " trifft d" + NOCH[ungenutzt.typ] + " nicht.");
    else if (knapp(w) < 70) text = "Ganz knapp vorbei! Verändere nur eine Kleinigkeit.";
    else if (a !== "liegt" && !klemmt) text = der(w, true) + " ist " + a + " aus dem Bild verschwunden. Schau auf die roten Punkte!";
    else if (reiheHaelt(w)) text = "Schau, welcher Dominostein als letzter umfällt. Was fehlt danach?";
    else if (stoss && !klemmt) text = der({ teile: [stoss[0]] }) + " stößt gegen eine Kante und bleibt hängen." + (dosis && teile.indexOf(stoss[1].teil) >= 0 ? " Dein Teil liegt zu tief." : dosis && teile.indexOf(stoss[2].teil) >= 0 ? " Dein Teil liegt zu hoch." : "");
    else if (laeufer(w) === "ballon" || klemmt) text = "Schau, wo der Ballon hängen bleibt. Was braucht er dort?";
    else text = "Schau, wo " + (laeufer(w) === "kiste" ? "die Kiste" : "die Kugel") + " liegen bleibt. Was braucht sie dort?";
    if (w.teile.some(function (o) { return o.klang !== undefined; })) text = "Eine Glocke klingelt schon, die andere noch nicht. " + text;
    if (stand.hilfe === "nie" && festJe[L.id].n >= 5) text += " Magst du doch Hilfe? Im Zahnrad kannst du sie anschalten.";
    Ton.spiele("schade"); zeigVorrat();
    // „Sofort“: ab dem dritten Fehlversuch jedes zweite Mal ein Tipp, von Mal zu Mal genauer
    // Weiß Fips genau, was zu tun ist, sagt er das. Hat genau das schon einmal nicht gereicht, zeigt er es mit dem Tipp.
    var klar = n && stand.hilfe !== "nie" && (text === nein || dosis && rat() && text.slice(-rat().length) === rat()), gleich = text.replace(" viel ", " "), genau = klar && gleich !== letzterRat; letzterRat = klar ? gleich : "";
    if (stand.hilfe === "gleich" && n && fehl >= 3 && fehl % 2 && !genau) { gibTipp("Ich helfe dir. ", text); return; }
    var ruft = stand.hilfe === "spaeter" ? festJe[L.id].n >= 3 : stand.hilfe !== "nie" && fehl >= 2;
    if (stand.hilfe === "spaeter" && festJe[L.id].n >= 5 && (!klar || !genau)) text += " Soll ich dir helfen? Drück auf Tipp!";
    sag((antwort ? antwort + " " : "") + text, true);
    if (klar && (gemeint && dosis > 1 || (gemeint = text === nein && falsches()))) { wahl = gemeint; zeigGriffe(); }      // gleich auswählen, damit klar ist, welches Teil gemeint ist
    if (ruft) $("tipp").classList.add("ruf");
}
// Wie viel verrät Fips? 0 = nur, was zu sehen war, 1 = woran es liegt, 2 = was genau zu tun ist.
// „Erst später“ zählt Versuche ohne Fortschritt: Sitzt ein Teil mehr als vorher, darf das Kind wieder in Ruhe tüfteln.
var dosis = 2;
function dosiere(bruch) {
    // jetzt: welche Lösungsplätze sind mit einem Teil besetzt, mit dem es wirklich klappt
    var z = zuordnung(), jetzt = z.map(function (t, i) { return !!t && traegt(t, i); }), da = jetzt.filter(Boolean).length;
    var bau = JSON.stringify(teile), f = festJe[L.id] = festJe[L.id] || { n: 0, da: 0, bau: "", gut: [] }, mehr = da > f.da, gut = f.gut;
    if (mehr) f.n = 0; else f.n += teile.length && bau !== f.bau ? 1 : 0.5;      // Ratloses Wiederholen zählt halb
    var neu = jetzt.findIndex(function (x, i) { return x && !gut[i]; }), weg = da < f.da ? jetzt.findIndex(function (x, i) { return !x && gut[i]; }) : -1;
    f.gut = jetzt; f.bau = bau;
    f.da = weg >= 0 ? da : Math.max(f.da, da);      // „Vorher saß …“ kommt nur einmal, danach hilft Fips wieder mit Ort und Richtung
    dosis = stand.hilfe === "gleich" ? 2 : stand.hilfe !== "spaeter" ? 1 : f.n >= 5 ? 2 : f.n >= 3 ? 1 : 0;
    if (stand.hilfe !== "spaeter") return "";
    if (z.every(Boolean)) dosis = Math.max(dosis, f.n >= 2 ? 2 : 1);      // fast fertig: da soll es nicht an Kleinigkeiten hängen, aber einmal darf das Kind selbst schauen
    if (weg >= 0) return "Vorher saß " + werfall(L.loesung[weg].typ) + " schon richtig gut. Mit „Rückgängig“ holst du es zurück.";
    if (!mehr || neu < 0 || da >= L.loesung.length || z.every(Boolean)) return "";      // alles da, nur nicht genau genug: dann sagt rat(), dass ein kleines Stück fehlt
    var wer = werfall(L.loesung[neu].typ), fehlt = L.loesung.length - da;
    var alles = teile.length >= L.loesung.length && L.fest.some(function (t) { return P.TYPEN[t.typ].wasser || P.TYPEN[t.typ].licht || P.TYPEN[t.typ].strom; }), anders = L.loesung.filter(function (t, i) { return !jetzt[i]; })[0];
    if (L.loesung.length < 3) return "Super, " + wer + " sitzt schon gut! " + (alles && bruch ? bruch : teile.length >= L.loesung.length && L.loesung[neu].typ !== "kanone" && teile.some(function (t) { return t.typ === "kanone"; }) ? "Jetzt kommt es auf die Kanone an: Ziel anders oder ändere die Stärke!" : alles && anders.typ !== L.loesung[neu].typ && teile.some(function (t) { return t.typ === anders.typ; }) ? "Jetzt kommt es auf " + WER[anders.typ] + " an!" : alles ? "Aber ein anderes Teil passt noch nicht." : "Wie geht es weiter?");
    // Lange Maschinen: sagen, was so bleiben soll und wie weit es noch ist. Liegen noch andere eigene Teile da, zählt Fips nicht: Sie können auf eigenem Weg helfen
    return "Super, " + wer + " sitzt! Lass " + { die: "sie", der: "ihn", das: "es" }[wer.slice(0, 3)] + " so." + (alles && bruch ? " " + bruch : teile.length > da ? "" : fehlt > 1 ? " Es fehlen noch " + ["zwei", "drei"][fehlt - 2] + " Teile." : " Jetzt fehlt nur noch ein Teil.");
}
function wem(typ) { return WER[typ].replace(/^die /, "der ").replace(/^(den|das) /, "dem "); }
function richtung(s, t) { var x = s.x - t.x, y = P.TYPEN[t.typ].steht ? 0 : s.y - t.y; return Math.abs(x) >= Math.abs(y) ? x > 0 ? "rechts" : "links" : y > 0 ? "unten" : "oben"; }
// Klappt es mit diesem Teil genau hier, wenn alle anderen richtig liegen? (rechnet nach, merkt sich das Ergebnis)
var geprueft = {};
function traegt(t, i) {
    var k = [L.id, i, t.x, t.y, t.dreh, t.kraft].join(); if (k in geprueft) return geprueft[k];
    var a = L.fest.concat(L.loesung.map(function (s, j) { return j === i ? t : s; }));
        var eng = a.some(function (x) { return P.pruefe(x, a); });      // passt nicht neben die anderen Lösungsteile: bei Zahnrädern falsch, sonst nur ein paar Pixel
    return geprueft[k] = eng ? !P.TYPEN[t.typ].zahn : P.rechne(a, true, 8).gewonnen;
}
function werfall(typ) { return WER[typ].replace(/^den /, "der "); }
// Was bewegt sich hier? raus: das Teil, das aus dem Bild verschwunden ist
function laeufer(w, raus) { var o = w.teile.filter(function (x) { return P.SPUR[x.typ] && (!raus || x.draussen); })[0]; return o ? o.typ : "kugel"; }
function vieleLaeufer(w) { var t = w.teile.filter(function (o) { return P.SPUR[o.typ]; }); return t.some(function (o) { return o.typ !== t[0].typ; }); }
function der(w, raus) { var t = laeufer(w, raus); return t === "ballon" ? "Der Ballon" : "Die " + KURZ[t]; }
// Woran liegt es? Drehung, fehlendes Teil oder ein kleines Stück. Was genau zu tun ist, sagt Fips erst ab dosis 2
var letzterRat = "", gemeint = null;      // Teil, um das es im Hinweis geht
function rat() {
    gemeint = null;
    var z = zuordnung(), da = z.filter(Boolean).length, i = z.findIndex(function (t, k) { return !t && rest(L.loesung[k].typ) > 0; }), weit = 5, text = schief();
    if (text) return text;
    // Liegt ein Teil nah dran, aber noch nicht nah genug? Sonst würde Fips etwas loben, was nicht klappen kann.
    var k = z.findIndex(function (t, j) { return t && !traegt(t, j); });
    if (dosis && da < z.length && k >= 0) { gemeint = z[k]; return dosis < 2 ? "Fast! Bei " + wem(z[k].typ) + " fehlt nur ein kleines Stück." : "Schieb " + welche(z[k]) + " ein kleines Stück nach " + richtung(L.loesung[k], z[k]) + "."; }
    if (da < z.length && (text = platzRat(z))) return text;
    if (da && da < z.length) return i >= 0 && dosis ? (da > 1 ? da + " Teile sitzen" : "Ein Teil sitzt") + " schon gut! " + (dosis > 1 ? "Nimm noch " + NOCH[L.loesung[i].typ] + "." : "Es fehlt noch etwas. Was könnte es sein?") : "";
    var kann = z.map(function (t, k) { var s = L.loesung[k], n = Object.assign({}, t, { x: s.x, y: s.y }); return !!t && !P.pruefe(n, L.fest.concat(teile.filter(function (o) { return o !== t; }), n)); }), egal = !kann.some(Boolean);
    if (da) z.forEach(function (t, k) {
        if (!egal && !kann[k]) return;      // dort steht noch ein anderes Teil im Weg, das zuerst rücken muss
        var x = L.loesung[k].x - t.x, y = P.TYPEN[t.typ].steht ? 0 : L.loesung[k].y - t.y, m = Math.max(Math.abs(x), Math.abs(y));
        if (m > weit) { weit = m; gemeint = t; text = "Fast geschafft! Schieb " + welche(t) + " ein kleines Stück nach " + (Math.abs(x) >= Math.abs(y) ? x > 0 ? "rechts." : "links." : y > 0 ? "unten." : "oben."); }
    });
    return text && dosis < 2 ? "Fast geschafft! Es fehlt nur ein kleines Stück." : text;
}
// Ein Teil liegt an der falschen Stelle oder wird gar nicht gebraucht: erst nennen, später die Richtung sagen
// Sitzt ein gleiches Teil schon richtig, muss klar sein, welches gemeint ist: „die andere Rampe“
// Bei genau zwei gleichen Teilen sagt Fips die Seite dazu: „die linke Rampe“, „das obere Rohr“
function welche(t) {
    var b = teile.filter(function (o) { return o !== t && o.typ === t.typ; });
    if (b.length !== 1) return andere(t);
    var x = t.x - b[0].x, y = t.y - b[0].y, w = Math.abs(x) >= Math.abs(y) ? x < 0 ? "linke" : "rechte" : y < 0 ? "obere" : "untere";
    return WER[t.typ].replace(/^(die|das) /, "$1 " + w + " ").replace(/^den /, "den " + w + "n ");
}
function andere(t) { return zuordnung().some(function (o) { return o && o !== t && o.typ === t.typ; }) ? WER[t.typ].replace(/^(die|das) /, "$1 andere ").replace(/^den /, "den anderen ") : WER[t.typ]; }
function platzRat(z) {
    if (!dosis || stand.hilfe !== "spaeter") return "";      // „Sofort“ zeigt an dieser Stelle schon den Tipp mit Kreis
    var frei = teile.filter(function (t) { return z.indexOf(t) < 0; }), offen = L.loesung.filter(function (x, i) { return !z[i]; }), s, t, best = 1e9;
    offen.forEach(function (x) { frei.forEach(function (o) { var m = Math.hypot(o.x - x.x, o.y - x.y); if (o.typ === x.typ && m < best) { best = m; s = x; t = o; } }); });
    if (t) {
        gemeint = t; if (dosis < 2) return "Schau dir " + welche(t) + " an. Ist das schon der richtige Platz?";
        if (P.TYPEN[t.typ].dreh === "seite" && s.dreh < 0 !== t.dreh < 0) return kippsatz(t.typ, welche(t));
        return "Schieb " + welche(t) + (Math.max(Math.abs(s.x - t.x), P.TYPEN[t.typ].steht ? 0 : Math.abs(s.y - t.y)) > 150 ? " viel" : "") + " weiter nach " + richtung(s, t) + ".";
    }
    t = frei.filter(function (o) { return !offen.some(function (x) { return x.typ === o.typ; }); })[0]; s = offen[0];
    if (t && dosis > 1) { gemeint = t; return "Nimm " + WER[t.typ] + " weg, die Stelle passt nicht." + (rest(s.typ) > 0 ? " Probier dafür " + WER[s.typ] + "!" : ""); }
    return "";
}
// Teil steht an der richtigen Stelle, ist aber falsch gedreht
function schief() {
    var s, t; L.loesung.some(function (x) { return t = P.TYPEN[x.typ].dreh && !teile.some(function (y) { return passt(x, y); }) && teile.filter(function (y) { return nah(x, y, 40); })[0], s = x, t; });
    if (t) gemeint = t;
    if (t && s.kraft !== t.kraft && Math.abs(dreheNach(s, t.dreh)) < 8) return dosis < 2 ? "Gute Stelle für " + welche(t) + "! Aber die Stärke stimmt noch nicht." : "Gute Stelle! " + kraftsatz(s.kraft, welche(t));
    if (t && dosis < 2) return "Gute Stelle für " + welche(t) + "! Aber " + (P.TYPEN[t.typ].dreh === "seite" ? t.typ === "motor" ? "wie herum muss er sich drehen?" : t.typ === "band" ? "in welche Richtung muss es laufen?" : t.typ === "schlauch" ? "auf welche Seite muss sein Ende zeigen?" : "auf welche Seite muss " + werfall(t.typ) + " kippen?" : "die Drehung stimmt noch nicht.");
    if (t && P.TYPEN[t.typ].dreh === "seite") return "Gute Stelle! " + kippsatz(t.typ, welche(t));
    return t ? "Gute Stelle! Dreh " + welche(t) + " " + drehwort(dreheNach(s, t.dreh), t.typ) + "." : "";
}
function kippsatz(typ, wen) { return typ === "motor" ? "Lass " + wen + " andersherum drehen." : typ === "band" ? "Lass " + wen + " andersherum laufen." : "Kipp " + wen + " auf die andere Seite."; }
function kraftsatz(n, wen) { return "Stell " + wen + " auf Stärke " + n + "."; }
function schritt(typ) { return P.TYPEN[typ].schritt || 15; }
function drehwort(um, typ) { return (MAL[Math.round(Math.abs(um) / schritt(typ))] || "") + " nach " + (um > 0 ? "rechts" : "links"); }
function dreheNach(s, von) { var m = P.TYPEN[s.typ].spiegel ? 180 : 360; return (((s.dreh || 0) - von) % m + m * 1.5) % m - m / 2; }
function gerade(w, typ) { return w.teile.some(function (o) { return o.typ === typ && o.benutzt && !o.teil.dreh && teile.indexOf(o.teil) >= 0; }); }
// Flache Feder, flaches Trampolin: Die Kugel springt senkrecht und bleibt am Ende genau dort liegen
function huepfer(w) {
    var o = w.teile.filter(function (o) { return /^(feder|trampolin)$/.test(o.typ) && !o.teil.dreh && teile.indexOf(o.teil) >= 0 && w.spur.some(function (s) { var p = s && s[s.length - 1]; return p && Math.abs(p[0] - o.teil.x) < 60 && Math.abs(p[0] - s[0][0]) < 15 && p[1] < o.teil.y && o.teil.y - p[1] < 90 && p[1] - s[0][1] > 40; }); })[0];
    return o ? o.typ : "";
}
function knapp(w) {
    var m = 1e9;      // zählt nur zu Glocken, die noch still sind, und nur, was sich wirklich bewegt hat
    w.teile.forEach(function (o) {
        if (o.typ === "glocke" && o.klang === undefined) w.spur.forEach(function (s) { if (s) s.forEach(function (p) { if (Math.hypot(p[0] - s[0][0], p[1] - s[0][1]) > 30) m = Math.min(m, Math.hypot(p[0] - o.teil.x, p[1] - o.teil.y - 40)); }); });
    });
    return m;
}
// Ein Teil der Dominosteine ist umgefallen, andere stehen noch
function reiheHaelt(w) { var d = w.teile.filter(function (o) { return o.typ === "domino"; }), um = d.filter(function (o) { return Math.abs(o.koerper.getAngle()) > 0.3; }).length; return um > 0 && um < d.length; }
function steht(w) { return w.spur.some(Boolean) && !w.spur.some(function (s) { return s && s.some(function (p) { return Math.hypot(p[0] - s[0][0], p[1] - s[0][1]) > 24; }); }); }
// Ein bewusst falsches Teil (zu rau, zu leicht) liegt noch im Bild
function falsches() { return teile.filter(function (t) { var v = L.vorrat.filter(function (x) { return x.typ === t.typ; })[0]; return v && v.nein; })[0]; }
// Ein überzähliges Teil, mit dem selbst die fertige Lösung nicht mehr klappt (rechnet nach, merkt sich das Ergebnis)
function imWeg() {
    var z = zuordnung();
    return teile.filter(function (t) {
        if (z.indexOf(t) >= 0 || teile.filter(function (o) { return o.typ === t.typ; }).length <= L.loesung.filter(function (s) { return s.typ === t.typ; }).length) return false;
        var k = [L.id, "weg", t.typ, t.x, t.y, t.dreh, t.kraft].join(), a = L.fest.concat(L.loesung, t);
        return k in geprueft ? geprueft[k] : geprueft[k] = a.some(function (x) { return P.pruefe(x, a); }) || !P.rechne(a, true, 20).gewonnen;
    })[0];
}
function konfetti() {
    var k = el("div", "konfetti"), f = ["#e5484d", "#ffc93c", "#38a169", "#3b6fd4", "#8a4fd0"];
    for (var i = 0; i < 50; i++) { var s = el("i"); s.style.left = i * 2 + "%"; s.style.background = f[i % 5]; s.style.animationDelay = (i * 37 % 60) / 100 + "s"; k.appendChild(s); }
    document.body.appendChild(k); setTimeout(function () { k.remove(); }, 3400);
}
// Sterne sofort beim Klingeln sichern, das Fenster kommt erst nach der Animation
function buche() {
    var t = Date.now(), n = teile.length <= L.par && !geholfen[L.id] ? 2 : 1;
    if (t - stand.zuletzt > 30 * 60000) { stand.reihe = 0; amStueck = {}; }
    if (!amStueck[L.id]) { amStueck[L.id] = 1; stand.reihe++; }      // „Nochmal“ zählt nicht doppelt
    neuesBild = !stand.sterne[L.id]; stand.siege[L.id] = sauber(teile);      // klebt als „Deine Maschine“ im Album
    stand.zuletzt = t; stand.sterne[L.id] = Math.max(stand.sterne[L.id] || 0, n); lauf.gebucht = true;
}
function geschafft(w) {
    var l = L, i = level.indexOf(l), hilfe = geholfen[l.id], n = teile.length <= l.par && !hilfe ? 2 : 1, antwort = tippAntwort(w), behalten = sichere(); delete festJe[l.id]; fehl = fehlJe[l.id] = 0; tipp = { stufe: 0, ziel: -1 }; merkeFehl(); $("tipp").classList.remove("ruf");
    Ton.spiele("sieg"); konfetti(); zeigVorrat(); sag(l.aufgabe);
    var d = fenster(l.mission.erfolg); d.id = "sieg"; d.insertBefore(lebendig(l.mission.bild, 1), d.firstChild); d.insertBefore(sterne(n), d.lastChild);
    var insAlbum = function () { d.close(); nachPause(function () { album(blatt); }); };
    var blatt = KAPITEL.filter(function (k) { return k[0] <= i; }).length - 1, voll = neuesBild && istVoll(blatt);
    if (neuesBild) { var z = el("button", "insAlbum"); z.onclick = insAlbum; z.appendChild(icon("album")); z.appendChild(el("span", "", voll ? "Die Seite „" + KAPITEL[blatt][1] + "“ im Album ist voll!" : "Neues Bild in deinem Album!")); d.appendChild(z); }
    var versuch = neuesBild && !voll && Labor.ALLE.filter(function (x) { return x.ab === geloest(); })[0];      // statt des Hinweises aufs Album: nicht zwei auf einmal
    if (versuch) { z.replaceChild(icon("frage"), z.firstChild); z.lastChild.textContent = "Neuer Versuch im Forscherlabor!"; z.onclick = function () { d.close(); nachPause(function () { Labor.oeffne(versuch); }); }; }
    neuesBild = false;
    if (antwort) d.appendChild(el("p", "", antwort));
    d.appendChild(el("p", "warum", erklaere(l, w, teile)));
    if (hilfe) {      // beim nächsten Mal wieder bei null, dann zählt es für den zweiten Stern
        d.appendChild(el("p", "", "Fips hat dir geholfen. Schaffst du es noch einmal ganz allein? Dann bekommst du zwei Sterne."));
        d.addEventListener("close", function () { delete geholfen[l.id]; stand.bau[l.id] = []; sichere(); if (L === l) { teile = []; wahl = null; verlauf = []; geaendert(); } });
    } else if (n < 2) d.appendChild(el("p", "", "Den zweiten Stern gibt es mit " + (l.par === 1 ? "nur einem Teil." : "höchstens " + l.par + " Teilen.")));
    if (!behalten) d.appendChild(el("p", "achtung", "Achtung: Deine Sterne lassen sich gerade nicht speichern. Wenn du die Seite schließt, sind sie weg."));
    vorlesbar(d, [l.mission.erfolg, n === 2 ? "Du hast zwei Sterne!" : "Du hast einen Stern!"].concat([].map.call(d.querySelectorAll("p, .insAlbum"), function (p) { return p.textContent; })), 900);
    var naechste = level[i + 1];
    reihe(d, [
        voll ? knopf("Album", "album", "", insAlbum) : knopf("Nochmal", "links", "", function () { d.close(); }),
        knopf(naechste ? "Weiter" : "Zur Übersicht", "weiter", "gross", function () {
            d.close();
            var weiter = function () { if (naechste) oeffne(naechste); else karte(); };
            nachPause(weiter);
        })
    ]).lastChild.focus();
}
function nachPause(weiter) { if (stand.reihe >= 5) { stand.reihe = 0; amStueck = {}; pause(weiter); } else weiter(); }
function pause(weiter) {
    var d = fenster("Zeit für eine Pause?"); d.id = "pause";
    d.appendChild(el("p", "", "Du hast schon richtig viel geschafft! Trink etwas, streck dich und schau mal aus dem Fenster. Alles bleibt gespeichert."));
    vorlesbar(d, ["Zeit für eine Pause?", d.querySelector("p").textContent]);
    var ok = false; d.addEventListener("close", function () { if (!ok) karte(); });
    reihe(d, [knopf("Pause machen", "haus", "gross", function () { d.close(); }), knopf("Weiterspielen", "weiter", "", function () { ok = true; d.close(); weiter(); })]);
}

/* ── Tipps in drei Stufen ────────────────────────────────── */
function nah(s, t, weit) { return s.typ === t.typ && Math.abs(s.x - t.x) <= weit && (P.TYPEN[s.typ].steht || Math.abs(s.y - t.y) <= weit * 1.5); }
function passt(s, t, genau) {
    if (!nah(s, t, genau ? 10 : 40)) return false;
    if (P.TYPEN[s.typ].dreh === "seite") return s.dreh < 0 === t.dreh < 0;
    if (!P.TYPEN[s.typ].dreh) return true;
    if (s.kraft !== t.kraft) return false;
    var m = P.TYPEN[s.typ].spiegel ? 180 : 360, d = Math.abs((s.dreh || 0) - t.dreh) % m; return Math.min(d, m - d) < 8;
}
// Welches eigene Teil gehört zu welchem Teil der Lösung? Jedes zählt nur einmal, das nächste zuerst
function zuordnung(genau) {
    var frei = teile.slice();
    return L.loesung.map(function (s) {
        var t = frei.filter(function (t) { return passt(s, t, genau); }).sort(function (a, b) { return Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y); })[0];
        if (t) frei.splice(frei.indexOf(t), 1); return t;
    });
}
function erfuellt(i, genau) { return !!zuordnung(genau)[i]; }
// Hat auch die dritte Tipp-Stufe nicht geholfen, erscheint das Teil als helles Bild, und das eigene rastet dort ein
function fang(t) { var s = tipp.genau && L.loesung[tipp.ziel]; return s && nah(s, t, 45) ? Object.assign({}, t, { x: s.x, y: s.y }) : t.typ === "spiegel" ? P.aufStrahl(t, alle()) : t; }
// Liegt das Teil für den Tipp schon im Bild? Dann meint der Tipp genau dieses, nicht eins aus dem Vorrat
function tippTeil() {
    var s = L.loesung[tipp.ziel]; if (!s) return null;
    var da = rest(s.typ) > 0;      // gibt es noch welche im Vorrat, zählt nur eins, das schon dort liegt und bloß schief steht
    return teile.filter(function (t) { return t.typ === s.typ && (!da || nah(s, t, 60)) && !L.loesung.some(function (x) { return passt(x, t); }); }).sort(function (a, b) { return Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y); })[0] || null;
}
$("tipp").onclick = function () { if (!lauf) { Ton.spiele("klick"); gibTipp(""); } };
function gibTipp(vor, warum) {      // warum: woran es lag, wird vor dem Tipp mit vorgelesen
    function sag(t, h) { zeigText(t, h, warum ? warum + " " + t : t); }
    $("tipp").classList.remove("ruf"); wahl = null; zeigGriffe();
    function offenes(genau) { return L.loesung.map(function (s, i) { return i; }).filter(function (i) { return !erfuellt(i, genau); })[0]; }
    var fast = tipp.stufe && tipp.ziel < 0 && offenes() === undefined ? offenes(true) : -1;      // alles ungefähr richtig
    if (fast === undefined && teile.length <= L.loesung.length) {      // nichts zu viel, nur alles ein bisschen daneben: das am weitesten verrutschte Teil nennen
        var weit = 0; zuordnung().forEach(function (t, i) { var s = L.loesung[i], m = t ? Math.hypot(s.x - t.x, P.TYPEN[s.typ].steht ? 0 : s.y - t.y) : 0; if (m > weit) { weit = m; fast = i; } });
    }
    var stoert = tipp.stufe ? falsches() || imWeg() : null;
    if (tipp.stufe < 1) { tipp.stufe = 1; sag(vor + L.tipps.denk, true); }
    else if (stoert && tipp.weg === stoert && !vor) { var f = stoert; merke(); teile = teile.filter(function (t) { return t !== f; }); tipp.weg = null; geaendert(); sag("Ich habe " + WER[f.typ] + " für dich weggenommen. Mit „Rückgängig“ holst du " + (/^den /.test(WER[f.typ]) ? "ihn" : /^das /.test(WER[f.typ]) ? "es" : "sie") + " zurück. Oder drück noch einmal auf Tipp!", true); }
    else if (stoert) { wahl = tipp.weg = stoert; zeigGriffe(); sag(vor + "Nimm zuerst " + WER[wahl.typ] + " weg. " + ((L.vorrat.filter(function (v) { return v.typ === wahl.typ; })[0].nein || "Das Teil ist hier im Weg.").replace(/ (Probier|Nimm) [^.!]*[.!]$/, "")) + " Drück noch einmal auf Tipp, dann nehme ich " + (/^den /.test(WER[wahl.typ]) ? "ihn" : /^das /.test(WER[wahl.typ]) ? "es" : "sie") + " weg.", true); }
    else if (fast === undefined) sag(vor + "Alles steht richtig, aber ein Teil ist zu viel. Nimm es weg.", true);
    else if (fast >= 0) { tipp = { stufe: 3, ziel: fast, genau: true, fehl: fehl }; sag(vor + "Es fehlt nicht viel! Schieb " + (zuordnung()[fast] ? welche(zuordnung()[fast]) : WER[L.loesung[fast].typ]) + " genau auf das helle Bild.", true); }
    else {
        if (tipp.ziel < 0) { tipp.ziel = offenes(); tipp.stufe = 1; }
        if (tipp.stufe === 3 && tipp.fehl === fehl && !vor) { bieteAn(); return; }
        var s = L.loesung[tipp.ziel]; if (tipp.stufe === 3 && fehl > tipp.fehl) { tipp.genau = true; tipp.fehl = fehl; }
        if (tipp.stufe < 3) { tipp.stufe = rest(s.typ) > 0 && !tippTeil() ? tipp.stufe + 1 : 3; tipp.fehl = fehl; }      // liegt das Teil schon im Bild, gleich den Platz zeigen
        if (tipp.stufe === 2) sag(vor + ("Nimm " + (teile.some(function (t) { return t.typ === s.typ; }) ? "noch " + NOCH[s.typ] : (L.loesung.filter(function (x, i) { return !erfuellt(i); }).length > 1 ? zuordnung().some(Boolean) ? "jetzt " : "zuerst " : "") + WER[s.typ]) + ". " + s.wozu), true);
        else { var v = L.vorrat.filter(function (x) { return x.typ === s.typ; })[0], da = tippTeil(), wer = da ? welche(da) : WER[s.typ], ihn = { die: "sie", den: "ihn", das: "es" }[wer.slice(0, 3)], was = da && nah(s, da, 40) ? wer : ihn,
                ort = da ? (nah(s, da, 40) ? "Der Platz stimmt schon." : "Schieb " + wer + " in den Kreis.") : L.tipps.ort || "Zieh " + (teile.some(function (t) { return t.typ === s.typ; }) ? "noch " + NOCH[s.typ] : wer) + " in den Kreis.",
                um = P.TYPEN[s.typ].dreh === "frei" ? dreheNach(s, (da || v).dreh || 0) : 0, kipp = P.TYPEN[s.typ].dreh === "seite" && s.dreh < 0 !== (da || v).dreh < 0, stark = s.kraft && s.kraft !== ((da || v).kraft || 1); sag(vor + ort + (kipp ? " " + kippsatz(s.typ, was) : um ? " Dreh " + was + " " + drehwort(um, s.typ) + (tipp.genau ? ", bis " + (ihn === "ihn" ? "er" : ihn) + " zum hellen Bild passt." : ".") + (Math.abs(um) / schritt(s.typ) >= 6 ? " Halte den Drehknopf dafür gedrückt." : "") : "") + (stark ? " " + kraftsatz(s.kraft, um ? ihn : was) : "") + (da && !tipp.genau && !nah(s, da, 40) ? " " + s.wozu : ""), true); if (da)      /* Die Stufe mit dem Grund fällt weg, wenn das Teil schon im Bild liegt: Grund hier nennen */ { wahl = da; zeigGriffe(); } }
    }
    zeigVorrat(); neuMalen = true;
}

// Alle Tipps gesehen und noch einmal gedrückt: Fips bietet an, das Teil selbst hinzulegen. So bleibt niemand hängen.
function bieteAn() {
    var s = L.loesung[tipp.ziel], frage = "Soll ich " + WER[s.typ] + " für dich hinlegen?", d = fenster(frage); d.id = "hinlegen"; d.insertBefore(lebendig("fuchs", 1), d.firstChild);
    d.appendChild(el("p", "", "Oder probier es noch einmal selbst: Der Kreis zeigt dir den Platz.")); vorlesbar(d, [frage, "Oder probier es noch einmal selbst."]);
    reihe(d, [knopf("Ja, hilf mir", "", "", function () { d.close(); legeHin(); }), knopf("Ich probiere es selbst", "", "gross", function () { d.close(); })]).lastChild.focus();
}
function legeHin() {
    var s = L.loesung[tipp.ziel], t = neuesTeil(s, s.x, s.y, s.dreh), da = tippTeil(); merke();
    teile = teile.filter(function (o) { return o !== da && P.pruefe(t, [o]) !== "belegt"; });
    if (rest(s.typ) < 1) { var zuviel = teile.filter(function (o) { return o.typ === s.typ; })[0]; teile = teile.filter(function (o) { return o !== zuviel; }); }
    teile.push(t); wahl = null; geholfen[L.id] = true; rueckeZurecht(); Ton.spiele("setzen"); geaendert();
    sag("Schau, hier gehört " + WER[s.typ].replace("den ", "der ") + " hin. " + (L.loesung.some(function (x, i) { return !erfuellt(i); }) ? "Schaffst du den Rest allein?" : "Drück auf Start!"), true);
}

/* ── „Was passiert wohl?“ ────────────────────────────────── */
var ANTWORTEN = [
    { wenn: "glocke", text: "Die Glocke klingelt", bild: function (c) { Bild.teil(c, { typ: "glocke", x: 150, y: 14, pendel: 0.35 }); klang(c, 135, 60, 0.4); Bild.teil(c, { typ: "kugel", x: 80, y: 70, winkel: 0.5 }); }, zwei: "Beide Glocken klingeln" },
    { wenn: "liegt", text: "Etwas bleibt liegen, keine Glocke", bild: function (c) { Bild.teil(c, { typ: "kugel", x: 70, y: 86, winkel: 0.3 }); Bild.teil(c, { typ: "domino", x: 130, y: 62, winkel: 0 }); boden(c); }, zwei: "Etwas bleibt liegen, eine Glocke bleibt still", ballon: "Etwas bleibt hängen oder liegen, keine Glocke", zweiBallon: "Etwas bleibt hängen oder liegen, eine Glocke bleibt still", bildBallon: function (c) { Bild.teil(c, { typ: "ballon", x: 70, y: 30 }); Bild.teil(c, { typ: "domino", x: 135, y: 62, winkel: 0 }); c.fillStyle = Bild.TINTE; c.fillRect(0, 0, 200, 4); boden(c); } },
    { wenn: "raus", text: "Etwas rollt aus dem Bild", bild: function (c) { Bild.teil(c, { typ: "kugel", x: 175, y: 86, winkel: 0.8 }); boden(c); c.lineWidth = 6; c.strokeStyle = Bild.TINTE; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(60, 80); c.lineTo(135, 80); c.moveTo(115, 62); c.lineTo(135, 80); c.lineTo(115, 98); c.stroke(); } }
];
function boden(c) { c.fillStyle = "#b98149"; c.fillRect(0, 104, 200, 16); c.fillStyle = Bild.TINTE; c.fillRect(0, 104, 200, 3); }
function maleAntwort(canvas, a, b) { var c = Bild.leinwand(canvas, b, b * 0.6); c.scale(b / 200, b / 200); c.fillStyle = "#fdf6e6"; c.fillRect(0, 0, 200, 120); (hatBallon() && a.bildBallon || a.bild)(c); }
// Ballons bleiben oben hängen statt unten zu liegen: eigene Antwort und eigenes Bild
function hatBallon() { return L.fest.some(function (t) { return t.typ === "ballon"; }); }
function zeigFrage() {
    var a = ANTWORTEN.filter(function (x) { return x.wenn === vermutung; })[0], f = $("frage");
    f.classList.toggle("getippt", !!a); $("frageBild").hidden = !a; f.querySelector("svg").style.display = a ? "none" : "";
    $("frageText").textContent = a ? "Dein Tipp" : "Was passiert wohl?"; f.setAttribute("aria-label", $("frageText").textContent);
    if (a) maleAntwort($("frageBild"), a, 70);
}
$("frage").onclick = function () {
    if (lauf) return;
    Ton.spiele("klick");
    var d = fenster("Was passiert wohl?"), a = el("div", "antworten"); d.id = "vermuten";
    d.appendChild(el("p", "", "Schau dir deine Maschine an. Rate einfach, es kostet nichts!"));
    var zwei = L.fest.some(function (t) { return t.alle; }), sagt = function (x) { return hatBallon() && (zwei ? x.zweiBallon : x.ballon) || zwei && x.zwei || x.text; };
    ANTWORTEN.forEach(function (x) {
        var b = el("button"), c = el("canvas"); b.appendChild(c); b.appendChild(el("span", "", sagt(x))); maleAntwort(c, x, innerWidth < 500 ? 84 : 130);
        b.onclick = function () { vermutung = x.wenn; zeigFrage(); d.close(); Ton.spiele("setzen"); sag("Gemerkt! Drück auf Start und schau, ob es stimmt.", true); };
        a.appendChild(b);
    });
    d.appendChild(a); reihe(d, [knopf("Ohne Tipp weiter", "", "", function () { vermutung = ""; zeigFrage(); d.close(); })]);
    // Beim Vorlesen leuchtet die Antwort auf, die gerade dran ist
    vorlesbar(d, ["Was passiert wohl? Rate einfach!"].concat(ANTWORTEN.map(function (x) { return sagt(x) + "."; })), 0, function (n) { [].forEach.call(a.children, function (b, i) { b.classList.toggle("dran", i === n - 1); }); });
};

/* ── Freies Bauen: unter eigenem Namen merken ────────────── */
$("merken").onclick = function () {
    if (lauf) return;
    var d = fenster("Deine Maschinen"), f = el("form", "eingabe"), i = el("input"), hin = el("p", ""), liste = el("div", "liste"), b = knopf("Merken", "merken", "gross"); d.id = "maschinen";
    i.maxLength = 24; i.placeholder = "Name deiner Maschine"; i.setAttribute("aria-label", "Name deiner Maschine"); i.autocomplete = "off"; b.type = "submit";
    f.appendChild(i); f.appendChild(b); d.appendChild(f); hin.setAttribute("role", "status"); d.appendChild(hin); d.appendChild(liste);
    var sicher = "";
    f.onsubmit = function (e) {
        e.preventDefault(); var name = i.value.trim();
        if (!name) { hin.textContent = "Gib deiner Maschine zuerst einen Namen."; wackel(i); return; }
        if (!teile.length) { hin.textContent = "Dein Bild ist noch leer."; return; }
        var alt = stand.eigene.filter(function (x) { return x.name === name; })[0];
        if (alt && sicher !== name) { sicher = name; hin.textContent = "„" + name + "“ gibt es schon. Drück nochmal auf Merken, dann wird sie ersetzt."; return; }
        if (alt) alt.teile = sauber(teile); else stand.eigene.unshift({ name: name, teile: sauber(teile) });
        sicher = ""; hin.textContent = sichere() ? "„" + name + "“ ist gemerkt." : "Das hat leider nicht geklappt. Der Speicher ist voll oder gesperrt."; i.value = ""; Ton.spiele("setzen"); zeige();
    };
    function zeige() {
        liste.textContent = "";
        stand.eigene.forEach(function (x) {
            var z = el("div"), weg = knopf("", "weg", "", function () {
                if (weg.classList.contains("rot")) { stand.eigene.splice(stand.eigene.indexOf(x), 1); sichere(); zeige(); hin.textContent = "Gelöscht."; }
                else { weg.classList.add("rot"); weg.appendChild(el("span", "", "Löschen?")); }
            });
            weg.setAttribute("aria-label", x.name + " löschen");
            z.appendChild(knopf(x.name, "play", "", function () { merke(); teile = sauber(x.teile); wahl = spur = null; d.close(); geaendert(); sag("„" + x.name + "“ ist geladen.", false, "Deine Maschine ist geladen."); }));
            z.appendChild(weg); liste.appendChild(z);
        });
    }
    zeige();
    reihe(d, [knopf("Leeres Bild", "weg", "", function () { merke(); teile = []; wahl = spur = null; geaendert(); d.close(); sag("Alles leer. Mit „Rückgängig“ holst du es zurück."); }), knopf("Fertig", "", "", function () { d.close(); })]);
};

/* ── Einstellungen ───────────────────────────────────────── */
function setzeHilfe(h) {
    stand.hilfe = h; sichere(); if (!L || L.frei) return;
    $("tipp").hidden = h === "nie"; $("tipp").classList.remove("ruf");      // Fehlversuche zählen weiter, sonst käme die Hilfe später
    tipp = { stufe: 0, ziel: -1 }; tippJe = {}; neuMalen = true;
    if (h === "nie") { if (!lauf) { sag(L.aufgabe); zeigVorrat(); } }
}
function setzeLupe(an) { stand.lupe = an; $("lupe").setAttribute("aria-pressed", an ? "true" : "false"); $("lupe").lastChild.textContent = an ? "Zeitlupe an" : "Zeitlupe"; sichere(); }
$("lupe").onclick = function () { setzeLupe(!stand.lupe); Ton.spiele("klick"); if (!lauf) lies(stand.lupe ? "Zeitlupe an." : "Zeitlupe aus."); };
function setzeLesen(an) {
    stand.lesen = an; Stimme.schalte(an); sichere(); zeigLesen();
}
function zeigLesen() { var b = $("vorlesen"); b.setAttribute("aria-pressed", stand.lesen ? "true" : "false"); b.querySelector("use").setAttribute("href", stand.lesen ? "#i-ohr" : "#i-stumm"); $("ohr").hidden = !Stimme.geht(); }
$("vorlesen").onclick = function () { Ton.spiele("klick"); setzeLesen(!stand.lesen); lies("Hallo! Ab jetzt lese ich dir vor. Tipp auf die Mission mit dem blauen Rand."); };
document.querySelectorAll("[data-rad]").forEach(function (b) { b.onclick = function () {
    var d = fenster("Einstellungen"); d.id = "einstellungen";
    function schalter(text, an, tu) {
        var s = el("button", "schalter"), u = el("u"); s.appendChild(el("span", "", text)); s.appendChild(u); d.appendChild(s);
        function zeig() { s.setAttribute("aria-pressed", an ? "true" : "false"); u.textContent = an ? "An" : "Aus"; } zeig();
        s.onclick = function () { an = !an; tu(an); zeig(); Ton.spiele("klick"); };
    }
    schalter("Ton", stand.ton, function (an) { stand.ton = an; Ton.schalte(an); sichere(); });
    schalter("Zeitlupe", stand.lupe, setzeLupe);
    schalter("Vorlesen", !!stand.lesen, function (an) { setzeLesen(an); lies("Vorlesen ist an."); });
    if (kannVoll()) schalter("Vollbild", stand.voll && !!document.fullscreenElement, function (an) { stand.voll = an; sichere(); vollbild(an); });
    var g = el("div", "stufen"), was = el("p", "klein"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Wann hilft Fips?"); g.appendChild(el("span", "", "Wann hilft Fips?"));
    Object.keys(HILFE).forEach(function (h) {
        var b = el("button", "", HILFE[h][0]); b.dataset.h = h; b.onclick = function () { setzeHilfe(h); zeigStufe(); Ton.spiele("klick"); lies(["Fips hilft: " + HILFE[h][0] + ".", HILFE[h][1]]); }; g.appendChild(b);
    });
    function zeigStufe() { g.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.h === stand.hilfe ? "true" : "false"); }); was.textContent = HILFE[stand.hilfe][1]; }
    zeigStufe(); d.appendChild(g); d.appendChild(was);
    var ent = el("div", "entwicklerteil"), ver = el("button", "version", "Version " + VERSION), tipps = 0, letzter = 0; d.appendChild(ent); zeigEntwickler();
    ver.onclick = function () {      // fünfmal schnell hintereinander öffnet den Entwicklermodus
        var jetzt = Date.now(); tipps = jetzt - letzter < 1500 ? tipps + 1 : 1; letzter = jetzt; if (tipps < 5) return;
        tipps = 0; if (!stand.entwickler) { setzeEntwickler(true); Ton.spiele("tuer"); }
    };
    function setzeEntwickler(an) { stand.entwickler = an; sichere(); zeigEntwickler(); if (!$("karte").hidden) karte(); }
    function zeigEntwickler() {
        ent.textContent = ""; ent.hidden = !stand.entwickler; if (ent.hidden) return;
        var w = el("select"), hin = knopf("Öffnen", "weiter", "", function () { d.close(); oeffne(level[+w.value]); }), aus = knopf("Entwicklermodus aus", "", "", function () { setzeEntwickler(false); Ton.spiele("klick"); ver.focus(); });
        w.setAttribute("aria-label", "Level auswählen"); level.forEach(function (l, i) { var o = el("option", "", (i + 1) + ". " + l.name); o.value = i; w.appendChild(o); }); w.value = L && !L.frei ? level.indexOf(L) : level.length - 1;
        ent.appendChild(el("strong", "", "Entwicklermodus: Alle Level sind offen")); ent.appendChild(w); ent.appendChild(hin); ent.appendChild(aus);
    }
    reihe(d, [knopf("Fortschritt löschen", "weg", "", function () {
        d.close(); var f = fenster("Wirklich alles löschen?"); f.id = "loeschen";
        f.appendChild(el("p", "", "Alle Sterne und deine eigenen Maschinen sind dann weg. Das geht nicht zurück.")); vorlesbar(f, ["Wirklich alles löschen?", "Alle Sterne und deine eigenen Maschinen sind dann weg."]);
        reihe(f, [knopf("Nein, behalten", "", "gross", function () { f.close(); }), knopf("Ja, löschen", "weg", "rot", function () {
            blattNr = -1; stand.sterne = {}; stand.gesehen = {}; stand.siege = {}; stand.labor = {}; stand.bau = {}; stand.eigene = []; stand.auftraege = {}; stand.reihe = 0; amStueck = {}; sichere(); f.close(); karte();
        })]);
    }), knopf("Fertig", "", "gross", function () { d.close(); })]); d.appendChild(ver);
}; });
$("zurKarte").onclick = function () { Ton.spiele("klick"); karte(); };

/* ── Vorlesen (Einstellungen, Lautsprecher in der Übersicht) ── */
$("ohr").onclick = function () { if (Stimme.spricht()) Stimme.stopp(); else Stimme.sprich($("text").textContent); };
Stimme.beiWechsel(function (an) { document.body.classList.toggle("spricht", an); });
Stimme.beiStimmen(zeigLesen);
Stimme.beiFehler(function () {      // keine deutsche Stimme: sagen, statt still zu bleiben
    if (stand.lesen) setzeLesen(false);
    if ($("stimmeFehlt")) return;
    var d = fenster("Hier fehlt eine Stimme"); d.id = "stimmeFehlt"; d.insertBefore(icon("stumm"), d.firstChild);
    d.appendChild(el("p", "", "Dieses Gerät kann gerade nicht vorlesen. Erwachsene können in den Geräte-Einstellungen unter „Sprachausgabe“ eine deutsche Stimme laden."));
    reihe(d, [knopf("Gut", "", "gross", function () { d.close(); })]);
});

/* ── Handbewegung zeigt beim allerersten Mal das Ziehen ─── */
var handZeit = 0;
function zeigHand() { var an = L === level[0] && !stand.sterne[L.id] && !teile.length; $("hand").hidden = !an; handZeit = performance.now(); }
function bewegeHand(t) {
    var h = $("hand"); if (h.hidden || !L || L.frei) return;
    var a = $("vorrat").firstChild.getBoundingClientRect(), b = bild.getBoundingClientRect(), z = L.loesung[0];
    var k = ((t - handZeit) / 2600) % 1, f = k < 0.15 ? 0 : k > 0.75 ? 1 : (k - 0.15) / 0.6; f = f * f * (3 - 2 * f);
    var x0 = a.right - 4, y0 = a.top + a.height / 2, x1 = b.left + z.x * mass, y1 = b.top + z.y * mass;
    h.style.transform = "translate(" + (x0 + (x1 - x0) * f - 20) + "px," + (y0 + (y1 - y0) * f - 6) + "px)"; h.style.opacity = k > 0.92 ? 0 : 1;
}

/* ── Zeichnen ────────────────────────────────────────────── */
function passeAn() {
    if ($("spiel").hidden) return;
    document.documentElement.style.setProperty("--hoehe", innerHeight + "px");      // ältere Browser rechnen die Adressleiste sonst nicht ab
    zeigVorrat(); var m = $("mitte"), hoch = innerHeight > innerWidth, b = m.clientWidth, h = hoch ? innerHeight * 0.6 : m.clientHeight;
    mass = Math.max(0.2, Math.min(b / P.B, h / P.H));
    var d = Math.min(2.5, devicePixelRatio || 1), W = Math.floor(P.B * mass), H = Math.floor(P.H * mass);
    bild.width = W * d; bild.height = H * d; bild.style.width = W + "px"; bild.style.height = H + "px"; bild.skala = d * mass; Bild.schatten(bild.skala);
    if (hoch) { enge.fuer = ""; ordne(); }      // erst jetzt stimmt die Bildhöhe, also neu messen
    zeigGriffe(); neuMalen = true;
}
addEventListener("resize", passeAn);
addEventListener("orientationchange", function () { setTimeout(passeAn, 400); });      // manche Handys melden die neue Größe erst später
if (document.fonts) document.fonts.ready.then(function () { if (L) passeAn(); });
if (window.ResizeObserver) new ResizeObserver(function () { var m = $("mitte"); if (m.b !== m.clientWidth || m.h !== m.clientHeight) { m.b = m.clientWidth; m.h = m.clientHeight; passeAn(); } }).observe($("mitte"));
if (window.ResizeObserver) new ResizeObserver(ordne).observe($("sagen"));      // ein langer Satz braucht mehr Platz
function klang(c, x, y, alter) {
    c.save(); c.strokeStyle = "#c47f00"; c.lineWidth = 4; c.lineCap = "round"; c.globalAlpha = Math.max(0, 1 - alter);
    for (var i = 0; i < 8; i++) { var w = i * Math.PI / 4 + 0.4, r = 46 + alter * 22; c.beginPath(); c.moveTo(x + Math.cos(w) * r, y + Math.sin(w) * r); c.lineTo(x + Math.cos(w) * (r + 13), y + Math.sin(w) * (r + 13)); c.stroke(); }
    c.restore();
}
function kreuz(t) {
    P.umriss(t).forEach(function (u) { ctx.beginPath(); u.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = "rgba(200,30,30,0.35)"; ctx.fill(); ctx.setLineDash([9, 6]); ctx.lineWidth = 4; ctx.strokeStyle = "#b81d1d"; ctx.stroke(); ctx.setLineDash([]); });
    var r = Bild.rahmen(t), x = r.x + r.b / 2, y = r.y + r.h / 2;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fillStyle = "#b81d1d"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.stroke();
    ctx.beginPath(); ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke();
}
// Tipp zu einem Teil, das schon im Bild liegt: heller Rand und Pfeil zum Kreis
function wegweiser(t, z) {
    rand(t, "#a86f00", 15); rand(t, "#ffc93c", 9);
    var dx = z.x - t.x, dy = z.y - t.y, l = Math.hypot(dx, dy); if (l < 150) return;
    dx /= l; dy /= l; var x0 = t.x + dx * 30, y0 = t.y + dy * 30, x1 = z.x - dx * 84, y1 = z.y - dy * 84;
    [["#fff", 13], ["#a86f00", 7]].forEach(function (k) {
        ctx.strokeStyle = k[0]; ctx.lineWidth = k[1]; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
        ctx.moveTo(x1 - dx * 20 - dy * 14, y1 - dy * 20 + dx * 14); ctx.lineTo(x1, y1); ctx.lineTo(x1 - dx * 20 + dy * 14, y1 - dy * 20 - dx * 14); ctx.stroke();
    });
}
function male(jetzt) {
    ctx.setTransform(bild.skala, 0, 0, bild.skala, 0, 0); Bild.hintergrund(ctx, bild.width, bild.height);
    Bild.merkeZaehne(alle().concat(zug && zug.t && zug.drin ? [zug.zeig] : []));
    if (lauf) { maleLauf(); maleMission(); return; }
    if (spur) nass.forEach(function (s) {
        var weg = 99; s.forEach(function (p, i) { if (i) weg += Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); if (weg > 20) { weg = 0; ctx.beginPath(); ctx.arc(p[0], p[1], 4.6, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.beginPath(); ctx.arc(p[0], p[1], 3.4, 0, 7); ctx.fillStyle = "#1f7fd6"; ctx.fill(); } });
    });
    if (spur) spur.forEach(function (s) {
        ctx.fillStyle = "#c2454a"; ctx.globalAlpha = 0.75;
        var weg = 99; s.forEach(function (p, i) { if (i) weg += Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); if (weg > 16) { weg = 0; ctx.beginPath(); ctx.arc(p[0], p[1], 3.6, 0, 7); ctx.fill(); } });
        // blasse Kugel dort, wo sie liegen blieb; am Rand mit Pfeil nach draußen
        var e = s[s.length - 1], x = Math.max(30, Math.min(P.B - 30, e[0])), y = Math.max(30, Math.min(P.H - 30, e[1])), raus = e[0] < 16 ? -1 : e[0] > P.B - 16 ? 1 : 0;
        if (raus) x -= raus * 34;
        ctx.globalAlpha = 0.5; Bild.teil(ctx, { typ: s.typ, x: x, y: y }); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, y, s.typ === "kiste" ? 38 : s.typ === "ballon" ? 33 : 25, 0, 7); ctx.lineWidth = 7; ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = "#c2454a"; ctx.stroke();
        if (raus) { ctx.beginPath(); ctx.moveTo(x + raus * 56, y); ctx.lineTo(x + raus * 36, y - 14); ctx.lineTo(x + raus * 36, y + 14); ctx.closePath(); ctx.fillStyle = "#c2454a"; ctx.fill(); }
    });
    if (tipp.stufe === 3 && tipp.ziel >= 0) {
        var z = L.loesung[tipp.ziel], von = zug ? null : tippTeil(); if (von) wegweiser(von, z);
        ctx.beginPath(); ctx.arc(z.x + (tipp.genau ? 0 : (tipp.ziel * 37 + z.x) % 24 - 12), z.y, 74, 0, 7); ctx.fillStyle = "rgba(255,201,60,0.4)"; ctx.fill(); ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.strokeStyle = "#a86f00"; ctx.stroke(); ctx.setLineDash([]);
        if (tipp.genau) { ctx.globalAlpha = 0.45; Bild.teil(ctx, z); ctx.globalAlpha = 1; } else z = null;
    }
    L.fest.concat(teile, zug && zug.t && zug.drin ? [zug.zeig] : []).forEach(function (t) { if (t.typ === "ventilator") Bild.wind(ctx, t, 0.35, 0.35); });
    kabelnetz(alle().concat(zug && zug.t && zug.drin ? [zug.zeig] : []));
    hinten(L.fest).forEach(function (t) { Bild.teil(ctx, Object.assign({ fest: true }, t)); });
    var a = alle();
    hinten(teile).filter(function (t) { return ebene(t.typ) < 0; }).forEach(function (t) { if (t === wahl) rand(t, "#fff", 11), rand(t, "#2468c9", 6); Bild.teil(ctx, t); });
    L.fest.forEach(function (t) { if (P.SPUR[t.typ] || t.typ === "muehlrad") Bild.teil(ctx, Object.assign({ fest: true }, t)); Bild.halter(ctx, t); });
    hinten(teile).forEach(function (t) {
        if (ebene(t.typ) < 0) return;
        if (t === wahl) rand(t, "#fff", 11), rand(t, "#2468c9", 6);
        Bild.teil(ctx, t); Bild.halter(ctx, t);
    });
    vorstrahl(zug && zug.t && zug.drin ? a.concat(zug.zeig) : a);
    if (z) { ctx.setLineDash([9, 7]); rand(z, "#a86f00", 3); ctx.setLineDash([]); }      // Umriss bleibt über dem eigenen Teil sichtbar
    teile.forEach(function (t) { if (P.pruefe(t, a)) kreuz(t); });
    if (wahl && !(zug && zug.t)) { flug(wahl); schub(wahl); }
    if (zug && zug.t && zug.drin) {
        var t = zug.zeig; flug(t); schub(t); rand(t, "#fff", 11); rand(t, "#2468c9", 6); Bild.teil(ctx, t);
        if (P.pruefe(t, a)) kreuz(t);
    }
}
// Pfeil am gewählten Teil: Dorthin schubst die Feder, dorthin bläst der Ventilator
function schubpfeil(t) { var g = t.typ === "feder" ? t.dreh - 90 : t.typ === "ventilator" ? t.dreh : null; return g === null ? null : [Math.cos(g * Math.PI / 180), Math.sin(g * Math.PI / 180)]; }
function schub(t) {
    if (t.typ === "pendel") { schwung(t); return; }
    var r = schubpfeil(t); if (!r) return;
    ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(Math.atan2(r[1], r[0])); ctx.lineCap = ctx.lineJoin = "round";
    [["#fff", 17], ["#2468c9", 9]].forEach(function (f) { ctx.strokeStyle = f[0]; ctx.lineWidth = f[1]; ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(112, 0); ctx.moveTo(92, -20); ctx.lineTo(113, 0); ctx.lineTo(92, 20); ctx.stroke(); });
    ctx.restore();
}
// Beim Bauen zeigen Punkte, wohin jeder Laser strahlen wird
var licht = { fuer: "", wege: [] };
function vorstrahl(a) {
    if (!a.some(function (t) { return t.typ === "laser"; })) return;
    var fuer = JSON.stringify(a); if (licht.fuer !== fuer) licht = { fuer: fuer, wege: P.strahlen(a) };
    licht.wege.forEach(function (g) {
        Bild.strahl(ctx, g.punkte, false); if (!P.trifft(g)) return;
        var q = g.punkte[g.punkte.length - 1]; ctx.beginPath(); ctx.arc(q[0], q[1], 17, 0, 7); ctx.fillStyle = "#1c7c46"; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = "#fff"; ctx.stroke();      // Haken: So trifft er
        ctx.beginPath(); ctx.moveTo(q[0] - 7, q[1]); ctx.lineTo(q[0] - 2, q[1] + 6); ctx.lineTo(q[0] + 8, q[1] - 6); ctx.lineWidth = 4.5; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(); ctx.lineCap = "butt";
    });
}
// Kabel beim Bauen. Wird gerade ein Strom-Teil gezogen, zeigt ein Kreis, wie weit sein Kabel reicht
function kabelnetz(a) {
    var g = zug && zug.t && zug.drin ? zug.zeig : wahl, strom = g && (P.TYPEN[g.typ].strom || a.some(function (t) { return P.TYPEN[t.typ].strom; }) && /^(kanone|tank|laser)$/.test(g.typ));
    if (strom) { ctx.beginPath(); ctx.arc(g.x, g.y, P.REICH, 0, 7); ctx.fillStyle = "rgba(255,214,60,0.13)"; ctx.fill(); ctx.setLineDash([10, 12]); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(150,95,0,0.6)"; ctx.stroke(); ctx.setLineDash([]); }
    P.netz(a).kabel.forEach(function (k) { Bild.leitung(ctx, k[0], k[1], false, 0, strom && k.indexOf(g) >= 0); });
}
// Gepunktete Flugbahn an der gewählten Kanone, das Ende ist ein Ring
function flug(t) {
    if (t.typ !== "kanone") return;
    var p = P.flugbahn(t, alle()), weg = 0, i; ctx.save();
    for (i = 1; i < p.length; i++) { weg += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (weg < 24 || Math.hypot(p[i][0] - t.x, p[i][1] - t.y) < 84) continue; weg = 0; [["#fff", 7], ["#2468c9", 4.6]].forEach(function (f) { ctx.beginPath(); ctx.arc(p[i][0], p[i][1], f[1], 0, 7); ctx.fillStyle = f[0]; ctx.fill(); }); }
    var e = p[p.length - 1]; if (e && Math.hypot(e[0] - t.x, e[1] - t.y) > 84) [["#fff", 9], ["#2468c9", 4.5]].forEach(function (f) { ctx.beginPath(); ctx.arc(e[0], e[1], P.MASS.kugel.r - 2, 0, 7); ctx.lineWidth = f[1]; ctx.strokeStyle = f[0]; ctx.stroke(); });
    ctx.restore();
}
// Bogen am gewählten Pendel: Diesen Weg nimmt das Gewicht
function schwung(t) {
    var m = P.MASS.pendel, s = t.dreh < 0 ? 1 : -1, w = m.winkel * Math.PI / 180, um = Math.PI / 2, a = um + s * (w - 0.25), e = um - s * w * 0.8, x = Math.cos(e) * m.arm, y = Math.sin(e) * m.arm, r = e - s * um;
    ctx.save(); ctx.translate(t.x, t.y); ctx.lineCap = ctx.lineJoin = "round";
    [["#fff", 12], ["#2468c9", 6]].forEach(function (f) { ctx.strokeStyle = f[0]; ctx.lineWidth = f[1]; ctx.setLineDash([16, 14]); ctx.beginPath(); ctx.arc(0, 0, m.arm, a, e, s > 0); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x - 20 * Math.cos(r - 0.6), y - 20 * Math.sin(r - 0.6)); ctx.lineTo(x, y); ctx.lineTo(x - 20 * Math.cos(r + 0.6), y - 20 * Math.sin(r + 0.6)); ctx.stroke(); });
    ctx.restore();
}
function maleMission() {      // Beim Klingeln springt das Missionsbild groß aus der Glocke. Vorher bleibt das Feld frei
    if (L.frei || !lauf.sieg) return;
    var t = (performance.now() - lauf.sieg) / 1000, g = lauf.w.teile.filter(function (o) { return o.klang !== undefined; }).sort(function (a, b) { return b.klang - a.klang; })[0].teil;
    var u = ruhig.matches ? 1 : Math.min(1, Math.max(0, (t - 0.35) / 0.45)), e = 1 - Math.pow(1 - u, 3), y = g.y + 40; if (!u) return;
    ctx.fillStyle = "rgba(255,255,255," + 0.6 * e + ")"; ctx.fillRect(0, 0, P.B, P.H);
    Mission.fenster(ctx, g.x + (P.B / 2 - g.x) * e, y + (P.H / 2 - y) * e, 30 + 200 * e, L.mission.bild, ruhig.matches ? 1 : Math.max(0, (t - 0.9) / 0.9), t);
}
function rand(t, farbe, dick) { ctx.lineJoin = "round"; ctx.lineWidth = dick; ctx.strokeStyle = farbe; P.umriss(t).forEach(function (u) { ctx.beginPath(); u.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.stroke(); }); }
// Der Aufzug hängt hinten an der Wand, Kugeln fallen davor vorbei. Räder liegen dahinter, das Glasrohr liegt davor
function ebene(typ) { return { aufzug: -2, zahnrad: -1.5, muehlrad: -1, motor: -1.5, dynamo: -1.5, kabel: -1.8, lift: -1.3, rohr: 1, becken: 1, schlauch: -1.2, kanone: 1, laser: 1 }[typ] || 0; }
function hinten(liste) { return liste.slice().sort(function (a, b) { return ebene(a.typ) - ebene(b.typ); }); }
function maleLauf() {
    var w = lauf.w, M = P.M;
    w.teile.forEach(function (o) { if (o.typ === "ventilator") Bild.wind(ctx, o.teil, w.zeit); });
    w.teile.forEach(function (o) { Bild.halter(ctx, o.teil, true); });
    w.teile.forEach(function (o) { if (o.typ === "tank" && o.weg) { Bild.wasser(ctx, o.weg.punkte, o.front, w.zeit); } });
    w.leitung.kabel.forEach(function (k) { var o = w.teile.filter(function (o) { return o.teil === k[0]; })[0]; Bild.leitung(ctx, k[0], k[1], o.strom, w.zeit); });
    hinten(w.teile).forEach(function (o) {
        if (o.draussen) return;
        var p = o.koerper.getPosition(), fest = L.fest.indexOf(o.teil) >= 0;
        var b = { typ: o.typ, x: p.x * M, y: p.y * M, winkel: o.koerper.getAngle(), b: o.teil.b, h: o.teil.h, fest: fest };
        if (o.typ === "feder") b.hub = o.hub;
        if (o.typ === "wippe") b.kipp = o.brett.getAngle();
        if (o.gewicht) b.pendel = o.gewicht.getAngle();
        if (o.teil.geladen && !o.beweglich) return;      // steckt noch in der Kanone, die malt sie mit
        if (o.geplatzt !== undefined && o.typ === "ballon") { Bild.fetzen(ctx, w.zeit - o.geplatzt, b.x, b.y); return; }
        if (o.typ === "tank") { b.offen = o.los !== undefined; b.rest = o.rest; b.zeit = w.zeit; }
        if (o.typ === "becken") { b.pegel = o.pegel; b.zeit = w.zeit; }
        if (o.typ === "eimer") b.voll = o.voll;
        if (o.typ === "schlauch") { b.dreh = o.teil.dreh; b.nass = o.benutzt && w.fliesst; }
        if (o.typ === "laser") { b.dreh = o.teil.dreh; b.an = o.los !== undefined; }
        if (P.TYPEN[o.typ].strom) { b.strom = o.strom; b.dreh = o.teil.dreh; b.hell = o.hell !== undefined; b.hoehe = o.hoehe; }
        if (o.typ === "batterie") { b.an = o.los !== undefined; b.rest = b.an ? 1 - (w.zeit - o.los) / P.MASS.batterie.dauer : 1; }
        if (o.typ === "tuer" && o.auf !== undefined) b.auf = w.zeit - o.auf;
        if (o.typ === "schwebe" && o.geplatzt !== undefined) b.geplatzt = w.zeit - o.geplatzt;
        if (o.ladung) { b.dreh = o.teil.dreh; b.kraft = o.teil.kraft; if (o.los !== undefined) { b.knall = w.zeit - o.los; } }
        if (o.rad) b.rad = o.rad.getAngle();
        if (o.laeuft) { b.laeuft = o.laeuft; b.zeit = w.zeit; }
        if (o.schaleL) b.links = o.schaleL.getPosition().y * P.M - b.y;
        if (o.typ === "ventilator") b.phase = w.zeit * 22;
        if (o.typ === "glocke") { b.pendel = o.glocke.getAngle(); if (o.klang !== undefined && w.zeit - o.klang < 1) klang(ctx, b.x, b.y + 40, w.zeit - o.klang); }
        Bild.teil(ctx, b);
    });
    w.teile.forEach(function (o) { if (o.typ === "laser" && o.weg) Bild.strahl(ctx, o.weg.punkte, true); });
}
var vorher = 0, gemalt = 0;
function takt(jetzt) {
    requestAnimationFrame(takt);
    var dt = Math.min(0.1, (jetzt - vorher) / 1000); vorher = jetzt;
    if (!L) return;
    bewegeHand(jetzt);
    if (lauf) {
        var w = lauf.w; lauf.rest += dt * (w.rolltAus() ? 4 : stand.lupe ? LUPE : 1);
        while (lauf.rest >= P.DT && !w.fertig && !(lauf.gebucht && w.zeit - w.siegZeit > 2.4)) { lauf.rest -= P.DT; w.schritt(); }
        while (lauf.gehoert < w.ereignisse.length) { var e = w.ereignisse[lauf.gehoert++]; Ton.spiele(e.art, e.staerke); if (e.art === "glocke" && L.frei && !lauf.gefeiert) { lauf.gefeiert = true; sag("Klingeling! Die Glocke hat geläutet."); } }
        if (w.gewonnen && !lauf.sieg) { lauf.sieg = jetzt; if (!L.frei) { buche(); sichere(); } }
        if (L.frei && w.schritte - (lauf.geprueft || 0) > 60) { lauf.geprueft = w.schritte; pruefeAuftraege(w); }
        male(jetzt);
        if (w.gewonnen && !L.frei) { if (jetzt - lauf.sieg > 2700) { beende(); geschafft(w); } }
        else if (w.fertig) { lauf.aus = lauf.aus || jetzt; if (jetzt - lauf.aus > 500) { if (L.frei) pruefeAuftraege(w); var neuer = lauf.auftrag; beende(); if (L.frei) { zeigVorrat(); if (neuer) sag("Geschafft! " + L.aufgabe, true); else sag(w.gewonnen ? "Klingeling! Und was baust du jetzt?" : w.teile.some(function (o) { return o.drueck && o.los === undefined; }) ? nochAus(w.teile.filter(function (o) { return o.drueck && o.los === undefined; })[0]) : "Fertig gelaufen. Verändere etwas und probier es nochmal!"); } else fehlversuch(w); } }
    } else if (neuMalen || !L.frei && jetzt - gemalt > 250) { gemalt = jetzt; neuMalen = false; male(jetzt); }
}

/* ── Los geht's ──────────────────────────────────────────── */
["pointerdown", "keydown", "touchend"].forEach(function (n) { addEventListener(n, Ton.wecke, { capture: true, passive: true }); });
bild.addEventListener("contextmenu", function (e) { e.preventDefault(); });
lade(); Ton.schalte(stand.ton); setzeLupe(stand.lupe); Stimme.schalte(!!stand.lesen); zeigLesen();
window.tueftelTest = {
    labor: function () { return Labor.zustand(); },
    zustand: function () { return { level: L && L.id, teile: teile, laeuft: !!lauf, mass: mass, wahl: wahl, verlauf: verlauf.length, sterne: stand.sterne, reihe: stand.reihe, eigene: stand.eigene, ton: Ton.zustand(), gespielt: Ton.zaehler, lupe: stand.lupe, tipp: tipp, lesen: stand.lesen, hilfe: stand.hilfe, fehl: fehl }; },
    lauf: function () { return lauf && lauf.w; }
};
fetch("data/tueftel-level.json" + FASSUNG).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    level = d.level; Mission.fips(Bild.leinwand($("fips"), 46, 46), 23, 26, 0.42, 1, 0);
    var wo = location.hash.slice(1), hier = wo === "frei" ? FREI : level.filter(function (l, i) { return l.id === wo && offen(i); })[0];
    karte(); if (hier) oeffne(hier); else if (wo === "album") album(); else if (/^labor/.test(wo) && Labor.ALLE.some(Labor.auf)) Labor.beiHash(wo);
    requestAnimationFrame(takt); document.body.dataset.bereit = "1";
}).catch(function () { $("felder").appendChild(el("p", "", "Die Aufgaben konnten nicht geladen werden. Bitte lade die Seite neu.")); });

/* ── Offline und neue Fassungen (gleicher Weg wie js/app.js, aber
      ohne automatisches Neuladen: das würde mitten im Spiel stören) ── */
if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").then(function (reg) {
        var gewollt = false;
        function melde(nw) {
            $("neu").hidden = false;
            $("neuLaden").onclick = function () { gewollt = true; nw.postMessage({ type: "SKIP_WAITING" }); };
        }
        $("neuZu").onclick = function () { $("neu").hidden = true; };
        if (reg.waiting && navigator.serviceWorker.controller) melde(reg.waiting);
        reg.addEventListener("updatefound", function () {
            var nw = reg.installing; if (!nw) return;
            nw.addEventListener("statechange", function () { if (nw.state === "installed" && navigator.serviceWorker.controller) melde(nw); });
        });
        addEventListener("focus", function () { reg.update().catch(function () {}); });
        navigator.serviceWorker.addEventListener("controllerchange", function () { if (gewollt) location.reload(); });
    }).catch(function () {});
}
})();
