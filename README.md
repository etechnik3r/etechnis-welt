# etechnis-welt

Persönliche Themenwelt von **Bastian** – Erfinder, Bastler, Ingenieur.
Eine schlanke, statische Webseite (reines HTML/CSS/JS, ohne Build-Schritt),
die als Sandbox dient und Schritt für Schritt um neue Themen und Rechner
erweitert wird. Als **Progressive Web App** installierbar.

## Struktur

```
/
├── index.html                         Startseite mit Navigation und allen Themen
├── elektroauto-kostenvergleich.html   Rechner: Kostenvergleich Verbrenner vs. Elektroauto
├── elektroauto-nachtfahrt.html        Ratgeber: Langstrecke – Tipps für Nachtfahrten
├── zendure-simulation.html            Simulation: Zendure-Speicher im Verbund
├── waermepumpe-heizkurve.html         Rechner: Heizkurve Wolf (BM-2), Wirkung der Temperaturanpassung
├── dienstplaner.html                  Vorschaltseite zum Dienstplaner (eigenständig gestaltet, ohne Navigation)
├── dienstplan-apotheke.html           Dashboard: Wochenstunden der Apotheker auf die Öffnungszeiten verteilen
├── programmieren-lernen.html          Lernspiel: Programmieren mit Funki für Kinder ab der 3. Klasse (eigenständig, hell)
├── tueftelmaschine.html              Physik-Tüftelspiel: Kettenreaktionen für Kinder von 6 bis 10 (eigenständig, hell)
├── weihnachtsquiz.html                Konzept: Quiz-Abend in 4 Runden, Papier/Handy umschaltbar (eigenständig, nicht in der Navigation)
├── css/
│   ├── site.css                       Design-System (Tokens) + Basis + Navigation
│   └── tools.css                      Wiederverwendbare Bausteine für Rechner/Tools
├── js/
│   ├── app.js                         Gemeinsame Logik (Nav, Update-Banner, PWA)
│   └── zendure-sim.js                 Regel-Engine (Port Zendure-HA) + Ersatzmodell
├── sw.js                              Service Worker (Offline + Update-Erkennung)
├── manifest.webmanifest               PWA-Manifest
├── icons/                             App-Icons (SVG + PNG, inkl. maskable)
└── img/                               Bilder zu den Themen
```

## Design-System (wichtig für neue Rechner)

Damit alle Seiten – besonders künftige Rechner/Tools – **automatisch gleich
aussehen**, ist das Design zentral abgelegt:

- **`css/site.css`** definiert alle **Design-Tokens** als CSS-Variablen
  (`:root`): Farben (Markenfarbe Blau `--accent`, Flächen, Datenreihen
  `--series-a`/`--series-b`), Typo-Skala (`--fs-*`), Radien. Farben und
  Größen nur hier ändern – sie wirken überall.
- **`css/tools.css`** enthält fertige Bausteine (`.tool`, `.panel`,
  `.readout`, `.tabs`/`.tab`, `.controls`/`.slider`, `table.data`,
  Tooltip …), die ausschließlich auf diesen Tokens aufbauen.

**Neuen Rechner anlegen:** eine HTML-Seite erstellen, `site.css` **und**
`tools.css` einbinden, die vorhandenen Klassen verwenden – fertig, das
Look & Feel passt ohne zusätzliches Styling.

## Navigation & Themen

Links liegt eine feste Navigationsleiste (mobil als ausklappbares Menü),
die die Themen gruppiert: **Elektromobilität** (inkl. Nachtfahrt-Ratgeber und Kostenvergleich Elektroauto),
**Energie & Wärme** (inkl. Heizkurven-Rechner Wolf und Speicher-Simulation Zendure), **Planung** (Dienstplaner, Programmieren für Kinder), **Weitere Themen**. Ganz unten ein Zahnrad-Menü mit
„App installieren" und „Nach Updates suchen".

## PWA & Update-Erkennung

- `manifest.webmanifest` + `sw.js` machen die Seite installierbar und offline
  nutzbar. Installation über das Zahnrad-Menü unten in der Navigation.
