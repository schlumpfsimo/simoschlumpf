/**
 * Lose.gs – Aktionen der Gäste: Katalog, Einliefern, Bearbeiten, Zurückziehen, Schätzen, Bild.
 */

var ARTEN = ['Objekt', 'Dienstleistung', 'Performance'];

function aktiveLose_() {
  return lesen_('Lose')
    .filter(function (l) { return l['Status'] !== 'zurückgezogen' && l['Nr']; })
    .sort(function (a, b) { return zahl_(a['Nr']) - zahl_(b['Nr']); });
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

function losAlsObjekt_(l, angaben, code) {
  var liste = angaben[l['Nr']] || [];
  var meine = liste.filter(function (a) { return a.code === code; })[0];
  return {
    nr: zahl_(l['Nr']),
    art: l['Art'],
    titel: l['Titel'],
    beschreibung: l['Beschreibung'],
    bild: !!l['Bild'],
    eigen: !!code && l['Code'] === code,
    schaetzung: schaetzung_(liste.map(function (a) { return a.betrag; }), zahl_(einstellung_('Schätzung ab'))),
    meine: meine ? meine.betrag : null
  };
}

function aktionStart_(ctx) {
  var g = ctx.gast, jetzt = zeitstempel_();
  if (!g['Erster Besuch']) g['Erster Besuch'] = jetzt;
  g['Letzter Besuch'] = jetzt;
  try { aktualisieren_('Gaeste', g); } catch (x) { /* Besuch ist nicht wichtig */ }
  var angaben = angaben_();
  return {
    gast: { name: g['Name'], bieternummer: g['Bieternummer'] },
    offen: { einlieferung: jaNein_(einstellung_('Einlieferung offen')), schaetzung: jaNein_(einstellung_('Schätzung offen')) },
    arten: ARTEN,
    lose: aktiveLose_().map(function (l) { return losAlsObjekt_(l, angaben, ctx.code); })
  };
}

/** Prüft und säubert die Felder eines Loses. */
function felder_(a) {
  var art = ARTEN.indexOf(a.art) >= 0 ? a.art : '';
  var titel = String(a.titel || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  var beschreibung = String(a.beschreibung || '').trim().slice(0, 1500);
  if (!art) throw fehler_('art', 'Bitte Objekt, Dienstleistung oder Performance wählen.');
  if (!titel) throw fehler_('titel', 'Bitte einen Titel angeben.');
  return { art: art, titel: titel, beschreibung: beschreibung };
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
    var jetzt = zeitstempel_();
    var l = anhaengen_('Lose', {
      'Nr': nr, 'Code': ctx.code, 'Art': f.art, 'Titel': f.titel, 'Beschreibung': f.beschreibung,
      'Bild': bild, 'Eingeliefert': jetzt, 'Geändert': jetzt, 'Status': 'eingeliefert', 'Reihenfolge': ''
    });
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
    if (a.bild || a.bildEntfernen) { bildLoeschen_(l['Bild']); l['Bild'] = ''; }
    if (a.bild) l['Bild'] = bildSpeichern_(a.bild, 'Los ' + l['Nr'] + '.jpg');
    l['Art'] = f.art; l['Titel'] = f.titel; l['Beschreibung'] = f.beschreibung;
    l['Geändert'] = zeitstempel_();
    aktualisieren_('Lose', l);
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
    return { nr: zahl_(l['Nr']) };
  });
}

/** a.betrag leer oder 0: Angabe löschen. */
function aktionSchaetzen_(ctx, a) {
  if (!jaNein_(einstellung_('Schätzung offen'))) throw fehler_('geschlossen', 'Die Schätzung ist abgeschlossen.');
  var betrag = Math.round(zahl_(a.betrag));
  var max = zahl_(einstellung_('Höchstbetrag')) || 10000;
  if (betrag < 0 || betrag > max) throw fehler_('betrag', 'Bitte einen Betrag zwischen 1 und ' + max + ' angeben.');
  return gesperrt_(function () {
    var l = losFinden_(a.nr);
    if (l['Code'] === ctx.code) throw fehler_('eigen', 'Das eigene Los schätzen die anderen.');
    var nr = l['Nr'];
    var alt = lesen_('Schaetzungen').filter(function (s) { return s['Code'] === ctx.code && s['Nr'] === nr; })[0];
    if (betrag > 0 && alt) { alt['Betrag'] = betrag; alt['Zeit'] = zeitstempel_(); aktualisieren_('Schaetzungen', alt); }
    else if (betrag > 0) anhaengen_('Schaetzungen', { 'Code': ctx.code, 'Nr': nr, 'Betrag': betrag, 'Zeit': zeitstempel_() });
    else if (alt) loeschenWo_('Schaetzungen', function (s) { return s['Code'] === ctx.code && s['Nr'] === nr; });
    return { los: losAlsObjekt_(l, angaben_(), ctx.code) };
  });
}

function aktionBild_(ctx, a) {
  var l = losFinden_(a.nr);
  if (!l['Bild']) return { bild: '' };
  return { bild: dateiAlsDataUrl_(l['Bild']) };
}
