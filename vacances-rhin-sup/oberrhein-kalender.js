/* Oberrhein-Kalender
   Einbettbarer Baustein: Schulferien, Feiertage und Sitzungstermine am Oberrhein.

   Einbinden auf einer beliebigen Seite:
     <script src="https://www.simoschlumpf.ch/vacances-rhin-sup/oberrhein-kalender.js" defer></script>
     <oberrhein-kalender lang="de"></oberrhein-kalender>

   Attribute (alle freiwillig):
     lang      de | fr
     ansicht   monat | jahr | liste
     kalender  Vorauswahl, Komma-Liste aus Kalender-IDs, Gebietskürzeln (bs, bl …),
               Arten (ferien, feiertage, parlament, gremium) oder «alle»
     teile     sichtbare Teile, Komma-Liste aus kopf, auswahl, ansicht, suche, pruefen,
               download, quellen (Standard: alle)
     daten     Adresse der Datendatei (Standard: daten/oberrhein-2027.json neben diesem Script)
     speichern nein = Auswahl nicht im Browser speichern
*/
(function () {
"use strict";

const BASE = (typeof document !== "undefined" && document.currentScript && document.currentScript.src)
  ? new URL(".", document.currentScript.src).href : "";

/* ---------- Texte ---------- */
const T = {
  de: {
    sprache: "Sprache", auswahl: "Auswahl", gebiete: "Gebiete", anzeige: "Anzeigen", fein: "Einzelne Kalender wählen",
    teilweiseKurz: "Feiertag teilweise", freiesFenster: "freies Zeitfenster", schulfrei: "schulfrei",
    intro: "Schulferien, Feiertage und Sitzungen der Parlamente und grenzüberschreitenden Gremien am Oberrhein. Kalender ein- und ausblenden, freie Zeitfenster suchen, Termine prüfen und als Kalenderdatei herunterladen.", gebiet: "Gebiet", ferien: "Schulferien", feiertage: "Feiertage",
    parlament: "Parlament", gremium: "Gremium", gremien: "Grenzüberschreitende Gremien", sitzungen: "Sitzungen",
    ausschuesse: "Ausschüsse und Fraktionen der Parlamente einblenden",
    alle: "Alle", keine: "Keine", p_ch: "Schweiz", p_de: "Deutschland", p_fr: "Frankreich",
    ansicht: "Ansicht", monat: "Monat", jahr: "Jahr", liste: "Liste",
    zurueck: "Zurück", weiter: "Weiter",
    l_ferien: "Ferien", l_feiertag: "Feiertag", l_plenum: "Plenum", l_aussch: "Ausschüsse",
    teilweise: "nur teilweise oder halbtags", ungeprueft: "ungeprüft", wochenende: "Wochenende",
    keineEintraege: "Keine Einträge in der Auswahl.", quelle: "Quelle", quellen: "Quellen",
    suchen: "Zeitfenster suchen", von: "Von", bis: "Bis", dauer: "Dauer in Tagen", wochentage: "Wochentage",
    teilFrei: "Teilweise Feiertage als frei werten", sucheLos: "Suchen", markLoeschen: "Markierung löschen",
    sucheInfo: "Gesucht werden Tage ohne Eintrag in den gewählten Kalendern. Nicht gewählte Wochentage werden übersprungen.",
    treffer: n => n === 1 ? "1 freies Zeitfenster" : `${n} freie Zeitfenster`, mehr: n => `und ${n} weitere`,
    keineTreffer: "Kein freies Zeitfenster gefunden.",
    pruefen: "Termine prüfen",
    pruefenInfo: "Ein Termin pro Zeile, z. B. «10.3.2027 Sitzung AG Verkehr» oder «22.–23.4.2027». Geprüft wird gegen die gewählten Kalender.",
    pruefenLos: "Prüfen", frei: "Frei", konflikt: "Konflikt", hinweis: "Hinweis", unlesbar: "Datum nicht erkannt",
    ausserhalb: j => `Ausserhalb von ${j}: keine Daten`, alsIcs: "Diese Termine als .ics",
    termin: "Termin",
    download: "Herunterladen", dlAuswahl: "Auswahl als .ics", dlAlle: "Alle Kalender als .ics", dlDaten: "Daten als JSON",
    dlInfo: "Kalenderdateien (.ics) lassen sich in Outlook, Apple Kalender und Google Kalender importieren. Die Adresse eines einzelnen Kalenders kann dort auch abonniert werden.",
    einbetten: "Auf einer anderen Seite einbetten", kopieren: "Kopieren", kopiert: "Kopiert",
    einbettenScript: "Variante 1: zwei Zeilen Code. Passt sich der Seite an.",
    einbettenIframe: "Variante 2: iframe. Für Seiten, die keine fremden Scripts zulassen.",
    stand: "Stand", suche: "In der Liste suchen", eintraege: n => n === 1 ? "1 Eintrag" : `${n} Einträge`,
    hinweisTeil: "* nur in einem Teil der Gemeinden oder halbtags",
    legende: "Raster: Schulferien. Fett unterstrichen: Feiertag. Punkt: Sitzung. Blau: gefundenes Zeitfenster.",
    wd: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"],
    wdLang: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
    mon: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
    laden: "Daten werden geladen …", fehler: "Die Daten konnten nicht geladen werden."
  },
  fr: {
    sprache: "Langue", auswahl: "Sélection", gebiete: "Territoires", anzeige: "Afficher", fein: "Choisir les calendriers un par un",
    teilweiseKurz: "Férié partiel", freiesFenster: "plage libre", schulfrei: "congé scolaire",
    intro: "Vacances scolaires, jours fériés et séances des parlements et des instances transfrontalières du Rhin supérieur. Afficher ou masquer les calendriers, chercher des plages libres, vérifier des dates et les télécharger en fichier de calendrier.", gebiet: "Territoire", ferien: "Vacances scolaires", feiertage: "Jours fériés",
    parlament: "Parlement", gremium: "Instance", gremien: "Instances transfrontalières", sitzungen: "Séances",
    ausschuesse: "Afficher les commissions et groupes politiques des parlements",
    alle: "Tous", keine: "Aucun", p_ch: "Suisse", p_de: "Allemagne", p_fr: "France",
    ansicht: "Affichage", monat: "Mois", jahr: "Année", liste: "Liste",
    zurueck: "Précédent", weiter: "Suivant",
    l_ferien: "Vacances", l_feiertag: "Férié", l_plenum: "Plénière", l_aussch: "Commissions",
    teilweise: "en partie seulement ou demi-journée", ungeprueft: "non vérifié", wochenende: "Week-end",
    keineEintraege: "Aucune entrée dans la sélection.", quelle: "Source", quellen: "Sources",
    suchen: "Chercher une plage libre", von: "Du", bis: "Au", dauer: "Durée en jours", wochentage: "Jours de la semaine",
    teilFrei: "Compter les jours fériés partiels comme libres", sucheLos: "Chercher", markLoeschen: "Effacer le marquage",
    sucheInfo: "La recherche retient les jours sans entrée dans les calendriers choisis. Les jours de la semaine non cochés sont sautés.",
    treffer: n => n === 1 ? "1 plage libre" : `${n} plages libres`, mehr: n => `et ${n} autres`,
    keineTreffer: "Aucune plage libre trouvée.",
    pruefen: "Vérifier des dates",
    pruefenInfo: "Une date par ligne, p. ex. « 10.3.2027 Réunion GT Transports » ou « 22–23.4.2027 ». La vérification porte sur les calendriers choisis.",
    pruefenLos: "Vérifier", frei: "Libre", konflikt: "Conflit", hinweis: "À noter", unlesbar: "Date non reconnue",
    ausserhalb: j => `Hors ${j} : pas de données`, alsIcs: "Ces dates en .ics",
    termin: "Date",
    download: "Télécharger", dlAuswahl: "Sélection en .ics", dlAlle: "Tous les calendriers en .ics", dlDaten: "Données en JSON",
    dlInfo: "Les fichiers de calendrier (.ics) s’importent dans Outlook, Calendrier Apple et Google Agenda. L’adresse d’un calendrier peut aussi y être ajoutée comme abonnement.",
    einbetten: "Intégrer sur un autre site", kopieren: "Copier", kopiert: "Copié",
    einbettenScript: "Variante 1 : deux lignes de code. S’adapte à la page.",
    einbettenIframe: "Variante 2 : iframe. Pour les sites qui n’acceptent pas de scripts externes.",
    stand: "État au", suche: "Rechercher dans la liste", eintraege: n => n === 1 ? "1 entrée" : `${n} entrées`,
    hinweisTeil: "* dans une partie des communes seulement ou demi-journée",
    legende: "Trame : vacances scolaires. Gras souligné : jour férié. Point : séance. Bleu : plage libre trouvée.",
    wd: ["di", "lu", "ma", "me", "je", "ve", "sa"],
    wdLang: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
    mon: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
    laden: "Chargement des données …", fehler: "Les données n’ont pas pu être chargées."
  }
};
const ARTEN = ["ferien", "feiertage", "parlament", "gremium"];
const TEILE = ["kopf", "auswahl", "ansicht", "suche", "pruefen", "download", "quellen"];

/* ---------- Datum ---------- */
const parse = s => new Date(s + "T00:00:00Z");
const iso = d => d.toISOString().slice(0, 10);
const plus = (s, n) => { const d = parse(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const wtag = s => parse(s).getUTCDay();
function tage(von, bis) { const out = []; for (let k = von; k <= bis; k = plus(k, 1)) out.push(k); return out; }
function kurzDatum(s, lang, mitJahr) {
  const [y, m, d] = s.split("-").map(Number);
  return `${T[lang].wd[wtag(s)]} ${d}.${m}.${mitJahr ? y : ""}`;
}
function spanne(von, bis, lang) {
  if (von === bis) return kurzDatum(von, lang, true);
  return `${kurzDatum(von, lang, von.slice(0, 4) !== bis.slice(0, 4))}–${kurzDatum(bis, lang, true)}`;
}
const datumCH = s => s.split("-").reverse().map((x, i) => i < 2 ? String(+x) : x).join(".");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Kalenderdatei (RFC 5545) ---------- */
function icsText(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
function falten(zeile) {
  const enc = new TextEncoder();
  if (enc.encode(zeile).length <= 75) return zeile;
  let out = "", cur = "", len = 0, max = 75;
  for (const ch of zeile) {
    const l = enc.encode(ch).length;
    if (len + l > max) { out += cur + "\r\n "; cur = ""; len = 0; max = 74; }
    cur += ch; len += l;
  }
  return out + cur;
}
function hash(s) { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); }
function terminText(t, k, lang) {
  const L = T[lang], z = [];
  if (t.teilweise) z.push(L.teilweise);
  if (t.ungeprueft) z.push(L.ungeprueft);
  return t[lang] + (z.length ? ` (${z.join(", ")})` : "");
}
function ics(daten, termine, lang, name) {
  const kal = Object.fromEntries(daten.kalender.map(k => [k.id, k]));
  const stamp = daten.stand.replace(/-/g, "") + "T000000Z";
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//simoschlumpf.ch//Oberrhein-Kalender//" + lang.toUpperCase(),
    "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + icsText(name)];
  for (const t of termine) {
    if (t.eigen) {
      L.push("BEGIN:VEVENT", `UID:eigen-${t.von}-${hash(t.text + t.bis)}@simoschlumpf.ch`, "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + t.von.replace(/-/g, ""), "DTEND;VALUE=DATE:" + plus(t.bis, 1).replace(/-/g, ""),
        "SUMMARY:" + icsText(t.text || T[lang].termin), "END:VEVENT");
      continue;
    }
    const k = kal[t.kal];
    const q = [k.quellen[t.quelle || 0]];
    const besch = [T[lang].quelle + ":", ...q.map(x => x.titel + (x.stand ? ` (${T[lang].stand} ${datumCH(x.stand)})` : "") + (x.url ? " " + x.url : "")), T[lang].stand + " " + datumCH(daten.stand)];
    if (t.teilweise) besch.unshift(T[lang].teilweise);
    if (t.ungeprueft) besch.unshift(T[lang].ungeprueft);
    L.push("BEGIN:VEVENT",
      "UID:" + `${t.kal}-${t.von}-${hash(t.de + t.bis)}@simoschlumpf.ch`,
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + t.von.replace(/-/g, ""),
      "DTEND;VALUE=DATE:" + plus(t.bis, 1).replace(/-/g, ""),
      "SUMMARY:" + icsText(`${k[lang]}: ${terminText(t, k, lang)}`),
      "DESCRIPTION:" + icsText(besch.join("\n")),
      "CATEGORIES:" + icsText(T[lang][k.art]),
      "TRANSP:TRANSPARENT");
    if (t.ort) L.push("LOCATION:" + icsText(t.ort));
    if (q[0] && q[0].url) L.push("URL:" + q[0].url);
    L.push("END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.map(falten).join("\r\n") + "\r\n";
}

/* ---------- Datenstandard (Format 2) ----------
   Gilt für alle Kalender gleich. Wird von der Seite, der Eingabeseite und werkzeug/datenpruefung.js benutzt. */
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const gueltigesDatum = s => typeof s === "string" && ISO.test(s) && iso(parse(s)) === s;
function pruefeDaten(d) {
  const f = [], text = v => typeof v === "string" && v.trim() !== "" && v === v.trim();
  const zwei = (o, wo) => { if (!o || !text(o.de) || !text(o.fr)) f.push(`${wo}: de und fr müssen beide ausgefüllt sein`); };
  const nur = (o, erlaubt, wo) => Object.keys(o || {}).forEach(k => { if (!erlaubt.includes(k)) f.push(`${wo}: unbekanntes Feld «${k}»`); });
  if (!d || typeof d !== "object") return ["Keine Daten"];
  nur(d, ["format", "jahr", "stand", "titel", "hinweis", "gebiete", "kalender", "termine"], "Datei");
  if (d.format !== 2) f.push("Datei: format muss 2 sein");
  if (!Number.isInteger(d.jahr)) f.push("Datei: jahr fehlt");
  if (!gueltigesDatum(d.stand)) f.push("Datei: stand muss JJJJ-MM-TT sein");
  zwei(d.titel, "Datei titel"); zwei(d.hinweis, "Datei hinweis");
  const gIds = new Set();
  for (const g of d.gebiete || []) {
    const wo = `Gebiet ${g.id}`;
    nur(g, ["id", "kurz", "land", "de", "fr", "lang"], wo);
    if (!/^[a-z]+$/.test(g.id || "") || gIds.has(g.id)) f.push(`${wo}: id fehlt, ist doppelt oder nicht klein geschrieben`);
    gIds.add(g.id);
    if (!text(g.kurz)) f.push(`${wo}: kurz fehlt`);
    if (!["ch", "de", "fr"].includes(g.land)) f.push(`${wo}: land muss ch, de oder fr sein`);
    zwei(g, wo); if (g.lang) zwei(g.lang, wo + " lang");
  }
  const kal = {};
  for (const k of d.kalender || []) {
    const wo = `Kalender ${k.id}`;
    nur(k, ["id", "art", "gebiet", "kurz", "typ", "de", "fr", "hinweis", "quellen"], wo);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(k.id || "") || kal[k.id]) f.push(`${wo}: id fehlt, ist doppelt oder enthält unzulässige Zeichen`);
    kal[k.id] = k;
    if (!ARTEN.includes(k.art)) f.push(`${wo}: art muss ${ARTEN.join(", ")} sein`);
    if (k.art === "gremium" ? k.gebiet !== null : !gIds.has(k.gebiet)) f.push(`${wo}: gebiet ${k.art === "gremium" ? "muss null sein" : "fehlt oder ist unbekannt"}`);
    if (!text(k.kurz) || k.kurz.length > 6) f.push(`${wo}: kurz fehlt oder ist länger als 6 Zeichen`);
    zwei(k, wo);
    if (k.typ !== undefined) zwei(k.typ, wo + " typ");
    if (k.hinweis !== undefined) zwei(k.hinweis, wo + " hinweis");
    if (!Array.isArray(k.quellen) || !k.quellen.length) f.push(`${wo}: mindestens eine Quelle nötig`);
    (k.quellen || []).forEach((q, i) => {
      nur(q, ["titel", "url", "stand"], `${wo} Quelle ${i}`);
      if (!text(q.titel)) f.push(`${wo} Quelle ${i}: titel fehlt`);
      if (!/^https:\/\/[^\s]+$/.test(q.url || "")) f.push(`${wo} Quelle ${i}: url muss mit https:// beginnen`);
      if (q.stand !== undefined && !gueltigesDatum(q.stand)) f.push(`${wo} Quelle ${i}: stand muss JJJJ-MM-TT sein`);
    });
  }
  const gesehen = new Set();
  let vorher = "";
  (d.termine || []).forEach((t, i) => {
    const wo = `Termin ${i + 1} (${t.kal} ${t.von})`;
    nur(t, ["kal", "von", "bis", "de", "fr", "ort", "plenum", "teilweise", "ungeprueft", "quelle"], wo);
    const k = kal[t.kal];
    if (!k) { f.push(`${wo}: Kalender unbekannt`); return; }
    if (!gueltigesDatum(t.von) || !gueltigesDatum(t.bis)) f.push(`${wo}: von und bis müssen gültige Daten JJJJ-MM-TT sein`);
    else {
      if (t.bis < t.von) f.push(`${wo}: bis liegt vor von`);
      if (t.bis < `${d.jahr}-01-01` || t.von > `${d.jahr}-12-31`) f.push(`${wo}: liegt nicht im Jahr ${d.jahr}`);
    }
    zwei(t, wo);
    if (t.ort !== undefined && !text(t.ort)) f.push(`${wo}: ort leer`);
    for (const b of ["plenum", "teilweise", "ungeprueft"]) if (t[b] !== undefined && t[b] !== true) f.push(`${wo}: ${b} nur als true angeben oder weglassen`);
    if (t.teilweise && k.art !== "feiertage") f.push(`${wo}: teilweise gilt nur für Feiertage`);
    if (t.plenum && !["parlament", "gremium"].includes(k.art)) f.push(`${wo}: plenum gilt nur für Parlamente und Gremien`);
    if (!(Number.isInteger(t.quelle) && k.quellen && k.quellen[t.quelle])) f.push(`${wo}: quelle fehlt oder verweist auf keine Quelle des Kalenders`);
    const id = [t.kal, t.von, t.bis, t.de].join("|");
    if (gesehen.has(id)) f.push(`${wo}: doppelt`);
    gesehen.add(id);
    const sort = t.von + "|" + t.kal;
    if (sort < vorher) f.push(`${wo}: Reihenfolge (nach von, dann kal sortieren)`);
    vorher = sort;
  });
  return f;
}
/* Datei-Text: eine Zeile pro Eintrag, damit Änderungen gut lesbar bleiben */
function datenText(d) {
  const z = x => JSON.stringify(x);
  return "{\n" + Object.entries(d).map(([k, v]) => Array.isArray(v)
    ? ` ${z(k)}: [\n${v.map(e => "  " + z(e)).join(",\n")}\n ]`
    : ` ${z(k)}: ${z(v)}`).join(",\n") + "\n}\n";
}
function sortiereTermine(termine) {
  return termine.sort((a, b) => a.von.localeCompare(b.von) || a.kal.localeCompare(b.kal) || a.bis.localeCompare(b.bis) || a.de.localeCompare(b.de));
}

/* ---------- Eingaben «Termine prüfen» ---------- */
function leseZeile(zeile, jahr) {
  const re = /(\d{4})-(\d{1,2})-(\d{1,2})|(\d{1,2})\.(?:(\d{1,2})\.)?(\d{2,4})?/g;
  const funde = [];
  let m;
  while ((m = re.exec(zeile))) {
    const f = m[1] ? { y: +m[1], m: +m[2], d: +m[3], i: m.index, e: re.lastIndex }
      : { y: m[6] ? (m[6].length === 2 ? 2000 + +m[6] : +m[6]) : null, m: m[5] ? +m[5] : null, d: +m[4], i: m.index, e: re.lastIndex };
    const bereich = /^\s*(–|-|bis|au|à)\s*\d/.test(zeile.slice(re.lastIndex));
    if (!funde.length) {
      if (f.m == null && !bereich) continue;
      funde.push(f);
      if (!bereich) break;
    } else { funde.push(f); break; }
  }
  if (!funde.length) return null;
  const b = funde[funde.length - 1];
  if (b.m == null) return null;
  const a = funde[0];
  if (a.m == null) a.m = b.m;
  if (a.y == null) a.y = b.y || jahr;
  if (b.y == null) b.y = jahr;
  const mk = x => { const d = new Date(Date.UTC(x.y, x.m - 1, x.d)); return d.getUTCMonth() === x.m - 1 ? iso(d) : null; };
  let von = mk(a), bis = mk(b);
  if (!von || !bis) return null;
  if (bis < von) [von, bis] = [bis, von];
  const text = (zeile.slice(0, a.i) + " " + zeile.slice(b.e)).replace(/^[\s–\-:,]+|[\s–\-:,]+$/g, "").replace(/\s+/g, " ");
  return { von, bis, text };
}

/* ---------- Gestaltung ---------- */
const CSS = `
:host{display:block;container-type:inline-size;
  --bg:#ffffff;--fg:#1b2333;--muted:#5d6678;--line:#d5dae3;--we:#e4e7ee;--cell:#ffffff;--panel:#f3f5f9;
  --head:#24438f;--flag:#c8102e;--ok:#d9f1e1;--okfg:#17663a;--sel:#24438f;--warn:#b07d00;
  --bw:#1f3f99;--rp:#1a9a4a;--als:#e8b400;--bas:#8a2a7a;--so:#e46f1b;--ju:#1aa6d9;--ag:#d7192b;--bl:#8c5a24;
  --pl:#d6e4f5;--co:#fbe5cc;--orr:#0b6a80;--ork:#3b3f96;
  --f-body:"Source Sans 3","Segoe UI",system-ui,sans-serif;--f-disp:"Source Serif 4",Georgia,serif;
  color:var(--fg);background:var(--bg);font-family:var(--f-body);font-size:15px;line-height:1.45;text-align:left;color-scheme:light}
@media (prefers-color-scheme:dark){:host(:not([theme="light"])){
  --bg:#141922;--fg:#e7eaf0;--muted:#9aa3b5;--line:#2e3646;--we:#232a37;--cell:#181e29;--panel:#1d2431;
  --head:#8fa8ec;--flag:#ff5a6e;--ok:#1d3a2a;--okfg:#7fdca4;--sel:#8fa8ec;--warn:#f2c933;
  --bw:#5d7fe0;--rp:#3cc073;--als:#f2c933;--bas:#c45cb2;--so:#f08a3c;--ju:#3cc0ee;--ag:#ff4d5c;--bl:#c98b4a;
  --pl:#1f3150;--co:#3a2c1c;--orr:#4cc3dc;--ork:#a3a8f5;color-scheme:dark}}
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
.w{display:flex;flex-direction:column;gap:22px}
p{margin:0}
a{color:var(--head)}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px}
h1{font-family:var(--f-disp);font-size:clamp(24px,3.6cqi,40px);margin:0;color:var(--head);text-wrap:balance;line-height:1.1}
h1 small{display:block;font-family:var(--f-body);font-size:15px;font-weight:600;color:var(--muted);letter-spacing:.04em;margin-top:6px}
h2{font-family:var(--f-disp);font-size:21px;margin:0;color:var(--head)}
h3{margin:0}
.hr{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.year{font-family:var(--f-disp);font-size:clamp(40px,6cqi,64px);font-weight:600;line-height:1}
.lang{display:flex;border:1px solid var(--line);border-radius:6px;overflow:hidden;align-self:center}
.lang button{font:inherit;font-size:13px;font-weight:600;padding:5px 11px;border:0;background:var(--cell);color:var(--head);cursor:pointer}
.lang button+button{border-left:1px solid var(--line)}
.lang button[aria-pressed="true"]{background:var(--head);color:var(--bg)}
.intro{max-width:85ch}
.muted,.meta{color:var(--muted)}
.meta{font-size:13px}
.klein{font-size:14px}
/* Steuerleiste */
.controls{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:14px;display:flex;flex-direction:column;gap:12px}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.lbl{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);min-width:150px}
.chip{font:inherit;font-size:14px;display:inline-flex;align-items:center;gap:7px;padding:5px 11px 5px 8px;border-radius:999px;border:1.5px solid var(--line);background:var(--cell);color:var(--fg);cursor:pointer}
.chip i{width:12px;height:12px;border-radius:3px;background:var(--c);display:inline-block;opacity:.25}
.chip[aria-pressed="true"]{border-color:var(--c)}
.chip[aria-pressed="true"] i{opacity:1}
.chip[aria-pressed="mixed"]{border-color:var(--c);border-style:dashed}
.chip[aria-pressed="mixed"] i{opacity:.6}
.chip[aria-pressed="false"]{color:var(--muted)}
.btn{font:inherit;font-size:13px;padding:5px 11px;border-radius:6px;border:1px solid var(--line);background:var(--cell);color:var(--head);cursor:pointer;font-weight:600;text-decoration:none;display:inline-block}
.btn:hover,.chip:hover{border-color:var(--head)}
.btn[aria-pressed="true"]{background:var(--head);color:var(--bg);border-color:var(--head)}
.btn.primary{background:var(--head);color:var(--bg);border-color:var(--head);padding:7px 14px}
.btn:disabled{opacity:.4;cursor:default}
:focus-visible{outline:2px solid var(--sel);outline-offset:2px}
details.fein summary{cursor:pointer;font-size:14px;font-weight:600;color:var(--head)}
.matrix{border-collapse:collapse;margin-top:8px;font-size:14px}
.matrix th,.matrix td{padding:4px 14px 4px 0;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}
.matrix th{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.matrix .c{text-align:center}
.matrix th button{font:inherit;font-weight:700;background:none;border:0;padding:0;color:var(--head);cursor:pointer;text-transform:inherit;letter-spacing:inherit}
.matrix input{accent-color:var(--c);width:16px;height:16px;cursor:pointer}
.sw{display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--c);vertical-align:-1px;margin-right:6px}
input[type=checkbox]{accent-color:var(--head)}
/* Legende */
.leg{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;align-items:center}
.leg .lbl{min-width:0}
.leg span{display:inline-flex;align-items:center;gap:6px}
.leg .q{width:11px;height:11px;background:var(--c);display:inline-block}
.leg .q.reg{background:transparent;outline:1.5px solid var(--c);outline-offset:-1.5px}
.leg .bal{width:3px;height:14px;background:var(--c);display:inline-block}
/* Ansicht */
.vkopf{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between}
.scroll{overflow-x:auto;border:1px solid var(--line);border-radius:6px;background:var(--cell)}
.cal{display:grid;grid-template-columns:repeat(12,minmax(104px,1fr));min-width:1250px}
.month{border-left:1px solid var(--line);display:flex;flex-direction:column}
.month:first-child{border-left:0}
.mh{font-weight:700;font-size:13px;padding:8px 8px 7px;color:var(--head);border-bottom:2px solid var(--flag);white-space:nowrap;display:flex;justify-content:space-between;gap:4px}
.mh>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis}
.mh button{font:inherit;background:none;border:0;padding:0;color:inherit;cursor:pointer}
.mh em{display:block;font-style:normal;font-weight:400;font-size:11px;color:var(--muted)}
.mh button{display:block;font-size:14px;text-transform:capitalize}
.mh .cnt{color:var(--okfg);font-weight:700}
.day{font:inherit;display:flex;align-items:stretch;height:24px;border:0;border-bottom:1px solid var(--line);background:transparent;color:inherit;padding:0;text-align:left;cursor:pointer;font-variant-numeric:tabular-nums;width:100%}
.day.pl{background:var(--pl)}
.day.we{background:var(--we)}
.day:hover{box-shadow:inset 0 0 0 1.5px var(--head)}
.day.sel{box-shadow:inset 0 0 0 2px var(--sel)}
.day.empty{cursor:default;border-bottom-color:transparent}
.day.empty:hover{box-shadow:none}
.plan .day.free{background:var(--ok)}
.plan .day:not(.free):not(.empty){opacity:.55}
.dn{width:25px;flex:none;box-sizing:border-box;padding-left:7px;text-align:left;font-weight:600;font-size:12px;padding-top:4px;color:var(--head)}
.wd{width:18px;flex:none;text-align:left;font-size:10.5px;padding-top:5px;color:var(--muted)}
.day.hol .dn{color:var(--flag)}
.sq{flex:1;display:flex;flex-wrap:wrap;align-content:center;gap:1px;padding:0 3px;min-width:0}
.sq b{width:7px;height:7px;display:block;background:var(--c)}
.sq b.reg{background:transparent;outline:1.5px solid var(--c);outline-offset:-1.5px}
.sq em{font-style:normal;font-size:8.5px;font-weight:700;line-height:1;padding:1px 2px;border-radius:2px;color:var(--bg);background:var(--c)}
.lanes{display:flex;gap:1px;padding-right:2px}
.lanes s{width:3px;display:block;text-decoration:none;background:var(--c)}
.lanes s.off{background:transparent}
/* Monat */
.mkopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.mkopf h3{font-family:var(--f-disp);font-size:22px;color:var(--head)}
.monat{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--line);border-radius:6px;overflow:hidden;background:var(--cell)}
.monat .wk{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);padding:6px 8px;border-bottom:2px solid var(--flag)}
.tag{font:inherit;text-align:left;background:var(--cell);color:inherit;border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line);min-height:92px;padding:5px 6px;cursor:pointer;display:flex;flex-direction:column;gap:3px;min-width:0}
.tag:nth-child(7n){border-right:0}
.tag.aus{cursor:default;background:var(--panel)}
.tag.we{background:var(--we)}
.tag.pl{background:var(--pl)}
.tag .n{font-weight:700;font-size:14px;color:var(--head)}
.tag.hol .n{color:var(--flag)}
.tag:hover{box-shadow:inset 0 0 0 1.5px var(--head)}
.tag.sel{box-shadow:inset 0 0 0 2px var(--sel)}
.plan .tag.free{background:var(--ok)}
.plan .tag:not(.free):not(.aus){opacity:.55}
.pills{display:flex;flex-wrap:wrap;gap:2px}
.pill{font-size:10px;font-weight:700;line-height:1;padding:2px 4px;border-radius:3px;color:#fff;background:var(--c)}
.pill.fe{background:transparent;color:var(--fg);box-shadow:inset 3px 0 0 var(--c);border-radius:0;padding-left:6px}
.pill.ft{background:var(--c)}
.pill.reg{background:transparent;color:var(--fg);outline:1.5px solid var(--c);outline-offset:-1.5px}
.pill.au{background:var(--co);color:var(--fg)}
.tag .gr{font-size:11px;line-height:1.25;overflow-wrap:anywhere}
@container (max-width:700px){.tag{min-height:62px;padding:3px}.tag .gr .lg{display:none}}
/* Tagesdetail */
.detail{border:1px solid var(--line);border-radius:8px;padding:14px;display:grid;grid-template-columns:minmax(150px,220px) 1fr;gap:14px;align-items:start}
.detail h3{font-family:var(--f-disp);font-size:22px;color:var(--head);line-height:1.15}
.dlist{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:8px 18px;min-width:0}
.ditem{display:flex;gap:8px;align-items:flex-start;font-size:14px;min-width:0}
.ditem>i{flex:none;width:10px;height:10px;border-radius:2px;background:var(--c);margin-top:5px}
.tg{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;padding:1px 6px;border-radius:4px;margin-right:4px;background:var(--we);color:var(--fg)}
.tg.h{background:var(--flag);color:var(--bg)}
.tg.p{background:var(--pl)}
.tg.c{background:var(--co)}
.lnk{font:inherit;font-size:12px;font-weight:600;background:none;border:0;padding:0;color:var(--head);cursor:pointer;text-decoration:underline;text-underline-offset:2px}
@container (max-width:640px){.detail{grid-template-columns:1fr}.lbl{min-width:0;width:100%}}
/* Liste */
.lkopf{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-bottom:10px}
input[type=date],input[type=number],input[type=search],textarea{font:inherit;font-size:15px;color:var(--fg);background:var(--cell);border:1px solid var(--line);border-radius:6px;padding:7px 9px;min-width:0}
.lkopf input{width:min(100%,320px)}
table.liste{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
.liste td{padding:5px 10px 5px 0;border-bottom:1px solid var(--line);vertical-align:top}
.liste td:nth-child(1){white-space:nowrap;width:1%}
.liste td:nth-child(2){white-space:nowrap;width:1%}
.liste td:last-child{white-space:nowrap;width:1%;text-align:right;padding-right:6px}
.liste tr.mon td{width:auto;text-align:left;font-size:15px;border-bottom:2px solid var(--flag);padding-top:18px;font-weight:700;color:var(--head)}
.kz{font-size:11px;font-weight:700;padding:2px 6px;border-radius:4px;color:var(--bg);background:var(--c);white-space:nowrap}
/* Boxen */
.box{border:1px solid var(--line);border-radius:8px;padding:14px;display:flex;flex-direction:column;gap:12px}
.form{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end}
.form label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}
.form input[type=number]{width:6em}
.wt{display:flex;gap:10px;flex-wrap:wrap}
.wt label{flex-direction:row;align-items:center;gap:4px;font-weight:400;font-size:14px}
textarea{width:100%;min-height:7em;resize:vertical}
.erg ul{margin:6px 0 0;padding-left:18px;font-size:14px}
.ergl{list-style:none;padding:0;margin:6px 0 0;display:flex;flex-wrap:wrap;gap:6px}
.ergl button{font:inherit;font-size:13px;padding:3px 9px;border-radius:999px;border:1px solid var(--okfg);background:var(--ok);color:var(--fg);cursor:pointer}
.pr{display:flex;flex-direction:column;gap:8px}
.pr-item{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:start;padding:10px 12px;border-radius:6px;background:var(--panel);border-left:4px solid var(--st)}
.pr-item.ok{--st:var(--okfg)}.pr-item.warn{--st:var(--warn)}.pr-item.bad{--st:var(--flag)}
.badge{font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--st);color:var(--bg);white-space:nowrap}
.pr-item h4{margin:0;font-size:15px}
.pr-item h4 button{font:inherit;font-weight:700;background:none;border:0;padding:0;color:var(--head);cursor:pointer;text-align:left}
.pr-item ul{margin:4px 0 0;padding-left:18px;font-size:13.5px}
.dlg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:14px 22px}
.dlg h3{font-size:14px;display:flex;align-items:center}
.dlg ul{list-style:none;margin:4px 0 0;padding:0;font-size:14px}
.code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;min-height:4.5em}
.qgr{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr));gap:18px}
.qk{border-top:4px solid var(--c);padding-top:10px;display:flex;flex-direction:column;gap:6px;min-width:0}
.qk h3{font-size:16px}
.qk ul{margin:0;padding-left:18px;font-size:13px;overflow-wrap:anywhere}
.fuss{font-size:13px;color:var(--muted);display:flex;flex-wrap:wrap;gap:6px 18px}
@media (prefers-reduced-motion:no-preference){.day,.chip,.btn,.tag{transition:background-color .15s,opacity .15s,border-color .15s}}
`;
const FARBEN_EXTRA = ["#7a3e9d", "#2f7f6f", "#b5651d", "#a0306e", "#5a6e1f", "#3d6fb6", "#8a6d00"];


/* ---------- Baustein ---------- */
class OberrheinKalender extends (typeof HTMLElement !== "undefined" ? HTMLElement : class {}) {
  /* Daten direkt übergeben, z. B. für eine Vorschau: element.daten = {...} */
  set daten(d) { this._vorgabe = d; if (this._root) this.start(d); }

  connectedCallback() {
    if (this._root) return;
    this._root = this.attachShadow({ mode: "open" });
    if (this.getAttribute("schrift") !== "nein" && !document.querySelector("link[data-oberrhein-schrift]")) {
      const l = document.createElement("link");
      l.rel = "stylesheet"; l.dataset.oberrheinSchrift = "";
      l.href = "https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap";
      document.head.appendChild(l);
    }
    this._root.innerHTML = `<style>${CSS}</style><div class="w"><p>${T.de.laden}</p></div>`;
    if (this._vorgabe) { this.start(this._vorgabe); return; }
    const url = this.getAttribute("daten") || (BASE + "daten/oberrhein-2027.json");
    fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => this.start(d))
      .catch(() => { this._root.querySelector(".w").innerHTML = `<p>${T.de.fehler} / ${T.fr.fehler}</p>`; });
  }

  start(d) {
    this.d = d;
    this.kal = Object.fromEntries(d.kalender.map(k => [k.id, k]));
    // Tagesindex
    this.idx = {};
    for (const t of d.termine) for (const k of tage(t.von, t.bis)) (this.idx[k] = this.idx[k] || []).push(t);
    const J = d.jahr;
    this.speicher = this.getAttribute("speichern") !== "nein";
    this.skey = "oberrhein-kalender:" + (this.id || "standard") + ":" + J;
    let s = null;
    try { s = this.speicher ? JSON.parse(localStorage.getItem(this.skey) || "null") : null; } catch (e) { s = null; }
    const lang0 = (this.getAttribute("lang") || (navigator.language || "fr")).slice(0, 2).toLowerCase() === "de" ? "de" : "fr";
    this.st = {
      lang: lang0, on: this.vorauswahl(this.getAttribute("kalender")), aussch: true,
      ansicht: ["monat", "jahr", "liste"].includes(this.getAttribute("ansicht")) ? this.getAttribute("ansicht") : "jahr",
      monat: 1, sel: null, filter: "", pruefText: "",
      suche: { von: `${J}-01-01`, bis: `${J}-12-31`, dauer: 1, wt: [1, 2, 3, 4, 5], teilFrei: true }
    };
    if (s && typeof s === "object") {
      if (s.on && typeof s.on === "object") this.st.on = Object.assign(this.vorauswahl(""), s.on);
      for (const p of ["aussch", "ansicht", "monat", "lang", "pruefText"]) if (p in s) this.st[p] = s[p];
      if (s.suche) Object.assign(this.st.suche, s.suche);
      if (this.hasAttribute("lang")) this.st.lang = lang0;
    }
    if (this.hasAttribute("ansicht") && ["monat", "jahr", "liste"].includes(this.getAttribute("ansicht"))) this.st.ansicht = this.getAttribute("ansicht");
    const heute = new Date();
    if (!s && heute.getFullYear() === J) this.st.monat = heute.getMonth() + 1;
    this.hits = new Set(); this.hitListe = null; this.pruefErg = null;
    const teile = (this.getAttribute("teile") || "").split(",").map(x => x.trim()).filter(Boolean);
    this.teile = new Set(teile.length ? teile : TEILE);
    this.aufbauen();
  }

  vorauswahl(wert) {
    const on = {};
    const v = (wert || "alle").split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
    const kurz = Object.fromEntries(this.d.gebiete.map(g => [g.kurz.toLowerCase(), g.id]));
    for (const k of this.d.kalender) {
      on[k.id] = v.includes("alle") || v.includes(k.id) || v.includes(k.art) || (k.gebiet && (v.includes(k.gebiet) || v.includes(Object.keys(kurz).find(x => kurz[x] === k.gebiet)))) || v.includes(k.kurz.toLowerCase());
    }
    return on;
  }

  speichern() {
    if (!this.speicher) return;
    const { lang, on, aussch, ansicht, monat, suche, pruefText } = this.st;
    try { localStorage.setItem(this.skey, JSON.stringify({ lang, on, aussch, ansicht, monat, suche, pruefText })); } catch (e) { /* privat */ }
  }

  get L() { return T[this.st.lang]; }
  name(o) { return o[this.st.lang]; }
  sichtbar(t) {
    if (!this.st.on[t.kal]) return false;
    const k = this.kal[t.kal];
    return !(k.art === "parlament" && !t.plenum && !this.st.aussch);
  }
  amTag(k) { return (this.idx[k] || []).filter(t => this.sichtbar(t)); }
  sichtbareTermine() { return this.d.termine.filter(t => this.sichtbar(t)); }


  /* ----- Farben ----- */
  farbe(k) {
    if (k.gebiet) return `var(--${k.gebiet})`;
    if (k.id === "orr" || k.id === "ork") return `var(--${k.id})`;
    const gr = this.d.kalender.filter(x => x.art === "gremium" && x.id !== "orr" && x.id !== "ork");
    return FARBEN_EXTRA[Math.max(0, gr.indexOf(k)) % FARBEN_EXTRA.length];
  }
  andere() { return this.st.lang === "de" ? "fr" : "de"; }
  zweisprachig(o) {
    const a = o[this.st.lang], b = o[this.andere()];
    return a === b ? esc(a) : `${esc(a)} <span class="muted">/ ${esc(b)}</span>`;
  }

  /* ----- Grundgerüst ----- */
  aufbauen() {
    const L = this.L, J = this.d.jahr, has = x => this.teile.has(x);
    const w = this._root.querySelector(".w");
    const sprache = `<div class="lang" role="group" aria-label="${L.sprache}">${["fr", "de"].map(l => `<button type="button" data-lang="${l}" lang="${l}" aria-pressed="${l === this.st.lang}">${l.toUpperCase()}</button>`).join("")}</div>`;
    w.innerHTML = `
      ${has("kopf") ? `<header>
        <h1>${esc(this.name(this.d.titel))}<small>${esc(this.d.titel[this.andere()])}</small></h1>
        <div class="hr">${sprache}<div class="year">${J}</div></div>
      </header>
      <p class="intro">${L.intro}</p>` : (has("auswahl") || has("ansicht") ? `<div class="hr">${sprache}</div>` : "")}
      ${has("auswahl") ? `<section class="controls" aria-label="${L.auswahl}"></section>` : ""}
      ${has("ansicht") ? `<section class="view-wrap" style="display:flex;flex-direction:column;gap:14px">
        <div class="vkopf"><div class="row" role="group" aria-label="${L.ansicht}">${["jahr", "monat", "liste"].map(a => `<button type="button" class="btn" data-ansicht="${a}">${L[a]}</button>`).join("")}</div><div class="leg"></div></div>
        <div class="view"></div><div class="detail" aria-live="polite" hidden></div></section>` : ""}
      ${has("suche") ? `<section class="box"><h2>${L.suchen}</h2>
        <p class="klein muted">${L.sucheInfo}</p>
        <form class="form" data-form="suche">
          <label>${L.von}<input type="date" name="von" min="${J}-01-01" max="${J}-12-31" value="${this.st.suche.von}" required></label>
          <label>${L.bis}<input type="date" name="bis" min="${J}-01-01" max="${J}-12-31" value="${this.st.suche.bis}" required></label>
          <label>${L.dauer}<input type="number" name="dauer" min="1" max="31" value="${this.st.suche.dauer}" required></label>
          <fieldset style="border:0;margin:0;padding:0"><legend style="font-size:13px;font-weight:600;padding:0;margin-bottom:4px">${L.wochentage}</legend><div class="wt">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label><input type="checkbox" name="wt" value="${i}" ${this.st.suche.wt.includes(i) ? "checked" : ""}>${L.wd[i]}</label>`).join("")}</div></fieldset>
          <label style="flex-direction:row;align-items:center;gap:6px;font-weight:400"><input type="checkbox" name="teilFrei" ${this.st.suche.teilFrei ? "checked" : ""}>${L.teilFrei}</label>
          <button class="btn primary" type="submit">${L.sucheLos}</button>
        </form><div class="erg" data-erg="suche"></div></section>` : ""}
      ${has("pruefen") ? `<section class="box"><h2>${L.pruefen}</h2>
        <p class="klein muted">${L.pruefenInfo}</p>
        <form data-form="pruefen"><textarea name="text" aria-label="${L.pruefen}" placeholder="10.3.${J} …">${esc(this.st.pruefText)}</textarea>
        <div class="row" style="margin-top:10px"><button class="btn primary" type="submit">${L.pruefenLos}</button><button class="btn" type="button" data-act="pruef-ics" hidden>${L.alsIcs}</button></div></form>
        <div class="erg" data-erg="pruefen"></div></section>` : ""}
      ${has("download") ? `<section class="box"><h2>${L.download}</h2><div class="dl"></div></section>` : ""}
      ${has("quellen") ? `<section style="display:flex;flex-direction:column;gap:12px"><h2>${L.quellen}</h2><div class="quellen"></div></section>` : ""}
      <footer class="fuss"><span>${L.stand}: ${datumCH(this.d.stand)}</span><span>${esc(this.name(this.d.hinweis))}</span></footer>`;
    if (!this._ev) { this.ereignisse(); this._ev = true; }
    this.zeichnen();
  }

  zeichnen() {
    this.speichern();
    const q = s => this._root.querySelector(s);
    if (q(".controls")) this.zAuswahl(q(".controls"));
    this._root.querySelectorAll("[data-ansicht]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.ansicht === this.st.ansicht)));
    if (q(".leg")) this.zLegende(q(".leg"));
    if (q(".view")) this.zAnsicht(q(".view"));
    if (q(".detail")) this.zDetail(q(".detail"));
    if (q(".dl")) this.zDownload(q(".dl"));
    if (q(".quellen")) this.zQuellen(q(".quellen"));
    if (q('[data-erg="suche"]')) this.zSuche(q('[data-erg="suche"]'));
  }

  /* ----- Auswahl: Gebiete, Ebenen, Gremien; Feinauswahl als Raster ----- */
  zAuswahl(el) {
    const L = this.L, on = this.st.on;
    const zustand = ids => { const n = ids.filter(id => on[id]).length; return n === 0 ? "false" : n === ids.length ? "true" : "mixed"; };
    const gebietIds = g => this.d.kalender.filter(k => k.gebiet === g.id).map(k => k.id);
    const artIds = a => this.d.kalender.filter(k => k.art === a).map(k => k.id);
    const spalten = ["ferien", "feiertage", "parlament"];
    const gremien = this.d.kalender.filter(k => k.art === "gremium");
    const offen = el.querySelector("details.fein") && el.querySelector("details.fein").open;
    const cb = id => this.kal[id] ? `<input type="checkbox" data-kal="${id}" ${on[id] ? "checked" : ""} aria-label="${esc(this.name(this.kal[id]))}">` : "";
    el.innerHTML = `
      <div class="row"><span class="lbl">${L.gebiete}</span><div class="row">${this.d.gebiete.map(g => `<button type="button" class="chip" data-zeile="${g.id}" style="--c:var(--${g.id})" aria-pressed="${zustand(gebietIds(g))}"><i></i>${this.zweisprachig(g)}</button>`).join("")}</div></div>
      <div class="row"><span class="lbl">${L.gremien}</span><div class="row">${gremien.map(k => `<button type="button" class="chip" data-gremium="${k.id}" style="--c:${this.farbe(k)}" aria-pressed="${on[k.id] ? "true" : "false"}"><i></i>${this.zweisprachig(k)}</button>`).join("")}</div></div>
      <div class="row"><span class="lbl">${L.auswahl}</span>${[["alle", L.alle], ["keine", L.keine], ["ch", L.p_ch], ["de", L.p_de], ["fr", L.p_fr]].map(([k, t]) => `<button type="button" class="btn" data-preset="${k}">${t}</button>`).join("")}</div>
      <div class="row"><span class="lbl">${L.anzeige}</span>${spalten.map(a => `<button type="button" class="btn" data-spalte="${a}" aria-pressed="${zustand(artIds(a)) !== "false"}">${L[a]}</button>`).join("")}
        <button type="button" class="btn" data-act="aussch" aria-pressed="${this.st.aussch}" title="${L.ausschuesse}">${L.l_aussch}</button></div>
      <details class="fein" ${offen ? "open" : ""}><summary>${L.fein}</summary>
        <div style="overflow-x:auto"><table class="matrix"><thead><tr><th>${L.gebiet}</th>${spalten.map(a => `<th class="c">${L[a]}</th>`).join("")}</tr></thead>
        <tbody>${this.d.gebiete.map(g => `<tr style="--c:var(--${g.id})"><td><span class="sw"></span>${esc(this.name(g))}</td>${spalten.map(a => `<td class="c">${cb(`${g.id}-${a}`)}</td>`).join("")}</tr>`).join("")}
        ${gremien.map(k => `<tr style="--c:${this.farbe(k)}"><td><span class="sw"></span>${esc(this.name(k))}${k.typ ? ` <span class="meta">${esc(this.name(k.typ))}</span>` : ""}</td><td class="c" colspan="3">${cb(k.id)}</td></tr>`).join("")}</tbody></table></div>
      </details>`;
  }

  zLegende(el) {
    const L = this.L, a = this.st.ansicht;
    if (a === "liste") { el.innerHTML = ""; return; }
    el.innerHTML = `<span><i class="bal" style="--c:var(--head)"></i>${L.l_ferien}</span>
      <span><i class="q" style="--c:var(--flag)"></i>${L.l_feiertag}</span>
      <span><i class="q reg" style="--c:var(--flag)"></i>${L.teilweiseKurz}</span>
      <span><i class="q" style="--c:var(--pl);outline:1px solid var(--line)"></i>${L.l_plenum}</span>
      ${this.hitListe ? `<span><i class="q" style="--c:var(--ok);outline:1px solid var(--okfg)"></i>${L.freiesFenster}</span>` : ""}`;
  }

  /* ----- Ansichten ----- */
  zAnsicht(el) {
    if (this.st.ansicht === "liste") return this.zListe(el);
    if (this.st.ansicht === "monat") return this.zMonat(el);
    return this.zJahr(el);
  }

  tagInfo(k) {
    const ts = this.amTag(k);
    const by = a => ts.filter(t => this.kal[t.kal].art === a);
    const fer = by("ferien"), fei = by("feiertage"), par = by("parlament"), gre = by("gremium");
    return { ts, fer, fei, par, gre, feiVoll: fei.some(t => !t.teilweise), plen: par.some(t => t.plenum) };
  }

  tagTitel(k, I) {
    return esc(this.langDatum(k)) + (I.ts.length ? "\n" + esc(I.ts.map(t => this.kal[t.kal].kurz + " · " + t[this.st.lang]).join("\n")) : "");
  }

  /* Wandkalender: 12 Monatsspalten wie die gedruckte Fassung */
  zJahr(el) {
    const L = this.L, J = this.d.jahr, A = this.andere();
    const ferKal = this.d.gebiete.map(g => this.kal[`${g.id}-ferien`]).filter(k => k && this.st.on[k.id]);
    const plan = !!this.hitListe;
    let html = `<div class="scroll"><div class="cal${plan ? " plan" : ""}">`;
    for (let m = 1; m <= 12; m++) {
      const mm = String(m).padStart(2, "0"), letzte = new Date(Date.UTC(J, m, 0)).getUTCDate();
      let frei = 0, tage = "";
      for (let d = 1; d <= 31; d++) {
        if (d > letzte) { tage += `<div class="day empty"></div>`; continue; }
        const k = `${J}-${mm}-${String(d).padStart(2, "0")}`, I = this.tagInfo(k), w = wtag(k);
        let sq = "";
        for (const t of I.gre) { const kk = this.kal[t.kal]; sq += `<em style="--c:${this.farbe(kk)}">${esc(kk.kurz)}</em>`; }
        for (const t of I.fei) sq += `<b class="${t.teilweise ? "reg" : ""}" style="--c:${this.farbe(this.kal[t.kal])}"></b>`;
        const fe = new Set(I.fer.map(t => t.kal));
        const lanes = ferKal.map(k2 => `<s class="${fe.has(k2.id) ? "" : "off"}" style="--c:${this.farbe(k2)}"></s>`).join("");
        const hit = this.hits.has(k);
        if (hit) frei++;
        const cls = ["day", (w === 0 || w === 6) && "we", I.plen && "pl", I.feiVoll && "hol", hit && "free", this.st.sel === k && "sel"].filter(Boolean).join(" ");
        tage += `<button type="button" class="${cls}" data-tag="${k}" title="${this.tagTitel(k, I)}"><span class="dn">${d}</span><span class="wd">${L.wd[w]}</span><span class="sq">${sq}</span><span class="lanes">${lanes}</span></button>`;
      }
      html += `<div class="month"><div class="mh"><span><button type="button" data-monat="${m}" title="${L.monat}">${L.mon[m - 1]}</button><em>${T[A].mon[m - 1]}</em></span>${plan ? `<span class="cnt" title="${L.treffer(frei)}">${frei}</span>` : ""}</div>${tage}</div>`;
    }
    el.innerHTML = html + `</div></div><p class="meta" style="margin-top:6px">${L.hinweisTeil}</p>`;
  }

  zMonat(el) {
    const L = this.L, J = this.d.jahr, m = this.st.monat, mm = String(m).padStart(2, "0");
    const erster = `${J}-${mm}-01`, letzte = new Date(Date.UTC(J, m, 0)).getUTCDate();
    const offset = (wtag(erster) + 6) % 7, plan = !!this.hitListe;
    const pills = (arr, cls) => [...new Map(arr.map(t => [t.kal + (t.teilweise ? "*" : ""), t])).values()]
      .map(t => { const k = this.kal[t.kal]; return `<span class="pill ${cls}${t.teilweise ? " reg" : ""}" style="--c:${this.farbe(k)}" title="${esc(this.name(k))}: ${esc(t[this.st.lang])}">${esc(k.kurz)}</span>`; }).join("");
    let z = "";
    for (let i = 0; i < offset; i++) z += `<div class="tag aus" aria-hidden="true"></div>`;
    for (let d = 1; d <= letzte; d++) {
      const k = `${J}-${mm}-${String(d).padStart(2, "0")}`, I = this.tagInfo(k), w = wtag(k);
      const plen = I.par.filter(t => t.plenum), aus = I.par.filter(t => !t.plenum);
      let inhalt = "";
      if (I.fer.length) inhalt += `<span class="pills">${pills(I.fer, "fe")}</span>`;
      if (I.fei.length) inhalt += `<span class="pills">${pills(I.fei, "ft")}</span>`;
      if (plen.length) inhalt += `<span class="pills">${pills(plen, "")}</span>`;
      if (aus.length) inhalt += `<span class="pills">${pills(aus, "au")}</span>`;
      for (const t of I.gre) { const kk = this.kal[t.kal]; inhalt += `<span class="gr"><span class="pill" style="--c:${this.farbe(kk)}">${esc(kk.kurz)}</span> <span class="lg">${esc(t[this.st.lang])}</span></span>`; }
      const cls = ["tag", (w === 0 || w === 6) && "we", I.plen && "pl", I.feiVoll && "hol", this.hits.has(k) && "free", this.st.sel === k && "sel"].filter(Boolean).join(" ");
      z += `<button type="button" class="${cls}" data-tag="${k}" title="${this.tagTitel(k, I)}"><span class="n">${d}</span>${inhalt}</button>`;
    }
    for (let i = 0; i < (7 - (offset + letzte) % 7) % 7; i++) z += `<div class="tag aus" aria-hidden="true"></div>`;
    el.innerHTML = `<div class="mkopf"><h3>${L.mon[m - 1]} ${J} <span class="muted" style="font-size:15px;font-family:var(--f-body)">${T[this.andere()].mon[m - 1]}</span></h3>
      <div class="row"><button type="button" class="btn" data-monat="${m - 1}" ${m === 1 ? "disabled" : ""}>← ${L.zurueck}</button><button type="button" class="btn" data-monat="${m + 1}" ${m === 12 ? "disabled" : ""}>${L.weiter} →</button></div></div>
      <div class="monat${plan ? " plan" : ""}">${[1, 2, 3, 4, 5, 6, 0].map(i => `<div class="wk">${L.wd[i]}</div>`).join("")}${z}</div>
      <p class="meta" style="margin-top:6px">${L.hinweisTeil}</p>`;
  }

  langDatum(k) {
    const [y, m, d] = k.split("-").map(Number), L = this.L;
    return this.st.lang === "de" ? `${L.wdLang[wtag(k)]}, ${d}. ${L.mon[m - 1]} ${y}` : `${L.wdLang[wtag(k)]} ${d} ${L.mon[m - 1]} ${y}`;
  }

  quelleLink(t) {
    const k = this.kal[t.kal];
    const q = (k.quellen || [])[t.quelle || 0];
    if (!q) return "";
    const titel = q.titel + (q.stand ? ` (${this.L.stand} ${datumCH(q.stand)})` : "");
    return `<a href="${esc(q.url)}" target="_blank" rel="noopener" title="${esc(titel)}">${this.L.quelle} ↗</a>`;
  }

  artTag(t) {
    const k = this.kal[t.kal], L = this.L;
    if (k.art === "feiertage") return `<span class="tg h">${t.teilweise ? L.teilweiseKurz : L.l_feiertag}</span>`;
    if (k.art === "ferien") return `<span class="tg">${t.von === t.bis ? L.schulfrei : L.l_ferien}</span>`;
    if (k.art === "parlament") return `<span class="tg ${t.plenum ? "p" : "c"}">${t.plenum ? L.l_plenum : L.l_aussch}</span>`;
    return t.plenum ? `<span class="tg p">${L.l_plenum}</span>` : "";
  }

  zDetail(el) {
    const k = this.st.sel;
    if (!k || this.st.ansicht === "liste") { el.hidden = true; return; }
    el.hidden = false;
    const ts = this.amTag(k), L = this.L;
    el.innerHTML = `<h3>${esc(this.langDatum(k))}</h3>${ts.length ? `<ul class="dlist">${ts.map(t => this.zeileHtml(t)).join("")}</ul>` : `<p class="muted">${(wtag(k) === 0 || wtag(k) === 6) ? L.wochenende + ". " : ""}${L.keineEintraege}</p>`}`;
  }

  zeileHtml(t) {
    const k = this.kal[t.kal], L = this.L, z = [];
    if (t.teilweise) z.push(L.teilweise);
    if (t.ungeprueft) z.push(L.ungeprueft);
    return `<li class="ditem" style="--c:${this.farbe(k)}"><i></i><div><strong>${esc(this.name(k))}</strong> – ${this.artTag(t)}${esc(t[this.st.lang])}${t.ort ? `, ${esc(t.ort)}` : ""}${z.length ? ` <span class="muted">(${z.join(", ")})</span>` : ""}
      <div class="meta">${t.von !== t.bis ? esc(spanne(t.von, t.bis, this.st.lang)) + " · " : ""}${this.quelleLink(t)} · <button type="button" class="lnk" data-ics="${this.d.termine.indexOf(t)}">.ics</button></div></div></li>`;
  }

  zListe(el) {
    const L = this.L, f = this.st.filter.trim().toLowerCase();
    const ts = this.sichtbareTermine().filter(t => {
      if (!f) return true;
      const k = this.kal[t.kal];
      return (t[this.st.lang] + " " + k[this.st.lang] + " " + k.kurz + " " + (t.ort || "") + " " + spanne(t.von, t.bis, this.st.lang)).toLowerCase().includes(f);
    });
    let rows = "", mon = 0;
    for (const t of ts) {
      const m = t.von < `${this.d.jahr}-01-01` ? 1 : +t.von.slice(5, 7);
      if (m !== mon) { mon = m; rows += `<tr class="mon"><td colspan="4">${L.mon[m - 1]} <span class="muted" style="font-weight:400">${T[this.andere()].mon[m - 1]}</span></td></tr>`; }
      const k = this.kal[t.kal], z = [];
      if (t.teilweise) z.push(L.teilweise);
      if (t.ungeprueft) z.push(L.ungeprueft);
      rows += `<tr><td>${esc(spanne(t.von, t.bis, this.st.lang))}</td><td><span class="kz" style="--c:${this.farbe(k)}">${esc(k.kurz)}</span></td><td>${this.artTag(t)}${esc(this.name(k))}: ${esc(t[this.st.lang])}${t.ort ? `, ${esc(t.ort)}` : ""}${z.length ? ` <span class="muted">(${z.join(", ")})</span>` : ""}</td>
        <td class="meta">${this.quelleLink(t)} · <button type="button" class="lnk" data-ics="${this.d.termine.indexOf(t)}">.ics</button></td></tr>`;
    }
    if (!el.querySelector("input[data-filter]")) {
      el.innerHTML = `<div class="lkopf"><input type="search" data-filter placeholder="${L.suche}" aria-label="${L.suche}" value="${esc(this.st.filter)}"><span class="meta" data-anzahl></span></div><div class="scroll" style="padding:0 10px"><table class="liste"><tbody></tbody></table></div>`;
    }
    el.querySelector("[data-anzahl]").textContent = L.eintraege(ts.length);
    el.querySelector("tbody").innerHTML = rows || `<tr><td colspan="4">${L.keineEintraege}</td></tr>`;
  }

  /* ----- Zeitfenster ----- */
  belegt(k, teilFrei) {
    return this.amTag(k).some(t => !(teilFrei && t.teilweise));
  }
  suchen() {
    const s = this.st.suche, out = [];
    let von = s.von, bis = s.bis;
    if (bis < von) [von, bis] = [bis, von];
    const kandidaten = tage(von, bis).filter(k => s.wt.includes(wtag(k)));
    const n = Math.max(1, Math.min(31, +s.dauer || 1));
    for (let i = 0; i + n <= kandidaten.length; i++) {
      const fenster = kandidaten.slice(i, i + n);
      if (fenster.every(k => !this.belegt(k, s.teilFrei))) out.push(fenster);
    }
    this.hitListe = out;
    this.hits = new Set(out.flat());
  }
  zSuche(el) {
    if (!this.hitListe) { el.innerHTML = ""; return; }
    const L = this.L, max = 60, n = this.hitListe.length;
    if (!n) { el.innerHTML = `<p>${L.keineTreffer} <button type="button" class="lnk" data-act="mark-weg">${L.markLoeschen}</button></p>`; return; }
    el.innerHTML = `<p style="color:var(--okfg);font-weight:600">${L.treffer(n)} · <button type="button" class="lnk" data-act="mark-weg">${L.markLoeschen}</button></p>
      <ul class="ergl">${this.hitListe.slice(0, max).map(f => `<li><button type="button" data-tag="${f[0]}" data-zu="1">${esc(f.length === 1 ? kurzDatum(f[0], this.st.lang, true) : `${kurzDatum(f[0], this.st.lang)}–${kurzDatum(f[f.length - 1], this.st.lang, true)}`)}</button></li>`).join("")}</ul>
      ${n > max ? `<p class="meta" style="margin-top:6px">${L.mehr(n - max)}</p>` : ""}`;
  }

  /* ----- Termine prüfen ----- */
  pruefen(still) {
    const L = this.L, J = this.d.jahr;
    const zeilen = this.st.pruefText.split(/\n/).map(z => z.trim()).filter(Boolean);
    this.pruefErg = zeilen.map(z => {
      const p = leseZeile(z, J);
      if (!p) return { z, fehler: L.unlesbar };
      if (p.von.slice(0, 4) != J || p.bis.slice(0, 4) != J) return { z, p, fehler: L.ausserhalb(J) };
      const hart = [], weich = [];
      for (const k of tage(p.von, p.bis)) {
        if (wtag(k) === 0 || wtag(k) === 6) weich.push(`${kurzDatum(k, this.st.lang)} – ${L.wochenende}`);
        for (const t of this.amTag(k)) {
          const kk = this.kal[t.kal];
          (t.teilweise ? weich : hart).push(`${kurzDatum(k, this.st.lang)} – <strong>${esc(this.name(kk))}</strong>${this.st.lang === "fr" ? " :" : ":"} ${esc(t[this.st.lang])}${t.teilweise ? ` (${L.teilweise})` : ""}`);
        }
      }
      return { z, p, hart: [...new Set(hart)], weich: [...new Set(weich)] };
    });
    const el = this._root.querySelector('[data-erg="pruefen"]');
    const btn = this._root.querySelector('[data-act="pruef-ics"]');
    if (btn) btn.hidden = !this.pruefErg.some(r => r.p && !r.fehler);
    if (!el) return;
    if (!this.pruefErg.length) { el.innerHTML = ""; return; }
    el.innerHTML = `<div class="pr">${this.pruefErg.map(r => {
      if (r.fehler) return `<div class="pr-item bad"><span class="badge">${esc(r.fehler)}</span><div>${esc(r.z)}</div></div>`;
      const st = r.hart.length ? ["bad", L.konflikt] : r.weich.length ? ["warn", L.hinweis] : ["ok", L.frei];
      return `<div class="pr-item ${st[0]}"><span class="badge">${st[1]}</span><div style="min-width:0"><h4><button type="button" data-tag="${r.p.von}" data-zu="1">${esc(spanne(r.p.von, r.p.bis, this.st.lang))}</button>${r.p.text ? ` <span class="muted" style="font-weight:400">${esc(r.p.text)}</span>` : ""}</h4>${r.hart.length + r.weich.length ? `<ul>${[...r.hart, ...r.weich].map(x => `<li>${x}</li>`).join("")}</ul>` : ""}</div></div>`;
    }).join("")}</div>`;
    if (!still) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ----- Herunterladen ----- */
  zDownload(el) {
    const L = this.L, lang = this.st.lang;
    const dir = BASE + "ics/" + lang + "/";
    const gruppen = [...this.d.gebiete.map(g => ({ titel: this.name(g), c: `var(--${g.id})`, k: this.d.kalender.filter(k => k.gebiet === g.id) })),
      ...this.d.kalender.filter(k => k.art === "gremium").map(k => ({ titel: this.name(k), c: this.farbe(k), k: [k] }))];
    const snippet = `<script src="${BASE}oberrhein-kalender.js" defer></script>\n<oberrhein-kalender lang="${lang}"></oberrhein-kalender>`;
    const iframe = `<iframe src="${BASE}?lang=${lang}&rand=nein" title="${esc(this.name(this.d.titel))}" style="width:100%;height:1600px;border:0"></iframe>`;
    el.innerHTML = `<p class="klein muted">${L.dlInfo}</p>
      <div class="row"><button class="btn primary" type="button" data-act="dl-auswahl">${L.dlAuswahl}</button><a class="btn" href="${dir}alle.ics" download>${L.dlAlle}</a><a class="btn" href="${BASE}daten/oberrhein-${this.d.jahr}.json" download>${L.dlDaten}</a></div>
      <div class="dlg">${gruppen.map(g => `<div><h3><span class="sw" style="--c:${g.c}"></span>${esc(g.titel)}</h3><ul>${g.k.map(k => `<li><a href="${dir}${k.id}.ics" download>${esc(k.art === "gremium" ? L.sitzungen : L[k.art])} (.ics)</a></li>`).join("")}</ul></div>`).join("")}</div>
      <details><summary class="klein" style="cursor:pointer;font-weight:600;color:var(--head)">${L.einbetten}</summary>
        <p class="klein" style="margin:8px 0 6px">${L.einbettenScript}</p>
        <textarea class="code" readonly>${esc(snippet)}</textarea>
        <div style="margin:8px 0 14px"><button class="btn" type="button" data-act="kopieren" data-ziel="0">${L.kopieren}</button></div>
        <p class="klein" style="margin-bottom:6px">${L.einbettenIframe}</p>
        <textarea class="code" readonly>${esc(iframe)}</textarea>
        <div style="margin-top:8px"><button class="btn" type="button" data-act="kopieren" data-ziel="1">${L.kopieren}</button></div>
      </details>`;
  }

  zQuellen(el) {
    const L = this.L;
    const gruppen = [...this.d.gebiete.map(g => ({ titel: this.zweisprachig(g), c: `var(--${g.id})`, k: this.d.kalender.filter(k => k.gebiet === g.id), id: g.id })),
      ...this.d.kalender.filter(k => k.art === "gremium").map(k => ({ titel: this.zweisprachig(k), c: this.farbe(k), k: [k], id: k.id }))];
    el.innerHTML = `<div class="qgr">${gruppen.filter(g => g.k.some(k => this.st.on[k.id])).map(g => {
      const teile = g.k.map(k => {
        const hin = k.hinweis ? `<p class="meta">${esc(k.hinweis[this.st.lang])}</p>` : "";
        return `<div><div class="klein" style="font-weight:600">${esc(k.art === "gremium" ? L.sitzungen : L[k.art])}</div><ul>${k.quellen.map(q => `<li><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.titel)}</a>${q.stand ? ` <span class="muted">(${L.stand} ${datumCH(q.stand)})</span>` : ""}</li>`).join("")}</ul>${hin}</div>`;
      }).join("");
      return `<section class="qk" style="--c:${g.c}"><h3>${g.titel}</h3>${teile}</section>`;
    }).join("")}</div>`;
  }


  laden(name, inhalt, typ) {
    const blob = new Blob([inhalt], { type: typ });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ----- Ereignisse ----- */
  ereignisse() {
    const R = this._root;
    R.addEventListener("click", e => {
      const b = e.target.closest("button,a");
      if (!b) return;
      const D = b.dataset, L = this.L;
      if (D.lang) { this.st.lang = D.lang; this.aufbauen(); return; }
      if (D.ansicht) { this.st.ansicht = D.ansicht; this.zeichnen(); return; }
      if (D.preset) {
        const p = D.preset;
        for (const k of this.d.kalender) {
          if (k.art === "gremium") { if (p === "alle" || p === "keine") this.st.on[k.id] = p === "alle"; continue; }
          const g = this.d.gebiete.find(x => x.id === k.gebiet);
          this.st.on[k.id] = p === "alle" ? true : p === "keine" ? false : g.land === p;
        }
        this.zeichnen(); return;
      }
      if (D.spalte) {
        const ids = this.d.kalender.filter(k => k.art === D.spalte).map(k => k.id);
        const an = !ids.every(id => this.st.on[id]);
        ids.forEach(id => this.st.on[id] = an); this.zeichnen(); return;
      }
      if (D.zeile) {
        const ids = this.d.kalender.filter(k => k.gebiet === D.zeile).map(k => k.id);
        const an = !ids.every(id => this.st.on[id]);
        ids.forEach(id => this.st.on[id] = an); this.zeichnen(); return;
      }
      if (D.gremium) { this.st.on[D.gremium] = !this.st.on[D.gremium]; this.zeichnen(); return; }
      if (D.act === "aussch") { this.st.aussch = !this.st.aussch; this.zeichnen(); return; }
      if (D.tag) {
        this.st.sel = this.st.sel === D.tag && !D.zu ? null : D.tag;
        this.st.monat = +D.tag.slice(5, 7);
        if (this.st.ansicht === "liste") this.st.ansicht = "jahr";
        this.zeichnen();
        const ziel = R.querySelector(D.zu ? ".view" : ".detail");
        if (ziel && !ziel.hidden) ziel.scrollIntoView({ block: "nearest", behavior: "smooth" });
        return;
      }
      if (D.monat !== undefined && D.monat !== "") {
        const m = +D.monat; if (m >= 1 && m <= 12) { this.st.monat = m; this.st.ansicht = "monat"; this.zeichnen(); }
        return;
      }
      if (D.ics !== undefined) {
        const t = this.d.termine[+D.ics]; if (!t) return;
        const k = this.kal[t.kal];
        this.laden(`${t.kal}-${t.von}.ics`, ics(this.d, [t], this.st.lang, this.name(k)), "text/calendar;charset=utf-8");
        return;
      }
      if (D.act === "dl-auswahl") {
        this.laden(`oberrhein-${this.d.jahr}-auswahl.ics`, ics(this.d, this.sichtbareTermine(), this.st.lang, `${this.name(this.d.titel)} ${this.d.jahr}`), "text/calendar;charset=utf-8");
        return;
      }
      if (D.act === "pruef-ics") {
        const ok = (this.pruefErg || []).filter(r => r.p && !r.fehler);
        const ev = ok.map(r => ({ eigen: true, von: r.p.von, bis: r.p.bis, text: r.p.text }));
        this.laden("termine.ics", ics(this.d, ev, this.st.lang, L.pruefen), "text/calendar;charset=utf-8");
        return;
      }
      if (D.act === "mark-weg") { this.hits = new Set(); this.hitListe = null; this.zeichnen(); return; }
      if (D.act === "kopieren") {
        const ta = R.querySelectorAll("textarea.code")[+(D.ziel || 0)];
        const fertig = () => { b.textContent = L.kopiert; setTimeout(() => b.textContent = L.kopieren, 1500); };
        if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(fertig, () => { ta.select(); });
        else ta.select();
      }
    });
    R.addEventListener("change", e => {
      const i = e.target;
      if (i.dataset.kal) { this.st.on[i.dataset.kal] = i.checked; this.zeichnen(); }
      else if (i.hasAttribute("data-aussch")) { this.st.aussch = i.checked; this.zeichnen(); }
    });
    R.addEventListener("input", e => {
      const i = e.target;
      if (i.hasAttribute("data-filter")) { this.st.filter = i.value; this.zListe(R.querySelector(".view")); }
      if (i.name === "text" && i.closest('[data-form="pruefen"]')) { this.st.pruefText = i.value; this.speichern(); }
    });
    R.addEventListener("submit", e => {
      e.preventDefault();
      const f = e.target;
      if (f.dataset.form === "suche") {
        const s = this.st.suche;
        s.von = f.von.value || s.von; s.bis = f.bis.value || s.bis;
        s.dauer = Math.max(1, Math.min(31, +f.dauer.value || 1));
        s.wt = [...f.querySelectorAll('input[name="wt"]:checked')].map(x => +x.value);
        s.teilFrei = f.teilFrei.checked;
        if (!s.wt.length) s.wt = [1, 2, 3, 4, 5];
        this.suchen();
        if (this.hitListe.length) { this.st.monat = +this.hitListe[0][0].slice(5, 7); }
        this.zeichnen();
      } else if (f.dataset.form === "pruefen") {
        this.st.pruefText = f.text.value; this.speichern(); this.pruefen();
      }
    });
  }
}

/* Auswahländerungen sollen Treffer und Prüfung neu berechnen */
const zeichnenAlt = OberrheinKalender.prototype.zeichnen;
OberrheinKalender.prototype.zeichnen = function () {
  if (this.hitListe) this.suchen();
  zeichnenAlt.call(this);
  if (this.pruefErg) this.pruefen(true);
};

if (typeof customElements !== "undefined" && !customElements.get("oberrhein-kalender")) customElements.define("oberrhein-kalender", OberrheinKalender);
if (typeof window !== "undefined") window.OberrheinKalenderWerkzeug = { ics, pruefeDaten, sortiereTermine, datenText, T };
if (typeof module !== "undefined") module.exports = { ics, leseZeile, pruefeDaten, sortiereTermine, datenText, T };
})();
