# Tüftelmaschine: Arbeitslog

## Arbeitsweise (vereinbart am 24.12.2026)
- Bringt ein Vorgehen wenig für seinen Aufwand, früh darauf hinweisen und eine Alternative vorschlagen, nicht erst nach Stunden.
- Auch sagen, wenn ein Auftrag klarer oder sparsamer formuliert sein könnte, mit einem konkreten Formulierungsvorschlag.
- Automatische Tests bei jeder Änderung. Pro Ausbau eine Prüfrunde mit drei bis vier Prüfern, nur für neue und geänderte Level. Eine zweite Runde nur bei ernsten Funden.
- Schluss ist, wenn kein wichtiger Fehler mehr offen ist, nicht bei einer bestimmten Punktzahl.
- Prüfer: Haiku oder Sonnet 5.6, kein Opus.
- Laufender Ausbau auf 48 Level: Prüfrunde 4 ist die letzte, danach Veröffentlichung.

Nach einer Kontext-Komprimierung zuerst lesen.

## Stand
Version 1 (8 Level) und Ausbau (18 Level, Vorlesen, Hinweis-Stufen) sind live. Der Ausbau auf 38 Level mit dosierten Hilfen ist fertig geprüft und nach `main` gemergt.

## Repo-Analyse
- Statische Seite auf GitHub Pages, Deployment durch Push auf `main`, kein Build.
- `sw.js`: HTML network-first (sofort aktuell), CSS/JS/JSON cache-first. Neue Fassung über `CACHE`-Version, `js/app.js` zeigt dann „Neue Version verfügbar“.
- Lernseite `programmieren-lernen.html` ist hell und eigenständig ohne Seitenleiste. Diesem Muster folgt das Spiel.
- Navigation: nur `index.html` hat Seitenleiste mit allen Themen und Karten unter „Themen im Überblick“.

## Dateien
- `tueftelmaschine.html`, `css/tueftel.css`
- `js/tueftel-physik.js` (Physik, läuft auch in Node), `js/tueftel-bild.js` (Teile, Kulisse), `js/tueftel-mission.js` (Missionsbilder, Aufträge), `js/tueftel-ton.js`, `js/tueftel-spiel.js` (Bedienung)
- `data/tueftel-level.json`, `js/planck.min.js` (1.4.2, MIT)
- `js/tueftel-stimme.js` (Vorlesen)
- Tests, jeweils `node --test tests/…`: `tueftel-physik` (Sekunden), `tueftel-loesen` (alle Level im Browser), `tueftel-tipps` (alle Level nur mit den Tipps), `tueftel-folgsam` (tut nur, was Fips sagt), `tueftel-browser` (Bedienung), `tueftel-abkuerzung` (kein Level mit weniger Teilen lösbar)
- Bei Änderungen an CSS/JS/JSON: `?v=` in HTML **und** `sw.js` erhöhen, dazu `CACHE` (ein Test prüft den Gleichstand).

## Entscheidungen und Annahmen
- **Planck.js statt Matter.js:** Matter.js hat keine kontinuierliche Kollisionserkennung (schnelle Kugeln können dünne Teile durchschlagen) und nähert Kreise als Vielecke an. Planck.js (Box2D) hat CCD, echte Kreise, Dreh- und Schubgelenke mit Anschlag. Ebenfalls MIT und lokal eingebunden.
- Fester Schritt 1/240 s. Teile werden vor dem Start sortiert, damit gleicher Aufbau unabhängig von der Bau-Reihenfolge gleich rechnet.
- Feder ist passiv (F = −k·x mit Dämpfung): Sie gibt nur zurück, was hineinging.
- Dominosteine und Wippen rasten auf die Fläche darunter ein. Rampe, Feder und Ventilator hängen an der Wand.
- Dominosteine lassen sich nicht drehen (schräge Steine fielen sofort um). Die Wippe wechselt nur die Seite.
- „Was passiert wohl?“ fragt nach dem Ausgang des aktuellen Aufbaus (klingelt / bleibt stehen / rollt hinaus), so ist die Antwort immer überprüfbar.
- Immer die nächsten zwei ungelösten Level sind offen, damit niemand festhängt.
- Nachtrag vom Auftraggeber: hochwertige, kindgerechte Grafik und konkrete Missionen. Umgesetzt mit Fuchs Fips, acht Missionen mit sichtbarer Wirkung im Bullauge, Rang-Balken und sechs prüfbaren Aufträgen im freien Bauen.
- Navigationseintrag = Zeile in der Seitenleiste und Karte in der Themenübersicht, sonst bleiben die Seiten unverändert.
- Hochkant auf dem Handy ist spielbar, ein Hinweis empfiehlt Querformat.

## Runden
Prüfer laufen mit Haiku (sicher unter der Obergrenze „höchstens Sonnet 5.5“; die Kurzwahl „sonnet“ kann eine neuere Fassung sein).

| Runde | A Kind | B Technik | C Didaktik | D Gestaltung |
|---|---|---|---|---|
| 1 | 6 | 8 | 7 | 7 |
| 2 | 7 | 7 | 7 | 8 |
| 3 | 6 | 8 | 7 | 8 |
| 4 | 8 | 8 | 8 | 8 |

### Runde 1
Behoben:
- **Kritisch:** Level 7 ging mit dem Ventilator allein. Neues Werkzeug `tests/abkuerzung.js` fand dasselbe in Level 8 und seltene Abkürzungen in 2 und 4. Alle Level angepasst, Stichprobe ist jetzt Teil der Tests.
- Feder mit leichter Überlappung konnte Teile wegdrücken: bewegliche Teile dürfen sich nur noch berühren.
- Tipp-Stufe 2 nennt den Zweck, Stufe 3 die Drehrichtung. Rückmeldung nach Fehlversuchen konkret (gerade Feder, flache Rampe, Wind trifft nichts).
- Erklärsatz passt auch zu eigenen Lösungswegen.
- Vorratsteile beschriftet (größter Verbesserungswunsch D), größere Schrift und flachere Fenster auf dem Handy.
- Hinweis, wenn ein Teil wegen Platzmangel daneben landet; eigener Text für „ragt aus dem Bild“; Meldung, wenn kein Platz mehr ist.
- Ausrollende Kugeln werden vorgespult (Ergebnis bleibt gleich), dadurch kürzeres Warten nach Fehlversuchen.
- Absturz bei manipuliertem Spielstand („constructor“ als Teil).

Verworfen: Level 2 mit einem Stein bei x≈532 (nicht erreichbar, Teile rasten auf 5 px ein; Lücke trotzdem verbreitert). „Zweiter Finger“ (Greifradius von 24 px ist für Kinderfinger gewollt). Level 8 „nicht gelöst“ (Musterlösung per Browsertest belegt, Tipps verbessert). Level 3 nur mit 15° (gewolltes Lernziel, Rückmeldung verbessert). `addAll` in `sw.js` (Bestand, alle Dateien per Test geprüft).

### Runde 2
Behoben:
- Sieg ging verloren, wenn man direkt nach dem Klingeln „Zurück“ drückte: Er wird jetzt sofort gebucht.
- Voller oder gesperrter Speicher: Hinweis im Siegfenster statt stillem Verlust.
- Tipp-Stufe 3 nannte teils die falsche Drehrichtung: rechnet jetzt gegen das gesetzte Teil.
- Erklärsatz Level 1 (Schwung) und Text zur flachen Rampe korrigiert. Level 2 mit drei Steinen im Vorrat und klarerer Aufgabe.
- Schrift größer, Hochkant-Layout für Tablet und Handy neu verteilt, Pulsring deutlicher, Rang verständlicher benannt, Zahnräder aus der Kulisse entfernt.

Verworfen: Level 5 zu leicht (als Einführung der Wippe gewollt, blind etwa 6 % Treffer). Speicherwachstum etwa 0,9 MB (nicht nachgestellt). Sperre von 450 ms zwischen zwei Starts (Schutz gegen Doppeltippen).