- **Seiten (HTML) kommen network-first:** online immer der aktuelle Stand,
  offline der zuletzt geladene. Neue oder geänderte Seiten sind damit sofort
  sichtbar, ohne Update-Banner. CSS/JS/Bilder bleiben cache-first.
- Der Service Worker erkennt neue Versionen. **Beim Deploy die `CACHE`-Version
  in `sw.js` erhöhen** – Besucher sehen dann automatisch das Banner
  „Neue Version verfügbar – Neu laden".

## Rechner: Kostenvergleich Verbrenner vs. Elektroauto

Interaktiv, dependency-frei (Diagramme als Inline-SVG). Vergleicht reale
Super-E10-Monatspreise (Sep 2022 – Aug 2026) mit den einstellbaren Ladekosten
eines Elektroautos (Mix aus Photovoltaik, Netz und unterwegs). Über einen
einstellbaren **Betrachtungszeitraum** (von Monat/Jahr bis Monat/Jahr) lässt
sich die Rechnung auf einen beliebigen Ausschnitt der Preisreihe einschränken;
die Gesamtfahrleistung wird dabei gleichmäßig auf die Monate des Zeitraums
verteilt. Reglerwerte und Zeitraum werden lokal gespeichert (localStorage) und
bleiben beim nächsten Besuch erhalten; neue Felder nach einem Update fallen
sauber auf ihre Standardwerte zurück.

Die Monatspreise sind bewusst **fest hinterlegt** (historische
Durchschnittswerte, rekonstruiert aus ADAC-/Statista-/en2x-Daten) und werden
nicht live geladen: Die Seite ist statisch/offlinefähig (PWA), historische
Monatsmittel ändern sich rückwirkend nicht, und es gibt keine frei nutzbare
API dafür. Neue Monate werden beim Deploy einfach am Ende der `PRICES`-Liste
ergänzt – der Rechner bleibt dadurch dauerhaft korrekt und funktioniert auch
in Zukunft ohne externe Abhängigkeit.

## Rechner: Heizkurve der Wolf-Wärmepumpe

`waermepumpe-heizkurve.html` (seit 05.12.2026, Cache `ew-cache-v29`) zeigt, was die
Temperaturanpassung −4 … +4 am Bedienmodul BM-2 mit der Heizkurve macht. Formel
wörtlich aus der Wolf-Betriebsanleitung für die Fachkraft BM-2 (3063305, 10/2019,
Kap. 31.2): Korrektur = (Vorlauf bei Normaußentemperatur − Sockel) / 10 × Anpassung,
also eine Parallelverschiebung. Zwei Einstellsätze A/B, Diagramm (Maus, Tippen,
Pfeiltasten), Tabelle, Umrechnung „gleiche Kurve mit Anpassung 0“. Werte bleiben
lokal gespeichert (`ew-heizkurve-v1`). Annahmen stehen auf der Seite selbst
(Kurvenform als Gerade, Sockel als Untergrenze, Sparfaktor mit gleicher Formel).
Beispielwerte A = Smartset-Stand meiner Anlage vom 15.11.2026.

## Dashboard: Dienstplaner

`dienstplan-apotheke.html` (seit 21.12.2026, Fassung 3 seit Cache `ew-cache-v32`) verteilt die
Wochenstunden eines Teams als verschiebbare Blöcke auf die Öffnungszeiten. Beispiel: Apotheke mit
drei Personen (15, 15, 30 h), Mo–Fr 08:00–13:30 und 14:30–18:00, Sa 09:00–13:00 (49 h).
Möglich sind 10 Personen, Mo–So, 3 Pläne (z. B. Normal, Urlaub); keine Schichten über Mitternacht.

- **Vorschaltseite:** `dienstplaner.html` erklärt das Tool; Startseite → Vorschaltseite → Planer.
- **Bedienung:** Block ziehen (Zeit/Tag), an der Kante Länge ändern, freie Fläche oder „+ Einsatz“
  legt an. Touch: erst antippen, dann ziehen (sonst scrollt die Seite). Tastatur: Enter öffnet die
  Leiste, Pfeile verschieben, Umschalt + Pfeil ändert das Ende, Entf löscht.
