# 29

Auf /29/ liegt die Auktion. Der Zeichentest liegt unter /29/zeichnen/, der frühere Plakat-Editor unter /29/plakat/ (Server in plakat/gas/).

## Dateien

- `index.html` Gästeseite. Aufruf mit `?g=CODE` aus dem QR-Code. Katalog, Einliefern, Meine Lose, Angabe «Was würden Sie zahlen?».
- `abend.html` Abendseite. Aufruf mit `?t=ADMIN-CODE`. Los für Los, Preis, Bieternummer, Zuschlag, Abrechnung. Taste S oder «Saal» zeigt nur Los und Preis.
- `gas/` Server (Google Apps Script), gebaut nach dem Muster von advent/gas.
- `config.js` Adresse der Web-App.
- `gasmock.js` lässt die Dateien aus gas/ im Browser laufen (Demobetrieb, Tests).

## Demobetrieb

Solange in `config.js` keine Adresse steht, läuft alles im Browser mit Platzhaltern. Daten bleiben im Browser.
Gäste: `?g=DEMO01` bis `?g=DEMO12`. Abend: `abend.html?t=DEMOADMIN`. Zurücksetzen: `&demo=neu` anhängen.

## Einrichten

1. Neues Google Sheet anlegen, dann Erweiterungen → Apps Script.
2. Die Dateien aus `gas/` als gleichnamige Skriptdateien anlegen. Unter Projekteinstellungen «appsscript.json im Editor anzeigen» einschalten und `gas/appsscript.json` einfügen.
3. Funktion `einrichten` ausführen und Zugriff erlauben. Das legt die Blätter, den Admin-Code und den Bilderordner an. Der Link zur Abendseite steht im Ausführungsprotokoll.
4. Bereitstellen → Neue Bereitstellung → Web-App. Ausführen als «Ich», Zugriff «Jeder». URL in `config.js` eintragen.
5. Im Blatt «Gaeste» in Spalte A die Namen eintragen, dann `codesErzeugen` ausführen. Spalte D enthält die Links für die QR-Codes, Spalte C die Bieternummern.

Nach jeder Änderung am Skript: Bereitstellen → Bereitstellungen verwalten → Stift → Version «Neue Version».

## Blätter

- Gaeste: Name, Code, Bieternummer, Link, Besuche.
- Lose: ein Los pro Zeile. Status «zurückgezogen» blendet es aus. Spalte «Reihenfolge» bestimmt die Folge am Abend (leer = nach Losnummer).
- Schaetzungen: was jeder Gast pro Los zahlen würde.
- Zuschlaege: Ergebnis am Abend.
- Einstellungen: «Einlieferung offen» und «Schätzung offen» (ja/nein) schliessen Katalog und Schätzung. «Schätzung ab»: ab so vielen Angaben erscheint eine Schätzung.

## Schätzung

Die mittlere Hälfte der Angaben (25. bis 75. Perzentil), auf runde Beträge gebracht. Eigene Lose kann man nicht schätzen. Rechnung in `gas/Schaetzung.gs`. Der Ausruf am Abend ist als Vorschlag die halbe untere Schätzung.
