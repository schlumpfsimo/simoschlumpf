// Erzeugt die Kalenderdateien unter ics/de und ics/fr aus daten/oberrhein-JAHR.json.
// Aufruf im Ordner vacances-rhin-sup:  node werkzeug/ics-erzeugen.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const { ics } = require(path.join(root, "oberrhein-kalender.js"));
const datei = fs.readdirSync(path.join(root, "daten")).filter(f => /^oberrhein-\d{4}\.json$/.test(f)).sort().pop();
const d = JSON.parse(fs.readFileSync(path.join(root, "daten", datei), "utf8"));
let n = 0;
for (const lang of ["de", "fr"]) {
  const dir = path.join(root, "ics", lang);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const k of d.kalender) {
    fs.writeFileSync(path.join(dir, k.id + ".ics"), ics(d, d.termine.filter(t => t.kal === k.id), lang, `${k[lang]} ${d.jahr}`));
    n++;
  }
  fs.writeFileSync(path.join(dir, "alle.ics"), ics(d, d.termine, lang, `${d.titel[lang]} ${d.jahr}`));
  n++;
}
console.log(`${n} Dateien aus ${datei}`);
