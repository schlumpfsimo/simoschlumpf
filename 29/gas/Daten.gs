/**
 * Daten.gs – Zugriff auf das Google Sheet (übernommen aus advent/gas).
 *
 * Alle Blätter sind als «Nur Text» formatiert. Werte werden als Text gelesen und geschrieben.
 * Jede Zeile kommt als Objekt: { 'Spaltenkopf': 'Wert', ..., _zeile: 5 }.
 */

/** Spalten jedes Tabellenblatts. */
var BLAETTER = {
  // kartenErzeugen() legt 100 Bietnummern mit Code und Link an. Name, Vorname und Adresse trägst du ein.
  // Die Adresse bleibt im Blatt: Keine Seite liest sie. Antwort (komme, online, nicht) und Adresse kommen vom Save the date.
  // E-Mail kommt vom Save the date (Spalte ganz rechts, damit bestehende Spalten nicht verrutschen).
  // Sprache: de oder en (leer = de), Standardsprache der Seite für diesen Gast.
  // Abwesend «ja» setzt nur Simo: Gast hat sich definitiv abgemeldet und darf vorbieten.
  Gaeste: ['Bietnummer', 'Code', 'Name', 'Vorname', 'Adresse', 'Sprache', 'Antwort', 'Geantwortet', 'Abwesend', 'Link', 'Erster Besuch', 'Letzter Besuch', 'E-Mail'],
  // Status: eingeliefert, zurückgezogen. Reihenfolge: leer = nach Losnummer; sonst Zahl für den Abend.
  // Bild: grosse Fassung, Vorschau: kleine für den Katalog (beides Drive-IDs).
  // Einliefernde: Bietnummer der Person, die das Los eingeliefert hat (zum Lesen; massgebend ist Code).
  Lose: ['Nr', 'Einliefernde', 'Code', 'Art', 'Titel', 'Beschreibung', 'Bild', 'Eingeliefert', 'Geändert', 'Status', 'Reihenfolge', 'Vorschau', 'Material', 'Sprache', 'Titel übersetzt', 'Material übersetzt', 'Beschreibung übersetzt'],
  // Was ein Gast für ein Los zahlen würde. Eine Zeile pro Gast und Los.
  Schaetzungen: ['Code', 'Nr', 'Betrag', 'Zeit'],
  // Ergebnis am Abend. Status: zugeschlagen, unverkauft. Bezahlt: ja oder leer.
  // Verlauf: alle Gebote des Loses in der Reihenfolge, «s» = schriftlich, «online» = über die Live-Seite.
  Zuschlaege: ['Nr', 'Status', 'Preis', 'Bietnummer', 'Zeit', 'Bezahlt', 'Verlauf'],
  // Schriftliche Höchstgebote von Gästen, die am Abend nicht da sind. Eine Zeile pro Gast und Los.
  // Bei gleichem Höchstgebot gilt die obere Zeile.
  Gebote: ['Bietnummer', 'Los', 'Höchstgebot', 'Notiz', 'Erfasst'],
  Einstellungen: ['Schlüssel', 'Wert', 'Erklärung'],
  // Alle Texte der Seite, Deutsch und Englisch. ID nicht ändern (siehe Texte.gs).
  Texte: ['ID', 'Deutsch', 'Englisch', 'Wo'],
  // Jede verschickte Mail: wann, welche Art, an wen. Verhindert Doppelversand von Sammelmails.
  Mails: ['Zeit', 'Art', 'Bietnummer', 'An', 'Betreff', 'Status']
};