### Runde 3
Behoben:
- **Kritisch:** Neue Teile landeten bei Touch 44 px über dem Finger, wer auf den Tipp-Kreis zielte, lag daneben. Jetzt genau unter dem Finger, wie mit der Maus (größter Verbesserungswunsch A, mit Test).
- Hinweis, wenn Dominostein oder Wippe von weit oben auf den Boden rutscht (größter Wunsch B, mit Test).
- Handy quer: alle Beschriftungen 16 px, Spalten breiter (größter Wunsch D, mit Test). Hinweis-Hand verdeckt den Teilenamen kaum noch.

Verworfen:
- Level 3 und 5 zu leicht (blind 3 % und 5 %): Einzelteil-Level sollen ein neues Teil einfach einführen. Die Trefferzone der Wippe ist 50 von 1000 Einheiten breit, enger wäre für Kinderfinger frustrierend. „Überall in der Nähe“ ließ sich nicht bestätigen.
- Level 1 mit flacher Rampe: gültige eigene Lösung. Level 2 Glückstreffer 2 von 300: selten genug.
- Hochkant-Tablet „Spielfläche kleiner als nötig“: Sie nutzt schon die volle Breite.
- `window.tueftelTest`: nur lesender Testhaken, harmlos.

### Runde 4
Behoben (nach der Benotung, durch Tests und eigene Sichtprüfung belegt, nicht erneut von Prüfern bewertet):
- Neben dem Bild losgelassene Teile: Rückmeldung „wieder im Vorrat“ statt stehen gebliebener alter Meldung (größter Wunsch A und B, mit Test).
- Nach dem Fehlversuch zeigt eine blasse Kugel, wo die Kugel liegen blieb, mit Pfeil am Bildrand (größter Wunsch C).
- Erster Tipp in Level 5 setzt keine Wippe im Bild mehr voraus. Erklärsätze und Hinweise einfacher.
- Handy hochkant: 16 px Schrift, vier Teile je Reihe, Banner verdeckt den Start-Knopf nicht mehr (mit Test).

Verworfen: Bühne im Hochkantformat größer (nutzt schon die volle Breite, Hinweis zum Drehen ist da). Pausenzähler nach Neuladen bei null (Neuladen ist selbst eine Unterbrechung).

## Offen
- Nicht auf echten Geräten geprüft (nur Chromium mit simulierter Berührung), kein Safari/iPad.
- Ton nur technisch geprüft (Start erst nach Berührung), nicht angehört.
- Nicht mit echten Kindern erprobt.
- Klein: Namen werden ohne Hinweis auf 24 Zeichen gekürzt.

# Ausbau: Vorlesen, Hinweis-Stufen, zehn neue Level

## Plan und Entscheidungen
- **Vorlesen** über die Sprachausgabe des Geräts (Web Speech API), lokale Stimmen zuerst. Keine Audiodateien, kein fremder Dienst im Code. Selbst vergebene Namen werden nicht vorgelesen.
- Schalter in den Einstellungen und als Lautsprecher in der Übersicht. Beim ersten Spiel fragt Fips laut „Soll ich dir vorlesen?“, denn wer nicht lesen kann, findet keinen Schalter.
- Vorgelesen werden Mission, Aufgabe, alle Hinweise und Tipps, die Antworten bei „Was passiert wohl?“ (die aktuelle leuchtet), Siegfenster, Pause, Aufträge und Teilenamen beim Antippen. Nicht bei jedem Setzen, das würde nerven.
- Ohne deutsche Stimme erscheint ein Fenster mit Hinweis für Erwachsene.
- **Hinweise:** „Keine“ (nur Ergebnis, kein Tipp-Knopf), „Wenige“ (woran es lag, Tipps auf Knopfdruck), „Viele“ (Voreinstellung: ab dem dritten Fehlversuch jedes zweite Mal von selbst ein Tipp, jedes Mal genauer).
- **Level 9 bis 18** als zweites Kapitel mit eigenen Missionsbildern. Jedes hat eine neue Idee (umlenken, heben, Stoß, Doppelsprung, zurückwerfen, zwei Winde, …). Lösungen per Suche auf Robustheit ausgewählt.
- Verworfen beim Entwurf: Ventilator vor Dominosteinen (bläst alle Steine direkt um, die übrigen Teile wären überflüssig).
- Fehler in der Physik gefunden: Eine an die Glocke gelehnte Feder läutete von selbst. Behoben, mit Test.

## Runden (Ausbau)
| Runde | A Kind | B Technik | C Didaktik | D Gestaltung |
|---|---|---|---|---|
| 1 | 8 | 8 | 7 | 8 |
| 2 | 5 | 8 | 8 | 8 |
| 3 | 6 | 8 | 7 | 8 |
| 4 | 5 | 8 | 8 | 8 |
| 5 | 6 | 7 | 7 | 8 |
| 6 | 5 | 8 | 8 | 8 |

### Runde 1
**Behoben**
- Level 14 ging mit einem einzigen schrägen Ventilator. Wand höher, Glocke versetzt; die Suche prüft Ventilatoren jetzt dreimal so fein. Die anderen mehrteiligen Level zusätzlich mit doppelt feinem Raster geprüft: keine Abkürzung.
- Siegsatz in Level 2 („bleiben fast an ihrem Platz“) war irreführend, neu gefasst. Ebenso Level 9 (wiederholte nur den Tipp).
- Level 17 und 18: Der Text sagt jetzt, dass ein Teil übrig bleibt.
- „Zurück“ während des Laufs war mit „zurück zur Übersicht“ verwechselbar. Der Name ist vorgegeben und bleibt, der Pfeil wurde zum Rückspul-Symbol.
- Neu laden führt zurück ins offene Level (steht in der Adresse). Der Aufbau war schon immer gespeichert, man landete nur in der Übersicht.
- Der selbsttätige Tipp verschluckte beim Vorlesen, woran es lag. Jetzt kommt beides.
- „blasse Kugel“ heißt „helle Kugel“; Fenster ohne Stimme mit Bild.

**Verworfen**
- „Level 11 bis 16 haben alle zwei Teile, das ist flach“: Jedes führt eine neue Idee ein, die Zahl der Teile bleibt dabei absichtlich gleich.
- „Level 2 ist von Anfang an offen“: Absicht, damit niemand an einem Level festhängt.
- „Fenster ohne Stimme hilft Kindern nicht“: Ohne Stimme kann das Spiel nicht sprechen, der Hinweis richtet sich an Erwachsene.
- „Ungültige Stellen nicht markiert“: Beim Ziehen erscheint ein rotes Kreuz, beim Loslassen rutscht das Teil daneben.

### Runde 2: Kind 5, Technik 8, Didaktik 8, Gestaltung 8
**Behoben**
- Kritisch: Wer den Tipps folgte, scheiterte in Level 12, 13, 15 und 16 trotzdem. Die Lage verzeiht ±10 bis 20 px, die Drehung aber nicht, und der Tipp sagte nur „ein Stück nach rechts“. Jetzt liegt im Kreis ein helles Bild des Teils in der richtigen Drehung, das eigene Teil rastet dort ein, und Fips sagt „Der Platz stimmt! Dreh …“ und „Super, das passt genau!“.
- Steht alles nur ungefähr richtig, zeigt der Tipp die genaue Stelle. Steht alles richtig und ein Teil ist zu viel, sagt er das.
- Neuer Test: alle 18 Level nur mit Tipps lösen, Teile rund 20 px danebengelegt.
- Hinweis bei liegen gebliebener Kugel fragt jetzt konkret („Was braucht sie dort?“), Beschreibung der Stufe „Viele“ steht für sich, „mit dem roten Kreuz“.

**Verworfen (nachgestellt)**
- „Speicherfehler ohne Meldung“: Die Meldung steht im Siegfenster, Test vorhanden.
- „Spielfeld im Hochformat vergrößern“: nutzt schon die volle Breite.
- „Drei Tipps verraten die Lösung“: So ist es verlangt, und wer noch nicht lesen kann, braucht einen sicheren Ausweg.
- „Aufträge als Textblock“: Es ist eine Liste mit Sternen, jeder Eintrag lässt sich antippen und vorlesen.
- „Level 2 und 5 durch Probieren lösbar“ (11 % und 5 %): Einführungslevel, dort soll Ausprobieren klappen.

