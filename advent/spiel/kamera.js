// kamera.js – zeichnet die Bilder der Überwachungskamera (grün, körnig) aus den Angaben in geschichte.js.
(function () {
  'use strict';
  const D = '#17351B', M = '#2E5A33', H = '#9FD0A0', HH = '#CDE9C8';
  // Eine Figur als Umriss. x = Mitte, mit Merkmal, an dem man sie erkennt.
  function figur(wer, x, tun) {
    const klein = wer === 'nora', y = klein ? 132 : 112, k = klein ? .78 : 1;
    let s = `<g transform="translate(${x} ${y}) scale(${k})">`;
    if (tun === 'sitzt' || tun === 'schreibt') s += `<rect x="-26" y="36" width="52" height="8" fill="${M}"/><rect x="-22" y="44" width="5" height="26" fill="${M}"/><rect x="17" y="44" width="5" height="26" fill="${M}"/>`;
    s += `<path d="M-15 70 v-44 q0 -12 15 -12 q15 0 15 12 v44 z" fill="${D}"/><circle cx="0" cy="0" r="12" fill="${D}"/>`;
    if (wer === 'henriette') s += `<circle cx="-5" cy="-1" r="4.5" fill="none" stroke="${HH}" stroke-width="1.6"/><circle cx="5" cy="-1" r="4.5" fill="none" stroke="${HH}" stroke-width="1.6"/><path d="M18 30 l5 14 l5 -14 z" fill="${HH}"/><circle cx="23" cy="27" r="6" fill="${HH}"/>`;
    if (wer === 'nora') s += `<path d="M-12 -2 q-10 10 -8 22 M12 -2 q10 10 8 22" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/><rect x="-12" y="20" width="24" height="24" rx="5" fill="${M}"/>`;
    if (wer === 'roebi') s += `<path d="M-14 -6 q14 -12 28 0 l6 2 h-36 z" fill="${D}"/><rect x="-16" y="-7" width="34" height="4" fill="${HH}"/>`;
    if (wer === 'chantal') s += `<path d="M-16 6 q-2 -24 16 -24 q18 0 16 24 q-16 -8 -32 0 z" fill="${D}"/><path d="M-9 0 q9 -8 18 0" fill="none" stroke="${HH}" stroke-width="1.6"/>`;
    if (wer === 'yuki') s += `<path d="M-13 -3 q13 -18 26 0 z" fill="${HH}"/><path d="M-9 -8 h18 M-11 -4 h22" stroke="${D}" stroke-width="1.6"/><rect x="12" y="24" width="40" height="34" fill="${HH}" stroke="${D}" stroke-width="2"/><path d="M12 40 h40 M32 24 v34" stroke="${D}" stroke-width="1.6"/>`;
    if (wer === 'simo') s += `<path d="M-7 5 q7 4 14 0" fill="none" stroke="${HH}" stroke-width="2.4" stroke-linecap="round"/>` + (tun === 'schreck' ? `<path d="M-15 30 l-10 -30 M15 30 l10 -30" stroke="${D}" stroke-width="7" stroke-linecap="round"/>` : '');
    return s + '</g>';
  }
  function bild(b) {
    let s = `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="200" fill="${H}"/>`;
    if (b.katze) {
      s += `<rect width="320" height="200" fill="${M}"/><path d="M-10 60 q120 -70 340 -30 v180 h-340 z" fill="${D}"/><ellipse cx="200" cy="96" rx="44" ry="30" fill="${HH}"/><ellipse cx="200" cy="96" rx="9" ry="28" fill="${D}"/>` +
        Array.from({ length: 16 }, (_, i) => `<path d="M${10 + i * 20} ${60 + (i % 3) * 14} l10 34" stroke="${M}" stroke-width="3"/>`).join('') + `<path d="M40 150 h70 M50 164 h60 M250 150 h60" stroke="${HH}" stroke-width="2"/>`;
    } else {
      // Rückwand mit Regal, Tür links, Theke
      s += `<rect x="150" y="26" width="110" height="78" fill="${HH}" stroke="${M}" stroke-width="2"/><path d="M150 52 h110 M150 78 h110" stroke="${M}" stroke-width="2"/><rect x="6" y="30" width="44" height="130" fill="${HH}" stroke="${M}" stroke-width="2"/><rect x="0" y="160" width="320" height="40" fill="${HH}"/><path d="M0 160 h320" stroke="${M}" stroke-width="2"/>`;
      const hinten = b.wer.filter(w => w[2] === 'theke' || w[2] === 'schreck' || w[2] === 'weg'), vorn = b.wer.filter(w => !hinten.includes(w));
      hinten.forEach(w => { if (w[0] !== 'katzeklein') s += figur(w[0], 20 + w[1] * 2.8, w[2]); });
      s += `<rect x="104" y="116" width="200" height="60" fill="${M}"/><rect x="98" y="108" width="212" height="12" fill="${D}"/>`;
      s += `<rect x="116" y="84" width="34" height="24" fill="${D}"/>`;                                   // Kasse
      if (b.maschine) s += `<rect x="168" y="76" width="40" height="32" rx="4" fill="${D}"/><rect x="173" y="81" width="30" height="14" fill="${HH}"/>`;
      else s += `<rect x="168" y="76" width="40" height="32" rx="4" fill="none" stroke="${D}" stroke-width="2" stroke-dasharray="3 4"/>`;
      vorn.forEach(w => {
        if (w[0] === 'katzeklein') s += `<ellipse cx="${20 + w[1] * 2.8}" cy="182" rx="20" ry="9" fill="${D}"/><circle cx="${4 + w[1] * 2.8}" cy="176" r="8" fill="${D}"/><path d="M${-2 + w[1] * 2.8} 170 l2 -8 l5 6 z M${6 + w[1] * 2.8} 169 l4 -7 l2 8 z" fill="${D}"/><rect x="${-22 + w[1] * 2.8}" y="182" width="14" height="10" fill="#fff" transform="rotate(-14 ${-15 + w[1] * 2.8} 187)"/>`;
        else s += figur(w[0], 20 + w[1] * 2.8, w[2]);
      });
    }
    for (let y = 0; y < 200; y += 4) s += `<path d="M0 ${y} h320" stroke="${D}" stroke-width="1" opacity=".12"/>`;
    s += `<rect x="6" y="6" width="112" height="20" fill="${D}"/><text x="12" y="21" font-family="VT323, monospace" font-size="18" fill="${HH}">CAM 1  ${b.zeit}</text><circle cx="306" cy="16" r="5" fill="#F2542D"/></svg>`;
    return s;
  }
  window.Kamera = { bild };
})();
