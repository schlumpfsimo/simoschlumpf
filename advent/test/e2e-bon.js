// Test der Bon-App bon/rubbellos/ (Rubbellose als Bons über die Bon-Post).
// - Seite lädt die Lose über die nachgebaute SimOil-API (Admin-Token), zeigt die Vorschau.
// - Test-Bon und Los-Bon werden an die (abgefangene) Bon-Post geschickt, nichts wird gedruckt.
// - Das Rendering des Macs wird nachgestellt (Chromium, 272 px, Schwelle 170) und Punkt für Punkt verglichen.
// - Ein «Foto» des Bons (mit zwei abgedeckten Feldern) wird im SimOil-Terminal eingelesen.
//   node advent/test/e2e-bon.js [ausgabeordner]
'use strict';
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const zlib = require('zlib');
const assert = require('assert/strict');
const { beispielUmgebung, starten } = require('./server');

const AUS = process.argv[2] || '.';
const REPO = path.join(__dirname, '..', '..');
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.css': 'text/css' };
const API = fs.readFileSync(path.join(REPO, 'advent', 'config.js'), 'utf8').match(/ADVENT_API = '([^']+)'/)[1];

/** Liest ein 1-Bit-Graustufen-PNG (wie es die App erzeugt) in ein Array 0 = schwarz, 1 = weiss. */
function pngLesen(dataUrl) {
  const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
  let p = 8, W, H, idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), typ = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (typ === 'IHDR') { W = d.readUInt32BE(0); H = d.readUInt32BE(4); assert.equal(d[8], 1, '1 Bit'); }
    if (typ === 'IDAT') idat.push(d);
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), bpr = W / 8, px = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px[y * W + x] = (raw[y * (bpr + 1) + 1 + (x >> 3)] >> (7 - (x & 7))) & 1;
  return { W, H, px };
}

