/**
 * Mails.gs – Mails an die Gäste, verschickt über das Google-Konto, unter dem das Skript läuft.
 *
 * Automatisch: Bestätigung nach dem Save the date, Zuschlag (je mit Schalter im Blatt «Einstellungen»).
 * Per Knopf auf der Abendseite (Übersicht): Katalog ist offen, Erinnerung ohne Antwort, Abrechnung.
 * Die Texte stehen im Blatt «Texte» (IDs, die mit «Mail» beginnen), Deutsch und Englisch.
 * Platzhalter in geschweiften Klammern, z. B. {Vorname}, {Link}, {Code}, {Nr}.
 * Jede Mail steht im Blatt «Mails». Eine Sammelmail geht pro Gast nur einmal raus.
 * Gestaltet wie die Seite (htmlMail_), mit reinem Text als Ersatz für Mailprogramme ohne Gestaltung.
 * Unterschrift aus dem Text «Mail: Signatur». Beim Zuschlag und in der Abrechnung ein Beleg.
 */

var MAIL_ABSENDER = "Simotheby's";

function sprache_(g) { return /^en/i.test(g['Sprache'] || '') ? 'en' : 'de'; }

function chf_(n) { return 'CHF ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’') + '.–'; }

/** Ersetzt {Platzhalter} im Text. Unbekannte bleiben leer. */
function fuellen_(text, werte) {
  return String(text || '').replace(/\{([^}]+)\}/g, function (x, k) { return werte[k] == null ? '' : String(werte[k]); })
    .replace(/\n{3,}/g, '\n\n').trim();
}

function grundwerte_(g, sp) {
  return {
    Vorname: g['Vorname'] || g['Name'] || '', Name: g['Name'] || '', Nr: g['Bietnummer'], Code: g['Code'], Link: g['Link'],
    KatalogAb: einstellung_('Katalog ab'), Thema: text_('Thema', sp),
    Zahlungshinweis: text_('Zahlungshinweis', sp), Abholhinweis: text_('Abholhinweis', sp)
  };
}

/** Schickt eine Mail mit den Texten «Mail <art>: Betreff» und «Mail <art>: Text».
 *  bloecke: { Beleg: {text, html}, Ersteigert: {...}, Eingeliefert: {...} } für Platzhalter, die im HTML gestaltet erscheinen. */
function mailAn_(g, art, werte, bloecke) {
  var an = String(g['E-Mail'] || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(an)) return false;
  var sp = sprache_(g);
  bloecke = bloecke || {};
  var w = Object.assign(grundwerte_(g, sp), werte || {});
  var wText = Object.assign({}, w), wHtml = Object.assign({}, w);
  Object.keys(bloecke).forEach(function (k) { wText[k] = bloecke[k].text || ''; wHtml[k] = bloecke[k].html ? '[[' + k + ']]' : ''; });
  var vorlage = text_('Mail ' + art + ': Text', sp);
  var signatur = text_('Mail: Signatur', sp);
  var betreff = fuellen_(text_('Mail ' + art + ': Betreff', sp), w);
  var text = fuellen_(vorlage, wText) + (signatur ? '\n\n' + signatur : '');
  var html = htmlMail_(fuellen_(vorlage, wHtml), sp, { betreff: betreff, signatur: signatur, bloecke: bloecke });
  var post = { to: an, subject: betreff, body: text, htmlBody: html.html, name: MAIL_ABSENDER };
  if (html.bilder) post.inlineImages = html.bilder;
  var status = 'gesendet';
  try { MailApp.sendEmail(post); } catch (x) { status = 'Fehler: ' + (x && x.message ? x.message : x); }
  try {
    anhaengen_('Mails', { 'Zeit': zeitstempel_(), 'Art': art, 'Bietnummer': g['Bietnummer'], 'An': an, 'Betreff': betreff, 'Status': status });
  } catch (x) { /* Protokoll ist nicht wichtig */ }
  return status === 'gesendet';
}

// ------------------------------------------------------------------ automatisch

