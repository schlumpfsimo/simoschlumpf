"""Prüfskript nach Abschnitt 10 des Manuskripts.

Aufruf:
  python3 werkzeug/pruefen.py               prüft Kandidaten, alle fertigen Stapel, Gesamtstand
  python3 werkzeug/pruefen.py --stapel S03  prüft einen Stapel streng, auch wenn er in Arbeit ist
  python3 werkzeug/pruefen.py --ohne-zahlen --stapel S03   wie oben, aber Zahlen und Rollen dürfen fehlen
  python3 werkzeug/pruefen.py --quoten      nur Quotentabellen

Bricht mit Exit-Code 1 ab, wenn Fehler gefunden werden.
"""
import sys, re, difflib, collections, json
from gemeinsam import *

fehler, warnungen = [], []
def F(m): fehler.append(m)
def W(m): warnungen.append(m)

PFLICHT = ["id", "jahr", "datum", "reihenfolge", "ort", "region", "ereignis", "beschreibung", "rang", "faden",
           "ketten", "art", "koennen", "beschlossen", "entscheider", "mehrfach_erfunden", "alternativen",
           "geschlossen", "merkmale", "zahlende", "zahlende_text", "quellen", "beleg_ereignis", "beleg_zahlen",
           "strittig", "rollen", "stoss_von_aussen", "gegengelesen"]

def text_pruefen(wo, t):
    if not isinstance(t, str):
        return
    if "ß" in t:
        F(f"{wo}: ß statt ss")
    if "„" in t or "“" in t:
        W(f"{wo}: deutsche Anführungszeichen statt «»")

def pruefe_stellung(s, wo):
    for k in ["id", "name", "art", "region", "groesse", "startjahr", "start", "beleg_start", "ketten", "hinweis"]:
        if k not in s:
            F(f"{wo} Stellung {s.get('id')}: Feld {k} fehlt")
    sid = s.get("id", "")
    t = sid.split(".")
    if t[0] not in REGIONEN:
        F(f"{wo} Stellung {sid}: Region {t[0]} unbekannt")
    if len(t) < 2 or t[1] not in TAETIGKEITEN:
        F(f"{wo} Stellung {sid}: Tätigkeit unbekannt")
    if s.get("art") not in ARTEN:
        F(f"{wo} Stellung {sid}: art {s.get('art')} ungültig")
    if any(x in STATUS or x in GESCHLECHT for x in t[2:]) and s.get("art") != "person":
        F(f"{wo} Stellung {sid}: Status oder Geschlecht bei art {s.get('art')}")
    for x in t[2:]:
        if not re.fullmatch(r"[a-z0-9_]+", x):
            F(f"{wo} Stellung {sid}: Glied {x} ungültig")
    if len(t) > 1 and t[1].startswith("n_") and s.get("art") != "natur":
        F(f"{wo} Stellung {sid}: Natur-Tätigkeit, aber art {s.get('art')}")
    if len(t) > 1 and t[1].startswith("tier_") and s.get("art") != "tier":
        F(f"{wo} Stellung {sid}: Tier-Tätigkeit, aber art {s.get('art')}")
    st = s.get("start", [])
    if not (isinstance(st, list) and len(st) == 5 and all(isinstance(v, int) and 0 <= v <= 4 for v in st)):
        F(f"{wo} Stellung {sid}: start muss fünf ganze Zahlen 0 bis 4 sein")
    if not (isinstance(s.get("groesse"), int) and 1 <= s["groesse"] <= 5):
        F(f"{wo} Stellung {sid}: groesse 1 bis 5")
    if not isinstance(s.get("startjahr"), int):
        F(f"{wo} Stellung {sid}: startjahr keine ganze Zahl")
    text_pruefen(f"{wo} Stellung {sid}", s.get("name"))