### Runde 3: Kind 6, Technik 8, Didaktik 7, Gestaltung 8
**Behoben**
- Level 12 bis 14: Man sah nicht, wohin Feder und Ventilator schieben. Das gewählte Teil hat jetzt einen großen Schubpfeil, der sich mitdreht (größte Verbesserung der Runde).
- Teil an der richtigen Stelle, aber falsch gedreht: ab dem zweiten Fehlversuch „Gute Stelle! Dreh die Feder ein Stück nach links.“
- „Die Kugel kommt nicht bis zur Rampe“ klang, als wäre die Rampe das Ziel. Jetzt: „Schau auf die roten Punkte: Die Kugel trifft deine Rampe nicht.“
- Fehlversuche zählen je Level weiter, auch wenn man zwischendurch in der Übersicht war. Vorher kam die Hilfe dann nie.
- Zeitlupe zeigt „an“ auch als Text, nicht nur als Farbe.
- Hämmern auf „Start“ bricht den Lauf nicht mehr ab.
- Kleine Handys quer (667 × 375): schmalere Randspalten, größeres Spielfeld.

**Verworfen**
- „Siegfenster kommt spät“: Davor läuft 2,4 Sekunden das Missionsbild (Ballon fliegt, Tor geht auf). Das ist die Belohnung; ein Tipp auf „Zurück“ öffnet das Fenster sofort.
- „Tipp 3 wiederholt sich“: Nach der letzten Stufe gibt es nichts Genaueres.
- „‚Turm‘ und ‚turm‘ sind zwei Maschinen“: harmlos, nichts geht verloren.
- Fehlende Bilder der Startseite ohne Netz: gab es schon vorher, die Startseite soll unverändert bleiben.

### Runde 4: Kind 5, Technik 8, Didaktik 8, Gestaltung 8
Hinweis: Der Umbau begann versehentlich, während Prüfer B noch lief. Ein Teil seiner Läufe galt dem neueren Stand.

**Behoben**
- Kritisch: Saß das erste Teil, sagte niemand, dass noch eins fehlt. Ab dem zweiten Fehlversuch sagt Fips jetzt, was als Nächstes dran ist: drehen, „Nimm noch eine Wippe“ (nur bei „Viele“) oder „Schieb die Wippe ein kleines Stück nach links“ (größte Verbesserung der Runde).
- Dritte Tipp-Stufe zeigt wieder nur die ungefähre Stelle, wie verlangt. Das helle Bild mit Einrasten kommt erst, wenn es danach immer noch nicht klappt.
- Beim Drehen dicht am Boden ragte die Feder aus dem Bild. Sie rückt jetzt von selbst auf den nächsten freien Platz (vom neuen Tipp-Test gefunden).
- Übersicht ging auf kleinen Handys beim ersten Start verschoben auf.

**Verworfen**
- „Ungültige Stelle nicht markiert“: Beim Ziehen erscheint das rote Kreuz (Prüfer A bestätigt es).
- „Start ohne Teile wird nicht vorgelesen“: wird es, sobald der Lauf zu Ende ist.
- „Zurück in den ersten 0,45 Sekunden ohne Wirkung“: Absicht, schützt vor Doppeltipp.
- „Endstellung nach Sieg hängt von der Zeitlupe ab“: betrifft nur die Feier nach dem Klingeln, nicht das Ergebnis.

### Runde 5: Kind 6, Technik 7, Didaktik 7, Gestaltung 8
Beobachtung: Prüfer A öffnete für jeden Versuch die Seite neu (seine Skripte zeigen das). Für das Spiel war es jedes Mal der erste Versuch, die aufbauende Hilfe kam nie. In Runde 6 bekommt A deshalb die Vorgabe, ein Level am Stück zu spielen und bei Ratlosigkeit den Tipp-Knopf zu nutzen, wie es ein Kind täte.

**Behoben**
- Hinweise zu Drehung, fehlendem Teil und „ein Stück schieben“ kommen schon beim ersten Fehlversuch. Fehlversuche überstehen ein Neuladen.
- „Wenige“ sagt nur noch, woran es lag („Die Drehung stimmt noch nicht“). Richtung und fehlendes Teil nennt Fips nur bei „Viele“.
- Meldung bei vollem Speicher stand da, wurde aber von zwei Prüfern übersehen (auch auf dem eigenen Bild). Jetzt gelb und mit Folge: „Wenn du die Seite schließt, sind sie weg.“
- Aufgabentexte von Level 17 und 18 nennen das Ziel.

**Verworfen**
- „Level 1 geht auch mit flacher Rampe“: Erstes Level, soll leicht sein. Der Siegsatz stimmt trotzdem, die festen Rampen davor sind schräg.
- „Wippe gewinnt in beiden Stellungen“: Einführungslevel, der Lernkern ist der Platz zwischen den Kugeln.
- „Hinweis-Stufe 1 im Bild markieren“: Der Denkanstoß soll den Ort gerade nicht verraten. Wer nicht liest, hört ihn.

### Runde 6 (letzte): Kind 5, Technik 8, Didaktik 8, Gestaltung 8
Das Ziel „jeder Prüfer mindestens 8“ ist bei A nicht erreicht, die Höchstzahl an Runden aber schon. Prüfer A löste 3 von 10 neuen Leveln (15 bis 18 kaum gespielt). Die Änderungen unten hat kein Prüfer mehr gesehen.

**Behoben**
- Hinweise nennen die genaue Drehung („Dreh die Rampe zweimal nach links“), und das gemeinte Teil wird gleich ausgewählt.
- Tipp-Stufe bleibt erhalten, wenn man zwischendurch in der Übersicht war. Wechsel der Hinweis-Stufe beginnt wieder beim Denkanstoß.
- „Nimm noch eine Rampe“, wenn schon eine liegt.
- Eigenes Teil während des Laufs anfassen hält die Maschine an. Vorher passierte nichts.
- Lautsprecher verdeckte in „Was passiert wohl?“ Text (Test über alle Fenster und vier Größen).
- „Hier fehlt eine Stimme“ kommt nicht mehr, wenn das Gerät nur einmal langsam ist. Doppeltipp-Sperre 0,3 statt 0,45 Sekunden.
- Siegsatz von Level 1 stimmt auch mit flacher Rampe.

**Nachweis:** `tests/tueftel-folgsam.test.js` spielt ohne die Lösung zu benutzen, nur nach Fips' Sätzen, dem sichtbaren Kreis und dem hellen Bild. Alle 18 Level gelöst, höchstens 4 Starts und 8 Tipps.

**Nicht geprüft:** echte Kinder, echte Geräte, echte deutsche Stimme.

## Zweiter Ausbau: Level 19 bis 28 „Neue Entdeckungen“
Auftrag: zehn weitere Level mit neuen Inhalten, gleiche Prüfweise, danach direkt nach `main`.

**Neue Aspekte**
| Teil | Gedanke | Level |
|---|---|---|
| Luftballon | Auftrieb: Alles läuft andersherum, die Rampe wirkt von unten | 19, 20, 24, 28 |
| Kiste, Eisbahn | Reibung: rutschen statt rollen | 21, 26, 27, 28 |
| Eisenkugel | gleiche Größe, andere Masse: das richtige Teil auswählen | 22, 23 |
| Pendel | Schwingen, Stoß | 25, 26, 28 |
| Zwei Glocken | zwei Ziele zugleich | 24, 28 |

