# 29

Auf /29/ liegt die Auktion. Der Zeichentest liegt unter /29/zeichnen/, der frühere Plakat-Editor unter /29/plakat/ (Server in plakat/gas/).

## Dateien

- `index.html` Gästeseite. Aufruf mit `?g=CODE` aus dem QR-Code. Katalog mit Abteilungen, Einliefern (mit Freistellen), Meine Lose, Schätzung «Für dieses Los würde ich … Franken zahlen». Nach der Auktion (Einstellung «Ergebnisse zeigen») auch Käufe, Verkäufe und Zahlungshinweis.
- `abend.html` Admin. Aufruf mit `?t=ADMIN-CODE`. Ansichten: Abend (für den Beamer: nur Objekt, Preis und Gebote), Übersicht (Tastenhilfe, Einstellungen, Lose, Gäste), Abrechnung (bezahlt abhaken), Bieterkarten (A6 mit QR-Code, drucken), Katalog drucken.
- `auktion.css` Gestaltung. Farben stehen oben als Variablen (`--akzent`, `--tinte`, `--linie`, `--bildgrund`).
- `schrift/` Noto Serif Display und Inter (SIL Open Font License), auf der eigenen Seite, ohne Google.
- `freistellen.js` stellt Objekte im Foto frei, im Browser. Beim ersten Mal lädt das Gerät das Modell RMBG-1.4 (rund 44 MB, huggingface.co) und die Bibliothek transformers.js (cdn.jsdelivr.net). Das Foto verlässt das Gerät nicht. Das Modell ist für nichtkommerzielle Nutzung frei.
- `qrcode.js` QR-Codes (Kazuhiko Arase, MIT-Lizenz).

## Abend mit dem Nummernblock

| Taste | Wirkung |
|---|---|
| Nummer, Enter | Gebot dieser Bieternummer. Das erste Gebot gilt zum Ausruf, jedes weitere einen Schritt höher. |
| + | zum Ersten, zum Zweiten, beim dritten Mal Zuschlag. Ohne Gebot: unverkauft. |
| − | letzten Schritt zurück: Ergebnis, Hammer oder letztes Gebot. |
| * / | nächstes Los, voriges Los |
| , | Schritt wechseln: 5, 10, 20, 50, gestaffelt |
| Esc | Eingabe löschen |

Die Tasten werden über den Tastencode gelesen und gehen auch mit ausgeschaltetem NumLock. Der Stand wird laufend gespeichert; nach dem Neuladen geht es beim gleichen Los weiter.
Die Abendansicht zeigt links das Los (Bild, Titel, Schätzung, eingereichter Text), rechts Preis und Gebote, aber keine Bedienelemente. Lange Texte werden nach fünf Zeilen gekürzt. Unten rechts erscheinen nur die getippte Nummer und Fehler. Wird die Maus bewegt, erscheint oben rechts «Verwaltung».
- `gas/` Server (Google Apps Script), gebaut nach dem Muster von advent/gas.
- `config.js` Adresse der Web-App.
- `gasmock.js` lässt die Dateien aus gas/ im Browser laufen (Demobetrieb, Tests).

## Demobetrieb

Solange in `config.js` keine Adresse steht, läuft alles im Browser mit Platzhaltern. Daten bleiben im Browser.
Gäste: Codes `10001` bis `10012`, als Link `?g=10001` oder auf `simoschlumpf.ch/29/` eintippen. Abend: `abend.html?t=DEMOADMIN`. Zurücksetzen: `&demo=neu` anhängen. Zwei gleichzeitig offene Tabs überschreiben sich im Demobetrieb gegenseitig.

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
- Zuschlaege: Ergebnis am Abend, Spalte «Bezahlt».
- Einstellungen: «Einlieferung offen», «Schätzung offen», «Ergebnisse zeigen» (ja/nein, auch in der Übersicht umschaltbar). «Schätzung ab»: ab so vielen Angaben erscheint eine Schätzung. «Zahlungshinweis»: Text unter der Rechnung der Gäste.

## Schätzung

Die mittlere Hälfte der Angaben (25. bis 75. Perzentil), auf runde Beträge gebracht. Eigene Lose kann man nicht schätzen. Rechnung in `gas/Schaetzung.gs`. Der Ausruf am Abend ist als Vorschlag die halbe untere Schätzung.