def pruefe_schritt(s, wo, quellen, stellungen, ohne_zahlen=False):
    sid = s.get("id", "?")
    w = f"{wo} {sid}"
    for k in PFLICHT:
        if k not in s:
            if ohne_zahlen and k in ("rollen", "stoss_von_aussen", "gegengelesen"):
                continue
            F(f"{w}: Feld {k} fehlt")
    if s.get("teil_von") and not re.fullmatch(r"E1\d{3}", sid):
        F(f"{w}: Teilschritt braucht id ab E1001")
    if not re.fullmatch(r"E\d{4}", sid):
        F(f"{w}: id-Form")
    if not isinstance(s.get("jahr"), int):
        F(f"{w}: jahr keine ganze Zahl")
    if not isinstance(s.get("reihenfolge", 0), int):
        F(f"{w}: reihenfolge keine ganze Zahl")
    if s.get("region") not in REGIONEN:
        F(f"{w}: region {s.get('region')}")
    if len(s.get("ereignis", "")) > 80:
        F(f"{w}: ereignis länger als 80 Zeichen")
    if s.get("rang") not in (1, 2, 3):
        F(f"{w}: rang")
    if s.get("faden") not in FELDER:
        F(f"{w}: faden {s.get('faden')}")
    if s.get("art") not in ("material", "idee"):
        F(f"{w}: art")
    if s.get("koennen") not in (-1, 0, 1, 2):
        F(f"{w}: koennen")
    for k in ("beschlossen", "mehrfach_erfunden"):
        if s.get(k) not in ("ja", "nein", "unklar"):
            F(f"{w}: {k}")
    for m in s.get("merkmale", []):
        if m not in MERKMALE:
            F(f"{w}: Merkmal {m} unbekannt")
    if s.get("art") == "idee" and "idee" not in s.get("merkmale", []):
        W(f"{w}: art idee ohne Merkmal idee")
    for a in s.get("alternativen", []):
        if not isinstance(a, dict) or not a.get("text") or a.get("beleg") not in ("b", "t", "e"):
            F(f"{w}: Alternative unvollständig")
    if s.get("alternativen") and "alternative" not in s.get("merkmale", []):
        W(f"{w}: Alternative ohne Merkmal alternative")
    if s.get("zahlende") not in ("benannt", "nicht bekannt"):
        F(f"{w}: zahlende fehlt oder ungültig")
    if s.get("zahlende") == "benannt" and not s.get("zahlende_text"):
        F(f"{w}: zahlende benannt, aber zahlende_text leer")
    if s.get("beleg_ereignis") not in ("b", "t", "e", "g"):
        F(f"{w}: beleg_ereignis")
    if s.get("beleg_zahlen") not in ("s",) and s.get("beleg_zahlen") not in quellen:
        W(f"{w}: beleg_zahlen weder s noch Quellenschlüssel")
    st = s.get("strittig", {})
    if not isinstance(st, dict) or st.get("wert") not in ("ja", "nein") or (st.get("wert") == "ja" and not st.get("gegenposition")):
        F(f"{w}: strittig unvollständig")
    qs = s.get("quellen", [])
    if not qs:
        F(f"{w}: keine Quelle")
    for k in qs:
        if k not in quellen:
            F(f"{w}: Quelle {k} nicht im Verzeichnis")
    if s.get("beleg_ereignis") == "b":
        gute = [k for k in qs if k in quellen and quellen[k].get("pruefstatus") == "b" and quellen[k].get("abgerufen")]
        if not gute:
            F(f"{w}: beleg_ereignis b ohne abgerufene Quelle")
        elif all("wikipedia" in (quellen[k].get("apa", "") + quellen[k].get("url", "")).lower() for k in gute):
            F(f"{w}: Wikipedia als einzige Quelle für b")
    for k in ("ereignis", "beschreibung", "zahlende_text", "geschlossen", "entscheider"):
        text_pruefen(f"{w} {k}", s.get(k))
    if ohne_zahlen and not s.get("rollen"):
        return
    rollen = s.get("rollen", [])
    if not rollen:
        F(f"{w}: keine Rollen")
    hat_zahl = False
    for r in rollen:
        if r.get("rolle") not in ROLLEN:
            F(f"{w}: Rolle {r.get('rolle')}")
        z = r.get("zahlen")
        if not (isinstance(z, list) and len(z) == 5 and all(isinstance(v, int) and -4 <= v <= 4 for v in z)):
            F(f"{w}: zahlen bei {r.get('stellung')} ungültig")
            continue
        if r.get("rolle") in ("zahlt", "traegt"):
            hat_zahl = True
        if not r.get("begruendung"):
            F(f"{w}: Begründung fehlt bei {r.get('stellung')}")
        text_pruefen(f"{w} Begründung", r.get("begruendung"))
        stg, geerbt = finde_stellung(r.get("stellung", ""), stellungen)
        if stg is None:
            F(f"{w}: Stellung {r.get('stellung')} existiert nicht")
            continue
        if geerbt:
            W(f"{w}: Stellung {r.get('stellung')} nicht gesetzt, erbt von {stg['id']}")
        if stg.get("startjahr", -10**9) > s.get("jahr", 0):
            F(f"{w}: Stellung {stg['id']} beginnt {stg['startjahr']}, nach dem Schritt")
        if r.get("rolle") == "traegt" and stg.get("art") != "natur":
            F(f"{w}: Rolle traegt bei {stg['id']}, art {stg.get('art')}")
        if stg.get("art") == "natur" and r.get("rolle") != "traegt":
            F(f"{w}: Natur {stg['id']} mit Rolle {r.get('rolle')}")
        if stg.get("art") == "natur" and any(z[i] for i in (0, 1, 3, 4)):
            W(f"{w}: Natur {stg['id']} mit Zahlen ausserhalb Achse 3")
        if any(abs(v) > 2 for v in z):
            W(f"{w}: Änderung über ±2 bei {stg['id']} (zulässig, aber prüfen)")
    if s.get("zahlende") == "benannt" and not hat_zahl:
        F(f"{w}: zahlende benannt, aber keine Rolle zahlt oder traegt")

