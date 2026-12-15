/**
 * Einrichten.gs – einmalig im Apps-Script-Editor ausführen: «einrichten» wählen, Ausführen.
 * Legt die Blätter, die Einstellungen, den Admin-Code und den Bilderordner an.
 * Kann mehrmals laufen: Bestehendes bleibt.
 */

/** Adresse der Seite. Anpassen, falls sie anderswo liegt. */
var SEITE = 'https://www.simoschlumpf.ch/29/';

function einrichten() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var p = PropertiesService.getScriptProperties();
  p.setProperty('SHEET_ID', ss.getId());

  Object.keys(BLAETTER).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    var kopf = BLAETTER[name];
    sh.getRange(1, 1, sh.getMaxRows(), kopf.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, kopf.length).setValues([kopf]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  ['Tabelle1', 'Sheet1'].forEach(function (n) {
    var sh = ss.getSheetByName(n);
    if (sh && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });

  tabelleLeeren_();
  var vorhanden = lesen_('Einstellungen').map(function (o) { return o['Schlüssel']; });
  EINSTELLUNGEN_STANDARD.forEach(function (e) {
    if (vorhanden.indexOf(e[0]) < 0) anhaengen_('Einstellungen', { 'Schlüssel': e[0], 'Wert': e[1], 'Erklärung': e[2] });
  });

  var neueTexte = texteEinrichten_();
  if (neueTexte) console.log(neueTexte + ' Texte ins Blatt «Texte» eingetragen.');

  if (!p.getProperty('ADMIN_TOKEN')) p.setProperty('ADMIN_TOKEN', zufall_(24));
  if (!p.getProperty('ORDNER_ID')) p.setProperty('ORDNER_ID', DriveApp.createFolder('Auktion Bilder').getId());

  console.log('Abend:  ' + SEITE + 'abend.html?t=' + p.getProperty('ADMIN_TOKEN'));
  console.log('Bilder: https://drive.google.com/drive/folders/' + p.getProperty('ORDNER_ID'));
}

/** So viele Bietkarten legt kartenErzeugen() an. */
var KARTEN = 100;

/**
 * Legt die Bietnummern 1 bis 100 im Blatt «Gaeste» an, je mit Code (fünf Ziffern) und Link.
 * Kann mehrmals laufen: Bestehende Nummern und Codes bleiben, nur Fehlendes kommt dazu.
 * Name, Vorname und Adresse trägst du danach ein, wann du willst.
 */
function kartenErzeugen() {
  return gesperrt_(function () {
    var gaeste = lesen_('Gaeste');
    var codes = gaeste.map(function (g) { return g['Code']; });
    var vergeben = {};
    gaeste.forEach(function (g) { if (g['Bietnummer']) vergeben[zahl_(g['Bietnummer'])] = true; });
    function neueNummer() { var n = 1; while (vergeben[n]) n++; vergeben[n] = true; return String(n); }
    function neuerCode() { var c; do { c = zifferncode_(); } while (codes.indexOf(c) >= 0); codes.push(c); return c; }

    // Zeilen, die schon da sind (z. B. mit Namen, aber ohne Nummer)
    gaeste.forEach(function (g) {
      var neu = false;
      if (!g['Bietnummer']) { g['Bietnummer'] = neueNummer(); neu = true; }
      if (!g['Code']) { g['Code'] = neuerCode(); neu = true; }
      var link = SEITE + '?g=' + g['Code'];
      if (g['Link'] !== link) { g['Link'] = link; neu = true; }
      if (neu) aktualisieren_('Gaeste', g);
    });
    // Auffüllen bis KARTEN
    var anzahl = gaeste.length;
    while (anzahl < KARTEN) {
      var c = neuerCode();
      anhaengen_('Gaeste', { 'Bietnummer': neueNummer(), 'Code': c, 'Link': SEITE + '?g=' + c });
      anzahl++;
    }
    console.log(anzahl + ' Bietkarten. Codes in Spalte B, Links in Spalte J.');
  });
}

/** Alter Name, macht dasselbe. */
function codesErzeugen() { return kartenErzeugen(); }

/** Fünfstelliger Code aus Ziffern, 10000 bis 99999. */
function zifferncode_() {
  var hex = Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  return String(10000 + parseInt(hex, 16) % 90000);
}

/** Neuer Admin-Code, falls der Link in falsche Hände geraten ist. */
function adminLinkErneuern() {
  var p = PropertiesService.getScriptProperties();
  p.setProperty('ADMIN_TOKEN', zufall_(24));
  console.log('Abend:  ' + SEITE + 'abend.html?t=' + p.getProperty('ADMIN_TOKEN'));
}

/** Setzt den Stand des Abends zurück (z. B. nach der Probe). Zuschläge löscht es nicht. */
function abendStandLoeschen() {
  PropertiesService.getScriptProperties().deleteProperty('ABEND_STAND');
}