/** Standardwerte. einrichten() schreibt sie ins Blatt «Einstellungen». */
var EINSTELLUNGEN_STANDARD = [
  ['Einlieferung offen', 'ja', 'ja/nein: Dürfen Gäste Lose einliefern und ihre Lose ändern?'],
  ['Schätzung offen', 'ja', 'ja/nein: Dürfen Gäste angeben, was sie zahlen würden?'],
  ['Schätzung ab', '3', 'Ab so vielen Angaben zeigt der Katalog eine Schätzung.'],
  ['Höchstbetrag', '10000', 'Grösster Betrag, den ein Gast angeben kann (CHF).'],
  ['Ergebnisse zeigen', 'nein', 'ja/nein: Sehen die Gäste Zuschläge, ihre Käufe und wer ihre Lose gekauft hat?'],
  ['Katalog sichtbar', 'nein', 'ja/nein: Sehen die Gäste alle Lose? Bei nein nur die eigenen (Einliefern geht trotzdem).'],
  ['Katalog ab', '8. Januar 2027', 'Text: ab wann der Katalog sichtbar sein wird (Anzeige, öffnet erst mit «Katalog sichtbar»).'],
  ['Beginn', '2027-01-29 20:30', 'Beginn der Auktion (Countdown auf der Live-Seite), Zeit in Basel.'],
  ['Online bieten', 'ja', 'ja/nein: Dürfen Gäste am Abend auf der Live-Seite mitbieten?'],
  ['Mail nach Antwort', 'ja', 'ja/nein: Bestätigung per Mail, sobald ein Gast das Save the date ausfüllt.'],
  ['Mail an mich', 'ja', 'ja/nein: Kurze Mail an das Konto, dem das Skript gehört: bei jeder Anmeldung, geänderten Antwort, jedem neuen und zurückgezogenen Los.'],
  ['Mail beim Zuschlag', 'ja', 'ja/nein: Mail an die kaufende Person bei jedem Zuschlag.'],
  ['Auktion läuft', 'nein', 'ja/nein: Sehen die Gäste auf der Live-Seite das laufende Los? Bei nein Countdown. Die Abendseite fragt beim ersten Los nach.'],
  ['Losnummern zeigen', 'nein', 'ja/nein: Sehen die Gäste die Losnummern? «Katalog nummerieren» in der Übersicht schaltet auf ja.'],
];
/** «Vorname Name», sonst «Nr. 17». */
function anzeigename_(g) {
  if (!g) return '';
  var n = [g['Vorname'], g['Name']].filter(function (x) { return x; }).join(' ');
  return n || (g['Bietnummer'] ? 'Nr. ' + g['Bietnummer'] : '');
}

/** Zwischenspeicher pro Anfrage, damit ein Blatt nur einmal gelesen wird. */
var _cache = {};

function tabelleLeeren_() { _cache = {}; }

function ss_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
    ss = SpreadsheetApp.openById(id);
  }
  return ss;
}

function blatt_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh) throw fehler_('einrichtung', 'Das Tabellenblatt «' + name + '» fehlt. Bitte einrichten() ausführen.');
  return sh;
}

/** Liest ein Blatt als Liste von Objekten (leere Zeilen werden übersprungen). */
function lesen_(name) {
  if (_cache[name]) return _cache[name];
  var werte = blatt_(name).getDataRange().getDisplayValues();
  var kopf = werte[0] || [];
  var zeilen = [];
  for (var i = 1; i < werte.length; i++) {
    var r = werte[i];
    if (r.join('').trim() === '') continue;
    var o = { _zeile: i + 1 };
    for (var j = 0; j < kopf.length; j++) o[kopf[j]] = String(r[j] == null ? '' : r[j]).trim();
    zeilen.push(o);
  }
  _cache[name] = zeilen;
  return zeilen;
}

/** Wandelt ein Objekt in eine Zeile in Spaltenreihenfolge um. */
function zeileAus_(name, obj) {
  return BLAETTER[name].map(function (k) { return obj[k] == null ? '' : String(obj[k]); });
}

/** Sorgt dafür, dass das Blatt mindestens bis Zeile «bis» reicht (Google Sheets wächst nicht von selbst). */
function platz_(sh, bis) {
  var max = sh.getMaxRows();
  if (bis > max) sh.insertRowsAfter(max, bis - max + 50);
}

/** Schreibt die Kopfzeile eines Blatts neu (falls eine neue Spalte dazugekommen ist). */
function kopfSichern_(name) {
  var sh = blatt_(name), kopf = BLAETTER[name];
  var ist = sh.getRange(1, 1, 1, kopf.length).getDisplayValues()[0];
  if (ist.join('|') !== kopf.join('|')) { sh.getRange(1, 1, 1, kopf.length).setValues([kopf]); delete _cache[name]; }
}

/** Hängt eine Zeile an. */
function anhaengen_(name, obj) {
  var sh = blatt_(name);
  var zeile = zeileAus_(name, obj);
  var nr = sh.getLastRow() + 1;
  platz_(sh, nr);
  var r = sh.getRange(nr, 1, 1, zeile.length);
  r.setNumberFormat('@');
  r.setValues([zeile]);
  delete _cache[name];
  obj._zeile = nr;
  return obj;
}