- **Handy (bis 700 px):** ein Tag groß, Tage als Reiter („!“ = Lücke), „Woche“ als Übersicht.
- **Zeitfelder:** Getipptes gilt erst bei Enter oder Verlassen (`zeitfeld()`), sonst würde schon die
  erste Ziffer übernommen.
- **Besetzung:** allgemeine Mindestbesetzung, je Tag vormittags/nachmittags abweichend. Sind Personen als
  „verantwortlich“ markiert, muss in der Öffnungszeit immer eine davon da sein. „Abwesend“ zählt die
  Einsätze einer Person nicht mit, löscht sie aber nicht.
- **Rechnung:** Stunden = Blocklänge minus Mittagspause, wenn der Block davor beginnt und danach endet
  (abschaltbar). Zeit vor und nach der Öffnung zählt als Arbeitszeit.
- **Hinweise (ArbZG §§ 3–5):** über 6 h ohne Pause, 30/45 min Gesamtpause ab mehr als 6/9 h, über 10 h am
  Tag, unter 11 h Ruhe, über 48 h pro Woche. Keine Tarifregeln, kein Jugendarbeitsschutz.
- **„Lücken füllen“:** höchstens 6 h am Stück, keine neuen Verstöße, keine Einsätze unter 2 h; dann bleibt
  lieber eine Lücke.
- **Speicher:** `ew-dienstplan-v3` (alter Schlüssel `ew-dienstplan-v1` wird übernommen und bleibt liegen),
  „Rückgängig“ in `sessionStorage`. Gespeichert wird nur bei Änderungen, offene Fenster gleichen sich ab.
- **Sichern und laden (Zahnrad):** Code `DP2…` (Bits gepackt, CRC-16, Base32) oder Textdatei. `DP1` bleibt
  lesbar. Die Textdatei ist von Hand änderbar; fehlende Abschnitte werden gemeldet. Ändert sich das
  Datenmodell, braucht der Code eine neue Kennung (`DP3`).
- **Druck:** Aushang als Tabelle Person × Tag (`druck()`), nicht das Raster.
- **Farben:** nur diese Seite ist hell mit Apothekenrot; sie überschreibt die Tokens aus `site.css` im
  eigenen `<style>`. Lücken sind bernsteinfarben. Das Apotheken-A ist eine geschützte Marke, deshalb
  nur ein neutrales Kreuz.
- Die Seite ist öffentlich: im Code keine echten Namen von Betrieben oder Personen hinterlegen.

## Lernspiel: Programmieren mit Funki

`programmieren-lernen.html` (seit 22.12.2026, Cache `ew-cache-v33`) bringt Kindern ab der 3. Klasse
Programmieren mit Bausteinen bei, ähnlich wie Scratch, aber einfacher. Hell, ohne Abhängigkeiten, alles in einer Datei.

- **Aufbau:** 14 Aufgaben (Befehle → Reihenfolge → Fehlersuche → Schleifen → Bedingungen), danach „Deine eigene Welt“.
  Zurück / Weiter und die Punktreihe oben zeigen, wo man steht. Bei neuen Bausteinen führt ein pinker Schritt-Hinweis.
- **Bedienung:** Anklicken reicht immer; der Baustein landet an der gestrichelten Stelle. Ziehen mit der Maus geht zusätzlich
  (ab 12 px, damit wackelige Klicks Klicks bleiben). Gemacht für PC/Laptop ab etwa 1280 × 620.
- **Neue Aufgabe:** Eintrag in `LEVELS` (Karte als Text, Bausteine `pal`, Musterlösung `sol`, Tipps, Lernsatz).
  Die Musterlösung wird nach den Tipps auf Wunsch vorgeführt und dient bei Aufgaben mit `steps` dazu, falsch gesetzte
  Bausteine zu erkennen (weitere richtige Reihenfolge in `alt`).
