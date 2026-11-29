# Auftrag: Stellungen (Phase C)

Du leitest aus den gewählten Kandidaten die Stellungen ab, von den Zahlenden her. Lies zuerst `anleitung/GRUNDLAGEN.md` (Raster 3.2, Einheit 3.1 im Manuskript `beilagen/MANUSKRIPT.md`, Schema 5.1, Format T). Muster: `beilagen/probe/stellungen.json` (Probe, hat Fehler; nur als Form). Du öffnest nicht `rechnung.json`, `werkzeug/rechnung.py`, `beilagen/probe/proberechnung.json`.

Grundlage: `kandidaten.json`, nur Einträge mit `gewaehlt: true` (Felder `id`, `jahr`, `region`, `titel`, `feld`, `zahlende`, `notiz`).

## Was du tust

1. Geh die Kandidaten deiner Regionen durch und frag zuerst: Wer zahlt? Dann: wer gewinnt, wer entscheidet, wer widersteht, was trägt die Natur. Lege dafür Stellungen an.
2. Baum: Für jede Region und Tätigkeit, die vorkommt, einen Knoten `REGION.taetigkeit` mit Startwerten (er vererbt an nicht gesetzte Kinder). Darunter genauere Stellungen nur, wo Lage oder Geschlecht sich unterscheidet. Frauen eigene Stellung (`.w`), wo Sorge- und Erhaltungsarbeit oder eine andere Wirkung es verlangt.
3. `art`: `person`, `gemeinwesen` (indigene Nation, Dorfgemeinschaft, Gemeinwesen ohne Staat), `staat`, `unternehmen`, `tier`, `natur`. Status und Geschlecht nur bei `person`.
4. `startjahr`: nicht später als der früheste Kandidat, der die Stellung betreffen wird. Lieber etwas früher. `start`: Zustand unmittelbar vor diesem Schritt, nach dem Raster, fünf ganze Zahlen 0 bis 4. Natur: nur Achse 3 sinnvoll, die übrigen 0. `beleg_start`: `s`.
5. Es gibt dieselbe Lage zu sehr verschiedenen Zeiten (etwa Bäuerinnen in Südasien 600 und 1900). Dann zwei Stellungen mit `zusatz` (etwa `SAS.acker.frei.w.mogul` und `SAS.acker.frei.w.kolonie`), nicht eine.
6. `hinweis`: wo die Kategorie schlecht passt (etwa «Arbeit» in einer Gabengesellschaft, «Frau» bei Oyěwùmí für Yoruba).
7. `name` Deutsch, kurz, konkret. `ketten`: etwa baumwolle, zucker, silber, kautschuk, oel, kobalt, daten, gold, gewuerze, opium, tee, kaffee, palmoel, soja, guano, sklavenhandel, kontraktarbeit.

Zielgrösse für deine Regionen steht im Auftrag. Ausgabe als Datei `stellungen_teile/<teil>.json`: `{"teil": "…", "stellungen": [ … ]}` im Format T. Prüfe selbst: ids eindeutig, Format nach T. Antwort höchstens acht Zeilen.
