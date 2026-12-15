/**
 * Abend.gs – Aktionen der Abendseite (Admin-Code).
 *
 * Der Stand (welches Los, welcher Preis) liegt in den Skripteigenschaften, damit ein
 * Neuladen der Seite nichts verliert. Zuschläge stehen im Blatt «Zuschlaege».
 */

function adminAbend_() {
  var angaben = angaben_(), ab = zahl_(einstellung_('Schätzung ab'));
  var zuschlaege = {};
  lesen_('Zuschlaege').forEach(function (z) { zuschlaege[z['Nr']] = z; });
  var namen = {};
  lesen_('Gaeste').forEach(function (g) { namen[g['Code']] = g['Name']; });

  var lose = aktiveLose_().map(function (l) {
    var o = losAlsObjekt_(l, angaben, '');
    o.schaetzung = schaetzung_((angaben[l['Nr']] || []).map(function (a) { return a.betrag; }), ab);
    o.ausruf = ausruf_(o.schaetzung);
    o.einlieferer = namen[l['Code']] || '';
    o.reihenfolge = l['Reihenfolge'] ? zahl_(l['Reihenfolge']) : null;
    var z = zuschlaege[l['Nr']];
    o.ergebnis = z ? { status: z['Status'], preis: zahl_(z['Preis']), bieternummer: z['Bieternummer'] } : null;
    return o;
  });
  // Reihenfolge am Abend: Spalte «Reihenfolge», sonst Losnummer
  lose.sort(function (a, b) {
    var ra = a.reihenfolge == null ? 1e6 + a.nr : a.reihenfolge;
    var rb = b.reihenfolge == null ? 1e6 + b.nr : b.reihenfolge;
    return ra - rb;
  });
  var bieter = lesen_('Gaeste').filter(function (g) { return g['Bieternummer']; })
    .map(function (g) { return { nr: g['Bieternummer'], name: g['Name'] }; });
  var st = PropertiesService.getScriptProperties().getProperty('ABEND_STAND');
  return { lose: lose, bieter: bieter, stand: st ? JSON.parse(st) : null };
}

/** Merkt sich das aktuelle Los und den Preis. */
function adminStand_(ctx, a) {
  var st = { nr: zahl_(a.nr), preis: Math.round(zahl_(a.preis)), zeit: zeitstempel_() };
  PropertiesService.getScriptProperties().setProperty('ABEND_STAND', JSON.stringify(st));
  return { stand: st };
}

/** a.status: zugeschlagen (mit preis und bieternummer) oder unverkauft. */
function adminZuschlag_(ctx, a) {
  var status = a.status === 'unverkauft' ? 'unverkauft' : 'zugeschlagen';
  var preis = Math.round(zahl_(a.preis));
  var bieter = String(a.bieternummer || '').trim();
  if (status === 'zugeschlagen' && (!preis || !bieter)) throw fehler_('zuschlag', 'Für den Zuschlag braucht es Preis und Bieternummer.');
  return gesperrt_(function () {
    var nr = String(losFinden_(a.nr)['Nr']);
    loeschenWo_('Zuschlaege', function (z) { return z['Nr'] === nr; });
    anhaengen_('Zuschlaege', {
      'Nr': nr, 'Status': status, 'Preis': status === 'zugeschlagen' ? preis : '',
      'Bieternummer': status === 'zugeschlagen' ? bieter : '', 'Zeit': zeitstempel_()
    });
    return {};
  });
}

function adminZuschlagLoeschen_(ctx, a) {
  return gesperrt_(function () {
    var nr = String(a.nr);
    loeschenWo_('Zuschlaege', function (z) { return z['Nr'] === nr; });
    return {};
  });
}
