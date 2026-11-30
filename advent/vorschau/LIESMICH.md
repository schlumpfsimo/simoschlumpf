# Vorschau

Stand 30.11.2026: Alles aus diesem Ordner ist live geschaltet; die Dateien hier sind gleich wie in `advent/`.
Für neue Versuche hier ändern, im Simulator mit «Vorschau» prüfen, dann über die Live-Dateien kopieren.

`advent/vorschau.html` ist eine Kopie der Seite, die die geänderten Dateien aus diesem Ordner lädt:
`app.js`, `tankstelle.js`, `regal.js`, `grafik.js`, `simo.js`, `klang.js`, `simoil.css`, `texte.json` und neu
`leben.js` mit `leben.css`. Alles andere (Server, Terminal, Erkennung) ist dasselbe wie live.

Öffnen nur mit dem Test-Token: `https://www.simoschlumpf.ch/advent/vorschau.html?t=<Test-Token>`.
Achtung: Der Token wird im Browser gespeichert und gilt danach auch für `/advent/` auf diesem Handy.

Inhalt der Vorschau:
- `start` wird gleich beim Seitenstart parallel zu `texte.json` angefragt.
- Zurück zur Tankstelle: Startdaten bis 60 s alt werden weiterverwendet (Kauf und Einreichen löschen sie).
- Wartebild wie die Startseite: Dach mit Schild, die Leuchtschrift zündet Röhre für Röhre, die Ladentür
  rüttelt, schwingt auf und federt nach. Darunter wechselnde Sätze (`laden.saetze` in `texte.json`).
- Leben auf der Tankstelle (`leben.js`, `leben.css`): Simo atmet, blinzelt, schaut herum, wischt die Theke,
  hüpft beim Antippen (nach 5 Tipps ein Satz aus `angetippt`). Laden, Leuchtschrift, Schild, Zapfsäule und
  Preistafel reagieren aufs Antippen. Spatz; an manchen Tagen liegt eine Katze vor der Tür und schnurrt beim
  Antippen. Sichtbares Wetter,
  Licht am Abend. Tagesschmuck: Adventskranz nur an den Adventssonntagen (Kerzen = wievielter Advent), Esel des Samichlaus am 6.12.
  (Sätze unter `esel`), Tannenbaum 24.–26.12., Ballone am 1.12. Knöpfe federn, Simo plappert bei Ton an.
  Neue Zeichnungen in `grafik.js`, neue Geräusche in `klang.js`.
- Animationen laufen immer, auch mit «Bewegung reduzieren» (`bewegung.js`, und die entsprechenden Sperren in
  `simoil.css` sind entfernt). Beim Live-Schalten `bewegung.js` mitnehmen und vor allen anderen Skripten laden.

Live schalten: die geänderten Dateien über die gleichnamigen in `advent/` kopieren, in `app.js` die Zeile mit
`ADVENT_TEXTE_PFAD` belassen (ohne Vorschau ist der Wert leer), dann `vorschau.html` und diesen Ordner löschen.
