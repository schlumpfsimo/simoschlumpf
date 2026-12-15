/*
 * freistellen.js – stellt ein Objekt im Foto frei, direkt im Browser.
 * Das Foto verlässt das Gerät nicht. Beim ersten Mal lädt der Browser das Modell (RMBG-1.4, rund 44 MB)
 * von huggingface.co und die Bibliothek von cdn.jsdelivr.net; danach liegt beides im Browser-Cache.
 * Ergebnis: JPEG auf Weiss, auf das Objekt zugeschnitten, mit Rand.
 */
(function () {
  var BIBLIOTHEK = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
  var bereit = null;

  function laden(fortschritt) {
    if (bereit) return bereit;
    bereit = import(BIBLIOTHEK).then(function (t) {
      t.env.allowLocalModels = false;
      var geladen = {};
      return t.pipeline('background-removal', 'briaai/RMBG-1.4', {
        dtype: 'q8',
        progress_callback: function (p) {
          if (p.status === 'progress' && p.total > 1e6) {
            geladen[p.file] = [p.loaded, p.total];
            var a = 0, b = 0;
            Object.keys(geladen).forEach(function (k) { a += geladen[k][0]; b += geladen[k][1]; });
            if (fortschritt) fortschritt(a / b);
          }
        }
      });
    });
    bereit.catch(function () { bereit = null; });
    return bereit;
  }

  /** dataUrl (JPEG) → Promise<dataUrl JPEG freigestellt> */
  function freistellen(dataUrl, fortschritt) {
    return laden(fortschritt).then(function (seg) {
      if (fortschritt) fortschritt(1, 'rechnet');
      return seg(dataUrl);
    }).then(function (aus) {
      var bild = Array.isArray(aus) ? aus[0] : aus;
      var quelle = bild.toCanvas();
      var w = quelle.width, h = quelle.height;
      var qg = quelle.getContext('2d');
      var daten = qg.getImageData(0, 0, w, h), px = daten.data;
      sauberMachen(px, w, h);
      qg.putImageData(daten, 0, 0);
      // Begrenzung des Objekts
      var x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        if (px[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0 || (x1 - x0) * (y1 - y0) < w * h * 0.005) throw { text: 'Kein Objekt gefunden.' };
      var bw = x1 - x0 + 1, bh = y1 - y0 + 1, rand = Math.round(Math.max(bw, bh) * 0.12);
      // Hochformat 4:5 wie im Katalog, Objekt mittig, unten etwas mehr Luft
      var cw = Math.max(bw + 2 * rand, Math.round((bh + 2 * rand) * 0.8)), ch = Math.round(cw * 1.25);
      if (ch < bh + 2 * rand) { ch = bh + 2 * rand; cw = Math.round(ch * 0.8); }
      var c = document.createElement('canvas');
      var f = Math.min(1, 1200 / Math.max(cw, ch));
      c.width = Math.round(cw * f); c.height = Math.round(ch * f);
      var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      var dx = (cw - bw) / 2, dy = (ch - bh) / 2;
      g.drawImage(quelle, x0, y0, bw, bh, dx * f, dy * f, bw * f, bh * f);
      return c.toDataURL('image/jpeg', 0.88);
    });
  }

  /**
   * Halbtransparentes ausblenden und nur das grösste zusammenhängende Teil behalten, dazu weitere
   * Teile ab einem Fünftel seiner Grösse, die den Bildrand nicht berühren. Entfernt Reste des Hintergrunds.
   */
  function sauberMachen(px, w, h) {
    var i, n = w * h;
    for (i = 0; i < n; i++) {
      var a = px[i * 4 + 3];
      px[i * 4 + 3] = a < 90 ? 0 : a > 170 ? 255 : Math.round((a - 90) / 80 * 255);
    }
    // Zusammenhang auf einem groben Raster (4 px) bestimmen
    var r = 4, gw = Math.ceil(w / r), gh = Math.ceil(h / r), grob = new Uint8Array(gw * gh);
    for (var y = 0; y < h; y += r) for (var x = 0; x < w; x += r) if (px[(y * w + x) * 4 + 3] > 128) grob[(y / r) * gw + x / r] = 1;
    var marke = new Int32Array(gw * gh), groessen = [0], rand = [false], stapel = [];
    for (i = 0; i < gw * gh; i++) {
      if (!grob[i] || marke[i]) continue;
      var id = groessen.length, zahl = 0, amRand = false;
      marke[i] = id; stapel.push(i);
      while (stapel.length) {
        var k = stapel.pop(), kx = k % gw, ky = (k - kx) / gw; zahl++;
        if (kx === 0 || ky === 0 || kx === gw - 1 || ky === gh - 1) amRand = true;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var nx = kx + dx, ny = ky + dy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
          var m = ny * gw + nx;
          if (grob[m] && !marke[m]) { marke[m] = id; stapel.push(m); }
        }
      }
      groessen.push(zahl); rand.push(amRand);
    }
    var max = Math.max.apply(null, groessen);
    if (!max) return;
    // Das grösste Teil bleibt immer; weitere nur, wenn sie gross genug sind und den Bildrand nicht berühren
    var behalten = groessen.map(function (g, k) { return g === max || (g >= max * 0.2 && !rand[k]); });
    behalten[0] = false;
    // Pixel ausserhalb behaltener Teile (mit einem Rasterfeld Rand) löschen
    for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) {
      var j = (y2 * w + x2) * 4;
      if (!px[j + 3]) continue;
      var gx = Math.floor(x2 / r), gy = Math.floor(y2 / r), ok = false;
      for (var ey = -1; ey <= 1 && !ok; ey++) for (var ex = -1; ex <= 1 && !ok; ex++) {
        var ax = gx + ex, ay = gy + ey;
        if (ax >= 0 && ay >= 0 && ax < gw && ay < gh && behalten[marke[ay * gw + ax]]) ok = true;
      }
      if (!ok) px[j + 3] = 0;
    }
  }

  window.Freistellen = { freistellen: freistellen, laden: laden };
})();
