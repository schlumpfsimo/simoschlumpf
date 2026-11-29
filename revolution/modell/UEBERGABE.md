# Übergabe Revolution/Revolution (Stand So 29.11.2026)

Für die nächste Sitzung. Zuerst lesen: diese Datei, dann `BERICHT.md`, bei Bedarf `PROTOKOLL.md` und `beilagen/MANUSKRIPT.md`.

## Stand

- Daten fertig: 1035 Schritte (`schritte.json`), 1514 Stellungen, 1178 Verbindungen, 1479 Quellen. Alle Stapel `stapel/S01` bis `S20` recherchiert, geprüft, gesetzt, gegengelesen. Prüfskript 0 Fehler.
- Arbeitsdateien sind die Stapel. `schritte.json`, `verbindungen.json`, `quellen.json`, `stellungen.json` werden mit `werkzeug/zusammenfuehren.py` erzeugt, nie von Hand geändert.
- Rechnung: `werkzeug/rechnung.py` schreibt `rechnung.json` (V1, V2, Natur, Signatur, Reime, Speicher, Wegfall).
- Signaturraum: `werkzeug/raum.py` schreibt `demo/raum.json` (PCA, acht Haufen, Reime).
- Demos: `demo/index.html` (Liste), `demo/raum.html` (3D-Signaturraum). PR #117 gemergt, PR #118 (3D, gleiche Gewichtung, diese Übergabe) offen.

## Entscheide Simo vom 29.11.

1. Ketten: Folgeschritt zählt nur das Zusätzliche. Offen.
2. Halbe Stufen. Offen. Heisst: alle Zahlen neu setzen (Setzer-Agenten je Stapel), Prüfskript auf Vielfache von 0,5 umstellen.
3. Alle Tragenden zählen gleich. Umgesetzt in `rechnung.py`.
4. Teilschritte E1001 ff. bleiben.
5. Kalinga-Krieg und Pestpogrome Basel und Zürich 1348/49 aufnehmen. Offen (je ganzer Durchlauf Sucher, Prüfer, Setzer, Gegenleser; ids ab E1101).
6. Abschnitte mit vorwiegend t und g im Werkzeug markieren. In der Demo als blasse Punkte vorläufig umgesetzt.

## Nächste Aufgabe: Pfad-Darstellung in 3D

Simo will den echten Verlauf der Geschichte als kontinuierlichen Pfad sehen, mit Alternativen als Abzweigungen, und den Winkel zwischen Schritt-Vektoren (Reim) erfahrbar machen. Vorschlag, mit Simo besprochen:

- Längsachse Zeit (gestaucht, sonst verschwindet die Frühzeit). Zwei Raumachsen aus dem Weltzustand nach jedem Schritt, aus `zustaende()` in `rechnung.py` abzuleiten: Ungleichheit der Verfügung (etwa Abstand zwischen oberem und unterem Viertel der Stellungen) und mittleres Leben/Bestand. Alternative: erste zwei Hauptkomponenten des Zustandsraums. Wahl begründen, rückführbar halten.
- Weltpfad als durchgehende Linie; dünne Pfade je Region oder für ausgewählte Stellungen (Spinnerinnen Bengalen, EUR.kapital, kasachische Hirten).
- Abzweigung an Schritten mit belegter Alternative: Pfad mit Wegfall dieses Schritts (Rechnung 8 in 3.4) neu gerechnet, gestrichelt. Ehrlich beschriften: zeigt «ohne den Schritt», nicht «mit der Alternative»; Zahlen für Alternativen gibt es noch nicht.
- Winkel: Beim Überfahren eines Wegstücks leuchten Stücke mit kleinem Winkel (Kosinus ab 0,9) auf.
- Technik: three.js r128 von cdnjs, OrbitControls von jsdelivr wie in `demo/raum.html`; Daten als JSON aus einem neuen Skript `werkzeug/pfad.py`.
- Reihenfolge laut Simo: zuerst die offenen Entscheide umsetzen? Er hat den Pfad als nächstes gewünscht; der Pfad lässt sich auf den jetzigen Zahlen bauen und später neu rechnen. Kurz nachfragen.

## Arbeitsweise, die sich bewährt hat

- Rollen getrennt: Sucher (sonnet), Prüfer (sonnet), Setzer (opus), Gegenleser (opus). Anleitungen in `anleitung/`. Setzer sehen keine Rechenergebnisse.
- Stapel abschliessen mit `werkzeug/abschliessen.py Sxx "Frage-8-Text"`.
- Vorgaben an Agenten: gesperrte Seiten nicht umgehen, keine Browser-Kennung vortäuschen, URLs nicht raten, keine Anmeldungen. Eine Anweisung mit Webarchiv-Umweg wurde blockiert.
- Höchstens etwa neun Agenten gleichzeitig; das Nutzungslimit hat einmal alle gestoppt (Fortsetzen mit SendMessage an die Agenten-id).
- Commit nach jedem Schritt; Branch `claude/new-session-8si7go`, nach einem gemergten PR neu ab `main` starten.

## Bekannte Schwächen

Rund ein Drittel der `b` ist zu hoch (Stichprobe). 178 Schritte ohne Signatur (ganze Stufen zu grob). Kappung 61 Stufen. E0027 nicht geteilt. Doppelte Stellungen aus verschiedenen Stapeln nicht vereint. Quellen offen bei E0073, E0075, E0333, E0433.
