/**
 * ¡No pasaraños! – Server für den Plakat-Editor (Google Apps Script, an ein Google Sheet gebunden).
 *
 * Einmalig: Funktion «einrichten» ausführen. Danach im Blatt «Gaeste» Namen eintragen und
 * «codesErzeugen» ausführen: Jede Zeile bekommt einen Code und den Link für den QR-Code.
 *
 * Die Webseite schickt POST mit Content-Type text/plain (kein CORS-Preflight), Body JSON:
 *   { aktion: 'start',  code }                              → { ok, start, jetzt, nr, gesendet, einladung }
 *   { aktion: 'senden', code, zeile, foto, plakat, farbe }  → { ok, einladung }
 *
 * Die Einladung steht im Blatt «Einladung», Zelle A1 (Zeilenumbrüche mit Alt+Enter).
 * Sie geht nur an gültige Codes und steht so nicht im öffentlichen Quelltext der Seite.
 * Fehler: { ok: false, fehler: 'unbekannt' | 'zeit' | 'schon' | 'anfrage' | 'server', text }
 */

var LIMIT_MS = 30 * 60 * 1000;
var KULANZ_MS = 3 * 60 * 1000;   // für langsames Hochladen am Schluss
var SEITE = 'https://www.simoschlumpf.ch/29/';
var KOPF = ['Name', 'Code', 'Nr', 'Link', 'Erster Scan', 'Abgeschickt', 'Zeile', 'Foto', 'Plakat', 'Farbe'];

function einrichten() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Gaeste') || ss.insertSheet('Gaeste');
  sh.getRange(1, 1, 1, KOPF.length).setValues([KOPF]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('B:B').setNumberFormat('@');
  var inv = ss.getSheetByName('Einladung') || ss.insertSheet('Einladung');
  if (!inv.getRange('A1').getValue()) inv.getRange('A1').setValue('Einladung folgt.');
  ['Tabelle1', 'Sheet1'].forEach(function (n) {
    var s = ss.getSheetByName(n);
    if (s && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('ORDNER_ID')) p.setProperty('ORDNER_ID', DriveApp.createFolder('No pasaranos Plakate').getId());
  Logger.log('Ordner: https://drive.google.com/drive/folders/' + p.getProperty('ORDNER_ID'));
}

/** Gibt jeder Zeile mit Namen und ohne Code einen Code, eine Nummer und den Link. */
function codesErzeugen() {
  var sh = blatt_(), last = sh.getLastRow();
  if (last < 2) return;
  var werte = sh.getRange(2, 1, last - 1, 4).getValues();
  var nr = werte.reduce(function (m, r) { return Math.max(m, Number(r[2]) || 0); }, 0);
  werte.forEach(function (r, i) {
    if (!r[0] || r[1]) return;
    var c = zufall_(10);
    sh.getRange(i + 2, 2, 1, 3).setValues([[c, ++nr, SEITE + '?g=' + c]]);
  });
}

/** Setzt einen Gast zurück (Zeilennummer im Blatt), etwa nach einer Panne. */
function gastZuruecksetzen(zeile) {
  blatt_().getRange(zeile, 5, 1, 6).clearContent();
}

function doGet() {
  return json_({ ok: true, dienst: 'no-pasaranos' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var q = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    lock.waitLock(20000);
    var g = finden_(q.code);
    if (!g) return json_({ ok: false, fehler: 'unbekannt', text: 'Unbekannter Code.' });
    var sh = blatt_(), jetzt = Date.now();

    if (q.aktion === 'start') {
      var start = g.start;
      if (!start) { start = jetzt; sh.getRange(g.zeile, 5).setValue(new Date(start)); }
      return json_({ ok: true, start: start, jetzt: jetzt, nr: g.nr, gesendet: !!g.gesendet, einladung: einladung_() });
    }

    if (q.aktion === 'senden') {
      if (g.gesendet) return json_({ ok: false, fehler: 'schon', text: 'Schon abgeschickt.' });
      if (!g.start || jetzt - g.start > LIMIT_MS + KULANZ_MS) return json_({ ok: false, fehler: 'zeit', text: 'Die Zeit ist um.' });
      lock.releaseLock();
      var ordner = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('ORDNER_ID'));
      var name = ('0' + g.nr).slice(-2) + ' ' + g.name;
      var foto = datei_(ordner, q.foto, name + ' Foto.jpg');
      var plakat = datei_(ordner, q.plakat, name + ' Plakat.png');
      lock.waitLock(20000);
      sh.getRange(g.zeile, 6, 1, 5).setValues([[new Date(jetzt), String(q.zeile || '').slice(0, 60),
        foto ? foto.getUrl() : '', plakat ? plakat.getUrl() : '', q.farbe]]);
      return json_({ ok: true, einladung: einladung_() });
    }
    return json_({ ok: false, fehler: 'anfrage', text: 'Unbekannte Aktion.' });
  } catch (x) {
    return json_({ ok: false, fehler: 'server', text: String(x) });
  } finally {
    try { lock.releaseLock(); } catch (y) {}
  }
}

function einladung_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Einladung');
  return sh ? String(sh.getRange('A1').getValue()) : '';
}

function blatt_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Gaeste');
}

function finden_(code) {
  code = String(code || '').trim();
  if (!/^[A-Za-z0-9]{6,32}$/.test(code)) return null;
  var sh = blatt_(), last = sh.getLastRow();
  if (last < 2) return null;
  var w = sh.getRange(2, 1, last - 1, 6).getValues();
  for (var i = 0; i < w.length; i++) {
    if (String(w[i][1]) === code) {
      return { zeile: i + 2, name: String(w[i][0]), nr: Number(w[i][2]) || 0,
               start: w[i][4] ? new Date(w[i][4]).getTime() : 0, gesendet: !!w[i][5] };
    }
  }
  return null;
}

function datei_(ordner, dataUrl, name) {
  var m = /^data:(image\/(?:png|jpeg));base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m) return null;
  return ordner.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], name));
}

function zufall_(n) {
  var z = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
  for (var i = 0; i < n; i++) s += z.charAt(Math.floor(Math.random() * z.length));
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
