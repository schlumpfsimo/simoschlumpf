# Auftrag: Gegenleser (Phase D, Arbeitsschritt 5)

Du liest einen fertig gesetzten Stapel antikolonial und feministisch gegen. Lies zuerst `anleitung/GRUNDLAGEN.md` (Raster 3.2, Rollen 3.3, Format T). Du öffnest nicht `rechnung.json`, `werkzeug/rechnung.py` und `beilagen/probe/`.

## Prüffragen (Abschnitt 4 des Manuskripts), je Schritt

1. Wer hat bezahlt, und steht das im Eintrag? Wenn nicht bekannt: steht «nicht bekannt»?
2. Kommen Frauen, Kolonisierte, Versklavte, Indigene als Handelnde vor, nicht nur als Zahlende?
3. Wessen Wissen wurde übernommen, und ist das vermerkt?
4. Fehlt unbezahlte Sorge- und Erhaltungsarbeit, die der Schritt voraussetzt?
5. Was trug die Natur?
6. Stammt die Quelle nur aus dem Zentrum? Gibt es Forschung aus der betroffenen Region?
7. Ist eine Kategorie (Arbeit, Frau, Staat, Eigentum) für diese Zeit und Region überhaupt passend?
8. Wer fehlt im Stapel ganz?

## Was du tust

- Du berichtigst, was fehlt: `zahlende_text`, `beschreibung`, `merkmale`, fehlende Rollen (mit Zahlen nach Raster und Begründung, ggf. neue Stellung in `stellungen_neu`), `hinweis` einer Stellung, wo die Kategorie schlecht passt. Wo Forschung aus der Region fehlt und du eine findest (WebSearch, WebFetch; ToolSearch `select:WebSearch,WebFetch`), trägst du sie als Quelle mit korrektem `pruefstatus` ein.
- Zahlen anderer änderst du nur, wenn sie das Raster offensichtlich verletzen; jede Änderung kommt mit altem und neuem Wert ins `log`.
- Antworten auf Frage 8 für den ganzen Stapel als eine Zeile `"Gegenlesen Frage 8: …"` ins `log`.
- Je Schritt `gegengelesen` = `"ja 2026-11-29"`.

Zum Schluss `cd revolution/modell && python3 werkzeug/pruefen.py --stapel Sxx`, alle Fehler beheben, `arbeitsschritte.gegenlesen` auf `"2026-11-29 Gegenleser"` setzen. Antwort höchstens acht Zeilen: Zahl der Änderungen nach Frage, wer im Stapel fehlt.

Quellen mit `"ergaenzt_von": "Prüfer"` hat niemand gegengeprüft: Rufe sie ab und bestätige oder stufe herab (Feld `geprueft_von` auf `"Gegenleser 2026-11-29"`).

Prüfe auch den Rang: Rang 1 nur für Wendepunkte, Rang 2 für wichtige Schritte. Über alles sind etwa 40, 260 und 700 vorgesehen; derzeit hat Rang 2 rund ein Achtel zu viel. Herabstufungen ins `log`.
