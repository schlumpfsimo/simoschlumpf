"""Die acht Rechnungen aus Abschnitt 3.4. Liest die erzeugten Dateien, schreibt rechnung.json.

Aufruf: python3 werkzeug/rechnung.py [--bis JAHR]

Setzerinnen und Setzer öffnen weder dieses Skript noch rechnung.json (Abschnitt 8).
"""
import sys, math, collections, itertools
from gemeinsam import *

def lade():
    st = {s["id"]: s for s in laden("stellungen.json")["stellungen"]}
    sch = sorted(laden("schritte.json")["schritte"], key=schluessel)
    vb = laden("verbindungen.json")["verbindungen"]
    return st, sch, vb

def aufloesen(sid, st):
    s, _ = finde_stellung(sid, st)
    return s

def zustaende(schritte, st, bis=None):
    """1. Zustand je Stellung: Startwert plus alle Änderungen, begrenzt auf 0 bis 4.
    Gibt Endzustand und den Zustand unmittelbar vor jedem Schritt zurück."""
    z = {}
    vor = {}
    for s in schritte:
        if bis is not None and s["jahr"] > bis:
            break
        vor[s["id"]] = {}
        for r in s["rollen"]:
            sid = r["stellung"]
            if sid not in z:
                basis = aufloesen(sid, st)
                z[sid] = list(basis["start"]) if basis else [2, 2, 2, 2, 2]
            vor[s["id"]][sid] = list(z[sid])
        for r in s["rollen"]:
            sid = r["stellung"]
            z[sid] = [max(0, min(4, a + b)) for a, b in zip(z[sid], r["zahlen"])]
    return z, vor

def netto(z):
    return sum(z[:4])

def art(sid, st):
    s = aufloesen(sid, st)
    return s.get("art") if s else "person"

def groesse(sid, st):
    s = aufloesen(sid, st)
    return s.get("groesse", 1) if s else 1

def je_schritt(schritte, st, vor):
    out = {}
    for s in schritte:
        if s["id"] not in vor:
            continue
        mensch = [r for r in s["rollen"] if art(r["stellung"], st) in MENSCHLICH]
        natur = [r for r in s["rollen"] if art(r["stellung"], st) == "natur"]
        # 2. Nettoänderung je Rolle (Mittel über die Stellungen der Rolle)
        rollen_netto = {}
        for rolle in ROLLEN:
            rs = [r for r in s["rollen"] if r["rolle"] == rolle]
            if rs:
                rollen_netto[rolle] = round(sum(netto(r["zahlen"]) for r in rs) / len(rs), 3)
        # 3. V1: alle Tragenden zählen gleich (Entscheid Simo 29.11.2026); zum Vergleich nach groesse
        g = [(groesse(r["stellung"], st), netto(r["zahlen"])) for r in mensch]
        v1 = sum(b for _, b in g) / len(g) if g else 0.0
        v1g = sum(a * b for a, b in g) / sum(a for a, _ in g) if g and sum(a for a, _ in g) else 0.0
        # 4. V2: gewichtet nach Verfügung plus Stimme vor dem Schritt
        h = [(vor[s["id"]][r["stellung"]][1] + vor[s["id"]][r["stellung"]][3], netto(r["zahlen"])) for r in mensch]
        sw = sum(a for a, _ in h)
        v2 = sum(a * b for a, b in h) / sw if sw else 0.0
        # 5. Natur
        nat = sum(r["zahlen"][2] for r in natur)
        # Signatur: 5 Rollen mal 5 Achsen, je Rolle gemittelt
        sig = []
        for rolle in ROLLEN:
            rs = [r["zahlen"] for r in s["rollen"] if r["rolle"] == rolle]
            sig += [sum(x[i] for x in rs) / len(rs) if rs else 0.0 for i in range(5)]
        kennung = ("Macht auf Kosten der Leben" if v2 > 0 and v1 < 0 else
                   "gegen das Gefälle" if v1 > 0 and v2 < 0 else "")
        out[s["id"]] = {"jahr": s["jahr"], "ereignis": s["ereignis"], "v1_rechnung": round(v1, 3), "v1_nach_groesse": round(v1g, 3),
                        "v2_gefaelle": round(v2, 3), "natur": nat, "rollen_netto": rollen_netto,
                        "kennung": kennung, "signatur": [round(x, 3) for x in sig]}
    return out