KEIN_DOPPEL = [set(p) for p in (laden("werkzeug/kein_doppel.json", {"paare": []})["paare"])]

def titel_worte(apa):
    m = re.search(r"\)\.\s*(.+)", apa)
    s = (m.group(1) if m else apa)[:120].lower()
    return {w for w in re.findall(r"[a-zà-ÿ]{4,}", s)}

def titel_gleich(a, b):
    wa, wb = titel_worte(a), titel_worte(b)
    if not wa or not wb:
        return True
    return len(wa & wb) / min(len(wa), len(wb)) >= 0.5

def doppelte(schritte, wo):
    nach_jahr = collections.defaultdict(list)
    for s in schritte:
        nach_jahr[s["jahr"]].append(s)
    jahre = sorted(nach_jahr)
    for j in jahre:
        kand = nach_jahr[j] + nach_jahr.get(j + 1, [])
        for i, a in enumerate(nach_jahr[j]):
            for b in kand:
                if b is a or (b["jahr"] == j and kand.index(b) <= i):
                    continue
                ta, tb = a.get("ereignis") or a.get("titel", ""), b.get("ereignis") or b.get("titel", "")
                if {ta, tb} in KEIN_DOPPEL:
                    continue
                if difflib.SequenceMatcher(None, ta.lower(), tb.lower()).ratio() > 0.72:
                    F(f"{wo}: möglicher Doppeleintrag {a.get('id') or a.get('kid')} / {b.get('id') or b.get('kid')}: «{ta}» / «{tb}»")

