"""Benennt einen Quellenschlüssel in einem Stapel um (Quelle, Schritte, Verbindungen).
Aufruf: python3 werkzeug/schluessel_umbenennen.py S12 alt neu"""
import sys
from gemeinsam import *
st, alt, neu = sys.argv[1:4]
p = pfad("stapel", f"{st}.json"); d = laden(p); n = 0
for q in d["quellen"]:
    if q["schluessel"] == alt: q["schluessel"] = neu; n += 1
for s in d["schritte"]:
    if alt in s.get("quellen", []):
        s["quellen"] = [neu if k == alt else k for k in s["quellen"]]; n += 1
    for a in s.get("alternativen", []):
        if a.get("gewaehr") == alt: a["gewaehr"] = neu
for v in d["verbindungen"]:
    if v.get("quelle") == alt: v["quelle"] = neu; n += 1
d["log"].append(f"Koordination 2026-11-29: Quellenschlüssel {alt} in {neu} umbenannt, weil {alt} in einem anderen Stapel ein anderes Werk bezeichnet.")
speichern(p, d); print(st, alt, "->", neu, n, "Stellen")
