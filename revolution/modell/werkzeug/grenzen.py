"""Findet Stellungen, deren Zustand über die Schritte unter 0 oder über 4 fallen würde (Kappung).
Kappung heisst: Ein Teil der gesetzten Änderung geht in der Rechnung verloren. Häufigster Grund: Startwert zeigt
schon den Zustand nach dem ersten Schritt. Aufruf: python3 werkzeug/grenzen.py [--alle]"""
import sys, collections
from gemeinsam import *
alle = "--alle" in sys.argv
st = {s["id"]: s for s in laden("stellungen_basis.json")["stellungen"]}
schritte = []
for f in stapeldateien():
    d = laden(f)
    if not alle and d["status"] != "fertig" and not d["arbeitsschritte"].get("zahlen"):
        continue
    for s in d.get("stellungen_neu", []):
        st.setdefault(s["id"], s)
    schritte += [s for s in d["schritte"] if s.get("rollen") and not s.get("verworfen")]
schritte.sort(key=schluessel)
z, kapp = {}, collections.defaultdict(list)
for s in schritte:
    for r in s["rollen"]:
        sid = r["stellung"]
        if sid not in z:
            b, _ = finde_stellung(sid, st)
            z[sid] = list(b["start"]) if b else [2] * 5
        neu = [a + c for a, c in zip(z[sid], r["zahlen"])]
        for i, v in enumerate(neu):
            if v < 0 or v > 4:
                kapp[sid].append((s["id"], ACHSEN[i], v))
        z[sid] = [max(0, min(4, v)) for v in neu]
verlust = sum(abs(v - max(0, min(4, v))) for l in kapp.values() for _, _, v in l)
print(len(kapp), "Stellungen mit Kappung,", sum(len(l) for l in kapp.values()), "Fälle, verlorene Stufen", verlust)
for sid, l in sorted(kapp.items(), key=lambda x: -len(x[1]))[:40]:
    print(sid, l[:4])
