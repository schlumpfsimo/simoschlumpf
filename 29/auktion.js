/*
 * auktion.js – gemeinsam für Gästeseite und Abendseite.
 * api(aktion, daten) spricht mit der Web-App. Ohne eingetragene Adresse läuft alles im
 * Demobetrieb: die echten Dateien aus gas/ laufen im Browser, Daten bleiben in localStorage.
 * Demo: ?g=DEMO01 bis DEMO12 (Gäste), abend.html?t=DEMOADMIN, ?demo=neu setzt zurück.
 */
(function () {
  var URL_API = window.AUKTION_API || '';
  var DEMO = !/^https:\/\//.test(URL_API);
  var DEMO_SCHLUESSEL = 'simothebys-demo-1';
  var demoBereit = null;

  function demoLaden() {
    if (demoBereit) return demoBereit;
    demoBereit = Promise.all(GasMock.DATEIEN.map(function (n) {
      return fetch('gas/' + n + '.gs', { cache: 'no-cache' }).then(function (r) { return r.text(); });
    })).then(function (quellen) {
      var zustand = {};
      if (!/demo=neu/.test(location.search)) {
        try { zustand = JSON.parse(localStorage.getItem(DEMO_SCHLUESSEL) || '{}'); } catch (x) { zustand = {}; }
      }
      var speichern = function () {
        try { localStorage.setItem(DEMO_SCHLUESSEL, JSON.stringify(zustand)); } catch (x) { /* voll */ }
      };
      var gas = GasMock.laden(quellen, zustand, speichern);
      if (!zustand.props || !zustand.props.ADMIN_TOKEN) demoBefuellen(gas, zustand);
      speichern();
      return gas;
    });
    return demoBereit;
  }

  /** Platzhalter: zwölf Gäste, neun Lose, zufällige Angaben. */
  function demoBefuellen(gas, zustand) {
    gas.einrichten();
    zustand.props.ADMIN_TOKEN = 'DEMOADMIN';
    var namen = ['Gast A', 'Gast B', 'Gast C', 'Gast D', 'Gast E', 'Gast F', 'Gast G', 'Gast H', 'Gast I', 'Gast J', 'Gast K', 'Gast L'];
    namen.forEach(function (n, i) {
      gas.anhaengen_('Gaeste', { 'Name': n, 'Code': 'DEMO' + (i < 9 ? '0' : '') + (i + 1) });
    });
    gas.tabelleLeeren_();
    gas.codesErzeugen();
    var lose = [
      ['Objekt', 'Lorem ipsum dolor sit amet', 60],
      ['Dienstleistung', 'Consectetur adipiscing elit', 120],
      ['Performance', 'Sed do eiusmod tempor', 40],
      ['Objekt', 'Incididunt ut labore', 25],
      ['Dienstleistung', 'Et dolore magna aliqua', 200],
      ['Performance', 'Ut enim ad minim veniam', 80],
      ['Objekt', 'Quis nostrud exercitation', 15],
      ['Dienstleistung', 'Ullamco laboris nisi', 300],
      ['Performance', 'Duis aute irure dolor', 50]
    ];
    var text = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\n\nUt enim ad minim veniam, quis nostrud exercitation.';
    lose.forEach(function (l, i) {
      var code = 'DEMO' + ('0' + ((i % 11) + 2)).slice(-2);
      gas.verarbeiten_(JSON.stringify({ token: code, aktion: 'einliefern', art: l[0], titel: l[1], beschreibung: text }));
      namen.forEach(function (n, j) {
        if (Math.random() < 0.35) return;
        var b = Math.round(l[2] * Math.exp((Math.random() - 0.5) * 1.2) / 5) * 5;
        gas.verarbeiten_(JSON.stringify({ token: 'DEMO' + (j < 9 ? '0' : '') + (j + 1), aktion: 'schaetzen', nr: i + 1, betrag: Math.max(5, b) }));
      });
    });
  }

  function api(aktion, daten) {
    var body = Object.assign({ aktion: aktion, token: window.AUKTION_TOKEN || '' }, daten || {});
    if (DEMO) {
      return demoLaden().then(function (gas) {
        return new Promise(function (ok) { setTimeout(ok, 120); }).then(function () {
          var r = gas.verarbeiten_(JSON.stringify(body));
          if (!r.ok) throw r;
          return JSON.parse(JSON.stringify(r));
        });
      });
    }
    return fetch(URL_API, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body), redirect: 'follow'
    }).then(function (r) { return r.json(); }, function () {
      throw { ok: false, fehler: 'netz', text: 'Keine Verbindung. Bitte nochmals versuchen.' };
    }).then(function (r) { if (!r.ok) throw r; return r; });
  }

  /** 1250 → «CHF 1'250.–» */
  function chf(n, ohneStrich) {
    var s = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
    return 'CHF ' + s + (ohneStrich ? '' : '.–');
  }
  function zahl(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’'); }

  function schaetzungText(s) {
    if (!s || !s.von) return 'Schätzung folgt';
    return 'Schätzung CHF ' + zahl(s.von) + '–' + zahl(s.bis);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /** Bilder einzeln nachladen, im Speicher behalten. */
  var bilder = {}, warten = {};
  function bild(nr) {
    if (bilder[nr]) return Promise.resolve(bilder[nr]);
    if (!warten[nr]) warten[nr] = api('bild', { nr: nr }).then(function (r) { bilder[nr] = r.bild; delete warten[nr]; return r.bild; },
      function () { delete warten[nr]; return ''; });
    return warten[nr];
  }
  function bildVergessen(nr) { delete bilder[nr]; }

  /** Datei → JPEG-Data-URL, längste Seite höchstens 1200 px. */
  function verkleinern(datei) {
    return new Promise(function (ok, nein) {
      var url = URL.createObjectURL(datei), img = new Image();
      img.onload = function () {
        var max = 1200, w = img.naturalWidth, h = img.naturalHeight, f = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.round(w * f); c.height = Math.round(h * f);
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        var q = 0.85, d = c.toDataURL('image/jpeg', q);
        while (d.length > 1400000 && q > 0.4) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
        ok(d);
      };
      img.onerror = function () { URL.revokeObjectURL(url); nein({ text: 'Dieses Bild kann der Browser nicht lesen.' }); };
      img.src = url;
    });
  }

  var meldungTimer;
  function meldung(text) {
    var m = document.querySelector('.meldung');
    if (!m) { m = document.createElement('div'); m.className = 'meldung'; document.body.appendChild(m); }
    m.textContent = text; m.classList.add('an');
    clearTimeout(meldungTimer);
    meldungTimer = setTimeout(function () { m.classList.remove('an'); }, 3200);
  }

  window.Auktion = { api: api, chf: chf, zahl: zahl, schaetzungText: schaetzungText, esc: esc, bild: bild,
    bildVergessen: bildVergessen, verkleinern: verkleinern, meldung: meldung, demo: DEMO };
})();