/** Schreibt mehrere Zeilen auf einmal ans Ende (schneller als einzeln). */
function anhaengenViele_(name, objs) {
  if (!objs.length) return;
  var sh = blatt_(name);
  var zeilen = objs.map(function (o) { return zeileAus_(name, o); });
  var start = sh.getLastRow() + 1;
  platz_(sh, start + zeilen.length - 1);
  var r = sh.getRange(start, 1, zeilen.length, zeilen[0].length);
  r.setNumberFormat('@');
  r.setValues(zeilen);
  delete _cache[name];
}

/** Überschreibt eine bestehende Zeile (obj._zeile muss gesetzt sein). */
function aktualisieren_(name, obj) {
  var zeile = zeileAus_(name, obj);
  var r = blatt_(name).getRange(obj._zeile, 1, 1, zeile.length);
  r.setNumberFormat('@');
  r.setValues([zeile]);
  delete _cache[name];
}

/**
 * Entfernt alle Zeilen, auf die die Bedingung zutrifft. Gibt die Anzahl zurück.
 * Die übrigen Zeilen werden in einem Schritt neu geschrieben (schnell, und das Blatt schrumpft nicht).
 */
function loeschenWo_(name, bedingung) {
  var alle = lesen_(name);
  var weg = alle.filter(bedingung).length;
  if (!weg) return 0;
  var bleiben = alle.filter(function (o) { return !bedingung(o); });
  leeren_(name);
  anhaengenViele_(name, bleiben);
  return weg;
}

/** Leert alle Datenzeilen eines Blatts (Kopfzeile bleibt, die Zeilen selbst bleiben bestehen). */
function leeren_(name) {
  var sh = blatt_(name);
  var n = sh.getLastRow();
  if (n > 1) sh.getRange(2, 1, n - 1, Math.max(sh.getLastColumn(), BLAETTER[name].length)).clearContent();
  delete _cache[name];
}

// ------------------------------------------------------------------ Einstellungen

function einstellung_(schluessel) {
  var z = lesen_('Einstellungen').filter(function (o) { return o['Schlüssel'] === schluessel; })[0];
  if (z) return z['Wert'];
  var std = EINSTELLUNGEN_STANDARD.filter(function (e) { return e[0] === schluessel; })[0];
  return std ? std[1] : '';
}

function jaNein_(s) { return /^(ja|j|yes|true|1|x)$/i.test(String(s || '').trim()); }

function zahl_(s) {
  var n = Number(String(s == null ? '' : s).replace(/['’\s]/g, '').replace(',', '.'));
  return isFinite(n) ? n : 0;
}

function zeitstempel_() { return Utilities.formatDate(new Date(), 'Europe/Zurich', 'yyyy-MM-dd HH:mm:ss'); }

// ------------------------------------------------------------------ Zufall

/** Ohne 0, O, 1, I, L (leicht zu verwechseln). */
var ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

function zufall_(laenge) {
  var s = '';
  while (s.length < laenge) {
    var hex = Utilities.getUuid().replace(/-/g, '');
    for (var i = 0; i + 4 <= hex.length && s.length < laenge; i += 4) {
      var n = parseInt(hex.substr(i, 4), 16);
      if (n >= 65536 - (65536 % ALPHABET.length)) continue;
      s += ALPHABET.charAt(n % ALPHABET.length);
    }
  }
  return s;
}

// ------------------------------------------------------------------ Drive

function ordner_() {
  var id = PropertiesService.getScriptProperties().getProperty('ORDNER_ID');
  if (!id) throw fehler_('einrichtung', 'Der Bilderordner fehlt. Bitte einrichten() ausführen.');
  return DriveApp.getFolderById(id);
}

/** Speichert eine Data-URL (JPEG) im Bilderordner und gibt die Datei-ID zurück. */
function bildSpeichern_(dataUrl, name) {
  var m = String(dataUrl || '').match(/^data:(image\/(?:jpeg|png));base64,(.+)$/);
  if (!m) throw fehler_('bild', 'Das Bild konnte nicht gelesen werden.');
  var bytes = Utilities.base64Decode(m[2]);
  if (bytes.length > 2000000) throw fehler_('bild', 'Das Bild ist zu gross.');
  return ordner_().createFile(Utilities.newBlob(bytes, m[1], name)).getId();
}

function bildLoeschen_(id) {
  if (!id) return;
  try { DriveApp.getFileById(id).setTrashed(true); } catch (x) { /* schon weg */ }
}

function dateiAlsDataUrl_(id) {
  var blob = DriveApp.getFileById(id).getBlob();
  return 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
}