def quoten(eintraege, titel):
    n = len(eintraege)
    if not n:
        return f"\n{titel}: keine Einträge\n"
    out = [f"\n### {titel} (n = {n})\n", "| Zeitraum | Soll | Ist |", "|---|---|---|"]
    c = collections.Counter(zeitraum(e["jahr"]) for e in eintraege)
    for name, _, _, soll in ZEITRAEUME:
        out.append(f"| {name} | {soll} | {c.get(name, 0)} |")
    out += ["", "| Region | Regel | Ist % |", "|---|---|---|"]
    c = collections.Counter(e.get("region") for e in eintraege)
    for name, regs, art, p in REGIONSQUOTEN:
        ist = 100 * sum(c.get(r, 0) for r in regs) / n
        ok = ist <= p if art == "max" else ist >= p
        out.append(f"| {name} | {art} {p} % | {ist:.1f} {'' if ok else '(!)'} |")
    out.append(f"| GLO | – | {100 * c.get('GLO', 0) / n:.1f} |")
    out += ["", "| Feld | Soll | Ist |", "|---|---|---|"]
    c = collections.Counter(e.get("faden") or e.get("feld") for e in eintraege)
    for f, soll in FELDER.items():
        out.append(f"| {f} | {soll} | {c.get(f, 0)} |")
    c = collections.Counter(e.get("rang") for e in eintraege)
    m = collections.Counter(x for e in eintraege for x in e.get("merkmale", []))
    out += ["", "| Weitere | Soll | Ist |", "|---|---|---|",
            f"| Rang 1 | ~40 | {c.get(1, 0)} |", f"| Rang 2 | ~260 | {c.get(2, 0)} |", f"| Rang 3 | ~700 | {c.get(3, 0)} |",
            f"| Widerstand | ≥15 % | {100 * m['widerstand'] / n:.1f} % |",
            f"| Ideen | ≥10 % | {100 * m['idee'] / n:.1f} % |",
            f"| Frauen | ≥25 % | {100 * m['frauen'] / n:.1f} % |",
            f"| Nicht geschehen | ≥60 | {m['nicht_geschehen']} |",
            f"| Belegte Alternative | ≥80 | {m['alternative']} |",
            f"| Schweiz | 20–30 | {m['schweiz']} |"]
    return "\n".join(out) + "\n"

