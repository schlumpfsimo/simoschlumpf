"""Pfad der Geschichte: Weltzustand nach jedem Schritt als Weg, Abzweigungen ohne den Schritt, Reime.
Schreibt demo/pfad.json für demo/pfad.html. Aufruf: python3 werkzeug/pfad.py

Achsen (Begründung in BERICHT.md, Abschnitt Pfad):
  gefaelle  Abstand der mittleren Verfügung zwischen oberem und unterem Viertel der menschlichen Stellungen
  leben     mittleres Leben/Bestand der menschlichen Stellungen
  verfuegung mittlere Verfügung (nur für die Ansicht «Stellungen»)
Menschlich heisst wie in rechnung.py: Personen, Gemeinwesen, Staaten, Unternehmen, Tiere; ohne Natur.
Alle Stellungen zählen gleich (Entscheid 3 vom 29.11.2026).

Menge: alle menschlichen Stellungen, die in irgendeinem Schritt vorkommen, fest von Anfang an mit ihrem Startwert.
Jedes Wegstück ist die Wirkung genau eines Schritts: Wert nach dem Schritt minus Wert davor. Weil die Menge fest
ist, ist der Pfad zugleich der Weltwert selbst (Start plus Summe der Wirkungen), und jeder Schritt wiegt in jeder
Epoche gleich. Preis: Stellungen, die es noch nicht gibt, zählen mit ihrem Startwert mit.

Abzweigung: Rechnung 8 (Wegfall) aus rechnung.py. Der Schritt und die hart abhängigen Folgeschritte fallen weg,
der Rest wird neu gerechnet. Das zeigt «ohne den Schritt», nicht «mit der Alternative».
"""
import collections
import numpy as np
from gemeinsam import *
from rechnung import lade, aufloesen, art, wegfall, je_schritt, zustaende

V, L = 1, 2  # Achsen-Index Verfügung, Leben/Bestand


class Menge:
    """Zählt Verfügung und Leben über eine Menge von Stellungen, damit Viertel schnell berechnet sind."""
    def __init__(self):
        self.hv = [0] * 5
        self.sl = 0
        self.n = 0

    def rein(self, z, k=1):
        self.hv[z[V]] += k
        self.sl += k * z[L]
        self.n += k

    def werte(self):
        if not self.n:
            return None
        q = self.n / 4
        def viertel(reihe):
            rest, s = q, 0.0
            for wert in reihe:
                h = self.hv[wert]
                nimm = min(h, rest)
                s += nimm * wert
                rest -= nimm
                if rest <= 1e-12:
                    break
            return s / q
        oben, unten = viertel(range(4, -1, -1)), viertel(range(5))
        vm = sum(w * h for w, h in enumerate(self.hv)) / self.n
        return oben - unten, self.sl / self.n, vm


def wirkungen(schritte, st, gruppe, alle):
    """Je Schritt die Wirkung auf (gefaelle, leben, verfuegung) jeder Gruppe.
    gruppe(sid) gibt die Gruppen einer Stellung zurück (z. B. ["welt", "EUR"]); leer = nicht gezählt.
    alle: feste Menge der Stellungen, die von Anfang an mit ihrem Startwert zählen. So wiegt jeder Schritt
    in jeder Epoche gleich viel (sonst bewegen frühe Schritte den Mittelwert stark, weil wenige Stellungen da sind)."""
    z, mengen, grp = {}, collections.defaultdict(Menge), {}
    out = []
    for sid in alle:
        b = aufloesen(sid, st)
        z[sid] = list(b["start"]) if b else [2, 2, 2, 2, 2]
        grp[sid] = gruppe(sid)
        for g in grp[sid]:
            mengen[g].rein(z[sid])
    for s in schritte:
        betroffen = {g for r in s["rollen"] for g in grp[r["stellung"]]}
        vor = {g: mengen[g].werte() for g in betroffen}
        for r in s["rollen"]:
            sid = r["stellung"]
            alt = z[sid]
            z[sid] = [max(0, min(4, a + b)) for a, b in zip(alt, r["zahlen"])]
            for g in grp[sid]:
                mengen[g].rein(alt, -1)
                mengen[g].rein(z[sid])
        d = {}
        for g in betroffen:
            a, b = vor[g], mengen[g].werte()
            d[g] = tuple(y - x for x, y in zip(a, b))
        out.append((s["id"], d, {g: mengen[g].n for g in betroffen}))
    return out, z


