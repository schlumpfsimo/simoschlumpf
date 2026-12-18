# Daten Oberrhein-Kalender

Alle Angaben stehen in `oberrhein-2027.json`. Seite, Liste, Einbettung und Kalenderdateien lesen nur diese Datei. Eine Zeile pro Eintrag.

Die Seite ist öffentlich. Sie enthält nur Schulferien, Feiertage und Hinweise. Halböffentliche Inhalte gehören nicht in diesen Ordner.

## Aktualisieren aus der Excel-Datei

Quelle ist die Excel-Datei zum Oberrheinkalender («… Oberrheinkalender JAHR Daten.xlsx»). Übernommen werden nur die Blätter «Ferien (öffentlich)», «Feiertage (öffentlich)» und «Hinweise (öffentlich)». Die Excel-Datei selbst wird nicht hochgeladen, weil sie halböffentliche Blätter enthält.

Im Ordner `vacances-rhin-sup`:

    python3 werkzeug/excel-uebernehmen.py PFAD/ZUR/DATEI.xlsx JJJJ-MM-TT
    python3 werkzeug/excel-vergleichen.py PFAD/ZUR/DATEI.xlsx
    node werkzeug/datenpruefung.js
    node werkzeug/ics-erzeugen.js
    node werkzeug/ics-pruefen.js

Das Datum ist der Stand der Excel-Datei. Quellen und Namen der Gebiete und Kalender bleiben aus der bestehenden JSON-Datei.

Die PDF zum Herunterladen liegt in diesem Ordner. Ihr Dateiname steht im Feld `pdf`.

Nach dem Hochladen prüft GitHub die Datei und erzeugt die Kalenderdateien unter `ics/` neu (Workflow «Oberrhein-Kalender – Kalenderdateien»). Entspricht die Datei nicht dem Standard, bricht der Lauf ab und die alten Kalenderdateien bleiben.

## Standard (Format 3)

Geprüft von `werkzeug/datenpruefung.js` und auf GitHub.

**Datei:** `format` 3, `jahr`, `stand` (JJJJ-MM-TT), `titel` und `hinweis` je mit `de` und `fr`, optional `pdf` (Dateiname), dann `gebiete`, `kalender`, `termine`.

**Gebiet:** `id` (klein), `kurz`, `land` (`ch`, `de`, `fr`), `de`, `fr`, optional `lang` mit langen Namen, optional `hinweise` (Liste mit `de` und `fr`).

**Kalender:**
- `id`: klein, nur Buchstaben, Ziffern, Bindestrich, eindeutig
- `art`: `ferien` oder `feiertage`
- `gebiet`: Gebiets-ID
- `kurz`: höchstens 6 Zeichen
- `de`, `fr`: Name in beiden Sprachen
- `quellen`: mindestens eine, je `titel`, `url` (https), optional `stand` (JJJJ-MM-TT). Amtliche Quellen vor Sekundärquellen.

**Termin:**
- `kal`: Kalender-ID
- `von`, `bis`: JJJJ-MM-TT; Ferien mit den angrenzenden Wochenenden, wie in der Excel-Datei
- `de`, `fr`: Bezeichnung in beiden Sprachen, ohne Datum
- `teilweise: true` bei Feiertagen, die nur in einem Teil des Gebiets oder halbtags gelten, und bei Fasnachtstagen, die kein Feiertag sind (in der Excel mit * oder «kein Feiertag»)
- `ungeprueft: true` bei Terminen, die noch nicht bestätigt sind
- `quelle`: Nummer der Quelle im Kalender, gezählt ab 0
- Reihenfolge: nach `von`, dann nach `kal`
