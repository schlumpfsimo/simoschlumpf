// Prüft die Kalenderdateien unter ics/de und ics/fr gegen daten/oberrhein-JAHR.json:
// genau die Ferien und Feiertage der Seite, ganztägig, DTEND = letzter Tag + 1, sonst nichts.
// Aufruf im Ordner vacances-rhin-sup:  node werkzeug/ics-pruefen.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const datei = fs.readdirSync(path.join(root, "daten")).filter(f => /^oberrhein-\d{4}\.json$/.test(f)).sort().pop();
const d = JSON.parse(fs.readFileSync(path.join(root, "daten", datei), "utf8"));
const kal = Object.fromEntries(d.kalender.map(k => [k.id, k]));
const geb = Object.fromEntries(d.gebiete.map(g => [g.id, g]));
const plus1 = s => { const x = new Date(s + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10).replace(/-/g, ""); };
const KURZ = { ferien: "Ferien", feiertage: "Feiertag" };
const erwartet = ts => ts.map(t => {
  const k = kal[t.kal], keinFt = /kein Feiertag|non férié/.test(t.de + " " + t.fr);
  const sum = `${KURZ[k.art]} ${geb[k.gebiet].kurz}: ${t.de === t.fr ? t.de : t.de + " / " + t.fr}${t.teilweise && !keinFt ? " *" : ""}`;
  return [t.von.replace(/-/g, ""), plus1(t.bis), sum].join("|");
}).sort();

function lies(f) {
  const text = fs.readFileSync(f, "utf8").replace(/\r\n[ \t]/g, "");
  const ev = [];
  for (const b of text.split("BEGIN:VEVENT").slice(1)) {
    const g = n => { const m = b.match(new RegExp("^" + n + "[;:](.*)$", "m")); return m ? m[1].replace(/^VALUE=DATE:/, "") : null; };
    ev.push({ start: g("DTSTART"), ende: g("DTEND"), sum: g("SUMMARY").replace(/\\([,;\\])/g, "$1"), roh: b });
  }
  return { ev };
}

let fehler = 0, n = 0;
const melde = s => { console.error(s); fehler++; };
for (const lang of ["de", "fr"]) {
  const dir = path.join(root, "ics", lang);
  const soll = new Set([...d.kalender.map(k => k.id + ".ics"), "alle.ics"]);
  const ist = new Set(fs.readdirSync(dir));
  for (const f of ist) if (!soll.has(f)) melde(`${lang}/${f}: Datei gehört nicht zur Seite`);
  for (const f of soll) {
    if (!ist.has(f)) { melde(`${lang}/${f}: fehlt`); continue; }
    const { ev } = lies(path.join(dir, f));
    for (const e of ev) {
      if (!/^\d{8}$/.test(e.start || "") || !/^\d{8}$/.test(e.ende || "")) melde(`${lang}/${f}: nicht ganztägig: ${e.sum}`);
      if (!/^DTSTART;VALUE=DATE:/m.test(e.roh) || !/^DTEND;VALUE=DATE:/m.test(e.roh)) melde(`${lang}/${f}: ohne VALUE=DATE: ${e.sum}`);
    }
    const ts = f === "alle.ics" ? d.termine : d.termine.filter(t => t.kal === f.replace(/\.ics$/, ""));
    const a = erwartet(ts), b = ev.map(e => [e.start, e.ende, e.sum].join("|")).sort();
    const sa = new Set(a), sb = new Set(b);
    a.filter(x => !sb.has(x)).forEach(x => melde(`${lang}/${f}: fehlt ${x}`));
    b.filter(x => !sa.has(x)).forEach(x => melde(`${lang}/${f}: zu viel ${x}`));
    if (a.length !== b.length) melde(`${lang}/${f}: ${b.length} Ereignisse statt ${a.length}`);
    n += ev.length;
  }
}
if (fehler) { console.error(`${fehler} Fehler`); process.exit(1); }
console.log(`Kalenderdateien stimmen: ${d.termine.length} Termine je Sprache in alle.ics, ${n} Ereignisse in allen Dateien, nur Ferien und Feiertage der Seite`);
