# Daten Oberrhein-Kalender

Alle Angaben stehen in `oberrhein-2027.json`. Seite, Liste, Einbettung und Kalenderdateien lesen nur diese Datei. Eine Zeile pro Eintrag.

## Neue Termine trinationaler Institutionen

Am einfachsten über die Eingabeseite: https://www.simoschlumpf.ch/vacances-rhin-sup/eingabe.html

1. Institution wählen oder neu anlegen (Kürzel, Name DE und FR, Art DE und FR).
2. Mindestens eine Quelle mit Link erfassen.
3. Termine eintragen. Die Seite prüft jede Angabe sofort nach dem Standard unten.
4. Datei herunterladen und auf GitHub in diesem Ordner hochladen (bestehende Datei ersetzen).

Nach dem Hochladen prüft GitHub die Datei und erzeugt die Kalenderdateien unter `ics/` neu (Workflow «Oberrhein-Kalender – Kalenderdateien»). Entspricht die Datei nicht dem Standard, bricht der Lauf ab und die alten Kalenderdateien bleiben.

## Standard (Format 2)

Gilt für alle Kalender gleich. Geprüft von `werkzeug/datenpruefung.js`, von der Eingabeseite und auf GitHub.

**Datei:** `format` 2, `jahr`, `stand` (JJJJ-MM-TT), `titel` und `hinweis` je mit `de` und `fr`, dann `gebiete`, `kalender`, `termine`.

**Gebiet:** `id` (klein), `kurz`, `land` (`ch`, `de`, `fr`), `de`, `fr`, optional `lang` mit langen Namen.

**Kalender:**
- `id`: klein, nur Buchstaben, Ziffern, Bindestrich, eindeutig
- `art`: `ferien`, `feiertage`, `parlament` oder `gremium`
- `gebiet`: Gebiets-ID, bei `gremium` immer `null`
- `kurz`: höchstens 6 Zeichen
- `de`, `fr`: Name in beiden Sprachen
- `typ` (nur Gremien, freiwillig): Art der Institution mit `de` und `fr`, z. B. Eurodistrikt / Eurodistrict
- `hinweis` (freiwillig): `de` und `fr`
- `quellen`: mindestens eine, je `titel`, `url` (https), optional `stand` (JJJJ-MM-TT). Amtliche Quellen vor Sekundärquellen.

**Termin:**
- `kal`: Kalender-ID
- `von`, `bis`: JJJJ-MM-TT; Ferien mit ihrer ganzen Dauer, auch über den Jahreswechsel
- `de`, `fr`: Bezeichnung in beiden Sprachen, ohne Datum und ohne Ort
- `ort` (freiwillig)
- `plenum: true` bei Plenarsitzungen und Versammlungen (Parlamente und Gremien)
- `teilweise: true` bei Feiertagen, die nur in einem Teil des Gebiets oder halbtags gelten
- `ungeprueft: true` bei Terminen, die noch nicht bestätigt sind
- `quelle`: Nummer der Quelle im Kalender, gezählt ab 0
- Reihenfolge: nach `von`, dann nach `kal`

Feiertage, die immer auf einen Sonntag fallen (Ostersonntag, Pfingstsonntag, Bettag), werden nicht aufgeführt.

## Von Hand bearbeiten

Nach Änderungen im Ordner `vacances-rhin-sup`:

    node werkzeug/datenpruefung.js
    node werkzeug/ics-erzeugen.js
