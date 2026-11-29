"""Legt aus kandidaten.json die Stapelgerüste stapel/Sxx.json an. Bestehende Stapel werden nicht überschrieben.

Aufruf: python3 werkzeug/stapel_anlegen.py [S01 S02 …]
"""
import sys, os, collections
from gemeinsam import *

def main():
    kd = laden("kandidaten.json")["kandidaten"]
    alt = {x["id"]: x for x in laden(os.path.join(BASIS, "..", "..", "bon", "revolution", "revolution-nodes.json"))}
    probe = {x["id"]: x for x in laden("beilagen/probe/schritte.json")["schritte"]}
    nach = collections.defaultdict(list)
    for k in kd:
        if k.get("gewaehlt"):
            nach[k["stapel"]].append(k)
    wahl = sys.argv[1:] or sorted(nach)
    for name in wahl:
        p = pfad("stapel", f"{name}.json")
        if os.path.exists(p):
            print(name, "existiert, übersprungen")
            continue
        ks = sorted(nach[name], key=lambda k: (k["jahr"], k["id"]))
        schritte = []
        for k in ks:
            hinweise = []
            if k.get("alt_id") and k["alt_id"] in alt:
                a = alt[k["alt_id"]]
                hinweise.append(f"Alter Eintrag {k['alt_id']}: {a.get('event')} / {a.get('change')}. Gewinner: {a.get('gained')}. Zahlende: {a.get('paid')}. Quelle (ungeprüft): {a.get('source')}")
            if k.get("probe_id") and k["probe_id"] in probe:
                b = probe[k["probe_id"]]
                hinweise.append(f"Probe {k['probe_id']}: {b.get('ereignis')}. Quelle (ungeprüft): {b.get('quelle')}")
            schritte.append({"id": k["id"], "alt_id": k.get("alt_id", ""), "probe_id": k.get("probe_id", ""),
                             "jahr": k["jahr"], "datum": k.get("datum", ""), "reihenfolge": 1,
                             "ort": k.get("ort", ""), "region": k["region"], "ereignis": k["titel"],
                             "rang": k["rang"], "faden": k["feld"], "art": k.get("art", "material"),
                             "merkmale": k.get("merkmale", []),
                             "notiz_kandidat": k.get("notiz", ""), "zahlende_kandidat": k.get("zahlende", ""),
                             "hinweise_altbestand": hinweise})
        jahre = [k["jahr"] for k in ks]
        speichern(p, {"stapel": name, "zeitraum": f"{min(jahre)} bis {max(jahre)}", "status": "in_arbeit",
                      "arbeitsschritte": {"recherche": "", "quellenpruefung": "", "zahlen": "", "verbindungen": "", "gegenlesen": ""},
                      "schritte": schritte, "quellen": [], "verbindungen": [], "stellungen_neu": [], "log": []})
        print(name, len(schritte), "Schritte", min(jahre), max(jahre))

if __name__ == "__main__":
    main()