(async () => {
  const u = beispielUmgebung();
  u.jetzt('2026-12-01T10:00:00');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 1000 } });
  const bons = [];
  await ctx.route('**/*', async route => {
    const url = route.request().url();
    if (url.startsWith(API)) {
      return route.fulfill({ contentType: 'application/json', body: u.kontext.doPost({ postData: { contents: route.request().postData() } }).getContent() });
    }
    if (url.includes('script.google.com')) {           // Bon-Post: abfangen, nichts drucken
      bons.push(JSON.parse(route.request().postData()));
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, id: 'test' + bons.length }) });
    }
    const p = new URL(url).pathname;
    let datei = path.join(REPO, decodeURIComponent(p));
    if (p.endsWith('/')) datei = path.join(datei, 'index.html');
    if (!datei.startsWith(REPO) || !fs.existsSync(datei)) return route.fulfill({ status: 404, body: 'fehlt' });
    route.fulfill({ contentType: TYPEN[path.extname(datei)] || 'application/octet-stream', body: fs.readFileSync(datei) });
  });
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  page.on('dialog', d => d.accept());

  // ---------- Startseite: Kachel vorhanden
  await page.goto('http://simoil.test/bon/');
  assert.ok(await page.locator('a.card[href="rubbellos/"]').count(), 'Kachel auf der Bon-Startseite');

  // ---------- App laden
  await page.goto(`http://simoil.test/bon/rubbellos/?t=${u.token('admin')}`);
  await page.waitForFunction(() => /Lose geladen/.test(document.getElementById('laden').textContent), null, { timeout: 15000 });
  assert.ok(!page.url().includes('t='), 'Token aus der Adresse entfernt');
  await page.waitForTimeout(500);
  assert.doesNotMatch(await page.textContent('#mass'), /passt nicht/);
  await page.screenshot({ path: path.join(AUS, 'bon-app.png'), fullPage: true });
  await page.locator('#bon').screenshot({ path: path.join(AUS, 'bon-vorschau.png') });
  // Los 3 anschauen
  await page.click('#vor'); await page.click('#vor');
  await page.waitForTimeout(400);
  await page.locator('#bon').screenshot({ path: path.join(AUS, 'bon-vorschau-3.png') });

  // ---------- Test-Bon und ein Los senden
  await page.click('#zurueck'); await page.click('#zurueck');
  await page.click('#test');
  await page.waitForFunction(() => /Gesendet/.test(document.getElementById('msg').textContent));
  await page.click('#eins');
  await page.waitForFunction(() => bons => true);
  await page.waitForTimeout(800);
  // Bon fürs Zusatzspiel am 24.
  await page.click('#spiel');
  await page.waitForFunction(() => /Gesendet/.test(document.getElementById('msg').textContent));
  await page.waitForTimeout(800);
  assert.equal(bons.length, 3);
  assert.equal(bons[2].titel, 'Rubbellos Nr. 24 Zusatzspiel');
  fs.writeFileSync(path.join(AUS, 'bon-zusatzspiel.png'), Buffer.from(bons[2].inhalt.match(/src="data:image\/png;base64,([^"]+)"/)[1], 'base64'));
  await page.click('#startbon');
  await page.waitForFunction(() => bons => true);
  await page.waitForTimeout(1200);
  assert.equal(bons.length, 4);
  assert.equal(bons[3].titel, 'Rubbellos Startbon');
  {
    const hoehe = src => { const b2 = Buffer.from(src.match(/src="data:image\/png;base64,([^"]+)"/)[1], 'base64'); return b2.readUInt32BE(20); };
    assert.equal(hoehe(bons[3].inhalt), hoehe(bons[1].inhalt), 'Startbon so lang wie ein Tagesbon');
  }
  fs.writeFileSync(path.join(AUS, 'bon-start.png'), Buffer.from(bons[3].inhalt.match(/src="data:image\/png;base64,([^"]+)"/)[1], 'base64'));
  assert.equal(bons[0].titel, 'Rubbellos Test-Bon Nr. 1');
  assert.equal(bons[0].key.startsWith('web_'), true);
  const protokoll = await page.evaluate(() => JSON.parse(localStorage.getItem('bon.protokoll') || '{}').eintraege?.length || 0);
  assert.ok(protokoll >= 2, 'im Druckprotokoll eingetragen');

  // ---------- Rendering des Macs nachstellen: 272 px, Faktor 2,117647, Schwelle 170
  for (const [i, b] of bons.entries()) {
    const src = b.inhalt.match(/src="([^"]+)"/)[1];
    const soll = pngLesen(src);
    assert.equal(soll.W, 576);
    assert.equal(soll.H % 36, 0, 'Höhe ein Vielfaches von 36');
    const mac = await browser.newContext({ viewport: { width: 272, height: 800 }, deviceScaleFactor: 2.117647 });
    const m = await mac.newPage();
    await m.setContent(`<html><body style="margin:0;background:#fff">${b.inhalt}</body></html>`);
    await m.waitForTimeout(200);
    const bild = await m.locator('img').screenshot();
    await mac.close();
    // Bild in Graustufen lesen (über eine Seite mit Leinwand) und mit der Schwelle vergleichen
    const p2 = await browser.newPage();
    const ist = await p2.evaluate(async b64 => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, px = [];
      for (let i = 0; i < d.length; i += 4) px.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2] < 170 ? 0 : 1);
      return { W: c.width, H: c.height, px };
    }, bild.toString('base64'));
    await p2.close();
    assert.equal(ist.W, soll.W, 'Breite 576 Punkte');
    assert.ok(Math.abs(ist.H - soll.H) <= 1, `Höhe ${ist.H} statt ${soll.H}`);
    let diff = 0;
    for (let y = 0; y < Math.min(ist.H, soll.H); y++) for (let x = 0; x < 576; x++) if (ist.px[y * 576 + x] !== soll.px[y * 576 + x]) diff++;
    console.log(`Bon ${i + 1}: ${soll.W} × ${soll.H} Punkte (${(soll.H / 8).toFixed(0)} mm), abweichende Punkte nach Mac-Rendering: ${diff}`);
    assert.ok(diff < 200, 'Rendering weicht zu stark ab: ' + diff);
    fs.writeFileSync(path.join(AUS, `bon-${i + 1}.png`), Buffer.from(src.split(',')[1], 'base64'));
  }

  // ---------- «Foto» des Los-Bons: Felder 2 und 4 mit grauem Kleber abgedeckt, im Terminal einlesen
  const { server, port } = await starten(u);
  const f1 = u.felder(1);
  const fotoSeite = await browser.newPage({ viewport: { width: 700, height: 2600 }, deviceScaleFactor: 2 });
  const losSrc = bons[1].inhalt.match(/src="([^"]+)"/)[1];
  const soll = pngLesen(losSrc);
  // Lage der Felder auf dem Bon finden: Zeilen mit dem dicken Rahmen rechts
  await fotoSeite.setContent(`<html><body style="margin:0;background:#8a7a68;padding:40px">
    <div style="position:relative;width:576px;transform:rotate(-4deg);background:#fff;padding:30px 0">
      <img id="b" src="${losSrc}" style="display:block;width:576px;image-rendering:pixelated">
    </div></body></html>`);
  // Felder suchen: schwarze Rahmen rechts (Spalte x=570) von oben nach unten
  const spalte = [];
  for (let y = 0; y < soll.H; y++) spalte.push(soll.px[y * 576 + 572] === 0);
  // Rubbelfelder: schwarze Abschnitte von genau Feldhöhe + 2 × Rahmen (17,5 mm + 10 Punkte = 150 Punkte)
  const kasten = [];
  for (let y = 1; y < soll.H; y++) if (spalte[y] && !spalte[y - 1]) {
    let l = 0; while (spalte[y + l]) l++;
    if (l >= 140 && l <= 160 && y > 330) kasten.push(y);   // unterhalb des Kopfs mit dem Strahlenkranz
  }
  kasten.splice(0, kasten.length - 4);   // die letzten vier sind die Rubbelfelder (davor z. B. der «So geht's»-Kasten)
  assert.equal(kasten.length, 4, 'vier Rubbelfelder gefunden');
  await fotoSeite.evaluate(({ kasten, fh }) => {
    for (const i of [1, 3]) {
      const d = document.createElement('div');
      Object.assign(d.style, { position: 'absolute', right: '0px', top: (30 + kasten[i]) + 'px', width: '300px', height: (fh + 12) + 'px',
        background: 'linear-gradient(135deg,#9a9a9a,#c8c8c8 40%,#8d8d8d)', borderRadius: '8px' });
      document.querySelector('div').append(d);
    }
  }, { kasten, fh: 140 });
  const foto = path.join(AUS, 'bon-foto.jpg');
  await fotoSeite.screenshot({ path: foto, type: 'jpeg', quality: 80 });
  await fotoSeite.close();

  const handy = await browser.newContext(devices['iPhone 13']);
  const h = await handy.newPage();
  await h.goto(`http://localhost:${port}/advent/`);
  await h.evaluate(p => localStorage.setItem('advent.api', `http://localhost:${p}/api`), port);
  await h.goto(`http://localhost:${port}/advent/?t=${u.token('test')}#/terminal`);
  await h.waitForSelector('#foto-kamera', { state: 'attached' });
  await h.setInputFiles('#foto-kamera', foto);
  await h.waitForSelector('.code', { timeout: 30000 });
  await h.waitForTimeout(400);
  const erkannt = await h.$$eval('.code', n => n.map(x => x.firstChild.textContent).sort());
  assert.deepEqual(erkannt, [f1[0].kuerzel, f1[2].kuerzel].sort(), 'Felder 1 und 3 vom Bon-Foto erkannt: ' + erkannt);
  console.log('Bon-Foto im Terminal erkannt:', erkannt.join(', '));

  // ---------- Drei freie Felder (nur Feld 4 abgedeckt): alle drei müssen erkannt werden, Warnung «zu viele»
  const fs3 = await browser.newPage({ viewport: { width: 700, height: 2600 }, deviceScaleFactor: 2 });
  await fs3.setContent(`<html><body style="margin:0;background:#8a7a68;padding:40px">
    <div style="position:relative;width:576px;transform:rotate(5deg);background:#fff;padding:30px 0">
      <img src="${losSrc}" style="display:block;width:576px;image-rendering:pixelated">
      <div style="position:absolute;right:0;top:${30 + kasten[3]}px;width:300px;height:152px;background:linear-gradient(135deg,#9a9a9a,#c8c8c8 40%,#8d8d8d);border-radius:8px"></div>
      <div style="position:absolute;left:0;top:${30 + kasten[1] - 40}px;width:576px;height:220px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(40,30,20,.35))"></div>
    </div></body></html>`);
  const foto3 = path.join(AUS, 'bon-foto-drei.jpg');
  await fs3.screenshot({ path: foto3, type: 'jpeg', quality: 75 });
  await fs3.close();
  await h.goto(`http://localhost:${port}/advent/?x=3#/terminal`);
  await h.waitForSelector('#foto-kamera', { state: 'attached' });
  await h.setInputFiles('#foto-kamera', foto3);
  await h.waitForFunction(() => document.querySelectorAll('.code').length >= 1, null, { timeout: 30000 });
  await h.waitForTimeout(400);
  const drei = await h.$$eval('.code', n => n.map(x => x.firstChild.textContent).sort());
  assert.deepEqual(drei, [f1[0].kuerzel, f1[1].kuerzel, f1[2].kuerzel].sort(), 'drei freie Felder erkannt: ' + drei);
  assert.match(await h.textContent('.display'), /ZU VIELE/);
  console.log('Drei freie Felder (eines im Schatten): alle erkannt, Warnung «zu viele»');

  // ---------- Test-Bon: alle vier QR-Grössen (3–6 Punkte) erkennbar?
  const testSrc = bons[0].inhalt.match(/src="([^"]+)"/)[1];
  const fs2 = await browser.newPage({ viewport: { width: 700, height: 2600 }, deviceScaleFactor: 2 });
  await fs2.setContent(`<html><body style="margin:0;background:#8a7a68;padding:40px"><img src="${testSrc}" style="display:block;width:576px;transform:rotate(3deg);background:#fff;padding:20px"></body></html>`);
  const foto2 = path.join(AUS, 'bon-test-foto.jpg');
  await fs2.screenshot({ path: foto2, type: 'jpeg', quality: 80 });
  await fs2.close();
  await h.goto(`http://localhost:${port}/advent/?x=2#/terminal`);
  await h.waitForSelector('#foto-kamera', { state: 'attached' });
  await h.setInputFiles('#foto-kamera', foto2);
  await h.waitForFunction(() => document.querySelectorAll('.code').length >= 4, null, { timeout: 30000 });
  console.log('Test-Bon: alle vier QR-Grössen erkannt');

  assert.deepEqual(fehler, [], 'Browserfehler');
  console.log('E2E Bon: in Ordnung');
  await browser.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
