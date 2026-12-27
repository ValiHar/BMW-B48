# BMW B48 · Interaktive Explosionsansicht

[Motor ansehen](https://valihar.github.io/BMW-B48/) · [Kurbeltrieb bewegen](https://valihar.github.io/BMW-B48/#kurbeltrieb) · [Motorkabelbaum](https://valihar.github.io/BMW-B48/#harness) · [Schwungrad](https://valihar.github.io/BMW-B48/#flywheel) · [Abgasnachbehandlung](https://valihar.github.io/BMW-B48/#aftertreatment) · [Wärmemanagement](https://valihar.github.io/BMW-B48/#thermostat)

Ein interaktives Three.js-Modell des BMW B48A20P im X1 xDrive23i (U11, Europa, 61EE). Die Übersicht zeigt 41 Baugruppen. Für 37 davon gibt es eine eigene Explosionsansicht. Insgesamt lassen sich 192 Teile oder Teilesätze einzeln auswählen.

[![BMW B48 in Einbaulage mit farblich markierten Kabelsträngen](docs/engine.jpg)](https://valihar.github.io/BMW-B48/)

## Bedienung

- Ziehen dreht den Motor, Umschaltziehen verschiebt ihn. Mausrad oder zwei Finger ändern die Vergrößerung.
- Der Schieberegler bewegt die aktive Ansicht zwischen eingebauter Lage und Explosionsansicht.
- Das **Kolbensymbol** öffnet den Kurbeltrieb. Mit dem Regler lässt sich die Welle von 0 bis 360° drehen. Die Wiedergabe zeigt die Bewegung in Zeitlupe. Unter dem Regler steht der Weg der beiden Kolbenpaare ab dem oberen Totpunkt.
- Unter **Baugruppen** öffnet der Würfel die Einzelteile. Die Zahl daneben gibt an, wie viele Teile sich auswählen lassen.
- Die Suche findet Namen, Tafeln und Teilenummern. Gib zum Beispiel `11 22 8 507 622` ein und drücke die Eingabetaste. Im [Schwungrad](https://valihar.github.io/BMW-B48/#flywheel) leuchten die acht Schrauben M12 × 1,5 × 26 auf. **Einzeln ansehen** blendet die übrigen Teile aus.
- Das Steckersymbol öffnet den Kabelbaum direkt. Der Download speichert die komplette Anwendung als einzelne HTML-Datei.
- Ein Klick auf ein Teil zeigt Funktion, Tafel und Position. Der Link **Zeichnung** öffnet den passenden Katalog bei BMW Sklep. Die Tafelnummer führt zu RealOEM.

## Wie genau ist das Modell?

Der Katalog im Modell verknüpft 311 ausgewählte Positionen auf 47 Tafeln mit 328 verschiedenen BMW-Teilenummern. Eine Position kann mehrere Ausführungen enthalten, zum Beispiel je nach Bauzeit oder Lagerklasse. Umgekehrt umfasst ein Satz mit einer Nummer oft mehrere sichtbare Teile. Eine Bestellung erfordert die Prüfung am konkreten Fahrzeug.

Im [Kurbeltrieb](https://valihar.github.io/BMW-B48/#kurbeltrieb) berechnet der Viewer aus 94,6 mm Hub und [148,2 mm Pleuellänge](https://www.realoem.com/bmw/enUS/showparts?diagId=11_9055&id=61EE-EUR---U11-BMW-X1+23iX) die Lage der Kolbenbolzen und den Pleuelwinkel. Zylinder 1 und 4 laufen zusammen, 2 und 3 sind um 180° versetzt. Der Regler zeigt eine mechanische Umdrehung. Verbrennung und Ventilsteuerzeiten sind dabei ausgeblendet.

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
| Einzelteile, Tafeln und Abstände in Detailansichten | [components/](src/catalog/components/), nach Teilsystem gegliedert |
| Teilenummern, Mengen, Varianten und Suche | [oem.js](src/catalog/oem.js), [lookup.js](src/catalog/lookup.js) |
| Links zu den Zeichnungen | [references.js](src/catalog/references.js) |
| Gemeinsame Maße, Grundformen und Schrauben | [dimensions.js](src/model/dimensions.js), [primitives.js](src/model/primitives.js), [fasteners.js](src/model/fasteners.js) |
| Block und Ölwanne | [castings.js](src/model/castings.js) |
| Kurbeltrieb, Ausgleichswellen und Ölpumpe | [crank](src/model/crank/) |
| Zylinderkopf, Zündung und Ventiltrieb | [head](src/model/head/) |
| Luft, Einspritzung, Tankentlüftung, Turbo und Abgas | [induction](src/model/induction/) |
| Steuertrieb, Kühlung, Filter und Anlasser | [accessories](src/model/accessories/) |
| Steuergerät, Sensoren, Stecker und Kabelwege | [electrical](src/model/electrical/) |
| Bewegung von Kurbelwelle, Pleueln und Kolben | [crankMotion.js](src/viewer/crankMotion.js) |
| Kamera, Animation, Interaktion und Oberfläche | [viewer](src/viewer/) |
| Geometrie komprimieren und HTML erzeugen | [scripts](scripts/) |

### Beispiel für eine Änderung am Kabelbaum

Die Ölstandsonde sitzt in [castings.js](src/model/castings.js). Dort legt `socket('level', …)` die Position und Richtung der Buchse relativ zur Sonde fest. In [routes.js](src/model/electrical/routes.js) übernimmt `mate(lower, 'level', …)` diese Lage für den Stecker und liefert den Endpunkt der Leitung. Wenn die Sonde versetzt wird, kontrolliere in der Vorschau auch die benachbarten Stützpunkte des Kabels.

Die Maße sind Millimeter. Die X-Achse folgt der Kurbelwelle zum Schwungrad, Y zeigt nach oben, die Einlassseite liegt bei positivem Z. Alle Teilmodelle entstehen in Einbaulage. Erst der Viewer verschiebt sie für die Explosionsansicht.

[Die Modelltests](tests/model.mjs) prüfen die Freiräume an 43 Bauteilachsen und im Pumpenträger, die Ausrichtung von 44 Steckerpaaren und den Geometrie-Decoder. Für jede Explosionsbahn prüfen sie 101 Positionen. In der Standardperspektive kontrollieren sie außerdem die Abstände der projizierten Teile in den Detailansichten. Die [Katalogtests](tests/catalog.mjs) prüfen die Suche nach allen erfassten Teilenummern und ausgewählte Stückzahlen. Der [Bewegungstest](tests/crankMotion.mjs) kontrolliert bei jedem Grad die Lage von Hubzapfen und Kolbenbolzen.

## Quellen und Grenzen

Die Maße und Formen basieren auf [BMW-Daten](https://www.press.bmwgroup.com/deutschland/article/attachment/T0393974DE/567408#page=3) und Teilezeichnungen der Variante [U11 23iX, 61EE](https://www.realoem.com/bmw/enUS/partgrp?id=61EE-EUR---U11-BMW-X1+23iX). Die Vergleichszeichnungen stammen aus den Bereichen [Motor](https://czesci.bmwsklep.pl/bmw-x1/u11-sav/x1-23ix-ece-neutralna/silnik), [Motorelektrik](https://czesci.bmwsklep.pl/bmw-x1/u11-sav/x1-23ix-ece-neutralna/silnik-elektryka) und [Kraftstoff und Luft](https://czesci.bmwsklep.pl/bmw-x1/u11-sav/x1-23ix-ece-neutralna/mieszanka-paliwowa). Die Zeichnungen sind extern verlinkt. Die Geometrie entsteht im Projekt aus eigenen 3D-Formen.

Die sechs Farben des Kabelbaums entsprechen den Positionen 01–06 der [Tafel 12_2916](https://www.realoem.com/bmw/enUS/showparts?diagId=12_2916&id=61EE-EUR---U11-BMW-X1+23iX). Sie helfen beim Zuordnen der Stränge. Die tatsächlichen Kabelfarben, Leitungswege, Steckerbelegungen und Einbauorte lassen sich daraus nicht ableiten. Die freien Enden am Getriebestrang zeigen die Grenze des Modells. Der 48-V-Elektromotor sitzt im Doppelkupplungsgetriebe und ist hier nicht dargestellt.

Die Zeichnungen enthalten keine vollständigen Fertigungsmaße. Außenformen, Innenkonturen, Lochabstände und Leitungswege sind rekonstruiert. Die Explosionsbahnen dienen der Veranschaulichung. Das Modell ist keine Montageanleitung.

## GitHub Pages

Der Quellcode liegt auf `main`. GitHub Pages liefert die Wurzel von `gh-pages` aus. Nach einem geprüften Build und einem Commit auf `main` veröffentlicht dieser Befehl ausschließlich den Inhalt von `dist`.

```sh
git subtree push --prefix dist origin gh-pages
```

Die Lizenzhinweise für Three.js, Inter und esbuild stehen in [Lizenzen](Lizenzen/).