**Entscheidungen**
- Glocke mit `"alle": true`: Der Sieg zählt erst, wenn jede Glocke geklingelt hat.
- Vorratsteile mit `nein` sind bewusst falsche Teile. Der Text sagt, warum es damit nicht klappt. `tests/falsch.js` prüft, dass sie nirgends gewinnen.
- Kiste: Haftgrenze auf Holz etwa 35°, auf Eis fast 0°. Eisenkugel zwölfmal so schwer wie die Kugel. Ballons bleiben unter einer Zimmerdecke im Bild.
- Pendel nur in Level 25 im Vorrat (Tunnel schützt die Glocke), sonst fest eingebaut: Man konnte die Glocke sonst direkt damit treffen.
- Kein Ventilator im Finale: Er schob den Ballon an der Aufgabe vorbei.
- Freies Bauen kennt alle zwölf Teile und zwei neue Aufträge. Auf dem Handy quer steht „Rückgängig“ dort rechts unten.
- `tests/unberuehrt.js` überspringt bei der Abkürzungssuche starre Teile, an denen nichts vorbeikommt.

| Runde | A Kind | B Technik | C Didaktik | D Gestaltung |
|---|---|---|---|---|
| 1 | 6 | 8 | 8 | 8 |
| 2 | 6 (nur Level 19 gespielt) | 8 | 8 | 8 |
| 3 | 5 (8 von 10 Leveln gelöst) | 8 | 7 | 8 |

**Runde 1, behoben:** Tipp meinte ein schon gelegtes Teil, sagte aber nur „das Teil“, und Kinder griffen zum falschen aus dem Vorrat. Jetzt nennt er es, umrandet es und zeigt mit einem Pfeil zum Kreis. Level 19 und 22 hatten Titel und Bild von Level 6 und 4 (und überschrieben deren Zeichnung): neue Motive Regenbogen und Bagger. Drehknopf dreht beim Gedrückthalten weiter. Bei Hinweisen „Keine“ wird gemeldet, dass eine Glocke schon klingelt. Texte in Level 19, 20, 24 klarer.
**Verworfen:** „Zurück“ in den ersten 0,3 s gesperrt (Schutz vor Doppeltipp), Antippen im Vorrat ohne Antwort (Antwort „Tipp jetzt ins Bild“ ist da), Rampen überlappen leicht (erlaubt), Hintergrund-Sprung der Karte (entsteht nur im Ganzseiten-Bildschirmfoto), Ursache bei „Keine“ nennen (dafür gibt es die Einstellung).

**Runde 2, behoben:** Teile, die am Rand losgelassen werden, rücken ganz ins Bild. Vorfrage bei Ballons: „hängen oder liegen“ mit eigenem Bild. Tipp sagt „Nimm zuerst …“ und danach „schau, was noch fehlt“.
**Verworfen:** Fortschritt bei gesperrtem Speicher (bleibt im Besuch erhalten, Warnung nach dem Sieg ist da), karge Stufe „Keine“ (so eingestellt), Leerraum auf dem Tablet hochkant.
**Prüfmethode:** Der Kind-Prüfer bekommt ab Runde 3 ein fertiges Bedienwerkzeug, damit er alle zehn Level wirklich zu Ende spielt.

**Runde 3, behoben:** Falsches Teil im Bild muss erst weg, Fips sagt das und wählt es aus. Liegt das gesuchte Teil schon im Bild, zeigt der Tipp gleich den Platz (vorher „Du hast schon das richtige Teil“). „Ich helfe dir“ verdrängt keinen genauen Hinweis mehr. „Ganz knapp“ zählt nur bei stillen Glocken. „Die Kiste bewegt sich nicht“, wenn etwas blockiert.
**Verworfen:** Zähler der Klopfgeräusche schwankt mit der Bildrate (nur Ton, Physik rechnet in festen Schritten), „Tunnel“ in Level 25, Feldgröße hochkant (volle Breite).

**Neuer Auftrag (Wortlaut gekürzt):** Danach zehn weitere Level (29 bis 38). Aufbau von Level 1 bis Ende auf steigende Schwierigkeit prüfen. Hilfen richtig dosieren: nicht zu früh, aber niemand bleibt hängen, einstellbar im Zahnrad, dazu eine Hilfetaste. Alle Level von Kind-Prüfern spielen lassen, mehr parallel prüfen. Dann direkt nach `main`.

### Runde 4: Kind 7 (fünf Prüfer: 6, 7, 7, 7, 7, alle zehn Level gelöst), Technik 8, Didaktik 7, Gestaltung 7
**Behoben:** Hilfe kam zu früh (vier von fünf Kind-Prüfern) → neue Dosierung, siehe unten. „Super, das sitzt!“ kam auch, wenn sich Teile überlappen. Der Tipp „Nimm zuerst … weg“ nennt jetzt den Grund und bietet beim zweiten Mal an, es selbst zu tun. Aufgabentext von Level 16 und 27 verriet die Lösung. „Winde“ heißt überall „Ventilator“. Umschalten der Hilfe setzt die Fehlversuche nicht mehr zurück.
**Verworfen:** Schrift „Was passiert wohl?“ auf dem Handy (16 px, gut lesbar), Level 25 zu leicht (Einführung), „Holz kommt in Level 21 nicht vor“ (die Holzrampe liegt im Vorrat).
Weil keine wichtigen Befunde offen waren, die nächsten Runden aber alle Level prüfen, geht Level 19 bis 28 zusammen mit dem dritten Ausbau live.

## Dritter Ausbau: Level 29 bis 38 „Meisterwerkstatt“ und dosierte Hilfen
**Neue Teile:** Trampolin (Abprallen, schräg wie ein Spiegel; wirft nie höher zurück) und Seilzug (zwei Schalen an einem Seil über Rollen: schwer zieht leicht hoch; im Code `aufzug`).

| Level | Gedanke | Teile |
|---|---|---|
| 29 Trampolin | Einführung | 1 |
| 30 Hüpf, hüpf! | zweimal, niedriger | 2 |
| 31 Der Seilzug | Einführung | 1 |
| 32 Schwer hebt leicht | richtige Masse wählen | 2 |
| 33 Abpraller | hin und zurück | 2 |
| 34 Sprung und Wurf | Trampolin + Wippe | 2 |
| 35 Schubs die Reihe | Pendel, Steine, Trampolin | 2 |
| 36 Kiste am Seil | Eis + Seilzug | 2 |
| 37 Rauf und runter | zwei Glocken | 3 |
| 38 Die Meistermaschine | Pendel, Trampolin, Seilzug, Ballon | 4 |

**Hilfen, Zahnrad „Wann hilft Fips?“:** Nie, Nur auf Knopfdruck, Erst später (Standard), Sofort. „Erst später“ zählt Versuche ohne Fortschritt: erst ab dem dritten sagt Fips, woran es liegt, ab dem fünften, was zu tun ist. Gleicher Aufbau noch einmal zählt halb. Sitzt ein Teil mehr, beginnt die Ruhe von vorn. Nach der letzten Tipp-Stufe legt Fips das Teil auf Wunsch selbst hin (zweiter Stern dann nur beim Lösen ohne diese Hilfe). Alte Einstellungen werden übernommen (viele → Erst später).

**Freies Bauen:** vierzehn Teile; auf dem flachen Handy zwei Seiten („Mehr“).

**Neue Reihenfolge (nach Runde 5):** In jedem Kapitel kommen erst die Einführungen mit einem Teil, dann die Kombinationen. „Anschubsen“ 4 → 6, „Aufzug aus Luft“ 10 → 9, „Schwung“ (Pendel) 25 → 23, „Abpraller“ 31 → 33. Teile je Kapitel: 1,2,1,1,1,2,2,3 / 1,1,2,2,2,2,2,2,3,4 / 1,2,1,1,1,2,2,2,2,4 / 1,2,1,2,2,2,2,2,3,4. Sterne hängen am Level, nicht an der Nummer. Level-Nummern in älteren Abschnitten dieses Logs meinen die alte Reihenfolge.

