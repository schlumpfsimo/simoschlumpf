"""Gemeinsame Konstanten und Hilfen für Revolution/Revolution."""
import json, os, glob

BASIS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def pfad(*teile):
    return os.path.join(BASIS, *teile)

def laden(datei, standard=None):
    p = datei if os.path.isabs(datei) else pfad(datei)
    if not os.path.exists(p):
        return standard
    with open(p, encoding="utf-8") as f:
        return json.load(f)

def speichern(datei, daten):
    p = datei if os.path.isabs(datei) else pfad(datei)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False, indent=1)
        f.write("\n")

ACHSEN = ["eigene_zeit", "verfuegung", "leben_bestand", "stimme", "erfasstheit"]
ROLLEN = ["entscheidet", "gewinnt", "zahlt", "traegt", "widersteht"]
REGIONEN = {"SAS": "Südasien", "OAS": "Ostasien", "SOA": "Südostasien und Ozeanien", "ZAS": "Zentralasien",
            "NAW": "Westasien und Nordafrika", "WAF": "Westafrika", "OSA": "Ost-, Zentral- und Südafrika",
            "EUR": "Europa", "NAM": "Nordamerika", "LAK": "Lateinamerika und Karibik", "GLO": "überregional"}
TAETIGKEITEN = {"sammeln", "acker", "vieh", "textil", "bergbau", "fabrik", "haus", "handel", "grundbesitz",
                "kapital", "staat", "militaer", "wissen", "transport", "klick", "gemeinschaft", "glaube",
                "n_boden", "n_wald", "n_wasser", "n_luft", "n_tiere", "n_arten", "tier_nutz", "tier_wild"}
STATUS = {"frei", "lohn", "gebunden", "versklavt"}
GESCHLECHT = {"w", "m", "kind"}
ARTEN = {"person", "gemeinwesen", "staat", "unternehmen", "tier", "natur"}
FELDER = {"energie": 130, "information": 150, "nahrung_land": 130, "arbeit": 160, "sorge": 130,
          "staat": 130, "ketten": 120, "natur": 50}
ZEITRAEUME = [("vor 3000 v. u. Z.", -10**9, -3000, 40), ("3000 v. u. Z. bis 500", -3000, 500, 80),
              ("500 bis 1500", 500, 1500, 120), ("1500 bis 1750", 1500, 1750, 150),
              ("1750 bis 1850", 1750, 1850, 150), ("1850 bis 1945", 1850, 1945, 180),
              ("1945 bis 1990", 1945, 1990, 140), ("1990 bis 2026", 1990, 10**6, 140)]
# (Code oder Gruppe, Regionen, Art, Prozent)
REGIONSQUOTEN = [("EUR", ["EUR"], "max", 22), ("NAM", ["NAM"], "max", 12),
                 ("Afrika", ["WAF", "OSA"], "min", 15), ("SAS", ["SAS"], "min", 12), ("OAS", ["OAS"], "min", 12),
                 ("LAK", ["LAK"], "min", 8), ("NAW", ["NAW"], "min", 8), ("SOA", ["SOA"], "min", 5),
                 ("ZAS", ["ZAS"], "min", 3)]
MERKMALE = {"frauen", "widerstand", "nicht_geschehen", "idee", "schweiz", "alternative"}
VERBINDUNGSTYPEN = {"ermoeglicht", "veranlasst", "uebertragung", "widerstand", "ersetzt", "rueckkehr", "krise"}
MENSCHLICH = {"person", "gemeinwesen", "staat", "unternehmen", "tier"}

def zeitraum(jahr):
    for name, lo, hi, _ in ZEITRAEUME:
        if lo <= jahr < hi:
            return name
    return "?"

def stapeldateien():
    return sorted(glob.glob(pfad("stapel", "S*.json")))

def id_teile(sid):
    return sid.split(".")

def vorfahren(sid):
    t = id_teile(sid)
    return [".".join(t[:i]) for i in range(len(t) - 1, 0, -1)]

def finde_stellung(sid, stellungen):
    """Gibt die gesetzte Stellung oder den nächsthöheren gesetzten Knoten zurück (Vererbung)."""
    if sid in stellungen:
        return stellungen[sid], False
    for v in vorfahren(sid):
        if v in stellungen:
            return stellungen[v], True
    return None, False

def schluessel(schritt):
    return (schritt["jahr"], schritt.get("reihenfolge", 0), schritt["id"])
