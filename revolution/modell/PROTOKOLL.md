# Protokoll Revolution/Revolution, Datenaufbau

Laufend geführt. Jede Abweichung vom Manuskript (`beilagen/MANUSKRIPT.md`) steht hier.

## Phase A. Einrichten (So 29.11.2026)

- Ablage `revolution/modell/` im Repository, wie im Manuskript vorgeschlagen. Die Bon-Seite unter `bon/revolution/` bleibt unberührt.
- Branch: `claude/new-session-8si7go` statt `modell`. Abweichung: Die Arbeitsumgebung schreibt diesen Branch vor. Nichts an `main`.
- Beilagen unverändert unter `beilagen/` (Manuskript, Überlegungen, Probe unter `beilagen/probe/`).
- Anleitung für Subagenten unter `anleitung/`. `GRUNDLAGEN.md` enthält die Abschnitte 2, 3.2, 3.3, 5 und 7 wörtlich und das technische Format (Abschnitt T). Abschnitt 2 ist zusätzlich zu 3.2, 3.3, 5, 7 dabei, weil die Begriffe sonst fehlen.
- Werkzeuge unter `werkzeug/`: `pruefen.py` (Abschnitt 10), `zusammenfuehren.py`, `kandidaten_zaehlen.py`, später `rechnung.py`.
- Arbeit in Stapeldateien `stapel/Sxx.json`. `schritte.json`, `verbindungen.json`, `quellen.json`, `stellungen.json` werden daraus erzeugt und nie von Hand geändert. Grund: parallele Agenten sollen sich nicht in die Quere kommen.

### Schema-Entscheide (Abweichungen und Lesarten)

1. `faden` ist das Feld aus Abschnitt 6 (energie, information, nahrung_land, arbeit, sorge, staat, ketten, natur). Die sieben alten Fäden fallen weg. Lesart, weil das Manuskript `faden` im Schema und «Feld» in den Quoten nennt, aber keine Fadenliste vorgibt.
2. Neue Felder im Schritt: `region` (Region des Orts der Wirkung, für die Quoten), `merkmale` (frauen, widerstand, nicht_geschehen, idee, schweiz, alternative; für die Quoten), `zahlende_text` (wer bezahlt hat, im Klartext), `probe_id` (B-Nummer der Probe), `stoss_von_aussen` (Abschnitt 5.3).
3. `quellen` im Schritt ist eine Liste von Schlüsseln in `quellen.json`. `zusammenfuehren.py` schreibt die APA-Einträge zusätzlich als `quellen_apa` in den Schritt.
4. `strittig` als Objekt `{wert, gegenposition}`. `alternativen` je Eintrag `{text, gewaehr, beleg}`.
5. Stellungen: Phase C schreibt `stellungen_basis.json`. Stapel dürfen in `stellungen_neu` ergänzen. `stellungen.json` ist die erzeugte Gesamtliste.
6. Stellungs-id: `REGION.taetigkeit[.status][.geschlecht][.zusatz]`. Ein `zusatz` (Ort, Volk, Institution) ist auch bei Nicht-Personen erlaubt, etwa `NAW.staat.aegypten`. Status und Geschlecht nur bei `person`.
7. Neue Tätigkeiten: `glaube` (Klöster, Tempel, Missionen), `n_arten` (Natur: Artenvielfalt), `tier_nutz` und `tier_wild` (Tiere als Lebewesen mit art `tier`). Grund: Tiere tragen nach Manuskript Lebenszeit, nicht Bestand; `n_tiere` bleibt für Tierbestände als Natur.
8. V1 (Rechnung) zählt alle Stellungen ausser `natur`: Personen, Gemeinwesen, Staaten, Unternehmen, Tiere. Lesart von «menschliche und tierische Stellungen».
9. Verbindungen: `beleg` zusätzlich `s` (gesetzt), weil die meisten Verbindungen Deutungen sind.
