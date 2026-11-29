"""Zeigt den Arbeitsstand aller Stapel."""
from gemeinsam import *
for d in stapeldateien():
    try:
        s = laden(d)
    except Exception as e:
        print(d, "ungültig", e); continue
    a = s["arbeitsschritte"]; sch = s["schritte"]
    print(s["stapel"], s["status"], "| R", bool(a["recherche"]), "Q", bool(a["quellenpruefung"]), "Z", bool(a["zahlen"]),
          "G", bool(a["gegenlesen"]), "| beschr", sum(1 for x in sch if x.get("beschreibung")), "rollen", sum(1 for x in sch if x.get("rollen")),
          "quellen", len(s["quellen"]), "verb", len(s["verbindungen"]))
