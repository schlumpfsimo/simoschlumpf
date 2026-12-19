/**
 * Api.gs – Eingang der Web-App (Muster aus advent/gas).
 *
 * Frontend: fetch(URL, {method:'POST', headers:{'Content-Type':'text/plain'}, body: JSON})
 * Body: { aktion: 'start', token: '…', … }
 * Antwort: { ok: true, … }  oder  { ok: false, fehler: 'code', text: 'Meldung' }
 *
 * Zugänge:
 *   Gastcode     Spalte «Code» im Blatt Gaeste (ein Code pro Gast, steckt im QR-Code)
 *   ADMIN_TOKEN  Skripteigenschaft, für die Abendseite
 */

var AKTIONEN = {
  start: aktionStart_,
  einliefern: aktionEinliefern_,
  bearbeiten: aktionBearbeiten_,
  zurueckziehen: aktionZurueckziehen_,
  schaetzen: aktionSchaetzen_,
  vorbieten: aktionVorbieten_,
  antworten: aktionAntworten_,
  live: aktionLive_,
  bieten: aktionBieten_,
  bild: aktionBild_
};

var ADMIN_AKTIONEN = {
  admin_abend: adminAbend_,
  admin_stand: adminStand_,
  admin_zuschlag: adminZuschlag_,
  admin_zuschlag_loeschen: adminZuschlagLoeschen_,
  admin_bezahlt: adminBezahlt_,
  admin_einstellung: adminEinstellung_,
  admin_twint: adminTwint_,
  admin_online: adminOnline_,
  admin_mails_vorschau: adminMailsVorschau_,
  admin_mails_senden: adminMailsSenden_,
  admin_nummerieren: adminNummerieren_,
  admin_stand_loeschen: adminStandLoeschen_,
  admin_technik: adminTechnik_,
  admin_bon_test: adminBonTest_,
  bild: aktionBild_
};

function doGet() {
  return json_({ ok: true, dienst: 'auktion', hinweis: 'Diese Adresse wird von der Webseite per POST genutzt.' });
}

function doPost(e) {
  return json_(verarbeiten_(e && e.postData ? e.postData.contents : ''));
}

function verarbeiten_(text) {
  tabelleLeeren_();
  try {
    var anfrage;
    try { anfrage = JSON.parse(text || '{}'); }
    catch (x) { throw fehler_('anfrage', 'Die Anfrage war unlesbar.'); }
    if (anfrage.aktion === 'texte') return Object.assign({ ok: true }, aktionTexte_());
    var ctx = zugang_(anfrage.token);
    var aktion = String(anfrage.aktion || '');
    var f = ctx.admin ? ADMIN_AKTIONEN[aktion] : AKTIONEN[aktion];
    if (!f) throw fehler_('aktion', 'Unbekannte Aktion «' + aktion + '».');
    var antwort = f(ctx, anfrage) || {};
    antwort.ok = true;
    return antwort;
  } catch (err) {
    if (err && err.istFehler) return { ok: false, fehler: err.code, text: err.message };
    console.error(err && err.stack ? err.stack : err);
    return { ok: false, fehler: 'server', text: 'Auf dem Server ist etwas schiefgegangen: ' + (err && err.message ? err.message : err) };
  }
}

/** Prüft den Code. Gäste: Blatt Gaeste. Admin: Skripteigenschaft. */
/** Höchstens so viele falsche Codes pro Stunde, danach Pause für alle Anmeldungen (gegen Durchprobieren). */
var FEHLVERSUCHE_PRO_STUNDE = 200;

function zugang_(token) {
  token = String(token || '').replace(/\s+/g, '').toUpperCase();
  var admin = PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN');
  if (admin && token === admin.toUpperCase()) return { admin: true };
  var cache = CacheService.getScriptCache();
  var fehl = Number(cache.get('fehlversuche') || 0);
  if (fehl >= FEHLVERSUCHE_PRO_STUNDE) throw fehler_('pause', 'Zu viele falsche Codes. Bitte in einer Stunde nochmals versuchen.');
  if (token.length >= 5) {
    var g = lesen_('Gaeste').filter(function (o) { return o['Code'].toUpperCase() === token; })[0];
    if (g) return { admin: false, gast: g, code: g['Code'] };
  }
  cache.put('fehlversuche', String(fehl + 1), 3600);
  Utilities.sleep(2000);
  throw fehler_('token', 'Diesen Code gibt es nicht.');
}

function fehler_(code, text) {
  var e = new Error(text);
  e.istFehler = true;
  e.code = code;
  return e;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function gesperrt_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw fehler_('besetzt', 'Der Server ist gerade beschäftigt. Bitte nochmals versuchen.');
  try { tabelleLeeren_(); return fn(); }
  finally { lock.releaseLock(); }
}
