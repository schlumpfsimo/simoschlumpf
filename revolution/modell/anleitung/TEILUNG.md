# Auftrag: Teilung (Schlussdurchgang über fertige Stapel)

Regel aus Manuskript 5.2: Ein Ereignis mit gegenläufiger Wirkung auf dieselbe Stellung wird in zwei Schritte geteilt. Beispiel: Brand der Triangle-Fabrik 1911 und die Schutzgesetze danach. Grund (Manuskript Abschnitt 12, Fehler 2): Gegenläufige Wirkungen heben sich sonst auf.

Lies `anleitung/GRUNDLAGEN.md` (Raster 3.2, Rollen 3.3, Schema 5.2, 5.3, Format T) und `anleitung/ANKER.json`. Du öffnest nicht `rechnung.json`, `werkzeug/rechnung.py`, `beilagen/probe/`, `doppelsetzung/`, `stichprobe/`.

## Wann teilen

Teilen, wenn im Schritt zwei unterscheidbare Vorgänge stecken, meist zeitlich getrennt: Aufstieg und Niederschlagung, Gesetz und Rücknahme, Gründung und Zerschlagung, Unglück und spätere Reform, Erfindung A und Erfindung B.

Nicht teilen, wenn es ein einziger Vorgang ist, in dem dieselbe Gruppe zugleich widersteht und dafür zahlt (Anker E0421: Aufstand mit Opfern), oder gewinnt und an anderer Achse verliert. Das Manuskript erlaubt zwei Rollen für dieselbe Stellung im selben Schritt.

Im Zweifel nicht teilen und im `log` begründen.

## Wie teilen

1. Der ursprüngliche Schritt behält `id`, den ersten Vorgang, seine Quellen und Rollen dazu. `ereignis`, `beschreibung`, `datum`, `jahr` an den ersten Vorgang anpassen.
2. Der neue Schritt bekommt die nächste freie id aus deinem Bereich (steht im Auftrag), `"teil_von": "<ursprüngliche id>"`, eigenes `jahr`, `datum`, `reihenfolge`, `ereignis`, `beschreibung`, die Rollen des zweiten Vorgangs, alle Pflichtfelder (aus dem Ursprung übernehmen, wo sie gelten: `region`, `faden`, `ketten`, `art`, `merkmale` passend aufteilen, `quellen` nur, wenn sie den zweiten Vorgang stützen, sonst `beleg_ereignis` entsprechend tiefer), `gegengelesen` = `"ja 2026-11-29 (Teilung)"`, `alt_id` und `probe_id` leer.
3. Zahlen nicht neu erfinden: Die Rollen werden auf die beiden Schritte verteilt. Wo eine Stellung im Ursprung eine Rolle mit beiden Richtungen in einer Zeile hatte, teilst du die Zahlen nach dem Raster auf; die Summe über beide Schritte soll ungefähr der bisherigen Summe entsprechen, ausser die Aufteilung zeigt, dass sich vorher etwas aufgehoben hat (dann beide Richtungen voll, Begründung).
4. Verbindung: vom Ursprung zum neuen Schritt (`veranlasst` oder `widerstand`, Härte nach Sache, `beleg` s). Ausgehende Verbindungen des Ursprungs, die eigentlich vom zweiten Vorgang ausgehen, auf den neuen Schritt umhängen.
5. Jede Teilung als Zeile ins `log`: `"Teilung 2026-11-29: E0xxx in E0xxx und E1xxx (Grund)"`; jede Nichtteilung: `"Teilung 2026-11-29: E0xxx nicht geteilt (Grund)"`.

Nach jedem Stapel `python3 werkzeug/pruefen.py` ohne Fehler. Status der Stapel nicht ändern. Antwort höchstens acht Zeilen: geteilt, nicht geteilt, je Stapel, vergebene ids.
