# Die Zelle

## Neugestaltung mit Schnittpräparaten · 21.12.2026

Der Lernweg führt über Aufbau, Vergleich, Lichtversuch, Vesikeltransport und Vakuole zu „Größe und Form“. In den Gesamtpräparaten sind zehn pflanzliche und acht tierische Strukturen über Bild und Namensauswahl erreichbar. Zellgrenze, Zellkern, Chloroplast und Mitochondrium besitzen jeweils ein Detailpräparat. Die ATP-Synthase ist eine optionale Vertiefung zum Mitochondrium. Alltagsszenen und der Größenvergleich bleiben Teil des Modells. Seit 22.12.2026 ist es darstellend: Die Übungen „Bestandteil finden“ und „Tier oder Pflanze?“ und die Entscheidungskarten sind entfernt, die Stolpersteine stehen als Sachaussagen „Im Modell gezeigt“ mit Knopf zum Präparat. Die Aussage zum räumlichen Aufbau verwendet die sichtbare Schnitt- und Seitenfläche sowie das vorhandene Schnittschema.

### Bildherkunft

In Downloads lagen die neun Motive als JPEG vor. Die angefragten WebP-Dateien und die mit „(1)“ bezeichneten Fassungen waren dort und im Zellprojekt nicht vorhanden. Für Tierzelle, Zellkern, Mitochondrium und ATP-Synthase ist die Versionsidentität mit den angekündigten „(1)“-Dateien deshalb offen. Die vorhandenen JPEGs wurden nach Bildinhalt zugeordnet. Ihre Originaldateien blieben unverändert. `Zelle_I_high.jpeg` zeigt die hoch aufgerichtete Pflanze, daher ist `Zelle_I.jpeg` die Quelle des breiten Präparats.

| WebP in `assets/images/` | JPEG in Downloads, jeweils mit Präfix `Gemini_Generated_Image_` | Abmessungen |
| --- | --- | --- |
| `plant-cell.webp` | `Zelle_I.jpeg` | 1800 × 1200 |
| `animal-cell.webp` | `Zelle_I_Tier.jpeg` | 1800 × 1200 |
| `chloroplast.webp` | `Zelle_I_Chloropast.jpeg` | 1440 × 960 |
| `mitochondrion.webp` | `API Synthese_I.jpeg` | 1440 × 960 |
| `atp-synthase.webp` | `API Synthese_II.jpeg` | 1440 × 960 |
| `cell-boundary.webp` | `Zelle_I_Zellbegrenzung.jpeg` | 1440 × 960 |
| `nucleus.webp` | `Zelle_I_Zellkern.jpeg` | 1440 × 960 |
| `endomembrane-system.webp` | `Zelle_I_Funktionspräparat.jpeg` | 1560 × 1040 |
| `vacuole-comparison.webp` | `Gemini_Zelle_I_korrigiert.jpeg` | 1792 × 1008 |

Kopien erstellt mit `cwebp -q 85 -m 6 -resize <Breite> 0`. Die neun Dateien belegen zusammen rund 0,95 MiB. Beim ersten Aufruf fordert der Browser das Pflanzenpräparat mit 142 KiB an. Die weitere Bildauswahl wird bei Bedarf geladen. Bei einem Bildaustausch die Prozentanker in `modell.js` beziehungsweise `daten.js` am neuen Bild prüfen.

### Technik und Vorschau

Im Worktree `~/Projekte/_worktrees/zelle/codex` auf Branch `codex/zellpraeparate` startet `python3 -m http.server 8760 --bind 127.0.0.1` eine lokale Vorschau unter <http://127.0.0.1:8760/>. Die Anwendung verwendet statische HTML-, CSS- und JavaScript-Dateien mit relativen Quellen. Im Sammlungsbuild werden die im HTML deklarierten Bilder zusammen mit den anderen Dateien eingefügt und umbenannt.

`seite.js` steuert Stationen, Organellauswahl und Übungen. `modell.js` positioniert die Bildpunkte. `daten.js` enthält Fachtexte und Positionen der Detailpräparate. `versuch.js` speichert Lichtwechsel auf der Zeitachse und zeichnet den qualitativen Vorratsverlauf. `szenen.js` liefert die vorhandenen Alltagsschemata und Schnittbilder. Der Browser benötigt weder externe Schriften noch eine Renderingbibliothek.

### Abnahme

