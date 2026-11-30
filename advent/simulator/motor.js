// simulator/motor.js – das Apps-Script-Backend im Browser, mit Sheet, Drive, Mail usw. im Speicher.
// Lädt die echten .gs-Dateien aus gas/ und führt sie hier aus. Nichts davon erreicht Google:
// keine Anfrage an die Web-App, kein Sheet, keine Mail. Nach dem Neuladen der Seite ist alles weg.
//
//   const m = await SimMotor.neu({ ware, konfiguration });   // leeres Spiel mit Ware und Losen
//   m.jetzt('2026-12-05T08:00');                             // Uhrzeit in Zürich
//   await m.api('start')                                     // wie Advent.api, als Spielerin
//   m.admin('admin_buchen', { betrag: 100 })                 // Admin-Aktionen (sofort, ohne Netz)
(function () {
  'use strict';

  const GS = ['Admin.gs', 'Api.gs', 'Daten.gs', 'Einrichten.gs', 'Generator.gs', 'Spiel.gs', 'Ware.gs'];
  let quelltext = null;

  async function quelleLaden() {
    if (quelltext) return quelltext;
    const teile = await Promise.all(GS.map(async f => {
      const r = await fetch('gas/' + f, { cache: 'no-cache' });
      if (!r.ok) throw new Error('gas/' + f + ' nicht geladen (' + r.status + ')');
      return '// ---- ' + f + '\n' + await r.text();
    }));
    quelltext = teile.join('\n');
    return quelltext;
  }

  // ------------------------------------------------------------------ Google-Dienste im Speicher
  function blattMock(name) {
    const rows = [];
    let maxRows = 1000;
    const breite = () => rows.reduce((m, r) => Math.max(m, r.length), 0);
    const sh = {
      rows,
      getName: () => name,
      getLastRow: () => {
        for (let i = rows.length - 1; i >= 0; i--) if (rows[i] && rows[i].some(v => v !== '')) return i + 1;
        return 0;
      },
      getMaxRows: () => maxRows,
      getLastColumn: () => breite(),
      insertRowsAfter(nach, n) { maxRows += n; },
      getDataRange() {
        const n = sh.getLastRow(), b = breite();
        return {
          getDisplayValues: () => {
            const out = [];
            for (let i = 0; i < n; i++) {
              const r = rows[i] || [];
              out.push(Array.from({ length: b }, (_, j) => (r[j] == null ? '' : String(r[j]))));
            }
            return out.length ? out : [[]];
          }
        };
      },
      getRange(r, c, nr = 1, nc = 1) {
        const range = {
          clearContent() {
            for (let i = 0; i < nr; i++) if (rows[r - 1 + i]) for (let j = 0; j < nc; j++) rows[r - 1 + i][c - 1 + j] = '';
            return range;
          },
          setValues(vals) {
            for (let i = 0; i < nr; i++) {
              rows[r - 1 + i] = rows[r - 1 + i] || [];
              for (let j = 0; j < nc; j++) rows[r - 1 + i][c - 1 + j] = String(vals[i][j]);
            }
            return range;
          },
          getDisplayValues: () => Array.from({ length: nr }, (_, i) =>
            Array.from({ length: nc }, (_, j) => String(((rows[r - 1 + i] || [])[c - 1 + j]) ?? ''))),
          setNumberFormat: () => range,
          setFontWeight: () => range
        };
        return range;
      },
      deleteRows(start, n) { rows.splice(start - 1, n); maxRows -= n; },
      setFrozenRows() {}
    };
    return sh;
  }

  function b64zuBytes(s) { const t = atob(s); return Array.from(t, ch => ch.charCodeAt(0)); }
  function bytesZuB64(b) { let s = ''; for (const x of b) s += String.fromCharCode(x & 255); return btoa(s); }

  async function neu(opt) {
    opt = opt || {};
    const src = await quelleLaden();
    const sheets = {}, reihenfolge = [], props = {}, dateien = {}, cache = {};
    const mails = [], protokoll = [];
    const wetter = { tt: 3, rr: 0, ss: 0, ff: 8, rhein: 8, aus: false };
    let jetztMs = Date.parse('2026-12-01T08:00:00+01:00');

    const ss = {
      getId: () => 'SIM',
      getSheetByName: n => sheets[n] || null,
      insertSheet: n => { sheets[n] = blattMock(n); reihenfolge.push(n); return sheets[n]; },
      getSheets: () => reihenfolge.map(n => sheets[n]),
      deleteSheet: sh => { delete sheets[sh.getName()]; reihenfolge.splice(reihenfolge.indexOf(sh.getName()), 1); }
    };
    const blob = (bytes, typ, name) => ({ getBytes: () => bytes, getContentType: () => typ, getName: () => name });

    const dienste = {
      console: { log() {}, error: (...a) => console.error('[Simulator]', ...a), warn() {} },
      SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss },
      PropertiesService: {
        getScriptProperties: () => ({
          getProperty: k => (k in props ? props[k] : null),
          setProperty: (k, v) => { props[k] = String(v); },
          deleteProperty: k => { delete props[k]; }
        })
      },
      LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
      Utilities: {
        formatDate(d, tz, fmt) {
          const t = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d);
          const g = Object.fromEntries(t.map(p => [p.type, p.value]));
          return fmt.replace('yyyy', g.year).replace('MM', g.month).replace('dd', g.day)
            .replace('HH', g.hour).replace('mm', g.minute).replace('ss', g.second);
        },
        getUuid: () => (crypto.randomUUID ? crypto.randomUUID()
          : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => ((Math.random() * 16) | 0).toString(16))),
        base64Decode: b64zuBytes,
        base64Encode: bytesZuB64,
        newBlob: blob
      },
      DriveApp: {
        createFolder: () => ({ getId: () => 'ORDNER' }),
        getFolderById: () => ({
          createFile(b) { const id = 'DATEI' + Object.keys(dateien).length; dateien[id] = { blob: b }; return { getId: () => id }; }
        }),
        getFileById(id) {
          if (!dateien[id]) throw new Error('Datei fehlt');
          return { getBlob: () => dateien[id].blob, setTrashed() {} };
        }
      },
      MailApp: { sendEmail: (an, betreff, text) => mails.push({ an, betreff, text }) },
      CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; } }) },
      UrlFetchApp: {
        // Antworten von api.existenz.ch nachgebaut: Wetter und Rhein stellt der Simulator ein
        fetchAll: anfragen => anfragen.map(a => {
          const smn = /\/smn\//.test(a.url);
          const body = smn
            ? { payload: [{ par: 'tt', val: wetter.tt }, { par: 'rr', val: wetter.rr }, { par: 'ss', val: wetter.ss }, { par: 'ff', val: wetter.ff }] }
            : { payload: [{ loc: '2613', par: 'temperature', val: wetter.rhein }] };
          return { getResponseCode: () => (wetter.aus ? 500 : 200), getContentText: () => JSON.stringify(body) };
        })
      },
      Session: { getEffectiveUser: () => ({ getEmail: () => 'simulator@example.org' }) },
      ContentService: {
        MimeType: { JSON: 'json' },
        createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s })
      }
    };

    // Die .gs-Dateien in einer eigenen Funktion ausführen; die Dienste oben sind ihre «globalen» Objekte.
    const namen = Object.keys(dienste);
    const gas = new Function(...namen, src +
      '\n;return { doPost: doPost, einrichten: einrichten, uhrSetzen: function (f) { jetzt_ = f; } };')(...namen.map(n => dienste[n]));
    gas.uhrSetzen(() => new Date(jetztMs));
    gas.einrichten();

    function anfrage(obj, leise) {
      const antwort = JSON.parse(gas.doPost({ postData: { contents: JSON.stringify(obj) } }).getContent());
      if (leise) return antwort;
      protokoll.push({ zeit: m.jetztText(), aktion: obj.aktion, antwort });
      if (protokoll.length > 200) protokoll.shift();
      return antwort;
    }

    const m = {
      sheets, mails, protokoll, wetter, props,
      verzoegerung: 0,
      /** Zürcher Ortszeit, z. B. '2026-12-05T08:00'. */
      jetzt(lokal) { jetztMs = Date.parse(lokal.length === 16 ? lokal + ':00+01:00' : lokal + '+01:00'); },
      /** Abstand Simulator-Zeit zur echten Zeit (ms), für die Uhr der Spielseite. */
      uhrVersatz: () => jetztMs - Date.now(),
      jetztText() { return dienste.Utilities.formatDate(new Date(jetztMs), 'Europe/Zurich', 'yyyy-MM-dd HH:mm'); },
      /** Wetter und Rhein neu setzen (der Zwischenspeicher wird geleert). */
      wetterSetzen(w) { Object.assign(wetter, w); delete cache.umwelt; },
      /** Wie Advent.api: liefert die Antwort oder wirft { code, text, daten }. Als Spielerin. */
      api(aktion, daten) {
        const a = anfrage(Object.assign({ aktion, token: props.SPIELER_TOKEN }, daten || {}));
        if (m.nachAnfrage) setTimeout(() => m.nachAnfrage(aktion, a), 0);
        return new Promise((ok, nein) => setTimeout(() => (a.ok ? ok(a) : nein(a)), m.verzoegerung));
      },
      /** Als Spielerin, sofort und ohne Wartezeit (für den Simulator selbst). Liefert die Antwort, auch {ok:false}. */
      spieler(aktion, daten, leise) {
        return anfrage(Object.assign({ aktion, token: props.SPIELER_TOKEN }, daten || {}), leise);
      },
      /** Admin-Aktion, sofort. Wirft bei Fehler. */
      admin(aktion, daten) {
        const a = anfrage(Object.assign({ aktion, token: props.ADMIN_TOKEN, modus: 'echt' }, daten || {}), true);
        if (!a.ok) throw new Error(a.text || a.fehler);
        return a;
      },
      /** Blatt als Objekte (Kopfzeile = Schlüssel). */
      tabelle(name) {
        const [kopf, ...rest] = sheets[name].rows;
        return rest.filter(r => r && r.some(v => v !== '')).map(r => Object.fromEntries(kopf.map((k, i) => [k, r[i] ?? ''])));
      },
      /** Zeilen ans Blatt anhängen (Objekte mit Spaltenköpfen). */
      zeilen(name, objs) {
        const kopf = sheets[name].rows[0];
        objs.forEach(o => sheets[name].rows.push(kopf.map(k => (o[k] == null ? '' : String(o[k])))));
      }
    };

    m.zeilen('Ware', opt.ware || []);
    if (opt.konfiguration) m.admin('admin_generieren', { konfiguration: opt.konfiguration });
    return m;
  }

  /** Ware aus der Admin-Antwort «admin_ware» in Zeilen fürs Blatt umwandeln. */
  function wareAlsZeilen(liste) {
    return (liste || []).map(w => ({
      'ID': w.id, 'Titel': w.titel, 'Beschreibung': w.beschreibung, 'Illustration': w.illustration, 'Preis': w.preis,
      'Zustand': w.zustand, 'Sichtbar ab': w.ab, 'Aktion bis': w.bis, 'Bestand': w.bestand == null ? '' : w.bestand,
      'Inhalt-Art': w.inhaltArt, 'Inhalt': w.inhalt
    }));
  }

  window.SimMotor = { neu, wareAlsZeilen };
})();
