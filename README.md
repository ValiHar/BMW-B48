# BMW B48 · Interaktive Explosionsansicht

BMW X1 xDrive23i (U11) · Three.js · Version 2

## Direkt auf deinem Webspace nutzen

1. Entpacke die ZIP-Datei und öffne den Ordner `BMW-B48`.
2. Öffne `dist/index.html` in einem aktuellen Browser, um die Seite lokal anzusehen.
3. Lade für die Veröffentlichung **nur den Inhalt von `dist`** in das gewünschte Webverzeichnis hoch. In dieser Version ist das genau eine Datei namens `index.html`. Falls dort bereits eine Startseite liegt, verwende einen eigenen Unterordner, zum Beispiel `motor`.
4. Rufe die Seite über deine Domain auf, etwa unter `https://deine-domain.de/motor/index.html`.

Der Webserver muss nur statische HTML-Dateien ausliefern. Wenn dein Hoster ein Veröffentlichungsverzeichnis abfragt, wähle `dist` relativ zum entpackten Projektordner. Die fertige Seite benötigt keinen Build-Schritt auf dem Server. Die bisherige private Zugriffsregel gilt auf deinem eigenen Webspace nicht automatisch.

Skripte, Styles, Schrift und 3D-Geometrie sind in die HTML-Datei eingebettet. Nur die verlinkten externen BMW-Informationen und Teilezeichnungen benötigen eine Internetverbindung. Falls dein Server eine eigene Content Security Policy verwendet, müssen die eingebetteten Skripte, Inline-Styles und die eingebettete Schrift darin zulässig sein.

## Quellcode bearbeiten

- `src/page.html` enthält die HTML-Vorlage und das CSS.
- `src/app.js`, `src/renderer.js`, `src/motion.js` und `src/info.js` steuern Bedienung, Darstellung, Bewegungen und Texte.
- `src/model.js`, `src/top.js`, `src/rotating.js`, `src/castings.js`, `src/air.js`, `src/outer.js` und `src/electrics.js` erzeugen die Bauteile.
- `src/geometry.mjs`, `src/bake.cpp` und `src/build.mjs` erzeugen die Modelldaten, die vorberechnete Verschattung und die fertige Seite.
- `src/verify.mjs` prüft die Geometrie und die Animation.
- `geometry.gz` enthält den vorberechneten Geometriestand der mitgelieferten Seite.
- `export.mjs` übernimmt den Build aus dem Originalprojekt unter `src` und kopiert die fertige HTML-Datei nach `dist`.
- `Lizenzen` enthält die Hinweise zu Three.js, Inter und esbuild.

Die Dateien unter `src` stammen unverändert aus dem Projekt. Git-Verlauf und anbieterspezifische Hosting-Einstellungen sind nicht Bestandteil des Exports. Der Code der Anwendung und die für den Browser benötigten Bibliotheken sind auch in der fertigen Seite enthalten. Für die Entwicklung installiert npm die Abhängigkeiten über die mitgelieferte Sperrdatei.

## Optional neu bauen

Führe die folgenden Befehle im Ordner `BMW-B48` aus. Die Entwicklungsumgebung verwendet Node.js 24 und npm. Für die erste Installation wird normalerweise ein Internetzugang benötigt.

```sh
npm ci
npm test
npm run build:fast
```

Der schnelle Build verwendet `geometry.gz`. Er eignet sich für Änderungen an Text, Design und Bedienung ohne Änderungen an der Geometrie oder der Reihenfolge der Baugruppen.

Wenn du Geometrie, Materialien oder die Reihenfolge der Baugruppen änderst, führe stattdessen den vollständigen Build aus. Dafür brauchst du zusätzlich eine C++-Umgebung mit `g++` und OpenMP. Getestet unter Linux.

```sh
npm run build
```

Beide Varianten schreiben `dist/index.html` neu. Der vollständige Build aktualisiert auch `geometry.gz` und erzeugt das lokale Hilfsprogramm `bake`. Für die Veröffentlichung reicht anschließend wieder die HTML-Datei aus `dist`.

## Aussagekraft des Modells

Das Modell ist eine eigenständige Rekonstruktion auf Basis von BMW-Daten und Teilezeichnungen. Verschiedene Konturen, Innenkanäle und Leitungswege sind angenähert. Die Animation dient der Veranschaulichung und ist keine Montageanleitung.
