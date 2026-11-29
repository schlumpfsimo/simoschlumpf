// garage.js – das Garagentor hinter der Tankstelle (#/spiel). Hier kommt am 24. Dezember das Zusatzspiel hin.
// Bis dahin ist das Tor zu. Ob es offen ist, entscheidet das Spieldatum vom Server (im Testzugang das Testdatum).
(function () {
  'use strict';
  const { el, t } = Advent;
  const OFFEN_AB = '2026-12-24';

  /** Tage zwischen zwei ISO-Daten. */
  function tageBis(von, bis) {
    const d = s => { const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return Date.UTC(+m[1], +m[2] - 1, +m[3]); };
    return Math.round((d(bis) - d(von)) / 86400000);
  }

  /** Garage mit Rolltor (SVG). Das Tor ist eine eigene Gruppe, damit es hochrollen kann. */
  function garageSvg() {
    const k = 'stroke="var(--braun)" stroke-width="4" stroke-linejoin="round"';
    const kd = 'stroke="var(--braun)" stroke-width="2.5" stroke-linecap="round"';
    const lamellen = Array.from({ length: 9 }, (_, i) =>
      `<rect x="78" y="${118 + i * 16}" width="204" height="16" style="fill:${i % 2 ? '#C9D3DB' : '#D8E0E6'}" ${kd}/>` +
      `<path d="M84 ${126 + i * 16} h192" ${kd} opacity=".25"/>`).join('');
    return `<svg viewBox="0 0 360 300" class="garage-svg" aria-hidden="true">
      <rect x="0" y="262" width="360" height="38" style="fill:var(--asphalt)"/>
      <path d="M0 268 h360" stroke="var(--asphalt-tief)" stroke-width="3" stroke-dasharray="22 16"/>
      <path d="M40 92 L180 34 L320 92 Z" style="fill:var(--rot)" ${k}/>
      <rect x="52" y="90" width="256" height="176" rx="6" style="fill:var(--creme-tief)" ${k}/>
      <path d="M60 104 h18 M282 104 h18 M60 140 h12 M288 168 h12 M60 200 h12 M288 230 h12" ${kd} opacity=".35"/>
      <rect x="132" y="50" width="96" height="28" rx="8" style="fill:var(--gelb)" ${k}/>
      <text x="180" y="71" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="19" style="fill:var(--braun)">GARAGE</text>
      <rect x="72" y="112" width="216" height="154" rx="4" style="fill:var(--asphalt-tief)" ${k}/>
      <g class="garage-innen">
        <text x="180" y="208" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="64" style="fill:var(--gelb)">?</text>
      </g>
      <defs><clipPath id="garage-oeffnung"><rect x="72" y="112" width="216" height="154"/></clipPath></defs>
      <g clip-path="url(#garage-oeffnung)"><g class="garage-tor">${lamellen}
        <rect x="160" y="250" width="40" height="10" rx="4" style="fill:var(--braun)"/>
        <g class="garage-schloss">
          <path d="M171 226 v-9 a9 9 0 0 1 18 0 v9" fill="none" stroke="var(--braun)" stroke-width="4"/>
          <rect x="165" y="225" width="30" height="24" rx="5" style="fill:var(--gelb)" ${k}/>
          <circle cx="180" cy="236" r="3.2" style="fill:var(--braun)"/>
        </g>
      </g></g>
      <rect x="66" y="106" width="228" height="12" rx="4" style="fill:var(--rot-tief)" ${k}/>
    </svg>`;
  }

  async function spiel() {
    App.laden();
    let s;
    try { s = await App.startDaten(true); } catch (e) { App.fehlerAnzeigen(e, spiel); return; }
    const heute = s.heute;
    const offen = heute >= OFFEN_AB;
    const tage = Math.max(0, tageBis(heute, OFFEN_AB));

    const buehne = el('div', { class: 'garage' + (offen ? ' offen' : '') });
    buehne.innerHTML = garageSvg();
    const zettel = el('div', { class: 'garage-zettel' }, offen ? t('garage.offen') : t('garage.zettel'));
    const zahl = offen ? null : el('div', { class: 'garage-countdown', 'aria-live': 'polite' },
      el('strong', {}, String(tage)), el('span', {}, tage === 1 ? t('garage.noch_tag') : t('garage.noch_tage')));

    App.zeigen(App.leiste({ zurueck: true }),
      el('div', { class: 'regal-kopf' }, el('h1', { class: 'regal-schild' }, t('garage.titel'))),
      zahl, buehne, zettel, el('div', { class: 'garage-luft' }));

    if (offen) {
      Klang.spielen('jackpot');
      Simo.sagen('garage_offen', {});
    } else {
      buehne.querySelector('.garage-schloss').addEventListener('click', () => {
        Klang.spielen('fehler');
        buehne.classList.remove('ruettelt'); void buehne.offsetWidth; buehne.classList.add('ruettelt');
      });
      App.simoEinmal('garage_zu', { tage: String(tage) });
    }
  }

  App.ansichten.spiel = spiel;
})();
