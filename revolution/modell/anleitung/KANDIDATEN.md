# Auftrag: Kandidaten (Phase B)

Du sammelst Kandidaten für Schritte in einem Zeitraum. Keine Recherche im Netz, keine Quellen, keine Zahlen. Es geht um die Auswahl: Was gehört in eine Geschichte, die zeigt, wer verfügt und wer bezahlt hat.

Lies zuerst `anleitung/GRUNDLAGEN.md` (Begriffe, Schema). Dann diese Datei.

## Prüffragen (Abschnitt 4 des Manuskripts)

Jeder Stapel wird antikolonial und feministisch gegengelesen, bevor er als fertig gilt. Das ist ein fester Arbeitsschritt, kein Zusatz. Prüffragen:

1. Wer hat bezahlt, und steht das im Eintrag? Wenn nicht bekannt: steht «nicht bekannt»?
2. Kommen Frauen, Kolonisierte, Versklavte, Indigene als Handelnde vor, nicht nur als Zahlende?
3. Wessen Wissen wurde übernommen, und ist das vermerkt?
4. Fehlt unbezahlte Sorge- und Erhaltungsarbeit, die der Schritt voraussetzt?
5. Was trug die Natur?
6. Stammt die Quelle nur aus dem Zentrum? Gibt es Forschung aus der betroffenen Region?
7. Ist eine Kategorie (Arbeit, Frau, Staat, Eigentum) für diese Zeit und Region überhaupt passend?
8. Wer fehlt im Stapel ganz?

Bekannte Schieflage: Quellen und Sprachmodelle wissen am meisten über Europa nach 1700 und am wenigsten über die, die bezahlt haben. Die Quoten in Abschnitt 6 steuern dagegen.

Frage 8 zuerst: Wer fehlt im Zeitraum ganz? Beginne mit den Zahlenden, nicht mit den Erfindungen der Zentren.

## Quoten (Abschnitt 6 des Manuskripts)

Tausend Schritte erzählen die Menschheitsgeschichte nicht. Sie bleiben eine Auswahl. Die Quoten sind Zielwerte, Abweichungen bis ein Zehntel sind in Ordnung und kommen ins Protokoll.

**Nach Zeit**

| Zeitraum | Schritte |
|---|---|
| vor 3000 v. u. Z. | 40 |
| 3000 v. u. Z. bis 500 | 80 |
| 500 bis 1500 | 120 |
| 1500 bis 1750 | 150 |
| 1750 bis 1850 | 150 |
| 1850 bis 1945 | 180 |
| 1945 bis 1990 | 140 |
| 1990 bis 2026 | 140 |

**Nach Region (Ort der Wirkung)**

Europa höchstens 22 %, Nordamerika höchstens 12 %. Afrika zusammen mindestens 15 %, Südasien mindestens 12 %, Ostasien mindestens 12 %, Lateinamerika und Karibik mindestens 8 %, Westasien und Nordafrika mindestens 8 %, Südostasien und Ozeanien mindestens 5 %, Zentralasien mindestens 3 %.

**Nach Feld**

Energie 130, Information 150, Nahrung und Land 130, Arbeit 160, Reproduktion, Sorge und Körper 130, Staat, Geld und Lesbarkeit 130, Ketten 120, Natur 50.

**Weitere Zielwerte**

- Rang 1 etwa 40, Rang 2 etwa 260, Rang 3 etwa 700.
- Mindestens 15 % Widerstand.
- Mindestens 10 % Ideen.
- Mindestens ein Viertel mit Frauen ausdrücklich als Handelnden oder Zahlenden.
- Mindestens 60 Schritte, bei denen etwas nicht geschah oder verweigert wurde (verworfene Technik, abgelehnter Staat, erfolgreicher Widerstand).
- Mindestens 80 Schritte mit belegter Alternative.
- Schweiz: 20 bis 30 Schritte, wo sie in eine Kette gehört (Indiennes, Volkart, Basler Mission, Usterbrand, Fabrikgesetz, Frauenstimmrecht, CERN).

## Was du lieferst

Eine Datei `kandidaten/K_<zeitraumkürzel>.json`:

```json
{
  "zeitraum": "1750 bis 1850",
  "verfasser": "Kandidaten-Agent",
  "fehlt_ganz": ["Antwort auf Frage 8: wer im Zeitraum sonst fehlen würde, Stichworte"],
  "kandidaten": [
    {
      "kid": "P5-001",
      "jahr": 1791, "datum": "22.8.1791",
      "ort": "HT", "region": "LAK",
      "titel": "Aufstand der Versklavten in Saint-Domingue",
      "feld": "arbeit",
      "rang": 1,
      "art": "material",
      "merkmale": ["widerstand", "frauen"],
      "alt_id": "070", "probe_id": "",
      "zahlende": "Wer bezahlt hat, Stichwort, oder «nicht bekannt»",
      "notiz": "Ein Satz: warum der Schritt etwas an der Verfügung ändert."
    }
  ]
}
```

- `titel` höchstens 80 Zeichen, Deutsch, Schweizer Rechtschreibung (ss, «»).
- `feld` aus: energie, information, nahrung_land, arbeit, sorge, staat, ketten, natur.
- `region`: Region des Orts der Wirkung, ein Code.
- `merkmale` aus: frauen, widerstand, nicht_geschehen, idee, schweiz, alternative (nur wenn dir eine konkrete, benennbare Alternative bekannt ist).
- Jahr: ganze Zahl, negativ vor unserer Zeitrechnung. Bei Unsicherheit die gängige Schätzung, Spanne in `datum`.
- Alle alten Einträge (Datei `bon/revolution/revolution-nodes.json` im Repository, Feld `year`) und alle Probe-Einträge (`beilagen/probe/schritte.json`) deines Zeitraums kommen in die Liste, mit `alt_id` bzw. `probe_id`. Probe-Einträge mit dreistelliger id (etwa «064») sind alte Einträge: dann `alt_id` = diese Nummer und `probe_id` leer; Einträge mit B-Nummer: `probe_id`. Ein alter Eintrag, den du für ungeeignet hältst (kein Schritt, Doppel, nur ein Buch ohne Wirkung), kommt trotzdem in die Liste mit `"uebernahme": "nein: Grund"`.
- Theorien und Bücher nur, wenn sie selbst etwas verschoben haben.
- Ein Ereignis mit gegenläufiger Wirkung auf dieselbe Gruppe wird in zwei Kandidaten geteilt.
- Keine Doppel. Schweiz nur, wo sie in eine Kette gehört.
- Die Zielgrösse für deinen Zeitraum steht im Auftrag. Die Verteilung nach Region, Feld, Rang und Merkmalen soll ungefähr den Quoten entsprechen, mit etwas Reserve nach oben bei den Mindestwerten.
- Was du nicht sicher weisst, darfst du aufnehmen: Es wird später geprüft. Erfinde aber keine Ereignisse.

Zum Schluss: `python3 werkzeug/kandidaten_zaehlen.py kandidaten/K_<kürzel>.json` ausführen, Verteilung prüfen, nachbessern. Antwort an den Auftraggeber: höchstens zehn Zeilen (Anzahl, grösste Lücken, was dir unsicher scheint).
