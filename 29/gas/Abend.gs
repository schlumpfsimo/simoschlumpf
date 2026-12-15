/**
 * Abend.gs – Aktionen der Abendseite (Admin-Code).
 *
 * Der Stand (Los, Gebote, «zum Ersten/Zweiten») liegt in den Skripteigenschaften,
 * damit ein Neuladen der Seite nichts verliert. Zuschläge stehen im Blatt «Zuschlaege».
 */

function adminAbend_() {
  var angaben = angaben_(), ab = zahl_(einstellung_('Schätzung ab'));
  var zs = zuschlaege_();
  var gaeste = lesen_('Gaeste');
  var namen = {};
  gaeste.forEach(function (g) { namen[g['Code']] = g['Name']; });
  var alleLose = aktiveLose_();

  var lose = alleLose.map(function (l) {
    var o = losAlsObjekt_(l, angaben, '', null);
    o.ausruf = ausruf_(o.schaetzung);
    o.einlieferer = namen[l['Code']] || '';
    o.reihenfolge = l['Reihenfolge'] ? zahl_(l['Reihenfolge']) : null;
    var z = zs[l['Nr']];
    o.ergebnis = z ? { status: z['Status'], preis: zahl_(z['Preis']), bieternummer: z['Bieternummer'], bezahlt: jaNein_(z['Bezahlt']) } : null;
    return o;
  });
  // Reihenfolge am Abend: Spalte «Reihenfolge», sonst Losnummer
  lose.sort(function (a, b) {
    var ra = a.reihenfolge == null ? 1e6 + a.nr : a.reihenfolge;
    var rb = b.reihenfolge == null ? 1e6 + b.nr : b.reihenfolge;
    return ra - rb;
  });

  var angabenProGast = {};
  lesen_('Schaetzungen').forEach(function (s) { angabenProGast[s['Code']] = (angabenProGast[s['Code']] || 0) + 1; });
  var loseProGast = {};
  alleLose.forEach(function (l) { loseProGast[l['Code']] = (loseProGast[l['Code']] || 0) + 1; });

  var bieter = gaeste.filter(function (g) { return g['Bieternummer']; }).map(function (g) {
    return {
      nr: g['Bieternummer'], name: g['Name'], code: g['Code'], link: g['Link'],
      lose: loseProGast[g['Code']] || 0, angaben: angabenProGast[g['Code']] || 0,
      besuch: g['Letzter Besuch'] || ''
    };
  });
  var st = PropertiesService.getScriptProperties().getProperty('ABEND_STAND');
  return {
    lose: lose, bieter: bieter, stand: st ? JSON.parse(st) : null,
    einstellungen: {
      einlieferung: jaNein_(einstellung_('Einlieferung offen')),
      schaetzung: jaNein_(einstellung_('Schätzung offen')),
      ergebnisse: jaNein_(einstellung_('Ergebnisse zeigen'))
    }
  };
}

/** Merkt sich den Stand: { nr, gebote: [{bieter, preis}], hammer, schritt, start }. */
function adminStand_(ctx, a) {
  var s = a.stand || {};
  var st = {
    nr: zahl_(s.nr),
    gebote: (s.gebote || []).slice(-200).map(function (g) { return { bieter: String(g.bieter || '').slice(0, 10), preis: Math.round(zahl_(g.preis)) }; }),
    hammer: Math.max(0, Math.min(3, Math.round(zahl_(s.hammer)))),
    schritt: String(s.schritt || '5').slice(0, 10),
    start: s.start == null || s.start === '' ? null : Math.round(zahl_(s.start)),
    zeit: zeitstempel_()
  };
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
      'Bieternummer': status === 'zugeschlagen' ? bieter : '', 'Zeit': zeitstempel_(), 'Bezahlt': ''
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

/** Markiert alle Zuschläge einer Bieternummer als bezahlt (oder wieder offen). */
function adminBezahlt_(ctx, a) {
  var bieter = String(a.bieternummer || '');
  return gesperrt_(function () {
    lesen_('Zuschlaege').forEach(function (z) {
      if (z['Bieternummer'] !== bieter || z['Status'] !== 'zugeschlagen') return;
      z['Bezahlt'] = a.bezahlt ? 'ja' : '';
      aktualisieren_('Zuschlaege', z);
    });
    return {};
  });
}

/** Schaltet Einlieferung, Schätzung und Ergebnisse von der Abendseite aus um. */
var UMSCHALTBAR = { einlieferung: 'Einlieferung offen', schaetzung: 'Schätzung offen', ergebnisse: 'Ergebnisse zeigen' };
function adminEinstellung_(ctx, a) {
  var schluessel = UMSCHALTBAR[a.was];
  if (!schluessel) throw fehler_('einstellung', 'Diese Einstellung gibt es nicht.');
  return gesperrt_(function () {
    var wert = a.an ? 'ja' : 'nein';
    var z = lesen_('Einstellungen').filter(function (o) { return o['Schlüssel'] === schluessel; })[0];
    if (z) { z['Wert'] = wert; aktualisieren_('Einstellungen', z); }
    else {
      var std = EINSTELLUNGEN_STANDARD.filter(function (e) { return e[0] === schluessel; })[0];
      anhaengen_('Einstellungen', { 'Schlüssel': schluessel, 'Wert': wert, 'Erklärung': std ? std[2] : '' });
    }
    return {};
  });
}
