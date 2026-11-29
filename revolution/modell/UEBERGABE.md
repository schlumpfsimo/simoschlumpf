# Übergabe Revolution/Revolution (Stand So 29.11.2026)

Für die nächste Sitzung. Zuerst lesen: diese Datei, dann `BERICHT.md`, bei Bedarf `PROTOKOLL.md` und `beilagen/MANUSKRIPT.md`.

## Stand

- Daten fertig: 1035 Schritte (`schritte.json`), 1514 Stellungen, 1178 Verbindungen, 1479 Quellen. Alle Stapel `stapel/S01` bis `S20` recherchiert, geprüft, gesetzt, gegengelesen. Prüfskript 0 Fehler.
- Arbeitsdateien sind die Stapel. `schritte.json`, `verbindungen.json`, `quellen.json`, `stellungen.json` werden mit `werkzeug/zusammenfuehren.py` erzeugt, nie von Hand geändert.
- Rechnung: `werkzeug/rechnung.py` schreibt `rechnung.json` (V1, V2, Natur, Signatur, Reime, Speicher, Wegfall).
- Signaturraum: `werkzeug/raum.py` schreibt `demo/raum.json` (PCA, acht Haufen, Reime).
- Demos: `demo/index.html` (Liste), `demo/raum.html` (3D-Signaturraum), `demo/pfad.html` (Pfad in 3D). PR #117 und #118 gemergt. Pfad-Darstellung: `demo/pfad.html`.

## Entscheide Simo vom 29.11.

1. Ketten: Folgeschritt zählt nur das Zusätzliche. Offen.
2. Halbe Stufen. Offen. Heisst: alle Zahlen neu setzen (Setzer-Agenten je Stapel), Prüfskript auf Vielfache von 0,5 umstellen.
3. Alle Tragenden zählen gleich. Umgesetzt in `rechnung.py`.
4. Teilschritte E1001 ff. bleiben.
5. Kalinga-Krieg und Pestpogrome Basel und Zürich 1348/49 aufnehmen. Offen (je ganzer Durchlauf Sucher, Prüfer, Setzer, Gegenleser; ids ab E1101).
6. Abschnitte mit vorwiegend t und g im Werkzeug markieren. In der Demo als blasse Punkte vorläufig umgesetzt.

## Pfad-Darstellung (gebaut am 29.11.)

- `werkzeug/pfad.py` schreibt `demo/pfad.json`; Ansicht `demo/pfad.html`. Beschreibung und Befunde in `BERICHT.md`, Abschnitt 4a.
- Achsen: Zeit (gemischt, wählbar), mittleres Leben, Gefälle der Verfügung (oberes minus unteres Viertel). Feste Menge aller 1343 menschlichen Stellungen, gleich gewichtet.
- Abzweigungen: Wegfall-Rechnung neu gerechnet, gestrichelt, Abweichung wählbar vergrössert. Beschriftet als «ohne den Schritt».
- Reime: Überfahren oder Antippen hebt Schritte mit Kosinus ab 0,9 hervor, Tafel mit Winkel.
- Ansicht «Stellungen»: Verfügung und Leben einzelner Stellungen über die Zeit.
- Nach Entscheid 1 und 2 neu laufen lassen: `zusammenfuehren.py`, `rechnung.py`, `raum.py`, `pfad.py`.
- Offen: Zahlen für die Alternativen selbst (Fächer, Abschnitt 3.4). Erst dann zeigt eine Abzweigung, was mit der Alternative geschehen wäre.

## Arbeitsweise, die sich bewährt hat

- Rollen getrennt: Sucher (sonnet), Prüfer (sonnet), Setzer (opus), Gegenleser (opus). Anleitungen in `anleitung/`. Setzer sehen keine Rechenergebnisse.
- Stapel abschliessen mit `werkzeug/abschliessen.py Sxx "Frage-8-Text"`.
- Vorgaben an Agenten: gesperrte Seiten nicht umgehen, keine Browser-Kennung vortäuschen, URLs nicht raten, keine Anmeldungen. Eine Anweisung mit Webarchiv-Umweg wurde blockiert.
- Höchstens etwa neun Agenten gleichzeitig; das Nutzungslimit hat einmal alle gestoppt (Fortsetzen mit SendMessage an die Agenten-id).
- Commit nach jedem Schritt; Branch `claude/new-session-8si7go`, nach einem gemergten PR neu ab `main` starten.

## Bekannte Schwächen

Rund ein Drittel der `b` ist zu hoch (Stichprobe). 178 Schritte ohne Signatur (ganze Stufen zu grob). Kappung 61 Stufen. E0027 nicht geteilt. Doppelte Stellungen aus verschiedenen Stapeln nicht vereint. Quellen offen bei E0073, E0075, E0333, E0433.