- **Ablauf:** `simulate()` rechnet das Programm komplett durch und erkennt Endlosschleifen, erst danach wird es abgespielt.
- Fortschritt bleibt im Browser (`ew-funki-v1`). „Vorlesen“ erscheint nur, wenn der Rechner eine deutsche Stimme hat.

## Lernspiel: Tüftelmaschine

`tueftelmaschine.html` (seit 23.12.2026, Cache `ew-cache-v34`) ist ein Physik-Spiel für Kinder von 6 bis 10:
Teile platzieren, Start drücken, die Kettenreaktion soll die Glocke auslösen. 86 Missionen und freies Bauen.
Jede geschaffte Mission klebt als bewegtes Bild im Album (`#album`), eine Seite je Kapitel.
Die Konfetti-Kanone (Typ `kanone`) hat als einziges Teil das Feld `kraft` (1 bis 3).
Das Forscherlabor (`#labor`) hat drei freiwillige Versuche: `js/tueftel-versuche.js` (Physik, auch in Node), `js/tueftel-labor.js` (Oberfläche).

Strom-Teile verbinden sich von selbst, wenn ihre Mitten höchstens 240 px auseinander liegen (`netz` in der Physik).
Was in welcher Fassung dazukam, steht in `TUEFTEL-CHANGELOG.md`.

- **Level:** `data/tueftel-level.json`, getrennt vom Code. Jede Musterlösung wird per Test geprüft.
- **Code:** `js/tueftel-physik.js` (läuft auch in Node), `-bild.js`, `-mission.js`, `-ton.js`, `-spiel.js`; Physik-Bibliothek lokal in `js/planck.min.js` (MIT).
- **Vorlesen und Hinweise:** in den Einstellungen; Vorlesen nutzt die deutsche Stimme des Geräts (`js/tueftel-stimme.js`).
- **Tests:** `node --test tests/tueftel-physik.test.js`, ebenso `-abkuerzung`, `-loesen`, `-tipps`, `-folgsam` und `-browser` (die letzten vier brauchen Playwright).
- **Spielstand:** nur im Browser (`ew-tueftel-v1`), kein Konto, kein Tracking.
- **Neue Fassung:** `?v=` in HTML und `sw.js` erhöhen, dazu `CACHE`. Hintergründe und Entscheidungen: `TUEFTEL-LOG.md`.

## Ratgeber: Langstrecke – Nachtfahrt mit dem Elektroauto

`elektroauto-nachtfahrt.html` – „Ladepause als Kraftpause“: Kaffee-Nap im
Ladestopp, Sitzposition, Schlafumgebung, Aufwachen, Fahrstrategie für die
Nacht, Essen & Trinken und Packliste. Reine Textseite; die Artikel-Bausteine
(`.guide`, `.guide-lead`, `.warn`, `.packlist`) liegen in `css/tools.css`
und sind für weitere Ratgeber-Seiten wiederverwendbar.

**Quellenangaben wie in einer wissenschaftlichen Arbeit:** Jede Zahl und jede
Aussage aus der Literatur trägt eine hochgestellte Fußnote (`<sup class="fn">`),
die auf das nummerierte Quellenverzeichnis am Seitenende (`#quelle-n`) springt;
von dort führt ↩ zurück zur ersten Textstelle (`#ref-n`). Nummeriert wird in
der Reihenfolge des ersten Auftretens, Fachartikel werden mit DOI zitiert.
Eine Druckansicht (`@media print` in `tools.css`) blendet Navigation und
Hintergrund aus und druckt hell, die URLs stehen ausgeschrieben im Verzeichnis.

## Simulation: Zendure-Speicher im Verbund

