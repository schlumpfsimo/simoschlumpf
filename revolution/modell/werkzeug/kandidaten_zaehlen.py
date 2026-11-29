"""Zählt eine oder mehrere Kandidatendateien nach den Quoten. Aufruf: python3 werkzeug/kandidaten_zaehlen.py kandidaten/K_*.json"""
import sys, json, collections
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from gemeinsam import *
from pruefen import quoten
ks = []
for d in sys.argv[1:]:
    ks += json.load(open(d, encoding="utf-8"))["kandidaten"]
fehl = [k.get("kid") for k in ks if k.get("feld") not in FELDER or k.get("region") not in REGIONEN or k.get("rang") not in (1, 2, 3)
        or not isinstance(k.get("jahr"), int) or any(m not in MERKMALE for m in k.get("merkmale", [])) or len(k.get("titel", "")) > 80]
print(quoten([k for k in ks if not str(k.get("uebernahme", "")).startswith("nein")], "Kandidaten"))
print("Ungültige Einträge:", fehl or "keine")
print("Nicht übernommen:", sum(1 for k in ks if str(k.get("uebernahme", "")).startswith("nein")))
