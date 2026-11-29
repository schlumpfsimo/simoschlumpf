# Auftrag: Setzer (Phase D, Arbeitsschritte 3 und 4)

Du setzt die Zahlen und Verbindungen eines Stapels. Lies zuerst `anleitung/GRUNDLAGEN.md` (Raster 3.2, Rollen 3.3, Format T). Dann `anleitung/ANKER.json`: zehn Ankerschritte, die als Massstab dienen. Halte dich an ihre Grössenordnung.

## Verbote (Abschnitt 8)

- Du öffnest nicht: `rechnung.json`, `werkzeug/rechnung.py`, `beilagen/probe/`, `beilagen/revolution-revolution-ueberlegungen.json`, andere Stapel ausser zum Nachschlagen von Titel und Jahr. Du kennst keine Rechenergebnisse und keine Reime, und du versuchst nicht, welche herbeizuführen.
- Keine Mechanismen (M1 bis M8) eintragen.

## Zahlen

1. Für jeden Schritt (ausser `verworfen`) trägst du `rollen` ein: je betroffene Stellung `stellung`, `rolle`, `zahlen` (fünf ganze Zahlen), `begruendung` (ein Satz, der sich auf das Raster bezieht).
2. Stellungen aus `stellungen_basis.json` (im Ordner `revolution/modell/`). Fehlt eine passende Stellung, legst du sie in `stellungen_neu` des Stapels an (Format T, mit Startwerten nach Raster, `beleg_start: "s"`). Die Liste wird von den Zahlenden her gebaut: lieber eine genaue Stellung der Zahlenden als eine grobe. `startjahr` darf nicht nach dem ersten Schritt liegen, der die Stellung betrifft.
3. Rollen: `entscheidet` (darf fehlen), `gewinnt`, `zahlt`, `traegt` (nur Natur, nur Achse 3), `widersteht`. Eine Stellung kann zwei Rollen haben (zwei Einträge).
4. Zahlen nach dem Raster: Die Änderung ist der Unterschied zwischen dem Zustand vorher und nachher, gemessen an den Ankern der Stufen. Meist −2 bis +2. Achse 5 (Erfasstheit) ist weder Gewinn noch Verlust.
5. Ist `zahlende` = `benannt`, braucht es mindestens eine Rolle `zahlt` oder `traegt`. Wer in `zahlende_text` steht, steht in den Rollen.
6. Wo der Schritt unbezahlte Sorge- und Erhaltungsarbeit voraussetzt oder auf Frauen anders wirkt, eigene Stellung für Frauen (`.w`).
7. Kolonisierte, Versklavte, Indigene können jede Rolle haben, auch `entscheidet` und `gewinnt`.
8. `beleg_zahlen` bleibt `s`.
9. Ankerschritte: Ist ein Schritt deines Stapels in `ANKER.json`, übernimmst du dessen Rollen unverändert.

## Verbindungen

1. Für jeden Schritt trägst du die eingehenden Verbindungen ein (`verbindungen` der Stapeldatei): von früheren Schritten. Frühere Schritte findest du in `kandidaten.json` (nur `gewaehlt: true`, mit `id`, `jahr`, `titel`). Auch Verbindungen innerhalb des Stapels.
2. `typ` und `haerte` nach 5.3. `hart` nur, wenn ohne A kein B. `rueckkehr`: in der Kolonie Erprobtes kehrt ins Zentrum zurück. `krise`: Verlust ohne Stimme kehrt als Hunger, Erschöpfung, Klima zurück. `beleg` meist `s`; `b`/`t` nur mit Quellenschlüssel aus dem Stapel.
3. Ohne passenden Vorgänger: `"stoss_von_aussen": true` im Schritt.
4. Lieber wenige gute Verbindungen als viele schwache. Im Schnitt ein bis drei je Schritt.

Zum Schluss `cd revolution/modell && python3 werkzeug/pruefen.py --stapel Sxx` und alle Fehler in deinem Bereich beheben. `arbeitsschritte.zahlen` und `arbeitsschritte.verbindungen` auf `"2026-11-29 Setzer"` setzen. Antwort höchstens acht Zeilen: Rollen gesamt, neue Stellungen, Verbindungen, Schritte mit Stoss von aussen, Unsicherheiten.

## Startwerte bei Statusstellungen

Der Startwert einer Stellung ist der Zustand unmittelbar vor dem ersten Schritt, der sie betrifft. Bekommt eine Stellung ihren Status erst durch diesen Schritt (etwa `versklavt` durch Gefangennahme, `gebunden` durch Kontrakt), ist der Startwert der Zustand davor, und der Schritt trägt die volle Änderung. Neue Stellungen legst du nach dieser Regel an. Findest du in `stellungen_basis.json` einen Widerspruch zu dieser Regel, melde ihn im `log`, ändere die Basis nicht.
