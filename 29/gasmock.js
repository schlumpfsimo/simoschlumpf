/*
 * gasmock.js – spielt Google Sheets, Drive und die Skripteigenschaften im Speicher nach.
 * Damit laufen die echten Dateien aus gas/ ohne Google: im Demobetrieb der Seite und in Tests.
 * Zustand: ein Objekt { blaetter, props, dateien }, im Browser in localStorage.
 */
(function (wurzel) {
  function erstellen(zustand, speichern) {
    zustand.blaetter = zustand.blaetter || {};
    zustand.props = zustand.props || {};
    zustand.dateien = zustand.dateien || {};
    var merke = speichern || function () {};
    var zaehler = 0;
    function uuid() {
      var s = '';
      for (var i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
      return s.slice(0, 8) + '-' + s.slice(8, 12) + '-' + s.slice(12, 16) + '-' + s.slice(16, 20) + '-' + s.slice(20);
    }

    function blatt(name) {
      var daten = zustand.blaetter[name];
      var sh = {
        getName: function () { return name; },
        getMaxRows: function () { return Math.max(1000, daten.length); },
        getLastRow: function () {
          for (var i = daten.length; i > 0; i--) if (daten[i - 1].join('') !== '') return i;
          return 0;
        },
        getLastColumn: function () { return daten.reduce(function (m, r) { return Math.max(m, r.length); }, 0); },
        insertRowsAfter: function () {},
        setFrozenRows: function () {},
        getDataRange: function () { return sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())); },
        getRange: function (r, c, nr, nc) {
          nr = nr || 1; nc = nc || 1;
          function zelle(i, j) { var z = daten[r - 1 + i]; return z && z[c - 1 + j] != null ? String(z[c - 1 + j]) : ''; }
          return {
            getDisplayValues: function () {
              var out = [];
              for (var i = 0; i < nr; i++) { var z = []; for (var j = 0; j < nc; j++) z.push(zelle(i, j)); out.push(z); }
              return out;
            },
            setValues: function (w) {
              for (var i = 0; i < nr; i++) {
                while (daten.length < r + i) daten.push([]);
                var z = daten[r - 1 + i];
                for (var j = 0; j < nc; j++) z[c - 1 + j] = String(w[i][j] == null ? '' : w[i][j]);
              }
              merke(); return this;
            },
            clearContent: function () {
              for (var i = 0; i < nr; i++) { var z = daten[r - 1 + i]; if (z) for (var j = 0; j < nc; j++) z[c - 1 + j] = ''; }
              merke(); return this;
            },
            setNumberFormat: function () { return this; },
            setFontWeight: function () { return this; }
          };
        }
      };
      return sh;
    }

    var ss = {
      getId: function () { return 'demo'; },
      getSheetByName: function (n) { return zustand.blaetter[n] ? blatt(n) : null; },
      insertSheet: function (n) { zustand.blaetter[n] = []; merke(); return blatt(n); },
      getSheets: function () { return Object.keys(zustand.blaetter).map(blatt); },
      deleteSheet: function (sh) { delete zustand.blaetter[sh.getName()]; merke(); }
    };

    function datei(id) {
      return {
        getId: function () { return id; },
        getBlob: function () {
          var m = zustand.dateien[id].match(/^data:([^;]+);base64,(.*)$/);
          return { getContentType: function () { return m[1]; }, getBytes: function () { return m[2]; } };
        },
        setTrashed: function () { delete zustand.dateien[id]; merke(); }
      };
    }

    return {
      SpreadsheetApp: { getActiveSpreadsheet: function () { return ss; }, openById: function () { return ss; } },
      PropertiesService: { getScriptProperties: function () { return {
        getProperty: function (k) { return k in zustand.props ? zustand.props[k] : null; },
        setProperty: function (k, v) { zustand.props[k] = String(v); merke(); },
        deleteProperty: function (k) { delete zustand.props[k]; merke(); }
      }; } },
      CacheService: { getScriptCache: function () { return {
        get: function (k) { return (zustand.cache || {})[k] || null; },
        put: function (k, v) { zustand.cache = zustand.cache || {}; zustand.cache[k] = String(v); },
        remove: function (k) { if (zustand.cache) delete zustand.cache[k]; }
      }; } },
      LockService: { getScriptLock: function () { return { tryLock: function () { return true; }, releaseLock: function () {} }; } },
      // Bytes bleiben im Demobetrieb Base64-Text: base64Decode/Encode reichen ihn nur durch.
      Utilities: {
        getUuid: uuid,
        sleep: function () {},
        base64Decode: function (s) { return s; },
        base64Encode: function (s) { return s; },
        newBlob: function (bytes, typ, name) { return { bytes: bytes, typ: typ, name: name }; },
        formatDate: function (d) {
          function z(n) { return (n < 10 ? '0' : '') + n; }
          return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds());
        }
      },
      DriveApp: {
        createFolder: function () { return { getId: function () { return 'ordner'; } }; },
        getFolderById: function () { return { createFile: function (b) {
          var id = 'bild' + Date.now().toString(36) + (zaehler++);
          zustand.dateien[id] = 'data:' + b.typ + ';base64,' + b.bytes; merke();
          return datei(id);
        } }; },
        getFileById: function (id) { if (!zustand.dateien[id]) throw new Error('Datei fehlt'); return datei(id); }
      },
      Session: { getEffectiveUser: function () { return { getEmail: function () { return 'direktor@demo.invalid'; } }; } },
      MailApp: {
        sendEmail: function (o) { zustand.mails = zustand.mails || []; zustand.mails.push(o); merke(); },
        getRemainingDailyQuota: function () { return 100 - ((zustand.mails || []).length % 100); }
      },
      ContentService: { createTextOutput: function (t) { return { setMimeType: function () { return t; } }; }, MimeType: { JSON: 'json' } }
    };
  }

  /** Lädt die Quelltexte der .gs-Dateien in eine eigene Umgebung. Gibt verarbeiten(text) und die Funktionen zurück. */
  function laden(quellen, zustand, speichern) {
    var g = erstellen(zustand, speichern);
    var namen = Object.keys(g);
    var code = quellen.join('\n;\n') +
      '\nreturn { verarbeiten_: verarbeiten_, einrichten: einrichten, codesErzeugen: codesErzeugen, kartenErzeugen: kartenErzeugen, ' +
      'anhaengen_: anhaengen_, tabelleLeeren_: tabelleLeeren_, lesen_: lesen_, aktualisieren_: aktualisieren_ };';
    var stumm = { log: function () {}, error: function (x) { (wurzel.console || {}).error && wurzel.console.error(x); } };
    var f = new Function(namen.concat('console').join(','), code);
    return f.apply(null, namen.map(function (n) { return g[n]; }).concat([stumm]));
  }

  var api = { erstellen: erstellen, laden: laden, DATEIEN: ['Daten', 'Api', 'Schaetzung', 'Lose', 'Abend', 'Live', 'Texte', 'Mails', 'Einrichten'] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else wurzel.GasMock = api;
})(typeof window !== 'undefined' ? window : globalThis);