### Runde 5 (alle 38 Level, elf Prüfer gleichzeitig): Kind 7, 6, 6, 3, 6, 5, 6, 5; Technik 7, Didaktik 7, Gestaltung 7
28 von 38 Leveln gelöst. Offen blieben 13, 14, 16, 17, 18 (19 und 20 nicht gespielt), 27, 28, 36.
**Behoben**
- Fips blieb stumm, wenn ein Teil am falschen Platz lag. Jetzt: erst „Ist das schon der richtige Platz?“, dann die Richtung. Er nennt das Teil, das gut sitzt, und merkt, wenn es wieder weggeschoben wurde.
- Hilfe sauber getrennt: Beobachtung, dann Grund, dann Rat, auch bei falschen Teilen und flachen Rampen.
- Aufgabentexte verrieten die Lösung (12, 13, 14, 21 bis 25, 33, 34, 36). „Denk rückwärts“ durch eine konkrete Frage ersetzt.
- Level 36: Seilzug klappte nur in einer einzigen Höhe, jetzt breiter Bereich. Level 35: Domino-Lücke doppelt so gutmütig.
- „Nochmal“ zählte für die Pause doppelt. Teile rutschten ohne Erklärung ins Bild.
- Handy quer: Namen im Vorrat von Level 38 abgeschnitten. Tablet hochkant: Start lag beim freien Bauen unter dem Rand.

**Verworfen:** Level 27 „nicht lösbar“ (Wippe hat 60 Einheiten Spielraum, der Kreis wurde nicht benutzt). Zwei Sterne trotz Tipps (Absicht, nur Hinlegen kostet den Stern). Blasse Kugeln nach dem Lauf (zeigen, wo etwas liegen blieb, sperren nichts). „Sofort“ gibt den Kreis erst ab Versuch 3 (sonst löst es sich von selbst). Sprung zur Übersicht in Level 8 (ein anderer Prüfer hatte Befehle an diese Sitzung geschickt).

### Runde 6 (letzte, alle 38 Level): Kind 7, 6, 3, 6, 7, 5 (Nachprüfung 3), 6, 5, 6; Technik 8, Didaktik 6, Gestaltung 8
Kind-Prüfer nach Leveln: 1–6, 7–11, 16–19, 12–15, 20–24, 25–28 (dann 26–28 neu), 29–33, 34–36, 37–38. 31 von 38 Leveln gelöst. Offen blieben 16, 17, 18, 19, 27, 28, 36; davon 18, 19 und 28 nach höchstens sechs Starts abgebrochen. Ein Nutzungslimit unterbrach die Runde, die zweite Hälfte lief auf einem neueren Stand.
**Behoben**
- Fips lobt und beurteilt ein Teil erst, wenn nachgerechnet ist, dass es dort klappen kann. „Vorher saß …“ kommt nur einmal (Level 27 hing daran fest).
- Level 16: Eine überzählige Rampe fing die Kugel ab, der Tipp zur Feder half darum nichts. Fips rechnet jetzt nach, ob ein überzähliges Teil stört, und lässt es zuerst wegnehmen.
- Level 27: Bei falsch gekippter Wippe hieß es „weiter nach rechts“. Jetzt zuerst „Kipp die Wippe auf die andere Seite.“ Weite Wege heißen „viel weiter“.
- Falsches Teil: Fips nennt das passende („Probier dafür die Eisbahn!“) und kündigt das Wegnehmen an.
- Kugel hüpft auf flacher Feder oder flachem Trampolin auf der Stelle: Fips sagt genau das.
- Level 24: Kugel direkt an der Glocke gewann ohne Wind. Level 30: Trampoline stehen am Boden. Siegtext in Level 37, Heißluftballon in Level 9.
- Pausenzähler nach „Fortschritt löschen“.

**Verworfen:** Tipp-Taste anfangs sperren (wer drückt, will Hilfe; von selbst hält sich Fips zurück). Kugel rollt in Level 11 durch die andere (nachgerechnet, sie stößt sie an). Pendel schwingt in Level 35 nicht (ohne Pendel gewinnt das Level nicht, nach dem Lauf steht es wieder am Anfang). Kapitel 2 ohne neues Teil (es übt Kombinationen).

### Nachprüfung nach Runde 6 (nur die sieben offenen Level, frische Kind-Prüfer)
Alle sieben gelöst: 16 (4 Starts), 17 (erst im zweiten Anlauf, 12 Starts), 18 (17 Starts, mit Hinlegen), 19 (2), 27 (20), 28 (13), 36 (7). Damit ist jedes der 38 Level in Runde 6 oder der Nachprüfung mindestens einmal von einem Kind-Prüfer gelöst worden. Punkte: 7 und 3, dann „mittel“ ohne Zahl für 17; 4 und 8; 6; 5.
**Behoben:** Lagen zwei gleiche Teile im Bild, sagte der Tipp nicht, welches gemeint ist (Schleife in Level 17). Jetzt „die andere Rampe“, und das Teil wird ausgewählt. Wippe und Seilzug: „Auf welche Seite muss … kippen?“ statt „Drehung stimmt noch nicht“.

**Offen:** Ziel „jeder Prüfer mindestens 8“ nicht erreicht (nur Technik und Gestaltung). Level 18 und 27 brauchen viele Versuche. Nicht getestet: echte Kinder, echte Geräte, echte deutsche Stimme.

## Nach dem Merge: Teile auf dem Handy quer nicht sichtbar (Meldung aus echtem Spiel, älteres Handy)
**Ursache:** Der Vorrat links schnitt ab, was nicht in die Höhe passte. Mit sichtbarer Browserleiste bleiben quer nur etwa 280 bis 300 px, da fehlte in Level 8, 18 und 38 die Wippe. Die früheren Tests kannten nur größere Höhen und kein Drehen.
**Behoben:** `ordne()` misst nach jedem Drehen, Levelwechsel und langen Satz nach: erst zweispaltig, dann „Rückgängig“ in die obere Leiste. Freies Bauen zeigt je Blatt nur so viele Teile, wie Platz haben. Hochkant verdeckte der gelbe Dreh-Hinweis Teile und Start lag unter dem Rand, beides behoben. Höhe kommt aus `innerHeight` (ältere Browser rechnen die Adressleiste sonst nicht ab).
**Test:** alle 38 Level in sechs Fenstergrößen (bis 568 x 230), mit kurzem und langem Hinweis; Level 8 und 18 nach dem Drehen gelöst; alle Teile beim freien Bauen erreichbar.

## Ausbau auf 48 Level: neue mechanische Teile und neue Reihenfolge
**Auftrag:** zehn weitere Level, mehr mechanische Gegenstände (Zahnräder, falls machbar), Reihenfolge wirklich von leicht nach schwer. Danach nach `main`.
**Neue Teile**
- Laufband: trägt alles in Pfeilrichtung (Kontakt mit vorgegebener Bandgeschwindigkeit, 2,4 m/s).
- Rohr: Viertelbogen aus Glas, lenkt um, frei drehbar.
- Zahnrad: rastet beim Ablegen neben einem oder zwischen zwei Rädern genau ein. Räder eines Verbunds drehen gleich schnell, Nachbarn gegenläufig (Drehimpuls gemeinsam verteilt). Drei im Dreieck klemmen, wie in echt.
- Mühlrad: Zahnrad mit vier Schaufeln, macht aus einer fallenden Kugel eine Drehung und umgekehrt.
**Neue Level:** laufband, roehre, schaufel, zahnluecke (Einführung, ein Teil); leitung, zickzack, gegenlauf, muehlband (zwei); kraft (drei); finale4 (vier, zwei Glocken). Dazu der Auftrag „vier Räder“ beim freien Bauen.
**Neue Reihenfolge:** Früher kam am Anfang jedes Kapitels wieder ein Level mit einem einzigen Teil (23 Pendel, 29 Trampolin, 31 Seilzug nach kniffligen Leveln). Jetzt stehen alle Einführungen in den ersten 20 Leveln, danach braucht jedes Level mindestens zwei Teile, die letzten vier brauchen je vier. Ein Test hält das fest. Kapitel ab 1, 11, 21, 33, 41. Sterne hängen an den Kennungen und bleiben erhalten.
**Annahmen:** „Pedal“ meint das Pendel. Zahnräder und Laufband waren früher ausgeschlossen, der neue Auftrag wünscht sie. Magnete und Teilen bleiben draußen. Das Laufband wird im Text nur mit der Supermarktkasse erklärt.

