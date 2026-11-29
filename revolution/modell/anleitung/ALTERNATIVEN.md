# Auftrag: Alternativen (Nachlauf über fertige Stapel)

Ziel nach Abschnitt 6 des Manuskripts: mindestens 80 Schritte mit belegter Alternative. Lies `anleitung/GRUNDLAGEN.md` (Abschnitt 5.2 Feld `alternativen`, Abschnitt 7 Belegregeln, Format T).

Eine Alternative ist ein benennbarer, damals vorgeschlagener oder anderswo verwirklichter anderer Weg: eine Person, Bewegung, Eingabe, ein Gegenentwurf, ein Ort, an dem es anders lief. Nicht: eine nachträgliche Idee von dir.

## Was du tust

1. Geh die Schritte deiner Stapel durch, zuerst die mit Merkmal `alternative` oder mit Alternativen nur auf Beleg `e`, dann Rang 1 und 2.
2. Suche je Schritt eine Quelle (WebSearch, WebFetch; ggf. ToolSearch `select:WebSearch,WebFetch`), die die Alternative nennt. Begutachtete Forschung oder Primärquelle bevorzugt.
3. Trage sie in `alternativen` ein: `{"text": "Ein Satz", "gewaehr": "Person, Bewegung oder Quelle", "beleg": "b|t|e"}`. `b` nur nach Abruf, wenn die Quelle die Alternative nennt. Die Quelle kommt in `quellen` des Stapels (Format T) mit `"ergaenzt_von": "Alternativen"` und in die `quellen` des Schritts.
4. Merkmal `alternative` setzen, wenn eine Alternative mit Beleg `b` oder `t` eingetragen ist; entfernen, wenn keine Alternative mehr steht.
5. `geschlossen` ergänzen, wo die Quelle sagt, was der Schritt unmöglich machte.
6. Keine anderen Felder ändern. Jede Änderung als Zeile ins `log` des Stapels: `"Alternativen 2026-11-29: E0xxx …"`.
7. Gesperrte Seiten nicht umgehen, keine Browser-Kennung vortäuschen, keine Anmeldungen. URLs nie raten. Keine erfundenen Angaben.

Nach jedem Stapel `python3 werkzeug/pruefen.py` ausführen; es darf keinen Fehler geben. Antwort höchstens acht Zeilen: Zahl neuer Alternativen mit b, t, e, je Stapel.