/** Nach dem Save the date. */
function mailBestaetigung_(g) {
  if (!jaNein_(einstellung_('Mail nach Antwort'))) return;
  var sp = sprache_(g);
  var antworten = { komme: 'Ich bin im Saal', online: 'Ich biete online mit', nicht: 'Ich bin verhindert' };
  // Kalender: Auktion nur für alle, die kommen oder online bieten; Erinnerung ans Einliefern für alle.
  var basis = SEITE.replace(/\/?$/, '/') + 'kalender/';
  var kal = [];
  if (g['Antwort'] !== 'nicht') kal.push((text_('Kalender: Auktion', sp) || 'Auktion im Kalender') + ':\n' + basis + 'auktion-29.ics');
  kal.push((text_('Kalender: Einliefern', sp) || 'Erinnerung am 8. Januar') + ':\n' + basis + 'einliefern.ics');
  // Die Antwort als ganzer Satz (Texte «Mail Antwort: komme/online/nicht»), sonst die Bezeichnung aus dem Formular.
  var satz = text_('Mail Antwort: ' + g['Antwort'], sp) || text_(antworten[g['Antwort']] || '', sp) || antworten[g['Antwort']] || '';
  mailAn_(g, 'Bestätigung', { Antwort: satz, Kalender: kal.join('\n\n') });
}

/** Kurze Meldung an das Konto, dem das Skript gehört (Einstellung «Mail an mich»). */
function meldungSenden_(betreff, zeilen, bietnummer) {
  if (!jaNein_(einstellung_('Mail an mich'))) return;
  var an = Session.getEffectiveUser().getEmail();
  if (!an) return;
  betreff = "Simotheby's: " + betreff;
  try { zeilen = zeilen.concat(['', SpreadsheetApp.getActiveSpreadsheet().getUrl()]); } catch (x) { /* ohne Link */ }
  var status = 'gesendet';
  try { MailApp.sendEmail({ to: an, subject: betreff, body: zeilen.join('\n'), name: MAIL_ABSENDER }); }
  catch (x) { status = 'Fehler: ' + (x && x.message ? x.message : x); }
  try {
    anhaengen_('Mails', { 'Zeit': zeitstempel_(), 'Art': 'Meldung', 'Bietnummer': bietnummer || '', 'An': an, 'Betreff': betreff, 'Status': status });
  } catch (x) { /* Protokoll ist nicht wichtig */ }
}

/** Nach dem Save the date: Anmeldung oder geänderte Antwort. vorher: { antwort, geantwortet } vor dem Speichern. */
function mailMeldung_(g, vorher) {
  var name = anzeigename_(g), antwort = g['Antwort'];
  var art = !vorher.geantwortet ? 'Anmeldung' : vorher.antwort && vorher.antwort !== antwort ? 'Antwort geändert' : 'Angaben geändert';
  var stand = { komme: 0, online: 0, nicht: 0, offen: 0 };
  lesen_('Gaeste').forEach(function (x) {
    if (!(x['Name'] || x['Vorname'])) return;
    var a = String(x['Antwort'] || '');
    if (a === 'komme' || a === 'online' || a === 'nicht') stand[a]++; else stand.offen++;
  });
  meldungSenden_(art + ' ' + name + ', ' + antwort, [
    name + ' (Nr. ' + g['Bietnummer'] + ') hat geantwortet: ' + antwort + (art === 'Antwort geändert' ? ' (vorher: ' + vorher.antwort + ')' : ''),
    '',
    'E-Mail: ' + (g['E-Mail'] || ''),
    'Adresse: ' + (g['Adresse'] || ''),
    'Sprache: ' + (sprache_(g) === 'en' ? 'Englisch' : 'Deutsch'),
    '',
    'Stand: ' + stand.komme + ' kommen, ' + stand.online + ' online, ' + stand.nicht + ' nicht, ' + stand.offen + ' offen'
  ], g['Bietnummer']);
}