def main():
    args = sys.argv[1:]
    nur = args[args.index("--stapel") + 1] if "--stapel" in args else None
    ohne = "--ohne-zahlen" in args
    kd = laden("kandidaten.json", {"kandidaten": []})
    gewaehlt = [k for k in kd["kandidaten"] if k.get("gewaehlt")]
    eids = {k["id"]: k for k in gewaehlt if k.get("id")}
    if "--quoten" in args:
        print(quoten(gewaehlt, "Auswahl in kandidaten.json"))
        return
    basis = laden("stellungen_basis.json", {"stellungen": []})
    stellungen = {}
    for s in basis["stellungen"]:
        pruefe_stellung(s, "Basis")
        if s["id"] in stellungen:
            F(f"Basis: Stellung {s['id']} doppelt")
        stellungen[s["id"]] = s
    alle_stapel = []
    for d in stapeldateien():
        try:
            alle_stapel.append(laden(d))
        except json.JSONDecodeError as e:
            F(f"{d}: ungültiges JSON ({e})")
    # Stellungen und Quellen aus allen Stapeln (auch in Arbeit), damit Verweise gelten
    quellen = {}
    for st in alle_stapel:
        for s in st.get("stellungen_neu", []):
            if s["id"] not in stellungen:
                pruefe_stellung(s, st["stapel"])
                stellungen[s["id"]] = s
        for q in st.get("quellen", []):
            for k in ("schluessel", "apa", "pruefstatus"):
                if k not in q:
                    F(f"{st['stapel']} Quelle {q.get('schluessel')}: Feld {k} fehlt")
            if q.get("pruefstatus") not in ("b", "t", "e"):
                F(f"{st['stapel']} Quelle {q.get('schluessel')}: pruefstatus ungültig")
            if q.get("pruefstatus") == "b" and not q.get("abgerufen"):
                F(f"{st['stapel']} Quelle {q.get('schluessel')}: b ohne Abrufdatum")
            if q.get("pruefstatus") == "b" and "wikipedia.org" in (q.get("url") or ""):
                F(f"{st['stapel']} Quelle {q.get('schluessel')}: Wikipedia als b")
            alt = quellen.get(q["schluessel"])
            if alt is not None and alt is not q and not titel_gleich(alt.get("apa", ""), q.get("apa", "")):
                (F if st.get("status") == "fertig" else W)(f"{st['stapel']} Quelle {q['schluessel']}: Schlüssel bezeichnet in einem anderen Stapel ein anderes Werk")
            quellen.setdefault(q["schluessel"], q)
    fertige = []
    alle_ids = {}
    for st in alle_stapel:
        streng = st.get("status") == "fertig" or st.get("stapel") == nur
        if nur and st.get("stapel") != nur and st.get("status") != "fertig":
            continue
        for s in st.get("schritte", []):
            if s.get("id") in alle_ids:
                F(f"{st['stapel']}: id {s.get('id')} doppelt (auch in {alle_ids[s['id']]})")
            alle_ids[s.get("id")] = st["stapel"]
            if s.get("verworfen"):
                W(f"{st['stapel']} {s.get('id')}: verworfen ({s['verworfen']})")
                continue
            if eids and s.get("id") not in eids and s.get("teil_von") not in eids:
                F(f"{st['stapel']} {s.get('id')}: nicht in der Auswahl von kandidaten.json")
            if streng:
                pruefe_schritt(s, st["stapel"], quellen, stellungen, ohne_zahlen=ohne and st.get("stapel") == nur)
            if st.get("status") == "fertig":
                fertige.append(s)
        if streng and not (ohne and st.get("stapel") == nur):
            jahr = {s["id"]: (s["jahr"], s.get("reihenfolge", 0)) for x in alle_stapel for s in x.get("schritte", [])}
            for k in eids.values():
                jahr.setdefault(k["id"], (k["jahr"], 0))
            eingehend = collections.Counter()
            for v in st.get("verbindungen", []):
                for k in ("von", "nach", "typ", "haerte", "beleg"):
                    if k not in v:
                        F(f"{st['stapel']} Verbindung {v}: Feld {k} fehlt")
                if v.get("typ") not in VERBINDUNGSTYPEN:
                    F(f"{st['stapel']} Verbindung {v.get('von')}>{v.get('nach')}: typ {v.get('typ')}")
                if v.get("haerte") not in ("hart", "weich"):
                    F(f"{st['stapel']} Verbindung {v.get('von')}>{v.get('nach')}: haerte")
                if v.get("beleg") not in ("b", "t", "e", "s"):
                    F(f"{st['stapel']} Verbindung {v.get('von')}>{v.get('nach')}: beleg")
                a, b = v.get("von"), v.get("nach")
                if a not in jahr or b not in jahr:
                    F(f"{st['stapel']} Verbindung {a}>{b}: Schritt fehlt")
                    continue
                if jahr[a][0] > jahr[b][0]:
                    F(f"{st['stapel']} Verbindung {a}>{b}: läuft rückwärts in der Zeit ({jahr[a][0]} > {jahr[b][0]})")
                if a == b:
                    F(f"{st['stapel']} Verbindung {a}>{b}: auf sich selbst")
                eingehend[b] += 1
            ein_global = collections.Counter(v["nach"] for x in alle_stapel for v in x.get("verbindungen", []))
            for s in st.get("schritte", []):
                if s.get("verworfen"):
                    continue
                if not ein_global[s["id"]] and not s.get("stoss_von_aussen") and s["jahr"] > -1000000:
                    F(f"{st['stapel']} {s['id']}: keine eingehende Verbindung und kein Stoss von aussen")
    doppelte(fertige, "Fertige Schritte")
    if gewaehlt:
        doppelte([dict(k, ereignis=k["titel"]) for k in gewaehlt], "Kandidatenauswahl")
    for w in warnungen[:60]:
        print("Warnung:", w)
    if len(warnungen) > 60:
        print(f"… und {len(warnungen) - 60} weitere Warnungen")
    print(quoten(gewaehlt, "Auswahl (Soll-Plan aus kandidaten.json)"))
    print(quoten(fertige, "Fertige Schritte"))
    for f in fehler:
        print("FEHLER:", f)
    print(f"{len(fehler)} Fehler, {len(warnungen)} Warnungen")
    sys.exit(1 if fehler else 0)

if __name__ == "__main__":
    main()