### Prüfrunde 1 (48 Level, acht unabhängige Prüfer)
Punkte: Gestaltung 7, Didaktik und Physik 7, Technik 7, Kind 1–12: 6, 13–22: 6, 23–31: 7, 32–40: 5, 41–48: 5.

**Behoben**
- Freies Bauen auf dem Tablet: Namen ragten aus den Kacheln. Bildgröße und Blättern richten sich jetzt nach der gemessenen Höhe (Test in acht Fenstergrößen).
- Reihenfolge nach den gemessenen Schwierigkeiten: Wippe, Rohr und Zahnrad nach vorn, „Hüpfer“ und „Andersherum“ nach hinten, „Anschubsen“ ans Ende von Kapitel 2. Kapitel 3 und 4 ebenso nach gemessenen Werten (5 bis 7, dann 7 bis 9). Level mit drei Teilen erst ab 41. Ähnliche Sprung-Level liegen weiter auseinander.
- Lag ein Teil am richtigen Platz, nur schief, bot der Tipp ein zweites an. Jetzt lässt er es drehen (Test).
- Zwei gleiche Teile: Fips sagt „das linke Zahnrad“ statt „das Zahnrad“, und nennt zuerst eines, das auch wirklich an seinen Platz passt.
- Rohr dreht in 45°-Schritten (zwei statt sechs Tipper für eine Vierteldrehung).
- Pfeiltasten kurz nacheinander sind ein einziger Schritt für „Rückgängig“ (Test).

**Verworfen (nachgestellt)**
- „Eisenkugel berührt das Mühlrad in Gegenlauf nicht“: Das Rad dreht sich ohne eigene Teile fast drei Runden.
- „Falscher Dreh-Tipp in Anschubsen“: Die Rampe stand auf 45° statt 30°, der Tipp war richtig.
- „Pendel bewegt sich nicht“ (Pendeldomino): nachgemessen schwingt es rund 60° und trifft die Steine. Die Kugel bleibt nur liegen, weil in der Reihe ein Stein fehlt.
- Mehr als drei Hinweistexte: Es sind drei Stufen je Teil, nicht je Level.
- Aufgabe bleibt nach dem Sieg in der Sprechblase; Ziehen dreht in Schritten: so gewollt.
- „Widersprüchliche“ Richtung in Gegenwind: Das Ziel liegt zwischen den beiden probierten Stellen, beide Hinweise stimmen.
- Zwei Sterne trotz Tipps: so gewollt, nur „Ja, hilf mir“ kostet einen Stern.

### Prüfrunde 2 (neun neue Prüfer)
Punkte: Gestaltung 7, Didaktik und Physik 7, Technik 7, Kind 1–10: 7, 11–20: 6, 21–30: ohne Zahl, 31–37: 6, 38–43: 5, 44–48: 4. Alle Level bis 43 wurden gelöst, 44 und 48 auch; 45 bis 47 brach der Prüfer nach etwa 15 Starts mit ein bis drei richtigen Teilen ab.

**Behoben**
- Hochkant nach dem Zurückdrehen: Das gedrängte Layout blieb stehen, weil mit der alten Bildhöhe gemessen wurde (Test).
- Zwei Tabs überschrieben sich gegenseitig die Sterne (Test).
- Drei Abkürzungen: Gegenlauf (ein Zahnrad), Zwei Kugeln (nur Ventilator), Stromausfall (zwei Teile, 203 von 4060 Aufbauten, jetzt 0). Fester Test für alle drei.
- Simsalabim: Ein einziges Pendel löste das Vier-Teile-Level. Zwei Wände schützen die erste Glocke (fester Test). Danach Suche mit halbem Raster über alle Level ab zwei Teilen: Zickzack, Mühlband, Pendeldomino und Steinfeder ebenfalls geschlossen, die übrigen waren dicht.
- Laufband-Einführung: Brett 20 px tiefer, verzeiht ein tief gelegtes Band.
- Lange Maschinen: Fips sagt, welches Teil so bleiben soll und wie viele noch fehlen (Test).
- Texte: „Zieh erst den Seilzug ins Bild“ statt „Häng auf“, „viel schwerer“ statt „zwölfmal“, Pausenfenster ohne falsche Zahl.
- Reihenfolge nach den Mittelwerten beider Runden.

**Verworfen (nachgestellt)**
- Eisenkugel falle durch den Seilzug-Balken: Der Balken liegt hinter der Schale, die Kugel landet in der Schale und zieht sie nach unten.
- Kugel hänge auf der Rampenkante: Die Rampe steht höher als das Band, der Stoß ist richtig, und Fips nennt die Lösung.
- Rohr in 45°-Schritten, Fips räumt ein falsches Teil nach Ankündigung weg, zwei Sterne trotz Tipps, Hilfe-Fenster über dem Kreis: so gewollt.
- „Sechsmal nach links“ bei der Rampe: -165° ist dasselbe wie 15°.

### Prüfrunde 3 (neun neue Prüfer)
Gestaltung 8, Technik 8, Didaktik/Physik 6, Kind 1–12: 6, 13–22: 6, 23–32: 6, 33–40: 7, 41–44: 7, 45–48: 7. Alle Level von den Prüfern selbst gelöst, keins aufgegeben.
Hinweis: Die zwei Prüfer für 41–48 liefen mit einem größeren Modell als anfangs vereinbart. Der Auftraggeber hat das danach freigegeben, ihre Punktzahlen zählen also.

**Behoben**
- Reihenfolge ab Level 11 nach der Schwierigkeit, die die Prüfer beim Spielen vergeben haben (Seilzug, Zickzack, Kerzen, Eis für Fips weiter vorn).
- Hilfe „Sofort“: Der automatische Tipp blieb aus, wenn ein Teil saß und das Kind nur wiederholte (Test).
- Hilfe „Erst später“: mittlere Stufe ergänzt, bei Dominosteinen passende Beobachtung (Test).
- Hängt eine Kugel an der Kante eines höheren Teils, nennt Fips die Ursache (Tests).
- „Es fehlen noch … Teile“ zählt nur, wenn keine weiteren eigenen Teile im Bild sind.
- Eine Glocke klingelt, der Ballon klemmt: Fips spricht vom Ballon (Test).
- Feuerwerk, Kugelbahn, die Glocken in finale3 und das Finale gingen mit weniger Teilen. Geschlossen (Test). Gefunden mit einer neuen Suche: Teile der Musterlösung festhalten, überall ein weiteres probieren.
- Zwei Kugeln: Die Wippe hatte nur 25 Pixel Spielraum, jetzt 45 (Test).
- Zwei Tabs mit derselben Aufgabe: Teile gehen nicht mehr verloren (Test).
- Level 45 nennt sich nicht mehr „Meisterstück“. Erklärung bei zwei Glocken berichtigt.

**Verworfen**
- „Kein Pausenvorschlag nach fünf Leveln“: Er kommt beim Drücken auf „Weiter“. Die Prüfer hatten die Level direkt angewählt (Browsertest vorhanden).
- „Drehknopf fehlt nach dem Ablegen“: nachgestellt, er ist sofort da. Nur nach einem Start muss man das Teil antippen.
- „Leerer Name bei Deine Maschinen“: wird abgewiesen.
- „Sackgasse beim Seilzug“: Der Hinweis stimmt, das Kippen gehört zur Lösung.
- Spielfeld hochkant klein: nutzt schon die volle Breite, dafür gibt es den Hinweis zum Drehen.
- Feuerwerk ist noch an wenigen einzelnen Stellen mit zwei Teilen möglich. Das bleibt als eigener Weg erlaubt.

### Prüfrunde 4 (neun neue Prüfer, letzte Runde nach Absprache)
Technik 8, Gestaltung 8, Didaktik/Physik 7, Kind 1–10: 6, 11–20: 5, 21–30: 6, 31–40: ohne Zahl, 41–44: 6, 45–48: 4.
Ungelöst blieben beim Prüfer 37 und 38 (alte Zählung: schwerhebt, zweiwinde) sowie 47 und 48. 40 wurde nur angespielt.