def main():
    st, sch, vb = lade()
    sch = [s for s in sch if s.get("rollen")]
    reg = {s["id"]: s.get("region") for s in st.values()}

    def region(sid):
        b = aufloesen(sid, st)
        return (b or {}).get("region") or sid.split(".")[0]

    def gruppe(sid):
        if art(sid, st) not in MENSCHLICH:
            return []
        return ["welt", region(sid)]

    alle = sorted({r["stellung"] for s in sch for r in s["rollen"]})
    w, z_ende = wirkungen(sch, st, gruppe, alle)
    m0 = collections.defaultdict(Menge)
    for sid in alle:
        for g in gruppe(sid):
            b = aufloesen(sid, st)
            m0[g].rein(list(b["start"]) if b else [2, 2, 2, 2, 2])
    start = m0["welt"].werte()
    welt = [d.get("welt", (0.0, 0.0, 0.0)) for _, d, _ in w]
    regionen = {}
    for r in REGIONEN:
        werte, an = [], False
        for _, d, n in w:
            if r in d:
                an = True
            werte.append(d.get(r, (0.0, 0.0, 0.0)) if an else None)
        regionen[r] = werte

    m = Menge()
    for sid, zz in z_ende.items():
        if art(sid, st) in MENSCHLICH:
            m.rein(zz)
    ende = m.werte()

    # Reime: Kosinus der Signaturen (rechnung.py, Rechnung 6), nur aussagekräftige Signaturen
    _, vor = zustaende(sch, st)
    js = je_schritt(sch, st, vor)
    X = np.array([js[s["id"]]["signatur"] for s in sch], dtype=float)
    nz = (X != 0).sum(1)
    rollen_besetzt = np.array([sum(1 for r in range(5) if X[n, r*5:r*5+5].any()) for n in range(len(X))])
    inf = (nz >= 4) & (rollen_besetzt >= 2)
    Y = X / np.maximum(np.linalg.norm(X, axis=1, keepdims=True), 1e-9)
    K = Y @ Y.T
    jahre = np.array([s["jahr"] for s in sch])
    reime = []
    for n in range(len(sch)):
        if not inf[n]:
            reime.append([])
            continue
        ok = inf & (np.abs(jahre - jahre[n]) >= 30) & (K[n] >= 0.9)
        ok[n] = False
        idx = np.where(ok)[0]
        idx = idx[np.argsort(-K[n, idx])][:40]
        reime.append([[int(i), round(float(K[n, i]), 3)] for i in idx])

    # Abzweigungen an Schritten mit belegter Alternative
    pos = {s["id"]: n for n, s in enumerate(sch)}
    abzw = []
    for n, s in enumerate(sch):
        if not s.get("alternativen"):
            continue
        weg, uns = wegfall(sch, vb, s["id"])
        rest = [x for x in sch if x["id"] not in weg]
        wr, _ = wirkungen(rest, st, lambda sid: ["welt"] if art(sid, st) in MENSCHLICH else [], alle)
        dr = {pos[i]: d.get("welt", (0.0, 0.0, 0.0)) for i, d, _ in wr}
        # nur die Stücke, die vom echten Pfad abweichen (weggefallen: Wirkung 0)
        folge = [(k, dr.get(k, (0.0, 0.0, 0.0))) for k in range(n, len(sch))
                 if abs(dr.get(k, (0.0, 0.0))[0] - welt[k][0]) > 1e-7 or abs(dr.get(k, (0.0, 0.0))[1] - welt[k][1]) > 1e-7]
        abzw.append({"bei": n, "faellt_mit": len(weg) - 1, "unsicher": len(uns),
                     "alternative": s["alternativen"][0]["text"],
                     "beleg": s["alternativen"][0].get("beleg", ""),
                     "anders": [[i, round(d[0], 6), round(d[1], 6)] for i, d in folge]})

    # Ausgewählte Stellungen: eigener Zustand (Verfügung, Leben) nach jedem Schritt, an dem sie beteiligt sind
    zaehl = collections.Counter(r["stellung"] for s in sch for r in s["rollen"])
    wahl = ["SAS.textil.frei.w.bengalen", "EUR.kapital", "ZAS.vieh.frei.kasachen", "ZAS.vieh.frei.kasachen.sowjet"]
    wahl += [sid for sid, k in zaehl.most_common() if k >= 8 and sid not in wahl and art(sid, st) in MENSCHLICH][:40]
    stellungen = {}
    z = {}
    for n, s in enumerate(sch):
        for r in s["rollen"]:
            sid = r["stellung"]
            if sid not in z:
                b = aufloesen(sid, st)
                z[sid] = list(b["start"]) if b else [2, 2, 2, 2, 2]
                if sid in wahl:
                    stellungen.setdefault(sid, {"name": (b or {}).get("name", sid), "punkte": [[n, z[sid][V], z[sid][L], 1]]})
            z[sid] = [max(0, min(4, a + b)) for a, b in zip(z[sid], r["zahlen"])]
            if sid in wahl:
                stellungen[sid]["punkte"].append([n, z[sid][V], z[sid][L], 0])

    schritte = [{"id": s["id"], "jahr": s["jahr"], "ereignis": s["ereignis"], "region": s["region"], "faden": s["faden"],
                 "beleg": s["beleg_ereignis"], "rang": s.get("rang"), "v1": js[s["id"]]["v1_rechnung"],
                 "d": [round(x, 6) for x in welt[n]]} for n, s in enumerate(sch)]
    speichern("demo/pfad.json", {
        "hinweis": "Vorläufig: ganze Stufen, Entscheide 1 und 2 vom 29.11.2026 noch nicht umgesetzt. Alle Zahlen sind Setzungen (s). "
                   "Jedes Wegstück ist die Wirkung eines Schritts auf eine feste Menge aller Stellungen (spätere zählen mit Startwert).",
        "achsen": {"gefaelle": "Verfügung: oberes minus unteres Viertel der menschlichen Stellungen, in Stufen",
                   "leben": "mittleres Leben/Bestand der menschlichen Stellungen, in Stufen",
                   "verfuegung": "mittlere Verfügung der menschlichen Stellungen, in Stufen"},
        "start_absolut": [round(x, 3) for x in start], "ende_absolut": [round(x, 3) for x in ende],
        "menge": len([x for x in alle if art(x, st) in MENSCHLICH]),
        "regionen_start": {r: [round(x, 4) for x in m0[r].werte()] for r in REGIONEN if m0[r].n},
        "regionen_menge": {r: m0[r].n for r in REGIONEN}, "regionen_namen": REGIONEN,
        "schritte": schritte,
        "regionen": {r: [None if x is None else [round(x[0], 6), round(x[1], 6)] for x in v] for r, v in regionen.items()},
        "reime": reime, "abzweigungen": abzw, "stellungen": stellungen})
    sw = np.cumsum(np.array(welt), axis=0)
    print("Schritte", len(sch), "Abzweigungen", len(abzw), "Stellungen", len(stellungen),
          "Reimpaare", sum(len(r) for r in reime) // 2)
    print("Summe Wirkung Welt (gefaelle, leben, verfuegung):", [round(x, 3) for x in sw[-1]], "Start", [round(x, 3) for x in start], "Ende", [round(x, 3) for x in ende])


if __name__ == "__main__":
    main()
