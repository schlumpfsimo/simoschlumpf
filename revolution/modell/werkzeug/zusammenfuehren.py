"""Baut schritte.json, verbindungen.json, quellen.json und stellungen.json aus den Stapeln.

Aufruf: python3 werkzeug/zusammenfuehren.py [--alle]
Ohne --alle werden nur Stapel mit status «fertig» übernommen.
"""
import sys
from gemeinsam import laden, speichern, stapeldateien, schluessel

def main():
    alle = "--alle" in sys.argv
    basis = laden("stellungen_basis.json", {"stellungen": []})
    stellungen = {s["id"]: s for s in basis["stellungen"]}
    schritte, verbindungen, quellen, konflikte = [], [], {}, []
    for datei in stapeldateien():
        st = laden(datei)
        if not alle and st.get("status") != "fertig":
            continue
        for s in st.get("stellungen_neu", []):
            if s["id"] in stellungen:
                if s != stellungen[s["id"]]:
                    konflikte.append(f"{st['stapel']}: Stellung {s['id']} schon vorhanden, Basis gilt")
                continue
            s = dict(s); s["herkunft"] = st["stapel"]
            stellungen[s["id"]] = s
        for q in st.get("quellen", []):
            k = q["schluessel"]
            if k in quellen and quellen[k]["apa"] != q["apa"]:
                alt = quellen[k]
                # die besser geprüfte Fassung gewinnt
                rang = {"b": 3, "t": 2, "e": 1}
                if rang.get(q.get("pruefstatus"), 0) > rang.get(alt.get("pruefstatus"), 0):
                    quellen[k] = dict(q, stapel=sorted(set(alt.get("stapel", []) + [st["stapel"]])))
                else:
                    alt["stapel"] = sorted(set(alt.get("stapel", []) + [st["stapel"]]))
                konflikte.append(f"{st['stapel']}: Quelle {k} mit abweichendem Eintrag")
            elif k in quellen:
                quellen[k]["stapel"] = sorted(set(quellen[k].get("stapel", []) + [st["stapel"]]))
            else:
                quellen[k] = dict(q, stapel=[st["stapel"]])
        for s in st.get("schritte", []):
            if s.get("verworfen"):
                continue
            s = {k: v for k, v in s.items() if k not in ("notiz_kandidat", "zahlende_kandidat", "hinweise_altbestand")}
            s["stapel"] = st["stapel"]
            schritte.append(s)
        verbindungen.extend(dict(v, stapel=st["stapel"]) for v in st.get("verbindungen", []))
    for s in schritte:
        s["quellen_apa"] = [quellen[k]["apa"] if k in quellen else f"[Schlüssel {k} fehlt]" for k in s.get("quellen", [])]
    schritte.sort(key=schluessel)
    speichern("schritte.json", {"hinweis": "Erzeugt von werkzeug/zusammenfuehren.py. Nicht von Hand ändern.",
                                "achsen": ["eigene_zeit", "verfuegung", "leben_bestand", "stimme", "erfasstheit"],
                                "schritte": schritte})
    speichern("verbindungen.json", {"hinweis": "Erzeugt. Nicht von Hand ändern.", "verbindungen": verbindungen})
    speichern("quellen.json", {"hinweis": "Erzeugt. Nicht von Hand ändern.",
                               "quellen": sorted(quellen.values(), key=lambda q: q["schluessel"])})
    speichern("stellungen.json", {"hinweis": "Erzeugt aus stellungen_basis.json und stellungen_neu der Stapel.",
                                  "schema": basis.get("schema", {}),
                                  "stellungen": sorted(stellungen.values(), key=lambda s: s["id"])})
    print(f"{len(schritte)} Schritte, {len(verbindungen)} Verbindungen, {len(quellen)} Quellen, {len(stellungen)} Stellungen")
    for k in konflikte:
        print("Hinweis:", k)

if __name__ == "__main__":
    main()
