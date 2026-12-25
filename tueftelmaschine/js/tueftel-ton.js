/* ============================================================
   tueftel-ton.js — Töne der Tüftelmaschine (Web Audio, ohne Dateien)
   Der Ton wird erst bei der ersten Berührung eingeschaltet.
   ============================================================ */
(function (root) {
"use strict";
var ctx = null, aus = null, an = true, zuletzt = {}, rausch = null;

function wecke() {
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
        try { ctx = new AC(); } catch (e) { return; }
        aus = ctx.createGain(); aus.gain.value = 0.5;
        var k = ctx.createDynamicsCompressor(); aus.connect(k); k.connect(ctx.destination);
        rausch = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        var d = rausch.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== "running") ctx.resume().catch(function () {});
}
function huelle(t, laut, dauer, an0) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + (an0 || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    g.connect(aus); return g;
}
function piep(f0, f1, laut, dauer, form, wann, an0) {
    var t = ctx.currentTime + (wann || 0), o = ctx.createOscillator();
    o.type = form || "sine"; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dauer);
    o.connect(huelle(t, laut, dauer, an0)); o.start(t); o.stop(t + dauer + 0.05);
}
function hauch(freq, laut, dauer, an0) {
    var t = ctx.currentTime, q = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    q.buffer = rausch; q.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8;
    q.connect(f); f.connect(huelle(t, laut, dauer, an0)); q.start(t); q.stop(t + dauer + 0.05);
}
var TOENE = {
    klick: function () { piep(520, 700, 0.12, 0.07, "triangle"); },
    setzen: function () { piep(240, 150, 0.35, 0.1, "triangle"); hauch(1400, 0.12, 0.04); },
    weg: function () { piep(420, 190, 0.18, 0.16, "triangle"); },
    dreh: function () { piep(640, 640, 0.1, 0.04, "square"); },
    nein: function () { piep(210, 170, 0.25, 0.16, "triangle"); piep(180, 140, 0.25, 0.2, "triangle", 0.15); },
    start: function () { piep(330, 330, 0.18, 0.1, "triangle"); piep(495, 495, 0.18, 0.16, "triangle", 0.1); },
    stoss: function (v) { var l = Math.min(0.45, 0.05 + v * 0.07); piep(300, 170, l, 0.07, "triangle"); hauch(1900, l * 0.5, 0.035); },
    feder: function () { piep(150, 520, 0.3, 0.32, "sine"); piep(153, 540, 0.12, 0.3, "sawtooth"); },
    hahn: function () { piep(420, 260, 0.25, 0.12, "triangle"); hauch(900, 0.22, 3.2, 0.25); },
    platsch: function () { hauch(1300, 0.3, 0.3); piep(500, 180, 0.2, 0.18, "sine"); },
    laser: function () { piep(1500, 700, 0.12, 0.28, "sawtooth"); piep(700, 900, 0.1, 0.4, "sine", 0.1); },
    strom: function () { piep(120, 120, 0.12, 0.35, "sawtooth"); [660, 880, 1175].forEach(function (f, i) { piep(f, f, 0.12, 0.1, "triangle", i * 0.06); }); },
    lift: function () { piep(200, 420, 0.16, 1.2, "triangle"); },
    platz: function () { hauch(2200, 0.6, 0.09); piep(300, 90, 0.4, 0.08, "square"); },
    tuer: function () { [523, 784].forEach(function (f, i) { piep(f, f, 0.16, 0.14, "triangle", i * 0.1); }); hauch(500, 0.15, 0.35); },
    kanone: function () { piep(180, 760, 0.42, 0.13, "sine"); hauch(1500, 0.3, 0.16); [988, 1319, 1568].forEach(function (f, i) { piep(f, f, 0.1, 0.14, "triangle", 0.12 + i * 0.07); }); },
    wippe: function () { piep(260, 420, 0.22, 0.18, "triangle"); },
    wind: function () { hauch(480, 0.3, 1.5, 0.3); },
    glocke: function (v) {
        var l = Math.min(0.5, 0.25 + (v || 1) * 0.06);
        [[1, 1], [2.01, 0.55], [2.98, 0.35], [4.2, 0.2], [5.4, 0.12]].forEach(function (p) { piep(784 * p[0], 784 * p[0], l * p[1], 2.2 / Math.sqrt(p[0]), "sine"); });
    },
    sieg: function () { [523, 659, 784, 1047].forEach(function (f, i) { piep(f, f, 0.22, 0.28, "triangle", i * 0.11); }); },
    schade: function () { piep(392, 392, 0.18, 0.16, "triangle"); piep(330, 330, 0.18, 0.24, "triangle", 0.15); }
};
root.TueftelTon = {
    wecke: wecke,
    schalte: function (ein) { an = ein; if (aus) aus.gain.value = ein ? 0.5 : 0; },
    spiele: function (name, v) {
        if (!an || !ctx || ctx.state !== "running") return;
        var t = ctx.currentTime;
        if (zuletzt[name] !== undefined && t - zuletzt[name] < (name === "stoss" ? 0.045 : 0.03)) return;
        zuletzt[name] = t;
        this.zaehler[name] = (this.zaehler[name] || 0) + 1;
        TOENE[name](v);
    },
    zaehler: {},
    zustand: function () { return ctx ? ctx.state : "aus"; }
};
})(self);
