/**
 * Lose.gs – Aktionen der Gäste: Katalog, Einliefern, Bearbeiten, Zurückziehen, Schätzen, Bild.
 */

var ARTEN = ['Objekt', 'Dienstleistung', 'Performance'];

function aktiveLose_() {
  return lesen_('Lose')
    .filter(function (l) { return l['Status'] !== 'zurückgezogen' && l['Nr']; })
    .sort(function (a, b) { return zahl_(a['Nr']) - zahl_(b['Nr']); });
}

/** Folge im Katalog: Spalte «Reihenfolge», sonst Losnummer. */
function katalogFolge_(lose) {
  return lose.slice().sort(function (a, b) {
    var ra = a['Reihenfolge'] ? zahl_(a['Reihenfolge']) : 1e6 + zahl_(a['Nr']);
    var rb = b['Reihenfolge'] ? zahl_(b['Reihenfolge']) : 1e6 + zahl_(b['Nr']);
    return ra - rb;
  });
}

function losFinden_(nr) {
  var l = lesen_('Lose').filter(function (o) { return o['Nr'] === String(nr) && o['Status'] !== 'zurückgezogen'; })[0];
  if (!l) throw fehler_('los', 'Los ' + nr + ' gibt es nicht.');
  return l;
}

/** Alle Angaben, gruppiert nach Losnummer: { '7': [{code, betrag}], … } */
function angaben_() {
  var m = {};
  lesen_('Schaetzungen').forEach(function (s) {
    (m[s['Nr']] = m[s['Nr']] || []).push({ code: s['Code'], betrag: zahl_(s['Betrag']) });
  });
  return m;
}

/** Zuschläge nach Losnummer, nur wenn die Ergebnisse freigegeben sind (oder für den Admin). */
function zuschlaege_() {
  var m = {};
  lesen_('Zuschlaege').forEach(function (z) { m[z['Nr']] = z; });
  return m;
}

/** Übersetzungen eines Loses (von Hand im Blatt «Lose»). sprache: Sprache des Originals. */
var UE_FELDER = ['Titel', 'Material', 'Beschreibung'];
function uebersetzung_(l) {
  return { sprache: l['Sprache'] === 'en' ? 'en' : 'de', ue: { titel: l['Titel übersetzt'] || '', material: l['Material übersetzt'] || '', beschreibung: l['Beschreibung übersetzt'] || '' } };
}
/** Text eines Loses in der Sprache sp: Original oder, falls vorhanden, die Übersetzung. feld: 'Titel', 'Material', 'Beschreibung'. */
function losText_(l, feld, sp) {
  var orig = l['Sprache'] === 'en' ? 'en' : 'de';
  if ((sp === 'en' ? 'en' : 'de') === orig) return l[feld] || '';
  return l[feld + ' übersetzt'] || l[feld] || '';
}

function losAlsObjekt_(l, angaben, code, zuschlaege) {
  var liste = angaben[l['Nr']] || [];
  var meine = liste.filter(function (a) { return a.code === code; })[0];
  var z = zuschlaege && zuschlaege[l['Nr']];
  return Object.assign(uebersetzung_(l), {
    ergebnis: z ? { status: z['Status'], preis: zahl_(z['Preis']) } : null,
    nr: zahl_(l['Nr']),
    art: l['Art'],
    titel: l['Titel'],
    material: l['Material'] || '',
    beschreibung: l['Beschreibung'],
    bild: !!l['Bild'],
    eigen: !!code && l['Code'] === code,
    schaetzung: schaetzung_(liste.map(function (a) { return a.betrag; }), zahl_(einstellung_('Schätzung ab'))),
    meine: meine ? meine.betrag : null
  });
}

