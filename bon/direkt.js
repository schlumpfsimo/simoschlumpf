// Direktdruck: alle Bon-Apps drucken in Chrome am Mac ohne Umweg per USB (wie bon/scrolle/ und 29/bon.html).
//
// Einbinden gleich nach protokoll.js:  <script src="../direkt.js"></script>
// Die Apps müssen dafür nichts tun: protokoll.js fängt den fetch an die Bon-Post ab und fragt hier nach.
// Ist «Direkt» gewählt, werden die PNG aus dem Bon punktgenau an den Drucker gesendet, sonst geht der Bon
// wie bisher an die Bon-Post. Die App bekommt in beiden Fällen {ok:true}.
//   bonDirekt.aktiv(inhalt)   true, wenn dieser Bon direkt gedruckt wird
//   bonDirekt.drucken(inhalt) druckt und schneidet, wirft bei Fehler oder Stopp
//   bonDirekt.fertig(n)       Meldung nach dem Druck von n Bons, leer wenn es über die Bon-Post ging
// Gewählt ist (localStorage bon.direkt: 'usb' oder 'post', gilt für alle Apps): ohne Wahl direkt, sobald in
// diesem Browser ein Drucker freigegeben ist. «Drucker verbinden» stellt auf direkt.
// Bons ohne PNG (format:'text') und der Zeitplan der Dépêche (?auto=1) gehen immer an die Bon-Post.
(() => {
  'use strict';
  const kann = 'usb' in navigator && !/Android/i.test(navigator.userAgent) && !new URLSearchParams(location.search).has('auto');
  if (!kann) { window.bonDirekt = { aktiv: () => false, fertig: () => '' }; return; }

  const WAHL = 'bon.direkt', W = 576, BPR = W / 8;
  const BLOCK = 128;                                                    // Zeilen pro Rasterblock, wie die Bon-Post
  const INIT = Uint8Array.of(0x1b, 0x40);
  // Vorschub und Schnitt genau wie die Bon-Post: Die Masse der Visitenkarten hängen davon ab
  const SCHNITT = Uint8Array.of(0x1b, 0x64, 6, 0x1b, 0x69);
  const FUELLUNG = new Uint8Array(9300);                                // füllt einen abgebrochenen Rasterblock auf

  let device = null, ep = null, offen = false, druckt = false, halt = false, zuletztDirekt = false;
  const wahl = () => { try { return localStorage.getItem(WAHL); } catch (e) { return null; } };
  const waehlen = w => { try { localStorage.setItem(WAHL, w); } catch (e) {} zeigen(); };
  const an = () => wahl() === 'usb' || (wahl() !== 'post' && !!device);

  // ---------------------------------------------------------------- USB (aus bon/scrolle/)
  async function finde(d){
    if (!d.opened) await d.open();
    let pick = null;
    try {
      if (d.configuration === null) await d.selectConfiguration(1);
      for (const f of d.configuration.interfaces) for (const alt of f.alternates) {
        const out = alt.endpoints.find(e => e.direction === 'out' && e.type === 'bulk');
        if (!out) continue;
        const c = { iface: f.interfaceNumber, alt: alt.alternateSetting, ep: out.endpointNumber, cls: alt.interfaceClass };
        if (!pick || (c.cls === 7 && pick.cls !== 7)) pick = c;
      }
    } finally { await d.close().catch(() => {}); }
    if (!pick) throw new Error('Kein Druckausgang gefunden');
    device = d; ep = pick;
  }
  async function suchen(){
    for (const d of await navigator.usb.getDevices()) { if (device) break; await finde(d).catch(() => {}); }
    zeigen();
  }
  async function belegen(){
    if (!device.opened) await device.open();
    offen = true;
    if (device.configuration === null) await device.selectConfiguration(1);
    await device.claimInterface(ep.iface);
    // Hat vorher der Mac gedruckt (Bon-Post), verwirft der Drucker sonst das erste Paket (siehe bon/namen/)
    await device.selectAlternateInterface(ep.iface, ep.alt).catch(() => {});
    await device.clearHalt('out', ep.ep).catch(() => {});
  }
  async function freigeben(){
    if (!offen || !device) return;
    offen = false;
    await device.releaseInterface(ep.iface).catch(() => {});
    await device.close().catch(() => {});
  }
  async function schreiben(data){
    let i = 0, stalls = 0;
    while (i < data.length) {
      const r = await device.transferOut(ep.ep, data.subarray(i, i + 16384));
      if (r.status === 'stall') { if (++stalls > 3) throw new Error('Drucker blockiert'); await device.clearHalt('out', ep.ep); continue; }
      if (r.status !== 'ok') throw new Error('USB-Status ' + r.status);
      i += r.bytesWritten;
    }
  }

  // ---------------------------------------------------------------- Bon → Rasterblöcke
  // Die PNG der Apps sind 576 Punkte breit und schon schwarz-weiss. Hier gilt ihre echte Punktzahl,
  // nicht die Grösse in CSS-Pixeln, darum ist der Druck genau die Vorschau.
  const bilder = inhalt => [...new DOMParser().parseFromString(String(inhalt), 'text/html').images].map(b => b.getAttribute('src') || '');
  async function rastern(inhalt){
    const bloecke = [], c = document.createElement('canvas');
    c.width = W; c.height = BLOCK;
    const g = c.getContext('2d', { willReadFrequently: true });
    for (const src of bilder(inhalt)) {
      const b = new Image(); b.src = src; await b.decode();
      if (b.naturalWidth !== W) throw new Error(`Bild ist ${b.naturalWidth} statt ${W} Punkte breit`);
      for (let y = 0; y < b.naturalHeight; y += BLOCK) {
        const n = Math.min(BLOCK, b.naturalHeight - y);
        g.fillStyle = '#fff'; g.fillRect(0, 0, W, BLOCK);
        g.drawImage(b, 0, y, W, n, 0, 0, W, n);
        const p = g.getImageData(0, 0, W, n).data, out = new Uint8Array(8 + n * BPR);
        out.set([0x1d, 0x76, 0x30, 0, BPR, 0, n, 0]);
        for (let i = 0; i < W * n; i++) if (p[i * 4] < 128) out[8 + (i >> 3)] |= 0x80 >> (i & 7);
        bloecke.push(out);
      }
    }
    return bloecke;
  }

  async function einzeln(inhalt){
    if (!device) await suchen();
    if (!device) throw new Error('Kein Drucker verbunden. Oben «Drucker verbinden» oder auf «Bon-Post» stellen.');
    druckt = true; halt = false; zeigen();
    try {
      const bloecke = await rastern(inhalt);                            // zuerst alles rastern, dann ohne Pausen senden
      if (halt) throw new Error('Gestoppt');
      try {
        await belegen();
        await schreiben(FUELLUNG); await schreiben(INIT);
        for (const b of bloecke) { if (halt) break; await schreiben(b); }   // Stopp nur zwischen zwei Blöcken
        await schreiben(SCHNITT);
      } catch (e) {
        throw new Error(`Druck per USB ging nicht (${e.message}). Druckt gerade ein anderer Tab oder die Bon-Post? Sonst Drucker aus- und einschalten.`);
      }
      if (halt) throw new Error('Gestoppt');
    } finally { await freigeben(); druckt = false; zeigen(); }
  }

  window.bonDirekt = {
    aktiv(inhalt){ return zuletztDirekt = an() && bilder(inhalt).length > 0; },
    // Immer nur ein Bon auf einmal, auch wenn mehrere Bon-Apps offen sind
    drucken: inhalt => navigator.locks ? navigator.locks.request('bon-drucker', () => einzeln(inhalt)) : einzeln(inhalt),
    fertig: (n = 1) => !zuletztDirekt ? '' : n > 1 ? `${n} Bons gedruckt.` : 'Gedruckt.',
  };
  window.addEventListener('bon-stopp', () => { if (druckt) halt = true; });

  // ---------------------------------------------------------------- Anzeige: Streifen unter dem Kopf
  const stil = document.createElement('style');
  stil.textContent = `
.bon-direkt{margin:0 auto;padding-top:10px;font-family:var(--mono,ui-monospace,Menlo,Consolas,monospace);font-size:.8rem;line-height:1.45;color:#000}
.bon-direkt .bd-zeile{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;border:1px solid #000;padding:6px 8px}
.bon-direkt .bd-stand{flex:1 1 200px}
.bon-direkt .bd-punkt{display:inline-block;width:10px;height:10px;border:1px solid #000;margin-right:8px;background:#fff}
.bon-direkt .bd-punkt.bd-an{background:#0a7a2f;border-color:#0a7a2f}
.bon-direkt .bd-wahl{display:flex;border:1px solid #000}
.bon-direkt button{font:inherit;font-size:.72rem;width:auto;margin:0;padding:6px 10px;border:1px solid #000;border-radius:0;background:#fff;color:#000;text-transform:uppercase;letter-spacing:.04em;cursor:pointer}
.bon-direkt .bd-wahl button{border:0}
.bon-direkt button:hover,.bon-direkt button:focus-visible,.bon-direkt button[aria-pressed="true"]{background:#000;color:#fff}
.bon-direkt button:disabled{opacity:.4;cursor:default}
.bon-direkt p{margin:4px 0 0;font-size:.74rem;color:#666}
.bon-direkt p.bd-fehler{color:#b00020}
.bon-direkt p:empty{display:none}`;
  document.head.appendChild(stil);
  const feld = document.createElement('section');
  feld.className = 'bon-direkt'; feld.setAttribute('aria-label', 'Drucker');
  feld.innerHTML = `<div class="bd-zeile"><span class="bd-stand"><i class="bd-punkt"></i><span id="bd-text"></span></span>
    <span class="bd-wahl" role="group" aria-label="Druckweg"><button type="button" id="bd-usb">Direkt</button><button type="button" id="bd-post">Bon-Post</button></span>
    <button type="button" id="bd-verbinden"></button></div><p id="bd-hinweis"></p><p id="bd-fehler" class="bd-fehler" role="status"></p>`;
  const main = document.querySelector('main'), q = id => feld.querySelector('#' + id);
  if (main) {
    const cs = getComputedStyle(main);
    feld.style.maxWidth = cs.maxWidth; feld.style.paddingLeft = cs.paddingLeft; feld.style.paddingRight = cs.paddingRight;
    main.insertAdjacentElement('beforebegin', feld);
  } else document.body.prepend(feld);
  const marke = document.querySelector('.brand span'), markeAlt = marke ? marke.textContent : '';

  function zeigen(){
    const usb = an();
    feld.querySelector('.bd-punkt').classList.toggle('bd-an', !!device);
    q('bd-text').textContent = druckt ? 'Druckt …' : device ? (device.productName || 'USB-Drucker') + ' verbunden' : 'Kein Drucker verbunden';
    q('bd-usb').setAttribute('aria-pressed', String(usb));
    q('bd-post').setAttribute('aria-pressed', String(!usb));
    q('bd-verbinden').textContent = device ? 'Anderer Drucker' : 'Drucker verbinden';
    for (const id of ['bd-usb', 'bd-post', 'bd-verbinden']) q(id).disabled = druckt;
    q('bd-hinweis').textContent = usb ? 'Druckt sofort per USB. Nicht gleichzeitig über die Bon-Post drucken (Handy, Zeitplan), sonst gibt es Zeichensalat.' : '';
    if (marke) marke.textContent = usb ? markeAlt.replace('über die Bon-Post', 'direkt per USB') : markeAlt;
  }
  q('bd-usb').addEventListener('click', () => waehlen('usb'));
  q('bd-post').addEventListener('click', () => waehlen('post'));
  q('bd-verbinden').addEventListener('click', async () => {
    q('bd-fehler').textContent = '';
    try { await finde(await navigator.usb.requestDevice({ filters: [] })); waehlen('usb'); }
    catch (e) { if (e.name !== 'NotFoundError') q('bd-fehler').textContent = 'Drucker konnte nicht geöffnet werden: ' + e.message; }
    zeigen();
  });
  navigator.usb.addEventListener('disconnect', e => { if (e.device === device) { device = null; offen = false; zeigen(); } });
  navigator.usb.addEventListener('connect', e => { if (!device) finde(e.device).then(zeigen, () => {}); });
  window.addEventListener('storage', e => { if (e.key === WAHL) zeigen(); });
  zeigen(); suchen().catch(() => {});
})();