**Behoben**
- Sackgasse: Teil genau im Kreis, Fips lobt, und es klappt trotzdem nicht, weil das andere Teil ein paar Pixel daneben steht. Jetzt rückt Fips beim letzten Teil alle richtigen Teile genau hin (Test).
- Zwei Ventilatoren: Genau unter der Kugel gewann der Ventilator nie. Wand und Glocke versetzt, jetzt klappen 33 von 36 naheliegenden Aufbauten, einer allein reicht weiterhin nicht (Tests).
- „Erst später“ nennt die Richtung erst beim zweiten knappen Fehlversuch (Test).
- Der Tipp nennt den Grund auch, wenn das Teil schon im Bild liegt.
- Nimmt Fips ein störendes Teil weg, sagt er, wie man es zurückholt.
- Finale: Fehlt nur der Ballon, spricht Fips nicht mehr von der Eisenkugel (Test).
- Reihenfolge nach den Werten aus Runde 3 und 4: Zahnrad früher, Eisbahn vor Seilzug, Kerzen und Zwei Kugeln weiter hinten.

**Verworfen**
- „Eisenkugel fällt durch die Schale“: Sie drückt die Schale nach unten. Nach dem Lauf steht der Seilzug wieder am Anfang, nur der rote Endpunkt bleibt unten.
- „Gleicher Aufbau, anderes Ergebnis“ in Kerzen: Es lag eine zusätzliche Rampe im Weg.
- „Start reagiert beim Hämmern nicht“: gewollt, schnelle Tipps zählen einmal.
- Wippe waagrecht stellen: Sie muss schräg stehen, damit eine Seite oben ist.
- Zwei Sterne trotz Tipps: so gewollt, nur „Ja, hilf mir“ kostet einen Stern.

**Offen**
- Die letzten vier Level sind sehr schwer. Ob sie für Kinder zu schwer sind, muss ein echtes Kind zeigen.
- Nicht getestet: echte Handys und Tablets, echte Kinder, der Klang der Vorlesestimme.
- In den Leveln mit zwei Teilen ähneln sich einige Ideen. Nächster Ausbau eher neue Aufgabenarten als noch mehr Level.

## Ausbau „Album“ (24.12.2026)
Jede geschaffte Mission klebt als Bild im Album, eine Seite je Kapitel. Volle Seiten bekommen einen Goldrand, und alle Bilder bewegen sich. Antippen zeigt das Bild groß, dazu die eigene Maschine des Kindes und den Erklärsatz. Gespeichert unter `gesehen` und `siege` im selben Spielstand.

**Annahmen:** Alte Spielstände zeigen ihre Bilder sofort, aber nicht als „neu“. Fehlt dort die gespeicherte Siegmaschine, zählt der letzte Bau, wenn er klappt, sonst erscheint nur die Aufgabe.

**Eine Prüfrunde (Kind, Technik, Gestaltung), behoben:**
- Vorlesen blieb nach „Weiter“ und „Hin da!“ stumm (bestand schon vorher, Test).
- Übersicht ragte auf Handys unter 376 px Breite über den Rand (bestand schon vorher, Test).
- Erklärsatz ohne Maschine daneben: Jetzt klebt die eigene Maschine dabei. Wer anders gebaut hat, bekommt den passenden Satz (Test).
- Album öffnete auf einer leeren Seite, neues Bild lag unter dem Rand, Lautsprecher verdeckte Text.
- „Neues Bild in deinem Album!“ führt jetzt direkt dorthin. Gesperrte Plätze führen zur nächsten Mission.
- Pause nach fünf Missionen kommt auch auf dem Weg ins Album. Zwei Tabs, Escape, Tastenkürzel und reduzierte Bewegung berichtigt.

**Verworfen:** Konfetti fällt kurz über das Album (stört nicht). Erklärsätze kürzen (gleicher Text wie nach dem Sieg, wird vorgelesen).

## Ausbau „Forscherlabor“ (24.12.2026)
Drei freiwillige Versuche: „Hoch hinaus“ (Rampe schubst Kiste), „Kugelrennen“ und „Zahnrad-Kette“. Aufbau wählen, vermuten, zuschauen. Sind alle drei Aufbauten ausprobiert, gibt es einen Forscher-Sticker auf einer sechsten Albumseite. Offen nach 3, 6 und 9 gelösten Missionen. Es unterbricht das Spiel nie, im Siegfenster steht nur einmal ein Hinweis. Gespeichert unter `labor` im selben Spielstand.

**Annahmen:** Falsch geraten ist kein Fehler, der Sticker zählt nur das Ausprobieren. Die Antwort anzutippen startet den Versuch, ein eigener Startknopf entfällt.

**Eine Prüfrunde (Kind, Technik, Didaktik mit Gestaltung), behoben:**
- Rampenversuch erklärte die Steigung, tatsächlich zählt die Starthöhe. Aufbau und Sätze auf „niedrig, mittel, hoch“ umgestellt.
- Die Siegerkugel rollte aus dem Bild. Jetzt bleiben beide im Ziel stehen (Test).
- Merksätze zu Rennen und Zahnrädern waren zu allgemein.
- Fähnchen verdeckten sich, Schrift im Bild war auf Handys zu klein, der nächste Aufbau pulsierte nicht.
- „Sticker holen!“ blieb während eines Laufs sichtbar, Tastaturfokus ging verloren.

**Offen:** Bei 568×320 muss man nach dem Lauf etwas scrollen. Ob das Labor Kindern Spaß macht, muss ein echtes Kind zeigen, davon hängen weitere Versuche ab.

## Ausbau „Konfetti-Kanone“ (24.12.2026)
Neues Teil mit geladener Kugel: Stößt etwas gegen einen der beiden roten Knöpfe am Sockel, fliegt sie heraus. Drei Stärken, Drehung bis 75° zu jeder Seite, gepunktete Flugbahn beim Zielen. Dazu Kapitel 3 „Die Konfetti-Kanone“ mit fünf Leveln (Platz 21 bis 25) und fünf neuen Missionsbildern, jetzt 53 Level. Auch im freien Bauen.

**Annahmen:** Der Knopf sitzt fest am Sockel, sonst käme bei steilem Rohr nichts an ihn heran. In alten Leveln gibt es die Kanone nicht, sie würde vieles zu leicht machen. Wer alte Level schon gelöst hat, behält alles, die neuen sind einfach die nächsten offenen.

**Eine Prüfrunde (Kind, Technik, Gestaltung mit Didaktik), behoben:**
- Eigene Kugel fiel durch die Kanone, wenn sie dicht vor der Mündung abprallte. Jetzt rutscht sie ins Rohr zurück (Test).
- Vorschau kannte die Decke bei Ballons nicht und endete am Seilzug-Balken (Test).
- Aufträge zählten eine nie abgeschossene Kugel mit (Test).
- „Zurück“ stand während des Laufs in Spiegelschrift. Der Fehler war seit dem Album live (Test).
- Rote Knöpfe waren schwer zu erkennen, die geladene Kugel sah selbst wie ein Knopf aus. Stärke jetzt als Balken statt als Sterne.
- Bedienknöpfe lagen auf der Kanone oder sprangen beim Zielen (Test).
- Fips sagt nach einem Fehlschuss, dass es ums Zielen geht. Erklärsätze genauer, Leuchtturm-Mission (gab es schon) gegen ein Ufo getauscht.

**Offen:** Von Level 23 zu 24 wird es spürbar schwerer. Eine fest hängende Kanone hat keinen sichtbaren Halter, so wie die anderen Teile auch.

