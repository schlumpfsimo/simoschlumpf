/**
 * Abend.gs – Aktionen der Abendseite (Admin-Code).
 *
 * Der Stand (Los, Gebote, «zum Ersten/Zweiten») liegt in den Skripteigenschaften,
 * damit ein Neuladen der Seite nichts verliert. Zuschläge stehen im Blatt «Zuschlaege».
 */

function adminAbend_(ctx, a) {
  var angaben = angaben_(), ab = zahl_(einstellung_('Schätzung ab'));
  var zs = zuschlaege_();
  var gaeste = lesen_('Gaeste');
  var namen = {};
  gaeste.forEach(function (g) { namen[g['Code']] = anzeigename_(g); });
  var alleLose = aktiveLose_();
  var schriftlich = schriftlicheGebote_(gaeste);

  var lose = alleLose.map(function (l) {
    var o = losAlsObjekt_(l, angaben, '', null);
    o.ausruf = ausruf_(o.schaetzung);
    o.einlieferer = namen[l['Code']] || '';
    o.reihenfolge = l['Reihenfolge'] ? zahl_(l['Reihenfolge']) : null;
    o.schriftlich = schriftlich[String(o.nr)] || [];
    var z = zs[l['Nr']];
    o.ergebnis = z ? { status: z['Status'], preis: zahl_(z['Preis']), bieternummer: z['Bietnummer'], bezahlt: jaNein_(z['Bezahlt']) } : null;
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

  var bieter = gaeste.filter(function (g) { return g['Bietnummer']; }).map(function (g) {
    return {
      nr: g['Bietnummer'], name: anzeigename_(g), sprache: /^en/i.test(g['Sprache'] || '') ? 'en' : 'de', antwort: g['Antwort'] || '', adresse: !!g['Adresse'], benannt: !!(g['Name'] || g['Vorname']), code: g['Code'], link: g['Link'],
      lose: loseProGast[g['Code']] || 0, angaben: angabenProGast[g['Code']] || 0,
      besuch: g['Letzter Besuch'] || ''
    };
  });
  var p = PropertiesService.getScriptProperties();
  var st = p.getProperty('ABEND_STAND');
  var twint = null;
  if (p.getProperty('TWINT_TEXT')) twint = { text: p.getProperty('TWINT_TEXT') };
  else if (p.getProperty('TWINT_BILD')) { try { twint = { bild: dateiAlsDataUrl_(p.getProperty('TWINT_BILD')) }; } catch (x) { twint = null; } }
  return {
    // Meldet sich die Bondrucker-Seite, bekommt sie einen wartenden Probebeleg des Techniktests mit
    drucktest: a && a.bon ? bonMelden_(a.bon) : undefined,
    lose: lose, bieter: bieter, stand: st ? JSON.parse(st) : null, twint: twint,
    hinweise: {
      abholung: text_('Abholhinweis', 'de'), zahlung: text_('Zahlungshinweis', 'de'),
      abholung_en: text_('Abholhinweis', 'en'), zahlung_en: text_('Zahlungshinweis', 'en')
    },
    texte: texte_(),
    einstellungen: {
      einlieferung: jaNein_(einstellung_('Einlieferung offen')),
      schaetzung: jaNein_(einstellung_('Schätzung offen')),
      ergebnisse: jaNein_(einstellung_('Ergebnisse zeigen')),
      online: jaNein_(einstellung_('Online bieten')),
      katalog: jaNein_(einstellung_('Katalog sichtbar')),
      mailzuschlag: jaNein_(einstellung_('Mail beim Zuschlag')),
      nummern: jaNein_(einstellung_('Losnummern zeigen')),
      live: jaNein_(einstellung_('Auktion läuft'))
    }
  };
}

// ------------------------------------------------------------------ Techniktest der Regie
// Die Bondrucker-Seite (bon.html) meldet bei jeder Abfrage ihren Zustand. Die Regie liest ihn und kann
// einen Probebeleg bestellen; die Bondrucker-Seite druckt ihn und meldet das Ergebnis zurück.

function drucktestLesen_() {
  var s = PropertiesService.getScriptProperties().getProperty('DRUCKTEST');
  return s ? JSON.parse(s) : null;
}

/** Zustand der Bondrucker-Seite merken. Gibt einen wartenden Probebeleg zurück (höchstens zwei Minuten alt). */
function bonMelden_(b) {
  var jetzt = Date.now();
  try {
    CacheService.getScriptCache().put('bon_status', JSON.stringify({
      zeit: jetzt, drucker: !!b.drucker, name: String(b.name || '').slice(0, 60), auto: !!b.auto, angehalten: !!b.angehalten
    }), 600);
  } catch (x) { /* ohne Cache */ }
  var t = drucktestLesen_();
  return t && t.stand === 'wartet' && jetzt - t.zeit < 120000 ? { id: t.id } : null;
}

/** Regie: Zustand der Technik lesen. Mit a.drucktest einen Probebeleg bestellen. */
function adminTechnik_(ctx, a) {
  var jetzt = Date.now();
  if (a.drucktest) {
    PropertiesService.getScriptProperties().setProperty('DRUCKTEST', JSON.stringify({ id: String(jetzt), zeit: jetzt, stand: 'wartet', text: '' }));
  }
  var s = null;
  try { s = CacheService.getScriptCache().get('bon_status'); } catch (x) { s = null; }
  var bon = s ? JSON.parse(s) : null;
  if (bon) bon.alter = Math.round((jetzt - bon.zeit) / 1000);
  return {
    bon: bon, drucktest: drucktestLesen_(),
    einstellungen: {
      live: jaNein_(einstellung_('Auktion läuft')), online: jaNein_(einstellung_('Online bieten')),
      mailzuschlag: jaNein_(einstellung_('Mail beim Zuschlag'))
    }
  };
}

/** Bondrucker-Seite: Ergebnis des Probebelegs. */
function adminBonTest_(ctx, a) {
  var t = drucktestLesen_();
  if (!t || t.id !== String(a.id)) return {};
  t.stand = a.ok ? 'gedruckt' : 'fehler';
  t.text = String(a.text || '').slice(0, 200);
  PropertiesService.getScriptProperties().setProperty('DRUCKTEST', JSON.stringify(t));
  return {};
}

/** Merkt sich den Stand: { nr, gebote: [{bieter, preis}], hammer, schritt, start }. */
function adminStand_(ctx, a) {
  var s = a.stand || {};
  var st = {
    nr: zahl_(s.nr),
    gebote: (s.gebote || []).slice(-200).map(function (g) {
      var o = { bieter: String(g.bieter || '').slice(0, 10), preis: Math.round(zahl_(g.preis)) };
      if (g.s) o.s = 1;
      if (g.auto) o.auto = 1;
      if (g.o) o.o = 1;
      return o;
    }),
    hammer: Math.max(0, Math.min(3, Math.round(zahl_(s.hammer)))),
    schritt: String(s.schritt || '5').slice(0, 10),
    start: s.start == null || s.start === '' ? null : Math.round(zahl_(s.start)),
    preis: Math.round(zahl_(s.preis)), naechster: Math.round(zahl_(s.naechster)), status: String(s.status || '').slice(0, 20),
    zeit: zeitstempel_()
  };
  PropertiesService.getScriptProperties().setProperty('ABEND_STAND', JSON.stringify(st));
  liveSpeichern_(st);
  return { stand: st };
}

/** a.status: zugeschlagen (mit preis und bieternummer) oder unverkauft. */
function adminZuschlag_(ctx, a) {
  var status = a.status === 'unverkauft' ? 'unverkauft' : 'zugeschlagen';
  var preis = Math.round(zahl_(a.preis));
  var bieter = String(a.bieternummer || '').trim();
  if (status === 'zugeschlagen' && (!preis || !bieter)) throw fehler_('zuschlag', 'Für den Zuschlag braucht es Preis und Bietnummer.');
  return gesperrt_(function () {
    var los = losFinden_(a.nr), nr = String(los['Nr']);
    loeschenWo_('Zuschlaege', function (z) { return z['Nr'] === nr; });
    anhaengen_('Zuschlaege', {
      'Nr': nr, 'Status': status, 'Preis': status === 'zugeschlagen' ? preis : '',
      'Bietnummer': status === 'zugeschlagen' ? bieter : '', 'Zeit': zeitstempel_(), 'Bezahlt': '',
      'Verlauf': verlauf_(a.gebote)
    });
    if (status === 'zugeschlagen') { try { mailZuschlag_(los, preis, bieter); } catch (x) { console.error(x); } }
    return {};
  });
}

/** «20 Nr. 3; 25 Nr. 7 s; 30 Nr. 3» für die Spalte Verlauf. */
function verlauf_(gebote) {
  return (gebote || []).slice(0, 200).map(function (g) {
    return Math.round(zahl_(g.preis)) + ' Nr. ' + String(g.bieter || '').slice(0, 10) + (g.s ? ' s' : '') + (g.o ? ' online' : '');
  }).join('; ');
}

/** Schriftliche Höchstgebote pro Los: { '12': [{ bieter, max, reihe }] }, stärkstes zuerst. */
function schriftlicheGebote_(gaeste) {
  var nummern = {};
  gaeste.forEach(function (g) { if (g['Bietnummer']) nummern[g['Bietnummer']] = true; });
  var pro = {};
  lesen_('Gebote').forEach(function (z, i) {
    var nr = String(zahl_(z['Los'])), bieter = String(zahl_(z['Bietnummer'])), max = Math.round(zahl_(z['Höchstgebot']));
    if (!zahl_(nr) || !nummern[bieter] || !(max > 0)) return;
    (pro[nr] = pro[nr] || []).push({ bieter: bieter, max: max, reihe: i });
  });
  Object.keys(pro).forEach(function (nr) {
    // pro Bietnummer nur das höchste
    var beste = {};
    pro[nr].forEach(function (g) { if (!beste[g.bieter] || g.max > beste[g.bieter].max) beste[g.bieter] = g; });
    pro[nr] = Object.keys(beste).map(function (b) { return beste[b]; })
      .sort(function (a, b) { return b.max - a.max || a.reihe - b.reihe; });
  });
  return pro;
}

/** Speichert den TWINT-QR: als Text (aus dem Bild gelesen) oder als Bild. */
function adminTwint_(ctx, a) {
  var p = PropertiesService.getScriptProperties();
  return gesperrt_(function () {
    var alt = p.getProperty('TWINT_BILD');
    if (a.text) {
      var t = String(a.text).slice(0, 2000);
      p.setProperty('TWINT_TEXT', t);
      if (alt) { bildLoeschen_(alt); p.deleteProperty('TWINT_BILD'); }
      return { twint: { text: t } };
    }
    if (a.bild) {
      var id = bildSpeichern_(a.bild, 'TWINT.png');
      p.setProperty('TWINT_BILD', id); p.deleteProperty('TWINT_TEXT');
      if (alt) bildLoeschen_(alt);
      return { twint: { bild: a.bild } };
    }
    p.deleteProperty('TWINT_TEXT'); p.deleteProperty('TWINT_BILD');
    if (alt) bildLoeschen_(alt);
    return { twint: null };
  });
}

function adminZuschlagLoeschen_(ctx, a) {
  return gesperrt_(function () {
    var nr = String(a.nr);
    loeschenWo_('Zuschlaege', function (z) { return z['Nr'] === nr; });
    return {};
  });
}

/** Markiert alle Zuschläge einer Bietnummer als bezahlt (oder wieder offen). */
function adminBezahlt_(ctx, a) {
  var bieter = String(a.bieternummer || '');
  return gesperrt_(function () {
    lesen_('Zuschlaege').forEach(function (z) {
      if (z['Bietnummer'] !== bieter || z['Status'] !== 'zugeschlagen') return;
      z['Bezahlt'] = a.bezahlt ? 'ja' : '';
      aktualisieren_('Zuschlaege', z);
    });
    return {};
  });
}

/** Schaltet Einlieferung, Schätzung und Ergebnisse von der Abendseite aus um. */
var UMSCHALTBAR = { einlieferung: 'Einlieferung offen', schaetzung: 'Schätzung offen', ergebnisse: 'Ergebnisse zeigen', online: 'Online bieten', katalog: 'Katalog sichtbar', mailzuschlag: 'Mail beim Zuschlag', nummern: 'Losnummern zeigen', live: 'Auktion läuft' };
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
    tabelleLeeren_();
    if (a.was === 'online') liveSpeichern_(standLesen_());
    if (a.was === 'live' || a.was === 'online') { try { CacheService.getScriptCache().remove('live_einst'); } catch (x) {} }
    return {};
  });
}

