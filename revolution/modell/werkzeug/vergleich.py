"""Vergleicht die blinde Doppelsetzung mit der ursprünglichen Setzung (Abschnitt 8, Punkt 4).

Aufruf: python3 werkzeug/vergleich.py doppelsetzung/blind_A_ergebnis.json [weitere …]
Schreibt doppelsetzung/vergleich.json und gibt eine Zusammenfassung aus.
Gleiche Stellung: gleiche id oder gleicher Vorfahre auf Ebene Region.Tätigkeit.
"""
import sys, glob, collections
from gemeinsam import *

def kern(sid):
    return ".".join(sid.split(".")[:2])

def main():
    orig = {}
    for f in stapeldateien():
        for s in laden(f)["schritte"]:
            orig[s["id"]] = s
    blind = {}
    for f in sys.argv[1:]:
        for s in laden(f)["schritte"]:
            blind[s["id"]] = s
    zeilen, achsen_diff = [], []
    abweichung_gross, gleich_innert_1, verglichen = 0, 0, 0
    nur_orig, nur_blind = 0, 0
    netto_paare = []
    for sid, b in sorted(blind.items()):
        o = orig.get(sid)
        if not o or not o.get("rollen"):
            continue
        def gruppe(rollen):
            g = collections.defaultdict(list)
            for r in rollen:
                g[(kern(r["stellung"]), r["rolle"])].append(r["zahlen"])
            return {k: [sum(z[i] for z in v) / len(v) for i in range(5)] for k, v in g.items()}
        go, gb = gruppe(o["rollen"]), gruppe(b["rollen"])
        for k in set(go) | set(gb):
            if k not in gb:
                nur_orig += 1; continue
            if k not in go:
                nur_blind += 1; continue
            d = [abs(a - c) for a, c in zip(go[k], gb[k])]
            verglichen += 1
            achsen_diff.append(d)
            netto_paare.append((sum(go[k][:4]), sum(gb[k][:4])))
            if max(d) > 1:
                abweichung_gross += 1
                zeilen.append({"id": sid, "stellung_kern": k[0], "rolle": k[1], "original": go[k], "blind": gb[k]})
            else:
                gleich_innert_1 += 1
    mittel = [round(sum(x[i] for x in achsen_diff) / len(achsen_diff), 2) for i in range(5)] if achsen_diff else []
    vorzeichen = sum(1 for a, b in netto_paare if (a > 0) == (b > 0) or a == b == 0)
    erg = {"schritte_verglichen": len([s for s in blind if s in orig]),
           "rollenpaare_verglichen": verglichen,
           "innert_einer_stufe": gleich_innert_1,
           "mehr_als_eine_stufe": abweichung_gross,
           "anteil_innert_einer_stufe": round(gleich_innert_1 / verglichen, 3) if verglichen else None,
           "mittlere_abweichung_je_achse": mittel,
           "gleiches_vorzeichen_netto": round(vorzeichen / len(netto_paare), 3) if netto_paare else None,
           "rollen_nur_original": nur_orig, "rollen_nur_blind": nur_blind,
           "abweichungen": zeilen}
    speichern("doppelsetzung/vergleich.json", erg)
    print({k: v for k, v in erg.items() if k != "abweichungen"})

if __name__ == "__main__":
    main()