/** Neues, geändertes oder zurückgezogenes Los. art: 'Neues Los', 'Los geändert', 'Los zurückgezogen'. felder: geänderte Felder. */
function mailMeldungLos_(g, l, art, felder) {
  var name = anzeigename_(g);
  var aktiv = lesen_('Lose').filter(function (x) { return x['Status'] !== 'zurückgezogen'; }).length;
  var orig = l['Sprache'] === 'en' ? 'en' : 'de', ziel = orig === 'en' ? 'Deutsche' : 'Englische';
  var zeilen = [art + ' von ' + name + ' (Nr. ' + g['Bietnummer'] + ')', '', 'Los ' + l['Nr'] + ': ' + l['Titel'], 'Art: ' + (l['Art'] || '')];
  if (l['Material']) zeilen.push('Material / Technik: ' + l['Material']);
  zeilen.push('Bild: ' + (l['Bild'] ? 'ja' : 'nein'));
  if (l['Beschreibung']) zeilen.push('', l['Beschreibung']);
  if (art !== 'Los zurückgezogen') {
    zeilen.push('', 'Geschrieben auf ' + (orig === 'en' ? 'Englisch' : 'Deutsch') + '. ' +
      (felder ? 'Geändert: ' + felder.join(', ') + '. Die Übersetzung dieser Felder ist gelöscht.' : 'Übersetzung fehlt noch.'),
      'Auftrag: Los ' + l['Nr'] + ' ins ' + ziel + ' übersetzen (Blatt «Lose», Spalten «… übersetzt»).');
  }
  zeilen.push('', 'Lose im Katalog: ' + aktiv);
  meldungSenden_(art + ': ' + l['Titel'] + ' (' + name + ')', zeilen, g['Bietnummer']);
}

/** Beim Zuschlag an die kaufende Person, mit Beleg wie auf dem Bondrucker. */
function mailZuschlag_(los, preis, bietnummer) {
  if (!jaNein_(einstellung_('Mail beim Zuschlag'))) return;
  var gaeste = lesen_('Gaeste');
  var g = gaeste.filter(function (x) { return x['Bietnummer'] === String(bietnummer); })[0];
  if (!g) return;
  var einl = gaeste.filter(function (x) { return x['Code'] === los['Code']; })[0];
  var sp = sprache_(g);
  var beleg = belegBlock_(sp, {
    nr: los['Nr'], titel: losText_(los, 'Titel', sp), preis: preis, bieter: g['Bietnummer'], name: anzeigename_(g),
    einlieferer: einl ? anzeigename_(einl) : '',
    zeit: Utilities.formatDate(new Date(), 'Europe/Zurich', 'd.M.yyyy, H.mm') + (sp === 'en' ? '' : ' Uhr')
  });
  mailAn_(g, 'Zuschlag', { Los: los['Nr'], Titel: losText_(los, 'Titel', sp), Preis: chf_(preis) }, { Beleg: beleg });
}

// ------------------------------------------------------------------ per Knopf

/** Wer eine Sammelmail bekommt. art: katalog, erinnerung, abrechnung. */
function empfaenger_(art) {
  var schon = {};
  var name = { katalog: 'Katalog', erinnerung: 'Erinnerung', abrechnung: 'Abrechnung' }[art];
  if (!name) throw fehler_('mail', 'Diese Mail gibt es nicht.');
  lesen_('Mails').forEach(function (m) { if (m['Art'] === name && m['Status'] === 'gesendet') schon[m['Bietnummer']] = true; });
  var mitMail = lesen_('Gaeste').filter(function (g) { return /@/.test(g['E-Mail'] || '') && g['Bietnummer']; });
  var liste;
  if (art === 'katalog') liste = mitMail.filter(function (g) { return g['Antwort']; });
  else if (art === 'erinnerung') liste = mitMail.filter(function (g) { return !g['Antwort']; });
  else {
    var beteiligt = {}, zs = zuschlaege_(), codeZuNr = {};
    lesen_('Gaeste').forEach(function (g) { codeZuNr[g['Code']] = g['Bietnummer']; });
    aktiveLose_().forEach(function (l) {
      var z = zs[l['Nr']];
      if (!z) return;
      if (z['Status'] === 'zugeschlagen') beteiligt[z['Bietnummer']] = true;
      beteiligt[codeZuNr[l['Code']]] = true;
    });
    liste = mitMail.filter(function (g) { return beteiligt[g['Bietnummer']]; });
  }
  // Erinnerung darf mehrmals gehen, die anderen nur einmal pro Gast
  if (art !== 'erinnerung') liste = liste.filter(function (g) { return !schon[g['Bietnummer']]; });
  return { name: name, liste: liste };
}

function adminMailsVorschau_(ctx, a) {
  var aus = {};
  ['katalog', 'erinnerung', 'abrechnung'].forEach(function (art) { aus[art] = empfaenger_(art).liste.length; });
  var rest = null;
  try { rest = MailApp.getRemainingDailyQuota(); } catch (x) { rest = null; }
  return { anzahl: aus, kontingent: rest };
}

