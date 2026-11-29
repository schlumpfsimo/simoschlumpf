"""Schliesst einen gegengelesenen Stapel ab: status fertig, Prüfung, Zusammenführung, Protokollzeile.
Aufruf: python3 werkzeug/abschliessen.py S02 "Frage-8-Text"
"""
import sys, json, subprocess, collections
from gemeinsam import *
name, f8 = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "")
p = pfad("stapel", f"{name}.json"); d = laden(p)
if not d["arbeitsschritte"].get("gegenlesen"):
    sys.exit(f"{name}: nicht gegengelesen")
alt = d["status"]; d["status"] = "fertig"; speichern(p, d)
r = subprocess.run([sys.executable, pfad("werkzeug", "pruefen.py")], capture_output=True, text=True)
if r.returncode:
    d["status"] = alt; speichern(p, d)
    print("\n".join(l for l in r.stdout.splitlines() if l.startswith("FEHLER"))[:3000]); sys.exit(f"{name}: Prüfung fehlgeschlagen, Status zurückgesetzt")
subprocess.run([sys.executable, pfad("werkzeug", "zusammenfuehren.py")], check=True)
sch = [s for s in d["schritte"] if not s.get("verworfen")]
c = collections.Counter(s["beleg_ereignis"] for s in sch)
jahre = [s["jahr"] for s in sch]
zeile = (f"| {name} | {min(jahre)}–{max(jahre)} | {len(sch)} | {c['b']}/{c['t']}/{c['e']}/{c['g']} | "
         f"{sum(len(s['rollen']) for s in sch)} | {len(d['stellungen_neu'])} | {len(d['verbindungen'])} | fertig, gegengelesen 29.11. |")
t = open(pfad("PROTOKOLL.md"), encoding="utf-8").read()
kopf = "### Frage 8 je Stapel (wer fehlt)"
vor, nach = t.split(kopf)
vor = vor.rstrip("\n") + "\n" + zeile + "\n\n"
nach = nach.rstrip("\n") + (f"\n- {name}: {f8}" if f8 else "") + "\n"
open(pfad("PROTOKOLL.md"), "w", encoding="utf-8").write(vor + kopf + nach)
print(zeile)