## Ausbau „Wasser und Licht“ (24.12.2026)
Acht neue Teile. Wasser: Wassertank (Stoß gegen einen roten Knopf öffnet den Hahn), Schlauch, Becken (was leichter ist als Wasser, schwimmt auf), Eimer (wird voll schwer). Licht: Laser (Stoß schaltet ihn ein), Spiegel, Lichttür (öffnet, wenn der Strahl ihr Auge trifft), Ballonkugel (der Ballon platzt, die Kugel fällt). Rampen wirken als Rinne, das Mühlrad läuft auch mit Wasser. Dazu Kapitel 4 „Wasser marsch!“ (Platz 26 bis 32), Kapitel 5 „Licht und Spiegel“ (33 bis 37) und „Das Wunderwerk“ (58), jetzt 66 Level und 13 neue Missionsbilder. Im freien Bauen liegt der Vorrat in den Gruppen Rollen, Schubsen, Wasser und Licht, dazu zwei neue Aufträge.

**Annahmen:** Gerechnet wird mit Wasserstand und Weg des Strahls, nicht mit Tropfen (Rechenzeit auf dem Handy). Ein Tank läuft 6,5 Sekunden. Der Schlauch hat eine feste Form, man legt ihn wie ein Teil hin und kippt ihn. Rote Punkte zeigen den Laserweg schon beim Bauen, blaue nach dem Lauf den Weg des Wassers. Tür und Ballon bleiben offen und geplatzt.

**Eine Prüfrunde (Kind, Technik, Gestaltung mit Didaktik, Abfolge), behoben:**
- „Wasser marsch!“ und „Der schwere Eimer“ gingen ganz ohne Wasser. Bretter ergänzt, danach auf dem Raster kein Treffer ohne Wasser oder Licht (Test).
- Der Schlauch stand fest in einem Level, bevor er vorgestellt wurde. Reihenfolge getauscht (Test).
- Fips nannte bei Wasser und Licht oft die falsche Ursache. Jetzt nennt er das erste unterbrochene Glied der Kette. Nur in diesen Leveln, sonst verrät er anfangs weiterhin nichts.
- Laser strahlte durch ein Teil auf seiner Mündung, die Tür öffnete auch beim Treffer aufs Türblatt, ein Eimer im Becken blieb leer (Tests).
- Hinweis zu echten Lasern steht jetzt vor dem ersten Laser-Level. Erklärsätze zu Lichtsensor und Sehrohr berichtigt.
- Lichttür-Level toleranter, Auge der Tür schläft sichtbar, Wasser prallt am Mühlrad ab, Wunderwerk sieht anders aus als das Level davor.
- „Über die hohe Wand“ (altes Level) ging mit einem Teil, Brett ergänzt (Test).

**Offen:** Im freien Bauen blättert man bis zur Gruppe Licht, auf kleinen Handys mit fünf Tipps. Neun offene Tanks auf einmal rechnen auf dem Handy spürbar. Spiegel-Level verlangen genaues Zielen, die roten Punkte helfen dabei. Mit echten Kindern noch nicht getestet.

## Version, Entwicklermodus und Spiegelhilfe (24.12.2026)
- **Version** steht unten in den Einstellungen (Zahnrad), gleich wie in der App (Test). Bei neuer Fassung `VERSION` in `js/tueftel-spiel.js` und `APP_VERSION` in `js/app.js` erhöhen.
- **Entwicklermodus:** Fünfmal schnell auf die Version tippen öffnet alle Level und zeigt eine Auswahlliste mit „Öffnen“. Er bleibt gespeichert, bis man ihn dort ausschaltet. Gelöste Level zählen ganz normal.
- **Spiegel leichter:** Er rückt nahe am Strahl von selbst mit der Mitte darauf, dreht in 45°-Schritten und richtet sich bis zu 22° fein aus, wenn er so ein Ziel trifft. Der Laser richtet sich genauso aus. Am Ziel erscheint ein Haken. Die Reflexion bleibt echt. Im ersten Spiegel-Level gewinnen jetzt 1,9 % statt 0,11 % der Stellungen auf dem Raster, eine Abkürzung mit nur einem Spiegel gibt es nirgends.

**Annahmen:** Keine Rechenaufgabe für Erwachsene vor dem Entwicklermodus, weil er nichts löscht. Das Forscherlabor öffnet er nicht. Keine eigene Prüfrunde, weil der Umfang klein ist.

## Ausbau „Strom“: 20 Level, sechs neue Teile (24.12.2026)
**Idee:** Strom verbindet Mechanik, Wasser und Licht. Jedes Teil ist eine Energieumwandlung, dazu passen die Warum-Texte.
- **Batterie** (Knopf, 8 s Ladung), **Kabelrolle** (verlängert), **Motor** (angetriebenes Zahnrad, zwei Richtungen), **Fahrstuhl** (fährt 200 px hoch, wirft oben zur Seite ab), **Solarzelle** (Laser macht Strom), **Dynamo** (Zahnrad, liefert nur beim Drehen).
- **Kabel** spannen sich von selbst bis 240 px von Mitte zu Mitte. Ein Kreis zeigt die Reichweite, solange ein Strom-Teil gezogen oder gewählt ist. Strom zündet auch Kanone, Wassertank und Laser.
- **Level:** Kapitel „Strom an!“ (50 bis 59), die ersten sieben mit je einem Teil, danach zwei. Kapitel „Das große Kraftwerk“ (77 bis 86) mit drei bis fünf Teilen. Zwei Aufträge im freien Bauen.

**Annahmen:** Kabel gehen durch Wände, damit die Regel einfach bleibt. Plus und Minus sowie Kurzschluss gibt es nicht. Ein Dynamo, den ein Motor mitdreht, liefert nur, wenn dessen Strom letztlich aus Batterie, Wasser oder Licht kommt. Sonst entstünde ein Perpetuum mobile, auch über zwei Netze. Dreht sich nur noch der Motor, endet der Lauf nach 2,5 s Ruhe. Sicherheitshinweis zu Steckdosen in der ersten Strom-Mission. Der Rang rechnet jetzt mit 172 Sternen, er kann daher bei alten Spielständen eine Stufe sinken.

**Prüfrunde (3 Prüfer: Kind und Lehrkraft, Technik, Bedienung). Behoben:**
- Abkürzungen in „Kraft auf Umwegen“, „Der lange Anlauf“, „Energie auf Reisen“ und „Das große Kraftwerk“ (Wand vor dem Mühlrad, größere Abstände, zwei Zahnräder statt Motor).
- Perpetuum mobile über zwei Netze, Glocke im Fahrstuhlschacht schoss die Kugel weg.
- Fips nannte bei Kanone und Laser ohne Strom den Knopf als Ursache und schickte beim Zahnrad die Kugel dorthin.
- Fahrstuhl im Vorrat kaum zu erkennen, Griffe zu weit vom Teil, neun Texte.
- Strom-Kapitel hinter „Große Abenteuer“, damit bis zum Kraftwerk nicht 29 Level liegen.

**Offen:** Mühlrad verdeckt teils die Pfeile am Motor davor. Auf 568 x 320 px machen lange Aufgaben das Spielfeld kleiner. „Seifenblasenmaschine“ ragt in der Übersicht etwas über die Karte.

Alle sechs Testgruppen grün, zusammen 732 Tests.

## Größeres, ruhigeres Spielfeld (24.12.2026)
Rückmeldung aus dem Spiel: Die Werkzeuge im Hintergrund stören, das Feld ist auf kleinen Handys zu klein, das Missionsbild nimmt Platz weg.
- **Messung:** Auf 640 x 360 und 667 x 375 begrenzten die zwei Knopfspalten die Breite. `schmal()` erkennt das, `ordne()` rückt dann alles nach links (Klasse `schlank`). Feldbreite 640 x 360: 412 auf bis zu 524 px, freies Bauen 318 auf 438 px. Bei 844 x 390 begrenzt die Höhe, dort bleibt die Anordnung.
- **Missionsbild:** `maleMission()` zeichnet es nur noch nach dem Klingeln. Die Lage aus der Leveldatei gilt weiter für die Bilder im Album.
- **Vollbild:** nur bei Touch und wenn der Browser es kann, also nicht auf dem iPhone. Dort hilft „Zum Home-Bildschirm“.

**Annahmen:** Keine eigene Prüfrunde, weil nur Anordnung und Kulisse betroffen sind. Alle Tests laufen.