function adminMailsSenden_(ctx, a) {
  return gesperrt_(function () {
    var e = empfaenger_(a.art), ok = 0, fehler = 0;
    var rest = 100;
    try { rest = MailApp.getRemainingDailyQuota(); } catch (x) { rest = 100; }
    var liste = e.liste.slice(0, Math.max(0, rest));
    liste.forEach(function (g) {
      var werte = {}, bloecke = null;
      if (a.art === 'katalog') werte.Abwesend = jaNein_(g['Abwesend']) ? text_('Mail Katalog: Zusatz abwesend', sprache_(g)) : '';
      if (a.art === 'abrechnung') bloecke = abrechnungBloecke_(g);
      if (mailAn_(g, e.name, werte, bloecke)) ok++; else fehler++;
    });
    return { gesendet: ok, fehler: fehler, uebrig: e.liste.length - liste.length };
  });
}

// ------------------------------------------------------------------ Beleg und Abrechnung

/** Zeilen [Bezeichnung, Wert] als Tabelle wie auf dem Beleg. */
function zeilenHtml_(zeilen) {
  var sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + zeilen.map(function (z) {
    return '<tr><td style="padding:7px 12px 7px 0;border-bottom:1px solid #e2e2e2;font-family:' + sans + ';font-size:13px;color:#6e6e6e;vertical-align:top;width:38%">' +
      htmlEsc_(z[0]) + '</td><td style="padding:7px 0;border-bottom:1px solid #e2e2e2;font-family:' + sans + ';font-size:15px;color:#111111;vertical-align:top' +
      (z[2] ? ';font-weight:bold' : '') + '">' + htmlEsc_(z[1]).replace(/\n/g, '<br>') + '</td></tr>';
  }).join('') + '</table>';
}

/** Beleg wie auf dem Bondrucker (Kopie für die kaufende Person). */
function belegBlock_(sp, d) {
  var en = sp === 'en', t = function (s) { return text_(s, sp) || s; };
  var zeilen = [
    [t('Los'), d.nr + ', ' + d.titel],
    [t('Zuschlag'), chf_(d.preis), true],
    [t('Käufer:in'), (en ? 'No. ' : 'Nr. ') + d.bieter + (d.name ? '\n' + d.name : '')]
  ];
  if (d.einlieferer) zeilen.push([en ? 'Consigned by' : 'Eingeliefert von', d.einlieferer]);
  zeilen.push([t('Zeit'), d.zeit]);
  var text = t('Beleg Käufer:in').toUpperCase() + '\n' + zeilen.map(function (z) { return z[0] + ': ' + z[1].replace(/\n/g, ', '); }).join('\n');
  var html = '<div style="border:1px solid #111111;padding:18px 20px 20px;margin:6px 0 20px">' +
    '<div style="text-align:center"><img src="https://www.simoschlumpf.ch/29/logo/simothebys-schwarz.png" width="200" alt="SIMOTHEBY\'S" style="display:inline-block;width:200px;height:auto;border:0"></div>' +
    '<div style="margin:10px 0 6px;padding:5px 0;border-top:1px solid #111111;border-bottom:1px solid #111111;text-align:center;font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase">' +
    htmlEsc_(t('Beleg Käufer:in')) + '</div>' + zeilenHtml_(zeilen) + '</div>';
  return { text: text, html: html };
}

