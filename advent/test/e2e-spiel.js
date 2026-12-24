// Spiel hinter dem Türchen 24: Türchen → Fall lösen → Extralos rubbeln → Regal.   node advent/test/e2e-spiel.js <ordner>
'use strict';
const path = require('path'), assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const { starten } = require('./server');
const AUS = process.argv[2] || '.';
(async () => {
  const { server, u, port } = await starten();
  u.als('admin', 'admin_einstellungen', { werte: { Testdatum: '2026-12-24' } });
  u.kontext.einstellungSetzen_('Extralos Botschaft', 'Testbotschaft');   // wie eine Zeile von Hand im Blatt «Einstellungen»
  u.als('admin', 'admin_buchen', { modus: 'test', betrag: 1115 });
  const b = await chromium.launch(), basis = `http://localhost:${port}/advent/`;
  for (const geraet of ['iPhone 13', 'Pixel 7']) for (const alt of [true, false]) {
    const ctx = await b.newContext({ ...devices[geraet] }), p = await ctx.newPage(), fehler = [];
    p.on('pageerror', e => fehler.push(e.message));
    p.on('response', r => { if (r.status() >= 400) fehler.push(r.status() + ' ' + r.url()); });
    await p.addInitScript(a => localStorage.setItem('advent.api', a), `http://localhost:${port}/api`);
    let alterServer = alt;     // Server ohne die Aktion «extralos» (noch nicht neu bereitgestellt)
    await p.route('**/api', r => alterServer && /"extralos"/.test(r.request().postData() || '')
      ? r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"ok":false,"fehler":"aktion","text":"Unbekannte Aktion"}' }) : r.continue());
    await p.goto(basis + '?t=' + u.token('test'));   // ohne Bon: von der Tankstelle aus
    const knopf = p.locator('.laden .tuer'); await knopf.waitFor(); await p.waitForTimeout(1200);
    await p.screenshot({ path: path.join(AUS, geraet.slice(0, 2) + '-start.png') }); assert.equal(await p.getByText('Türchen').count(), 0);
const tipp = async (sel, n) => { const l = p.locator(sel); await l.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => l.evaluate(e => e.scrollIntoView({ block: 'center' }))); await p.waitForTimeout(150); const m = await l.boundingBox(); for (let i = 0; i < n; i++) { await p.touchscreen.tap(m.x + m.width / 2, m.y + m.height / 2); await p.waitForTimeout(120); } };
    if (alt) for (const [a, z] of [[0, 6], [1, 4], [3, 4], [2, 3]]) {      // falsche Klopfzeichen öffnen nichts
      if (a) await tipp('.zapfsaeule', a); await tipp('.laden .tuer', z); await p.waitForTimeout(150); assert.doesNotMatch(p.url(), /spiel/);
      if (z === 3) await tipp('.zapfsaeule', 1);                  // zurücksetzen
      if (z === 3) await tipp('.laden .tuer', 1);
    }
    await tipp('.zapfsaeule', 2); await tipp('.laden .tuer', 4);
    await p.getByText('Hineingehen').waitFor(); await p.waitForTimeout(2500);
    const n = geraet.slice(0, 2) + (alt ? '-alt' : '');
    await p.screenshot({ path: path.join(AUS, n + '-tuer.png') });
    await p.getByText('Hineingehen').tap(); await p.waitForURL('**/spiel/'); await p.waitForTimeout(1500);
    await p.locator('#simoknoepfe button').tap(); await p.screenshot({ path: path.join(AUS, n + '-laden.png') });
    await p.evaluate(() => { for (const f of ['lampeAus', 'durchdruck']) SPIEL.stand().flag[f] = 1; for (const id of ['block', 'hoffenster', 'todoliste']) { SPIEL.notieren(id); SPIEL.nah(id, 1); } document.getElementById('nah').classList.remove('offen'); SPIEL.anklage(); });
    for (const [id, w] of [['a-wer', 'Dilan Kaya'], ['b-wer', 'block'], ['a-wie', 'auf dem Töffli hinausgeschoben'], ['b-wie', 'hoffenster'], ['a-warum', 'um sie zu flicken, weil Simo darum gebeten hat'], ['b-warum', 'todoliste']]) await p.selectOption('#' + id, w);
    await p.locator('#pruefen').tap();
    if (alt) {
      await p.getByText('klemmt noch im Drucker').waitFor(); await p.screenshot({ path: path.join(AUS, n + '-klemmt.png') });
      alterServer = false; await p.getByText('Nochmals versuchen').tap();
    }
    const c = p.locator('.feld canvas'); await c.waitFor(); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(AUS, n + '-los.png') });
    const r = await c.boundingBox();
    await p.mouse.move(r.x + 8, r.y + 12); await p.mouse.down();
    for (let i = 0; i < 6; i++) await p.mouse.move(r.x + (i % 2 ? 8 : r.width - 8), r.y + 12 + i * 13, { steps: 12 });
    await p.mouse.up();
    await p.getByText('Du hast jetzt').waitFor(); await p.waitForTimeout(500); await p.screenshot({ path: path.join(AUS, n + '-offen.png') });
    assert.match(await p.textContent('#extralos'), /\+385.*1’500 Punkte.*Testbotschaft/);
    await p.reload(); await p.waitForTimeout(800);
    assert.equal(await p.evaluate(() => SPIEL.imLaden('maschine') && !SPIEL.imLaden('fleck') && SPIEL.stand().geloest), true);
    await p.screenshot({ path: path.join(AUS, n + '-zurueck.png') });
    await p.evaluate(() => SPIEL.gespraech('simo')); await p.getByText('Mein Extralos').tap(); await p.getByText('Zum Geschenkregal').tap();
    await p.waitForURL('**/#/regal'); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(AUS, n + '-regal.png') });
    assert.deepEqual(fehler, []); console.log(geraet, alt ? 'alter Server, dann neu' : 'neuer Server', 'ok');
    await ctx.close();
  }
  assert.equal(u.tabelle('Buchungen').filter(z => z['Bezug'] === 'X:24').length, 1);
  await b.close(); server.close(); console.log('Extralos genau einmal gebucht');
})().catch(e => { console.error(e); process.exit(1); });
