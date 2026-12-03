// Prüft daten/oberrhein-JAHR.json gegen den gemeinsamen Standard (Format 2).
// Aufruf im Ordner vacances-rhin-sup:  node werkzeug/datenpruefung.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const { pruefeDaten } = require(path.join(root, "oberrhein-kalender.js"));
let fehler = 0;
for (const f of fs.readdirSync(path.join(root, "daten")).filter(f => /^oberrhein-\d{4}\.json$/.test(f))) {
  const d = JSON.parse(fs.readFileSync(path.join(root, "daten", f), "utf8"));
  const p = pruefeDaten(d);
  if (p.length) { console.error(`${f}: ${p.length} Fehler`); p.forEach(x => console.error("  " + x)); fehler += p.length; }
  else console.log(`${f}: entspricht dem Standard (${d.kalender.length} Kalender, ${d.termine.length} Termine)`);
}
process.exit(fehler ? 1 : 0);