/** Abrechnung: was gekauft (mit Total), was von den eigenen Losen verkauft wurde. */
function abrechnungBloecke_(g) {
  var sp = sprache_(g), en = sp === 'en';
  var zs = zuschlaege_(), namen = {};
  lesen_('Gaeste').forEach(function (x) { namen[x['Bietnummer']] = anzeigename_(x); });
  var gekauft = [], verkauft = [], summe = 0, offen = false;
  aktiveLose_().forEach(function (l) {
    var z = zs[l['Nr']];
    if (z && z['Status'] === 'zugeschlagen' && z['Bietnummer'] === g['Bietnummer']) {
      gekauft.push([(en ? 'Lot ' : 'Los ') + l['Nr'], losText_(l, 'Titel', sp) + '\n' + chf_(zahl_(z['Preis']))]);
      summe += zahl_(z['Preis']);
      if (!jaNein_(z['Bezahlt'])) offen = true;
    }
    if (l['Code'] === g['Code'] && z) {
      verkauft.push([(en ? 'Lot ' : 'Los ') + l['Nr'], losText_(l, 'Titel', sp) + '\n' + (z['Status'] === 'zugeschlagen'
        ? chf_(zahl_(z['Preis'])) + (en ? ', to ' : ', an ') + (namen[z['Bietnummer']] || 'Nr. ' + z['Bietnummer'])
        : (en ? 'unsold' : 'unverkauft'))]);
    }
  });
  var titel = function (s) {
    return '<div style="margin:6px 0 6px;font-family:Georgia,\'Times New Roman\',serif;font-style:italic;font-size:18px;color:#111111">' + htmlEsc_(s) + '</div>';
  };
  var aus = {};
  if (gekauft.length) {
    var kopf = text_('Mail Abrechnung: Ersteigert', sp);
    var mitTotal = gekauft.concat([[en ? 'Total' : 'Total', chf_(summe), true]]);
    var hinweis = offen ? text_('Zahlungshinweis', sp) : text_('Bezahlt. Danke.', sp);
    aus.Ersteigert = {
      text: kopf + '\n' + gekauft.map(function (z) { return z[0] + ', ' + z[1].replace('\n', ': '); }).join('\n') + '\nTotal: ' + chf_(summe) + '\n' + hinweis,
      html: '<div style="margin:6px 0 22px">' + titel(kopf.replace(/:$/, '')) + zeilenHtml_(mitTotal) +
        '<p style="margin:14px 0 0;font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-size:14px;color:#6e6e6e">' + htmlEsc_(hinweis) + '</p></div>'
    };
  }
  if (verkauft.length) {
    var kopf2 = text_('Mail Abrechnung: Eingeliefert', sp);
    aus.Eingeliefert = {
      text: kopf2 + '\n' + verkauft.map(function (z) { return z[0] + ', ' + z[1].replace('\n', ': '); }).join('\n'),
      html: '<div style="margin:6px 0 22px">' + titel(kopf2.replace(/:$/, '')) + zeilenHtml_(verkauft) + '</div>'
    };
  }
  return aus;
}

// ------------------------------------------------------------------ Gestaltung

function htmlEsc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Rahmen im Stil der Seite und der Auktionshäuser: Schriftzug, Thema in Morado, Betreff als Titel,
 * feine Linien, Knopf zur Seite, Unterschrift, Fuss.
 * Mailprogramme laden keine eigenen Schriften: Georgia statt Noto Serif, Helvetica/Arial statt Inter.
 * Aus dem Text: Absätze an Leerzeilen. Eine Zeile, die nur aus einem Link besteht, wird zum Knopf.
 * Ein Absatz aus lauter Zeilen «Bezeichnung: Wert» wird zur Tabelle. [[Beleg]] usw. werden zu den Blöcken.
 */
