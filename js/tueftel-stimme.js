/* ============================================================
   tueftel-stimme.js — Vorlesen mit der Stimme des Geräts (Web Speech API)
   Nichts wird aufgenommen. Stimmen, die auf dem Gerät liegen, haben Vorrang.
   ============================================================ */
(function (root) {
"use strict";
var synth = root.speechSynthesis, an = false, nr = 0, halte = [], wechsel = function () {}, fehler = function () {}, zeit = 0, spricht = false, beruehrt = false, stumm = 0;
function deutsche() { return synth ? synth.getVoices().filter(function (v) { return /^de/i.test(v.lang); }) : []; }
function wahl() {
    var d = deutsche(), lokal = d.filter(function (v) { return v.localService; });
    return (lokal.length ? lokal : d).sort(function (a, b) { return (/de.de/i.test(b.lang) ? 1 : 0) - (/de.de/i.test(a.lang) ? 1 : 0); })[0] || null;
}
function melde(ja) { if (spricht !== ja) { spricht = ja; wechsel(ja); } }
function stopp() { nr++; clearTimeout(zeit); halte = []; if (synth) synth.cancel(); melde(false); }
// texte: Satz oder Liste; beiTeil(i) meldet, welcher Eintrag gerade dran ist, zuletzt −1
function sprich(texte, warte, beiTeil) {
    if (!beruehrt) return;                           // Browser erlauben Sprache erst nach der ersten Berührung
    if (!synth) { fehler(); return; }
    var lief = synth.speaking || synth.pending; stopp();
    var ich = nr, saetze = [], los = false;
    [].concat(texte).forEach(function (t, i) {      // kurze Stücke: manche Browser brechen lange Texte ab
        (String(t).replace(/[„“”"]/g, "").match(/[^.!?]+[.!?]*/g) || []).forEach(function (s) { if (/[a-zäöüß0-9]/i.test(s)) saetze.push([s.trim(), i]); });
    });
    if (!saetze.length) return;
    function rede() {
        if (ich !== nr) return;
        if (synth.paused) synth.resume();
        saetze.forEach(function (s, k) {
            var u = new root.SpeechSynthesisUtterance(s[0]), v = wahl();
            if (v) u.voice = v; u.lang = "de-DE"; u.rate = 0.9; u.pitch = 1.08;
            u.onstart = function () { if (ich !== nr) return; los = true; stumm = 0; clearTimeout(zeit); melde(true); if (beiTeil) beiTeil(s[1]); };
            u.onend = function () { if (ich === nr && k === saetze.length - 1) { halte = []; melde(false); if (beiTeil) beiTeil(-1); } };
            u.onerror = function (e) { if (ich !== nr || /interrupted|canceled/.test(e.error)) return; stopp(); if (beiTeil) beiTeil(-1); if (e.error !== "not-allowed") fehler(); };
            halte.push(u);                           // sonst räumt der Browser sie mitten im Satz weg
            synth.speak(u);
        });
        // Kommt nichts: einmal kann das Gerät nur langsam sein, beim zweiten Mal fehlt die Stimme wirklich
        zeit = setTimeout(function () { if (ich === nr && !los) { stopp(); if (beiTeil) beiTeil(-1); if (++stumm > 1 || !deutsche().length) fehler(); } }, 6000);
    }
    // Direkt aus dem Tippen heraus sprechen (iPad verlangt das beim ersten Mal), nach einem Abbruch kurz warten
    if (warte || lief) zeit = setTimeout(rede, warte || 80); else rede();
}
if (synth) synth.getVoices();                        // stößt in Chrome das Laden an
document.addEventListener("visibilitychange", function () { if (document.hidden) stopp(); });
addEventListener("pagehide", stopp);
["pointerdown", "click", "keydown"].forEach(function (n) { addEventListener(n, function () { beruehrt = true; }, { capture: true, once: true }); });
root.TueftelStimme = {
    da: function () { return deutsche().length > 0; },
    geht: function () { return !!synth && (deutsche().length > 0 || !synth.getVoices().length); },   // leere Liste: erst der Versuch zeigt es
    schalte: function (ja) { an = ja; if (!ja) stopp(); },
    an: function () { return an; },
    spricht: function () { return spricht; },
    sprich: sprich, stopp: stopp,
    beiStimmen: function (f) { if (synth && synth.addEventListener) synth.addEventListener("voiceschanged", f); },
    beiWechsel: function (f) { wechsel = f; }, beiFehler: function (f) { fehler = f; }
};
})(self);
