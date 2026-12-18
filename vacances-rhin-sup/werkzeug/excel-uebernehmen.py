"""Übernimmt Ferien, Feiertage und Hinweise aus der Excel-Datei zum Oberrheinkalender
in daten/oberrhein-JAHR.json. Gelesen werden nur die drei öffentlichen Blätter.

Aufruf im Ordner vacances-rhin-sup:
    python3 werkzeug/excel-uebernehmen.py PFAD/ZUR/DATEI.xlsx 2026-12-18

Die Excel-Datei gehört nicht ins Repository (sie enthält halböffentliche Blätter).
Quellen und Namen der Gebiete und Kalender bleiben aus der bestehenden JSON-Datei.
"""
import json, re, sys
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
BLAETTER = ("Ferien (öffentlich)", "Feiertage (öffentlich)", "Hinweise (öffentlich)")
GEBIET = {"Baden-Württemberg": "bw", "Rheinland-Pfalz": "rp", "Elsass": "als", "Basel-Stadt": "bas",
          "Basel-Landschaft": "bl", "Solothurn": "so", "Aargau": "ag", "Jura": "ju"}
KEIN_FEIERTAG = re.compile(r"kein Feiertag|non férié")


def iso(v):
    return v.strftime("%Y-%m-%d")


def zeilen(wb, blatt):
    rows = list(wb[blatt].iter_rows(values_only=True))
    kopf = rows[0]
    return [dict(zip(kopf, r)) for r in rows[1:] if any(x is not None for x in r)]


def lese_excel(pfad):
    wb = openpyxl.load_workbook(pfad, data_only=True, read_only=True)
    fehlend = [b for b in BLAETTER if b not in wb.sheetnames]
    if fehlend:
        sys.exit("Blätter fehlen: " + ", ".join(fehlend))
    return {b: zeilen(wb, b) for b in BLAETTER}


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    xlsx, stand = sys.argv[1], sys.argv[2]
    x = lese_excel(xlsx)
    datei = sorted((ROOT / "daten").glob("oberrhein-*.json"))[-1]
    alt = json.loads(datei.read_text("utf-8"))

    kalender = []
    for k in alt["kalender"]:
        if k["art"] not in ("ferien", "feiertage"):
            continue
        k = {f: v for f, v in k.items() if f != "hinweis"}
        kalender.append(k)

    termine = []
    for r in x["Ferien (öffentlich)"]:
        termine.append({"kal": GEBIET[r["Gebiet"]] + "-ferien", "von": iso(r["von"]), "bis": iso(r["bis"]),
                        "de": r["Ferien (DE)"].strip(), "fr": r["Ferien (FR)"].strip(), "quelle": 0})
    for r in x["Feiertage (öffentlich)"]:
        de, fr = r["Bezeichnung (DE)"].strip(), r["Bezeichnung (FR)"].strip()
        t = {"kal": GEBIET[r["Gebiet"]] + "-feiertage", "von": iso(r["von"]), "bis": iso(r["bis"]),
             "de": de.rstrip("*").strip(), "fr": fr.rstrip("*").strip(), "quelle": 0}
        # Stern in der Excel = teilweise; Fasnacht und andere Nicht-Feiertage ebenso (hohles Quadrat in der PowerPoint)
        if de.endswith("*") or KEIN_FEIERTAG.search(de):
            t["teilweise"] = True
        termine.append(t)
    termine.sort(key=lambda t: (t["von"], t["kal"], t["bis"], t["de"]))

    gebiete = []
    for g in alt["gebiete"]:
        g = {f: v for f, v in g.items() if f != "hinweise"}
        h = [{"de": r["Text (DE)"].strip(), "fr": r["Text (FR)"].strip()}
             for r in x["Hinweise (öffentlich)"] if GEBIET[r["Gebiet"]] == g["id"] and r["Art"] == "Hinweis"]
        if h:
            g["hinweise"] = h
        gebiete.append(g)

    neu = {
        "format": 3,
        "jahr": alt["jahr"],
        "stand": stand,
        "titel": {"de": "Schulferien und Feiertage am Oberrhein",
                  "fr": "Vacances scolaires et jours fériés dans le Rhin supérieur"},
        "hinweis": {"de": "Ohne Gewähr, massgebend sind die Kalender der zuständigen Behörden. Angrenzende Wochenenden sind in den Ferien eingeschlossen.",
                    "fr": "Sans garantie, seuls les calendriers des autorités compétentes font foi. Les week-ends attenants sont compris dans les vacances."},
        "pdf": "Vacances scolaires et jours fériés Rhin supérieur 2027 - Schulferien und Feiertage Oberrhein 2027.pdf",
        "gebiete": gebiete,
        "kalender": kalender,
        "termine": termine,
    }
    z = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    teile = []
    for k, v in neu.items():
        if isinstance(v, list):
            teile.append(f" {z(k)}: [\n" + ",\n".join("  " + z(e) for e in v) + "\n ]")
        else:
            teile.append(f" {z(k)}: {z(v)}")
    datei.write_text("{\n" + ",\n".join(teile) + "\n}\n", "utf-8")
    print(f"{datei.name}: {len(kalender)} Kalender, {len(termine)} Termine, "
          f"{sum(len(g.get('hinweise', [])) for g in gebiete)} Hinweise")


if __name__ == "__main__":
    main()
