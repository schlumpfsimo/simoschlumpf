/*
 * auktion.js – gemeinsam für Gästeseite und Abendseite.
 * api(aktion, daten) spricht mit der Web-App. Ohne eingetragene Adresse läuft alles im
 * Demobetrieb: die echten Dateien aus gas/ laufen im Browser, Daten bleiben in localStorage.
 * Demo: Codes 10001 bis 10012 (Gäste), abend.html?t=DEMOADMIN, ?demo=neu setzt zurück.
 */
(function () {
  var URL_API = window.AUKTION_API || '';
  // Demobetrieb: ohne Web-App-Adresse, oder zum Ausprobieren mit ?demo in der Adresse
  var DEMO = !/^https:\/\//.test(URL_API) || /[?&]demo\b/.test(location.search);
  var DEMO_SCHLUESSEL = 'simothebys-demo-11';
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
      if (zustand.props && zustand.props.ADMIN_TOKEN) return gas;
      // Beispielbild für Los 1 (freigestellter Hocker)
      return fetch('demo/hocker.jpg').then(function (r) { return r.blob(); }).then(lesen).then(fassungen)
        .catch(function () { return null; })
        .then(function (b) { demoBefuellen(gas, zustand, b); speichern(); return gas; });
    });
    return demoBereit;
  }

  /** Platzhalter: 50 Bietkarten, zwölf davon mit Namen, neun Lose, drei schriftliche Gebote, zufällige Angaben. */
  function demoBefuellen(gas, zustand, bild) {
    gas.einrichten();
    zustand.props.ADMIN_TOKEN = 'DEMOADMIN';
    var namen = ['Gast A', 'Gast B', 'Gast C', 'Gast D', 'Gast E', 'Gast F', 'Gast G', 'Gast H', 'Gast I', 'Gast J', 'Gast K', 'Gast L'];
    namen.forEach(function (n, i) {
      gas.anhaengen_('Gaeste', { 'Bietnummer': String(i + 1), 'Vorname': 'Gast', 'Name': n.slice(5), 'Code': String(10001 + i), 'Abwesend': i === 8 || i === 10 ? 'ja' : '',
        'Antwort': i < 10 ? (i === 8 || i === 10 ? 'nicht' : 'komme') : '', 'Sprache': i === 4 ? 'en' : '', 'E-Mail': i < 11 ? 'gast' + (i + 1) + '@example.invalid' : '', 'Adresse': i < 10 ? 'Lorem 1, 4000 Basel' : '' });
    });
    gas.tabelleLeeren_();
    gas.kartenErzeugen();
    // Im Demobetrieb ist der Katalog offen (im Sheet steht anfangs «nein»)
    gas.verarbeiten_(JSON.stringify({ token: 'DEMOADMIN', aktion: 'admin_einstellung', was: 'katalog', an: true }));
    gas.tabelleLeeren_();
    // Schriftliche Höchstgebote (im Sheet trägt Simo sie ein)
    [['9', 1, 120], ['11', 1, 90], ['4', 3, 70]].forEach(function (g) {
      gas.anhaengen_('Gebote', { 'Bietnummer': g[0], 'Los': String(g[1]), 'Höchstgebot': String(g[2]), 'Erfasst': '' });
    });
    gas.tabelleLeeren_();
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
      var code = String(10001 + (i % 11) + 1);
      var los = { token: code, aktion: 'einliefern', art: l[0], titel: l[1], beschreibung: text };
      if (i === 0 && bild) { los.bild = bild.bild; los.vorschau = bild.vorschau; }
      gas.verarbeiten_(JSON.stringify(los));
      namen.forEach(function (n, j) {
        if (Math.random() < 0.35) return;
        var b = Math.round(l[2] * Math.exp((Math.random() - 0.5) * 1.2) / 5) * 5;
        gas.verarbeiten_(JSON.stringify({ token: String(10001 + j), aktion: 'schaetzen', nr: i + 1, betrag: Math.max(5, b) }));
      });
    });
  }

  /** Lose mit Übersetzung (Feld «ue» vom Server): titel, material, beschreibung in der Sprache sp zeigen,
   *  das Original bleibt in «orig». Ohne Übersetzung bleibt das Original. Geht durch alle verschachtelten Objekte. */
  var UE = ['titel', 'material', 'beschreibung'];
  function sprache() { return window.AUKTION_SPRACHE || (window.Sprache && window.Sprache.aktiv) || 'de'; }
  function lokalisieren(x, sp) {
    sp = sp || sprache();
    if (!x || typeof x !== 'object') return x;
    if (Array.isArray(x)) { x.forEach(function (y) { lokalisieren(y, sp); }); return x; }
    if (x.ue && typeof x.ue === 'object') {
      if (!x.orig) { x.orig = {}; UE.forEach(function (k) { if (k in x) x.orig[k] = x[k]; }); }
      var eigen = (x.sprache || 'de') === sp;
      UE.forEach(function (k) { if (k in x.orig) x[k] = eigen ? x.orig[k] : (x.ue[k] || x.orig[k]); });
    }
    Object.keys(x).forEach(function (k) { if (k !== 'ue' && k !== 'orig' && x[k] && typeof x[k] === 'object') lokalisieren(x[k], sp); });
    return x;
  }
  /** Ein Feld eines Loses in der Sprache sp, ohne das Objekt zu ändern. */
  function losText(l, k, sp) {
    if (!l) return '';
    var o = l.orig && k in l.orig ? l.orig[k] : l[k];
    if (!l.ue || (l.sprache || 'de') === sp) return o || '';
    return l.ue[k] || o || '';
  }

  function api(aktion, daten) {
    var body = Object.assign({ aktion: aktion, token: window.AUKTION_TOKEN || '' }, daten || {});
    if (DEMO) {
      return demoLaden().then(function (gas) {
        return new Promise(function (ok) { setTimeout(ok, 120); }).then(function () {
          var r = gas.verarbeiten_(JSON.stringify(body));
          if (!r.ok) throw r;
          return lokalisieren(JSON.parse(JSON.stringify(r)));
        });
      });
    }
    return fetch(URL_API, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body), redirect: 'follow'
    }).then(function (r) { return r.json(); }, function () {
      throw { ok: false, fehler: 'netz', text: 'Keine Verbindung. Bitte nochmals versuchen.' };
    }).then(function (r) { if (!r.ok) throw r; return lokalisieren(r); });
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

  /** Bilder nachladen, höchstens drei Anfragen gleichzeitig, im Speicher behalten. gross: volle Fassung. */
  var bilder = {}, warten = {}, schlange = [], laufend = 0;
  function bild(nr, gross) {
    var k = nr + (gross ? 'g' : 'k');
    if (bilder[k] != null) return Promise.resolve(bilder[k]);
    if (!warten[k]) warten[k] = new Promise(function (ok) { schlange.push({ nr: nr, gross: !!gross, k: k, ok: ok }); weiter(); });
    return warten[k];
  }
  function weiter() {
    while (laufend < 3 && schlange.length) {
      var a = schlange.shift();
      laufend++;
      (function (a) {
        api('bild', { nr: a.nr, gross: a.gross }).then(function (r) { bilder[a.k] = r.bild || ''; return bilder[a.k]; }, function () { return ''; })
          .then(function (u) { delete warten[a.k]; laufend--; a.ok(u); weiter(); });
      })(a);
    }
  }
  function bildVergessen(nr) { delete bilder[nr + 'g']; delete bilder[nr + 'k']; }
  function bildMerken(nr, gross, klein) { if (gross) bilder[nr + 'g'] = gross; if (klein) bilder[nr + 'k'] = klein; }

  /** Datei → Data-URL (JPEG, ungefähr 1600 px), Grundlage für Freistellen und Hochladen. */
  function lesen(datei) {
    return new Promise(function (ok, nein) {
      var url = URL.createObjectURL(datei), img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); ok(aufWeiss(img, 1600, 0.9)); };
      img.onerror = function () { URL.revokeObjectURL(url); nein({ text: 'Dieses Bild kann der Browser nicht lesen.' }); };
      img.src = url;
    });
  }

  function aufWeiss(img, max, q) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, f = Math.min(1, max / Math.max(w, h));
    var c = document.createElement('canvas');
    c.width = Math.round(w * f); c.height = Math.round(h * f);
    var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    var d = c.toDataURL('image/jpeg', q);
    while (d.length > 1800000 && q > 0.4) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
    return d;
  }

  /** Data-URL → { bild: 1200 px, vorschau: 480 px } zum Hochladen. */
  function fassungen(dataUrl) {
    return new Promise(function (ok, nein) {
      var img = new Image();
      img.onload = function () { ok({ bild: aufWeiss(img, 1200, 0.85), vorschau: aufWeiss(img, 480, 0.8) }); };
      img.onerror = function () { nein({ text: 'Bild unlesbar.' }); };
      img.src = dataUrl;
    });
  }

  /** Statuszeile unter einer Aktion (statt einer Einblendung, die etwas überdeckt). */
  function status(el, text, fehler) {
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('fehler', !!fehler);
  }

  window.Auktion = { api: api, lokalisieren: lokalisieren, losText: losText, chf: chf, zahl: zahl, schaetzungText: schaetzungText, esc: esc, bild: bild,
    bildVergessen: bildVergessen, bildMerken: bildMerken, lesen: lesen, fassungen: fassungen, status: status, demo: DEMO };
})();
