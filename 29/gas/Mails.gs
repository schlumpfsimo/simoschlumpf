/**
 * Mails.gs – Mails an die Gäste, verschickt über das Google-Konto, unter dem das Skript läuft.
 *
 * Automatisch: Bestätigung nach dem Save the date, Zuschlag (je mit Schalter im Blatt «Einstellungen»).
 * Per Knopf auf der Abendseite (Übersicht): Katalog ist offen, Erinnerung ohne Antwort, Abrechnung.
 * Die Texte stehen im Blatt «Texte» (IDs, die mit «Mail» beginnen), Deutsch und Englisch.
 * Platzhalter in geschweiften Klammern, z. B. {Vorname}, {Link}, {Code}, {Nr}.
 * Jede Mail steht im Blatt «Mails». Eine Sammelmail geht pro Gast nur einmal raus.
 * Gestaltet wie die Seite (htmlMail_), mit reinem Text als Ersatz für Mailprogramme ohne Gestaltung.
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

/** Schickt eine Mail mit den Texten «Mail <art>: Betreff» und «Mail <art>: Text». */
function mailAn_(g, art, werte) {
  var an = String(g['E-Mail'] || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(an)) return false;
  var sp = sprache_(g);
  var w = Object.assign(grundwerte_(g, sp), werte || {});
  var betreff = fuellen_(text_('Mail ' + art + ': Betreff', sp), w);
  var text = fuellen_(text_('Mail ' + art + ': Text', sp), w);
  var status = 'gesendet';
  try {
    MailApp.sendEmail({ to: an, subject: betreff, body: text, htmlBody: htmlMail_(text, sp, w.Link), name: MAIL_ABSENDER });
  } catch (x) {
    status = 'Fehler: ' + (x && x.message ? x.message : x);
  }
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
  mailAn_(g, 'Bestätigung', { Antwort: text_(antworten[g['Antwort']] || '', sp) || antworten[g['Antwort']] || '' });
}

/** Beim Zuschlag an die kaufende Person. */
function mailZuschlag_(los, preis, bietnummer) {
  if (!jaNein_(einstellung_('Mail beim Zuschlag'))) return;
  var g = lesen_('Gaeste').filter(function (x) { return x['Bietnummer'] === String(bietnummer); })[0];
  if (!g) return;
  mailAn_(g, 'Zuschlag', { Los: los['Nr'], Titel: los['Titel'], Preis: chf_(preis) });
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
      var werte = {};
      if (a.art === 'katalog') {
        werte.Abwesend = jaNein_(g['Abwesend']) ? text_('Mail Katalog: Zusatz abwesend', sprache_(g)) : '';
      }
      if (a.art === 'abrechnung') werte = abrechnungTexte_(g);
      if (mailAn_(g, e.name, werte)) ok++; else fehler++;
    });
    return { gesendet: ok, fehler: fehler, uebrig: e.liste.length - liste.length };
  });
}

/** Bausteine der Abrechnung: was gekauft, was von den eigenen Losen verkauft wurde. */
function abrechnungTexte_(g) {
  var sp = sprache_(g), en = sp === 'en';
  var zs = zuschlaege_(), namen = {};
  lesen_('Gaeste').forEach(function (x) { namen[x['Bietnummer']] = anzeigename_(x); });
  var gekauft = [], verkauft = [], summe = 0, offen = false;
  aktiveLose_().forEach(function (l) {
    var z = zs[l['Nr']];
    if (z && z['Status'] === 'zugeschlagen' && z['Bietnummer'] === g['Bietnummer']) {
      gekauft.push((en ? 'Lot ' : 'Los ') + l['Nr'] + ', ' + l['Titel'] + ': ' + chf_(zahl_(z['Preis'])));
      summe += zahl_(z['Preis']);
      if (!jaNein_(z['Bezahlt'])) offen = true;
    }
    if (l['Code'] === g['Code'] && z) {
      verkauft.push((en ? 'Lot ' : 'Los ') + l['Nr'] + ', ' + l['Titel'] + ': ' + (z['Status'] === 'zugeschlagen'
        ? (en ? 'sold for ' : 'zugeschlagen für ') + chf_(zahl_(z['Preis'])) + (en ? ' to ' : ' an ') + (namen[z['Bietnummer']] || 'Nr. ' + z['Bietnummer'])
        : (en ? 'unsold' : 'unverkauft')));
    }
  });
  var teil1 = gekauft.length ? text_('Mail Abrechnung: Ersteigert', sp) + '\n' + gekauft.join('\n') + '\n' +
    (en ? 'Total: ' : 'Total: ') + chf_(summe) + '\n' + (offen ? text_('Zahlungshinweis', sp) : text_('Bezahlt. Danke.', sp)) : '';
  var teil2 = verkauft.length ? text_('Mail Abrechnung: Eingeliefert', sp) + '\n' + verkauft.join('\n') : '';
  return { Ersteigert: teil1, Eingeliefert: teil2 };
}

