// Spart Rechenzeit bei der Abkürzungssuche: Ein starres Teil, an dem nichts vorbeikommt, ändert den Ablauf nicht.
// unberuehrt(grund)(teil) → true, wenn der Ablauf ohne das Teil schon das Ergebnis zeigt. Mit 60 px Sicherheitsabstand.
const P = require("../js/tueftel-physik.js");
module.exports = function (grund) {
    const w = P.starte(grund), orte = new Map();
    const merke = (p) => { const x = Math.round(p.x * 5), y = Math.round(p.y * 5); orte.set(x * 1000 + y, [x * 20, y * 20]); };      // auf 20 px gerundet
    while (!w.fertig) {
        if (w.schritte % 6 === 0) w.teile.forEach((o) => {
            if (o.beweglich) merke(o.koerper.getPosition());
            if (o.gewicht) [0.3, 0.8, 1.5].forEach((r) => merke(o.gewicht.getWorldPoint({ x: 0, y: r })));
            if (o.brett) [-1.1, -0.55, 0, 0.55, 1.1].forEach((r) => merke(o.brett.getWorldPoint({ x: r, y: 0 })));
            if (o.platte) merke(o.platte.getPosition());
            const q = o.weg && o.weg.punkte;      // Wasser und Laserstrahl wirken auch dort, wo keine Kugel hinkommt
            if (q) for (let i = 1; i < q.length; i++) for (let l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]), s = 0; s <= l; s += 20) merke({ x: (q[i - 1][0] + (q[i][0] - q[i - 1][0]) * s / (l || 1)) / 100, y: (q[i - 1][1] + (q[i][1] - q[i - 1][1]) * s / (l || 1)) / 100 });
            if (o.glocke) merke(o.glocke.getWorldPoint({ x: 0, y: 0.4 }));
        });
        w.schritt();
    }
    const alle = [...orte.values()];
    return (t) => {
        if (P.TYPEN[t.typ].strom || /^(kanone|tank|laser)$/.test(t.typ) && grund.some((o) => P.TYPEN[o.typ].strom)) return false;      // Strom wirkt über Kabel
        if (!P.TYPEN[t.typ].fest || t.typ === "feder" || P.TYPEN[t.typ].zahn && grund.some((o) => P.TYPEN[o.typ].zahn)) return false;      // Zahnräder wirken auch ohne Kugel
        const w = t.typ === "kanone" || t.typ === "laser" ? 0 : (t.dreh || 0) * Math.PI / 180, c = Math.cos(w), s = Math.sin(w),      // der Sockel von Kanone und Laser dreht sich nicht mit
             luft = t.typ === "ventilator", b = (luft ? 30 : 95) + 60, h = ({ ventilator: 46, rohr: 60, zahnrad: 52, muehlrad: 82, band: 14, kanone: 62, laser: 62 }[t.typ] || 7) + 60;
        return !alle.some(([x, y]) => { const dx = x - t.x, dy = y - t.y, l = dx * c + dy * s, q = Math.abs(dy * c - dx * s); return l > -b && l < b + (luft ? 330 : 0) && q < h + (luft ? 30 : 0); });
    };
};
