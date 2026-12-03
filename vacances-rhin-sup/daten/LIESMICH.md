# Daten Oberrhein-Kalender

Alle Angaben stehen in `oberrhein-2027.json`. Seite, Liste und Kalenderdateien lesen nur diese Datei.

## Aufbau

- `gebiete`: Gebiete mit Kürzel (`kurz`) und Land (`ch`, `de`, `fr`).
- `kalender`: ein Eintrag pro Kalender. `art` ist `ferien`, `feiertage`, `parlament` oder `gremium`. Jeder Kalender hat `quellen` (Titel und Link) und optional einen `hinweis` (DE/FR).
- `termine`: ein Eintrag pro Termin mit `kal` (Kalender-ID), `von`, `bis` (JJJJ-MM-TT), Text `de` und `fr`. Zusätze:
  - `plenum: true` bei Plenarsitzungen (Parlamente und Gremien),
  - `teilweise: true` bei Feiertagen, die nur in einem Teil der Gemeinden oder halbtags gelten,
  - `ungeprueft: true` bei Terminen, die noch nicht bestätigt sind.

## Neues Gremium hinzufügen (z. B. Eurodistrikt)

1. In `kalender` einen Eintrag ergänzen:
   `{"id":"eurodistrikt-basel","gebiet":null,"art":"gremium","kurz":"ETB","de":"Trinationaler Eurodistrict Basel","fr":"Eurodistrict Trinational de Bâle","quellen":[{"titel":"…","url":"https://…"}]}`
2. In `termine` die Sitzungen mit `"kal":"eurodistrikt-basel"` eintragen.
3. Kalenderdateien neu erzeugen, im Ordner `vacances-rhin-sup`:
   `node werkzeug/ics-erzeugen.js`
4. `stand` oben in der Datei nachführen.

Das neue Gremium erscheint danach automatisch in der Auswahl, in Monat, Jahr und Liste, in der Suche und bei den Downloads.