/**
 * Katalog nummerieren: Losnummern 1, 2, 3 … in der Folge der Spalte «Reihenfolge» (sonst bisherige Nummer).
 * Schätzungen, schriftliche Gebote und Zuschläge ziehen mit. Zurückgezogene Lose bekommen Nummern ab 1001.
 * Danach sind die Losnummern für die Gäste sichtbar.
 */
function adminNummerieren_(ctx, a) {
  return gesperrt_(function () {
    var st = standLesen_();
    if (st && st.nr) throw fehler_('nummerieren', 'Während der Auktion lässt sich nicht neu nummerieren.');
    var alle = lesen_('Lose').filter(function (l) { return l['Nr']; });
    var aktiv = katalogFolge_(alle.filter(function (l) { return l['Status'] !== 'zurückgezogen'; }));
    var neu = {}, n = 0, z = 1000;
    aktiv.forEach(function (l) { neu[l['Nr']] = String(++n); });
    alle.forEach(function (l) { if (!(l['Nr'] in neu)) neu[l['Nr']] = String(++z); });
    var spalten = { Lose: 'Nr', Schaetzungen: 'Nr', Gebote: 'Los', Zuschlaege: 'Nr' };
    Object.keys(spalten).forEach(function (blatt) {
      var k = spalten[blatt];
      lesen_(blatt).forEach(function (o) {
        var alt = String(zahl_(o[k]) || o[k]);
        if (neu[alt] && neu[alt] !== o[k]) { o[k] = neu[alt]; aktualisieren_(blatt, o); }
      });
    });
    var e = lesen_('Einstellungen').filter(function (o) { return o['Schlüssel'] === 'Losnummern zeigen'; })[0];
    if (e) { e['Wert'] = 'ja'; aktualisieren_('Einstellungen', e); }
    else anhaengen_('Einstellungen', { 'Schlüssel': 'Losnummern zeigen', 'Wert': 'ja', 'Erklärung': '' });
    tabelleLeeren_();
    return { anzahl: aktiv.length };
  });
}

/** Löscht den gespeicherten Stand des Abends (laufendes Los, Gebote, Hammer). Zuschläge und schriftliche Gebote bleiben. */
function adminStandLoeschen_(ctx, a) {
  return gesperrt_(function () {
    PropertiesService.getScriptProperties().deleteProperty('ABEND_STAND');
    liveSpeichern_(null);
    return {};
  });
}