function aktionStart_(ctx) {
  var g = ctx.gast, jetzt = zeitstempel_();
  if (!g['Erster Besuch']) g['Erster Besuch'] = jetzt;
  g['Letzter Besuch'] = jetzt;
  try { aktualisieren_('Gaeste', g); } catch (x) { /* Besuch ist nicht wichtig */ }
  var angaben = angaben_();
  var zeigen = jaNein_(einstellung_('Ergebnisse zeigen'));
  var zs = zeigen ? zuschlaege_() : null;
  var antwort = {
    gast: {
      name: anzeigename_(g), bieternummer: g['Bietnummer'], abwesend: jaNein_(g['Abwesend']),
      vorname: g['Vorname'], nachname: g['Name'], antwort: g['Antwort'] || '', adresse: !!g['Adresse'], email: g['E-Mail'] || '',
      sprache: /^en/i.test(g['Sprache'] || '') ? 'en' : 'de'
    },
    katalog: { sichtbar: katalogSichtbar_(), ab: einstellung_('Katalog ab'), anzahl: aktiveLose_().length },
    texte: texte_(),
    vorgebote: jaNein_(g['Abwesend']) ? meineVorgebote_(g) : {},
    beginn: einstellung_('Beginn'),
    offen: { einlieferung: jaNein_(einstellung_('Einlieferung offen')), schaetzung: jaNein_(einstellung_('Schätzung offen')) },
    arten: ARTEN,
    nummern: jaNein_(einstellung_('Losnummern zeigen')),
    lose: katalogFolge_(aktiveLose_()).filter(function (l) { return katalogSichtbar_() || l['Code'] === ctx.code; })
      .map(function (l) { return losAlsObjekt_(l, angaben, ctx.code, zs); })
  };
  if (zeigen) antwort.abrechnung = abrechnungGast_(ctx, g, zs);
  return antwort;
}

/** Nach der Auktion: was der Gast gekauft hat (mit einliefernder Person) und wer die eigenen Lose gekauft hat. */
function abrechnungGast_(ctx, g, zs) {
  var gaeste = lesen_('Gaeste'), nachCode = {}, nachNr = {};
  gaeste.forEach(function (x) { nachCode[x['Code']] = anzeigename_(x); nachNr[x['Bietnummer']] = anzeigename_(x); });
  var gekauft = [], verkauft = [], summe = 0, bezahlt = true;
  aktiveLose_().forEach(function (l) {
    var z = zs[l['Nr']];
    if (!z || z['Status'] !== 'zugeschlagen') return;
    if (z['Bietnummer'] === g['Bietnummer']) {
      gekauft.push(Object.assign(uebersetzung_(l), { nr: zahl_(l['Nr']), titel: l['Titel'], preis: zahl_(z['Preis']), von: nachCode[l['Code']] || '' }));
      summe += zahl_(z['Preis']);
      if (!jaNein_(z['Bezahlt'])) bezahlt = false;
    }
    if (l['Code'] === ctx.code) verkauft.push(Object.assign(uebersetzung_(l), { nr: zahl_(l['Nr']), titel: l['Titel'], preis: zahl_(z['Preis']), an: nachNr[z['Bietnummer']] || ('Nr. ' + z['Bietnummer']) }));
  });
  return { gekauft: gekauft, verkauft: verkauft, summe: summe, bezahlt: gekauft.length > 0 && bezahlt, hinweis: text_('Zahlungshinweis', 'de'), hinweis_en: text_('Zahlungshinweis', 'en') };
}

