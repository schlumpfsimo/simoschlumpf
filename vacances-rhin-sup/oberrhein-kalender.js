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
    sprache: "Sprache", auswahl: "Auswahl", gebiet: "Gebiet", ferien: "Schulferien", feiertage: "Feiertage",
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
    sprache: "Langue", auswahl: "Sélection", gebiet: "Territoire", ferien: "Vacances scolaires", feiertage: "Jours fériés",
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
:host{display:block;container-type:inline-size;--ok-fg:#000;--ok-bg:#fff;--ok-akzent:#003399;--ok-raster:#a8a8a8;
  color:var(--ok-fg);background:var(--ok-bg);font-family:"IBM Plex Sans",Arial,sans-serif;font-weight:500;font-size:16px;line-height:1.5;text-align:left}
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
.w{display:flex;flex-direction:column;gap:44px}
h1{font-size:clamp(22px,4cqi,34px);font-weight:700;text-transform:uppercase;letter-spacing:.12em;line-height:1.15;margin:0}
h2{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.14em;margin:0 0 14px}
h3{font-size:17px;font-weight:700;margin:0}
p{margin:0}
.kopf{display:flex;flex-direction:column;gap:14px}
.sterne{display:flex;gap:6px}
.sterne svg{width:14px;height:14px}
.lead{max-width:70ch}
.lbl{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.14em}
.klein{font-size:14px}
a{color:inherit;text-decoration:none}
a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.wahl{display:flex;flex-wrap:wrap;gap:4px 0;align-items:baseline}
.wahl>*+*::before{content:"·";padding:0 .55em;font-weight:500}
.lnk{font:inherit;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.14em;background:none;border:0;padding:0;color:inherit;cursor:pointer}
.lnk:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.lnk[aria-current="true"]{cursor:default;text-decoration:none;color:var(--ok-akzent)}
.btn{font:inherit;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.14em;background:var(--ok-fg);color:var(--ok-bg);border:0;padding:.95em 1.4em;cursor:pointer;border-radius:0}
.btn.leer{background:none;color:var(--ok-fg);box-shadow:inset 0 0 0 1.5px var(--ok-fg)}
:focus-visible{outline:2px solid var(--ok-akzent);outline-offset:2px}
input[type=checkbox]{accent-color:var(--ok-fg);width:17px;height:17px;margin:0;vertical-align:middle;cursor:pointer}
input[type=date],input[type=number],input[type=search],textarea{font:inherit;font-size:16px;color:inherit;background:var(--ok-bg);border:1.5px solid var(--ok-fg);border-radius:0;padding:7px 9px;min-width:0}
textarea{width:100%;min-height:8em;resize:vertical}
table{border-collapse:collapse;width:100%}
th,td{text-align:left;vertical-align:top;padding:6px 10px 6px 0;border-bottom:1px solid var(--ok-fg)}
th{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.14em}
/* Auswahl */
.matrix{width:auto;min-width:min(100%,560px)}
.matrix td,.matrix th{border-bottom:1px solid #000;padding:7px 18px 7px 0}
.matrix td.c,.matrix th.c{text-align:center;padding-right:18px}
.matrix th .lnk{letter-spacing:.14em}
.matrix .zeile{font:inherit;font-weight:700;background:none;border:0;padding:0;cursor:pointer;color:inherit;text-align:left}
.matrix .zeile:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.matrix .kz{display:inline-block;min-width:3.2em}
.opt{display:flex;gap:10px;align-items:center;margin-top:14px}
.reihe{display:flex;flex-wrap:wrap;gap:14px 28px;align-items:baseline;margin-bottom:14px}
.scroll{overflow-x:auto}
/* Monat */
.mkopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:12px}
.mkopf h3{font-size:20px;text-transform:uppercase;letter-spacing:.12em}
.monat{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-top:1.5px solid #000;border-left:1px solid #000}
.monat .wk{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.14em;padding:6px;border-right:1px solid #000;border-bottom:1.5px solid #000}
.tag{font:inherit;text-align:left;background:var(--ok-bg);color:inherit;border:0;border-right:1px solid #000;border-bottom:1px solid #000;min-height:96px;padding:6px;cursor:pointer;display:flex;flex-direction:column;gap:2px;min-width:0}
.tag.aus{cursor:default;background:var(--ok-bg)}
.tag .n{font-weight:700;font-size:15px}
.tag.we .n{font-weight:500}
.tag.fei .n{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:3px}
.tag .z{font-size:12px;line-height:1.3;overflow-wrap:anywhere}
.tag .z b{font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:10.5px;margin-right:3px}
.tag.fer{background-image:radial-gradient(var(--ok-raster) 1px,transparent 1.2px);background-size:6px 6px}
.tag.fer .z,.tag.fer .n{background:var(--ok-bg);align-self:flex-start;padding:0 2px}
.tag.hit{box-shadow:inset 0 0 0 3px var(--ok-akzent)}
.tag.sel{box-shadow:inset 0 0 0 3px #000}
.tag.hit.sel{box-shadow:inset 0 0 0 3px #000,inset 0 0 0 6px var(--ok-akzent)}
@container (max-width:640px){
  .tag{min-height:58px;padding:3px}
  .tag .z b{display:none}
  .tag .z{font-size:10.5px}
  .tag .z .lg{display:none}
}
/* Jahr */
.jahr{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:28px 32px}
.mini h3{font-size:13px;text-transform:uppercase;letter-spacing:.14em;margin-bottom:6px}
.mini h3 button{font:inherit;background:none;border:0;padding:0;color:inherit;cursor:pointer;letter-spacing:inherit;text-transform:inherit}
.mini h3 button:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.mg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.mg .wk{font-size:10px;font-weight:700;text-transform:uppercase;text-align:center}
.mt{font:inherit;font-size:12px;height:26px;border:0;background:none;color:inherit;cursor:pointer;padding:0;position:relative;font-variant-numeric:tabular-nums}
.mt.we{color:#000;font-weight:500}
.mt.fer{background-image:radial-gradient(var(--ok-raster) 1px,transparent 1.2px);background-size:4px 4px}
.mt.fei{font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:2px}
.mt.sit::after{content:"";position:absolute;left:50%;bottom:1px;width:4px;height:4px;margin-left:-2px;background:#000;border-radius:50%}
.mt.hit{box-shadow:inset 0 0 0 2px var(--ok-akzent)}
.mt.sel{box-shadow:inset 0 0 0 2px #000}
.mt:disabled{cursor:default}
/* Tagesdetail */
.detail{margin-top:22px;border-top:1.5px solid #000;padding-top:14px}
.detail ul,.erg ul{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}
.detail li{display:grid;grid-template-columns:4.2em 1fr;gap:10px}
.kz{font-weight:700}
.meta{font-size:13px}
/* Liste */
.lkopf{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-bottom:12px}
.lkopf input{width:min(100%,320px)}
.liste td:nth-child(1){white-space:nowrap;width:1%}
.liste td:nth-child(2){white-space:nowrap;width:1%;font-weight:700}
.liste td:last-child{white-space:nowrap;width:1%;text-align:right;padding-right:0}
.liste tr.mon td{border-bottom:1.5px solid #000;padding-top:22px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.14em}
/* Formulare */
.form{display:flex;flex-wrap:wrap;gap:14px 22px;align-items:flex-end}
.form label{display:flex;flex-direction:column;gap:4px}
.form input[type=number]{width:6em}
.wt{display:flex;gap:10px;flex-wrap:wrap}
.wt label{flex-direction:row;align-items:center;gap:4px;font-size:14px}
.erg{margin-top:18px}
.erg li{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:baseline}
.st{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.14em;min-width:6.5em}
.st.ok{color:var(--ok-akzent)}
.pr td ul{margin:0;padding-left:1.1em}
.code{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:13px;min-height:5em}
.fuss{font-size:13px;display:flex;flex-direction:column;gap:4px}
.qgr{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:22px 32px}
.qgr ul{margin:6px 0 0;padding-left:1.1em;font-size:14px;overflow-wrap:anywhere}
.qgr .klein{margin-top:6px}
`;

const STERN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.09 7.26 7.86.7-5.96 5.2 1.78 7.69L12 18.27l-6.77 4.08 1.78-7.69L1.05 9.46l7.86-.7z" fill="#000"/></svg>';

/* ---------- Baustein ---------- */
class OberrheinKalender extends (typeof HTMLElement !== "undefined" ? HTMLElement : class {}) {
  /* Daten direkt übergeben, z. B. für eine Vorschau: element.daten = {...} */
  set daten(d) { this._vorgabe = d; if (this._root) this.start(d); }

  connectedCallback() {
    if (this._root) return;
    this._root = this.attachShadow({ mode: "open" });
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
      ansicht: ["monat", "jahr", "liste"].includes(this.getAttribute("ansicht")) ? this.getAttribute("ansicht") : "monat",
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

  /* ----- Grundgerüst ----- */
  aufbauen() {
    const L = this.L, J = this.d.jahr, has = x => this.teile.has(x);
    const w = this._root.querySelector(".w");
    w.innerHTML = `
      ${has("kopf") ? `<header class="kopf">
        <div class="wahl" role="group" aria-label="${L.sprache}">${["de", "fr"].map(l => `<button type="button" class="lnk" data-lang="${l}" ${l === this.st.lang ? 'aria-current="true"' : ""}>${l.toUpperCase()}</button>`).join("")}</div>
        <h1>${esc(this.name(this.d.titel))} ${J}</h1>
        <div class="sterne">${STERN.repeat(3)}</div>
        <p class="lead">${this.st.lang === "de"
          ? "Schulferien, Feiertage und Sitzungstermine der Parlamente und grenzüberschreitenden Gremien in Baden-Württemberg, Rheinland-Pfalz, im Elsass und in der Nordwestschweiz. Kalender wählen, Zeitfenster suchen, Termine prüfen und als Kalenderdatei herunterladen."
          : "Vacances scolaires, jours fériés et séances des parlements et des instances transfrontalières en Bade-Wurtemberg, en Rhénanie-Palatinat, en Alsace et dans le nord-ouest de la Suisse. Choisir les calendriers, chercher une plage libre, vérifier des dates et les télécharger en fichier de calendrier."}</p>
      </header>` : (has("auswahl") || has("ansicht") ? `<div class="wahl" role="group" aria-label="${L.sprache}">${["de", "fr"].map(l => `<button type="button" class="lnk" data-lang="${l}" ${l === this.st.lang ? 'aria-current="true"' : ""}>${l.toUpperCase()}</button>`).join("")}</div>` : "")}
      ${has("auswahl") ? `<section><h2>${L.auswahl}</h2><div class="auswahl"></div></section>` : ""}
      ${has("ansicht") ? `<section><div class="reihe"><h2 style="margin:0">${L.ansicht}</h2><div class="wahl" role="group" aria-label="${L.ansicht}">${["monat", "jahr", "liste"].map(a => `<button type="button" class="lnk" data-ansicht="${a}">${L[a]}</button>`).join("")}</div></div><div class="view"></div></section>` : ""}
      ${has("suche") ? `<section><h2>${L.suchen}</h2>
        <p class="klein" style="max-width:70ch;margin-bottom:14px">${L.sucheInfo}</p>
        <form class="form" data-form="suche">
          <label><span class="lbl">${L.von}</span><input type="date" name="von" min="${J}-01-01" max="${J}-12-31" value="${this.st.suche.von}" required></label>
          <label><span class="lbl">${L.bis}</span><input type="date" name="bis" min="${J}-01-01" max="${J}-12-31" value="${this.st.suche.bis}" required></label>
          <label><span class="lbl">${L.dauer}</span><input type="number" name="dauer" min="1" max="31" value="${this.st.suche.dauer}" required></label>
          <fieldset style="border:0;margin:0;padding:0"><legend class="lbl" style="padding:0;margin-bottom:4px">${L.wochentage}</legend><div class="wt">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label><input type="checkbox" name="wt" value="${i}" ${this.st.suche.wt.includes(i) ? "checked" : ""}>${L.wd[i]}</label>`).join("")}</div></fieldset>
          <label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="teilFrei" ${this.st.suche.teilFrei ? "checked" : ""}><span class="klein">${L.teilFrei}</span></label>
          <button class="btn" type="submit">${L.sucheLos}</button>
        </form><div class="erg" data-erg="suche"></div></section>` : ""}
      ${has("pruefen") ? `<section><h2>${L.pruefen}</h2>
        <p class="klein" style="max-width:70ch;margin-bottom:14px">${L.pruefenInfo}</p>
        <form data-form="pruefen"><textarea name="text" aria-label="${L.pruefen}" placeholder="10.3.${J} …">${esc(this.st.pruefText)}</textarea>
        <div style="display:flex;gap:12px;margin-top:12px;flex-wrap:wrap"><button class="btn" type="submit">${L.pruefenLos}</button><button class="btn leer" type="button" data-act="pruef-ics" hidden>${L.alsIcs}</button></div></form>
        <div class="erg" data-erg="pruefen"></div></section>` : ""}
      ${has("download") ? `<section><h2>${L.download}</h2><div class="dl"></div></section>` : ""}
      ${has("quellen") ? `<section><h2>${L.quellen}</h2><div class="quellen"></div></section>` : ""}
      <footer class="fuss"><span>${L.stand}: ${this.d.stand.split("-").reverse().join(".")}</span><span>${esc(this.name(this.d.hinweis))}</span></footer>`;
    if (!this._ev) { this.ereignisse(); this._ev = true; }
    this.zeichnen();
  }

  zeichnen() {
    this.speichern();
    const q = s => this._root.querySelector(s);
    if (q(".auswahl")) this.zAuswahl(q(".auswahl"));
    this._root.querySelectorAll("[data-ansicht]").forEach(b => b.setAttribute("aria-current", String(b.dataset.ansicht === this.st.ansicht)));
    if (q(".view")) this.zAnsicht(q(".view"));
    if (q(".dl")) this.zDownload(q(".dl"));
    if (q(".quellen")) this.zQuellen(q(".quellen"));
    if (q('[data-erg="suche"]')) this.zSuche(q('[data-erg="suche"]'));
  }

  /* ----- Auswahl als Raster ----- */
  zAuswahl(el) {
    const L = this.L, on = this.st.on;
    const spalten = ["ferien", "feiertage", "parlament"];
    const cb = id => this.kal[id] ? `<input type="checkbox" data-kal="${id}" ${on[id] ? "checked" : ""} aria-label="${esc(this.name(this.kal[id]))}">` : "";
    const rows = this.d.gebiete.map(g => `<tr><td><button type="button" class="zeile" data-zeile="${g.id}"><span class="kz">${g.kurz}</span>${esc(this.name(g))}</button></td>
      ${spalten.map(a => `<td class="c">${cb(`${g.id}-${a}`)}</td>`).join("")}</tr>`).join("");
    const gremien = this.d.kalender.filter(k => k.art === "gremium");
    el.innerHTML = `<div class="reihe"><div class="wahl">${[["alle", L.alle], ["keine", L.keine], ["ch", L.p_ch], ["de", L.p_de], ["fr", L.p_fr]].map(([k, t]) => `<button type="button" class="lnk" data-preset="${k}">${t}</button>`).join("")}</div></div>
      <div class="scroll"><table class="matrix"><thead><tr><th>${L.gebiet}</th>${spalten.map(a => `<th class="c"><button type="button" class="lnk" data-spalte="${a}">${L[a]}</button></th>`).join("")}</tr></thead>
      <tbody>${rows}</tbody>
      <thead><tr><th style="padding-top:22px">${L.gremien}</th><th class="c" style="padding-top:22px" colspan="3"><button type="button" class="lnk" data-spalte="gremium">${L.sitzungen}</button></th></tr></thead>
      <tbody>${gremien.map(k => `<tr><td><span class="kz">${esc(k.kurz)}</span>${esc(this.name(k))}${k.typ ? ` <span class="meta">${esc(this.name(k.typ))}</span>` : ""}</td><td class="c" colspan="3">${cb(k.id)}</td></tr>`).join("")}</tbody></table></div>
      <label class="opt klein"><input type="checkbox" data-aussch ${this.st.aussch ? "checked" : ""}>${L.ausschuesse}</label>`;
  }

  /* ----- Ansichten ----- */
  zAnsicht(el) {
    if (this.st.ansicht === "liste") return this.zListe(el);
    if (this.st.ansicht === "jahr") return this.zJahr(el);
    return this.zMonat(el);
  }

  tagInfo(k) {
    const ts = this.amTag(k);
    const by = a => ts.filter(t => this.kal[t.kal].art === a);
    const fer = by("ferien"), fei = by("feiertage"), par = by("parlament"), gre = by("gremium");
    return { ts, fer, fei, par, gre, feiVoll: fei.some(t => !t.teilweise), sit: par.length + gre.length > 0 };
  }

  zMonat(el) {
    const L = this.L, J = this.d.jahr, m = this.st.monat;
    const erster = `${J}-${String(m).padStart(2, "0")}-01`;
    const letzte = new Date(Date.UTC(J, m, 0)).getUTCDate();
    const offset = (wtag(erster) + 6) % 7;
    const kz = arr => [...new Set(arr.map(t => this.kal[t.kal].kurz + (t.teilweise ? "*" : "")))].join(" ");
    let zellen = "";
    for (let i = 0; i < offset; i++) zellen += `<div class="tag aus" aria-hidden="true"></div>`;
    for (let d = 1; d <= letzte; d++) {
      const k = `${J}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const I = this.tagInfo(k), w = wtag(k);
      const plen = I.par.filter(t => t.plenum), aus = I.par.filter(t => !t.plenum);
      let z = "";
      if (I.fer.length) z += `<span class="z"><b>${L.l_ferien}</b>${kz(I.fer)}</span>`;
      if (I.fei.length) z += `<span class="z"><b>${L.l_feiertag}</b>${kz(I.fei)}</span>`;
      if (plen.length) z += `<span class="z"><b>${L.l_plenum}</b>${kz(plen)}</span>`;
      if (aus.length) z += `<span class="z"><b>${L.l_aussch}</b>${kz(aus)}</span>`;
      for (const t of I.gre) z += `<span class="z"><strong>${esc(this.kal[t.kal].kurz)}</strong> <span class="lg">${esc(t[this.st.lang])}</span></span>`;
      const cls = ["tag", (w === 0 || w === 6) && "we", I.fer.length && "fer", I.feiVoll && "fei", this.hits.has(k) && "hit", this.st.sel === k && "sel"].filter(Boolean).join(" ");
      zellen += `<button type="button" class="${cls}" data-tag="${k}" aria-label="${esc(this.langDatum(k))}${I.ts.length ? ": " + esc(I.ts.map(t => this.kal[t.kal].kurz + " " + t[this.st.lang]).join("; ")) : ""}"><span class="n">${d}</span>${z}</button>`;
    }
    const rest = (7 - (offset + letzte) % 7) % 7;
    for (let i = 0; i < rest; i++) zellen += `<div class="tag aus" aria-hidden="true"></div>`;
    el.innerHTML = `<div class="mkopf"><h3>${L.mon[m - 1]} ${J}</h3>
      <div class="wahl"><button type="button" class="lnk" data-monat="${m - 1}" ${m === 1 ? "disabled" : ""}>← ${L.zurueck}</button><button type="button" class="lnk" data-monat="${m + 1}" ${m === 12 ? "disabled" : ""}>${L.weiter} →</button></div></div>
      <div class="monat" role="grid">${[1, 2, 3, 4, 5, 6, 0].map(i => `<div class="wk" role="columnheader">${L.wd[i]}</div>`).join("")}${zellen}</div>
      <p class="meta" style="margin-top:8px">${L.hinweisTeil}</p>
      <div class="detail" aria-live="polite"></div>`;
    this.zDetail(el.querySelector(".detail"));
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

  zDetail(el) {
    const k = this.st.sel;
    if (!k || +k.slice(5, 7) !== this.st.monat) { el.hidden = true; return; }
    el.hidden = false;
    const ts = this.amTag(k), L = this.L;
    el.innerHTML = `<h3>${esc(this.langDatum(k))}</h3>${ts.length ? `<ul>${ts.map(t => this.zeileHtml(t, true)).join("")}</ul>` : `<p class="klein" style="margin-top:6px">${(wtag(k) === 0 || wtag(k) === 6) ? L.wochenende + ". " : ""}${L.keineEintraege}</p>`}`;
  }

  zeileHtml(t, mitSpanne) {
    const k = this.kal[t.kal], L = this.L;
    const z = [];
    if (t.teilweise) z.push(L.teilweise);
    if (t.ungeprueft) z.push(L.ungeprueft);
    return `<li><span class="kz">${esc(k.kurz)}</span><span>${esc(this.name(k))}: <strong>${esc(t[this.st.lang])}</strong>${z.length ? ` (${z.join(", ")})` : ""}
      <span class="meta">${mitSpanne && t.von !== t.bis ? esc(spanne(t.von, t.bis, this.st.lang)) + " · " : ""}${t.ort ? esc(t.ort) + " · " : ""}${this.quelleLink(t)} · <button type="button" class="lnk" style="font-size:11px" data-ics="${this.d.termine.indexOf(t)}">ICS</button></span></span></li>`;
  }

  zJahr(el) {
    const L = this.L, J = this.d.jahr;
    let html = `<p class="meta" style="margin-bottom:14px">${L.legende}</p><div class="jahr">`;
    for (let m = 1; m <= 12; m++) {
      const erster = `${J}-${String(m).padStart(2, "0")}-01`, letzte = new Date(Date.UTC(J, m, 0)).getUTCDate();
      let g = [1, 2, 3, 4, 5, 6, 0].map(i => `<span class="wk">${L.wd[i]}</span>`).join("");
      for (let i = 0; i < (wtag(erster) + 6) % 7; i++) g += "<span></span>";
      for (let d = 1; d <= letzte; d++) {
        const k = `${J}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, I = this.tagInfo(k), w = wtag(k);
        const cls = ["mt", (w === 0 || w === 6) && "we", I.fer.length && "fer", I.feiVoll && "fei", I.sit && "sit", this.hits.has(k) && "hit", this.st.sel === k && "sel"].filter(Boolean).join(" ");
        g += `<button type="button" class="${cls}" data-tag="${k}" data-zu-monat="1" title="${esc(this.langDatum(k))}${I.ts.length ? "\n" + esc(I.ts.map(t => this.kal[t.kal].kurz + " " + t[this.st.lang]).join("\n")) : ""}">${d}</button>`;
      }
      html += `<div class="mini"><h3><button type="button" data-monat="${m}" data-zu-monat="1">${L.mon[m - 1]}</button></h3><div class="mg">${g}</div></div>`;
    }
    el.innerHTML = html + "</div>";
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
      if (m !== mon) { mon = m; rows += `<tr class="mon"><td colspan="4">${L.mon[m - 1]}</td></tr>`; }
      const k = this.kal[t.kal], z = [];
      if (t.teilweise) z.push(L.teilweise);
      if (t.ungeprueft) z.push(L.ungeprueft);
      rows += `<tr><td>${esc(spanne(t.von, t.bis, this.st.lang))}</td><td>${esc(k.kurz)}</td><td>${esc(this.name(k))}: ${esc(t[this.st.lang])}${t.ort ? `, ${esc(t.ort)}` : ""}${z.length ? ` <span class="meta">(${z.join(", ")})</span>` : ""}</td>
        <td class="meta">${this.quelleLink(t)} · <button type="button" class="lnk" style="font-size:11px" data-ics="${this.d.termine.indexOf(t)}">ICS</button></td></tr>`;
    }
    const alt = el.querySelector("input[data-filter]");
    if (!alt) {
      el.innerHTML = `<div class="lkopf"><input type="search" data-filter placeholder="${L.suche}" aria-label="${L.suche}" value="${esc(this.st.filter)}"><span class="meta" data-anzahl></span></div><div class="scroll"><table class="liste"><tbody></tbody></table></div>`;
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
    const L = this.L, max = 40, n = this.hitListe.length;
    if (!n) { el.innerHTML = `<p>${L.keineTreffer}</p>`; return; }
    el.innerHTML = `<p><strong>${L.treffer(n)}</strong> · <button type="button" class="lnk" data-act="mark-weg">${L.markLoeschen}</button></p>
      <ul>${this.hitListe.slice(0, max).map(f => `<li><button type="button" class="lnk" style="font-size:14px;letter-spacing:.04em;text-transform:none" data-tag="${f[0]}" data-zu-monat="1">${esc(f.length === 1 ? kurzDatum(f[0], this.st.lang, true) : `${kurzDatum(f[0], this.st.lang)}–${kurzDatum(f[f.length - 1], this.st.lang, true)}`)}</button></li>`).join("")}</ul>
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
        if (wtag(k) === 0 || wtag(k) === 6) weich.push(`${kurzDatum(k, this.st.lang)} ${L.wochenende}`);
        for (const t of this.amTag(k)) {
          const kk = this.kal[t.kal];
          (t.teilweise ? weich : hart).push(`${kurzDatum(k, this.st.lang)} <span class="kz">${esc(kk.kurz)}</span> ${esc(this.name(kk))}: ${esc(t[this.st.lang])}${t.teilweise ? ` (${L.teilweise})` : ""}`);
        }
      }
      return { z, p, hart: [...new Set(hart)], weich: [...new Set(weich)] };
    });
    const el = this._root.querySelector('[data-erg="pruefen"]');
    const btn = this._root.querySelector('[data-act="pruef-ics"]');
    if (btn) btn.hidden = !this.pruefErg.some(r => r.p && !r.fehler);
    if (!el) return;
    if (!this.pruefErg.length) { el.innerHTML = ""; return; }
    el.innerHTML = `<div class="scroll"><table class="pr"><thead><tr><th>${L.termin}</th><th></th><th></th></tr></thead><tbody>${this.pruefErg.map(r => {
      if (r.fehler) return `<tr><td>${esc(r.z)}</td><td><span class="st">${esc(r.fehler)}</span></td><td></td></tr>`;
      const st = r.hart.length ? ["", L.konflikt] : r.weich.length ? ["", L.hinweis] : ["ok", L.frei];
      return `<tr><td><button type="button" class="lnk" style="font-size:15px;letter-spacing:0;text-transform:none;text-align:left" data-tag="${r.p.von}" data-zu-monat="1">${esc(spanne(r.p.von, r.p.bis, this.st.lang))}</button>${r.p.text ? `<div class="meta">${esc(r.p.text)}</div>` : ""}</td>
        <td><span class="st ${st[0]}">${st[1]}</span></td><td>${r.hart.length + r.weich.length ? `<ul class="klein">${[...r.hart, ...r.weich].map(x => `<li>${x}</li>`).join("")}</ul>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>`;
    if (!still) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ----- Herunterladen ----- */
  zDownload(el) {
    const L = this.L, lang = this.st.lang;
    const dir = BASE + "ics/" + lang + "/";
    const gruppen = [...this.d.gebiete.map(g => ({ titel: `${g.kurz} ${this.name(g)}`, k: this.d.kalender.filter(k => k.gebiet === g.id) })),
      { titel: L.gremien, k: this.d.kalender.filter(k => k.art === "gremium") }];
    const snippet = `<script src="${BASE}oberrhein-kalender.js" defer></script>\n<oberrhein-kalender lang="${lang}"></oberrhein-kalender>`;
    const iframe = `<iframe src="${BASE}?lang=${lang}&rand=nein" title="${esc(this.name(this.d.titel))}" style="width:100%;height:1400px;border:0"></iframe>`;
    el.innerHTML = `<p class="klein" style="max-width:70ch;margin-bottom:14px">${L.dlInfo}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:22px"><button class="btn" type="button" data-act="dl-auswahl">${L.dlAuswahl}</button><a class="btn leer" href="${dir}alle.ics" download>${L.dlAlle}</a><a class="btn leer" href="${BASE}daten/oberrhein-${this.d.jahr}.json" download>${L.dlDaten}</a></div>
      <div class="qgr">${gruppen.map(g => `<div><h3 class="klein" style="font-weight:700">${esc(g.titel)}</h3><ul style="list-style:none;padding:0">${g.k.map(k => `<li><a href="${dir}${k.id}.ics" download>${esc(this.name(k))} (.ics)</a></li>`).join("")}</ul></div>`).join("")}</div>
      <h3 class="klein" style="font-weight:700;margin:26px 0 8px">${L.einbetten}</h3>
      <p class="klein" style="margin-bottom:6px">${L.einbettenScript}</p>
      <textarea class="code" readonly>${esc(snippet)}</textarea>
      <div style="margin:10px 0 18px"><button class="btn leer" type="button" data-act="kopieren" data-ziel="0">${L.kopieren}</button></div>
      <p class="klein" style="margin-bottom:6px">${L.einbettenIframe}</p>
      <textarea class="code" readonly>${esc(iframe)}</textarea>
      <div style="margin-top:10px"><button class="btn leer" type="button" data-act="kopieren" data-ziel="1">${L.kopieren}</button></div>`;
  }

  zQuellen(el) {
    const L = this.L;
    const gruppen = [...this.d.gebiete.map(g => ({ titel: `${g.kurz} ${this.name(g)}`, k: this.d.kalender.filter(k => k.gebiet === g.id) })),
      ...this.d.kalender.filter(k => k.art === "gremium").map(k => ({ titel: `${k.kurz} ${this.name(k)}`, k: [k] }))];
    el.innerHTML = `<div class="qgr">${gruppen.map(g => {
      const seen = new Set(), items = [];
      for (const k of g.k) for (const q of k.quellen || []) { const id = q.titel + q.url + (q.stand || ""); if (!seen.has(id)) { seen.add(id); items.push(q); } }
      const hin = [...new Set(g.k.map(k => k.hinweis && k.hinweis[this.st.lang]).filter(Boolean))];
      return `<div><h3 class="klein" style="font-weight:700">${esc(g.titel)}</h3><ul>${items.map(q => `<li><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.titel)} ↗</a>${q.stand ? ` <span class="meta">(${L.stand} ${datumCH(q.stand)})</span>` : ""}</li>`).join("")}</ul>${hin.map(h => `<p class="klein">${esc(h)}</p>`).join("")}</div>`;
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
      if (D.tag) {
        this.st.sel = D.tag;
        if (D.zuMonat || this.st.ansicht === "monat") { this.st.monat = +D.tag.slice(5, 7); if (this.st.ansicht !== "monat") this.st.ansicht = "monat"; }
        this.zeichnen();
        if (D.zuMonat) { const v = R.querySelector(".view"); if (v) v.scrollIntoView({ block: "start", behavior: "smooth" }); }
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
