/**
 * beleg.js – Doppelbeleg beim Zuschlag für den Bondrucker (80 mm).
 *
 * Beleg 1 «Käufer:in»: mit TWINT-QR, zum Bezahlen. Beleg 2 «Objekt»: bleibt beim Los, zum Abholen.
 * Jeder Beleg ist eine eigene Druckseite, damit der Drucker dazwischen schneidet.
 * Gedruckt wird über einen unsichtbaren Rahmen. Ohne Dialog nur, wenn Chrome mit
 * --kiosk-printing läuft und der Bondrucker Standarddrucker ist.
 */
(function () {
  var TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  // Beleg in der Sprache der kaufenden Person
  var EN = {
    'Beleg Käufer:in': 'Buyer receipt', 'Beleg Objekt': 'Lot receipt', 'Los': 'Lot', 'Zuschlag': 'Hammer price',
    'Käufer:in': 'Buyer', 'Eingeliefert': 'Consigned by', 'Zeit': 'Time', 'Bezahlen mit TWINT': 'Pay with TWINT',
    'eingeben,': 'enter amount,', 'Mitteilung': 'message', 'bezahlt': 'paid', 'abgeholt': 'collected', 'Auktion 29 in Basel': 'Auction 29 in Basel'
  };
  var sp = 'de';
  function t(s) {
    if (window.Sprache) { var x = window.Sprache.T(s, sp); if (x !== s || sp !== 'en') return x; }
    return sp === 'en' && EN[s] ? EN[s] : s;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function zahl(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’'); }
  function zeit(d) {
    if (sp === 'en') return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    return TAGE[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + ', ' +
      d.getHours() + '.' + String(d.getMinutes()).padStart(2, '0') + ' Uhr';
  }

  function qrBlock(twint) {
    if (twint && twint.text && window.qrcode) {
      var qr = qrcode(0, 'M'); qr.addData(twint.text); qr.make();
      return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    }
    if (twint && twint.bild) return '<img alt="" src="' + twint.bild + '">';
    return '<div class="ohneqr">TWINT-QR fehlt</div>';
  }

  function kopf(art, d) {
    var thema = window.Sprache ? window.Sprache.text('Thema', sp) : '';
    return '<div class="marke"><img src="logo/simothebys-schwarz.svg" alt="SIMOTHEBY\'S"></div><div class="ort">' + t('Auktion 29 in Basel') + '</div>' +
      (thema ? '<div class="thema">' + esc(thema) + '</div>' : '') +
      '<div class="art">' + t(art) + '</div>' +
      '<div class="losnr">' + t('Los') + ' ' + esc(d.nr) + '</div><div class="titel">' + esc(d.titel) + '</div>' +
      '<table>' +
      '<tr><td>' + t('Zuschlag') + '</td><td class="b">CHF ' + zahl(d.preis) + '.–</td></tr>' +
      '<tr><td>' + t('Käufer:in') + '</td><td>' + (sp === 'en' ? 'No. ' : 'Nr. ') + esc(d.bieter) + (d.name ? '<br>' + esc(d.name) : '') + '</td></tr>' +
      (d.einlieferer ? '<tr><td>' + t('Eingeliefert') + '</td><td>' + esc(d.einlieferer) + '</td></tr>' : '') +
      '<tr><td>' + t('Zeit') + '</td><td>' + esc(d.zeit) + '</td></tr></table>';
  }

  /** Das HTML beider Belege. d: { nr, titel, preis, bieter, name, einlieferer, twint, abholung, zahlung } */
  function html(d) {
    sp = d.sprache === 'en' ? 'en' : 'de';
    d = Object.assign({}, d, { zeit: d.zeit || zeit(new Date()) });
    var basis = location.href.replace(/[^/]*([?#].*)?$/, '');
    var kaeufer = '<section class="beleg">' + kopf('Beleg Käufer:in', d) +
      '<div class="zahlen"><div class="zt">' + t('Bezahlen mit TWINT') + '</div><div class="qr">' + qrBlock(d.twint) + '</div>' +
      (sp === 'en' ? '<div>Enter CHF ' + zahl(d.preis) + '.–,<br>message «Lot ' + esc(d.nr) + '».</div></div>'
        : '<div>Betrag CHF ' + zahl(d.preis) + '.– eingeben,<br>Mitteilung «Los ' + esc(d.nr) + '».</div></div>') +
      (d.zahlung ? '<p>' + esc(d.zahlung) + '</p>' : '') +
      (d.abholung ? '<p>' + esc(d.abholung) + '</p>' : '') + '</section>';
    var objekt = '<section class="beleg">' + kopf('Beleg Objekt', d) +
      '<div class="haken"><span><i></i>' + t('bezahlt') + '</span><span><i></i>' + t('abgeholt') + '</span></div>' +
      '<div class="gross">' + esc(d.nr) + '</div></section>';
    return '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><base href="' + esc(basis) + '">' +
      '<style>' +
      '@font-face{font-family:"Inter";font-weight:500;src:url(schrift/inter-latin-500-normal.woff2) format("woff2")}' +
      '@font-face{font-family:"Noto Serif Display";font-weight:400;src:url(schrift/noto-serif-display-latin-400-normal.woff2) format("woff2")}' +
      '@page{margin:0}' +
      '*{box-sizing:border-box;margin:0;padding:0}' +
      'body{font-family:Inter,Arial,sans-serif;font-weight:500;color:#000;background:#fff;font-size:12.5px;line-height:1.35;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.beleg{width:72mm;margin:0 auto;padding:4mm 0 8mm;break-after:page;page-break-after:always}' +
      '.beleg:last-child{break-after:auto;page-break-after:auto}' +
      '.marke{text-align:center}.marke img{width:56mm;height:auto;display:inline-block}' +
      '.thema{text-align:center;font-family:"Noto Serif Display",Georgia,serif;font-size:16px;margin-top:1.5mm}' +
      '.ort{text-align:center;font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin-top:1mm}' +
      '.art{margin:4mm 0 3mm;padding:1.2mm 0;border-top:1px solid #000;border-bottom:1px solid #000;text-align:center;letter-spacing:.14em;text-transform:uppercase;font-size:11px}' +
      '.losnr{font-size:15px}.titel{font-size:15px;margin-bottom:3mm;overflow-wrap:anywhere}' +
      'table{width:100%;border-collapse:collapse}td{padding:.6mm 0;vertical-align:top}td:first-child{width:26mm;font-size:11px;letter-spacing:.06em;text-transform:uppercase;padding-top:1mm}' +
      'td.b{font-size:17px}' +
      '.zahlen{margin:4mm 0 3mm;padding-top:3mm;border-top:1px dashed #000;text-align:center}' +
      '.zt{letter-spacing:.14em;text-transform:uppercase;font-size:11px;margin-bottom:2mm}' +
      '.qr{width:40mm;margin:0 auto 2mm}.qr svg,.qr img{width:100%;height:auto;display:block}' +
      '.ohneqr{border:1px solid #000;padding:6mm 0}' +
      'p{margin-top:2mm;font-size:11.5px}' +
      '.haken{display:flex;gap:8mm;margin-top:4mm}.haken i{display:inline-block;width:4mm;height:4mm;border:1px solid #000;margin-right:2mm;vertical-align:-.6mm}' +
      '.gross{font-family:"Noto Serif Display",Georgia,serif;font-size:72px;line-height:1;text-align:center;margin-top:4mm}' +
      '</style></head><body>' + kaeufer + objekt + '</body></html>';
  }

  var rahmen = null;
  /** Druckt beide Belege. Gibt ein Promise zurück, das nach dem Auslösen erfüllt ist. */
  function drucken(d) {
    if (rahmen) rahmen.remove();
    rahmen = document.createElement('iframe');
    rahmen.setAttribute('aria-hidden', 'true');
    rahmen.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0;visibility:hidden';
    document.body.appendChild(rahmen);
    var doc = rahmen.contentDocument;
    doc.open(); doc.write(html(d)); doc.close();
    var w = rahmen.contentWindow;
    var bilder = Array.prototype.map.call(doc.images, function (i) {
      return i.complete ? null : new Promise(function (ok) { i.onload = i.onerror = ok; });
    }).filter(Boolean);
    var schriften = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    return Promise.all(bilder.concat([schriften])).then(function () {
      w.focus(); w.print();
    });
  }

  /**
   * Liest ein hochgeladenes TWINT-QR-Bild. Kann der Browser QR-Codes lesen (Chrome auf dem Mac),
   * kommt der Inhalt als Text zurück und wird beim Druck scharf neu gezeichnet.
   * Sonst das Bild, verkleinert und schwarz-weiss für den Thermodruck.
   */
  function qrLesen(datei) {
    return new Promise(function (ok, nein) {
      var r = new FileReader();
      r.onload = function () { ok(r.result); };
      r.onerror = function () { nein({ text: 'Das Bild konnte nicht gelesen werden.' }); };
      r.readAsDataURL(datei);
    }).then(function (url) {
      return new Promise(function (ok, nein) {
        var img = new Image();
        img.onload = function () { ok(img); };
        img.onerror = function () { nein({ text: 'Das Bild konnte nicht gelesen werden.' }); };
        img.src = url;
      });
    }).then(function (img) {
      var lesen = ('BarcodeDetector' in window)
        ? new window.BarcodeDetector({ formats: ['qr_code'] }).detect(img).then(function (c) { return c[0] && c[0].rawValue; }, function () { return null; })
        : Promise.resolve(null);
      return lesen.then(function (text) {
        if (text) return { text: text };
        var s = Math.min(1, 600 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        var x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(img, 0, 0, c.width, c.height);
        var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
        for (var i = 0; i < p.length; i += 4) {
          var v = (p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) < 140 ? 0 : 255;
          p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255;
        }
        x.putImageData(d, 0, 0);
        return { bild: c.toDataURL('image/png') };
      });
    });
  }

  window.Beleg = { html: html, drucken: drucken, qrLesen: qrLesen };
})();
