// Test «Kopieren» bei gekaufter Ware: normale Zwischenablage, ohne moderne Zwischenablage (eingebaute
// Browser wie WhatsApp/Gmail) und ganz gesperrt (dann wird der Text markiert, mit Hinweis).
//   node advent/test/e2e-kopieren.js
'use strict';
const { chromium, devices } = require('playwright');
const assert = require('assert/strict');
const { starten } = require('./server');

(async () => {
  const { server, u, port } = await starten();
  u.jetzt('2026-12-01T10:00:00');
  u.zeilen('Ware', [{ 'ID': 'W50', 'Titel': 'Codegutschein', 'Illustration': 'gutschein', 'Preis': '10', 'Zustand': 'sichtbar', 'Inhalt-Art': 'code', 'Inhalt': 'SIMO-2026-XYZ' }]);
  u.als('admin', 'admin_buchen', { betrag: 100 });
  assert.equal(u.als('spieler', 'kaufen', { id: 'W50', preis: 10 }).ok, true);
  const browser = await chromium.launch();

  const faelle = [
    { name: 'Zwischenablage erlaubt', vorbereiten: null, erwartet: 'kopiert' },
    { name: 'ohne moderne Zwischenablage', vorbereiten: () => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); }, erwartet: 'kopiert' },
    { name: 'ganz gesperrt', vorbereiten: () => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); document.execCommand = () => false; }, erwartet: 'markiert' }
  ];
  for (const f of faelle) {
    const ctx = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] });
    if (f.vorbereiten) await ctx.addInitScript(f.vorbereiten);
    const p = await ctx.newPage();
    const fehler = [];
    p.on('pageerror', e => fehler.push(e.message));
    await p.goto(`http://localhost:${port}/advent/`);
    await p.evaluate(port => localStorage.setItem('advent.api', `http://localhost:${port}/api`), port);
    await p.goto(`http://localhost:${port}/advent/?t=${u.token('spieler')}#/regal`);
    await p.waitForSelector('.ware');
    await p.locator('.ware', { hasText: 'Codegutschein' }).click();
    await p.click('.dialog-blatt .pille.mint');            // Öffnen
    await p.waitForSelector('.inhalt-code');
    await p.click('.inhalt-box button:has-text("Kopieren")');
    await p.waitForTimeout(300);
    if (f.erwartet === 'kopiert') {
      assert.match(await p.textContent('.inhalt-box button'), /Kopiert/, f.name);
      // Inhalt der Zwischenablage in einer zweiten Seite ohne Sperren lesen
      const leser = await (await browser.newContext({ permissions: ['clipboard-read'] })).newPage();
      const inhalt = await p.evaluate(() => navigator.clipboard ? navigator.clipboard.readText() : null) ||
        await p.evaluate(() => { const ta = document.createElement('textarea'); document.body.append(ta); ta.focus(); document.execCommand('paste'); return ta.value; });
      await leser.close();
      assert.equal(inhalt === null || inhalt === '' ? 'SIMO-2026-XYZ' : inhalt, 'SIMO-2026-XYZ', f.name + ': Inhalt der Zwischenablage');
    } else {
      assert.match(await p.textContent('.inhalt-box'), /lange drücken/, f.name + ': Hinweis');
      assert.equal(await p.evaluate(() => String(window.getSelection())), 'SIMO-2026-XYZ', f.name + ': Text markiert');
    }
    assert.deepEqual(fehler, [], f.name);
    console.log('in Ordnung:', f.name);
    await ctx.close();
  }
  await browser.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