def kosinus(a, b):
    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(x * x for x in b))
    return sum(x * y for x, y in zip(a, b)) / (na * nb) if na and nb else 0.0

def reime(js, schwelle=0.9, max_paare=400):
    """6. Reim: Kosinus-Ähnlichkeit zweier Signaturen, nur Paare mit mindestens 30 Jahren Abstand."""
    ids = list(js)
    paare = []
    for a, b in itertools.combinations(ids, 2):
        if abs(js[a]["jahr"] - js[b]["jahr"]) < 30:
            continue
        k = kosinus(js[a]["signatur"], js[b]["signatur"])
        if k >= schwelle:
            paare.append((round(k, 3), a, b))
    paare.sort(reverse=True)
    return [{"a": a, "b": b, "kosinus": k, "a_titel": js[a]["ereignis"], "b_titel": js[b]["ereignis"],
             "a_jahr": js[a]["jahr"], "b_jahr": js[b]["jahr"]} for k, a, b in paare[:max_paare]], len(paare)

def speicher(schritte, st):
    """7. Speicher je Stellung: Macht (positive Änderungen auf Achse 2 und 4), Spannung (negative Nettoänderungen)."""
    m, sp, n = collections.Counter(), collections.Counter(), collections.Counter()
    for s in schritte:
        for r in s["rollen"]:
            z = r["zahlen"]
            m[r["stellung"]] += max(0, z[1]) + max(0, z[3])
            if netto(z) < 0:
                sp[r["stellung"]] += netto(z)
            n[r["stellung"]] += 1
    return {k: {"macht": m[k], "spannung": sp[k], "schritte": n[k]} for k in n}

def wegfall(schritte, vb, aus):
    """8. Wegfall: Ein Schritt fällt aus. Folgeschritte fallen, wenn alle harten Vorgänger weggefallen sind.
    Folgeschritte mit weicher Verbindung werden als unsicher markiert."""
    hart = collections.defaultdict(set)
    weich = collections.defaultdict(set)
    for v in vb:
        (hart if v["haerte"] == "hart" else weich)[v["nach"]].add(v["von"])
    weg = {aus}
    unsicher = set()
    for s in schritte:  # zeitlich geordnet
        i = s["id"]
        if i in weg:
            continue
        if hart[i] and hart[i] <= weg:
            weg.add(i)
        elif (hart[i] & weg) or (weich[i] & weg):
            unsicher.add(i)
    return weg, unsicher - weg

def summen(js):
    v1 = [x["v1_rechnung"] for x in js.values()]
    return {"schritte": len(js), "v1_summe": round(sum(v1), 2),
            "macht_auf_kosten": sum(1 for x in js.values() if x["kennung"] == "Macht auf Kosten der Leben"),
            "gegen_gefaelle": sum(1 for x in js.values() if x["kennung"] == "gegen das Gefälle"),
            "natur_summe": sum(x["natur"] for x in js.values())}

def main():
    bis = int(sys.argv[sys.argv.index("--bis") + 1]) if "--bis" in sys.argv else None
    st, sch, vb = lade()
    sch = [s for s in sch if s.get("rollen")]
    z, vor = zustaende(sch, st, bis)
    js = je_schritt(sch, st, vor)
    rm, n_reime = reime(js)
    sp = speicher([s for s in sch if s["id"] in js], st)
    wf = {}
    for s in sch:
        if s["id"] not in js:
            continue
        weg, uns = wegfall(sch, vb, s["id"])
        if len(weg) > 1 or s.get("rang") == 1:
            eintrag = {"faellt_mit": sorted(weg - {s["id"]}), "unsicher": sorted(uns)}
            if s.get("rang") == 1:
                rest = [x for x in sch if x["id"] not in weg]
                z2, vor2 = zustaende(rest, st, bis)
                eintrag["summen_ohne"] = summen(je_schritt(rest, st, vor2))
            wf[s["id"]] = eintrag
    speichern("rechnung.json", {
        "hinweis": "Alle Zahlen sind Setzungen (s). Ergebnis eines erklärten Spiels, keine Messung.",
        "bis": bis, "summen": summen(js), "anzahl_reime_ab_0_9": n_reime,
        "zustand_ende": {k: v for k, v in sorted(z.items())},
        "je_schritt": js, "reime": rm, "speicher": sp, "wegfall": wf})
    print(summen(js), "Reime:", n_reime)

if __name__ == "__main__":
    main()
