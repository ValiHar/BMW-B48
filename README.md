# BMW B48 · Interaktive Explosionsansicht

[Motor ansehen](https://valihar.github.io/BMW-B48/) · [Motorkabelbaum](https://valihar.github.io/BMW-B48/#harness) · [Turbolader](https://valihar.github.io/BMW-B48/#turbo) · [Ventiltrieb](https://valihar.github.io/BMW-B48/#valves)

Ein interaktives Three.js-Modell des Vierzylinders im BMW X1 xDrive23i (U11). Die Übersicht zeigt 40 Baugruppen. Für 27 davon gibt es eine eigene Explosionsansicht. Insgesamt lassen sich 124 Teile oder Teilesätze einzeln auswählen.

[![BMW B48 in Einbaulage mit farblich markierten Kabelsträngen](docs/engine.jpg)](https://valihar.github.io/BMW-B48/)

## Bedienung

- Ziehen dreht den Motor, Umschaltziehen verschiebt ihn. Mausrad oder zwei Finger ändern die Vergrößerung.
- Der Schieberegler bewegt die aktive Ansicht zwischen eingebauter Lage und Explosionsansicht.
- Unter **Baugruppen** öffnet der Würfel die Einzelteile. Die Zahl daneben gibt an, wie viele Teile sich auswählen lassen.
- Das Steckersymbol öffnet den Kabelbaum direkt. Der Download speichert die komplette Anwendung als einzelne HTML-Datei.
- Ein Klick auf ein Teil zeigt Funktion, Tafel und Position. Der Link **Zeichnung** öffnet den passenden Katalog bei BMW Sklep. Die Tafelnummer führt zu RealOEM.

## Lokal starten

Öffne [dist/index.html](dist/index.html) im Browser. Die Datei enthält Modell, Skripte, Styles und Schrift. Nur die externen Quellen benötigen eine Internetverbindung.

Für Änderungen installierst du die Abhängigkeiten mit Node.js und npm im Projektordner.

```sh
npm ci
npm test
npm run build:fast
```

| Befehl | Verwendung | Ergebnis |
| --- | --- | --- |
| `npm run build:fast` | Bedienung, Beschriftungen, Farben oder Animation ändern | `dist/index.html` aus gespeicherter Geometrie |
| `npm run build:preview` | Neue Formen schnell ohne C++ und vorberechnete Verschattung prüfen | `.cache/preview/index.html` |
| `npm run build` | Geometrie, Materialreihenfolge oder Teileliste aktualisieren | `assets/geometry.gz`, `assets/layout.txt` und `dist/index.html` |
| `npm test` | Modell und Animation aus den Quellen prüfen | Prüfbericht im Terminal |

Der vollständige Build benötigt einen C++17-Compiler. Unter macOS verwendet das Skript Apple Clang und erkennt Homebrew-libomp automatisch. Ohne libomp funktioniert der Build dort seriell. Unter Linux wird OpenMP vorausgesetzt, mit `OPENMP=0 npm run build` lässt es sich abschalten. Über `CXX` kannst du den Compiler wählen.

## Wo ändere ich was?

| Aufgabe | Einstieg |
| --- | --- |
| Baugruppen, Texte und Beschriftungsanker | [assemblies.js](src/catalog/assemblies.js) |
| Einzelteile, Tafeln und Abstände in Detailansichten | [components.js](src/catalog/components.js) |
| Links zu den Zeichnungen | [references.js](src/catalog/references.js) |
| Gemeinsame Maße und Grundformen | [dimensions.js](src/model/dimensions.js), [primitives.js](src/model/primitives.js) |
| Block und Ölwanne | [castings.js](src/model/castings.js) |
| Kurbeltrieb, Ausgleichswellen und Ölpumpe | [crank](src/model/crank/) |
| Zylinderkopf, Zündung und Ventiltrieb | [head](src/model/head/) |
| Luft, Einspritzung und Turbo | [induction](src/model/induction/) |
| Steuertrieb, Kühlung, Filter und Anlasser | [accessories](src/model/accessories/) |
| Steuergerät, Sensoren, Stecker und Kabelwege | [electrical](src/model/electrical/) |
| Kamera, Animation, Interaktion und Oberfläche | [viewer](src/viewer/) |
| Geometrie komprimieren und HTML erzeugen | [scripts](scripts/) |

### Beispiel für eine Änderung am Kabelbaum

Die Ölstandsonde sitzt in [castings.js](src/model/castings.js). Dort legt `socket('level', …)` die Position und Richtung der Buchse relativ zur Sonde fest. In [routes.js](src/model/electrical/routes.js) übernimmt `mate(lower, 'level', …)` diese Lage für den Stecker und liefert den Endpunkt der Leitung. Wenn die Sonde versetzt wird, kontrolliere in der Vorschau auch die benachbarten Stützpunkte des Kabels.

Die Maße sind Millimeter. Die X-Achse folgt der Kurbelwelle zum Schwungrad, Y zeigt nach oben, die Einlassseite liegt bei positivem Z. Alle Teilmodelle entstehen in Einbaulage. Erst der Viewer verschiebt sie für die Explosionsansicht.

[Die Tests](tests/model.mjs) prüfen die Freiräume an 34 Bauteilachsen, die Ausrichtung der Steckverbindungen, die Zuordnung zum Katalog und den Geometrie-Decoder. Für jede Bewegungsbahn prüfen sie 101 Positionen. In der Standardperspektive kontrollieren sie außerdem die Abstände der projizierten Teile in den Detailansichten.

## Quellen und Grenzen

Die Maße und Formen basieren auf [BMW-Daten](https://www.press.bmwgroup.com/deutschland/article/attachment/T0393974DE/567408#page=3) und Teilezeichnungen der Variante [U11 23iX, 61EE](https://www.realoem.com/bmw/enUS/partgrp?id=61EE-EUR---U11-BMW-X1+23iX). Die Vergleichszeichnungen stammen aus den Bereichen [Motor](https://czesci.bmwsklep.pl/bmw-x1/u11-sav/x1-23ix-ece-neutralna/silnik), [Motorelektrik](https://czesci.bmwsklep.pl/bmw-x1/u11-sav/x1-23ix-ece-neutralna/silnik-elektryka) und [Kraftstoff und Luft](https://czesci.bmwsklep.pl/bmw-x1/u11-sav/x1-23ix-ece-neutralna/mieszanka-paliwowa). Die Zeichnungen sind extern verlinkt. Die Geometrie entsteht im Projekt aus eigenen 3D-Formen.

Die sechs Farben des Kabelbaums entsprechen den Positionen 01–06 der [Tafel 12_2916](https://czesci.bmwsklep.pl/bmw-x1/u11-sav/x1-23ix-ece-neutralna/silnik-elektryka/wiazka-przewodow-silnika-12_2916). Sie helfen beim Zuordnen der Stränge. Die tatsächlichen Kabelfarben, Leitungswege, Steckerbelegungen und Einbauorte lassen sich daraus nicht ableiten. Innenkonturen und Kleinteile sind vereinfacht. Baujahr und Ausstattung beeinflussen die Ausführung. Das Modell dient der Veranschaulichung und ist keine Montageanleitung.

## GitHub Pages

Der Quellcode liegt auf `main`. GitHub Pages liefert die Wurzel von `gh-pages` aus. Nach einem geprüften Build und einem Commit auf `main` veröffentlicht dieser Befehl ausschließlich den Inhalt von `dist`.

```sh
git subtree push --prefix dist origin gh-pages
```

Die Lizenzhinweise für Three.js, Inter und esbuild stehen in [Lizenzen](Lizenzen/).
