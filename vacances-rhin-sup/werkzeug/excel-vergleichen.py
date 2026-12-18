"""Vergleicht daten/oberrhein-JAHR.json mit den drei öffentlichen Blättern der Excel-Datei.
Gibt «identisch» aus oder listet jede Abweichung.

Aufruf im Ordner vacances-rhin-sup:
    python3 werkzeug/excel-vergleichen.py PFAD/ZUR/DATEI.xlsx
"""
import json, re, sys
from datetime import date
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
GEBIET = {"Baden-Württemberg": "bw", "Rheinland-Pfalz": "rp", "Elsass": "als", "Basel-Stadt": "bas",
          "Basel-Landschaft": "bl", "Solothurn": "so", "Aargau": "ag", "Jura": "ju"}
KEIN_FEIERTAG = re.compile(r"kein Feiertag|non férié")


def zeilen(wb, blatt):
    rows = list(wb[blatt].iter_rows(values_only=True))
    return [dict(zip(rows[0], r)) for r in rows[1:] if any(x is not None for x in r)]


def iso(v):
    return v.strftime("%Y-%m-%d")


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    wb = openpyxl.load_workbook(sys.argv[1], data_only=True, read_only=True)
    d = json.loads(sorted((ROOT / "daten").glob("oberrhein-*.json"))[-1].read_text("utf-8"))
    kal = {k["id"]: k for k in d["kalender"]}
    fehler = []

    # Ferien
    excel = set()
    for r in zeilen(wb, "Ferien (öffentlich)"):
        excel.add((GEBIET[r["Gebiet"]], iso(r["von"]), iso(r["bis"]), r["Ferien (DE)"], r["Ferien (FR)"]))
        tage = (date.fromisoformat(iso(r["bis"])) - date.fromisoformat(iso(r["von"]))).days + 1
        if r["Dauer (Tage)"] != tage:
            fehler.append(f"Excel Ferien {r['Gebiet']} {r['Ferien (DE)']}: Dauer {r['Dauer (Tage)']} statt {tage}")
    seite = {(kal[t["kal"]]["gebiet"], t["von"], t["bis"], t["de"], t["fr"])
             for t in d["termine"] if kal[t["kal"]]["art"] == "ferien"}
    fehler += [f"Ferien nur in Excel: {x}" for x in sorted(excel - seite)]
    fehler += [f"Ferien nur auf Seite: {x}" for x in sorted(seite - excel)]

    # Feiertage: Stern in der Excel = teilweise auf der Seite
    excel = {(GEBIET[r["Gebiet"]], iso(r["von"]), iso(r["bis"]), r["Bezeichnung (DE)"], r["Bezeichnung (FR)"])
             for r in zeilen(wb, "Feiertage (öffentlich)")}
    stern = lambda t: "*" if t.get("teilweise") and not KEIN_FEIERTAG.search(t["de"] + t["fr"]) else ""
    seite = {(kal[t["kal"]]["gebiet"], t["von"], t["bis"], t["de"] + stern(t), t["fr"] + stern(t))
             for t in d["termine"] if kal[t["kal"]]["art"] == "feiertage"}
    fehler += [f"Feiertag nur in Excel: {x}" for x in sorted(excel - seite)]
    fehler += [f"Feiertag nur auf Seite: {x}" for x in sorted(seite - excel)]
    for t in d["termine"]:
        if KEIN_FEIERTAG.search(t["de"] + t["fr"]) and not t.get("teilweise"):
            fehler.append(f"Nicht-Feiertag ohne teilweise: {t['kal']} {t['von']} {t['de']}")

    # Hinweise und Fussnoten
    hin = zeilen(wb, "Hinweise (öffentlich)")
    excel = [(GEBIET[r["Gebiet"]], r["Text (DE)"], r["Text (FR)"]) for r in hin if r["Art"] == "Hinweis"]
    seite = [(g["id"], h["de"], h["fr"]) for g in d["gebiete"] for h in g.get("hinweise", [])]
    if sorted(excel) != sorted(seite):
        fehler += [f"Hinweis nur in Excel: {x}" for x in excel if x not in seite]
        fehler += [f"Hinweis nur auf Seite: {x}" for x in seite if x not in excel]
    unbekannt = {r["Art"] for r in hin} - {"Hinweis", "Fussnote"}
    if unbekannt:
        fehler.append(f"Unbekannte Art im Blatt Hinweise: {unbekannt}")
    fuss = {GEBIET[r["Gebiet"]] for r in hin if r["Art"] == "Fussnote"}
    mit_stern = {kal[t["kal"]]["gebiet"] for t in d["termine"] if stern(t)}
    if fuss != mit_stern:
        fehler.append(f"Fussnote (* teilweise) in Excel für {sorted(fuss)}, Sterne auf Seite für {sorted(mit_stern)}")

    # Nichts anderes auf der Seite
    arten = {k["art"] for k in d["kalender"]}
    if arten - {"ferien", "feiertage"}:
        fehler.append(f"Weitere Kalenderarten auf der Seite: {sorted(arten - {'ferien', 'feiertage'})}")

    if fehler:
        print("\n".join(fehler))
        print(f"{len(fehler)} Abweichungen")
        sys.exit(1)
    n = {a: sum(1 for t in d["termine"] if kal[t["kal"]]["art"] == a) for a in ("ferien", "feiertage")}
    print(f"identisch ({n['ferien']} Ferien, {n['feiertage']} Feiertage, {len(seite)} Hinweise, Fussnoten {sorted(fuss)})")


if __name__ == "__main__":
    main()
