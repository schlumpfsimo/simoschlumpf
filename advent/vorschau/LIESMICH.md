# Vorschau

`advent/vorschau.html` ist eine Kopie der Seite, die fünf geänderte Dateien aus diesem Ordner lädt:
`app.js`, `tankstelle.js`, `regal.js`, `simoil.css`, `texte.json`. Alles andere (Server, Grafik, Terminal,
Erkennung) ist dasselbe wie live.

Öffnen nur mit dem Test-Token: `https://www.simoschlumpf.ch/advent/vorschau.html?t=<Test-Token>`.
Achtung: Der Token wird im Browser gespeichert und gilt danach auch für `/advent/` auf diesem Handy.

Inhalt der Vorschau:
- `start` wird gleich beim Seitenstart parallel zu `texte.json` angefragt.
- Zurück zur Tankstelle: Startdaten bis 60 s alt werden weiterverwendet (Kauf und Einreichen löschen sie).
- Wartebild wie die Startseite: Dach mit Schild, die Leuchtschrift zündet Röhre für Röhre, die Ladentür
  rüttelt, schwingt auf und federt nach. Darunter wechselnde Sätze (`laden.saetze` in `texte.json`).

Live schalten: die fünf Dateien über die gleichnamigen in `advent/` kopieren, in `app.js` die Zeile mit
`ADVENT_TEXTE_PFAD` belassen (ohne Vorschau ist der Wert leer), dann `vorschau.html` und diesen Ordner löschen.
