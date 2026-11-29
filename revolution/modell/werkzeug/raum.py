"""Signaturraum: Hauptkomponenten (PCA) der 25-dimensionalen Signaturen und Haufen (k-means).
Schreibt demo/raum.json für die 3D-Ansicht. Aufruf: python3 werkzeug/raum.py [k]
Vorbehalt: Die Achsen sind Stufen (0 bis 4), keine Messwerte; die Projektion verzerrt."""
import sys, json
import numpy as np
from gemeinsam import *
K = int(sys.argv[1]) if len(sys.argv) > 1 else 8
S = {s["id"]: s for s in laden("schritte.json")["schritte"]}
R = laden("rechnung.json")
J = R["je_schritt"]
ids = [i for i, j in J.items() if any(j["signatur"])]
X = np.array([J[i]["signatur"] for i in ids], dtype=float)
mu = X.mean(0)
U, s, Vt = np.linalg.svd(X - mu, full_matrices=False)
var = (s ** 2) / (s ** 2).sum()
P = (X - mu) @ Vt[:3].T
namen = [f"{r}:{a}" for r in ROLLEN for a in ACHSEN]
def lad(v):
    o = np.argsort(-np.abs(v))[:5]
    return [{"merkmal": namen[i], "gewicht": round(float(v[i]), 3)} for i in o]
# k-means, deterministisch (Startpunkte: k-means++ mit festem Zufall)
rng = np.random.default_rng(20261129)
Y = X / np.maximum(np.linalg.norm(X, axis=1, keepdims=True), 1e-9)  # Richtung, wie beim Kosinus
c = [Y[rng.integers(len(Y))]]
for _ in range(K - 1):
    d = np.min([((Y - ci) ** 2).sum(1) for ci in c], axis=0)
    c.append(Y[rng.choice(len(Y), p=d / d.sum())])
C = np.array(c)
for _ in range(100):
    lab = np.argmax(Y @ C.T, axis=1)
    C2 = np.array([Y[lab == k].mean(0) if (lab == k).any() else C[k] for k in range(K)])
    C2 /= np.maximum(np.linalg.norm(C2, axis=1, keepdims=True), 1e-9)
    if np.allclose(C2, C): break
    C = C2
haufen = []
for k in range(K):
    m = [ids[i] for i in np.where(lab == k)[0]]
    nah = sorted(m, key=lambda i: -float(Y[ids.index(i)] @ C[k]))[:6]
    haufen.append({"k": k, "anzahl": len(m), "kern": lad(C[k]),
                   "beispiele": [{"id": i, "jahr": S[i]["jahr"], "ereignis": S[i]["ereignis"]} for i in nah]})
punkte = [{"id": i, "x": round(float(P[n, 0]), 3), "y": round(float(P[n, 1]), 3), "z": round(float(P[n, 2]), 3),
           "k": int(lab[n]), "jahr": S[i]["jahr"], "ereignis": S[i]["ereignis"], "region": S[i]["region"],
           "faden": S[i]["faden"], "beleg": S[i]["beleg_ereignis"], "v1": J[i]["v1_rechnung"], "v2": J[i]["v2_gefaelle"]}
          for n, i in enumerate(ids)]
pos = {p["id"]: p for p in punkte}
# Reime neu: nur aussagekräftige Signaturen (mind. 4 Einträge, mind. 2 Rollen), mind. 150 Jahre, andere Region
inf = [n for n, i in enumerate(ids) if (X[n] != 0).sum() >= 4 and sum(1 for r in range(5) if X[n, r*5:r*5+5].any()) >= 2]
reime = []
for a in range(len(inf)):
    for b in range(a + 1, len(inf)):
        ia, ib = ids[inf[a]], ids[inf[b]]
        if abs(S[ia]["jahr"] - S[ib]["jahr"]) < 150 or S[ia]["region"] == S[ib]["region"]: continue
        k = float(Y[inf[a]] @ Y[inf[b]])
        if k >= 0.9: reime.append({"a": ia, "b": ib, "kosinus": round(k, 3)})
reime.sort(key=lambda r: -r["kosinus"]); reime = reime[:300]
speichern("demo/raum.json", {"hinweis": "Vorläufig: ganze Stufen. Alle Zahlen sind Setzungen. Projektion auf drei Hauptkomponenten.",
    "varianz": [round(float(v), 3) for v in var[:3]], "achsen": [lad(Vt[i]) for i in range(3)],
    "haufen": haufen, "punkte": punkte, "reime": reime, "ohne_signatur": len(J) - len(ids)})
print("Punkte", len(punkte), "Varianz", [round(float(v), 3) for v in var[:6]], "Reime", len(reime))
for i in range(3): print("PC", i + 1, lad(Vt[i])[:3])
for h in haufen: print(h["k"], h["anzahl"], [x["merkmal"] + str(x["gewicht"]) for x in h["kern"][:3]], "|", "; ".join(b["ereignis"][:30] for b in h["beispiele"][:3]))