- Playwright-WebKit im Sammlungsbuild bei 820 × 1180 und 1180 × 820 mit simulierten Touch-Eingaben. In der laufenden Vergleichsansicht zwischen den Formaten gewechselt und die Auswahl erneut am Bild bedient. 390 × 844 mit aktivierter Einstellung für reduzierte Bewegung geprüft.
- Chromium bei 1440 × 900 unter dem Unterpfad `/zelle/` geprüft. Alle Bildpunkte und Detailansichten, direkter Rückweg, Vergleichsfilter, Lichtwechsel ohne Sprung im Zuckervorrat, Zeitsteuerung und Rücksetzen, alle fünf Transportschritte und drei Turgormarkierungen sowie beide Übungsformate getestet. Der erste Aufruf lud genau eine WebP-Datei. Die Browser meldeten keine JavaScript-Fehler.
- Bildschirmfotos in allen drei Touch-Größen visuell geprüft. Echter iPad-Hardwaretest steht aus. Die native Safari-Prüfung am Mac war über die verfügbare Fernsteuerung nicht möglich.
- Der isolierte Sammlungsbuild für `zelle` bundelt die statischen Dateien. Alle neun WebP-Dateien sind in der Ausgabe enthalten. Der Quellstand bleibt unter einem beliebigen Unterpfad lauffähig.

## Früherer Stand · Die Zelle als Karte

## Ziel

Ein eigenständiges Modell im NW-Modellbaukasten. Schülerinnen und Schüler der Sekundarstufe I erkunden den Aufbau von Tier- und Pflanzenzellen und entwickeln ein Grundverständnis ihrer Bestandteile und Funktionen.

## Inhalte und Design

Tier- und Pflanzenzelle als antippbare Schnittmodelle mit Aufgaben, Alltagsvergleichen und ihren Grenzen. Die Karte hebt gemeinsame und pflanzentypische Bestandteile sowie Energie, Bauplan und Transport hervor. Größenvergleich, Lernweg, Übungen und aufdeckbare Stolpersteine ergänzen das Modell. Die Bildsprache orientiert sich an einem gefärbten Mikroskoppräparat.

