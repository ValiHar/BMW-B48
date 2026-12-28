# Herkunft der Katalogdaten

Stand der Prüfung vom 28. Dezember 2026 für den BMW X1 xDrive23i (U11, 61EE). Geprüft wurden die bereitgestellten Ausgangslisten, die Tabellen im Repository, die daraus erzeugten Berichte und die im 3D-Modell enthaltenen Katalogangaben.

**Eine Erlaubnis zur freien Weitergabe der übernommenen Katalogdaten ist in den geprüften Unterlagen nicht dokumentiert.** Die [MIT-Lizenz](../LICENSE) gilt für den eigenen Code und die selbst erstellten Projektinhalte. Rechte Dritter bleiben unberührt.

## Quellen und Abgleich

| Bestand | Herkunft | Verwendung |
| --- | --- | --- |
| [Motor](../assets/catalog.tsv) | 490 Einträge aus `BMW_X1_23i_2025_B48A20P_parts.xlsx` einschließlich zehn Einträgen für Verbrauchsmittel. Der Tafelindex verweist auf 47 Tafeln bei RealOEM. Weitere 46 Einträge stammen aus dem Händlerkatalog BMW Sklep. | [Prüfbericht Motor](parts.csv) mit Quelle und Zeilennummer. Die [Quellverweise](../src/catalog/catalogueSources.ts) sind von den Zeichnungslinks des Viewers getrennt. |
| [Fahrzeugsysteme](../assets/systems.tsv) | 2.763 Einträge aus zehn CSV-Dateien in `BMW_X1_2025_10_systems_CSV`. Die Quelldateien nennen für 1.807 Zeilen den Händlerkatalog `czesci.bmwsklep.pl`, für 814 RealOEM und für 142 die Motorliste. | [Prüfbericht Fahrzeug](systems.csv) mit 253 Tafeln. System und Zeilennummer ermöglichen den Abgleich mit den Eingabedateien. |
| [Viewer](../src/catalog/) | Dem Modell zugeordnete Auswahl aus den Listen mit 959 suchbaren BMW-Nummern und 900 Positionen auf 126 Tafeln. | Die [HTML-Datei](../dist/index.html) und der Offline-Download enthalten diese Angaben. |

Bei den 490 Motorzeilen stimmen Tafeln und Mengen mit dem Eingabeblatt überein. Die Referenztabelle vereinheitlicht 19 Positionsangaben von `--` zu `–` und lässt in Zeile 130 das Nummernfeld für „Not sold separately“ leer. Bei den zehn Fahrzeuglisten stimmen Tafel, Teilenummer, Position, Menge, Bezeichnung und Ausstattung für alle 2.763 Zeilen mit der Referenztabelle überein.

Die Fahrzeugtabelle übernimmt die ursprünglichen Quellspalten nicht. Das [Prüfskript](../scripts/systems.ts) erzeugt für jede Zeile unter „Quelltafel“ einen RealOEM-Link. Diese Links zeigen die jeweilige Tafel an. Die Herkunft der einzelnen Zeile lässt sich daraus allein nicht bestimmen. Der Wechsel zu deutschsprachigen [Zeichnungslinks](../src/catalog/references.ts) im Viewer ändert die Datenquellen ebenfalls nicht.

Im geprüften Projekt sind die Zeichnungen und Vergleichsfotos extern verlinkt. Die Bilder in diesem Verzeichnis zeigen das 3D-Modell. Die ursprüngliche Arbeitsmappe, die zehn Eingabe-CSV-Dateien und gespeicherte Katalogseiten sind im Repository nicht enthalten.

## Offene Fragen zur Weitergabe

Für die übernommenen Beschreibungen, Übersetzungen sowie die Auswahl und Zusammenstellung der Daten sind mögliche Urheber- und Datenbankrechte zu klären. Die Prüfung trifft keine Aussage zum Schutz einzelner Teilenummern oder technischer Fakten.

Vor einer Freigabe der Katalogdaten zur freien Nachnutzung sollten die jeweiligen Rechteinhaber und Nutzungsbedingungen dokumentiert werden. Offen ist insbesondere, in welchem Umfang Entnahme, Bearbeitung und Weitergabe in den Tabellen, im öffentlichen Viewer und im Offline-Download sowie die kommerzielle Nachnutzung erlaubt sind. Die Prüfung hat die Tabellen und Berichte unverändert gelassen.
