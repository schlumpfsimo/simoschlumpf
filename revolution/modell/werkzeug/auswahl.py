"""Phase B: führt die Kandidatendateien zusammen und kürzt nach Quote auf 1000.

Aufruf: python3 werkzeug/auswahl.py [--ziel 1000]
Schreibt kandidaten.json. Gestrichene bleiben mit gewaehlt=false und Grund erhalten.
Bereits vorhandene Entscheide (Feld «fest»: true/false) in kandidaten.json werden respektiert.
"""
import sys, glob, collections
from gemeinsam import *

def main():
    if "--neu" not in sys.argv and any(k.get("id") for k in laden("kandidaten.json", {"kandidaten": []})["kandidaten"]):
        sys.exit("kandidaten.json hat schon ids. Sie werden nie geändert. Nur mit --neu (und Protokolleintrag) neu vergeben.")
    ziel = int(sys.argv[sys.argv.index("--ziel") + 1]) if "--ziel" in sys.argv else 1000
    alt = {k["kid"]: k for k in laden("kandidaten.json", {"kandidaten": []})["kandidaten"]}
    ks = []
    for d in sorted(glob.glob(pfad("kandidaten", "K_*.json"))):
        for k in laden(d)["kandidaten"]:
            k = dict(k)
            if k["kid"] in alt:
                for f in ("fest", "streichgrund", "bearbeitung"):
                    if f in alt[k["kid"]]:
                        k[f] = alt[k["kid"]][f]
            ks.append(k)
    for k in ks:
        k["zeitraum"] = zeitraum(k["jahr"])
        k["gewaehlt"] = not str(k.get("uebernahme", "")).startswith("nein") and k.get("fest", True) is not False
        if not k["gewaehlt"] and "streichgrund" not in k:
            k["streichgrund"] = k.get("uebernahme") or "von Hand gestrichen"
    soll_zeit = {n: s * ziel / 1000 for n, _, _, s in ZEITRAEUME}
    soll_feld = {f: s * ziel / 1000 for f, s in FELDER.items()}

    def zaehlen():
        g = [k for k in ks if k["gewaehlt"]]
        return (g, collections.Counter(k["zeitraum"] for k in g), collections.Counter(k["region"] for k in g),
                collections.Counter(k["feld"] for k in g), collections.Counter(m for k in g for m in k.get("merkmale", [])),
                collections.Counter(k["rang"] for k in g))

    def score(k, n, cz, cr, cf, cm, crg):
        s = {3: 3.0, 2: 0.5, 1: -10.0}[k["rang"]]
        if k.get("alt_id") or k.get("probe_id"):
            s -= 1.5
        if k.get("fest"):
            s -= 100
        s += 3.0 * (cz[k["zeitraum"]] - soll_zeit[k["zeitraum"]]) / max(1, soll_zeit[k["zeitraum"]]) * 10
        s += 2.0 * (cf[k["feld"]] - soll_feld[k["feld"]]) / max(1, soll_feld[k["feld"]]) * 10
        r = k["region"]
        anteil = 100 * cr[r] / n
        for name, regs, art, p in REGIONSQUOTEN:
            if r in regs:
                ist = 100 * sum(cr[x] for x in regs) / n
                if art == "max":
                    s += 2.0 * (ist - p)
                else:
                    s += 2.0 * (ist - p - 1)
        if r == "GLO":
            s += 1.0
        mind = {"widerstand": 0.15 * n, "idee": 0.10 * n, "frauen": 0.25 * n, "nicht_geschehen": 60, "alternative": 80, "schweiz": 20}
        for m in k.get("merkmale", []):
            if m in mind and cm[m] <= mind[m] * 1.15:
                s -= 4.0
            if m == "schweiz" and cm[m] > 30:
                s += 3.0
        return s

    while True:
        g, cz, cr, cf, cm, crg = zaehlen()
        if len(g) <= ziel:
            break
        # nur aus Zeiträumen streichen, die über dem Soll liegen
        kand = [k for k in g if cz[k["zeitraum"]] > soll_zeit[k["zeitraum"]] and not k.get("fest")]
        if not kand:
            kand = [k for k in g if not k.get("fest")]
        k = max(kand, key=lambda k: score(k, len(g), cz, cr, cf, cm, crg))
        k["gewaehlt"] = False
        k["streichgrund"] = "Quote (automatisch gekürzt)"
    g = sorted([k for k in ks if k["gewaehlt"]], key=lambda k: (k["jahr"], k["kid"]))
    for i, k in enumerate(g, 1):
        k["id"] = f"E{i:04d}"
    for k in ks:
        if not k["gewaehlt"]:
            k["id"] = None
    # Stapel: je 50, die spätesten zuerst (S01 = jüngste)
    for i, k in enumerate(reversed(g)):
        k["stapel"] = f"S{i // 50 + 1:02d}"
    speichern("kandidaten.json", {"hinweis": "Phase B. gewaehlt=true sind die Schritte. id E0001 bis E1000 nach Jahr. Stapel S01 sind die jüngsten.",
                                  "kandidaten": sorted(ks, key=lambda k: (k["jahr"], k["kid"]))})
    print(len(ks), "Kandidaten,", len(g), "gewählt")

if __name__ == "__main__":
    main()
