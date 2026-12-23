// Darf das falsche Teil gewinnen?  node tests/falsch.js level-id
// Tauscht in der Lösung Teile, die im Vorrat einen Hinweis „nein“ tragen, gegen die richtigen und sucht auf einem Raster.
const P = require("../js/tueftel-physik.js"), LEVEL = require("../data/tueftel-level.json").level;
const l = LEVEL.find((x) => x.id === process.argv[2]), falsch = l.vorrat.filter((v) => v.nein).map((v) => v.typ), kugel = (t) => t === "kugel" || t === "eisen";
const i = l.loesung.findIndex((s) => falsch.some((f) => kugel(f) === kugel(s.typ) && (kugel(f) || s.typ === "eis"))), typ = falsch[0], rest = l.loesung.filter((_, k) => k !== i);
const gewinnt = (t) => t.every((a) => !P.pruefe(a, t)) && P.rechne(t, true).gewonnen, dreh = P.TYPEN[typ].dreh ? Array.from({ length: 12 }, (_, k) => k * 15 - 90) : [0], treffer = [];
const egal = require("./unberuehrt.js")(l.fest.concat(rest));
const weite = kugel(typ) ? 15 : 35;
for (const d of dreh) for (let x = 20; x < 990; x += weite) for (let y = 20; y < 510; y += weite) { const t = { typ, x, y, dreh: d }; if (!egal(t) && gewinnt(l.fest.concat(rest, t))) treffer.push(t); }
console.log(l.id, "Treffer:", treffer.length, treffer.slice(0, 8).map((t) => `${t.typ} ${t.x},${t.y} ${t.dreh}°`).join(" | "));
