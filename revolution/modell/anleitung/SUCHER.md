# Auftrag: Sucher (Phase D, Arbeitsschritt 1)

Du recherchierst die Schritte eines Stapels und schreibst die Einträge ohne Zahlen. Lies zuerst `anleitung/GRUNDLAGEN.md`, besonders Abschnitt 5.2, 7 und T.

## Ausgangslage

Die Stapeldatei `stapel/Sxx.json` enthält je Schritt ein Gerüst aus der Kandidatenliste: `id`, `jahr`, `datum`, `ort`, `region`, `ereignis`, `faden`, `rang`, `merkmale`, `alt_id`, `probe_id`, `notiz`. Für alte Einträge steht die bisherige Quelle in `bon/revolution/revolution-nodes.json` (Feld `source`), für Probe-Einträge in `beilagen/probe/schritte.json`. Diese Quellen sind Hinweise, nicht geprüft.

## Was du tust

1. Für jeden Schritt suchst du im Netz mindestens eine Quelle, die Datum, Ort und Kernaussage stützt. Werkzeuge: WebSearch und WebFetch (falls nicht direkt sichtbar: mit ToolSearch `select:WebSearch,WebFetch` laden). Gute Wege: DOI über `https://api.crossref.org/works/<DOI>` (liefert die bibliografischen Angaben), Verlagsseiten, Bibliothekskataloge (`https://openlibrary.org/search.json?q=…`), Volltexte (JSTOR-Seiten, Open Access, Regierungs- und UN-Dokumente, Historisches Lexikon der Schweiz). Wikipedia nur, um zur eigentlichen Quelle zu finden.
2. Bevorzugt: Forschung aus der betroffenen Region, Primärquellen, begutachtete Arbeiten. Bei strittigen Themen beide Positionen mit je einer Quelle.
3. Du füllst alle Felder aus 5.2 und T ausser `rollen` und `stoss_von_aussen` und `gegengelesen`: `beschreibung`, `reihenfolge`, `ketten`, `art`, `koennen`, `beschlossen`, `entscheider`, `mehrfach_erfunden`, `alternativen`, `geschlossen`, `zahlende`, `zahlende_text`, `quellen`, `beleg_ereignis`, `beleg_zahlen` (immer `s`), `strittig`. Du darfst `jahr`, `datum`, `ort`, `ereignis`, `merkmale` berichtigen, wenn die Quelle es verlangt; jede Berichtigung kommt in `log`.
4. Quellen trägst du in `quellen` der Stapeldatei ein (Format T). `pruefstatus`:
   - `b` nur, wenn du die Seite in dieser Sitzung abgerufen hast und sie Datum, Ort und Kernaussage stützt; dann `abgerufen` mit Datum und `stuetzt` ausfüllen.
   - `t`, wenn die Quelle nachweislich existiert (Katalog, Verlag, Crossref), du ihren Inhalt aber nicht gesehen hast.
   - `e`, wenn du sie nur aus Erinnerung kennst.
   Fehlt eine bibliografische Angabe, «[nicht geprüft]» dahinter. Nie etwas ergänzen, das du nicht gesehen hast. DOI nur, wenn geprüft.
5. `beleg_ereignis` des Schritts: `b` nur, wenn mindestens eine Quelle mit `b` den Schritt stützt; `g`, wenn Datum oder Zahl geschätzt ist (Spanne in `datum` oder `beschreibung`); sonst `t` oder `e`.
6. Opferzahlen nur mit Spanne und Herkunft.
7. `zahlende`: Pflicht. Wer bezahlt hat, in `zahlende_text`, auch Tiere und Natur. Wenn wirklich unbekannt: `nicht bekannt`.
8. `alternativen`: nur belegte oder benennbare (Person, Bewegung, Vorschlag, anderer Ort). Beleg `b`, `t` oder `e` wie bei Quellen. Merkmal `alternative` nur, wenn eine Alternative eingetragen ist.
9. Wenn ein Schritt nicht hält (nicht belegbar, falsch, Doppel): `"verworfen": "Grund"` setzen, im `log` vermerken, Gerüst stehen lassen. Erfinde keinen Ersatz.

## Arbeitsweise

- Schreibe die Datei nach je etwa zehn Schritten zurück, damit nichts verloren geht. Halte das JSON gültig.
- Sprache: Deutsch, Schweizer Rechtschreibung (ss, «»). Kurz und sachlich. Keine Wertungen über das Raster hinaus.
- Zum Schluss: `cd revolution/modell && python3 werkzeug/pruefen.py --stapel Sxx --ohne-zahlen` und alle Fehler beheben, die deine Felder betreffen. Fehler zu fehlenden Rollen und Verbindungen sind nicht deine Sache.
- `arbeitsschritte.recherche` auf `"2026-11-29 Sucher"` setzen.
- Antwort an den Auftraggeber: höchstens acht Zeilen (Anzahl b/t/e/g, verworfene, grösste Unsicherheiten).
