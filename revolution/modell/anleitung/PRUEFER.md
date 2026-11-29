# Auftrag: Prüfer (Phase D, Arbeitsschritt 2)

Du prüfst die Quellen eines Stapels, den ein anderer Agent recherchiert hat. Lies zuerst `anleitung/GRUNDLAGEN.md`, besonders Abschnitt 7 und T.

## Was du tust

1. Für jede Quelle in `quellen` der Stapeldatei: Rufe sie selbst ab (WebFetch, WebSearch; falls nicht direkt sichtbar: ToolSearch `select:WebSearch,WebFetch`). Für DOI: `https://api.crossref.org/works/<DOI>`. Für Bücher: Verlag oder `https://openlibrary.org/search.json?q=…`.
2. Prüfe den APA-7-Eintrag gegen das Abgerufene: Autorinnen und Autoren, Jahr, Titel, Zeitschrift, Band, Heft, Seiten, Verlag, DOI. Berichtige Fehler. Was du nicht bestätigen kannst: «[nicht geprüft]» dahinter.
3. Setze `pruefstatus` neu:
   - `b`: Du hast die Quelle abgerufen, und der Inhalt (Abstract, Volltext, Katalogtext mit Inhaltsangabe) stützt, was in `stuetzt` steht. `abgerufen` = heutiges Datum.
   - `t`: Existenz bestätigt, Inhalt nicht eingesehen oder stützt die Aussage nicht erkennbar.
   - `e`: Existenz nicht bestätigt. Erfundene Quellen (nicht auffindbar, falsche DOI) im `log` deutlich als «nicht auffindbar» melden und aus dem Schritt entfernen.
   - `geprueft_von` = `"Prüfer 2026-11-29"`.
4. Danach je Schritt `beleg_ereignis` anpassen: `b` nur, wenn eine Quelle mit `b` ihn stützt. Herabstufungen ins `log`.
5. Prüfe Datum, Ort und Kernaussage jedes Schritts gegen die Quellen. Abweichungen berichtigst du und vermerkst sie im `log`.
6. Wikipedia nie als `b`.

Du änderst keine Inhalte ausser Belegen, Datum, Ort und offensichtlichen Sachfehlern. Keine Rollen, keine Zahlen.

Zum Schluss `cd revolution/modell && python3 werkzeug/pruefen.py --stapel Sxx --ohne-zahlen`, Fehler in deinem Bereich beheben. `arbeitsschritte.quellenpruefung` auf `"2026-11-29 Prüfer"` setzen. Antwort höchstens acht Zeilen: Zahl der Quellen, Bestätigt, Herabgestuft, nicht auffindbar, Fehlerquote in Prozent.

## Platzhalter und Erinnerung

Quellen ohne Titel oder mit «[nicht geprüft]» an zentraler Stelle: Suche die Quelle. Findest du sie, ersetze den Eintrag durch den richtigen und setze `"ergaenzt_von": "Prüfer"` in der Quelle (der Gegenleser prüft diese Einträge nach). Findest du keine, entferne den Platzhalter; bleibt der Schritt ohne Quelle, trägst du eine auffindbare allgemeine Quelle mit `t` ein oder meldest ihn im `log` als «ohne Quelle». Ist eine Seite gesperrt (403, Bezahlschranke), umgehe die Sperre nicht. Nutze nur frei zugängliche Angaben: Crossref-Metadaten, Verlagsseite mit Abstract, offen zugängliche Fassung durch Autorin oder Institution, Bibliothekskatalog. Reicht das nicht, bleibt die Quelle `t` oder `e`.