function htmlMail_(text, sp, o) {
  var serif = "Georgia,'Times New Roman',serif", sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  var en = sp === 'en';
  var knopfText = text_('Zu Ihrer Seite', sp) || (en ? 'Your page' : 'Zu Ihrer Seite');
  var thema = text_('Thema', sp) || '¡No pasaraños!';
  var bilder = null;
  // Knopf: Beschriftung aus der Zeile davor («Bezeichnung:»), sonst «Zu Ihrer Seite».
  var knopf = function (url, beschriftung) {
    return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 22px"><tr><td width="260" align="center" style="background:#111111;width:260px">' +
      '<a href="' + htmlEsc_(url) + '" style="display:block;padding:14px 18px;font-family:' + sans + ';font-size:15px;letter-spacing:.5px;color:#ffffff;text-decoration:none;text-align:center">' +
      htmlEsc_(beschriftung || knopfText) + '</a></td></tr></table>';
  };
  var absaetze = String(text || '').split(/\n\s*\n/).map(function (a) { return a.trim(); }).filter(Boolean);
  var inhalt = absaetze.map(function (a) {
    var block = a.match(/^\[\[(\w+)\]\]$/);
    if (block) {
      var b = o.bloecke[block[1]];
      if (!b || !b.html) return '';
      if (b.bilder) bilder = Object.assign(bilder || {}, b.bilder);
      return b.html;
    }
    var zeilen = a.split('\n').map(function (z) { return z.trim(); });
    if (zeilen.length === 1 && /^https?:\/\/\S+$/.test(zeilen[0])) return knopf(zeilen[0]);
    if (zeilen.length > 1 && zeilen.every(function (z) { return /^[^:]{1,28}:\s+\S/.test(z) && !/^https?:/.test(z); })) {
      return '<div style="margin:0 0 20px">' + zeilenHtml_(zeilen.map(function (z) { var i = z.indexOf(':'); return [z.slice(0, i), z.slice(i + 1).trim()]; })) + '</div>';
    }
    var html = '', text = [];
    var aus = function () { if (text.length) { html += '<p style="margin:0 0 16px">' + text.map(htmlEsc_).join('<br>') + '</p>'; text = []; } };
    zeilen.forEach(function (z, i) {
      if (/^https?:\/\/\S+$/.test(z)) {
        var beschriftung = '';
        if (text.length && /:\s*$/.test(text[text.length - 1]) && text[text.length - 1].length <= 25) beschriftung = text.pop().replace(/:\s*$/, '');
        aus(); html += knopf(z, beschriftung);
      } else text.push(z);
    });
    aus();
    return html;
  }).join('');
  var titel = String(o.betreff || '').replace(/^Simotheby's:\s*/, '');
  var sig = String(o.signatur || '').split('\n').map(function (z) { return z.trim(); }).filter(Boolean);
  var sigHtml = sig.length ? '<div style="margin-top:8px;padding-top:18px;border-top:1px solid #e2e2e2">' +
    '<div style="font-family:' + serif + ';font-size:19px;color:#111111">' + htmlEsc_(sig[0]) + '</div>' +
    sig.slice(1).map(function (z) { return '<div style="font-family:' + serif + ';font-style:italic;font-size:15px;color:#6e6e6e;margin-top:2px">' + htmlEsc_(z) + '</div>'; }).join('') +
    '</div>' : '';
  var fuss = htmlEsc_((text_('Auktion 29', sp) || 'Auktion 29') + ', ' + (text_('Basel, Freitag, 29. Januar 2027', sp) || 'Basel, Freitag, 29. Januar 2027'));
  var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background:#ffffff">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff"><tr><td align="center" style="padding:28px 12px">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-top:3px solid #111111">' +
    '<tr><td align="center" style="padding:34px 36px 0;font-family:' + serif + ';font-size:30px;letter-spacing:3px;color:#111111">' +
    '<img src="https://www.simoschlumpf.ch/29/logo/simothebys-schwarz.png" width="330" alt="SIMOTHEBY\'S" style="display:block;margin:0 auto;width:330px;max-width:100%;height:auto;border:0"></td></tr>' +
    '<tr><td align="center" style="padding:8px 36px 0;font-family:' + serif + ';font-style:italic;font-size:15px;color:#6e6e6e">' + htmlEsc_(en ? 'Auction 29, Basel' : 'Auktion 29, Basel') + '</td></tr>' +
    '<tr><td style="padding:22px 36px 0"><div style="border-top:1px solid #111111;height:1px;line-height:1px;font-size:1px">&nbsp;</div></td></tr>' +
    '<tr><td style="padding:26px 36px 0;font-family:' + serif + ';font-size:34px;line-height:1.15;color:#4A2342">' + htmlEsc_(thema) + '</td></tr>' +
    '<tr><td style="padding:8px 36px 0;font-family:' + sans + ';font-size:13px;line-height:1.4;text-transform:uppercase;letter-spacing:1.5px;color:#6e6e6e">' + htmlEsc_(titel) + '</td></tr>' +
    '<tr><td style="padding:24px 36px 14px;font-family:' + serif + ';font-size:17px;line-height:1.55;color:#111111">' + inhalt + sigHtml + '</td></tr>' +
    '<tr><td style="padding:20px 36px 28px;background:#ffffff;border-top:1px solid #e2e2e2;font-family:' + sans + ';font-size:12px;color:#6e6e6e">' + fuss + '</td></tr>' +
    '</table></td></tr></table></body></html>';
  return { html: html, bilder: bilder };
}