// ------------------------------------------------------------------ Gestaltung

function htmlEsc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Rahmen im Stil der Seite: Schriftzug, Thema in Morado, feine Linien, schwarzer Knopf zur Seite.
 * Mailprogramme laden keine eigenen Schriften: Georgia statt Noto Serif, Helvetica/Arial statt Inter.
 * Aus dem Text: Absätze an Leerzeilen; eine Zeile, die nur aus dem persönlichen Link besteht, wird zum Knopf
 * (eine kurze Zeile mit Doppelpunkt direkt davor, etwa «Ihre Seite:», fällt weg); der Gruss «Simotheby's …» am Schluss fällt weg,
 * weil der Kopf ihn schon zeigt.
 */
function htmlMail_(text, sp, link) {
  var serif = "Georgia,'Times New Roman',serif", sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  var knopfText = text_('Zu Ihrer Seite', sp) || (sp === 'en' ? 'Your page' : 'Zu Ihrer Seite');
  var thema = text_('Thema', sp) || '¡No pasaraños!';
  var absaetze = String(text || '').split(/\n\s*\n/).map(function (a) { return a.trim(); }).filter(Boolean);
  if (absaetze.length && /^Simotheby's/.test(absaetze[absaetze.length - 1])) absaetze.pop();
  var knopf = function (url) {
    return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 18px"><tr><td style="background:#111111">' +
      '<a href="' + htmlEsc_(url) + '" style="display:inline-block;padding:13px 24px;font-family:' + sans + ';font-size:16px;color:#ffffff;text-decoration:none">' +
      htmlEsc_(knopfText) + '</a></td></tr></table>';
  };
  var inhalt = absaetze.map(function (a) {
    var zeilen = a.split('\n'), teile = [];
    zeilen.forEach(function (z, i) {
      var zt = z.trim();
      if (/^https?:\/\/\S+$/.test(zt)) {
        // «Ihre Seite:» direkt davor fällt weg, längere Sätze bleiben stehen
        if (teile.length && /:\s*$/.test(zeilen[i - 1] || '') && (zeilen[i - 1] || '').trim().length <= 25) teile.pop();
        teile.push({ knopf: zt });
      } else teile.push({ text: z });
    });
    var html = '', text = [];
    function textAus() {
      if (!text.length) return;
      html += '<p style="margin:0 0 16px">' + text.map(htmlEsc_).join('<br>') + '</p>';
      text = [];
    }
    teile.forEach(function (t) { if (t.knopf) { textAus(); html += knopf(t.knopf); } else text.push(t.text); });
    textAus();
    return html;
  }).join('');
  var fuss = htmlEsc_((text_('Auktion 29', sp) || 'Auktion 29') + ', ' + (text_('Basel, Freitag, 29. Januar 2027', sp) || 'Basel, Freitag, 29. Januar 2027'));
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background:#f4f4f4">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f4"><tr><td align="center" style="padding:28px 12px">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff">' +
    '<tr><td style="padding:34px 36px 6px;font-family:' + serif + ';font-size:30px;letter-spacing:1px;color:#111111">SIMOTHEBY\'S</td></tr>' +
    '<tr><td style="padding:0 36px 22px;font-family:' + serif + ';font-size:20px;color:#5B2A86">' + htmlEsc_(thema) + '</td></tr>' +
    '<tr><td style="padding:0 36px"><div style="border-top:1px solid #d4d4d4;height:1px;line-height:1px;font-size:1px">&nbsp;</div></td></tr>' +
    '<tr><td style="padding:26px 36px 12px;font-family:' + sans + ';font-size:16px;line-height:1.5;color:#111111">' + inhalt + '</td></tr>' +
    '<tr><td style="padding:0 36px"><div style="border-top:1px solid #d4d4d4;height:1px;line-height:1px;font-size:1px">&nbsp;</div></td></tr>' +
    '<tr><td style="padding:16px 36px 30px;font-family:' + sans + ';font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#6e6e6e">' + fuss + '</td></tr>' +
    '</table></td></tr></table></body></html>';
}
