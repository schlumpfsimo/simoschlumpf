// extralos.js – das digitale Los am Schluss: holt den Betrag vom Server (Aktion «extralos» in gas/Api.gs) und lässt ihn aufrubbeln.
// Gebucht wird auf dem Server, und zwar nur einmal. Nochmals öffnen zeigt denselben Betrag.
(function () {
  'use strict';
  const { el } = Advent;
  Advent.theme('../');                                   // Fehlertexte aus texte.json
  /** box: wohin. schon: bereits gerubbelt. fertig(): wird nach dem Rubbeln aufgerufen. */
  async function zeigen(box, schon, fertig) {
    box.replaceChildren(el('p', { class: 'klein' }, 'Das Los wird gedruckt …'));
    let r;
    try { r = await Advent.api('extralos'); }
    catch (e) {
      const alt = e.code === 'aktion';                   // Server kennt das Extralos noch nicht
      box.replaceChildren(el('p', {}, alt ? 'Das Extralos klemmt noch im Drucker. Simo schreibt es dir gut. Schau später nochmals vorbei.' : e.message),
        el('div', { class: 'knoepfe' }, el('button', { class: 'knopf gelb', type: 'button', onclick: () => zeigen(box, schon, fertig) }, 'Nochmals versuchen')));
      return;
    }
    const nachher = el('div'), leinwand = el('canvas', { 'aria-label': 'Rubbelfeld' });
    const feld = el('div', { class: 'feld' }, '+' + Advent.zahl(r.punkte), leinwand);
    const hinweis = el('span', { class: 'klein' }, 'Mit dem Finger rubbeln');
    box.replaceChildren(el('div', { class: 'los' }, el('b', {}, 'EXTRALOS'), feld, hinweis), nachher);
    let offen = false;
    const oeffnen = () => {
      if (offen) return; offen = true;
      leinwand.classList.add('weg'); hinweis.textContent = 'Punkte';
      nachher.replaceChildren(el('p', { style: 'margin-top:14px;font-weight:700' }, 'Du hast jetzt ' + Advent.zahl(r.saldo) + ' Punkte.'),
        r.botschaft ? el('p', { class: 'papier' }, r.botschaft) : '',
        el('div', { class: 'knoepfe' }, el('a', { class: 'knopf gelb', href: '../#/regal' }, 'Zum Geschenkregal')));
      fertig();
    };
    if (schon) { oeffnen(); return; }
    const b = leinwand.clientWidth || 300, h = leinwand.clientHeight || 86;
    leinwand.width = b; leinwand.height = h;
    const c = leinwand.getContext('2d');
    c.fillStyle = '#B9BCB0'; c.fillRect(0, 0, b, h);
    c.fillStyle = '#A3A69B'; for (let i = -h; i < b; i += 16) { c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.lineTo(i + h + 7, 0); c.lineTo(i + 7, h); c.fill(); }
    c.fillStyle = '#4A3226'; c.font = '700 18px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('RUBBEL HIER!', b / 2, h / 2 + 6);
    c.globalCompositeOperation = 'destination-out'; c.lineWidth = 34; c.lineCap = 'round'; c.lineJoin = 'round';
    const N = 12, M = 4, frei = new Set();               // grobes Raster: wie viel ist schon frei?
    let alt = null;
    const punkt = e => { const k = leinwand.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; };
    const reiben = e => {
      if (!alt) return; const p = punkt(e);
      c.beginPath(); c.moveTo(alt[0], alt[1]); c.lineTo(p[0] + .1, p[1]); c.stroke();
      for (let i = 0; i <= 6; i++) frei.add(Math.floor((alt[0] + (p[0] - alt[0]) * i / 6) / b * N) + ':' + Math.floor((alt[1] + (p[1] - alt[1]) * i / 6) / h * M));
      alt = p; if (frei.size >= N * M * .4) oeffnen();
    };
    leinwand.addEventListener('pointerdown', e => { e.preventDefault(); leinwand.setPointerCapture(e.pointerId); alt = punkt(e); reiben(e); });
    leinwand.addEventListener('pointermove', reiben);
    ['pointerup', 'pointercancel'].forEach(n => leinwand.addEventListener(n, () => { alt = null; }));
  }
  window.Extralos = { zeigen };
})();