Grundlage sind [Projektprompt](https://github.com/hinnerk-1/nw-lernseiten/blob/main/bio-zelle.md) und [Designregeln](https://github.com/hinnerk-1/nw-lernseiten/blob/main/DESIGNREGELN.md).

## Stand

Statische Seite ohne Build: `index.html`, `style.css`, `seite.js` (Bedienung, Übungen, Stolpersteine), `modell.js` (three.js 0.160 von jsdelivr), `daten.js` (Fachtexte), `szenen.js` (Alltagsszenen und Erklärbilder als SVG), `versuch.js` (Versuch „Licht aus“). GitHub Pages veröffentlicht `main`: <https://hinnerk-1.github.io/zelle/>.

Umbau 11.12.2026 (Branch `claude/umbau`): Kein Website-Kopf mehr. Im Mittelpunkt steht ein räumliches, waagerecht aufgeschnittenes Zellmodell, das an ein gefärbtes Präparat erinnert (Eosin, Methylenblau, Hämatoxylin, Körnung, unscharfe Nachbarzellen). Gezeigt werden Membran mit Schnittkante, Zellwand, Kern mit Doppelhülle, Poren und Kernkörperchen, Mitochondrien mit Cristae, Chloroplasten mit Grana, Vakuole, raues und glattes ER, Golgi mit Bläschen, Ribosomen und Lysosomen. Beim Wechsel zwischen Tier- und Pflanzenzelle verformt sich die Hülle, Zellwand, Chloroplasten, Vakuole und Lysosomen fahren ein oder aus. Der Held füllt genau einen Bildschirm: links das Zellfeld, rechts das Seitenfeld mit allen Bedienelementen (Pflanze/Tier, Hervorheben, aufklappbare Bestandteil-Liste, Detail mit Aufgabe, Alltagsszene samt Schild und Grenze des Vergleichs). Am iPad hoch und am Handy steht das Zellfeld oben, darunter folgen Steuerung, Detail und Liste. Antippen zeigt den Namen als Etikett mit Führungslinie im Zellfeld, beim Darüberfahren mit der Maus als Vorschau. Gezoomt wird nicht, Drehen per Ziehen ist begrenzt. Außerdem gibt es Größenvergleich im gleichen Maßstab, Lernweg, Versuch, Üben („Bestandteil finden“ direkt im Modell, „Tier oder Pflanze?“) und Stolpersteine mit Erklärbild.

Offen: Auf echten Geräten (iPad, iPhone) Bildrate und Gesten prüfen. 

Feinschliff 11.12.2026 (Branch `claude/feinschliff`): Der Versuch „Licht aus“ ist im Präparat-Stil neu gezeichnet. Eine Lichtquelle mit Schein steht am Rand, Chloroplast und Mitochondrium sind fast räumlich gezeichnet, Zucker fließt als Teilchenstrom und ATP steigt auf. Darstellung, Steuerung und Erklärsatz stehen auf einem Bildschirm. Während einer Übung blendet das Seitenfeld Liste, Aufgabentext und Grenze aus. Aufgabe, Rückmeldung und Szene sind dann ohne Scrollen sichtbar, am Handy mit kleinerer Szene.

Prüfbericht 12.12.2026 (Branch `claude/pruefbericht`): Rückmeldung zur Tierzellform nennt jetzt Fasergerüst und Nachbarzellen statt nur die Membran. Der Zuckervorrat im Versuch springt beim Umschalten nicht mehr: Schaltpunkte werden gemerkt, der Vorrat läuft ab dem aktuellen Stand weiter (Start 6, Licht +4, Dunkel −5 je Versuchsdauer). In „Bestandteil finden“ bleibt die Namensliste als zweiter Antwortweg erreichbar (eingeklappt, ohne WebGL offen), mit denselben Antworten und Rückmeldungen; ohne WebGL startet das Modell gar nicht erst und das leere Zellfeld schrumpft. Stolperstein Mitochondrien bezieht sich auf die grüne Blattzelle und fragt nach Wurzelzellen; Chloroplasten tragen den Hinweis „Nur in grünen Pflanzenzellen“. Vakuolen-Grenze nennt die Membran zwischen Vakuole und Wand. Der Zähler zählt eine Aufgabe erst bei der ersten Antwort und wertet nur Treffer im ersten Versuch; spätere Treffer heißen „Richtig – im zweiten Versuch“.

Nachbesserung 12.12.2026 (`main`): Im Übungsmodus „Bestandteil finden“ wird die Hover-Vorschau im 3D-Modell bis zur Lösung unterdrückt (`setUebung`). Das Stolperstein-Erklärbild „Zellwand vs. Zellmembran“ führt beide Stoffaustausch-Pfeile sauber durch Wand und Membran ohne Textschnitt. Wiederholtes Anklicken desselben falschen Bestandteils zählt nicht mehrfach, erneutes Klicken auf die Übungsknöpfe setzt offene Aufgaben nicht zurück und schaltet gelöste weiter; der Tastaturfokus wechselt beim Start und nach „Nächste Aufgabe“ auf `#a-frage`. Ab ≤ 640 px gilt `text-wrap: wrap`; Kontraste von `--eosin` und `--gruen` liegen sicher ≥ 4,5:1; der WebGL-Fallback schrumpft auch am Desktop; der iOS-Doppeltipp-Fänger prüft < 10 px Bewegung und klickt das nächste interaktive Element.

## Geprüft

Prüfbericht 12.12.2026: Chrome ohne Anzeige (Playwright, SwiftShader) bei 1280 × 800, 1180 × 820, 820 × 1180 und 390 × 844, jeweils mit und ohne WebGL (`--disable-webgl`): Übung per Tastatur über die Liste, falsche und richtige Antwort, Zähler 0 / 1 nach Treffer im zweiten Versuch, Versuch bei 50 % umgeschaltet ohne Sprung, Zurückspulen zeigt wieder „Licht an“. Keine Seitenfehler; offen bleibt nur die fehlende `favicon.ico` (404) am Rechner.


Bildschirmfotos in Chrome ohne Anzeige mit WebGL (SwiftShader): 390 × 844, 820 × 1180 und 1180 × 820, außerdem die ganze Seite bei 390 und 1180 px, Etikett und Szene mit gewähltem Bestandteil ohne Scrollen sichtbar, Übung „Bestandteil finden“ mit falscher Antwort, Tier/Pflanze-Wechsel und aufgedeckte Stolpersteine. Laufende Übung und Versuch bei 1180 × 820, 820 × 1180 und 390 × 844 geprüft. Gewählte Knöpfe haben einen Kontrast von 6,8:1. Die Seite meldete keine Fehler. Für die Weiterarbeit pro Assistent einen getrennten Worktree und einen Aufgabenbranch verwenden, siehe `AGENTS.md`.

## Browser-Icon

Der Seitentitel im Browser-Tab hat ein eigenes PNG-Favicon. Das Icon wurde bei 16 Pixeln visuell geprüft. Der relative Pfad und die PNG-Datei wurden im lokalen Stand geprüft.

## Bildkorrektur vom 22.12.2026

Z3 umgesetzt. Die Markierungen folgen der neuen Vergleichsillustration, der obere Ausstrompfeil reicht über die Zellwand hinaus. Alle sechs Entscheidungskarten bleiben erhalten. WebKit mit Touch bei 390 × 844, 820 × 1180 und 1180 × 820 geprüft. Kein Gerätetest.