`zendure-simulation.html` + `js/zendure-sim.js` – Live-Simulation von einem
oder mehreren Zendure SolarFlow-Speichern (bis 8 Geräte – die Integration
selbst hat keine Obergrenze). PV-Leistung,
Hauslast, Wallbox, Messrauschen, Wolkenzug und Lastspitzen sind einstellbar,
der Zeitraffer stufenlos von 1× bis 1000× (logarithmischer Regler).
Gerätekarten, Verlaufsdiagramm (Leistung / Ladestand), Auswertung und ein
Regelprotokoll zeigen, was die Regelung tut. Ein Energiefluss-Diagramm
(nach dem Vorbild des Home-Assistant-Energie-Dashboards) zeigt live, wohin
die Energie fließt – PV, Netz, Haus, Wallbox und jeder Speicher einzeln.

- **Regelung = portierter Original-Code** der Home-Assistant-Integration
  [Zendure-HA](https://github.com/Zendure/Zendure-HA) (`manager.py`,
  `fusegroup.py`, `device.py`, `const.py`), Stand main @ `8d59bac`
  (11.10.2026) – die Regelung ist identisch mit Release 1.4.4. Kommentare im
  JS verweisen auf die Originalzeilen. Wird die Integration aktualisiert:
  Diff der vier Dateien seit diesem Commit nachziehen und `SOURCE` in
  `js/zendure-sim.js` anpassen.
- **Entlade-/Ladelimit je Gerät** als Schieberegler (Standard je 2400 W),
  wirken sofort in der laufenden Simulation. Mit „Integration kennt die
  Limits“ (Gerät meldet `inverseMaxPower`/`chargeMaxLimit`) rechnet die
  Regelung mit denselben Werten; ohne Haken mit ihren Code-Werten
  (`setLimits`, 2400 AC+: 2400/3200 W), während das Gerät nur die
  eingestellten Limits umsetzt – die Seite zeigt dann die Folgen.
- **Ersatzmodell** (Gerät folgt dem Sollwert mit Totzeit + PT1, Wirkungsgrade,
  Zählertakt) ist bewusst getrennt (`DevicePlant`, `Simulator`); die
  Parameter sind Annahmen und auf der Seite einstellbar. Wirkungsgrad als
  Round-Trip (Standard 85 %, real gemessener Wert), je Richtung √RT. Der Zähler löst wie
  Home Assistant nur bei geändertem Wert ein Ereignis aus.
- **Schaltvorgänge** werden gezählt wie in der Integration (`packState` → 0);
  Richtungswechsel Laden ↔ Entladen zusätzlich separat.
- **Verlauf:** komplette Historie ab Neustart (1 Wert/s, ab 48 h automatisch
  ausgedünnt), zoombar (Bereich aufziehen, Übersichtsleiste, Strg/⌘ +
  Mausrad, Buttons), Ereignisband mit allen Schaltvorgängen je Gerät,
  Zählung im gewählten Ausschnitt, Legende zum Ein-/Ausblenden von Linien.
- Nicht abgebildet: DC-Solareingang am Gerät (Bypass), Off-Grid-Steckdose,
  HEMS, Kalibrierfahrten, Akkuheizung, Legacy-Geräte (Hyper, Hub).
- Einstellungen werden lokal gespeichert (localStorage, Schlüssel
  `ew-zendure-sim-v3`). Die Engine läuft auch unter Node
  (`require("./js/zendure-sim.js")`) – praktisch für Tests.

Die Bausteine `.sim-bar`, `.speed-ctl`, `.btn`, `.dev-grid`/`.dev-card`,
`.powerbar`, `.socbar`, `.cfg-devs`/`.cfg-dev`, `.chart-tools`, `.chart-ov`, `.leg-btn`
und `.log-box` liegen in `css/tools.css` und sind für weitere Simulationen
wiederverwendbar; `--series-c` bis `--series-h` ergänzen die
Datenreihen-Farben in `css/site.css`.


## Hinweise

- Ausgelegt für GitHub Pages (statisch, relative Pfade).
- Bild-Dateinamen sind case-sensitive (z. B. `elektronik.JPG`).
- **Offen:** Bilder für „Photovoltaik & Speicher" sowie ein Impressum nach
  § 5 DDG (Name, Anschrift, Kontakt) ergänzen.
