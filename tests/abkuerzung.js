// Sucht Lösungen mit weniger Teilen als vorgesehen:  node tests/abkuerzung.js [level-id] [raster] [paare] [teil/von]
// Einzelteile auf einem Raster in allen Drehungen, größere Gruppen als feste Zufallsstichprobe.
const P = require("../js/tueftel-physik.js"), LEVEL = require("../data/tueftel-level.json").level;
const unberuehrt = require("./unberuehrt.js");
function suche(l, raster, paare, teil0, von) {
    let nr = 0; const treffer = [], T = P.TYPEN, drehungen = (typ) => T[typ].grenze ? Array.from({ length: T[typ].grenze / 7.5 + 1 }, (_, i) => i * 15 - T[typ].grenze) : T[typ].dreh === "frei" ? Array.from({ length: T[typ].spiegel ? 12 : 24 }, (_, i) => i * 15 - 165) : T[typ].dreh === "seite" ? [15, -15] : [0];
    const teil = (typ, x, y, dreh, andere, kraft) => { const t = P.stelleAb({ typ, x, y, dreh, kraft }, andere); return P.pruefe(t, andere.concat(t)) ? null : t; };
    const egal = unberuehrt(l.fest), gewinnt = (t) => P.rechne(l.fest.concat(t), true).gewonnen;
    if (l.par > 1) for (const v of l.vorrat) for (const dreh of drehungen(v.typ)) for (const kraft of T[v.typ].stufen ? [1, 2, 3] : [undefined]) for (let x = 20, fein = v.typ === "ventilator" ? raster / 3 : raster; x < 990; x += T[v.typ].steht ? 5 : fein) {
        const schon = new Set();
        for (let y = 20; y < 510; y += v.typ === "ventilator" ? raster / 3 : raster) { const t = teil(v.typ, x, y, dreh, l.fest, kraft); if (!t || schon.has(t.y)) continue; schon.add(t.y); if (nr++ % von !== teil0) continue; if (!egal(t) && gewinnt([t])) treffer.push([t]); }
    }
    let saat = 7; const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
    if (l.par > 2) for (let i = 0; i < paare; i++) {
        const dran = i % von === teil0;
        // Zufällige Auswahl aus dem Vorrat, höchstens ein Teil weniger als vorgesehen
        const vorrat = l.vorrat.flatMap((v) => Array(v.anzahl).fill(v.typ)), n = 2 + Math.floor(zufall() * (l.par - 2)), wahl = [];
        for (let k = 0; k < n && vorrat.length; k++) { const typ = vorrat.splice(Math.floor(zufall() * vorrat.length), 1)[0], d = drehungen(typ), t = teil(typ, Math.round(zufall() * 196 + 2) * 5, Math.round(zufall() * 100 + 2) * 5, d[Math.floor(zufall() * d.length)], l.fest.concat(wahl)); if (t) wahl.push(t); }
        if (dran && wahl.length > 1 && gewinnt(wahl)) treffer.push(wahl);
    }
    return treffer;
}
module.exports = suche;
if (require.main === module) for (const l of LEVEL.filter((x) => !process.argv[2] || x.id === process.argv[2])) { const [a, von] = (process.argv[5] || "0/1").split("/"), t = suche(l, +process.argv[3] || 30, +process.argv[4] || 3000, +a, +von); console.log(l.id, "Abkürzungen:", t.length); t.slice(0, 12).forEach((x) => console.log("  ", x.map((o) => `${o.typ} ${o.x},${o.y} ${o.dreh}°`).join(" + "))); }