/** Prüft und säubert die Felder eines Loses. */
function felder_(a) {
  var art = ARTEN.indexOf(a.art) >= 0 ? a.art : '';
  var titel = String(a.titel || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  var beschreibung = String(a.beschreibung || '').trim().slice(0, 1500);
  var material = String(a.material || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (!art) throw fehler_('art', 'Bitte Objekt, Dienstleistung oder Performance wählen.');
  if (!titel) throw fehler_('titel', 'Bitte einen Titel angeben.');
  return { art: art, titel: titel, material: material, beschreibung: beschreibung };
}

function einlieferungOffen_() {
  if (!jaNein_(einstellung_('Einlieferung offen'))) throw fehler_('geschlossen', 'Der Katalog ist geschlossen.');
}

function aktionEinliefern_(ctx, a) {
  einlieferungOffen_();
  var f = felder_(a);
  return gesperrt_(function () {
    var nr = 1;
    lesen_('Lose').forEach(function (l) { nr = Math.max(nr, zahl_(l['Nr']) + 1); });
    var bild = a.bild ? bildSpeichern_(a.bild, 'Los ' + nr + '.jpg') : '';
    var vorschau = a.bild && a.vorschau ? bildSpeichern_(a.vorschau, 'Los ' + nr + ' klein.jpg') : '';
    var jetzt = zeitstempel_();
    var l = anhaengen_('Lose', {
      'Nr': nr, 'Einliefernde': ctx.gast['Bietnummer'] || '', 'Code': ctx.code, 'Art': f.art, 'Titel': f.titel, 'Material': f.material, 'Beschreibung': f.beschreibung,
      'Bild': bild, 'Vorschau': vorschau, 'Eingeliefert': jetzt, 'Geändert': jetzt, 'Status': 'eingeliefert', 'Reihenfolge': '',
      // Sprache, in der der Gast schreibt (gewählte Sprache der Seite, sonst die des Gasts). Übersetzt wird von Hand.
      'Sprache': a.sprache === 'en' || a.sprache === 'de' ? a.sprache : sprache_(ctx.gast)
    });
    try { mailMeldungLos_(ctx.gast, l, 'Neues Los'); } catch (x) { console.error(x); }
    return { los: losAlsObjekt_(l, angaben_(), ctx.code) };
  });
}

function eigenesLos_(ctx, nr) {
  var l = losFinden_(nr);
  if (l['Code'] !== ctx.code) throw fehler_('fremd', 'Dieses Los hat jemand anderes eingeliefert.');
  return l;
}

/** a.bild: neue Data-URL, a.bildEntfernen: true, sonst bleibt das Bild. */
function aktionBearbeiten_(ctx, a) {
  einlieferungOffen_();
  var f = felder_(a);
  return gesperrt_(function () {
    var l = eigenesLos_(ctx, a.nr);
    if (a.bild || a.bildEntfernen) { bildLoeschen_(l['Bild']); bildLoeschen_(l['Vorschau']); l['Bild'] = ''; l['Vorschau'] = ''; }
    if (a.bild) l['Bild'] = bildSpeichern_(a.bild, 'Los ' + l['Nr'] + '.jpg');
    if (a.bild && a.vorschau) l['Vorschau'] = bildSpeichern_(a.vorschau, 'Los ' + l['Nr'] + ' klein.jpg');
    // Geänderter Text: Übersetzung dieses Felds verwerfen (sie passt nicht mehr) und melden
    var neu = { Titel: f.titel, Material: f.material, Beschreibung: f.beschreibung }, geaendert = [];
    UE_FELDER.forEach(function (k) { if ((l[k] || '') !== neu[k]) { geaendert.push(k); l[k + ' übersetzt'] = ''; } });
    l['Art'] = f.art; l['Titel'] = f.titel; l['Material'] = f.material; l['Beschreibung'] = f.beschreibung;
    l['Geändert'] = zeitstempel_();
    aktualisieren_('Lose', l);
    if (geaendert.length) { try { mailMeldungLos_(ctx.gast, l, 'Los geändert', geaendert); } catch (x) { console.error(x); } }
    return { los: losAlsObjekt_(l, angaben_(), ctx.code) };
  });
}

function aktionZurueckziehen_(ctx, a) {
  einlieferungOffen_();
  return gesperrt_(function () {
    var l = eigenesLos_(ctx, a.nr);
    l['Status'] = 'zurückgezogen';
    l['Geändert'] = zeitstempel_();
    aktualisieren_('Lose', l);
    try { mailMeldungLos_(ctx.gast, l, 'Los zurückgezogen'); } catch (x) { console.error(x); }
    return { nr: zahl_(l['Nr']) };
  });
}

/** a.betrag leer oder 0: Angabe löschen. */
function katalogSichtbar_() { return jaNein_(einstellung_('Katalog sichtbar')); }
function katalogPruefen_() {
  if (!katalogSichtbar_()) throw fehler_('katalog', 'Der Katalog ist noch nicht offen.');
}

/** Save the date: Antwort (komme, online, nicht), Name und Adresse für die Einladung per Post. */
var ANTWORTEN = ['komme', 'online', 'nicht'];
function aktionAntworten_(ctx, a) {
  var antwort = ANTWORTEN.indexOf(a.antwort) >= 0 ? a.antwort : '';
  if (!antwort) throw fehler_('antwort', 'Bitte eine Antwort ankreuzen.');
  var t = function (x, n) { return String(x || '').replace(/\s+/g, ' ').trim().slice(0, n); };
  var vorname = t(a.vorname, 60), name = t(a.name, 60), strasse = t(a.strasse, 100), ort = t(a.ort, 100);
  var email = t(a.email, 120).replace(/\s/g, '');
  if (!vorname || !name) throw fehler_('name', 'Bitte Vorname und Name angeben.');
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) throw fehler_('email', 'Bitte eine gültige E-Mail-Adresse angeben.');
  var g = ctx.gast;
  if ((!strasse || !ort) && !g['Adresse']) throw fehler_('adresse', 'Bitte die Adresse für die Einladung angeben.');
  return gesperrt_(function () {
    var vorher = { antwort: g['Antwort'] || '', geantwortet: !!g['Geantwortet'] };
    g['Vorname'] = vorname; g['Name'] = name; g['E-Mail'] = email;
    if (strasse && ort) g['Adresse'] = strasse + ', ' + ort;
    g['Antwort'] = antwort; g['Geantwortet'] = zeitstempel_();
    aktualisieren_('Gaeste', g);
    try { mailBestaetigung_(g); } catch (x) { console.error(x); }
    try { mailMeldung_(g, vorher); } catch (x) { console.error(x); }
    return { gast: { name: anzeigename_(g), vorname: vorname, nachname: name, email: email, antwort: antwort, adresse: true } };
  });
}

function aktionSchaetzen_(ctx, a) {
  if (!jaNein_(einstellung_('Schätzung offen'))) throw fehler_('geschlossen', 'Die Schätzung ist abgeschlossen.');
  var betrag = Math.round(zahl_(a.betrag));
  var max = zahl_(einstellung_('Höchstbetrag')) || 10000;
  if (betrag < 0 || betrag > max) throw fehler_('betrag', 'Bitte einen Betrag bis CHF ' + String(max).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2019') + ' angeben.');
  return gesperrt_(function () {
    var l = losFinden_(a.nr);
    if (l['Code'] === ctx.code) throw fehler_('eigen', 'Das eigene Los schätzen die anderen.');
    katalogPruefen_();
    var nr = l['Nr'];
    var alt = lesen_('Schaetzungen').filter(function (s) { return s['Code'] === ctx.code && s['Nr'] === nr; })[0];
    if (betrag > 0 && alt) { alt['Betrag'] = betrag; alt['Zeit'] = zeitstempel_(); aktualisieren_('Schaetzungen', alt); }
    else if (betrag > 0) anhaengen_('Schaetzungen', { 'Code': ctx.code, 'Nr': nr, 'Betrag': betrag, 'Zeit': zeitstempel_() });
    else if (alt) loeschenWo_('Schaetzungen', function (s) { return s['Code'] === ctx.code && s['Nr'] === nr; });
    return { los: losAlsObjekt_(l, angaben_(), ctx.code) };
  });
}

/** a.gross: grosse Fassung, sonst die Vorschau (falls vorhanden). */
function aktionBild_(ctx, a) {
  var l = losFinden_(a.nr);
  if (!ctx.admin && l['Code'] !== ctx.code && !katalogSichtbar_() && !losLaeuft_(l['Nr'])) throw fehler_('katalog', 'Der Katalog ist noch nicht offen.');
  var id = a.gross ? l['Bild'] : (l['Vorschau'] || l['Bild']);
  if (!id) return { bild: '' };
  return { bild: dateiAlsDataUrl_(id) };
}
